// Shared 3D stage: one product model that travels through the page as you scroll.
// Sections with data-k="x y rotY rotX scale rotZ" set where the model sits while that section is in view.
// x, y: -1..1 of the screen (0 = centre). rotY/rotX/rotZ: degrees. scale: 1 = default size.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function makeRenderer(canvas, { exposure = 1 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = exposure;
  return r;
}

export function makeScene(renderer, { envIntensity = 1 } = {}) {
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = envIntensity;
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.2); rim.position.set(-4, 2, -3); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, .25));
  return scene;
}


// Models ship as .glb.js script files (base64), so pages also work when opened by double-click (file://).
const glbWait = {};
function glbBuffer(url) {
  const name = url.split('/').pop().replace(/\.glb$/, '');
  window.__GLB = window.__GLB || {};
  const decode = () => { const b = atob(window.__GLB[name]); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  if (window.__GLB[name]) return Promise.resolve(decode());
  if (!glbWait[name]) glbWait[name] = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = url + '.js'; sc.onload = res; sc.onerror = () => rej(new Error('model ' + name)); document.head.appendChild(sc); });
  return glbWait[name].then(decode);
}

export async function loadModel(url, size = 2) {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.parseAsync(await glbBuffer(url), '');
  const obj = gltf.scene;
  const box = new THREE.Box3().setFromObject(obj), s = new THREE.Vector3(), c = new THREE.Vector3();
  box.getSize(s); box.getCenter(c);
  obj.position.sub(c);
  const pivot = new THREE.Group(); pivot.add(obj);
  const k = size / Math.max(s.x, s.y, s.z); pivot.scale.setScalar(k);
  pivot.userData.baseScale = k;
  return { gltf, pivot };
}

// KHR_materials_variants support (used by the sneaker model)
export async function variants(gltf) {
  const ext = gltf.parser.json.extensions && gltf.parser.json.extensions.KHR_materials_variants;
  const names = ext ? ext.variants.map(v => v.name) : [];
  async function set(name) {
    const vi = names.indexOf(name); if (vi < 0) return;
    const jobs = [];
    gltf.scene.traverse(o => {
      const m = o.userData.gltfExtensions && o.userData.gltfExtensions.KHR_materials_variants;
      if (!o.isMesh || !m) return;
      if (!o.userData.origMat) o.userData.origMat = o.material;
      const map = m.mappings.find(mp => mp.variants.includes(vi));
      if (map) jobs.push(gltf.parser.getDependency('material', map.material).then(mat => { o.material = mat; }));
      else o.material = o.userData.origMat;
    });
    await Promise.all(jobs);
  }
  return { names, set };
}

export function tint(root, test, color, extra = {}) {
  root.traverse(o => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m, i) => {
      if (!test(m, o)) return;
      if (!m.userData.cloned) { m = m.clone(); m.userData.cloned = true; if (Array.isArray(o.material)) o.material[i] = m; else o.material = m; }
      m.color && m.color.set(color);
      Object.assign(m, extra);
      m.needsUpdate = true;
    });
  });
}

export async function createStage({ model, size = 2, fov = 30, exposure = 1, envIntensity = 1, float = true, canvas, onReady } = {}) {
  if (!canvas) { canvas = document.createElement('canvas'); canvas.className = 'stage3d'; document.body.prepend(canvas); }
  let renderer;
  try { renderer = makeRenderer(canvas, { exposure }); } catch (e) { document.documentElement.classList.add('no3d'); return null; }
  const scene = makeScene(renderer, { envIntensity });
  const camera = new THREE.PerspectiveCamera(fov, 1, .1, 100); camera.position.set(0, 0, 8);
  const { gltf, pivot } = await loadModel(model, size);
  const holder = new THREE.Group(); holder.add(pivot); scene.add(holder);
  const extra = { rotY: 0, rotX: 0, spin: 0 };
  let px = 0, py = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });

  const secs = [...document.querySelectorAll('[data-k]')];
  const keys = () => secs.map(el => {
    const r = el.getBoundingClientRect();
    const v = ((innerWidth < 760 && el.dataset.km) || el.dataset.k).trim().split(/\s+/).map(Number);
    return { mid: r.top + scrollY + r.height / 2, x: v[0] || 0, y: v[1] || 0, ry: v[2] || 0, rx: v[3] || 0, s: v[4] ?? 1, rz: v[5] || 0 };
  });
  let K = keys();
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); K = keys();
    holder.userData.mobile = w < 760;
  }
  addEventListener('resize', resize); resize();
  new ResizeObserver(() => { K = keys(); }).observe(document.body);

  const cur = { x: 0, y: 0, ry: 0, rx: 0, s: 1, rz: 0 };
  function target() {
    const c = scrollY + innerHeight / 2;
    if (!K.length) return cur;
    if (c <= K[0].mid) return K[0];
    if (c >= K[K.length - 1].mid) return K[K.length - 1];
    for (let i = 0; i < K.length - 1; i++) {
      const a = K[i], b = K[i + 1];
      if (c >= a.mid && c <= b.mid) {
        const t = ease((c - a.mid) / (b.mid - a.mid));
        return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), ry: lerp(a.ry, b.ry, t), rx: lerp(a.rx, b.rx, t), s: lerp(a.s, b.s, t), rz: lerp(a.rz, b.rz, t) };
      }
    }
    return cur;
  }
  let first = true;
  const clock = new THREE.Clock();
  function frame() {
    const t = clock.getElapsedTime(), T = target(), f = first ? 1 : .08; first = false;
    for (const k in cur) cur[k] = lerp(cur[k], T[k], f);
    px = lerp(px, tx, .05); py = lerp(py, ty, .05);
    const halfH = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * camera.position.z, halfW = halfH * camera.aspect;
    const mob = holder.userData.mobile;
    holder.position.set(cur.x * halfW * (mob ? .35 : 1), cur.y * halfH + (float ? Math.sin(t * 1.2) * .06 : 0), 0);
    const ms = mob ? Math.min(1, camera.aspect * 1.25) : 1;
    holder.scale.setScalar(cur.s * ms);
    holder.rotation.set(THREE.MathUtils.degToRad(cur.rx + extra.rotX) + py * .25, THREE.MathUtils.degToRad(cur.ry + extra.rotY + extra.spin) + px * .5, THREE.MathUtils.degToRad(cur.rz));
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();
  canvas.classList.add('ready');
  const api = { THREE, scene, camera, renderer, gltf, pivot, holder, extra, variants: await variants(gltf),
    tint: (test, color, x) => tint(pivot, test, color, x),
    spin(deg = 360, ms = 1200) { const s0 = extra.spin, t0 = performance.now(); const step = n => { const k = Math.min(1, (n - t0) / ms); extra.spin = s0 + deg * ease(k); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); },
    refresh() { K = keys(); } };
  onReady && onReady(api);
  return api;
}

// Small viewer for a product in a box (drag to rotate). Used in product modals and cards.
export async function createViewer(canvas, model, { size = 2, autoRotate = true, exposure = 1 } = {}) {
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const renderer = makeRenderer(canvas, { exposure });
  const scene = makeScene(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100); camera.position.set(0, .6, 7);
  const { gltf, pivot } = await loadModel(model, size); scene.add(pivot);
  const ctl = new OrbitControls(camera, canvas); ctl.enableZoom = false; ctl.enablePan = false; ctl.autoRotate = autoRotate; ctl.autoRotateSpeed = 2.2; ctl.enableDamping = true;
  let alive = true;
  function size_() { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
  size_(); new ResizeObserver(size_).observe(canvas);
  (function loop() { if (!alive) return; ctl.update(); renderer.render(scene, camera); requestAnimationFrame(loop); })();
  return { gltf, pivot, scene, renderer, variants: await variants(gltf), tint: (t, c, x) => tint(pivot, t, c, x), dispose() { alive = false; renderer.dispose(); } };
}

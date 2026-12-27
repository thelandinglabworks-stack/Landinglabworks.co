/* =========================================================
   EDIT YOUR DETAILS HERE — every page updates automatically.
   ========================================================= */
const CONTACT={
  instagram:'thelandinglab.works',
  calendar:'https://calendar.app.google/D89NXydzzzjb7KF39',
  whatsapp:'919344771089',
  email:'thelandinglabworks@gmail.com'
};
const WA_TEXT='Hi Priya, I saw your website and want to talk about a website for my business.';
const PROOF_FALLBACK='https://priyabrandstrategist.netlify.app/assets/';
/* ========================================================= */
(()=>{
const d=document;d.documentElement.classList.add('js');
const $=s=>d.querySelector(s),$$=s=>d.querySelectorAll(s);
const wa=t=>`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(t||WA_TEXT)}`;
const ext=a=>{a.target='_blank';a.rel='noopener'};
$$('[data-ig]').forEach(a=>{a.href=`https://ig.me/m/${CONTACT.instagram}`;ext(a)});
$$('[data-cal]').forEach(a=>{a.href=CONTACT.calendar;ext(a)});
$$('[data-wa]').forEach(a=>{a.href=wa(a.dataset.wa);ext(a)});
$$('[data-mail]').forEach(a=>{a.href=`mailto:${CONTACT.email}?subject=${encodeURIComponent(a.dataset.mail||'Website enquiry')}`});

/* menu + header */
const mb=$('.menu-btn'),nav=$('.nav');
if(mb)mb.onclick=()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)};
const hdr=$('.hdr');addEventListener('scroll',()=>hdr&&hdr.classList.toggle('scrolled',scrollY>10),{passive:true});

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
$$('.rv').forEach(el=>io.observe(el));

/* modal */
const m=d.createElement('div');m.className='modal';m.onclick=()=>m.classList.remove('open');d.body.append(m);
const open=h=>{m.innerHTML=h;m.classList.add('open')};

/* proof screenshots */
$$('.shots').forEach(w=>w.dataset.shots.split(',').forEach(n=>{
  const b=d.createElement('button');b.type='button';b.setAttribute('aria-label','View screenshot');
  const im=d.createElement('img');im.loading='lazy';im.alt=n.replace(/-/g,' ');let t=0;
  im.onerror=()=>{if(!t){t=1;im.src=PROOF_FALLBACK+n+'.jpeg'}else b.remove()};
  im.src='/assets/'+n+'.jpeg';b.append(im);b.onclick=()=>open(`<img src="${im.src}" alt="Screenshot">`);w.append(b)}));

/* sample filter */
$$('.chips button').forEach(b=>b.onclick=()=>{
  $$('.chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  const c=b.dataset.pick;$$('[data-cat]').forEach(s=>s.style.display=(c==='all'||s.dataset.cat===c)?'':'none')});

/* quiz form: tap answers → opens WhatsApp with the answers typed → thank-you screen */
$$('form.quiz').forEach(f=>{
  const qs=[...f.querySelectorAll('.q')],bar=f.querySelector('.qbar i'),stepN=f.querySelector('.qstep b'),back=f.querySelector('.qback');let i=0;
  const show=n=>{i=n;qs.forEach((q,k)=>q.classList.toggle('on',k===n));const done=qs[n].dataset.q==='done';
    bar.style.width=(done?100:(n/(qs.length-1))*100)+'%';stepN.textContent=Math.min(n+1,5);f.querySelector('.qstep').style.visibility=done?'hidden':'';back.style.visibility=(n>0&&!done)?'visible':'hidden';
    const first=qs[n].querySelector('input:not([type=hidden]),button');if(first&&n>0&&!done&&matchMedia('(pointer:fine)').matches)first.focus({preventScroll:true})};
  f.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const nm=b.dataset.name;f.querySelectorAll(`.opt[data-name="${nm}"]`).forEach(x=>x.classList.toggle('sel',x===b));
    f.elements[nm].value=b.dataset.val;setTimeout(()=>show(i+1),220)});
  back.onclick=()=>i>0&&show(i-1);show(0);
  f.addEventListener('submit',e=>{e.preventDefault();if(f.querySelector('.hp input')?.value)return;
    const btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Sending…';
    const g=n=>(f.elements[n]?.value||'').trim();
    const msg=`Hi Priya, I filled the form on your website.\nNeed: ${g('need')}\nBusiness: ${g('business_type')}${g('business')?' ('+g('business')+')':''}\nStart: ${g('timeline')}\nLocation: ${g('location')}\nName: ${g('name')}\nWhatsApp: ${g('whatsapp')}${g('email')?'\nEmail: '+g('email'):''}`;
    window.open(wa(msg),'_blank','noopener');
    show(qs.length-1)});
});
})();

/* ===== v3 motion: hero wall, 3D sample helix, client phone scroll, who-list ===== */
(()=>{
const d=document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mob=innerWidth<640;
/* hero wall */
const plane=$('#plane'),hero=$('.hero3d');
if(plane){const list=plane.dataset.list.split(',');const cols=mob?4:7,per=mob?4:5;
 for(let c=0;c<cols;c++){const col=d.createElement('div');col.className='col';
  const pick=[];for(let i=0;i<per;i++)pick.push(list[(c*per+i)%list.length]);
  [...pick,...pick].forEach((s,i)=>{const im=new Image();im.decoding='async';if(i>=per||c>2)im.loading='lazy';im.alt='';im.width=200;im.height=359;im.src='/work/thumbs/'+s+'.webp';col.append(im)});plane.append(col)}
 new IntersectionObserver(es=>hero.classList.toggle('paused',!es[0].isIntersecting)).observe(hero)}
/* 3D sample ring */
const hx=$('.helix'),spin=$('.helix .spin');let items=[],RING=0,STEP=0;
if(spin){items=$$('.helix .spin a');const n=items.length;STEP=360/n;const w=mob?150:220,gap=mob?18:34;RING=Math.round(n*(w+gap)/(2*Math.PI));
 items.forEach((a,i)=>{a.style.transform=`rotateY(${i*STEP}deg) translateZ(${RING}px)`})}
const ph=$('.big-phone'),phImg=$('.big-phone img'),cs=$('[data-case]'),who=$$('.who .big span'),cnt=$('.helix .count');
let tick=false;
function frame(){tick=false;const y=scrollY,vh=innerHeight;
 if(plane&&!hero.classList.contains('paused'))plane.style.setProperty('--py',(-y*.3)+'px');
 if(spin){const r=hx.getBoundingClientRect();if(r.bottom>0&&r.top<vh){const p=Math.min(1,Math.max(0,-r.top/(r.height-vh)));const n=items.length;
  const ang=-p*(360-STEP);spin.style.transform=`translateZ(${-RING}px) rotateX(-7deg) rotateY(${ang}deg)`;
  const front=((Math.round(-ang/STEP)%n)+n)%n;
  items.forEach((a,i)=>{let d=Math.abs(((i*STEP+ang)%360+540)%360-180);a.style.opacity=(d>100?.35:1-d/100*.55).toFixed(2);a.classList.toggle('front',i===front)});
  if(cnt)cnt.textContent=String(front+1).padStart(2,'0')+' / '+n}}
 if(ph&&cs){const r=cs.getBoundingClientRect();const p=Math.min(1,Math.max(0,-r.top/(r.height-vh)));
  const max=phImg.offsetHeight-phImg.parentElement.offsetHeight;phImg.style.setProperty('--sy',(-p*max)+'px');ph.style.setProperty('--pr',(-14+p*28)+'deg')}
 who.forEach(s=>{const b=s.getBoundingClientRect();s.classList.toggle('lit',b.top<vh*.6&&b.bottom>vh*.3)})}
if(!reduce){addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});addEventListener('resize',frame);frame()}
else who.forEach(s=>s.classList.add('lit'));
})();
/* autoplay muted videos only when visible */
(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){v.preload='auto';v.play().catch(()=>{})}else v.pause()}),{threshold:.3});document.querySelectorAll('video[data-auto]').forEach(v=>io.observe(v))})();

/* ===== v5: work filter, card tilt, audit form, quiz → WhatsApp, progress, mobile bar ===== */
(()=>{
const d=document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
const waLink=t=>`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(t)}`;
/* stagger reveals inside grids */
$$('.wgrid,.grid,.steps,.flow,.audit-list').forEach(g=>[...g.children].forEach((c,i)=>{if(!c.style.transitionDelay)c.style.transitionDelay=(i%3)*0.08+'s'}));
/* work filter */
$$('.wchips').forEach(ch=>{const grid=ch.nextElementSibling;ch.querySelectorAll('button').forEach(b=>b.onclick=()=>{
 ch.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));const c=b.dataset.wpick;
 grid.querySelectorAll('.wk').forEach(w=>{const on=c==='all'||w.dataset.cat===c;w.classList.toggle('hide',!on);w.classList.toggle('wk-big',c==='all'&&w.hasAttribute('data-big'));if(on){w.classList.add('in')}})})});
document.querySelectorAll('.wmore button').forEach(b=>b.onclick=()=>b.parentElement.previousElementSibling.classList.add('all'));
$$('.wchips button').forEach(b=>b.addEventListener('click',()=>{const g=b.closest('.wchips').nextElementSibling;if(b.dataset.wpick!=='all')g.classList.add('all')}));
/* tilt + spotlight */
if(fine&&!reduce)$$('.wk').forEach(w=>{w.addEventListener('pointermove',e=>{const r=w.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 w.style.setProperty('--mx',x*100+'%');w.style.setProperty('--my',y*100+'%');w.style.transform=`perspective(1100px) rotateX(${(.5-y)*5}deg) rotateY(${(x-.5)*6}deg) translateY(-6px)`});
 w.addEventListener('pointerleave',()=>{w.style.transform=''})});
/* magnetic main buttons */
if(fine&&!reduce)$$('.btn-main').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.15}px,${(e.clientY-r.top-r.height/2)*.25-3}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});
/* scroll progress + mobile bar */
const pg=d.createElement('div');pg.className='progress';d.body.append(pg);const mbar=$('.mbar');
const onS=()=>{const h=d.documentElement.scrollHeight-innerHeight;pg.style.transform=`scaleX(${h>0?scrollY/h:0})`;if(mbar)mbar.classList.toggle('show',scrollY>innerHeight*.6)};
addEventListener('scroll',onS,{passive:true});onS();
/* post to the site's form service when it exists; WhatsApp always works */
const post=()=>Promise.resolve();
$$('form.audit-form').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();if(f.querySelector('.hp input')?.value)return;
 const v=n=>f.elements[n].value.trim(),btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Sending…';
 f.querySelector('.af-wa').href=waLink(`Hi Priya, I'd like a free brand audit.\nName: ${v('name')}\nMy page/website: ${v('link')}\nWhatsApp: ${v('whatsapp')}`);
 await post(f);f.querySelector('.af-fields').hidden=true;f.querySelector('.af-done').hidden=false}));
/* quiz: also prepare a WhatsApp message with the answers */
$$('form.quiz').forEach(f=>f.addEventListener('submit',()=>{const g=n=>(f.elements[n]?.value||'').trim();
 const msg=`Hi Priya, I filled the form on your website.\nNeed: ${g('need')}\nBusiness: ${g('business_type')}${g('business')?' ('+g('business')+')':''}\nStart: ${g('timeline')}\nLocation: ${g('location')}\nName: ${g('name')}\nWhatsApp: ${g('whatsapp')}`;
 f.querySelectorAll('.done [data-wa]').forEach(a=>{a.href=waLink(msg);a.textContent='Send my answers on WhatsApp'})},true));
})();

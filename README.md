# 3D e-commerce stores · The Landing Lab Works

Five online stores. In each one, a 3D product moves as you scroll, changes colour when you tap, and can be spun by hand.
Designed and built by The Landing Lab Works with AI tools.

| Folder | Brand | What it shows |
|---|---|---|
| `stride/` | STRIDE sneakers | Shoe travels down the page, colour switch changes the whole page colour, sideways angle gallery, 360° video, size finder |
| `axiom/` | AXIOM watches | Dark luxury, 4 finishes, sideways gallery, live engraving preview |
| `luma/` | LUMA sunglasses | Lens + frame colour lab, face-shape guide, product film |
| `nidra/` | NIDRA furniture | Fabric swatches, tap any product to open a drag-to-spin 3D viewer |
| `sonik/` | SONIK speakers | Pastel colour moods, live beat demo with bass slider |

## Put it on GitHub Pages (free)
1. Create a new **public** repository (you can leave "Add a README" unticked: this file is the README).
2. Click **Add file → Upload files**. Drag in everything inside this folder (so `index.html` sits at the top level, not inside another folder). Commit.
3. Go to **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch **main**, folder **/ (root)**. Save.
4. Wait 1–2 minutes. Your link is `https://YOUR-USERNAME.github.io/REPO-NAME/`.

**Opens anywhere:** you can double-click `index.html` on a laptop or phone and the 3D works, even without internet (only the fonts need internet). It also works on GitHub Pages and Netlify. On a slow phone the 3D takes a few seconds to appear.

## What's inside
- `*/img/` product renders (WebP), `*/video/turntable.mp4` 360° product videos, all made from the 3D models
- `models/*.glb.js` 3D models, `shared/stage.bundle.js` the scroll-3D engine (three.js inside), `shared/stage.js` its source, `thumbs/` gallery pictures
- No external images: everything is in the repo, so it shows on GitHub. Only Google Fonts loads from the web.

## Credits (required by the licences)
- three.js © three.js authors, MIT (`shared/THREE-LICENSE.txt`)
- 3D models from the Khronos glTF assets library:
  - Materials Variants Shoe © 2021 Shopify, CC BY 4.0
  - Chronograph Watch, from "Chronograph Watch Mudmaster" by graphiccompressor, © 2025 Darmstadt Graphics Group, CC BY 4.0
  - Sunglasses Khronos © 2024 Darmstadt Graphics Group, CC BY 4.0
  - Sheen Chair © 2020 Wayfair, CC0
  - Glam Velvet Sofa, Iridescence Lamp, Anisotropy Barn Lamp, Specular Silk Pouf © Wayfair, CC BY 4.0
  - Diffuse Transmission Plant © 2024 Darmstadt Graphics Group, CC BY 4.0
  - BoomBox: CC0

Want a store like this? WhatsApp +91 93447 71089 · Instagram @thelandinglab.works

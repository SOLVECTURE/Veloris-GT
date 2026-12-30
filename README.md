# VELORIS GT — Engineered Desire



![VELORIS GT V3 hero](docs/screenshots/home-desktop.png)

VELORIS GT is a fictional luxury automotive concept, built as an interactive digital showroom. Editorial art direction, scroll-driven cinematography and a real-time 3D configurator come together in a responsive, static-exportable Next.js experience.

> **Portfolio concept** — the vehicle, performance specifications, studio address and private-viewing request are fictional. The viewing form previews a request locally; it does not collect or transmit personal data.

## Experience

| Feature | What you can explore |
| --- | --- |
| Cinematic home | 91 model-derived WebP frames, native scroll with GSAP ScrollTrigger, sharp static poster |
| Interactive gallery | Photography mode, continuous 360° rotation, touch/keyboard orbit and four-angle static fallback |
| Personalisation | Four exterior paints, two rim finishes, two leather finishes, two metal finishes; camera, doors, cockpit and summary |
| Crafted interior | Five fixed cockpit detail cameras and four leather/metal combinations, 40 responsive render files |
| Engineering | Model-space camera targets and interactive exterior details |
| Private viewing | Validation, review, and local confirmation |
| Responsive design | Nine routes, desktop/mobile layouts, visible focus, reduced-motion and WebGL fallbacks |

## Screenshots

| Desktop showroom | Interior photography |
| --- | --- |
| ![3D configuration](docs/screenshots/configure-desktop.png) | ![Interior finishes](docs/screenshots/interior-desktop.png) |

| Mobile home | Mobile showroom | Engineering |
| --- | --- | --- |
| ![Mobile home](docs/screenshots/home-mobile.png) | ![Mobile showroom](docs/screenshots/configure-mobile.png) | ![Engineering](docs/screenshots/engineering-mobile.png) |

<details>
<summary>More desktop views</summary>

![Gallery](docs/screenshots/gallery-desktop.png)

![Engineering](docs/screenshots/engineering-desktop.png)

![Atelier](docs/screenshots/atelier-desktop.png)

</details>

## Stack

- Next.js App Router 16, React 19, TypeScript
- Three.js r180, WebGL 2, GLTFLoader, physically based material controls
- GSAP 3.15 + ScrollTrigger, native scroll, responsive CSS
- Local Inter and Instrument Serif fonts, WebP assets
- Static export; no backend, database, API keys or accounts required

## Run locally

Requires Node.js 24 and npm.

```bash
git clone https://github.com/AlgoNest-Labs/Veloris-GT.git
cd Veloris-GT
npm ci
npm run dev
```

Open http://localhost:3000.

```bash
npm run typecheck
npm run build
npm run check:export
```

The production website is generated under `out/`. Deploy with Vercel's Next.js preset or serve the static export at the root of a web server. The project is frontend-only.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Cinematic campaign |
| `/gt/` | Vehicle overview |
| `/engineering/` | Engineering and interactive details |
| `/gallery/` | Exterior photography, interior and live orbit |
| `/angles/` | 360° exploration with static fallback |
| `/atelier/` | Craft and interior |
| `/configure/` | Vehicle personalisation and configuration summary |
| `/viewing/` | Sample private-viewing request |
| `/contact/` | Fictional studio contact |

## Architecture

```text
app/                  Next.js routes and campaign styles
components/
  vehicle.ts          GLB loader, PBR finishes, lighting, camera and doors
  Showroom.tsx        Lazy WebGL renderer, visibility gating and cleanup
  Selection.ts        Per-tab material selections
  Gallery.tsx        Photography / orbit modes
  Cabin.tsx          Interior details and dialogs
  Plate.tsx          Responsive images and stale request protection
  Explainer.tsx      Engineering camera targets
  Studio.tsx         Configurator and summary
  film.ts            Scroll-linked scene playhead
public/
  models/            Optimized vehicle and original license notice
  motion/            91 current cinematic frames
  stills/            Model-derived exterior images
  cabin/             Responsive interior material variants
scripts/              Build checks, model adaptation and optional render pipeline
docs/screenshots/     V3 preview captures
```

The 3D view is loaded on demand, with rendering gated by visibility and a capped drawing resolution. Static image previews remain usable without WebGL. Material selections persist in the current browser session; explicit URL configuration parameters take precedence. Drag to orbit when the live canvas is available; focus it and use arrows, plus/minus, and Home to reset. Wheel changes on the vehicle require WebGL. The model has no embedded animation clips; the doors use existing hinge transforms.

### Optional offline render regeneration

The finished render files are included; no extra packages are necessary for normal development or deployment. To regenerate images, install the render-only tooling locally and run the desired target:

```bash
npm install --no-save --package-lock=false playwright@1.62.1 sharp@0.35.6
node scripts/render.cjs cabin
node scripts/render.cjs exterior
node scripts/render.cjs motion
```

The script uses a locally installed Edge browser by default (or the `BROWSER_CHANNEL` environment variable). The two-digit cabin suffix encodes leather (Oxblood/Carbon) and metal (Titanium/Champagne); render output depends on the browser and graphics environment. There is no separate dashboard material control. Do not overwrite assets without reviewing the rendered results.

## Verification

The publication snapshot passed `npm run typecheck`, `npm run build`, and `npm run check:export` on Windows. The export checker verifies all nine routes, local resources, 91 campaign frames, 40 interior render files, and structural model checks. Visual previews are included above. Rendering performance depends on device and GPU; no benchmark score is claimed.
## Model provenance and attribution

The 3D vehicle is adapted from [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/6927e3f720516e33929f0361d564a2c075f4b3d2/Models/CarConcept), created by **Eric Chadwick / © 2024 Darmstadt Graphics Group GmbH**, distributed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). See the [original model license notice](public/models/LICENSE.md).

The web adaptation removes plate and steering-emblem meshes, original variants, unused images and channels, and sidewall marking textures. Normals are repacked; runtime PBR finishes, lighting and camera choreography are customized. The original model remains separate; the published adapted GLB is 4,873,508 bytes with 95 meshes and 22 materials. Excluded logos and trademarks are not licensed by CC BY 4.0; see [upstream trademark notice](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/LICENSES/LicenseRef-LegalMark-Khronos.txt). The included model-derived imagery is based on the adapted vehicle.

The project is a concept portfolio piece. This repository does not imply affiliation with the original model creator or any automotive manufacturer. Original project source code is distributed under the root [MIT license](LICENSE). The adapted vehicle model and model-derived assets remain under CC BY 4.0 with the attribution and trademark exclusions described above.

---




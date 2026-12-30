# HH Enterprise website

Marketing and information site for a Karachi corrugated-packaging maker (cartons, paper cones, tubes,
printed cores, unit boxes). Audience: Pakistani textile mills, FMCG brands, electrical and film/foil
converters, exporters. Goal: inform and get a quote request (WhatsApp first).

## Stack and commands
React 18, Vite 5, react-router-dom 6, three 0.170 with @react-three/fiber 8, Lenis, GSAP ScrollTrigger.
- `npm run dev`: dev server
- `npm run build`: production build into `dist/`; `scripts/postbuild.mjs` then writes one prerendered
  `index.html` per route, `404.html`, `.htaccess`, `sitemap.xml` and `robots.txt` (see "Pages and routes")
- `npm run preview`: serve the build
Deploy: `.github/workflows/deploy.yml` (GitHub Pages). `VITE_BASE` sets the base path (default `/`).

## Status
Runs in the browser (checked 2026-11-07 with `npm run dev` and `npm run build` + preview): no console errors,
3D hero, scroll scenes and carton builder work in light and dark mode, at desktop and phone width, and the
reduced-motion fallbacks render. Not yet checked on a real phone or a low-end GPU.

## Structure
- `src/data/content.js`: all copy (products, industries, clients, FAQs, steps, business details)
- `src/data/guideBodies.js`: guide articles as HTML; links carry `data-to` and are routed by `Prose`
- `src/pages/*`: one file per route. `src/components/*`: shared UI. `src/lib/*`: helpers.
- `src/styles/site.css`: design tokens and all component styles. `story.css`: the pinned 3D scroll scenes.
- `src/three/*`: 3D scenes, each lazy-loaded. `Carton3D` (walls, 4 flaps, tape, printed sides), `Products3D`
  (cone, tube, core, unit box that rise out of the carton), `Scene` (hero), `BoardScene` (liner/flute layers,
  3 to 5 to 7-ply), `ConeScene` (paper cone, dimension drawing, yarn winding on), `FoldingCarton` + `BuilderScene`
  (carton builder), `textures.js`, `stage.js` (camera fit to the board frame, DOM labels, easing helpers).
- `components/ScrollScene.jsx`: shared pinned scroll section (board frame, canvas, text beats, labels).
  `Story.jsx` (hero) and `Scenes.jsx` (`BoardStory`, `ConeStory`) use it. `CartonBuilder.jsx` is the builder UI,
  used on the home page (`compact`) and at `/tools/carton-builder/`.

## Pages and routes
`src/data/routes.js` is the single list of pages: path, title, description, h1, lead (products and guides
come from `content.js`). The pages read their `<Seo>` and `PageHead` text from it (`routeMeta(path)`), and
`scripts/postbuild.mjs` uses the same list for `sitemap.xml` and to write `dist/<route>/index.html` for
every route: a copy of the built `index.html` with that page's title, description, canonical and og tags,
and a small static body in `#root` (h1, lead, main links). So pages open directly and on refresh on any
static hosting, not only GitHub Pages. `createRoot` replaces the static body; while JavaScript runs it is
hidden (`.js .prerender`, inline in `index.html`), without JavaScript it shows. `404.html` stays the plain
template; `.htaccess` (`ErrorDocument 404 <base>404.html`) covers Apache/cPanel. Adding a page: add it to
`routes.js` and `App.jsx`.

## How the 3D scenes work
`ScrollScene` renders a tall section with a sticky stage. A GSAP ScrollTrigger writes progress 0..1 into a
state object (`state.p`; the hero uses `lib/story.js`). It also measures the board frame (`state.board`) and
passes the DOM labels (`state.labels`). Each scene eases `p`, animates from it, and frames itself in the
board every frame (`fitCameraToBoard` for the board and cone scenes; the hero and the builder use
`localBounds` + `fitCameraToContent`, which measure the real model), so it sits in the middle of the
frame at any screen size. The scroll hint is drawn inside the hero's board frame. Canvases mount only near the viewport and render only on screen.
Hero (`Scene.jsx`, `Carton3D.jsx`, `Products3D.jsx`), in progress units: tape off 0.14 to 0.18; major
flaps open 0.18 to 0.32, then minor flaps 0.29 to 0.44; products sit on the carton floor and rise straight
up 0.44 to 0.7 (staggered); they go back down 0.72 to 0.86; minor flaps close 0.855 to 0.915, then major
flaps 0.905 to 0.965; tape back 0.965 to 0.995. Keep that order: it is what keeps flaps from cutting
through each other and products from passing through flaps. Flaps hinge on the outer top edge of their
wall. Every pose is a function of the eased scroll position only (no clock terms), so scrolling back plays
it in reverse. The hero camera frames the model's measured extents (`localBounds` + `fitCameraToContent`
in `stage.js`), not a fixed point, so the carton stays centred in the board at every size.
`.story--hero` slides under the sticky header (`--header-h`) so the first screen matches the pinned one.
In dev, `three/heroDebug.js` writes `window.__hero` (screen box vs board, product collisions with walls,
flaps and each other, rotation log); it is stripped from production builds.
Text beats fade over the `RANGES` arrays next to each scene.
With no WebGL or with reduced motion the hero falls back to the CSS carton (`CartonCSS.jsx`, `HeroStatic`)
and the other scenes to `ScrollSceneStatic` (the same text, no canvas).

Carton builder: `FoldingCarton` is a regular slotted carton built as hinges on one flat blank (panels L, W,
L, W, glue flap), so one model shows the flat sheet, closed box and open box. Every flap is half the
SHORTER of L and W, and the major flaps are on the longer panels, so closed they meet in the middle
whichever of L or W is bigger. Sheet size shown is 2L + 2W + 3.5 cm glue flap by H + min(L, W), without
thickness allowances; the page says so. Wall thickness per ply in the 3D view is for the picture only.
The pose depends only on the view and the visitor's dragging (no auto-rotate). Labels go through
`layoutLabels` in `stage.js` so they never overlap. Limits: each side 5–200 cm (clamped on blur, hint
while out of range); notes when the sheet is over 320 × 220 cm, the shape is over 10:1, or one carton is
over 0.5 CBM. These limits and thresholds are UI guidance, not company specs (owner to confirm).
In dev, `three/builderDebug.js` writes `window.__builder` (model box vs canvas, closed-flap gaps, label
overlaps); stripped from production builds.

Build: `vite.config.js` splits React, three and GSAP/Lenis into their own chunks so three.js only loads
when a 3D scene mounts. Keep it that way.

Developer credit: a thin, non-sticky bar above the header (`Header.jsx`, `.dev-bar` in `site.css`), text
and link from `DEV_CREDIT` in `lib/site.js` (the developer's WhatsApp, kept apart from `BUSINESS.wa`).
It sits in page flow, so at scroll 0 the hero starts one bar lower and pins once the bar has scrolled away;
`--header-h` stays the header's own height.

## Design decisions to keep
- Concept: kraft board plus flexo-ink blue. Packaging vocabulary: crop marks, fold lines, flute wave.
- Light and dark themes through `[data-theme]` on `<html>`; tokens in `:root` of `site.css`; choice saved
  in localStorage key `hhe-theme`; an inline script in `index.html` prevents a flash.
- Fonts: Archivo (display, expanded width), Public Sans (body), Noto Nastaliq Urdu (tagline).
- Sentence-case headings, no all-caps eyebrow labels, numbers only where content is a real sequence.
- Respect `prefers-reduced-motion`. Keep keyboard focus visible. Keep line length under about 70 characters.

## Content rules
- Do not invent facts about the company: no founding year, capacity, certifications, client counts,
  lead times or minimum orders. Say "ask us" or leave out.
- Contact details come from `BUSINESS` in `content.js` (phone/WhatsApp +92 321 2564714, hhe786pk@gmail.com,
  Gulberg, Karachi). Keep them in one place.
- Guide text is general industry information. Flag anything that needs the owner to confirm.
- The quote form has no backend: it builds a message and opens WhatsApp or the email app.

## Ideas for next steps
- Three.js: shader or lighting polish (soft shadows, better kraft material), a tube/core scene,
  a die-cut unit box in the builder, and checking frame rate on low-end Android phones.
- Owner to confirm: the cone scene copy (fit, four measurements, sample) and the 3.5 cm glue flap in the
  builder are general industry information, not company specs.
- Pre-render the routes (or move to a static-site generator) for better SEO, since this is a single-page app.
- Real product photos and a sample gallery once the owner supplies them.

- Business name: always write "HH Enterprise" (never the old long form of the name). Source lives in the GitHub repo anees2003/hh-enterprise; push only when the owner says so.

- Quote form: email goes through Web3Forms (VITE_WEB3FORMS_KEY in .env.local / GitHub Actions variable); WhatsApp opens via wa.me with the same text. Without the key it falls back to mailto.

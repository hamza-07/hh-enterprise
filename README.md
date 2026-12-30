# HH Enterprise: React site

React 18 + Vite + Three.js (react-three-fiber) + Lenis + GSAP.
Scroll-driven 3D scenes, a 3D carton builder, light and dark mode, WhatsApp and email quote form.

## Run on your computer

    npm install
    npm run dev

Open the address Vite prints (usually http://localhost:5173). Needs Node 18 or newer.

## Build

    npm run build        # output in dist/
    npm run preview      # try the built site locally

## Going live

There are two ways. Both need the same settings.

**1. GitHub Pages with GitHub Actions (automatic).**
Every push to `main` builds the site and publishes it. `.github/workflows/deploy.yml` does the work.
One-time setup in the repository on github.com:

- Settings > Pages > Source = **GitHub Actions**.
- Quote form email (optional): get a free key at https://web3forms.com with `hhe786pk@gmail.com`,
  then add it under Settings > Secrets and variables > Actions > **Variables** as `VITE_WEB3FORMS_KEY`.
  Without the key the form still works: it opens WhatsApp or the visitor's email app.
- The address is `https://<user>.github.io/<repo>/` (for this repo
  `https://anees2003.github.io/hh-enterprise/`). The workflow sets the base path for you.

**2. Upload a ready "live" folder (any static hosting).**
Build once, then upload everything inside `dist/` (not the `dist` folder itself) to the root of the
hosting. Keep the hidden `.nojekyll` and `.htaccess` files. Every page has its own folder with an
`index.html` (for example `about/index.html`), so direct links and refresh work on any static hosting;
`404.html` and `.htaccess` (Apache/cPanel) handle addresses that do not exist.

    # PowerShell, for https://anees2003.github.io/hh-enterprise/
    $env:VITE_BASE="/hh-enterprise/"; $env:VITE_SITE_URL="https://anees2003.github.io/hh-enterprise"; npm run build

    # Git Bash: add MSYS_NO_PATHCONV=1, or Git Bash turns "/hh-enterprise/" into a Windows path
    MSYS_NO_PATHCONV=1 VITE_BASE=/hh-enterprise/ VITE_SITE_URL=https://anees2003.github.io/hh-enterprise npm run build

For the email form in a local build, copy `.env.example` to `.env.local` and fill in the key.

**Own domain.** Set `VITE_BASE` to `/` and `VITE_SITE_URL` to `https://yourdomain.com` (as repository
variables for the GitHub Actions deploy, or in the build command above), then build again.
`sitemap.xml`, `robots.txt` and the per-page `index.html` files are written by `scripts/postbuild.mjs`
for whatever `VITE_BASE` and `VITE_SITE_URL` are. Page titles and descriptions live in `src/data/routes.js`.

## Where things are

| What | Where |
| --- | --- |
| Text: products, industries, clients, FAQs, steps | `src/data/content.js` |
| Guide articles (HTML) | `src/data/guideBodies.js` |
| Phone, WhatsApp, email, address | `BUSINESS` in `src/data/content.js` |
| 3D carton, flaps, tape, print | `src/three/Carton3D.jsx`, `src/three/textures.js` |
| Cone, tube, core, unit box | `src/three/Products3D.jsx` |
| Scroll story timing (when it opens, when products appear) | `src/three/Scene.jsx`, `src/components/Story.jsx` |
| Colours, light and dark theme | `src/styles/site.css` (`:root` blocks) |

## Notes

- Without WebGL, or with "reduce motion" turned on, the home page shows a simple CSS carton instead of the 3D scroll scene.
- The site is a single-page app. GitHub Pages serves `404.html` (a copy of `index.html`) for deep links, so every URL opens.
- The quote form has no server. It opens WhatsApp or the visitor's email app with the message filled in.

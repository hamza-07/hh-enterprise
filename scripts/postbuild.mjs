// Runs after `vite build`. No dependencies beyond Node.
// 1. 404.html: a copy of the plain index.html. GitHub Pages and Apache (.htaccess below) show it for
//    paths that do not exist; the app then shows its "page not found" view.
// 2. One index.html per route (dist/about/index.html, dist/services/<slug>/index.html, ...), so every
//    page opens directly and on refresh on ANY static hosting, with its own title, description,
//    canonical and share tags, and a small static body (heading, one line, main links) for visitors
//    without JavaScript and for search engines. React replaces that body when it starts.
// 3. sitemap.xml and robots.txt for the address the site is built for (VITE_SITE_URL).
// 4. .htaccess for Apache/cPanel: missing paths get 404.html. Harmless on GitHub Pages.
// The route list comes from src/data/routes.js, the same list the pages read their titles from.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { NAV_LINKS, ROUTES } from "../src/data/routes.js";

const DEFAULT_SITE_URL = "https://anees2003.github.io/hh-enterprise";
const site = (process.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, "");
// Same rule as vite.config.js; always starts and ends with "/".
const base = `/${(process.env.VITE_BASE || "/").replace(/^\/+|\/+$/g, "")}/`.replace(/\/+/g, "/");

if (!existsSync("dist/index.html")) {
  console.error("postbuild: dist/index.html not found, nothing to do");
  process.exit(1);
}

const template = readFileSync("dist/index.html", "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const link = (path) => `${base}${path.replace(/^\//, "")}`;

// Fail loudly if the template ever changes shape, instead of writing pages without their meta.
function replaceOnce(html, pattern, replacement, what) {
  if (!pattern.test(html)) throw new Error(`postbuild: could not find ${what} in dist/index.html`);
  return html.replace(pattern, replacement);
}

function renderRoute(r) {
  const url = `${site}${r.path}`;
  let html = template;
  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(r.title)}</title>`, "<title>");
  html = replaceOnce(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(r.description)}" />`, "meta description");
  html = replaceOnce(html, /<meta property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="${esc(r.type)}" />`, "og:type");
  html = replaceOnce(html, /<meta property="og:image" content="[^"]*"\s*\/?>/, [
    `<meta property="og:image" content="${esc(`${site}/img/og.png`)}" />`,
    `<meta property="og:title" content="${esc(r.title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
  ].join("\n    "), "og:image");

  const nav = [...NAV_LINKS, ["Get a quote", "/contact/"]]
    .map(([label, to]) => `<a href="${esc(link(to))}">${esc(label)}</a>`)
    .join(" ");
  const body = [
    `<div class="prerender wrap">`,
    `<p><a href="${esc(link("/"))}">HH Enterprise</a></p>`,
    `<h1>${esc(r.h1)}</h1>`,
    `<p>${esc(r.lead)}</p>`,
    `<nav aria-label="Main">${nav}</nav>`,
    `</div>`,
  ].join("");
  html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`, '<div id="root">');
  return html;
}

// 404 first, from the untouched template.
writeFileSync("dist/404.html", template);
writeFileSync("dist/.nojekyll", "");

for (const r of ROUTES) {
  const file = r.path === "/" ? "dist/index.html" : join("dist", r.path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, renderRoute(r));
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...ROUTES.map((r) => `  <url><loc>${site}${r.path}</loc></url>`),
  "</urlset>",
  "",
].join("\n");
writeFileSync("dist/sitemap.xml", sitemap);
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
writeFileSync("dist/.htaccess", `# Apache / cPanel: show the site's own "page not found" for missing paths.\nErrorDocument 404 ${base}404.html\n`);

console.log(`postbuild: ${ROUTES.length} routes prerendered, plus 404.html, .nojekyll, .htaccess, robots.txt and sitemap.xml (base ${base}, site ${site})`);

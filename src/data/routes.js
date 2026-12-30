// Every page of the site, in one place. Read by the pages (title, description, heading) and by
// scripts/postbuild.mjs (sitemap.xml and a prerendered index.html per route), so the two never differ.
// Plain data: Node imports this file directly, so no Vite-only features here.
import { GUIDES, PRODUCTS } from "./content.js";

const page = (path, title, description, h1, lead, type = "website") => ({ path, title, description, h1, lead, type });

export const ROUTES = [
  page(
    "/",
    "Corrugated cartons and paper cones in Karachi | HH Enterprise",
    "HH Enterprise makes corrugated cartons, paper cones, tubes, printed cores and unit boxes in Karachi for textile mills, brands and exporters across Pakistan.",
    "Strong packaging, made in Karachi.",
    "Corrugated cartons, paper cones, tubes, printed cores and unit boxes for textile mills, factories, brands and exporters across Pakistan.",
  ),
  page(
    "/services/",
    "Packaging services in Karachi | Cartons, cones, tubes, cores",
    "Corrugated cartons, textile paper cones, paper tubes, printed cores and unit boxes made to size in Karachi, Pakistan.",
    "Everything we make",
    "Five product lines, all made to your size. Choose one to see what you can specify and what to send us.",
  ),
  ...PRODUCTS.map((p) => page(`/services/${p.slug}/`, p.title, p.desc, p.name, p.lead)),
  page(
    "/industries/",
    "Packaging for textile, FMCG, electrical and export | Karachi",
    "How packaging needs differ for textile mills, FMCG brands, electrical makers, foil and film converters and exporters in Pakistan.",
    "Packaging for Pakistan's industries",
    "Textile mills, FMCG brands, electrical makers, film and foil converters and exporters all pack differently. Here is what each usually needs.",
  ),
  page(
    "/process/",
    "How to order packaging from us | Karachi",
    "How an order works at HH Enterprise: send your spec, get a plan and price, approve a sample, production and delivery.",
    "How an order works",
    "From your first message to delivery in five steps. Here is what happens and what we need from you.",
  ),
  page(
    "/guides/",
    "Packaging guides for Pakistani buyers | Flutes, sizes, export",
    "Plain guides on corrugated flutes and ply, measuring cartons, export carton checklists and choosing paper cones.",
    "Guides and tools for packaging buyers",
    "Short, plain guides on choosing board, measuring cartons, shipping for export and ordering paper cones.",
  ),
  ...GUIDES.map((g) => page(`/guides/${g.slug}/`, `${g.title} | HH Enterprise`, g.desc, g.title, g.summary, "article")),
  page(
    "/tools/carton-cbm/",
    "Carton volume (CBM) calculator | HH Enterprise",
    "Free carton volume calculator. Enter length, width, height and quantity to get CBM per carton and for your whole order.",
    "Carton volume calculator",
    "Enter the carton size and the quantity. See the volume of one carton and of the whole order in cubic metres (CBM).",
  ),
  page(
    "/tools/carton-builder/",
    "3D carton builder | Size, flat sheet and CBM | HH Enterprise",
    "Enter a carton's inside length, width and height and see it in 3D: closed, open or as the flat sheet before folding. Get the volume and a rough board area, then send the size for a quote.",
    "Build your carton in 3D",
    "Enter the inside size. Turn the carton, open it, or unfold it into the flat sheet it is cut from. Then send the size to us for a price.",
  ),
  page(
    "/about/",
    "About HH Enterprise | Packaging maker in Karachi",
    "HH Enterprise is a Karachi packaging manufacturer making corrugated cartons, paper cones, tubes and printed cores for Pakistani businesses.",
    "A Karachi packaging maker built on trust",
    "HH Enterprise makes corrugated cartons, boxes, sheets, paper cones, tubes and printed cores for businesses across Pakistan.",
  ),
  page(
    "/contact/",
    "Contact and quote request | HH Enterprise, Karachi",
    "Request a quote for corrugated cartons, paper cones, tubes, printed cores or unit boxes. Call, WhatsApp or email HH Enterprise in Karachi.",
    "Ask for a quote",
    // Contact.jsx swaps this for the email wording when the Web3Forms key is set.
    "Fill in what you know. The form opens WhatsApp or your email with your message ready to send. Nothing is stored on this website.",
  ),
];

const BY_PATH = new Map(ROUTES.map((r) => [r.path, r]));
export const routeMeta = (path) => BY_PATH.get(path);

// Main links for the static (prerendered) page body.
export const NAV_LINKS = [
  ["Services", "/services/"],
  ["Industries", "/industries/"],
  ["Guides", "/guides/"],
  ["About", "/about/"],
  ["Contact", "/contact/"],
];

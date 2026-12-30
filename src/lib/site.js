import { BUSINESS, PRODUCTS, INDUSTRIES } from "../data/content";

// BASE_URL always ends with "/" (for example "/" locally, "/hh-enterprise/" on GitHub Pages).
export const BASE = import.meta.env.BASE_URL;
export const asset = (p) => `${BASE}${String(p).replace(/^\//, "")}`;

// Used for canonical links and share previews. Set VITE_SITE_URL when you have a custom domain.
export const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://anees2003.github.io/hh-enterprise").replace(/\/$/, "");

export const waLink = (text = "Hello HH Enterprise, I would like a quote.") =>
  `https://wa.me/${BUSINESS.wa}?text=${encodeURIComponent(text)}`;

// Developer credit in the thin bar above the header. Deliberately separate from BUSINESS: this is the
// site developer's WhatsApp, not the company's.
export const DEV_CREDIT = {
  name: "Anees ur Rehman",
  href: "https://wa.me/923471615868?text=Hi%20Anees,%20I%20visited%20your%20website%20and%20would%20like%20to%20discuss%20a%20project.",
};

export const productBySlug = (slug) => PRODUCTS.find((p) => p.slug === slug);
export const industryName = (id) => INDUSTRIES.find((i) => i.id === id)?.name;

export function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

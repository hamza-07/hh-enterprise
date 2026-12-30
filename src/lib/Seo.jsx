import { useEffect } from "react";
import { SITE_URL } from "./site";

function setTag(selector, create, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(create);
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
}

// Sets the title, description, canonical, share tags and JSON-LD for the current page.
export default function Seo({ title, description, path = "/", schema, type = "website" }) {
  useEffect(() => {
    const url = `${SITE_URL}${path}`;
    document.title = title;
    setTag('meta[name="description"]', "meta", { name: "description", content: description });
    setTag('link[rel="canonical"]', "link", { rel: "canonical", href: url });
    setTag('meta[property="og:title"]', "meta", { property: "og:title", content: title });
    setTag('meta[property="og:description"]', "meta", { property: "og:description", content: description });
    setTag('meta[property="og:url"]', "meta", { property: "og:url", content: url });
    setTag('meta[property="og:type"]', "meta", { property: "og:type", content: type });
    setTag('meta[property="og:image"]', "meta", { property: "og:image", content: `${SITE_URL}/img/og.png` });

    document.head.querySelectorAll("script[data-seo-ld]").forEach((n) => n.remove());
    (schema || []).forEach((obj) => {
      const s = document.createElement("script");
      s.type = "application/ld+json";
      s.setAttribute("data-seo-ld", "1");
      s.textContent = JSON.stringify(obj);
      document.head.appendChild(s);
    });
    return () => document.head.querySelectorAll("script[data-seo-ld]").forEach((n) => n.remove());
  }, [title, description, path, type, JSON.stringify(schema || [])]);
  return null;
}

export const faqSchema = (items) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
});

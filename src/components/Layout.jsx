import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { WhatsAppIcon } from "./Icons";
import { waLink } from "../lib/site";
import { ScrollTrigger, scrollToTarget, startSmoothScroll } from "../lib/smooth";

export default function Layout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    startSmoothScroll();
  }, []);

  // Scroll to the top on a new page, or to the #section when the link has one.
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        requestAnimationFrame(() => scrollToTarget(el));
        return;
      }
    }
    scrollToTarget(0, true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname, hash]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main"><Outlet /></main>
      <Footer />
      <a className="wa-float" href={waLink()} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
        <WhatsAppIcon /><span>WhatsApp</span>
      </a>
    </>
  );
}

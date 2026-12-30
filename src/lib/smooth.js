import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./site";

gsap.registerPlugin(ScrollTrigger);

let lenis = null;
let tickFn = null;

// Smooth scrolling that also feeds GSAP ScrollTrigger. Skipped when the visitor asks for reduced motion.
export function startSmoothScroll() {
  if (lenis || prefersReducedMotion()) return;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  tickFn = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tickFn);
  gsap.ticker.lagSmoothing(0);
}

export function stopSmoothScroll() {
  if (!lenis) return;
  gsap.ticker.remove(tickFn);
  lenis.destroy();
  lenis = null;
}

export function scrollToTarget(target, immediate = false) {
  if (lenis) lenis.scrollTo(target, { immediate, offset: -88 });
  else if (typeof target === "number") window.scrollTo({ top: target });
  else target?.scrollIntoView({ block: "start" });
}

export { gsap, ScrollTrigger };

import { Suspense, useEffect, useRef, useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { gsap, ScrollTrigger } from "../lib/smooth";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// A tall section with a pinned stage: a kraft board frame, a 3D canvas over it, and text beats
// that fade in and out as you scroll. Scroll progress (0..1) is written to `state.p` for the scene.
// The scene also gets `state.board` (the frame's box in canvas pixels) and `state.labels`
// (DOM labels it can place over 3D points).
export default function ScrollScene({
  Scene, state, ranges, beats, labels = [], length = 360, flip = false, intro = false,
  hint, fallback = null, label, className = "",
}) {
  const { theme } = useTheme();
  const section = useRef(null);
  const pin = useRef(null);
  const board = useRef(null);
  const beatEls = useRef([]);
  const labelEls = useRef([]);
  const hintEl = useRef(null);
  const [near, setNear] = useState(intro);
  const [active, setActive] = useState(intro);

  // Mount the canvas when the section is close, render frames only while it is on screen.
  useEffect(() => {
    const el = section.current;
    const ioNear = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "100% 0px" });
    const ioActive = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "120px 0px" });
    ioNear.observe(el);
    ioActive.observe(el);
    return () => { ioNear.disconnect(); ioActive.disconnect(); };
  }, []);

  // Where the board frame sits inside the stage, so the scene can centre itself on it.
  useEffect(() => {
    const measure = () => {
      if (!pin.current || !board.current) return;
      const p = pin.current.getBoundingClientRect();
      const b = board.current.getBoundingClientRect();
      state.board = { x: b.left - p.left, y: b.top - p.top, w: b.width, h: b.height };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(pin.current);
    ro.observe(board.current);
    return () => ro.disconnect();
  }, [state]);

  useEffect(() => {
    state.labels = labelEls.current;
  }, [state, labels.length]);

  useEffect(() => {
    const paint = (p) => {
      ranges.forEach(([s, e], i) => {
        const el = beatEls.current[i];
        if (!el) return;
        const o = smooth(s - 0.04, s, p) * (1 - smooth(e, e + 0.04, p));
        const shift = (1 - smooth(s - 0.04, s, p)) * 28 - smooth(e, e + 0.04, p) * 28;
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translateY(${shift.toFixed(1)}px)`;
        el.style.pointerEvents = o > 0.6 ? "auto" : "none";
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
        el.setAttribute("aria-hidden", o < 0.15 ? "true" : "false");
      });
      if (hintEl.current) hintEl.current.style.opacity = String(1 - smooth(0.02, 0.08, p));
    };

    const ctx = gsap.context(() => {
      if (intro) gsap.from(".beat--first > *", { y: 26, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.09, delay: 0.15 });
      ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => { state.p = self.progress; paint(self.progress); },
        onRefresh: (self) => { state.p = self.progress; paint(self.progress); },
      });
    }, section);
    state.p = 0;
    paint(0);
    return () => ctx.revert();
  }, [state, ranges, intro]);

  return (
    <section
      className={`story${flip ? " story--flip" : ""} ${className}`}
      ref={section}
      aria-label={label}
      style={{ "--len": length }}
    >
      <div className="story-pin" ref={pin}>
        <div className="story-board" ref={board}>
          <span aria-hidden="true"><span className="crop crop--tl" /><span className="crop crop--tr" /><span className="crop crop--bl" /><span className="crop crop--br" /></span>
          {/* Inside the frame, so it never sits on the text beside it (the hero tagline on short screens). */}
          {hint && <p className="story-hint" ref={hintEl}>{hint}</p>}
        </div>

        <div className="story-canvas" aria-hidden="true">
          {near ? (
            <Suspense fallback={fallback}>
              <Scene theme={theme} active={active} state={state} />
            </Suspense>
          ) : fallback}
        </div>

        {labels.length > 0 && (
          <div className="scene-labels" aria-hidden="true">
            {labels.map((t, i) => (
              <span key={t} className="scene-label" ref={(el) => { labelEls.current[i] = el; }}>{t}</span>
            ))}
          </div>
        )}

        <div className="story-copy">
          <div className="wrap story-wrap">
            {beats.map((b, i) => (
              <div key={i} className={`beat${i === 0 && intro ? " beat--first" : ""}`} ref={(el) => { beatEls.current[i] = el; }}>
                {b}
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

// Without WebGL or with reduced motion: the same beats as a plain section.
export function ScrollSceneStatic({ beats, label }) {
  return (
    <section className="sec scene-static" aria-label={label}>
      <div className="wrap scene-static-grid">
        {beats.map((b, i) => <div key={i} className="scene-static-item">{b}</div>)}
      </div>
    </section>
  );
}

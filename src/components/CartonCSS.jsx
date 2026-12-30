import { useEffect, useRef, useState } from "react";
import { asset, prefersReducedMotion } from "../lib/site";

const UP = "M8 19V6M4 10l4-4 4 4M17 19V6M13 10l4-4 4 4";
const GLASS = "M7 3h10l-1 8a4 4 0 0 1-8 0L7 3zM12 15v6M8 21h8";
const DRY = "M3 12a9 9 0 0 1 18 0H3zM12 12v7a2 2 0 0 0 4 0";
const Mark = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// CSS 3D carton. It is the fallback when WebGL is missing or the visitor prefers reduced motion,
// and it shows while the 3D scene is still loading.
export default function CartonCSS({ interactive = true }) {
  const cartonRef = useRef(null);
  const stageRef = useRef(null);
  const [open, setOpen] = useState(false);
  const view = useRef({ rx: -24, ry: -32, drag: false, x: 0, y: 0, idle: 0 });

  const paint = () => {
    const c = cartonRef.current;
    if (!c) return;
    c.style.setProperty("--rx", `${view.current.rx}deg`);
    c.style.setProperty("--ry", `${view.current.ry}deg`);
  };

  useEffect(() => {
    paint();
    const reduce = prefersReducedMotion();
    const timer = setTimeout(() => setOpen(true), reduce ? 0 : 900);
    let raf = 0;
    const tick = () => {
      const v = view.current;
      if (!reduce && interactive && !v.drag && !document.hidden) {
        v.idle += 1;
        if (v.idle > 30) { v.ry += 0.18; paint(); }
      }
      raf = requestAnimationFrame(tick);
    };
    if (!reduce) raf = requestAnimationFrame(tick);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [interactive]);

  const down = (e) => {
    if (e.target.closest("button")) return;
    const v = view.current;
    v.drag = true; v.x = e.clientX; v.y = e.clientY; v.idle = 0;
    try { stageRef.current.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  };
  const move = (e) => {
    const v = view.current;
    if (!v.drag) return;
    v.ry += (e.clientX - v.x) * 0.55;
    v.rx = Math.max(-78, Math.min(-4, v.rx - (e.clientY - v.y) * 0.35));
    v.x = e.clientX; v.y = e.clientY; paint();
  };
  const up = () => { view.current.drag = false; view.current.idle = 0; };
  const key = (e) => {
    const v = view.current;
    if (e.key === "ArrowLeft") v.ry -= 12;
    else if (e.key === "ArrowRight") v.ry += 12;
    else if (e.key === "ArrowUp") v.rx = Math.max(-78, v.rx - 6);
    else if (e.key === "ArrowDown") v.rx = Math.min(-4, v.rx + 6);
    else return;
    e.preventDefault(); paint();
  };

  const mark = asset("img/hhe-mark.png");
  return (
    <div
      ref={stageRef}
      className="stage"
      tabIndex={0}
      role="group"
      aria-label="3D model of a corrugated carton printed with the HHE logo. Drag to turn it, or use the arrow keys."
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
    >
      <span className="crop crop--tl" /><span className="crop crop--tr" /><span className="crop crop--bl" /><span className="crop crop--br" />
      <div className="floor" />
      <div className="scene" aria-hidden="true">
        <div ref={cartonRef} className={`carton${open ? " is-open" : ""}`}>
          <div className="face f-front">
            <div className="print">
              <img src={mark} alt="" />
              <b>HH Enterprise</b>
              <small>Mfg. of corrugated cartons</small>
              <div className="marks"><Mark d={UP} /><Mark d={GLASS} /><Mark d={DRY} /></div>
            </div>
            <div className="flap flap--major" />
          </div>
          <div className="face f-back"><div className="print"><img src={mark} alt="" /><small>Karachi, Pakistan</small></div><div className="flap flap--major" /></div>
          <div className="face f-right"><div className="print print--stamp"><b>Made in Pakistan</b></div><div className="flap flap--minor" /></div>
          <div className="face f-left"><div className="print"><div className="marks"><Mark d={UP} /><Mark d={DRY} /></div><small>Handle with care</small></div><div className="flap flap--minor" /></div>
          <div className="face f-bottom" />
        </div>
      </div>
      {interactive && (
        <>
          <p className="stage-note">Drag to turn it</p>
          <button className="stage-btn" type="button" aria-pressed={open} onClick={() => setOpen((o) => !o)}>
            {open ? "Close the box" : "Open the box"}
          </button>
        </>
      )}
    </div>
  );
}

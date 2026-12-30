import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { hasWebGL, prefersReducedMotion, waLink } from "../lib/site";
import { WhatsAppIcon } from "./Icons";

const BuilderScene = lazy(() => import("../three/BuilderScene"));
const GLUE_CM = 3.5; // same as the 3D model

// Each side 5–200 cm. These limits and the notes below are general guidance for the tool, not
// HH Enterprise's own machine limits (owner to confirm).
const UNITS = {
  cm: { label: "cm", toCm: 1, min: 5, max: 200, step: 0.5, dp: 1 },
  mm: { label: "mm", toCm: 0.1, min: 50, max: 2000, step: 5, dp: 0 },
  in: { label: "inch", toCm: 2.54, min: 2, max: 80, step: 0.25, dp: 2 },
};
const SHEET_MAX = { length: 320, height: 220 }; // cm, larger than most single corrugated sheets
const THIN_RATIO = 10;
const BIG_CBM = 0.5;
const VIEWS = [["closed", "Closed"], ["open", "Open top"], ["flat", "Flat sheet"]];
const PLIES = [["3", "3-ply"], ["5", "5-ply"], ["7", "7-ply"]];
const SIDES = [["l", "Length"], ["w", "Width"], ["h", "Height"]];

const num = (s) => { const n = parseFloat(s); return Number.isFinite(n) && n > 0 ? n : 0; };
const fmt = (n, d) => (Number.isFinite(n) ? n.toLocaleString("en-PK", { maximumFractionDigits: d }) : "—");

function Seg({ label, options, value, onChange }) {
  const refs = useRef({});
  const keys = options.map(([k]) => k);
  const onKey = (e, i) => {
    let j = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % keys.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + keys.length) % keys.length;
    else return;
    e.preventDefault();
    onChange(keys[j]);
    refs.current[keys[j]]?.focus();
  };
  return (
    <div className="seg seg--sm" role="radiogroup" aria-label={label}>
      {options.map(([k, text], i) => (
        <button
          key={k}
          ref={(el) => { refs.current[k] = el; }}
          type="button"
          role="radio"
          aria-checked={k === value}
          tabIndex={k === value ? 0 : -1}
          onClick={() => onChange(k)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export default function CartonBuilder({ compact = false }) {
  const { theme } = useTheme();
  const [unit, setUnit] = useState("cm");
  const [size, setSize] = useState({ l: "40", w: "30", h: "25" });
  const [ply, setPly] = useState("3");
  const [view, setView] = useState("closed");
  const [print, setPrint] = useState(true);
  const [qty, setQty] = useState("1000");
  const [gl] = useState(() => hasWebGL());
  const [reduce] = useState(() => prefersReducedMotion());
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const stage = useRef(null);
  const ui = useRef({ dYaw: 0, dPitch: 0, dragging: false, idle: 0, labels: {}, x: 0, y: 0 });

  const U = UNITS[unit];
  const valid = num(size.l) > 0 && num(size.w) > 0 && num(size.h) > 0;
  // Typed values may be out of range while someone is typing; everything below (the model and the
  // numbers) uses the value clamped to the limits, and the field itself is clamped on blur.
  const clampU = (v) => Math.min(U.max, Math.max(U.min, v || U.min));
  const outOfRange = SIDES.some(([k]) => num(size[k]) > 0 && (num(size[k]) < U.min || num(size[k]) > U.max));
  const cm = { l: clampU(num(size.l)) * U.toCm, w: clampU(num(size.w)) * U.toCm, h: clampU(num(size.h)) * U.toCm };
  const dims = useMemo(() => ({ l: cm.l, w: cm.w, h: cm.h }), [cm.l, cm.w, cm.h]);
  const clampField = (k) => () => setSize((s) => (num(s[k]) > 0 ? { ...s, [k]: String(+clampU(num(s[k])).toFixed(U.dp)) } : s));

  // Length is the longer side of the opening. If the width is longer, say so.
  const swapped = valid && cm.w > cm.l;

  // Regular slotted carton: flaps are half the shorter side of the opening, top and bottom.
  const blankL = 2 * cm.l + 2 * cm.w + GLUE_CM;
  const blankW = cm.h + Math.min(cm.l, cm.w);
  const area = (blankL * blankW) / 1e4;
  const vol = (cm.l * cm.w * cm.h) / 1e6;
  const q = Math.floor(num(qty));
  const tooBigSheet = valid && (blankL > SHEET_MAX.length || blankW > SHEET_MAX.height);
  const thin = valid && Math.max(cm.l, cm.w, cm.h) / Math.min(cm.l, cm.w, cm.h) > THIN_RATIO;
  const bigBox = valid && vol > BIG_CBM;
  const fromCm = (v) => v / U.toCm;
  const shown = (v) => `${fmt(fromCm(v), U.dp)} ${U.label}`;

  const changeUnit = (next) => {
    const f = UNITS[unit].toCm / UNITS[next].toCm;
    const conv = (s) => (num(s) ? String(+(num(s) * f).toFixed(UNITS[next].dp)) : s);
    setSize((s) => ({ l: conv(s.l), w: conv(s.w), h: conv(s.h) }));
    setUnit(next);
  };

  useEffect(() => {
    const el = stage.current;
    const ioNear = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "60% 0px" });
    const ioActive = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "60px 0px" });
    ioNear.observe(el);
    ioActive.observe(el);
    return () => { ioNear.disconnect(); ioActive.disconnect(); };
  }, []);

  // Drag to turn the carton. Vertical drags on touch screens still scroll the page.
  const down = (e) => {
    const u = ui.current;
    u.dragging = true; u.x = e.clientX; u.y = e.clientY; u.idle = 0;
    try { stage.current.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  };
  const move = (e) => {
    const u = ui.current;
    if (!u.dragging) return;
    u.dYaw += (e.clientX - u.x) * 0.01;
    u.dPitch += (e.clientY - u.y) * 0.006;
    u.x = e.clientX; u.y = e.clientY;
  };
  const up = () => { ui.current.dragging = false; ui.current.idle = 0; };
  const key = (e) => {
    const u = ui.current;
    if (e.key === "ArrowLeft") u.dYaw -= 0.2;
    else if (e.key === "ArrowRight") u.dYaw += 0.2;
    else if (e.key === "ArrowUp") u.dPitch -= 0.12;
    else if (e.key === "ArrowDown") u.dPitch += 0.12;
    else return;
    u.idle = 0;
    e.preventDefault();
  };
  const setLabel = (k) => (el) => { ui.current.labels[k] = el; };

  const sizeText = `${fmt(num(size.l), U.dp)} × ${fmt(num(size.w), U.dp)} × ${fmt(num(size.h), U.dp)} ${U.label}`;
  const message = [
    "Hello HH Enterprise, I would like a quote for corrugated cartons.",
    "",
    `Inside size (L × W × H): ${sizeText}`,
    `Board: ${ply}-ply`,
    q > 0 ? `Quantity: ${q.toLocaleString("en-PK")}` : null,
    `Print: ${print ? "logo print (artwork to follow)" : "plain"}`,
  ].filter(Boolean).join("\n");
  const quoteUrl = `/contact/?product=${encodeURIComponent("Corrugated cartons")}&size=${encodeURIComponent(sizeText)}${q > 0 ? `&qty=${q}` : ""}&notes=${encodeURIComponent(`${ply}-ply${print ? ", logo print" : ""}`)}#quote`;

  const describe = valid
    ? `3D model of a ${ply}-ply carton, inside size ${sizeText}, shown ${view === "flat" ? "as a flat sheet before folding" : view === "open" ? "with the top open" : "closed"}.`
    : "3D model of a carton. Enter a length, width and height.";

  return (
    <div className={`builder${compact ? " builder--compact" : ""}`}>
      <div className="builder-stage-wrap">
        <div
          ref={stage}
          className="builder-stage"
          role="img"
          aria-label={describe}
          tabIndex={0}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={key}
        >
          <span className="crop crop--tl" /><span className="crop crop--tr" /><span className="crop crop--bl" /><span className="crop crop--br" />
          {gl && near ? (
            <Suspense fallback={<p className="builder-wait">Loading the 3D view…</p>}>
              <BuilderScene active={active} dims={dims} ply={ply} view={view} print={print} theme={theme} ui={ui} reduce={reduce} />
            </Suspense>
          ) : !gl ? (
            <p className="builder-wait">The 3D view needs WebGL, which this browser does not offer. The numbers below still work.</p>
          ) : null}
          <div className="builder-labels" aria-hidden="true">
            <span className="scene-label" ref={setLabel("L")}>L {valid ? shown(cm.l) : "—"}</span>
            <span className="scene-label" ref={setLabel("W")}>W {valid ? shown(cm.w) : "—"}</span>
            <span className="scene-label" ref={setLabel("H")}>H {valid ? shown(cm.h) : "—"}</span>
            <span className="scene-label" ref={setLabel("BL")}>Sheet {valid ? shown(blankL) : "—"}</span>
            <span className="scene-label" ref={setLabel("BW")}>{valid ? shown(blankW) : "—"}</span>
          </div>
          <p className="builder-note">{view === "flat" ? "The flat sheet before it is folded" : "Drag to turn it"}</p>
        </div>
        <Seg label="View" options={VIEWS} value={view} onChange={setView} />
      </div>

      <form className="builder-form" onSubmit={(e) => e.preventDefault()}>
        <div className="builder-row">
          <h3>Inside size</h3>
          <Seg label="Unit" options={Object.entries(UNITS).map(([k, u]) => [k, u.label])} value={unit} onChange={changeUnit} />
        </div>
        {SIDES.map(([k, label]) => (
          <div className="field field--range" key={k}>
            <label htmlFor={`cb-${k}`}>{label}</label>
            <input
              type="range"
              aria-label={`${label} slider`}
              min={U.min} max={U.max} step={U.step}
              value={Math.min(U.max, Math.max(U.min, num(size[k]) || U.min))}
              onChange={(e) => setSize((s) => ({ ...s, [k]: e.target.value }))}
            />
            <div className="unit-input">
              <input
                id={`cb-${k}`}
                type="number"
                inputMode="decimal"
                step="any"
                min={U.min}
                max={U.max}
                value={size[k]}
                onChange={(e) => setSize((s) => ({ ...s, [k]: e.target.value }))}
                onBlur={clampField(k)}
              />
              <span>{U.label}</span>
            </div>
          </div>
        ))}
        {outOfRange && (
          <p className="small builder-hint" role="status" style={{ margin: 0 }}>
            Each side can be {U.min}–{U.max} {U.label}. The 3D view uses the nearest size inside that range.
          </p>
        )}
        {swapped && <p className="small muted" role="status" style={{ margin: 0 }}>Length is usually the longer side of the opening. Your width is longer, which is fine if that is how the product goes in.</p>}

        <div className="builder-row">
          <h3>Board</h3>
          <Seg label="Board" options={PLIES} value={ply} onChange={setPly} />
        </div>
        <label className="check">
          <input type="checkbox" checked={print} onChange={(e) => setPrint(e.target.checked)} />
          Show a print area for your logo
        </label>
        <div className="field">
          <label htmlFor="cb-q">Number of cartons</label>
          <input id="cb-q" type="number" inputMode="numeric" min="0" step="1" value={qty} onChange={(e) => setQty(e.target.value)} />
        </div>

        <div className="result" aria-live="polite">
          <div><b>{valid ? fmt(vol, 4) : "—"}</b><span>CBM per carton</span></div>
          <div><b>{valid ? fmt(area, 3) : "—"}</b><span>m² of board per carton (rough)</span></div>
          <div><b>{valid && q > 0 ? fmt(vol * q, 2) : "—"}</b><span>CBM for {q > 0 ? q.toLocaleString("en-PK") : "your"} cartons</span></div>
          <div><b>{valid && q > 0 ? fmt(area * q, 0) : "—"}</b><span>m² of board in total (rough)</span></div>
        </div>
        {tooBigSheet && (
          <p className="small builder-hint" role="status" style={{ margin: 0 }}>
            This carton needs a sheet larger than most corrugated board. Try a smaller size, or ask us about a two-piece carton.
          </p>
        )}
        {thin && (
          <p className="small builder-hint" role="status" style={{ margin: 0 }}>Very long, thin shape. Check the numbers.</p>
        )}
        {bigBox && (
          <p className="small builder-hint" role="status" style={{ margin: 0 }}>Large carton: check it fits your truck or container.</p>
        )}
        {!compact && (
          <p className="small muted" style={{ margin: 0 }}>
            Flat sheet for this style of carton (regular slotted): 2 × length + 2 × width + a glue flap of about {GLUE_CM} cm,
            by height + the shorter of length and width (the flaps are half that side, top and bottom). Real sheets add allowances for board thickness and trim, so we confirm the final size with your quote.
            Volume uses the inside size; the outside is a little larger.
          </p>
        )}

        <div className="btn-row">
          <a className={`btn btn--wa${valid ? "" : " is-disabled"}`} href={valid ? waLink(message) : undefined} aria-disabled={!valid} target="_blank" rel="noopener">
            <WhatsAppIcon />Send this size on WhatsApp
          </a>
          <Link className="btn btn--ghost" to={quoteUrl}>Use it in the quote form</Link>
        </div>
        {compact && <p className="small" style={{ margin: 0 }}><Link to="/tools/carton-builder/">Open the full carton builder</Link></p>}
      </form>
    </div>
  );
}

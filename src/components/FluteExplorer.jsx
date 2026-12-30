import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

const FLUTES = {
  A: { mm: "about 4.5–4.8 mm", per: "about 100–110 per metre", h: 70, p: 139, best: "Cushioning and top-to-bottom stacking strength", print: "Rougher surface, best for plain or simple print", use: "Fragile or light goods that need a cushion" },
  B: { mm: "about 2.5–3.0 mm", per: "about 150 per metre", h: 39, p: 97, best: "Stiff walls and good flat-crush resistance", print: "Smoother surface, takes print well", use: "Tins, bottles with dividers, die-cut boxes" },
  C: { mm: "about 3.5–4.0 mm", per: "about 125–130 per metre", h: 54, p: 117, best: "A balance of stacking strength and cushioning", print: "Fair print surface", use: "The usual choice for general shipping cartons" },
  E: { mm: "about 1.2–1.8 mm", per: "about 290 per metre", h: 22, p: 51, best: "Thin, smooth and easy to fold", print: "Best print quality of the four", use: "Unit boxes and retail packs" },
};
const KEYS = Object.keys(FLUTES);

export default function FluteExplorer() {
  const [key, setKey] = useState("C");
  const refs = useRef({});
  const f = FLUTES[key];

  const { path, top, bot } = useMemo(() => {
    const W = 600, cy = 120;
    let d = "";
    for (let x = 20, n = 0; x <= W - 20; x += 3, n++) {
      const y = cy + (f.h / 2) * Math.cos((2 * Math.PI * (x - 20)) / f.p + Math.PI);
      d += `${n === 0 ? "M" : "L"}${x} ${y.toFixed(1)} `;
    }
    return { path: d, top: cy - f.h / 2, bot: cy + f.h / 2 };
  }, [f]);

  const onKey = (e, i) => {
    let j = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % KEYS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + KEYS.length) % KEYS.length;
    else return;
    e.preventDefault();
    setKey(KEYS[j]);
    refs.current[KEYS[j]]?.focus();
  };

  return (
    <div className="flute">
      <div className="flute-fig">
        <svg viewBox="0 0 600 220" role="img" aria-label={`Cross-section of corrugated board with ${key} flute`}>
          <line className="liner" x1="20" x2="580" y1={top} y2={top} />
          <path className="wave" d={path} />
          <line className="liner" x1="20" x2="580" y1={bot} y2={bot} />
          <line x1="594" x2="594" y1={top} y2={bot} stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <text x="20" y="208">Cross-section of single-wall board, {key} flute (not to scale with real sheet)</text>
        </svg>
      </div>
      <div>
        <div className="seg" role="radiogroup" aria-label="Flute type">
          {KEYS.map((k, i) => (
            <button
              key={k}
              ref={(el) => (refs.current[k] = el)}
              type="button"
              role="radio"
              aria-checked={k === key}
              tabIndex={k === key ? 0 : -1}
              onClick={() => setKey(k)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {k}
            </button>
          ))}
        </div>
        <h3 aria-live="polite">{key} flute</h3>
        <dl className="facts" aria-live="polite">
          <dt>Thickness</dt><dd>{f.mm}</dd>
          <dt>Flutes</dt><dd>{f.per}</dd>
          <dt>Strong at</dt><dd>{f.best}</dd>
          <dt>Printing</dt><dd>{f.print}</dd>
          <dt>Often used for</dt><dd>{f.use}</dd>
        </dl>
        <p className="small muted" style={{ marginTop: 18 }}>
          Typical values. Real board varies with paper grade. <Link to="/guides/corrugated-flute-types/">Read the full guide</Link>.
        </p>
      </div>
    </div>
  );
}

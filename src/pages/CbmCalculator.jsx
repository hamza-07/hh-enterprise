import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../lib/Seo";
import { PageHead } from "../components/ui";
import { routeMeta } from "../data/routes";

const META = routeMeta("/tools/carton-cbm/");

const fmt = (n, d) => (Number.isFinite(n) ? n.toLocaleString("en-PK", { maximumFractionDigits: d }) : "—");

export default function CbmCalculator() {
  const [v, setV] = useState({ l: "60", w: "40", h: "40", q: "1000" });
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const n = (k) => parseFloat(v[k]) || 0;
  const vol = (n("l") * n("w") * n("h")) / 1e6;
  const total = vol * n("q");

  return (
    <>
      <Seo
        title={META.title}
        description={META.description}
        path="/tools/carton-cbm/"
      />
      <PageHead
        trail={[["Guides", "/guides/"], ["Carton volume calculator", null]]}
        title={META.h1}
        lead={META.lead}
      />
      <section className="sec">
        <div className="wrap two-col">
          <form className="box form" onSubmit={(e) => e.preventDefault()}>
            <h3>Carton size in centimetres</h3>
            <div className="grid-3">
              {[["l", "Length"], ["w", "Width"], ["h", "Height"]].map(([k, label]) => (
                <div className="field" key={k}>
                  <label htmlFor={k}>{label}</label>
                  <input id={k} type="number" inputMode="decimal" min="0" step="any" value={v[k]} onChange={set(k)} />
                </div>
              ))}
            </div>
            <div className="field">
              <label htmlFor="q">Number of cartons</label>
              <input id="q" type="number" inputMode="numeric" min="0" step="1" value={v.q} onChange={set("q")} />
            </div>
            <div className="result" aria-live="polite">
              <div><b>{vol > 0 ? fmt(vol, 4) : "—"}</b><span>CBM per carton</span></div>
              <div><b>{vol > 0 ? fmt(1 / vol, 1) : "—"}</b><span>Cartons in 1 CBM</span></div>
              <div><b>{vol > 0 && n("q") > 0 ? fmt(total, 2) : "—"}</b><span>Total CBM for your order</span></div>
            </div>
            <p className="small muted" style={{ margin: 0 }}>
              CBM is length × width × height in metres. It uses the outside size of the carton. Fit in a container also depends on pallets and stacking, so ask your forwarder to confirm.
            </p>
          </form>
          <aside>
            <div className="box">
              <h3>Need the carton made?</h3>
              <p className="muted">Send the same size and quantity and we reply with a plan and a price.</p>
              <div className="btn-row"><Link className="btn btn--primary" to="/contact/#quote">Request a quote</Link></div>
              <p className="small muted" style={{ marginTop: 16 }}>Want to see it? Try the <Link to="/tools/carton-builder/">3D carton builder</Link>.</p>
              <p className="small muted" style={{ marginTop: 8 }}>Not sure about the size? Read <Link to="/guides/how-to-measure-a-carton/">how to measure a carton</Link>.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

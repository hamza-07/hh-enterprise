import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { INDUSTRIES } from "../data/content";
import { productBySlug } from "../lib/site";
import { TickList } from "./ui";

export default function IndustryTabs() {
  const [active, setActive] = useState(0);
  const refs = useRef([]);

  const onKey = (e, i) => {
    let j = i;
    if (e.key === "ArrowRight") j = (i + 1) % INDUSTRIES.length;
    else if (e.key === "ArrowLeft") j = (i - 1 + INDUSTRIES.length) % INDUSTRIES.length;
    else return;
    e.preventDefault();
    setActive(j);
    refs.current[j]?.focus();
  };

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Industries">
        {INDUSTRIES.map((ind, i) => (
          <button
            key={ind.id}
            ref={(el) => (refs.current[i] = el)}
            className="tab"
            role="tab"
            id={`tab-${ind.id}`}
            aria-controls={`panel-${ind.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            type="button"
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {ind.name}
          </button>
        ))}
      </div>
      {INDUSTRIES.map((ind, i) => (
        <div key={ind.id} className="panel" role="tabpanel" id={`panel-${ind.id}`} aria-labelledby={`tab-${ind.id}`} hidden={i !== active}>
          <div>
            <h3>{ind.name}</h3>
            <p className="muted">{ind.lead}</p>
            <p className="small muted">Works with: {ind.clients}</p>
          </div>
          <div>
            <h4 style={{ marginBottom: 12 }}>What this industry usually needs</h4>
            <TickList items={ind.needs} />
            <div className="btn-row" style={{ marginTop: 22 }}>
              {ind.products.map((s) => (
                <Link key={s} className="btn btn--ghost" to={`/services/${s}/`}>{productBySlug(s).name}</Link>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

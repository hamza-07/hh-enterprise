import { Link } from "react-router-dom";
import Seo from "../lib/Seo";
import { INDUSTRIES } from "../data/content";
import { productBySlug } from "../lib/site";
import { CtaBand, PageHead, TickList } from "../components/ui";
import { routeMeta } from "../data/routes";

const META = routeMeta("/industries/");

export default function Industries() {
  return (
    <>
      <Seo
        title={META.title}
        description={META.description}
        path="/industries/"
      />
      <PageHead
        trail={[["Industries", null]]}
        title={META.h1}
        lead={META.lead}
      />
      {INDUSTRIES.map((i, idx) => (
        <section key={i.id} className={`sec${idx % 2 ? " sec--alt" : ""}`} id={i.id}>
          <div className="wrap two-col">
            <div>
              <h2>{i.name}</h2>
              <p className="muted" style={{ marginTop: 12, fontSize: "1.15rem" }}>{i.lead}</p>
              <p className="small muted">Works with: {i.clients}</p>
            </div>
            <div>
              <h3 style={{ marginBottom: 14 }}>What it usually needs</h3>
              <TickList items={i.needs} />
              <div className="btn-row" style={{ marginTop: 22 }}>
                {i.products.map((s) => <Link key={s} className="btn btn--ghost" to={`/services/${s}/`}>{productBySlug(s).name}</Link>)}
              </div>
            </div>
          </div>
        </section>
      ))}
      <CtaBand title="Your industry not listed?">If it ships in a box or winds on a core, we can probably help. Send us the details.</CtaBand>
    </>
  );
}

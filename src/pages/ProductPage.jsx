import { Link, useParams } from "react-router-dom";
import Seo, { faqSchema } from "../lib/Seo";
import { routeMeta } from "../data/routes";
import { PRODUCTS } from "../data/content";
import { AsideQuote, Faq, PageHead, TickList } from "../components/ui";
import NotFound from "./NotFound";

export default function ProductPage() {
  const { slug } = useParams();
  const p = PRODUCTS.find((x) => x.slug === slug);
  if (!p) return <NotFound />;
  const meta = routeMeta(`/services/${p.slug}/`);
  const others = PRODUCTS.filter((q) => q.slug !== p.slug);

  return (
    <>
      <Seo title={meta.title} description={meta.description} path={meta.path} schema={[faqSchema(p.faq)]} />
      <PageHead trail={[["Services", "/services/"], [p.name, null]]} title={meta.h1} lead={meta.lead} />
      <section className="sec">
        <div className="wrap two-col">
          <div className="prose">
            <h2>What it is</h2>
            {p.what.map((t) => <p key={t}>{t}</p>)}
            {p.table.length > 0 && (
              <div className="tbl-wrap">
                <table>
                  <thead><tr><th>Board</th><th>Good for</th></tr></thead>
                  <tbody>{p.table.map((r) => <tr key={r.board}><td><strong>{r.board}</strong></td><td>{r.use}</td></tr>)}</tbody>
                </table>
              </div>
            )}
            <h2>Where it is used</h2>
            <TickList items={p.used} />
            <h2>What you can specify</h2>
            <TickList items={p.options} />
            {p.slug === "corrugated-cartons" && (
              <p><Link to="/tools/carton-builder/"><strong>Build your carton in 3D</strong></Link> to see your size closed, open and as the flat sheet.</p>
            )}
            <h2>What to send us</h2>
            <TickList items={p.send} />
            <p>Share these details on WhatsApp or through the quote form. We reply with a plan and a price.</p>
            <h2>Questions</h2>
            <Faq items={p.faq} />
          </div>
          <AsideQuote>
            <h4 style={{ marginTop: 28, marginBottom: 10 }}>Other products</h4>
            <ul className="ticks">{others.map((q) => <li key={q.slug}><Link to={`/services/${q.slug}/`}>{q.name}</Link></li>)}</ul>
          </AsideQuote>
        </div>
      </section>
    </>
  );
}

import { Link } from "react-router-dom";
import Seo, { faqSchema } from "../lib/Seo";
import { FAQ_GENERAL } from "../data/content";
import { CtaBand, Faq, PageHead, ProductRows, SectionHead } from "../components/ui";
import { routeMeta } from "../data/routes";

const META = routeMeta("/services/");

export default function Services() {
  return (
    <>
      <Seo
        title={META.title}
        description={META.description}
        path="/services/"
        schema={[faqSchema(FAQ_GENERAL)]}
      />
      <PageHead trail={[["Services", null]]} title={META.h1} lead={META.lead} />
      <section className="sec">
        <div className="wrap">
          <ProductRows />
          <div className="box" style={{ marginTop: 40 }}>
            <h3>Need something else?</h3>
            <p className="muted" style={{ margin: 0 }}>Send a sketch, a sample or a photo. If we can make it from paper or board, we will tell you how.</p>
          </div>
        </div>
      </section>
      <section className="sec sec--alt">
        <div className="wrap">
          <SectionHead title="How many plies do I need?">Ply is the number of paper layers in corrugated board. More plies mean a stronger, thicker carton.</SectionHead>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Board</th><th>Layers</th><th>Good for</th></tr></thead>
              <tbody>
                <tr><td><strong>3-ply</strong> (single wall)</td><td>2 liners, 1 flute</td><td>Light to medium goods, local delivery, everyday shipping</td></tr>
                <tr><td><strong>5-ply</strong> (double wall)</td><td>3 liners, 2 flutes</td><td>Heavier goods, higher stacking, longer journeys and export</td></tr>
                <tr><td><strong>7-ply</strong> (triple wall)</td><td>4 liners, 3 flutes</td><td>Very heavy or bulky loads</td></tr>
              </tbody>
            </table>
          </div>
          <p className="muted">Not sure? Send the weight of what goes in the carton and how high you stack it. We will suggest a ply. <Link to="/guides/corrugated-flute-types/">Read the flute and ply guide</Link>.</p>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <SectionHead title="Common questions" />
          <Faq items={FAQ_GENERAL} />
        </div>
      </section>
      <CtaBand title="Tell us what you need packed.">Send the product, size and quantity and we will reply with a plan and a price.</CtaBand>
    </>
  );
}

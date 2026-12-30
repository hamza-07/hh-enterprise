import { Link } from "react-router-dom";
import Seo from "../lib/Seo";
import { PageHead } from "../components/ui";
import CartonBuilder from "../components/CartonBuilder";
import { routeMeta } from "../data/routes";

const META = routeMeta("/tools/carton-builder/");

export default function CartonBuilderPage() {
  return (
    <>
      <Seo
        title={META.title}
        description={META.description}
        path="/tools/carton-builder/"
      />
      <PageHead
        trail={[["Guides", "/guides/"], ["3D carton builder", null]]}
        title={META.h1}
        lead={META.lead}
      />
      <section className="sec">
        <div className="wrap">
          <CartonBuilder />
          <div className="note" style={{ marginTop: 40 }}>
            <p>
              Not sure about the size? Read <Link to="/guides/how-to-measure-a-carton/">how to measure a carton</Link>.
              For board choice, see the <Link to="/guides/corrugated-flute-types/">guide to flutes and ply</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

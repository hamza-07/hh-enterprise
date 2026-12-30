import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../lib/Seo";
import { routeMeta } from "../data/routes";
import { BUSINESS, CLIENTS } from "../data/content";
import { SITE_URL, hasWebGL, prefersReducedMotion } from "../lib/site";
import Story, { HeroStatic } from "../components/Story";
import { CtaBand, LogoChip, ProductRows, SectionHead } from "../components/ui";
import FluteExplorer from "../components/FluteExplorer";
import IndustryTabs from "../components/IndustryTabs";
import Steps from "../components/Steps";
import GuideList from "../components/GuideList";
import { BoardStory, ConeStory } from "../components/Scenes";
import CartonBuilder from "../components/CartonBuilder";

const SCHEMA = [{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: BUSINESS.name,
  url: `${SITE_URL}/`,
  description: "Manufacturer of corrugated cartons, paper cones, paper tubes, printed cores and unit boxes in Karachi, Pakistan.",
  telephone: BUSINESS.phone_tel,
  email: BUSINESS.email,
  image: `${SITE_URL}/img/og.png`,
  address: { "@type": "PostalAddress", streetAddress: "Gulberg", addressLocality: "Karachi", addressRegion: "Sindh", addressCountry: "PK" },
  areaServed: { "@type": "Country", name: "Pakistan" },
}];

const META = routeMeta("/");

export default function Home() {
  const [use3D] = useState(() => hasWebGL() && !prefersReducedMotion());
  return (
    <>
      <Seo
        title={META.title}
        description={META.description}
        path="/"
        schema={SCHEMA}
      />
      {use3D ? <Story /> : <HeroStatic />}

      <section className="clients" aria-label="Some of our customers">
        <div className="wrap clients-in">
          <p>Packaging for Pakistani mills and brands</p>
          <div className="logo-row">
            {CLIENTS.slice(0, 8).map((c) => <LogoChip key={c.slug} slug={c.slug} name={c.name} />)}
            <Link className="small" to="/about/#clients" style={{ marginLeft: 6, fontWeight: 700 }}>All customers</Link>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead title="What we make">Five product lines, all made to your size. Pick one to see what we need from you and what you can choose.</SectionHead>
          <ProductRows />
        </div>
      </section>

      <BoardStory />

      <section className="sec sec--alt" id="flutes">
        <div className="wrap">
          <SectionHead title="Know your board before you order">
            The wave inside a carton is called a flute. Its size decides how strong, how thick and how printable the board is. Try the four common sizes.
          </SectionHead>
          <FluteExplorer />
        </div>
      </section>

      <section className="sec" id="builder">
        <div className="wrap">
          <SectionHead title="Try your size in 3D">
            Type the inside length, width and height. Turn the carton, open it, or unfold it into the flat sheet it is cut from.
          </SectionHead>
          <CartonBuilder compact />
        </div>
      </section>

      <section className="sec sec--alt">
        <div className="wrap">
          <SectionHead title="Who we pack for">Each industry stresses packaging in a different way. Choose yours.</SectionHead>
          <IndustryTabs />
          <p style={{ marginTop: 22 }}><Link to="/industries/"><strong>See all industries</strong></Link></p>
        </div>
      </section>

      <ConeStory />

      <section className="sec">
        <div className="wrap">
          <SectionHead title="How an order works">Five steps from your first message to delivery.</SectionHead>
          <Steps />
        </div>
      </section>

      <section className="sec sec--alt">
        <div className="wrap">
          <SectionHead title="Guides for buyers">Plain answers to the questions we hear most before an order.</SectionHead>
          <GuideList limit={3} />
          <p style={{ marginTop: 22 }}><Link to="/guides/"><strong>All guides and tools</strong></Link></p>
        </div>
      </section>

      <CtaBand title="Send your size and quantity.">
        We reply with the board, the print options and a price. Tell us your city so we can confirm delivery.
      </CtaBand>
    </>
  );
}

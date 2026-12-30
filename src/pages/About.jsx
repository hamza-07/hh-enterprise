import { Link } from "react-router-dom";
import Seo from "../lib/Seo";
import { BUSINESS, CLIENTS } from "../data/content";
import { CtaBand, LogoChip, PageHead, SectionHead } from "../components/ui";
import { routeMeta } from "../data/routes";

const META = routeMeta("/about/");

export default function About() {
  return (
    <>
      <Seo
        title={META.title}
        description={META.description}
        path="/about/"
      />
      <PageHead
        trail={[["About", null]]}
        title={META.h1}
        lead={META.lead}
      />
      <section className="sec">
        <div className="wrap two-col">
          <div className="prose">
            <h2>Who we are</h2>
            <p>HH Enterprise is a packaging manufacturer in Karachi. We specialise in corrugated cartons, boxes, sheets, paper cones, tubes, printed cores and unit boxes.</p>
            <p>Our focus is durable, eco-friendly packaging made for the business that orders it. We work with you on the size, the strength and the print, so your product is packed securely and arrives in good shape.</p>
            <h2>What we stand for</h2>
            <ul className="ticks">
              <li><strong>Quality products.</strong> Packaging that protects your product and presents it well.</li>
              <li><strong>Customised solutions.</strong> Made to your size and your spec, not a catalogue guess.</li>
              <li><strong>Reliable service.</strong> Clear answers, on-time delivery and a team you can reach by phone or WhatsApp.</li>
            </ul>
            <p>{BUSINESS.tagline}.</p>
          </div>
          <aside>
            <div className="box">
              <h3>Visit or call</h3>
              <p className="muted">{BUSINESS.address}</p>
              <p><a href={`tel:${BUSINESS.phone_tel}`}>{BUSINESS.phone_display}</a><br /><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></p>
              <div className="btn-row"><Link className="btn btn--primary" to="/contact/">Contact us</Link></div>
            </div>
          </aside>
        </div>
      </section>
      <section className="sec sec--alt">
        <div className="wrap">
          <SectionHead title="Businesses we pack for">Mills, factories and brands across Pakistan trust us with their cartons, cones and cores.</SectionHead>
          <ul className="cgrid" id="clients">
            {CLIENTS.map((c) => (
              <li key={c.slug}>
                <LogoChip slug={c.slug} name={c.name} />
                <div><strong>{c.name}</strong><span>{c.desc}</span></div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand title="Let's pack your next order.">Send your size and quantity and we will reply with a plan.</CtaBand>
    </>
  );
}

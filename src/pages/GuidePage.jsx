import { Link, useParams } from "react-router-dom";
import Seo from "../lib/Seo";
import { routeMeta } from "../data/routes";
import { BUSINESS, GUIDES } from "../data/content";
import { GUIDE_BODY } from "../data/guideBodies";
import { SITE_URL } from "../lib/site";
import { AsideQuote, PageHead, Prose } from "../components/ui";
import NotFound from "./NotFound";

export default function GuidePage() {
  const { slug } = useParams();
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g || !GUIDE_BODY[slug]) return <NotFound />;
  const others = GUIDES.filter((o) => o.slug !== slug);
  const meta = routeMeta(`/guides/${g.slug}/`);

  const schema = [{
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.desc,
    datePublished: "2026-11-07",
    author: { "@type": "Organization", name: BUSINESS.name },
    publisher: { "@type": "Organization", name: BUSINESS.name },
    mainEntityOfPage: `${SITE_URL}/guides/${g.slug}/`,
  }];

  return (
    <>
      <Seo title={meta.title} description={meta.description} path={meta.path} schema={schema} type={meta.type} />
      <PageHead trail={[["Guides", "/guides/"], [g.nav, null]]} title={meta.h1} lead={meta.lead} />
      <section className="sec">
        <div className="wrap two-col">
          <article className="prose"><Prose html={GUIDE_BODY[slug]} /></article>
          <AsideQuote>
            <h4 style={{ marginTop: 28, marginBottom: 10 }}>More guides</h4>
            <ul className="ticks">{others.map((o) => <li key={o.slug}><Link to={`/guides/${o.slug}/`}>{o.nav}</Link></li>)}</ul>
          </AsideQuote>
        </div>
      </section>
    </>
  );
}

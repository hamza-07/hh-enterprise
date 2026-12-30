import { Link, useNavigate } from "react-router-dom";
import { BASE, asset, waLink } from "../lib/site";
import { BUSINESS, PRODUCTS } from "../data/content";
import { FluteLine, ProductIcon, WhatsAppIcon } from "./Icons";

export function Crumbs({ trail }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {trail.map(([label, to]) => (
        <span key={label}>
          {" / "}
          {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function PageHead({ trail, title, lead }) {
  return (
    <section className="page-head">
      <div className="wrap">
        <Crumbs trail={trail} />
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
      </div>
    </section>
  );
}

export function SectionHead({ title, children }) {
  return (
    <div className="sec-head">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

export function CtaBand({ title, children }) {
  return (
    <>
      <FluteLine style={{ background: "var(--bg)" }} />
      <section className="cta-band">
        <div className="wrap">
          <h2>{title}</h2>
          <p>{children}</p>
          <div className="btn-row">
            <Link className="btn btn--primary" to="/contact/#quote">Request a quote</Link>
            <a className="btn btn--ghost" href={waLink()} target="_blank" rel="noopener"><WhatsAppIcon />Chat on WhatsApp</a>
            <a className="btn btn--ghost" href={`tel:${BUSINESS.phone_tel}`}>Call {BUSINESS.phone_display}</a>
          </div>
        </div>
      </section>
    </>
  );
}

export function ProductRows({ items = PRODUCTS }) {
  return (
    <ul className="plist">
      {items.map((p) => (
        <li key={p.slug}>
          <Link className="prow" to={`/services/${p.slug}/`}>
            <ProductIcon name={p.icon} />
            <h3>{p.name}</h3>
            <p>{p.short}</p>
            <span className="go">See details</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function LogoChip({ slug, name }) {
  return (
    <span className="logo-chip">
      <img src={asset(`img/${slug}.webp`)} alt={`${name} logo`} loading="lazy" />
    </span>
  );
}

export function AsideQuote({ children }) {
  return (
    <aside>
      <div className="box">
        <h3>Ask for a price</h3>
        <p className="muted">Send the size and quantity. We reply with the board, the print options and a price.</p>
        <div className="btn-row">
          <Link className="btn btn--primary" to="/contact/#quote">Request a quote</Link>
          <a className="btn btn--wa" href={waLink()} target="_blank" rel="noopener"><WhatsAppIcon />WhatsApp</a>
        </div>
        <p className="small muted" style={{ marginTop: 16 }}>
          Or call <a href={`tel:${BUSINESS.phone_tel}`}>{BUSINESS.phone_display}</a>
        </p>
        {children}
      </div>
    </aside>
  );
}

export function TickList({ items }) {
  return (
    <ul className="ticks">
      {items.map((i) => <li key={i}>{i}</li>)}
    </ul>
  );
}

export function Faq({ items }) {
  return (
    <div className="faq">
      {items.map((i) => (
        <details key={i.q}>
          <summary>{i.q}</summary>
          <div className="ans"><p>{i.a}</p></div>
        </details>
      ))}
    </div>
  );
}

// Article HTML from the guides. Links marked data-to go through the router instead of reloading the page.
export function Prose({ html }) {
  const navigate = useNavigate();
  const prefixed = html.replaceAll('href="/', `href="${BASE}`);
  const onClick = (e) => {
    const a = e.target.closest("a[data-to]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(a.getAttribute("data-to"));
  };
  return <div onClick={onClick} dangerouslySetInnerHTML={{ __html: prefixed }} />;
}

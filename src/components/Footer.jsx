import { Link } from "react-router-dom";
import { BUSINESS, PRODUCTS } from "../data/content";
import { asset, waLink } from "../lib/site";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <img src={asset("img/hhe-mark.png")} alt="" width="56" height="59" />
            <h4>{BUSINESS.name}</h4>
            <p className="urdu" lang="ur">{BUSINESS.tagline_ur}</p>
            <p className="muted small">Corrugated cartons, paper cones, tubes, printed cores and unit boxes. Made in Karachi.</p>
          </div>
          <div>
            <h4>What we make</h4>
            <ul>{PRODUCTS.map((p) => <li key={p.slug}><Link to={`/services/${p.slug}/`}>{p.name}</Link></li>)}</ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link to="/about/">About us</Link></li>
              <li><Link to="/industries/">Industries</Link></li>
              <li><Link to="/process/">How an order works</Link></li>
              <li><Link to="/guides/">Guides</Link></li>
              <li><Link to="/tools/carton-builder/">3D carton builder</Link></li>
              <li><Link to="/tools/carton-cbm/">Carton volume calculator</Link></li>
              <li><Link to="/contact/">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4>Get in touch</h4>
            <ul>
              <li><a href={`tel:${BUSINESS.phone_tel}`}>{BUSINESS.phone_display}</a></li>
              <li><a href={waLink()} target="_blank" rel="noopener">WhatsApp us</a></li>
              <li><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></li>
              <li><a href={BUSINESS.maps} target="_blank" rel="noopener">{BUSINESS.address}</a></li>
            </ul>
          </div>
        </div>
        <div className="foot-base">
          <span>&copy; 2026 {BUSINESS.name}. All rights reserved.</span>
          <span>{BUSINESS.tagline}</span>
        </div>
      </div>
    </footer>
  );
}

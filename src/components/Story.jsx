import { lazy } from "react";
import { Link } from "react-router-dom";
import { BUSINESS } from "../data/content";
import { routeMeta } from "../data/routes";
import { story } from "../lib/story";
import { waLink } from "../lib/site";
import CartonCSS from "./CartonCSS";
import ScrollScene from "./ScrollScene";
import { WhatsAppIcon } from "./Icons";

const HOME = routeMeta("/");

// The 3D scene is a separate chunk: the rest of the page does not wait for it.
const Scene = lazy(() => import("../three/Scene"));

// Scroll ranges (0..1) in which each message is visible.
const RANGES = [[-1, 0.2], [0.24, 0.44], [0.48, 0.74], [0.78, 2]];

const BEATS = [
  <>
    <h1>{HOME.h1}</h1>
    <p className="hero-lead">{HOME.lead}</p>
    <div className="btn-row">
      <Link className="btn btn--primary" to="/contact/#quote">Request a quote</Link>
      <Link className="btn btn--ghost" to="/services/">See what we make</Link>
    </div>
    <p className="hero-urdu urdu" lang="ur">
      {BUSINESS.tagline_ur}
      <small>{BUSINESS.tagline}</small>
    </p>
  </>,
  <>
    <h2>Cartons made to your size.</h2>
    <p className="hero-lead">3-ply, 5-ply or 7-ply corrugated board, printed with your logo. Give us the inside size and the weight, and we choose the board.</p>
    <div className="btn-row"><Link className="btn btn--primary" to="/tools/carton-builder/">Build your carton in 3D</Link></div>
  </>,
  <>
    <h2>Cones, tubes and cores for your mills.</h2>
    <p className="hero-lead">Textile paper cones, paper tubes, printed cores and unit boxes, made to fit your machines and your brand.</p>
    <div className="btn-row"><Link className="btn btn--primary" to="/services/">See everything we make</Link></div>
  </>,
  <>
    <h2>Packed, delivered, trusted.</h2>
    <p className="hero-lead">Send your size and quantity. We reply with the board, the print options and a price.</p>
    <div className="btn-row">
      <Link className="btn btn--primary" to="/contact/#quote">Request a quote</Link>
      <a className="btn btn--wa" href={waLink()} target="_blank" rel="noopener"><WhatsAppIcon />WhatsApp</a>
    </div>
  </>,
];

const fallback = <div className="story-fallback"><CartonCSS interactive={false} /></div>;

export default function Story() {
  return (
    <ScrollScene
      className="story--hero"
      label="What we make"
      Scene={Scene}
      state={story}
      ranges={RANGES}
      beats={BEATS}
      length={480}
      intro
      hint="Scroll to look inside"
      fallback={fallback}
    />
  );
}

// Used when the visitor prefers reduced motion or the browser has no WebGL.
export function HeroStatic() {
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div>
          <h1>{HOME.h1}</h1>
          <p className="hero-lead">{HOME.lead}</p>
          <div className="btn-row">
            <Link className="btn btn--primary" to="/contact/#quote">Request a quote</Link>
            <Link className="btn btn--ghost" to="/services/">See what we make</Link>
          </div>
          <p className="hero-urdu urdu" lang="ur">
            {BUSINESS.tagline_ur}
            <small>{BUSINESS.tagline}</small>
          </p>
        </div>
        <CartonCSS />
      </div>
    </section>
  );
}

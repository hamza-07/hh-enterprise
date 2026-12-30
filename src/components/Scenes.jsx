import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { hasWebGL, prefersReducedMotion } from "../lib/site";
import ScrollScene, { ScrollSceneStatic } from "./ScrollScene";

const BoardScene = lazy(() => import("../three/BoardScene"));
const ConeScene = lazy(() => import("../three/ConeScene"));

const use3D = () => {
  const [ok] = useState(() => hasWebGL() && !prefersReducedMotion());
  return ok;
};

/* ---------- Inside the board: 3-ply, 5-ply, 7-ply ---------- */

const BOARD_RANGES = [[-1, 0.1], [0.14, 0.42], [0.48, 0.64], [0.68, 0.84], [0.88, 2]];
const BOARD_BEATS = [
  <>
    <span className="kicker">Inside the board</span>
    <h2>What a carton wall is made of.</h2>
    <p className="hero-lead">Corrugated board is paper in layers: flat liners on the outside and a wavy flute in between.</p>
  </>,
  <>
    <span className="kicker">3-ply, single wall</span>
    <h2>Liner, flute, liner.</h2>
    <p className="hero-lead">The flutes work like small arches, so the board stays light but resists crushing. For light to medium goods and everyday shipping.</p>
  </>,
  <>
    <span className="kicker">5-ply, double wall</span>
    <h2>Two flutes, three liners.</h2>
    <p className="hero-lead">Thicker and stronger. For heavier goods, higher stacks, longer journeys and export.</p>
  </>,
  <>
    <span className="kicker">7-ply, triple wall</span>
    <h2>Three flutes for the heaviest loads.</h2>
    <p className="hero-lead">For very heavy or bulky loads that need extra strength.</p>
  </>,
  <>
    <h2>Tell us the weight. We pick the board.</h2>
    <p className="hero-lead">Send the inside size, the weight of a full carton and how high you stack. We suggest the ply and flute.</p>
    <div className="btn-row">
      <Link className="btn btn--primary" to="/tools/carton-builder/">Build your carton in 3D</Link>
      <Link className="btn btn--ghost" to="/guides/corrugated-flute-types/">Read the flute guide</Link>
    </div>
  </>,
];
const BOARD_LABELS = ["Inner liner", "Fluting", "Outer liner"];
const boardState = { p: 0 };

export function BoardStory() {
  const ok = use3D();
  if (!ok) return <ScrollSceneStatic label="Inside corrugated board" beats={BOARD_BEATS.slice(1)} />;
  return (
    <ScrollScene
      className="story--ink"
      flip
      label="Inside corrugated board"
      Scene={BoardScene}
      state={boardState}
      ranges={BOARD_RANGES}
      beats={BOARD_BEATS}
      labels={BOARD_LABELS}
      length={420}
    />
  );
}

/* ---------- Paper cones: fit, measure, wind ---------- */

const CONE_RANGES = [[-1, 0.18], [0.22, 0.46], [0.52, 0.8], [0.86, 2]];
const CONE_BEATS = [
  <>
    <span className="kicker">Textile paper cones</span>
    <h2>A cone has to fit your winder.</h2>
    <p className="hero-lead">Taper, length and diameters are matched to your winding machine, so the yarn sits steady from the first turn.</p>
  </>,
  <>
    <span className="kicker">What we need from you</span>
    <h2>Four numbers make a match.</h2>
    <p className="hero-lead">Length, top diameter, bottom diameter and taper angle. Or send a sample cone: it is the fastest way to a match.</p>
  </>,
  <>
    <span className="kicker">On your machine</span>
    <h2>A strong base for the yarn.</h2>
    <p className="hero-lead">Paper cones give yarn and thread a strong base to wind on, keep handling smooth and go back into the recycling stream after use.</p>
  </>,
  <>
    <h2>Send us your cone.</h2>
    <p className="hero-lead">We measure it, confirm the details with you and make a sample for approval before the full run.</p>
    <div className="btn-row">
      <Link className="btn btn--primary" to="/services/paper-cones/">See paper cones</Link>
      <Link className="btn btn--ghost" to="/guides/choosing-a-paper-cone/">Choosing a cone</Link>
    </div>
  </>,
];
const CONE_LABELS = ["Length", "Top diameter", "Bottom diameter", "Taper angle"];
const coneState = { p: 0 };

export function ConeStory() {
  const ok = use3D();
  if (!ok) return <ScrollSceneStatic label="Textile paper cones" beats={CONE_BEATS.slice(1)} />;
  return (
    <ScrollScene
      label="Textile paper cones"
      Scene={ConeScene}
      state={coneState}
      ranges={CONE_RANGES}
      beats={CONE_BEATS}
      labels={CONE_LABELS}
      length={380}
    />
  );
}

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { story } from "../lib/story";
import { FLOOR } from "./Carton3D";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const lathe = (pts, seg = 56) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

// What we make: a textile cone, a paper tube, a printed core and a unit box.
// They sit on the carton floor, so you see them when the flaps open ("look inside"), then rise straight up
// through the opening and hold in the clear space above it, between the open flaps. Straight up and
// down means they never cross a wall or a flap. Plan positions (x, z) are chosen so no two overlap,
// and every footprint stays inside the opening (x within ±1.15, z within ±0.8).
// `bottom` is how far below its origin each model's base is; `top` is where the base ends up.
export const ITEMS = [
  // Every base ends above the open flaps' edges (about 1.31 for the long flaps, 1.46 for the short
  // ones), so the products read as lifted clear of the carton, not half out of it.
  { key: "tube", x: 0.0, z: -0.38, bottom: -0.65, top: 1.45 },
  { key: "cone", x: -0.7, z: 0.12, bottom: -0.55, top: 1.6 },
  { key: "core", x: 0.68, z: -0.15, bottom: -0.275, top: 1.85 },
  { key: "unit", x: 0.1, z: 0.45, bottom: -0.5, top: 1.4 },
];

// Scroll windows (0..1). Out: one after another once the flaps are open (0.44).
// Back: in reverse order, all resting on the floor before the minor flaps start to close (0.855).
export const outWindow = (i) => [0.44 + 0.035 * i, 0.6 + 0.035 * i];
export const backWindow = (i) => [0.72 + 0.02 * (3 - i), 0.8 + 0.02 * (3 - i)];

export function liftAt(i, p) {
  const [a, b] = outWindow(i);
  const [c, d] = backWindow(i);
  return smooth(a, b, p) * (1 - smooth(c, d, p));
}

export default function Products3D({ expose }) {
  const refs = useRef([]);
  if (expose) expose.current = refs.current;

  const geo = useMemo(() => {
    const r = (y) => 0.4 - 0.18 * (y / 1.1);
    return {
      cone: lathe([[0.365, 0], [0.4, 0], [0.22, 1.1], [0.185, 1.1], [0.365, 0]]),
      coneBand: lathe([[r(0.78) + 0.004, 0.78], [r(0.95) + 0.004, 0.95]]),
      // 1.3 long so it fits standing inside the closed carton (inside height is about 1.45)
      tube: lathe([[0.2, 0], [0.245, 0], [0.245, 1.3], [0.2, 1.3], [0.2, 0]]),
      core: lathe([[0.34, 0], [0.39, 0], [0.39, 0.55], [0.34, 0.55], [0.34, 0]]),
      coreBand: lathe([[0.394, 0.17], [0.394, 0.38]]),
      unit: new THREE.BoxGeometry(0.75, 1.0, 0.32),
      label: new THREE.PlaneGeometry(0.5, 0.36),
    };
  }, []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const mat = useMemo(() => ({
    paper: new THREE.MeshStandardMaterial({ color: "#efe7d8", roughness: 0.85, side: THREE.DoubleSide }),
    tube: new THREE.MeshStandardMaterial({ color: "#e2d3b6", roughness: 0.9, side: THREE.DoubleSide }),
    kraft: new THREE.MeshStandardMaterial({ color: "#c99a62", roughness: 0.9, side: THREE.DoubleSide }),
    ink: new THREE.MeshStandardMaterial({ color: "#1d2e8c", roughness: 0.6, side: THREE.DoubleSide }),
    box: new THREE.MeshStandardMaterial({ color: "#1d2e8c", roughness: 0.55 }),
    label: new THREE.MeshStandardMaterial({ color: "#f3f5f8", roughness: 0.7 }),
    stripe: new THREE.MeshStandardMaterial({ color: "#e3a95f", roughness: 0.7 }),
  }), []);
  useEffect(() => () => Object.values(mat).forEach((m) => m.dispose()), [mat]);

  // No lean or spin of their own: tilting a product swings its base sideways into its neighbour.
  // Everything here is a function of the eased scroll position only, so scrolling back plays it in reverse.
  useFrame(() => {
    const p = story.sp ?? 0;
    // Hidden while the carton is closed (no need to draw what the walls cover).
    const inView = p > 0.17 && p < 0.97;
    ITEMS.forEach((it, i) => {
      const g = refs.current[i];
      if (!g) return;
      const lift = liftAt(i, p);
      g.visible = inView;
      g.position.set(it.x, THREE.MathUtils.lerp(FLOOR, it.top, lift) - it.bottom, it.z);
    });
  });

  const set = (i) => (el) => { refs.current[i] = el; };
  return (
    <>
      <group ref={set(0)} visible={false}>
        <group position={[0, -0.65, 0]}>
          <mesh geometry={geo.tube} material={mat.tube} />
        </group>
      </group>
      <group ref={set(1)} visible={false}>
        <group position={[0, -0.55, 0]}>
          <mesh geometry={geo.cone} material={mat.paper} />
          <mesh geometry={geo.coneBand} material={mat.ink} />
        </group>
      </group>
      <group ref={set(2)} visible={false}>
        <group position={[0, -0.275, 0]}>
          <mesh geometry={geo.core} material={mat.kraft} />
          <mesh geometry={geo.coreBand} material={mat.ink} />
        </group>
      </group>
      <group ref={set(3)} visible={false}>
        <mesh geometry={geo.unit} material={mat.box} />
        <mesh geometry={geo.label} material={mat.label} position={[0, 0.05, 0.162]} />
        <mesh position={[0, -0.28, 0.163]}>
          <planeGeometry args={[0.5, 0.07]} />
          <primitive object={mat.stripe} attach="material" />
        </mesh>
      </group>
    </>
  );
}

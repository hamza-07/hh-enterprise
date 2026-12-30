import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import FoldingCarton from "./FoldingCarton";
import { makeKraftTexture, makePrintAreaTexture, makeShadowTexture } from "./textures";
import { clamp01, damp, fitCameraToContent, layoutLabels, lerp, localBounds } from "./stage";
import { recordBuilder } from "./builderDebug";

// Wall thickness used for the picture only (cm). Real board varies with flute and paper.
const WALL_CM = { 3: 0.4, 5: 0.7, 7: 1.1 };
export const GLUE_CM = 3.5;

const TARGETS = {
  closed: { fold: 1, bottom: 1, top: 1 },
  open: { fold: 1, bottom: 1, top: 0 },
  flat: { fold: 0, bottom: 0, top: 0 },
};
const ease = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const step = (cur, target, amount) => cur + Math.max(-amount, Math.min(amount, target - cur));
const tmp = new THREE.Vector3();

function dimLines(points) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
  return g;
}

function Builder({ dims, ply, view, print, theme, ui, reduce }) {
  const spin = useRef();
  const shift = useRef();
  const shadow = useRef();
  const foldDims = useRef();
  const flatDims = useRef();
  const anim = useRef({ ...TARGETS[view] });
  // Turn = a base angle that shows the larger side three-quarter on, plus whatever the visitor dragged.
  // Width runs along z, so when width > length the base turns a quarter more.
  const yaw = useRef(-0.6);
  const userYaw = useRef(0);
  const pitch = useRef(0.42); // camera height above the carton (radians)
  const bounds = useMemo(() => new THREE.Box3(), []);
  const center = useMemo(() => new THREE.Vector3(), []);
  const extent = useMemo(() => new THREE.Vector3(), []);
  const cartonParts = useRef(null);

  // World units: the longest side of the carton is 1.
  const w = useMemo(() => {
    const s = 1 / Math.max(dims.l, dims.w, dims.h);
    return {
      L: dims.l * s, W: dims.w * s, H: dims.h * s,
      t: Math.max(WALL_CM[ply] * s, 0.006),
      glue: GLUE_CM * s,
    };
  }, [dims.l, dims.w, dims.h, ply]);

  const tex = useMemo(() => ({ kraft: makeKraftTexture(), print: makePrintAreaTexture(), shadow: makeShadowTexture() }), []);
  const mats = useMemo(() => ({
    outer: new THREE.MeshStandardMaterial({ map: tex.kraft, roughness: 0.9 }),
    inner: new THREE.MeshStandardMaterial({ color: "#a97b45", roughness: 1 }),
    print: new THREE.MeshBasicMaterial({ map: tex.print, transparent: true, depthWrite: false, toneMapped: false }),
    shadow: new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, depthWrite: false }),
    line: new THREE.LineBasicMaterial({ color: "#1d2e8c", transparent: true, depthTest: false }),
    score: new THREE.LineDashedMaterial({ color: "#2a1c0c", dashSize: 0.025, gapSize: 0.018, transparent: true, opacity: 0.7 }),
  }), [tex]);
  useEffect(() => {
    mats.line.color.set(theme === "dark" ? "#f0dcc0" : "#2a1c0c");
    mats.score.color.set(theme === "dark" ? "#f0dcc0" : "#2a1c0c");
  }, [theme, mats]);
  useEffect(() => () => {
    Object.values(tex).forEach((x) => x.dispose());
    Object.values(mats).forEach((m) => m.dispose());
  }, [tex, mats]);

  // Dimension lines: inside size on the folded box, sheet size on the flat blank.
  const lines = useMemo(() => {
    const { L, W, H, glue } = w;
    const o = 0.1, k = 0.03;
    const y0 = -H / 2, z0 = W / 2;
    const folded = dimLines([
      [-L / 2, y0, z0 + o], [L / 2, y0, z0 + o],
      [-L / 2, y0, z0 + o - k], [-L / 2, y0, z0 + o + k], [L / 2, y0, z0 + o - k], [L / 2, y0, z0 + o + k],
      [L / 2 + o, y0, z0], [L / 2 + o, y0, -z0],
      [L / 2 + o - k, y0, z0], [L / 2 + o + k, y0, z0], [L / 2 + o - k, y0, -z0], [L / 2 + o + k, y0, -z0],
      [L / 2 + o * 0.7, y0, z0 + o * 0.7], [L / 2 + o * 0.7, H / 2, z0 + o * 0.7],
      [L / 2 + o * 0.7 - k, y0, z0 + o * 0.7], [L / 2 + o * 0.7 + k, y0, z0 + o * 0.7],
      [L / 2 + o * 0.7 - k, H / 2, z0 + o * 0.7], [L / 2 + o * 0.7 + k, H / 2, z0 + o * 0.7],
    ]);
    const x0 = -L / 2, x1 = x0 + 2 * L + 2 * W + glue;
    const fl = Math.min(L, W) / 2; // flap depth, as in FoldingCarton
    const yb = -H / 2 - fl, yt = H / 2 + fl;
    const flat = dimLines([
      [x0, yb - o, z0], [x1, yb - o, z0],
      [x0, yb - o - k, z0], [x0, yb - o + k, z0], [x1, yb - o - k, z0], [x1, yb - o + k, z0],
      [x1 + o, yb, z0], [x1 + o, yt, z0],
      [x1 + o - k, yb, z0], [x1 + o + k, yb, z0], [x1 + o - k, yt, z0], [x1 + o + k, yt, z0],
    ]);
    // Fold (score) lines on the flat sheet: between panels and where the flaps bend.
    const xs = [x0 + L, x0 + L + W, x0 + 2 * L + W, x0 + 2 * L + 2 * W];
    const zs = z0 + 0.002;
    const score = dimLines([
      ...xs.flatMap((x) => [[x, -H / 2, zs], [x, H / 2, zs]]),
      [x0, -H / 2, zs], [x0 + 2 * L + 2 * W, -H / 2, zs],
      [x0, H / 2, zs], [x0 + 2 * L + 2 * W, H / 2, zs],
    ]);
    score.computeBoundingSphere();
    const at = {
      L: new THREE.Vector3(0, y0, z0 + o),
      W: new THREE.Vector3(L / 2 + o, y0, 0),
      H: new THREE.Vector3(L / 2 + o * 0.7, 0, z0 + o * 0.7),
      BL: new THREE.Vector3((x0 + x1) / 2, yb - o, z0),
      BW: new THREE.Vector3(x1 + o, 0, z0),
    };
    return { folded, flat, score, at };
  }, [w]);
  useEffect(() => () => { lines.folded.dispose(); lines.flat.dispose(); lines.score.dispose(); }, [lines]);
  const scoreRef = useRef();
  useEffect(() => { scoreRef.current?.computeLineDistances(); }, [lines]);

  useEffect(() => {
    if (reduce) Object.assign(anim.current, TARGETS[view]);
    // Coming back from the flat sheet, tilt again so the top of the box shows.
    if (view !== "flat") ui.current.pitchTarget = 0.42;
  }, [view, reduce, ui]);

  useFrame((three, dt) => {
    const a = anim.current;
    const goal = TARGETS[view];
    const d = Math.min(dt, 0.05) * 1.25;
    // Fold the walls before the flaps; open the flaps before unfolding the walls.
    const flapsDown = a.top < 0.01 && a.bottom < 0.01;
    if (goal.fold < a.fold) { if (flapsDown) a.fold = step(a.fold, goal.fold, d); }
    else a.fold = step(a.fold, goal.fold, d);
    const walled = a.fold > 0.995;
    if (goal.fold === 0 || walled) {
      a.bottom = step(a.bottom, goal.bottom, d);
      if (goal.top < a.top || a.bottom > 0.98) a.top = step(a.top, goal.top, d);
    }
    if (goal.fold === 0) a.top = step(a.top, 0, d);

    const f = ease(a.fold);
    const { L, W, H, glue } = w;

    // Flat blank: centre it and turn it to face the camera.
    const blankL = 2 * L + 2 * W + glue;
    shift.current.position.set(lerp(L / 2 - blankL / 2, 0, f), 0, lerp(-W / 2, 0, f));

    // The pose comes from the view and the visitor's dragging only; nothing turns on its own.
    const ui0 = ui.current;
    const baseYaw = -0.6 + (w.W > w.L ? -Math.PI / 2 : 0);
    if (view === "flat") {
      userYaw.current = Math.round(userYaw.current / (Math.PI * 2)) * Math.PI * 2;
      yaw.current = damp(yaw.current, userYaw.current, 4, dt);
      pitch.current = damp(pitch.current, 0.08, 4, dt);
      ui0.dYaw = 0; ui0.dPitch = 0;
    } else {
      yaw.current = damp(yaw.current, baseYaw + userYaw.current, 6, dt);
      if (ui0.pitchTarget != null) {
        pitch.current = damp(pitch.current, ui0.pitchTarget, 3, dt);
        if (Math.abs(pitch.current - ui0.pitchTarget) < 0.002) ui0.pitchTarget = null;
      }
      if (ui0.dYaw || ui0.dPitch) {
        ui0.pitchTarget = null;
        userYaw.current += ui0.dYaw;
        yaw.current += ui0.dYaw;
        pitch.current = Math.max(-0.1, Math.min(1.2, pitch.current + ui0.dPitch));
        ui0.dYaw = 0; ui0.dPitch = 0;
      }
    }
    spin.current.rotation.set(0, yaw.current, 0);

    // Frame what is really there (open flaps and half-folded walls included), measured in the
    // turning group's own space so turning does not change the framing. Same method as the hero.
    const cam = three.camera;
    const radius = localBounds(spin.current, bounds);
    bounds.getCenter(center);
    bounds.getSize(extent);
    spin.current.localToWorld(center);
    const inset = 0.07; // keep clear of the crop marks and the dashed fold-line frame
    const frame = { x: three.size.width * inset, y: three.size.height * inset, w: three.size.width * (1 - 2 * inset), h: three.size.height * (1 - 2 * inset) };
    fitCameraToContent(cam, three.size, frame, center, Math.max(radius, 0.05), Math.max(extent.y, 0.05), { el: pitch.current, dist: 5, fill: 0.9 });

    shadow.current.material.opacity = (theme === "dark" ? 0.75 : 0.5) * f;
    mats.line.opacity = 0.85;
    foldDims.current.visible = f > 0.98;
    flatDims.current.visible = f < 0.02;
    scoreRef.current.visible = f < 0.02;

    const lab = ui0.labels || {};
    shift.current.updateMatrixWorld(true);
    layoutLabels(["L", "W", "H", "BL", "BW"].map((k) => ({
      el: lab[k],
      point: tmp.clone().copy(lines.at[k]).applyMatrix4(shift.current.matrixWorld),
      on: k.length === 1 ? f > 0.98 : f < 0.02,
    })), cam, three.size);
    if (import.meta.env.DEV && cartonParts.current) {
      recordBuilder({ three, root: spin.current, carton: shift.current, tops: cartonParts.current.tops, dims: w, labels: ui0.labels });
    }
  });

  const dark = theme === "dark";
  return (
    <>
      <hemisphereLight intensity={dark ? 0.8 : 1.1} color="#ffffff" groundColor={dark ? "#3a2c1a" : "#b9a68a"} />
      <directionalLight position={[3, 5, 6]} intensity={dark ? 1.9 : 1.7} />
      <directionalLight position={[-4, 2, -4]} intensity={dark ? 0.8 : 0.45} color={dark ? "#9fb4ff" : "#ffffff"} />
      <group ref={spin}>
        <group ref={shift}>
          <mesh ref={shadow} position={[0, -w.H / 2 - 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.shadow} userData={{ noFit: true }}>
            <planeGeometry args={[w.L * 1.9, w.W * 1.9]} />
          </mesh>
          <FoldingCarton
            key={`${w.L}-${w.W}-${w.H}-${w.t}`}
            L={w.L} W={w.W} H={w.H} t={w.t} glue={w.glue}
            anim={anim.current}
            outer={mats.outer} inner={mats.inner}
            printMat={print ? mats.print : null}
            expose={cartonParts}
          />
          <lineSegments ref={foldDims} geometry={lines.folded} material={mats.line} renderOrder={5} />
          <lineSegments ref={flatDims} geometry={lines.flat} material={mats.line} renderOrder={5} />
          <lineSegments ref={scoreRef} geometry={lines.score} material={mats.score} renderOrder={4} />
        </group>
      </group>
    </>
  );
}

export default function BuilderScene({ active, ...props }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ fov: 30, near: 0.05, far: 40, position: [0, 0, 5] }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <Builder {...props} />
    </Canvas>
  );
}

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { clamp01, damp, fitCameraToBoard, lerp, placeLabel, smooth } from "./stage";

// A textile paper cone, narrow end up. Sizes are only for the picture.
const LC = 2.6;   // length
const RB = 0.62;  // bottom radius
const RT = 0.26;  // top radius
const coneR = (y) => RB + ((RT - RB) * y) / LC;

// The yarn package: from Y0 to Y1 along the cone, up to T thick, with soft shoulders.
// The ends slope like a real cross-wound package: the yarn traverse narrows as it builds.
const Y0 = 0.3, Y1 = LC - 0.42, T = 0.4, ROWS = 48, SEG = 72;
const packR = (y, build) => {
  const th = T * build;
  const lo = Y0 + th * 0.9, hi = Y1 - th * 0.9;
  const s = y < lo ? clamp01((y - Y0) / Math.max(1e-4, lo - Y0)) : y > hi ? clamp01((Y1 - y) / Math.max(1e-4, Y1 - hi)) : 1;
  return coneR(y) + 0.01 + th * (0.15 + 0.85 * s) * Math.min(1, s * 4 + 0.2);
};

function yarnTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#3a57c9";
  g.fillRect(0, 0, 256, 256);
  g.lineWidth = 3;
  for (let i = -256; i < 512; i += 9) {
    g.strokeStyle = "rgba(10, 20, 70, 0.35)";
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
    g.strokeStyle = "rgba(170, 190, 255, 0.35)";
    g.beginPath(); g.moveTo(i + 4, 256); g.lineTo(i + 260, 0); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 3);
  return tex;
}

// Lines for a simple dimension drawing: length, both diameters and the taper.
function dimsGeometry() {
  const s = [];
  const seg = (a, b) => s.push(...a, ...b);
  const xL = -RB - 0.38;
  seg([xL, 0, 0], [xL, LC, 0]);
  seg([xL - 0.08, 0, 0], [xL + 0.08, 0, 0]);
  seg([xL - 0.08, LC, 0], [xL + 0.08, LC, 0]);
  const yT = LC + 0.24;
  seg([-RT, yT, 0], [RT, yT, 0]);
  seg([-RT, yT - 0.07, 0], [-RT, yT + 0.07, 0]);
  seg([RT, yT - 0.07, 0], [RT, yT + 0.07, 0]);
  const yB = -0.26;
  seg([-RB, yB, 0], [RB, yB, 0]);
  seg([-RB, yB - 0.07, 0], [-RB, yB + 0.07, 0]);
  seg([RB, yB - 0.07, 0], [RB, yB + 0.07, 0]);
  // Taper: the cone's side against a vertical line.
  seg([RB + 0.1, 0, 0], [RB + 0.1, LC * 0.62, 0]);
  seg([RB + 0.1, 0, 0], [coneR(LC * 0.62) + 0.1, LC * 0.62, 0]);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(s, 3));
  return g;
}

const LABEL_AT = [
  new THREE.Vector3(-RB - 0.38, LC / 2, 0),
  new THREE.Vector3(RT + 0.05, LC + 0.24, 0),
  new THREE.Vector3(RB + 0.05, -0.26, 0),
  new THREE.Vector3(RB + 0.2, LC * 0.5, 0),
];
const tmp = new THREE.Vector3();

function Cone({ theme, state }) {
  const root = useRef();
  const spin = useRef();
  const pack = useRef();
  const thread = useRef();
  const guide = useRef();
  const dims = useRef();
  const cur = useRef(0);
  const lastBuild = useRef(-1);
  const turn = useRef(0);

  const geo = useMemo(() => {
    const v = (x, y) => new THREE.Vector2(x, y);
    const W = 0.03;
    const cone = new THREE.LatheGeometry([v(RB - W, 0), v(RB, 0), v(RT, LC), v(RT - W, LC), v(RB - W, 0)], 72);
    const band = new THREE.LatheGeometry([v(coneR(LC - 0.34) + 0.004, LC - 0.34), v(coneR(LC - 0.08) + 0.004, LC - 0.08)], 72);
    const rim = new THREE.TorusGeometry(RB - 0.012, 0.03, 10, 72);
    rim.rotateX(Math.PI / 2);
    const pts = Array.from({ length: ROWS }, (_, j) => v(coneR(Y0 + ((Y1 - Y0) * j) / (ROWS - 1)), Y0 + ((Y1 - Y0) * j) / (ROWS - 1)));
    const yarn = new THREE.LatheGeometry(pts, SEG);
    const line = new THREE.BufferGeometry();
    line.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(9), 3));
    const eye = new THREE.TorusGeometry(0.06, 0.016, 8, 24);
    return { cone, band, rim, yarn, line, eye, dims: dimsGeometry() };
  }, []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const yarnTex = useMemo(() => yarnTexture(), []);
  const dark = theme === "dark";
  const mat = useMemo(() => ({
    paper: new THREE.MeshStandardMaterial({ color: "#e9dcc3", roughness: 0.85, side: THREE.DoubleSide }),
    ink: new THREE.MeshStandardMaterial({ color: "#d9822b", roughness: 0.6 }),
    rim: new THREE.MeshStandardMaterial({ color: "#d8c6a4", roughness: 0.85 }),
    yarn: new THREE.MeshStandardMaterial({ map: yarnTex, roughness: 1, side: THREE.DoubleSide }),
    thread: new THREE.LineBasicMaterial({ color: "#6f88ee", transparent: true }),
    eye: new THREE.MeshStandardMaterial({ color: "#9aa3b5", metalness: 0.6, roughness: 0.35, transparent: true }),
    dims: new THREE.LineBasicMaterial({ color: "#1d2e8c", transparent: true, depthTest: false }),
  }), [yarnTex]);
  useEffect(() => { mat.dims.color.set(dark ? "#9fb0f0" : "#1d2e8c"); }, [dark, mat]);
  useEffect(() => () => { yarnTex.dispose(); Object.values(mat).forEach((m) => m.dispose()); }, [yarnTex, mat]);

  // Rebuild the yarn surface for a given amount of yarn (0..1).
  const shapePackage = (build) => {
    const pos = geo.yarn.attributes.position;
    for (let i = 0; i <= SEG; i++) {
      const phi = (i / SEG) * Math.PI * 2;
      const s = Math.sin(phi), c = Math.cos(phi);
      for (let j = 0; j < ROWS; j++) {
        const y = Y0 + ((Y1 - Y0) * j) / (ROWS - 1);
        const r = packR(y, build);
        pos.setXYZ(i * ROWS + j, r * s, y, r * c);
      }
    }
    pos.needsUpdate = true;
    geo.yarn.computeVertexNormals();
  };

  useFrame((three, dt) => {
    cur.current = damp(cur.current, state.p ?? 0, 6, dt);
    const p = cur.current;
    const t = three.clock.elapsedTime;

    const dimsOn = smooth(0.2, 0.28, p) * (1 - smooth(0.46, 0.52, p));
    const winding = smooth(0.5, 0.56, p) * (1 - smooth(0.84, 0.9, p));
    const build = smooth(0.52, 0.84, p);

    // Spin slowly, faster while yarn goes on.
    turn.current += dt * (0.5 + winding * 5.5);
    spin.current.rotation.y = turn.current;
    yarnTex.offset.x = -turn.current * 0.02;

    if (Math.abs(build - lastBuild.current) > 0.002) {
      shapePackage(build);
      lastBuild.current = build;
    }
    pack.current.visible = build > 0.003;

    // The thread runs from a traversing guide onto the package.
    const yg = Y0 + 0.25 + (Y1 - Y0 - 0.5) * (0.5 + 0.5 * Math.sin(t * 3.2));
    const rg = packR(yg, build);
    const a = geo.line.attributes.position;
    a.setXYZ(0, rg, yg, 0);
    a.setXYZ(1, RB + 1.0, yg + 0.05, 0.35);
    a.setXYZ(2, RB + 1.25, LC + 0.5, 0.2);
    a.needsUpdate = true;
    mat.thread.opacity = winding;
    thread.current.visible = winding > 0.01;
    guide.current.position.set(RB + 1.0, yg + 0.05, 0.35);
    mat.eye.opacity = winding;
    guide.current.visible = winding > 0.01;

    mat.dims.opacity = dimsOn;
    dims.current.visible = dimsOn > 0.01;

    // Enter from slightly below, tilt toward the viewer at the end.
    root.current.position.y = lerp(-0.25, 0, smooth(0, 0.15, p));
    root.current.rotation.z = lerp(0, -0.08, smooth(0.86, 1, p)) + three.pointer.x * 0.03;

    three.camera.position.set(0, lerp(1.9, 2.6, smooth(0.84, 1, p)), 8.6);
    three.camera.lookAt(0, LC / 2, 0);
    fitCameraToBoard(three.camera, three.size, state.board, 0.205, 9);

    const labels = state.labels || [];
    LABEL_AT.forEach((pt, i) => {
      tmp.copy(pt);
      root.current.localToWorld(tmp);
      placeLabel(labels[i], tmp, three.camera, three.size, dimsOn);
    });
  });

  return (
    <>
      <ambientLight intensity={dark ? 0.7 : 1.0} />
      <directionalLight position={[3, 5, 6]} intensity={dark ? 2.1 : 1.9} />
      <directionalLight position={[-5, 3, -3]} intensity={dark ? 1.0 : 0.6} color={dark ? "#9fb4ff" : "#ffffff"} />
      <group ref={root}>
        <group ref={spin}>
          <mesh geometry={geo.cone} material={mat.paper} />
          <mesh geometry={geo.band} material={mat.ink} />
          <mesh geometry={geo.rim} material={mat.rim} />
          <mesh ref={pack} geometry={geo.yarn} material={mat.yarn} visible={false} />
        </group>
        <line ref={thread} geometry={geo.line} material={mat.thread} visible={false} />
        <mesh ref={guide} geometry={geo.eye} material={mat.eye} visible={false} />
        <lineSegments ref={dims} geometry={geo.dims} material={mat.dims} renderOrder={5} visible={false} />
      </group>
    </>
  );
}

export default function ConeScene({ theme, active, state }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 1.9, 8.6] }}
      gl={{ antialias: true, alpha: true }}
      eventSource={document.getElementById("root")}
      eventPrefix="client"
      aria-hidden="true"
    >
      <Cone theme={theme} state={state} />
    </Canvas>
  );
}

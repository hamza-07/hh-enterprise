import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { makeKraftTexture } from "./textures";
import { clamp01, damp, fitCameraToBoard, lerp, placeLabel, smooth } from "./stage";

// A sample of corrugated board, drawn larger than life so the flutes read clearly.
// Flutes run along z, so the wave shows on the front edge.
const X = 3.4;      // sample length (across the flutes)
const Z = 2.0;      // sample depth (along the flutes)
const TL = 0.035;   // liner thickness
const FH = 0.24;    // flute height
const PITCH = 0.44; // flute pitch
const STEP = TL + FH;

function fluteGeometry() {
  const g = new THREE.PlaneGeometry(X, Z, 220, 1);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, (FH / 2 - 0.006) * Math.sin((2 * Math.PI * pos.getX(i)) / PITCH));
  }
  g.computeVertexNormals();
  return g;
}

// Layer order from the bottom: liner, flute, liner, flute, liner, flute, liner.
const LAYERS = Array.from({ length: 7 }, (_, j) => ({ liner: j % 2 === 0, base: (j / 2) * STEP }));
const tmp = new THREE.Vector3();

function Board({ theme, state }) {
  const group = useRef();
  const spin = useRef();
  const layerRefs = useRef([]);
  const cur = useRef(0);

  const kraft = useMemo(() => {
    const t = makeKraftTexture();
    t.repeat.set(2, 1.2);
    return t;
  }, []);
  const geo = useMemo(() => ({ liner: new THREE.BoxGeometry(X, TL, Z), flute: fluteGeometry() }), []);
  const mats = useMemo(() => LAYERS.map((l, j) => (l.liner
    ? new THREE.MeshStandardMaterial({ map: kraft, color: j === 6 || j === 0 ? "#ffffff" : "#f1e2cc", roughness: 0.9, transparent: j > 2 })
    : new THREE.MeshStandardMaterial({ color: "#d9ad70", roughness: 0.95, side: THREE.DoubleSide, transparent: j > 2 }))), [kraft]);
  useEffect(() => () => {
    kraft.dispose();
    Object.values(geo).forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
  }, [kraft, geo, mats]);

  useFrame((three, dt) => {
    cur.current = damp(cur.current, state.p ?? 0, 6, dt);
    const p = cur.current;
    const t = three.clock.elapsedTime;

    const explode = smooth(0.14, 0.26, p) * (1 - smooth(0.38, 0.46, p));
    const add5 = smooth(0.48, 0.6, p);
    const add7 = smooth(0.68, 0.8, p);
    const gap = 0.62 * explode;

    LAYERS.forEach((l, j) => {
      const m = layerRefs.current[j];
      if (!m) return;
      const add = j <= 2 ? 1 : j <= 4 ? add5 : add7;
      const drop = (1 - add) * (2.4 + (j % 2) * 0.5);
      m.position.y = l.base + j * gap + drop;
      m.visible = add > 0.002;
      mats[j].opacity = clamp01(add * 1.4);
    });

    // Keep the stack centred as it grows.
    const top = (1 + add5 + add7) * 2 * STEP;
    group.current.position.y = -top / 2 - gap * 1.2;

    spin.current.rotation.y = lerp(-0.85, 0.35, p) + three.pointer.x * 0.15 + Math.sin(t * 0.35) * 0.04;
    spin.current.rotation.x = lerp(0.12, 0.02, p) - three.pointer.y * 0.05;

    three.camera.position.set(0, lerp(3.0, 2.0, smooth(0.84, 1, p)), lerp(8.2, 7.6, smooth(0.84, 1, p)));
    three.camera.lookAt(0, 0, 0);
    fitCameraToBoard(three.camera, three.size, state.board, lerp(0.2, 0.19, smooth(0.84, 1, p)), 9);

    // Name the three layers while they are pulled apart.
    const labels = state.labels || [];
    [0, 1, 2].forEach((j, i) => {
      const m = layerRefs.current[j];
      if (!m || !labels[i]) return;
      tmp.set(X / 2, j % 2 ? 0 : TL / 2, Z / 2);
      m.localToWorld(tmp);
      placeLabel(labels[i], tmp, three.camera, three.size, explode);
    });
  });

  const dark = theme === "dark";
  return (
    <>
      <ambientLight intensity={dark ? 0.7 : 1.0} />
      <directionalLight position={[3, 6, 5]} intensity={dark ? 2.2 : 2.0} />
      <directionalLight position={[-5, 2, -2]} intensity={dark ? 0.9 : 0.5} color={dark ? "#9fb4ff" : "#ffffff"} />
      <group ref={spin}>
        <group ref={group}>
          {LAYERS.map((l, j) => (
            <mesh
              key={j}
              ref={(el) => { layerRefs.current[j] = el; }}
              geometry={l.liner ? geo.liner : geo.flute}
              material={mats[j]}
              position={[0, l.base, 0]}
            />
          ))}
        </group>
      </group>
    </>
  );
}

export default function BoardScene({ theme, active, state }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 3, 8.2] }}
      gl={{ antialias: true, alpha: true }}
      eventSource={document.getElementById("root")}
      eventPrefix="client"
      aria-hidden="true"
    >
      <Board theme={theme} state={state} />
    </Canvas>
  );
}

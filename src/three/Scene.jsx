import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { story } from "../lib/story";
import Carton3D, { D, H, T, W } from "./Carton3D";
import { recordHero } from "./heroDebug";
import Products3D from "./Products3D";
import { makeShadowTexture } from "./textures";
import { clamp01, damp, fitCameraToContent, localBounds, smooth } from "./stage";

const MAJOR_OPEN = THREE.MathUtils.degToRad(140);
const MINOR_OPEN = THREE.MathUtils.degToRad(120);

function World({ theme, state }) {
  const spin = useRef();
  const tape = useRef();
  const flaps = { front: useRef(), back: useRef(), left: useRef(), right: useRef() };
  const cur = useRef(0);
  const productRefs = useRef([]);
  const walls = useMemo(() => {
    const b = (c, s) => new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...c), new THREE.Vector3(...s));
    return [b([0, 0, D / 2], [W, H, T]), b([0, 0, -D / 2], [W, H, T]), b([W / 2, 0, 0], [T, H, D]), b([-W / 2, 0, 0], [T, H, D]), b([0, -H / 2, 0], [W, T, D])];
  }, []);
  const shadowTex = useMemo(() => makeShadowTexture(), []);
  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  const bounds = useMemo(() => new THREE.Box3(), []);
  const center = useMemo(() => new THREE.Vector3(), []);
  const size = useMemo(() => new THREE.Vector3(), []);
  const pointer = useRef({ x: 0, y: 0 });

  useFrame((three, dt) => {
    // Ease toward the scroll position so the motion feels weighted, not jumpy.
    cur.current = damp(cur.current, state.p, 8, dt);
    const p = cur.current;
    state.sp = p;

    // Flaps, in the order a real carton allows. Opening: the major flaps (on top) clear the way
    // before the minor flaps lift. Closing: minor flaps first, then the major flaps over them, and
    // only after every product is back on the floor (see backWindow in Products3D).
    const major = smooth(0.18, 0.32, p) * (1 - smooth(0.905, 0.965, p));
    const minor = smooth(0.29, 0.44, p) * (1 - smooth(0.855, 0.915, p));
    // Opened well past upright (major 140°, minor 120°), so their edges stay low and do not hide
    // the products standing above the opening.
    flaps.front.current.rotation.x = major * MAJOR_OPEN;
    flaps.back.current.rotation.x = -major * MAJOR_OPEN;
    flaps.right.current.rotation.z = -minor * MINOR_OPEN;
    flaps.left.current.rotation.z = minor * MINOR_OPEN;
    // Tape goes before the flaps move and comes back once they are shut.
    const tapeOn = clamp01(1 - smooth(0.14, 0.18, p) + smooth(0.965, 0.995, p));
    tape.current.material.opacity = 0.9 * tapeOn;
    tape.current.visible = tapeOn > 0.01;

    // Turn with the scroll only (plus an eased pointer lean), so the same scroll position always
    // gives the same pose and scrolling back plays the animation in reverse.
    pointer.current.x = damp(pointer.current.x, three.pointer.x, 4, dt);
    pointer.current.y = damp(pointer.current.y, three.pointer.y, 4, dt);
    spin.current.rotation.y = -0.6 + p * 2.6 + pointer.current.x * 0.15;
    spin.current.rotation.x = -pointer.current.y * 0.05;

    // Frame what is actually there (carton, open flaps, risen products), measured in the carton's
    // own space so turning it does not change the framing.
    const radius = localBounds(spin.current, bounds);
    bounds.getCenter(center);
    bounds.getSize(size);
    spin.current.localToWorld(center);
    // Camera height: look down into the carton while it opens and while products go back in;
    // drop lower while they are up, so the gap between them and the carton reads clearly.
    const lookIn = smooth(0.14, 0.4, p) * (1 - smooth(0.46, 0.62, p)) + smooth(0.7, 0.8, p) * (1 - smooth(0.88, 0.98, p));
    const up = smooth(0.46, 0.62, p) * (1 - smooth(0.7, 0.8, p));
    fitCameraToContent(three.camera, three.size, state.board, center, radius, size.y, {
      el: 0.27 + 0.16 * lookIn - 0.06 * up,
      dist: 9.2,
      fill: 0.8,
    });
    if (import.meta.env.DEV) recordHero({ three, spin: spin.current, products: productRefs.current, walls, flapMeshes: ["front", "back", "right", "left"].map((k) => flaps[k].current?.children[0]), p: state.p, sp: p, board: state.board });
  });

  const dark = theme === "dark";
  return (
    <>
      <ambientLight intensity={dark ? 0.75 : 1.05} />
      <directionalLight position={[3.5, 6, 5]} intensity={dark ? 2.1 : 1.9} />
      <directionalLight position={[-4, 2.5, -3]} intensity={dark ? 0.9 : 0.55} color={dark ? "#9fb4ff" : "#ffffff"} />
      <mesh position={[0, -H / 2 - 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {/* Sized to the carton's footprint (2.4 x 1.7), so the soft edge stays inside the board frame */}
        <planeGeometry args={[W * 1.35, D * 1.45]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={dark ? 0.8 : 0.5} />
      </mesh>
      <group ref={spin}>
        <Carton3D flaps={flaps} tape={tape} />
        <Products3D expose={productRefs} />
      </group>
    </>
  );
}

export default function Scene({ theme, active, state = story }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 2.3, 8.6] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      eventSource={document.getElementById("root")}
      eventPrefix="client"
      aria-hidden="true"
    >
      <World theme={theme} state={state} />
    </Canvas>
  );
}

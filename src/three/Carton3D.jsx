import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { makeKraftTexture, makePrintTexture } from "./textures";

export const W = 2.4;  // length
export const H = 1.5;  // height
export const D = 1.7;  // width
export const T = 0.045; // wall thickness
export const F = 0.03;  // flap thickness
export const FLOOR = -H / 2 + T / 2;           // top of the bottom wall, where products rest
const MAJOR = D / 2 + T / 2 - 0.004;           // major flaps reach the middle of the opening
const MINOR = D / 2;                           // minor flaps are half the width, as on a real carton

// A regular slotted carton: four walls, a bottom, four flaps and a strip of tape.
// The parent drives the flap groups and the tape through the refs it passes in.
export default function Carton3D({ flaps, tape }) {
  const kraft = useMemo(() => makeKraftTexture(), []);
  const prints = useMemo(() => ({
    front: makePrintTexture("front"),
    back: makePrintTexture("back"),
    right: makePrintTexture("right"),
    left: makePrintTexture("left"),
  }), []);

  useEffect(() => () => {
    kraft.dispose();
    Object.values(prints).forEach((t) => t.dispose());
  }, [kraft, prints]);

  const outer = useMemo(() => new THREE.MeshStandardMaterial({ map: kraft, color: "#ffffff", roughness: 0.92, metalness: 0 }), [kraft]);
  const inner = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a47640", roughness: 1, metalness: 0 }), []);
  useEffect(() => () => { outer.dispose(); inner.dispose(); }, [outer, inner]);

  // BoxGeometry face order: +x, -x, +y, -y, +z, -z. `in` is the index of the face that looks into the carton.
  const wall = (size, pos, innerIndex, key) => {
    const mats = [outer, outer, outer, outer, outer, outer];
    mats[innerIndex] = inner;
    return (
      <mesh key={key} position={pos} material={mats}>
        <boxGeometry args={size} />
      </mesh>
    );
  };

  const flapMats = [outer, outer, outer, inner, outer, outer]; // -y face is the inside of the flap

  return (
    <group>
      {wall([W, H, T], [0, 0, D / 2], 5, "front")}
      {wall([W, H, T], [0, 0, -D / 2], 4, "back")}
      {/* The short walls stop one flap thickness lower: their flaps close level with the long walls' tops. */}
      {wall([T, H - F, D], [W / 2, -F / 2, 0], 1, "right")}
      {wall([T, H - F, D], [-W / 2, -F / 2, 0], 0, "left")}
      {wall([W, T, D], [0, -H / 2, 0], 2, "bottom")}

      {/* Print on the outside of each wall */}
      {[
        ["front", [0, 0.02, D / 2 + T / 2 + 0.003], [0, 0, 0], W],
        ["back", [0, 0.02, -D / 2 - T / 2 - 0.003], [0, Math.PI, 0], W],
        ["right", [W / 2 + T / 2 + 0.003, 0.02, 0], [0, Math.PI / 2, 0], D],
        ["left", [-W / 2 - T / 2 - 0.003, 0.02, 0], [0, -Math.PI / 2, 0], D],
      ].map(([k, pos, rot, len]) => (
        <mesh key={k} position={pos} rotation={rot}>
          {/* The print textures are 1024 x 640, so keep the same 1.6 : 1 shape */}
          <planeGeometry args={[len * 0.9, (len * 0.9) / 1.6]} />
          <meshBasicMaterial map={prints[k]} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}

      {/* Each flap hangs from a hinge on the outer top edge of its wall, the crease line, so it swings
          outward from the edge instead of floating above it or cutting through the wall.
          Major flaps (long walls) close on top of the minor flaps; they meet in the middle. */}
      <group ref={flaps.front} position={[0, H / 2, D / 2 + T / 2]}>
        <mesh position={[0, F / 2, -MAJOR / 2]} material={flapMats}>
          <boxGeometry args={[W - 0.01, F, MAJOR]} />
        </mesh>
      </group>
      <group ref={flaps.back} position={[0, H / 2, -D / 2 - T / 2]}>
        <mesh position={[0, F / 2, MAJOR / 2]} material={flapMats}>
          <boxGeometry args={[W - 0.01, F, MAJOR]} />
        </mesh>
      </group>
      {/* Minor flaps (short walls), half the width long, between the long walls */}
      <group ref={flaps.right} position={[W / 2 + T / 2, H / 2 - F, 0]}>
        <mesh position={[-MINOR / 2, F / 2, 0]} material={flapMats}>
          <boxGeometry args={[MINOR, F, D - T - 0.01]} />
        </mesh>
      </group>
      <group ref={flaps.left} position={[-W / 2 - T / 2, H / 2 - F, 0]}>
        <mesh position={[MINOR / 2, F / 2, 0]} material={flapMats}>
          <boxGeometry args={[MINOR, F, D - T - 0.01]} />
        </mesh>
      </group>

      {/* Tape across the seam of the closed major flaps. */}
      <mesh ref={tape} position={[0, H / 2 + F + 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.3, D + T + 0.1]} />
        <meshStandardMaterial color="#b9894f" roughness={0.45} transparent opacity={0.9} depthWrite={false} />
      </mesh>
    </group>
  );
}

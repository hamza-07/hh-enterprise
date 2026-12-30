import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { clamp01 } from "./stage";

const ease = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const Q = Math.PI / 2;

// A regular slotted carton (RSC) built the way it is cut: one flat blank of four panels
// (length, width, length, width) plus a glue flap, with a top and bottom flap on each panel.
// Every fold is a hinge, so the same model shows the flat blank, the folded box and the open box.
//
// `anim` is a mutable object the parent eases every frame:
//   fold   0 flat blank .. 1 walls folded into a tube
//   bottom 0 open .. 1 bottom flaps closed
//   top    0 open .. 1 top flaps closed
// Sizes are in world units. Panel 1 (front) starts at x = -L/2 on the plane z = W/2, so the
// folded box is centred on the origin.
export default function FoldingCarton({ L, W, H, t, glue, anim, outer, inner, printMat, expose }) {
  const hinges = useRef([]);
  const tops = useRef([]);
  const root = useRef();
  if (expose) expose.current = { tops: tops.current, root };
  const bottoms = useRef([]);

  // As on a real RSC, every flap is half the SHORTER side of the opening, and the major flaps are the
  // ones on the LONGER panels: closed, they meet exactly in the middle, and the minor flaps under them
  // stop short. (Using "half the width" for every flap breaks as soon as width > length: the flaps
  // on the long panels then reach past the middle and out through the opposite wall.)
  // Panels 0 and 2 are L long, panels 1 and 3 are W long. On a square opening panels 0/2 are major.
  const fl = Math.min(L, W) / 2;
  const isMajor = (i) => (i % 2 === 0 ? L >= W : W > L);

  useFrame(() => {
    const f = ease(anim.fold);
    hinges.current.forEach((g) => { if (g) g.rotation.y = f * Q; });
    // Minor flaps close first, major flaps close over them.
    const flap = (v, major) => ease(major ? v * 1.7 - 0.7 : v * 1.7);
    // Open flaps lean outward (only once the walls are folded, so the flat sheet stays flat);
    // upright flaps would just read as taller walls.
    const lean = (1 - ease(anim.top)) * f * 0.6;
    tops.current.forEach((g, i) => { if (g) g.rotation.x = -flap(anim.top, isMajor(i)) * Q + lean; });
    bottoms.current.forEach((g, i) => { if (g) g.rotation.x = flap(anim.bottom, isMajor(i)) * Q; });
  });

  const box = [outer, outer, outer, outer, outer, inner]; // +z is the outside, -z the inside

  const panel = (i, w, children) => {
    const major = isMajor(i);
    const z = major ? t / 2 : -t / 2;     // major flaps land just above the minor ones
    const fw = w - Math.min(w * 0.02, 0.02); // the small slot between neighbouring flaps
    const flen = major ? fl : fl - t;
    return (
      <>
        <mesh position={[w / 2, 0, -t / 2]} material={box}>
          <boxGeometry args={[w, H, t]} />
        </mesh>
        {printMat && major && (
          <mesh position={[w / 2, 0, 0.002]}>
            <planeGeometry args={[Math.min(w * 0.72, H * 0.72 * 1.6), Math.min(w * 0.72, H * 0.72 * 1.6) / 1.6]} />
            <primitive object={printMat} attach="material" />
          </mesh>
        )}
        <group ref={(el) => { tops.current[i] = el; }} position={[0, H / 2, 0]}>
          <mesh position={[w / 2, flen / 2, z]} material={box}>
            <boxGeometry args={[fw, flen, t]} />
          </mesh>
        </group>
        <group ref={(el) => { bottoms.current[i] = el; }} position={[0, -H / 2, 0]}>
          <mesh position={[w / 2, -flen / 2, z]} material={box}>
            <boxGeometry args={[fw, flen, t]} />
          </mesh>
        </group>
        {children}
      </>
    );
  };

  const hinge = (i, x, children) => (
    <group ref={(el) => { hinges.current[i] = el; }} position={[x, 0, 0]}>{children}</group>
  );

  return (
    <group ref={root} position={[-L / 2, 0, W / 2]}>
      {panel(0, L,
        hinge(0, L, panel(1, W,
          hinge(1, W, panel(2, L,
            hinge(2, L, panel(3, W,
              hinge(3, W, (
                <mesh position={[glue / 2, 0, -t * 1.5]} material={box}>
                  <boxGeometry args={[glue, H * 0.94, t]} />
                </mesh>
              )),
            )),
          )),
        )),
      )}
    </group>
  );
}

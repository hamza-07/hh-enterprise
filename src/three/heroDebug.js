// Dev-only measurements for the hero scene. Read from tests through window.__hero.
import * as THREE from "three";

const box = new THREE.Box3();
const local = new THREE.Box3();
const v = new THREE.Vector3();
const inv = new THREE.Matrix4();
const m = new THREE.Matrix4();

function screenBox(root, camera, size) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  root.traverseVisible((o) => {
    if (!o.isMesh || !o.geometry) return;
    if (o.material && o.material.transparent && o.material.opacity < 0.05) return;
    o.geometry.computeBoundingBox();
    box.copy(o.geometry.boundingBox);
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
      v.applyMatrix4(o.matrixWorld).project(camera);
      const sx = (v.x * 0.5 + 0.5) * size.width, sy = (-v.y * 0.5 + 0.5) * size.height;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
  });
  return { x0, y0, x1, y1 };
}

// Product bounds in carton space, tested against the four wall slabs.
function wallHits(spin, products, walls) {
  inv.copy(spin.matrixWorld).invert();
  const hits = [];
  const boxes = [];
  products.forEach((g, i) => {
    if (!g || !g.visible) return;
    local.makeEmpty();
    g.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.computeBoundingBox();
      m.multiplyMatrices(inv, o.matrixWorld);
      local.union(box.copy(o.geometry.boundingBox).applyMatrix4(m));
    });
    walls.forEach((w, j) => { if (local.intersectsBox(w.clone().expandByScalar(-0.003))) hits.push(`${i}:w${j}`); });
    boxes.forEach(([k, bx]) => { if (local.intersectsBox(bx)) hits.push(`${k}x${i}`); });
    boxes.push([i, local.clone().expandByScalar(-0.002)]);
  });
  return hits;
}

// Sample product vertices and test them against each flap's own box (exact, not an AABB).
const fbox = new THREE.Box3();
const pv = new THREE.Vector3();
function flapHits(products, flapMeshes) {
  const hits = new Set();
  flapMeshes.forEach((f, j) => {
    if (!f) return;
    f.geometry.computeBoundingBox();
    fbox.copy(f.geometry.boundingBox).expandByScalar(-0.002);
    inv.copy(f.matrixWorld).invert();
    products.forEach((g, i) => {
      if (!g || !g.visible) return;
      g.traverse((o) => {
        if (!o.isMesh) return;
        const pos = o.geometry.attributes.position;
        for (let k = 0; k < pos.count; k += 3) {
          pv.fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
          if (fbox.containsPoint(pv)) { hits.add(`${i}>f${j}`); return; }
        }
      });
    });
  });
  return [...hits];
}

export function recordHero({ three, spin, products, walls, flapMeshes = [], p, sp, board }) {
  if (typeof window === "undefined") return;
  const d = (window.__hero ||= { rotLog: [] });
  d.p = p; d.sp = sp; d.board = board;
  d.bbox = screenBox(spin, three.camera, three.size);
  d.hits = [...wallHits(spin, products, walls), ...flapHits(products, flapMeshes)];
  d.rotY = spin.rotation.y;
  d.rotLog.push([performance.now(), p, sp, spin.rotation.y]);
  if (d.rotLog.length > 600) d.rotLog.shift();
}

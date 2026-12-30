// Dev-only measurements for the carton builder. Read from tests through window.__builder.
import * as THREE from "three";

const box = new THREE.Box3();
const b2 = new THREE.Box3();
const v = new THREE.Vector3();
const inv = new THREE.Matrix4();
const m = new THREE.Matrix4();

function screenBox(root, camera, size) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  root.updateMatrixWorld(true);
  root.traverseVisible((o) => {
    if (!o.isMesh || !o.geometry || o.userData.noFit) return;
    if (o.material && o.material.transparent && o.material.opacity < 0.05) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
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

// Top flap boxes in carton space (origin at the box centre when folded).
function flapBox(group, carton) {
  const mesh = group?.children[0];
  if (!mesh) return null;
  mesh.geometry.computeBoundingBox();
  inv.copy(carton.matrixWorld).invert();
  m.multiplyMatrices(inv, mesh.matrixWorld);
  return b2.copy(mesh.geometry.boundingBox).applyMatrix4(m).clone();
}

export function recordBuilder({ three, root, carton, tops, dims, labels }) {
  if (typeof window === "undefined") return;
  const d = (window.__builder ||= {});
  d.size = { w: three.size.width, h: three.size.height };
  d.bbox = screenBox(root, three.camera, three.size);
  const { L, W } = dims;
  const f = tops.map((g) => flapBox(g, carton));
  if (f.every(Boolean)) {
    // Panels 0/2 sit at z = ±W/2 and close along z; panels 1/3 sit at x = ±L/2 and close along x.
    const all = f.reduce((a, b) => a.clone().union(b));
    d.flaps = {
      gapZ: +(f[0].min.z - f[2].max.z).toFixed(4), // front/back flap tips: >0 gap, <0 overlap
      gapX: +(f[1].min.x - f[3].max.x).toFixed(4), // side flap tips
      overhang: +Math.max(all.max.x - L / 2, -L / 2 - all.min.x, all.max.z - W / 2, -W / 2 - all.min.z).toFixed(4),
      top: +all.max.y.toFixed(4),
    };
  }
  const rects = Object.entries(labels || {})
    .filter(([, el]) => el && +el.style.opacity > 0.5)
    .map(([k, el]) => [k, el.getBoundingClientRect()]);
  const hits = [];
  rects.forEach(([a, ra], i) => rects.slice(i + 1).forEach(([b, rb]) => {
    if (ra.left < rb.right && rb.left < ra.right && ra.top < rb.bottom && rb.top < ra.bottom) hits.push(`${a}x${b}`);
  }));
  d.labelHits = hits;
  d.labels = rects.map(([k, r]) => `${k}:${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}`);
}

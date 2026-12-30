import * as THREE from "three";

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = THREE.MathUtils.lerp;

// Shift and zoom the camera so the scene's focus point sits in the middle of the board frame
// that the page draws behind the canvas, at a size that is a share (k) of that frame.
// `board` is { x, y, w, h } in canvas pixels; `dist` is the usual camera distance to the focus.
export function fitCameraToBoard(camera, size, board, k = 0.24, dist = 9) {
  if (!board || !board.w || !size.width) return;
  const cx = board.x + board.w / 2;
  const cy = board.y + board.h / 2;
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const pxPerUnit = size.height / (2 * dist * Math.tan(fov / 2));
  camera.zoom = (k * Math.min(board.w, board.h)) / pxPerUnit;
  camera.setViewOffset(size.width, size.height, size.width / 2 - cx, size.height / 2 - cy, size.width, size.height);
  camera.updateProjectionMatrix();
}

// Frame a model by its own extents instead of a fixed look-at point. The model spins about y, so it
// is treated as an upright cylinder (radius `rxz`, height `h`, centred on `center`): its outline does
// not change as the model turns, so the framing does not pump. The camera orbits `center` at `dist`
// and elevation `el`. Points on the cylinder's top and bottom rims are projected through the real
// (perspective) camera, then the zoom makes that outline fill `fill` of the board frame and the view
// offset moves the outline's middle onto the frame's middle. Measuring the projected outline, not the
// centre point, matters: the near bottom edge looks bigger than the far top edge, so centring the
// 3D centre leaves the model sitting low.
const RIM = 24;
const _p = new THREE.Vector3();
export function fitCameraToContent(camera, size, board, center, rxz, h, { el, dist, fill = 0.8 }) {
  camera.position.set(center.x, center.y + Math.sin(el) * dist, center.z + Math.cos(el) * dist);
  camera.lookAt(center);
  if (!board || !board.w || !size.width) return;
  camera.zoom = 1;
  camera.clearViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < RIM; i++) {
    const a = (i / RIM) * Math.PI * 2;
    for (const dy of [-h / 2, h / 2]) {
      _p.set(center.x + Math.cos(a) * rxz, center.y + dy, center.z + Math.sin(a) * rxz).project(camera);
      x0 = Math.min(x0, _p.x); x1 = Math.max(x1, _p.x); y0 = Math.min(y0, _p.y); y1 = Math.max(y1, _p.y);
    }
  }
  const W = size.width, H = size.height;
  const zoom = Math.min((fill * board.w) / (((x1 - x0) / 2) * W), (fill * board.h) / (((y1 - y0) / 2) * H));
  // Where the outline's middle lands after zooming, in pixels, and how far to shift it to the frame's middle.
  const sx = (((x0 + x1) / 2) * zoom * 0.5 + 0.5) * W;
  const sy = (-((y0 + y1) / 2) * zoom * 0.5 + 0.5) * H;
  camera.zoom = zoom;
  camera.setViewOffset(W, H, sx - (board.x + board.w / 2), sy - (board.y + board.h / 2), W, H);
  camera.updateProjectionMatrix();
}

// Extents of the visible meshes under `root`, in root's own space (so they do not change as root
// spins): `box` gets the bounding box, and the return value is the largest distance from the box's
// vertical axis to any mesh corner. That radius is what a turning model sweeps; the box's own
// corner distance overstates it when parts stick out on different sides (open flaps do).
const _inv = new THREE.Matrix4();
const _m = new THREE.Matrix4();
const _c = new THREE.Vector3();
const _corners = [];
export function localBounds(root, box) {
  box.makeEmpty();
  _corners.length = 0;
  root.updateMatrixWorld(true);
  _inv.copy(root.matrixWorld).invert();
  root.traverseVisible((o) => {
    if (!o.isMesh || !o.geometry || o === root || o.userData.noFit) return;
    if (o.material && o.material.transparent && o.material.opacity < 0.05) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const g = o.geometry.boundingBox;
    _m.multiplyMatrices(_inv, o.matrixWorld);
    for (let i = 0; i < 8; i++) {
      _c.set(i & 1 ? g.max.x : g.min.x, i & 2 ? g.max.y : g.min.y, i & 4 ? g.max.z : g.min.z).applyMatrix4(_m);
      box.expandByPoint(_c);
      _corners.push(_c.x, _c.z);
    }
  });
  const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
  let r = 0;
  for (let i = 0; i < _corners.length; i += 2) r = Math.max(r, Math.hypot(_corners[i] - cx, _corners[i + 1] - cz));
  return r;
}

// Move a DOM label so it sits over a point in the 3D scene.
const v = new THREE.Vector3();
export function placeLabel(el, point, camera, size, opacity = 1) {
  if (!el) return;
  v.copy(point).project(camera);
  const x = (v.x * 0.5 + 0.5) * size.width;
  const y = (-v.y * 0.5 + 0.5) * size.height;
  // Labels sit to the right of their point; near the right edge they flip to the left.
  const left = x + 20 + el.offsetWidth > size.width - 6;
  if ((el.dataset.side === "left") !== left) el.dataset.side = left ? "left" : "right";
  el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  el.style.opacity = opacity.toFixed(3);
}

// Exponential ease toward a target that does not depend on frame rate.
export const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * Math.min(dt, 0.05)));

// Place several labels at once so they never sit on top of each other.
// items: [{ el, point (world), on }]. Each label goes to the right of its point (left near the right
// edge), overlapping labels are pushed apart vertically, and all stay inside the canvas.
// The CSS draws the label beside the point (translate 12px or -100% - 12px, and -50% vertically),
// so only the point's screen position is written here.
const _lp = new THREE.Vector3();
export function layoutLabels(items, camera, size, pad = 6) {
  const boxes = [];
  items.forEach((it) => {
    const el = it.el;
    if (!el) return;
    if (!it.on) { el.style.opacity = "0"; return; }
    _lp.copy(it.point).project(camera);
    const x = (_lp.x * 0.5 + 0.5) * size.width;
    const y = (-_lp.y * 0.5 + 0.5) * size.height;
    const w = el.offsetWidth, h = el.offsetHeight;
    const left = x + 12 + w > size.width - pad;
    boxes.push({ el, x, y, w, h, left, x0: left ? x - 12 - w : x + 12 });
  });
  // Push apart: a few passes are enough for five labels.
  for (let pass = 0; pass < 6; pass++) {
    let moved = false;
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        const xOver = Math.min(a.x0 + a.w, b.x0 + b.w) - Math.max(a.x0, b.x0);
        const yOver = (a.h + b.h) / 2 + 3 - Math.abs(a.y - b.y);
        if (xOver > 0 && yOver > 0) {
          const s = a.y <= b.y ? -1 : 1;
          a.y += (s * yOver) / 2;
          b.y -= (s * yOver) / 2;
          moved = true;
        }
      }
    }
    boxes.forEach((b) => { b.y = Math.min(size.height - b.h / 2 - pad, Math.max(b.h / 2 + pad, b.y)); });
    if (!moved) break;
  }
  boxes.forEach((b) => {
    const side = b.left ? "left" : "right";
    if (b.el.dataset.side !== side) b.el.dataset.side = side;
    // Keep the label itself inside the canvas horizontally too.
    const x = b.left ? Math.max(b.x, b.w + 12 + pad) : Math.min(b.x, size.width - b.w - 12 - pad);
    b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
    b.el.style.opacity = "1";
  });
}

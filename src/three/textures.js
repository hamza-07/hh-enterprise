import * as THREE from "three";
import { asset } from "../lib/site";

const INK = "rgba(35,26,18,0.9)";
const FONT = '"Archivo", "Arial Black", Arial, sans-serif';

function canvasTexture(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { canvas, ctx: canvas.getContext("2d"), tex };
}

// Corrugated board look: warm kraft with fine vertical flute lines.
export function makeKraftTexture() {
  const { ctx, tex } = canvasTexture(256, 256);
  ctx.fillStyle = "#d4aa73";
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 8) {
    ctx.fillStyle = "rgba(70,40,10,0.07)";
    ctx.fillRect(x, 0, 3, 256);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fillRect(x + 4, 0, 2, 256);
  }
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(80,50,15,${Math.random() * 0.05})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

export function makeShadowTexture() {
  const { ctx, tex } = canvasTexture(256, 256);
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  g.addColorStop(0, "rgba(0,0,0,0.55)");
  g.addColorStop(0.6, "rgba(0,0,0,0.18)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return tex;
}

// A placeholder print area for the carton builder: where the buyer's logo would go.
export function makePrintAreaTexture() {
  const W = 1024, H = 640;
  const { ctx, tex } = canvasTexture(W, H);
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(29,46,140,0.85)";
    ctx.lineWidth = 8;
    ctx.setLineDash([30, 20]);
    ctx.beginPath();
    ctx.roundRect(40, 40, W - 80, H - 80, 28);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(29,46,140,0.9)";
    ctx.textAlign = "center";
    ctx.font = `800 110px ${FONT}`;
    ctx.fillText("Your logo", W / 2, H / 2 + 10);
    ctx.font = `600 46px ${FONT}`;
    ctx.globalAlpha = 0.8;
    ctx.fillText("print area", W / 2, H / 2 + 90);
    ctx.globalAlpha = 1;
    tex.needsUpdate = true;
  };
  draw();
  if (document.fonts?.ready) document.fonts.ready.then(draw);
  return tex;
}

const MARKS = {
  up: "M8 19V6M4 10l4-4 4 4M17 19V6M13 10l4-4 4 4",
  glass: "M7 3h10l-1 8a4 4 0 0 1-8 0L7 3zM12 15v6M8 21h8",
  dry: "M3 12a9 9 0 0 1 18 0H3zM12 12v7a2 2 0 0 0 4 0",
};

function drawMarks(ctx, names, cx, y, size = 86, gap = 60) {
  const total = names.length * size + (names.length - 1) * gap;
  let x = cx - total / 2;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  names.forEach((n) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 24, size / 24);
    ctx.lineWidth = 1.7;
    ctx.stroke(new Path2D(MARKS[n]));
    ctx.restore();
    x += size + gap;
  });
}

// Print on a carton side. kind: "front" | "right" | "left" | "back"
export function makePrintTexture(kind) {
  const W = 1024, H = 640;
  const { ctx, tex } = canvasTexture(W, H);
  const logo = new Image();
  let logoReady = false;

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    if (kind === "front") {
      if (logoReady) {
        const lh = 260, lw = lh * (logo.width / logo.height);
        ctx.globalAlpha = 0.92;
        ctx.drawImage(logo, W / 2 - lw / 2, 50, lw, lh);
        ctx.globalAlpha = 1;
      }
      ctx.font = `800 54px ${FONT}`;
      ctx.fillText("HH Enterprise", W / 2, 400);
      ctx.font = `600 30px ${FONT}`;
      ctx.globalAlpha = 0.8;
      ctx.fillText("Mfg. of corrugated cartons", W / 2, 450);
      ctx.globalAlpha = 1;
      drawMarks(ctx, ["up", "glass", "dry"], W / 2, 500);
    } else if (kind === "right") {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-0.07);
      ctx.lineWidth = 10;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.roundRect(-330, -90, 660, 180, 20);
      ctx.stroke();
      ctx.font = `800 84px ${FONT}`;
      ctx.fillText("Made in Pakistan", 0, 28);
      ctx.restore();
    } else if (kind === "left") {
      drawMarks(ctx, ["up", "dry"], W / 2, 220, 110, 90);
      ctx.font = `700 60px ${FONT}`;
      ctx.fillText("Handle with care", W / 2, 450);
    } else {
      if (logoReady) {
        const lh = 200, lw = lh * (logo.width / logo.height);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(logo, W / 2 - lw / 2, 150, lw, lh);
        ctx.globalAlpha = 1;
      }
      ctx.font = `700 44px ${FONT}`;
      ctx.fillText("Karachi, Pakistan", W / 2, 440);
    }
    tex.needsUpdate = true;
  };

  logo.onload = () => { logoReady = true; draw(); };
  logo.src = asset("img/hhe-mark.png");
  draw();
  if (document.fonts?.ready) document.fonts.ready.then(draw);
  return tex;
}

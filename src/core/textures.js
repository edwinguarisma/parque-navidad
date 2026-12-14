/* =========================================================================
   Texturas procedurales — todo el arte se genera en canvas.
   Evita descargas externas y permite ajustar la paleta a las fotos.
   ========================================================================= */
import * as THREE from "../../vendor/three.module.js";
import { createCanvas, makeRng, noiseFill, roundRect, drawStar, clamp, lerp } from "./utils.js";

const R = makeRng(20261213);

function canvasTexture(canvas, { repeat = [1, 1], srgb = true, aniso = 8, filter = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  if (!filter) {
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
  }
  tex.needsUpdate = true;
  return tex;
}

/* ------------------------------------------------------------------ */
/*  Superficies                                                        */
/* ------------------------------------------------------------------ */

function grassCanvas() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  noiseFill(ctx, 512, 512, "#57713c", [
    { count: 1500, min: 1, max: 8, colors: ["#4c6534", "#5f7a41", "#647f45", "#425a2e"], alpha: 0.5 },
    { count: 350, min: 4, max: 18, colors: ["#6d8a4b", "#3f552c"], alpha: 0.28 },
  ], R);
  // briznas
  for (let i = 0; i < 2600; i++) {
    const x = R.next() * 512, y = R.next() * 512;
    const l = 2 + R.next() * 6;
    ctx.strokeStyle = R.pick(["#78924f", "#5c763c", "#8aa25c", "#49602f"]);
    ctx.globalAlpha = 0.25 + R.next() * 0.4;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (R.next() - 0.5) * 3, y - l);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return c;
}

function dirtCanvas() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  noiseFill(ctx, 512, 512, "#8b6448", [
    { count: 2200, min: 1, max: 5, colors: ["#7a553d", "#9a7153", "#6d4a35", "#a67d5b"], alpha: 0.55 },
    { count: 500, min: 2, max: 9, colors: ["#b08a66", "#5d3e2c"], alpha: 0.3 },
  ], R);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = R.pick(["#c2a07f", "#5a3c2a", "#8f6a4d"]);
    ctx.globalAlpha = 0.35 + R.next() * 0.4;
    ctx.beginPath();
    ctx.arc(R.next() * 512, R.next() * 512, 0.6 + R.next() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return c;
}

function concreteCanvas() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  noiseFill(ctx, 512, 512, "#b9b4a8", [
    { count: 2600, min: 0.5, max: 3, colors: ["#a8a296", "#c7c2b6", "#948e82", "#d0cbc0"], alpha: 0.5 },
  ], R);
  // juntas
  ctx.strokeStyle = "rgba(90,84,74,.28)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 256); ctx.lineTo(512, 256);
  ctx.moveTo(256, 0); ctx.lineTo(256, 512);
  ctx.stroke();
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = `rgba(80,74,64,${0.04 + R.next() * 0.09})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    const x = R.next() * 512, y = R.next() * 512;
    ctx.moveTo(x, y);
    ctx.lineTo(x + (R.next() - 0.5) * 40, y + (R.next() - 0.5) * 40);
    ctx.stroke();
  }
  return c;
}

function brickCanvas() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#8a7466";
  ctx.fillRect(0, 0, 512, 512);
  const bw = 64, bh = 32;
  for (let row = 0; row < 512 / bh; row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let x = -bw; x < 512 + bw; x += bw) {
      const px = x + off + 2;
      const py = row * bh + 2;
      const v = 0.82 + R.next() * 0.32;
      const rr = Math.round(146 * v), gg = Math.round(92 * v), bb = Math.round(70 * v);
      ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
      ctx.fillRect(px, py, bw - 4, bh - 4);
      ctx.fillStyle = `rgba(255,255,255,${0.03 + R.next() * 0.05})`;
      ctx.fillRect(px, py, bw - 4, 3);
    }
  }
  noiseFill(ctx, 512, 512, "rgba(0,0,0,0)", [
    { count: 700, min: 0.5, max: 2, colors: ["#5c4034", "#b38b73"], alpha: 0.22 },
  ], R);
  return c;
}

function asphaltCanvas() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  noiseFill(ctx, 512, 512, "#3a3c40", [
    { count: 4200, min: 0.4, max: 1.8, colors: ["#2d2f33", "#4b4e54", "#55585d", "#26282b"], alpha: 0.55 },
  ], R);
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = R.pick(["#6a6d72", "#202225", "#7d8085"]);
    ctx.globalAlpha = 0.18 + R.next() * 0.3;
    ctx.beginPath();
    ctx.arc(R.next() * 512, R.next() * 512, 0.6 + R.next() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return c;
}

function terracottaTilesCanvas() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#9c472c";
  ctx.fillRect(0, 0, 512, 512);
  const cols = 10, rows = 14;
  const tw = 512 / cols, th = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (tw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * tw + off;
      const y = r * th;
      const v = 0.88 + R.next() * 0.24;
      ctx.fillStyle = shade("#a84d31", v);
      ctx.fillRect(x + 1.5, y + 1.5, tw - 3, th - 2.5);
      ctx.fillStyle = "rgba(35,12,6,.36)";
      ctx.fillRect(x, y + th - 3, tw, 3);
      ctx.fillStyle = "rgba(255,210,180,.10)";
      ctx.fillRect(x + 2, y + 2, tw - 4, 3);
    }
  }
  return c;
}

function concreteBrickGridCanvas() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  noiseFill(ctx, 512, 512, "#aba496", [
    { count: 2400, min: 0.6, max: 3.2, colors: ["#9d9688", "#bab3a5", "#8f887b", "#c5beb0"], alpha: 0.48 },
  ], R);
  // doble hilera de ladrillo terracota en los bordes del paño (como en las fotos reales)
  const band = 34;
  ctx.fillStyle = "#7a5c49";
  ctx.fillRect(0, 0, 512, band);
  ctx.fillRect(0, 0, band, 512);
  for (let i = 0; i < 512; i += 32) {
    for (let row = 0; row < 2; row++) {
      const v = 0.86 + R.next() * 0.28;
      ctx.fillStyle = shade("#a65a3e", v);
      ctx.fillRect(i + 2, row * 16 + 2, 28, 13);
      ctx.fillStyle = shade("#a65a3e", 0.86 + R.next() * 0.28);
      ctx.fillRect(row * 16 + 2, i + 2, 13, 28);
    }
  }
  return c;
}

function gingerbreadMuralCanvas() {
  const c = createCanvas(512, 384);
  const ctx = c.getContext("2d");
  noiseFill(ctx, 512, 384, "#4b281c", [
    { count: 900, min: 1, max: 4, colors: ["#5c3223", "#3d1f15", "#693a29"], alpha: 0.55 },
  ], R);
  for (let y = 0; y < 384; y += 36) {
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.fillRect(0, y, 512, 2);
  }
  // borde de glaseado blanco
  ctx.strokeStyle = "#f7efe2";
  ctx.lineWidth = 7;
  ctx.strokeRect(14, 14, 484, 356);
  // 3 muñecos de jengibre (papá, niño, mamá) como en el lateral real del kiosco
  const drawCookie = (cx, cy, s, skirt = false) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = "#c57b3d";
    ctx.strokeStyle = "#fff5e4";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -56, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); roundRect(ctx, -46, -28, 92, 22, 11); ctx.fill(); ctx.stroke();
    if (skirt) {
      ctx.fillStyle = "#c0392b";
      ctx.beginPath(); ctx.moveTo(-22, -24); ctx.lineTo(22, -24); ctx.lineTo(34, 28); ctx.lineTo(-34, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); roundRect(ctx, -22, -26, 44, 54, 14); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = "#c57b3d";
    ctx.beginPath(); roundRect(ctx, -24, 22, 18, 42, 9); ctx.fill(); ctx.stroke();
    ctx.beginPath(); roundRect(ctx, 6, 22, 18, 42, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1d1410";
    ctx.beginPath(); ctx.arc(-9, -60, 3.5, 0, Math.PI * 2); ctx.arc(9, -60, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -50, 10, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = "#2f8f5b";
    ctx.beginPath(); ctx.arc(0, -8, 4.5, 0, Math.PI * 2); ctx.arc(0, 8, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  drawCookie(135, 225, 1.05, false);
  drawCookie(258, 248, 0.78, false);
  drawCookie(380, 225, 1.02, true);
  return c;
}

function woodCanvas(base = "#8a4a30", dark = "#5e2f1e", light = "#a9603f", vertical = true) {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const planks = 8;
  const n = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const v = 0.84 + R.next() * 0.3;
    ctx.fillStyle = shade(base, v);
    if (vertical) ctx.fillRect(i * n + 1, 0, n - 2, 512);
    else ctx.fillRect(0, i * n + 1, 512, n - 2);
    ctx.fillStyle = "rgba(0,0,0,.24)";
    if (vertical) ctx.fillRect(i * n, 0, 2, 512);
    else ctx.fillRect(0, i * n, 512, 2);
  }
  for (let i = 0; i < 220; i++) {
    ctx.strokeStyle = R.pick([dark, light, base]);
    ctx.globalAlpha = 0.06 + R.next() * 0.2;
    ctx.lineWidth = 0.6 + R.next() * 1.8;
    ctx.beginPath();
    const x = R.next() * 512, y = R.next() * 512;
    ctx.moveTo(x, y);
    if (vertical) ctx.bezierCurveTo(x + 4, y + 40, x - 4, y + 90, x + 2, y + 150);
    else ctx.bezierCurveTo(x + 40, y + 4, x + 90, y - 4, x + 150, y + 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return c;
}

function roofMetalCanvas() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#6d2f24";
  ctx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 22) {
    const g = ctx.createLinearGradient(x, 0, x + 22, 0);
    g.addColorStop(0, "rgba(0,0,0,.35)");
    g.addColorStop(0.35, "rgba(255,255,255,.1)");
    g.addColorStop(0.7, "rgba(0,0,0,.1)");
    g.addColorStop(1, "rgba(0,0,0,.4)");
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 22, 512);
  }
  noiseFill(ctx, 512, 512, "rgba(0,0,0,0)", [
    { count: 700, min: 1, max: 6, colors: ["#8d4534", "#4c1f18", "#a95a42"], alpha: 0.18 },
  ], R);
  return c;
}

function hedgeCanvas() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  noiseFill(ctx, 512, 512, "#28482b", [
    { count: 1800, min: 2, max: 9, colors: ["#1d3a22", "#365d36", "#477543", "#162d1a"], alpha: 0.7 },
  ], R);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = R.pick(["#5d8c52", "#3f6b3e", "#2a4d2b", "#7aa267"]);
    ctx.globalAlpha = 0.3 + R.next() * 0.45;
    const x = R.next() * 512, y = R.next() * 512;
    ctx.beginPath();
    ctx.ellipse(x, y, 1.5 + R.next() * 4, 1 + R.next() * 2, R.next() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return c;
}

function gingerbreadCanvas() {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  noiseFill(ctx, 512, 512, "#5c3223", [
    { count: 1200, min: 1, max: 4, colors: ["#6b3b29", "#4a271b", "#7c4832"], alpha: 0.55 },
  ], R);
  // azúcar glass
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = "rgba(255,248,235,.65)";
    ctx.beginPath();
    ctx.arc(R.next() * 512, R.next() * 512, 0.5 + R.next() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // tiras de caramelo
  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 80;
    ctx.strokeStyle = "#f4e6cf";
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 24) ctx.lineTo(x + Math.sin(y * 0.05 + i) * 8, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return c;
}

function candyCanvas() {
  const c = createCanvas(128, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f3e7d4";
  ctx.fillRect(0, 0, 128, 512);
  ctx.fillStyle = "#b3292f";
  for (let y = -512; y < 1024; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y + 56);
    ctx.lineTo(128, y + 88);
    ctx.lineTo(0, y + 32);
    ctx.closePath();
    ctx.fill();
  }
  return c;
}

function metalCanvas() {
  const c = createCanvas(256, 256);
  const ctx = c.getContext("2d");
  noiseFill(ctx, 256, 256, "#6b7076", [
    { count: 1600, min: 0.3, max: 1.4, colors: ["#565b61", "#7d8288", "#454a4f"], alpha: 0.5 },
  ], R);
  for (let y = 0; y < 256; y += 3) {
    ctx.strokeStyle = `rgba(255,255,255,${0.02 + R.next() * 0.05})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  return c;
}

function fabricCanvas(color = "#1c5c46") {
  const c = createCanvas(256, 256);
  const ctx = c.getContext("2d");
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) {
    ctx.strokeStyle = `rgba(255,255,255,${0.02 + R.next() * 0.035})`;
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  noiseFill(ctx, 256, 256, "rgba(0,0,0,0)", [
    { count: 500, min: 1, max: 7, colors: ["#164a38", "#26705a", "#123d2f"], alpha: 0.18 },
  ], R);
  return c;
}

function glowCanvas(size = 128, warm = false) {
  const c = createCanvas(size, size);
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  if (warm) {
    g.addColorStop(0, "rgba(255,246,214,1)");
    g.addColorStop(0.18, "rgba(255,222,150,.9)");
    g.addColorStop(0.45, "rgba(255,176,86,.35)");
    g.addColorStop(1, "rgba(255,150,60,0)");
  } else {
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(220,240,255,.85)");
    g.addColorStop(0.5, "rgba(160,210,255,.28)");
    g.addColorStop(1, "rgba(120,180,255,0)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function cloudCanvas() {
  const c = createCanvas(256, 128);
  const ctx = c.getContext("2d");
  for (let i = 0; i < 26; i++) {
    const x = 30 + R.next() * 196;
    const y = 50 + R.next() * 40;
    const r = 14 + R.next() * 34;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(196,208,226,.22)");
    g.addColorStop(1, "rgba(196,208,226,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);
  }
  return c;
}

function fenceCanvas() {
  const c = createCanvas(256, 256);
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(176,190,178,.85)";
  ctx.lineWidth = 3;
  const s = 32;
  for (let x = -256; x < 512; x += s) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 256, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 256, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  return c;
}

function asphaltCurbCanvas() {
  const c = createCanvas(256, 128);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#c9b23e";
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = "#2a2c2f";
  for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 32, 128);
  noiseFill(ctx, 256, 128, "rgba(0,0,0,0)", [
    { count: 240, min: 0.5, max: 2, colors: ["#000000", "#ffffff"], alpha: 0.12 },
  ], R);
  return c;
}

/* ------------------------------------------------------------------ */
/*  Señalética y carteles                                              */
/* ------------------------------------------------------------------ */

function baseSign(w, h, bg, border) {
  const c = createCanvas(w, h);
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(6, w * 0.012);
    ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
  }
  return { c, ctx };
}

function textBlock(ctx, text, x, y, maxWidth, lineHeight, font, color, align = "left") {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  const words = text.split(" ");
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
  return y + lineHeight;
}

function signBienvenidos() {
  const { c, ctx } = baseSign(1024, 640, "#f3efe4", "#1b3f7a");
  ctx.fillStyle = "#1b3f7a";
  ctx.fillRect(0, 0, 1024, 118);
  ctx.fillStyle = "#e2e9f4";
  ctx.font = "700 54px 'Segoe UI', Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CVG VENALUM", 512, 62);
  ctx.fillStyle = "#1b3f7a";
  ctx.font = "800 92px 'Segoe UI', Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("BIENVENIDOS", 512, 150);
  ctx.fillStyle = "#c0392b";
  ctx.fillText("AL PARQUE", 512, 252);
  ctx.fillStyle = "#1b3f7a";
  ctx.fillText("LA NAVIDAD", 512, 354);
  // franja
  ctx.fillStyle = "#e07b22";
  ctx.fillRect(0, 492, 1024, 16);
  ctx.fillStyle = "#2f6fb4";
  ctx.fillRect(0, 508, 1024, 16);
  ctx.fillStyle = "#7a8a99";
  ctx.font = "600 30px 'Segoe UI', Arial";
  ctx.textAlign = "center";
  ctx.fillText("Puerto Ordaz · Ciudad Guayana", 512, 540);
  // estrellas decorativas
  ctx.fillStyle = "#e8c063";
  for (let i = 0; i < 7; i++) {
    drawStar(ctx, 120 + i * 132, 588, 12, 5, 5);
    ctx.fill();
  }
  return c;
}

function signReglamentos() {
  const { c, ctx } = baseSign(1024, 640, "#f5f3ee", "#8576b6");
  const g = ctx.createLinearGradient(0, 0, 1024, 0);
  g.addColorStop(0, "#8d7ec0");
  g.addColorStop(1, "#7b6cb2");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 114);
  ctx.fillStyle = "#e07b22";
  ctx.fillRect(0, 114, 1024, 7);
  ctx.fillStyle = "#fff";
  ctx.font = "900 62px 'Segoe UI', Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("REGLAMENTOS", 460, 58);
  ctx.font = "800 34px Georgia, serif";
  ctx.fillText("CVG  |  VA", 870, 58);
  const cols = [
    ["• Horario: lunes a jueves 7:00 a.m. a 9:30 p.m.", "• Cuida los jardines y áreas verdes.", "• Coloca la basura en su lugar, usa las cestas.", "• Da a conocer a tus hijos las normas.", "• No está permitida la venta informal."],
    ["• Estaciona tu vehículo adecuadamente.", "• Mantén limpios los baños públicos.", "• El tránsito peatonal es por caminerías.", "• Prohibido fumar o ingerir licor.", "• Prohibido el ingreso de mascotas."],
  ];
  ctx.textAlign = "left";
  cols.forEach((lines, ci) => {
    let y = 152;
    lines.forEach((line) => {
      y = textBlock(ctx, line, 56 + ci * 494, y, 452, 39, "600 25px 'Segoe UI', Arial", "#2a3340");
      y += 16;
    });
  });
  ctx.fillStyle = "#e07b22";
  ctx.fillRect(0, 566, 1024, 9);
  ctx.fillStyle = "#2b5494";
  ctx.beginPath();
  ctx.moveTo(0, 566); ctx.lineTo(430, 566); ctx.lineTo(462, 640); ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "800 24px 'Segoe UI', Arial";
  ctx.textAlign = "left";
  ctx.fillText("#PUROALUMINIOVENEZOLANO", 34, 600);
  return c;
}

function signTroll() {
  const { c, ctx } = baseSign(1024, 700, "#f5f4ef", "#1e3a6e");
  ctx.fillStyle = "#1f3c73";
  ctx.fillRect(0, 0, 1024, 98);
  ctx.fillStyle = "#e07b22";
  ctx.fillRect(0, 98, 1024, 9);
  ctx.fillStyle = "#fff";
  ctx.font = "800 38px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CVG   |   VA  venalum", 512, 50);
  ctx.fillStyle = "#1f3c73";
  ctx.font = "900 102px 'Segoe UI', Arial";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText("TROLL", 52, 122);
  const txt = "En el año 1985, en Venalum se comienza a construir el Complejo de Reducción de Aluminio V Línea con 180 celdas electrolíticas de tecnología noruega Hydro Aluminium, puesto en operación en 1989. Una de las empresas participantes, proveniente de Noruega, obsequió este troll nórdico con la ofrenda: «De los niños de Noruega para los niños de Venezuela».";
  textBlock(ctx, txt, 52, 262, 565, 37, "600 25px 'Segoe UI', Arial", "#1d2733");
  // Mascota con lentes grandes como en el cartel real
  ctx.fillStyle = "#6a4124";
  ctx.beginPath(); ctx.arc(800, 315, 92, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#f0c9a5";
  ctx.beginPath(); ctx.arc(800, 350, 84, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#1c2530";
  ctx.lineWidth = 10;
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(762, 348, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(840, 348, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#2b5c94";
  ctx.beginPath(); ctx.arc(768, 348, 14, 0, Math.PI * 2); ctx.arc(834, 348, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b5c94";
  ctx.fillRect(764, 434, 72, 92);
  ctx.fillStyle = "#e07b22";
  ctx.beginPath(); ctx.moveTo(490, 690); ctx.lineTo(1024, 620); ctx.lineTo(1024, 700); ctx.closePath(); ctx.fill();
  return c;
}

function signMolino() {
  const { c, ctx } = baseSign(512, 256, "#f4f0e6", "#c0392b");
  ctx.fillStyle = "#1e4f8f";
  ctx.fillRect(0, 0, 512, 42);
  ctx.fillStyle = "#c0392b";
  ctx.font = "800 54px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("MOLINO", 256, 112);
  ctx.fillText("DE VIENTO", 256, 166);
  ctx.fillStyle = "#1e4f8f";
  ctx.font = "600 26px 'Segoe UI', Arial";
  ctx.fillText("PARQUE LA NAVIDAD", 256, 216);
  return c;
}

function signEnceitalo() {
  const { c, ctx } = baseSign(512, 640, "#f6f2e7", "#2f6f4f");
  ctx.fillStyle = "#1e4f8f";
  ctx.fillRect(0, 0, 512, 110);
  ctx.fillStyle = "#fff";
  ctx.font = "700 34px 'Segoe UI', Arial";
  ctx.textAlign = "center";
  ctx.fillText("CVG VENALUM", 256, 68);
  ctx.fillStyle = "#1e4f8f";
  ctx.font = "900 66px 'Segoe UI', Arial";
  ctx.fillText("ENCÉSTALO", 256, 150);
  ctx.fillStyle = "#c0392b";
  ctx.fillText("AQUÍ", 256, 225);
  ctx.fillStyle = "#e07b22";
  ctx.fillRect(40, 320, 432, 10);
  ctx.fillStyle = "#d9a441";
  ctx.beginPath(); ctx.arc(256, 430, 70, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(256, 430, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2f6f4f";
  ctx.font = "900 60px 'Segoe UI', Arial";
  ctx.fillText("♻", 256, 452);
  return c;
}

function signDulces() {
  const { c, ctx } = baseSign(1024, 512, "#5c3223", "#f4e6cf");
  ctx.fillStyle = "#f4e6cf";
  ctx.font = "900 86px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("DULCES", 512, 190);
  ctx.fillStyle = "#f3c1c1";
  ctx.fillText("NAVIDEÑOS", 512, 292);
  ctx.fillStyle = "#f4e6cf";
  ctx.font = "600 34px 'Segoe UI', Arial";
  ctx.fillText("Hallacas · Pan de jamón · Ponche crema", 512, 382);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#c0392b" : "#f4e6cf";
    ctx.beginPath(); ctx.arc(150 + i * 145, 448, 14, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

function signFelizNavidad() {
  const { c, ctx } = baseSign(1400, 420, "rgba(0,0,0,0)", null);
  const text = "FELIZ NAVIDAD";
  let size = 150;
  ctx.textAlign = "center";
  let width = 0;
  do {
    ctx.font = `900 ${size}px Georgia, serif`;
    width = ctx.measureText(text).width;
    if (width <= 1160) break;
    size -= 4;
  } while (size > 80);
  const g = ctx.createLinearGradient(0, 60, 0, 300);
  g.addColorStop(0, "#fff3c9");
  g.addColorStop(0.5, "#f0c063");
  g.addColorStop(1, "#d99a35");
  ctx.fillStyle = g;
  ctx.shadowColor = "rgba(255,200,90,.9)";
  ctx.shadowBlur = 30;
  ctx.fillText(text, 620, 270);
  ctx.shadowBlur = 0;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? "#f0c063" : "#fff3c9";
    drawStar(ctx, 90 + i * 112, 372, 16, 7, 5);
    ctx.fill();
  }
  return c;
}

function signAnoNuevo() {
  const c = createCanvas(2048, 192);
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 2048, 192);
  ctx.fillStyle = "rgba(10,20,42,.92)";
  roundRect(ctx, 0, 0, 2048, 192, 90);
  ctx.fill();
  ctx.strokeStyle = "rgba(240,201,121,.7)";
  ctx.lineWidth = 6;
  roundRect(ctx, 8, 8, 2032, 176, 82);
  ctx.stroke();
  ctx.fillStyle = "#f7e8c3";
  ctx.font = "800 88px 'Segoe UI', Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("FELIZ AÑO NUEVO 2027", 1024, 100);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = i % 2 ? "#7fc7b2" : "#f0c063";
    drawStar(ctx, 80 + i * 110, 40, 10, 4, 5);
    ctx.fill();
  }
  return c;
}

function signArcoParque() {
  const c = createCanvas(2048, 256);
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 2048, 256);
  ctx.fillStyle = "#153a3c";
  ctx.fillRect(0, 0, 2048, 256);
  ctx.fillStyle = "#0f2c2d";
  ctx.fillRect(0, 228, 2048, 28);
  ctx.fillStyle = "#f2d18a";
  ctx.font = "800 108px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PARQUE LA NAVIDAD", 1024, 118);
  ctx.fillStyle = "#e2b866";
  ctx.font = "600 42px 'Segoe UI', Arial";
  ctx.fillText("PUERTO ORDAZ · CIUDAD GUAYANA", 1024, 196);
  return c;
}

function windowsCanvas(warm = true) {
  const c = createCanvas(256, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#1a1f28";
  ctx.fillRect(0, 0, 256, 512);
  const cols = 4, rows = 10;
  const cw = 256 / cols, ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const lit = R.next() < 0.3;
      const x = col * cw + 12;
      const y = r * ch + 12;
      ctx.fillStyle = lit
        ? R.pick(warm ? ["#ffd28a", "#ffc46b", "#ffe1a8", "#f7b45e"] : ["#bfe2ff", "#d6ecff", "#9fd0f0"])
        : R.pick(["#252c36", "#2d353f", "#1d242d"]);
      ctx.fillRect(x, y, cw - 24, ch - 24);
      if (lit) {
        ctx.fillStyle = "rgba(255,244,214,.22)";
        ctx.fillRect(x, y, cw - 24, 6);
      }
      ctx.strokeStyle = "rgba(8,12,18,.7)";
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, cw - 24, ch - 24);
    }
  }
  return c;
}

function markerCanvas() {
  const c = createCanvas(256, 256);
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 256, 256);
  const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 118);
  g.addColorStop(0, "rgba(255,240,200,.28)");
  g.addColorStop(0.65, "rgba(240,190,100,.12)");
  g.addColorStop(1, "rgba(240,190,100,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffe9b0";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(128, 128, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,233,176,.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(128, 128, 102, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#fff6d8";
  drawStar(ctx, 128, 128, 42, 17, 5);
  ctx.fill();
  return c;
}

function signCircular(text, sub) {
  const c = createCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 512, 512);
  ctx.fillStyle = "#f4efe2";
  ctx.beginPath(); ctx.arc(256, 256, 246, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c0392b";
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.arc(256, 256, 230, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#1e4f8f";
  ctx.font = "900 96px 'Segoe UI', Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 228);
  ctx.fillStyle = "#2b3746";
  ctx.font = "600 34px 'Segoe UI', Arial";
  ctx.fillText(sub, 256, 306);
  return c;
}

/* ------------------------------------------------------------------ */
/*  API                                                                */
/* ------------------------------------------------------------------ */

export function createTextures(renderer) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = {};
  const add = (key, canvas, opts = {}) => (tex[key] = canvasTexture(canvas, { aniso, ...opts }));

  add("grass", grassCanvas(), { repeat: [34, 34] });
  add("dirt", dirtCanvas(), { repeat: [10, 10] });
  add("dirtPatch", dirtCanvas(), { repeat: [2, 2] });
  add("concrete", concreteCanvas(), { repeat: [4, 4] });
  add("concreteBrick", concreteBrickGridCanvas(), { repeat: [3, 3] });
  add("pavement", concreteCanvas(), { repeat: [1, 1] });
  add("brick", brickCanvas(), { repeat: [3, 3] });
  add("asphalt", asphaltCanvas(), { repeat: [16, 16] });
  add("wood", woodCanvas(), { repeat: [2, 2] });
  add("woodH", woodCanvas("#7c4a32", "#542f1f", "#9a6041", false), { repeat: [2, 2] });
  add("terracottaTiles", terracottaTilesCanvas(), { repeat: [3, 4] });
  add("roofMetal", roofMetalCanvas(), { repeat: [3, 2] });
  add("hedge", hedgeCanvas(), { repeat: [3, 1] });
  add("gingerbread", gingerbreadCanvas(), { repeat: [2, 1] });
  add("gingerbreadMural", gingerbreadMuralCanvas(), { repeat: [1, 1] });
  add("candy", candyCanvas(), { repeat: [1, 3] });
  add("metal", metalCanvas(), { repeat: [2, 2] });
  add("fabricGreen", fabricCanvas("#1c5c46"), { repeat: [2, 2] });
  add("fabricRed", fabricCanvas("#8e2b2f"), { repeat: [2, 2] });
  add("curb", asphaltCurbCanvas(), { repeat: [14, 1] });

  add("glow", glowCanvas(128), { srgb: true });
  add("glowWarm", glowCanvas(128, true), { srgb: true });
  add("cloud", cloudCanvas(), { srgb: true });
  add("fenceAlpha", fenceCanvas(), { srgb: false });

  add("signBienvenidos", signBienvenidos());
  add("signReglamentos", signReglamentos());
  add("signTroll", signTroll());
  add("signMolino", signMolino());
  add("signEnceitalo", signEnceitalo());
  add("signDulces", signDulces());
  add("signFelizNavidad", signFelizNavidad());
  add("signAnoNuevo", signAnoNuevo());
  add("signArcoParque", signArcoParque());
  add("signCircular", signCircular("PN", "PARQUE LA NAVIDAD"));
  add("marker", markerCanvas(), { srgb: true });
  add("windowsWarm", windowsCanvas(true), { repeat: [2, 4] });
  add("windowsCool", windowsCanvas(false), { repeat: [2, 4] });

  for (const key of Object.keys(tex)) {
    if (key.startsWith("sign")) {
      tex[key].wrapS = tex[key].wrapT = THREE.ClampToEdgeWrapping;
      tex[key].repeat.set(1, 1);
    }
    if (key === "cloud" || key === "glow" || key === "glowWarm" || key === "marker") {
      tex[key].wrapS = tex[key].wrapT = THREE.ClampToEdgeWrapping;
    }
  }

  return tex;
}

function shade(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = clamp(Math.round(r * factor), 0, 255);
  g = clamp(Math.round(g * factor), 0, 255);
  b = clamp(Math.round(b * factor), 0, 255);
  return `rgb(${r},${g},${b})`;
}

/* =========================================================================
   Construcción fiel del Parque La Navidad (12 estaciones reales, mobiliario,
   cerquitas LED en ondas, monumentos y personaje explorador articulado).
   ========================================================================= */
import * as THREE from "../../vendor/three.module.js";
import { createCanvas, makeRng, drawStar, lerp } from "../core/utils.js";
import { makeCurve } from "./environment.js";
import { ZONES } from "../data/zones.js";

const rng = makeRng(4242);
const PI = Math.PI;
const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ */
/*  Helpers geométricos                                                */
/* ------------------------------------------------------------------ */

function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(rt, rb, h, seg, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function sphere(r, mat, x = 0, y = 0, z = 0, ws = 12, hs = 8) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

function plane(w, h, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  return m;
}

let matsRef = null;
let texRef = null;
const allGlows = [];

function glow(parent, x, y, z, scale, color = 0xffd9a0, opacity = 0.8, cool = false) {
  const mat = cool ? matsRef.glowCool(opacity) : matsRef.glow(color, opacity);
  const s = new THREE.Sprite(mat);
  s.position.set(x, y, z);
  s.scale.set(scale, scale, 1);
  s.userData.baseOpacity = opacity;
  parent.add(s);
  allGlows.push(s);
  return s;
}

const labelCache = new Map();
function labelTexture(text, {
  w = 512, h = 160, bg = "#f4efe2", fg = "#1e4f8f",
  font = "800 64px 'Segoe UI', Arial", border = null,
  sub = null, subColor = "#c0392b", radius = 20,
} = {}) {
  const key = `${text}|${w}|${h}|${bg}|${fg}|${font}|${border}|${sub}`;
  if (labelCache.has(key)) return labelCache.get(key);
  const c = createCanvas(w, h);
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  if (bg !== "transparent") {
    ctx.fillStyle = bg;
    ctx.beginPath();
    const r = radius;
    ctx.moveTo(r, 0); ctx.arcTo(w, 0, w, h, r); ctx.arcTo(w, h, 0, h, r);
    ctx.arcTo(0, h, 0, 0, r); ctx.arcTo(0, 0, w, 0, r);
    ctx.closePath();
    ctx.fill();
  }
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
  }
  ctx.fillStyle = fg;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, sub ? h * 0.4 : h / 2);
  if (sub) {
    ctx.fillStyle = subColor;
    ctx.font = "700 32px 'Segoe UI', Arial";
    ctx.fillText(sub, w / 2, h * 0.75);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide });
  labelCache.set(key, mat);
  return mat;
}

function label(text, w, h, opts = {}) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), labelTexture(text, opts));
}

function starGeometry(outer = 1, inner = 0.42, depth = 0.2, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -PI / 2 + (i * PI) / points;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

/* Cartel en marco rojo tipo "C" colgante (como los carteles reales de Troll y Molino) */
function cFrameSign(parent, texMat, w, h, x, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const redFrame = matsRef.red;
  // poste vertical derecho + brazo superior + base inferior en C
  g.add(box(0.11, 1.05, 0.11, redFrame, 0, 0.52, 0));
  g.add(box(w + 0.36, 0.11, 0.11, redFrame, w * 0.18, 1.05, 0));
  g.add(box(0.11, 1.45, 0.11, redFrame, w * 0.5 + 0.18, 1.77, 0));
  g.add(box(w + 0.36, 0.11, 0.11, redFrame, w * 0.18, 2.48, 0));
  // cadenitas
  g.add(cyl(0.015, 0.015, 0.18, 5, matsRef.metalDark, -w * 0.28, 2.36, 0));
  g.add(cyl(0.015, 0.015, 0.18, 5, matsRef.metalDark, w * 0.28, 2.36, 0));
  // tablero
  g.add(box(w + 0.06, h + 0.06, 0.05, matsRef.greenDeep, 0, 2.24 - h / 2, 0));
  g.add(plane(w, h, texMat, 0, 2.24 - h / 2, 0.032));
  const back = plane(w, h, texMat, 0, 2.24 - h / 2, -0.032);
  back.rotation.y = PI;
  g.add(back);
  parent.add(g);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Mobiliario real del parque                                         */
/* ------------------------------------------------------------------ */

/* Banca real con asiento de listones y espaldar inclinado (fotos 8.40.05 PM) */
function bench(color = "red") {
  const g = new THREE.Group();
  const mat = color === "red" ? matsRef.red : matsRef.greenDeep;
  for (let i = 0; i < 4; i++) {
    g.add(box(1.85, 0.045, 0.095, mat, 0, 0.45, -0.14 + i * 0.105));
  }
  for (let i = 0; i < 3; i++) {
    const slat = box(1.85, 0.085, 0.04, mat, 0, 0.62 + i * 0.12, -0.24 - i * 0.03);
    slat.rotation.x = -0.22;
    g.add(slat);
  }
  for (const x of [-0.74, 0.74]) {
    const legF = box(0.055, 0.46, 0.055, mat, x, 0.23, 0.17);
    legF.rotation.x = 0.1;
    g.add(legF);
    const legB = box(0.055, 0.88, 0.055, mat, x, 0.43, -0.22);
    legB.rotation.x = -0.16;
    g.add(legB);
    g.add(box(0.05, 0.05, 0.44, mat, x, 0.42, -0.02));
  }
  return g;
}

/* Papelera oficial CVG Venalum «ENCÉSTALO AQUÍ» con cesta de malla */
function litterBin() {
  const g = new THREE.Group();
  const post = matsRef.greenDeep;
  g.add(box(0.07, 1.85, 0.07, post, -0.34, 0.92, 0));
  g.add(box(0.07, 1.85, 0.07, post, 0.34, 0.92, 0));
  const basket = box(0.56, 0.56, 0.42, matsRef.fence, 0, 0.72, 0);
  g.add(basket);
  g.add(box(0.58, 0.04, 0.44, post, 0, 1.0, 0));
  g.add(box(0.58, 0.04, 0.44, post, 0, 0.44, 0));
  const signBack = box(0.66, 0.68, 0.04, post, 0, 1.48, 0);
  g.add(signBack);
  const sign = plane(0.62, 0.64, matsRef.signEnceitalo, 0, 1.48, 0.026);
  g.add(sign);
  return g;
}

/* Poste envuelto en espiral luminosa cálida (firma visual de los videos reales) */
function spiralLightPole(height = 4.6) {
  const g = new THREE.Group();
  g.add(box(0.34, 0.42, 0.34, matsRef.white, 0, 0.21, 0));
  g.add(cyl(0.07, 0.09, height, 8, matsRef.metalDark, 0, height / 2 + 0.2, 0));
  // espiral luminosa
  const pts = [];
  const turns = 13;
  for (let i = 0; i <= 52; i++) {
    const t = i / 52;
    const a = t * TAU * turns;
    pts.push(new THREE.Vector3(Math.cos(a) * 0.1, 0.42 + t * (height - 0.35), Math.sin(a) * 0.1));
  }
  const spiral = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.022, 4, false),
    matsRef.bulbWarm
  );
  g.add(spiral);
  // cabezal LED superior
  g.add(cyl(0.24, 0.1, 0.18, 10, matsRef.metalDark, 0, height + 0.3, 0));
  g.add(sphere(0.15, matsRef.lampGlass, 0, height + 0.22, 0, 10, 8));
  glow(g, 0, height + 0.24, 0, 2.5, 0xffe2a8, 0.8);
  glow(g, 0, height * 0.52, 0, 1.8, 0xffcf86, 0.26);
  return g;
}

/* Poste de caramelo rojo y blanco con base roja/verde */
function candyLightPole() {
  const g = new THREE.Group();
  g.add(box(0.34, 0.42, 0.34, matsRef.red, 0, 0.21, 0));
  g.add(cyl(0.075, 0.095, 4.4, 8, matsRef.candy, 0, 2.4, 0));
  g.add(cyl(0.26, 0.12, 0.18, 10, matsRef.metalDark, 0, 4.66, 0));
  g.add(sphere(0.15, matsRef.lampGlass, 0, 4.56, 0, 10, 8));
  glow(g, 0, 4.58, 0, 2.2, 0xffdc9b, 0.72);
  return g;
}

/* Geometría compartida de estaca con punta triangular (cerquita navideña real) */
let pointedPicketGeo = null;
function getPointedPicketGeo() {
  if (pointedPicketGeo) return pointedPicketGeo;
  const shape = new THREE.Shape();
  const w = 0.06, h = 0.74, tip = 0.88;
  shape.moveTo(-w, 0);
  shape.lineTo(w, 0);
  shape.lineTo(w, h);
  shape.lineTo(0, tip);
  shape.lineTo(-w, h);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.036, bevelEnabled: false });
  geo.translate(0, 0, -0.018);
  pointedPicketGeo = geo;
  return geo;
}

/* Cerquita roja y verde con manguera LED en ondas y seto trasero (IMG_0915 / IMG_0973 / 01-entrada) */
function festivePicketLine(points, { ledRope = true, hedgeBack = 0 } = {}) {
  const g = new THREE.Group();
  const curve = makeCurve(points, false, 0);
  const len = curve.getLength();
  const step = 0.28;
  const count = Math.max(4, Math.floor(len / step));
  const picketMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58 });
  const pickets = new THREE.InstancedMesh(getPointedPicketGeo(), picketMat, count);
  const d = new THREE.Object3D();
  const red = new THREE.Color(0xb6292b);
  const green = new THREE.Color(0x1f5c3c);
  const ropePts = [];

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const ang = Math.atan2(tan.x, tan.z) + PI / 2;
    d.position.set(p.x, 0.03, p.z);
    d.rotation.set(0, ang, 0);
    d.scale.set(1, 1, 1);
    d.updateMatrix();
    pickets.setMatrixAt(i, d.matrix);
    pickets.setColorAt(i, i % 2 === 0 ? red : green);

    if (ledRope) {
      // onda cálida que sube a la punta y baja entre estacas
      ropePts.push(new THREE.Vector3(p.x, 0.91, p.z));
      if (i < count - 1) {
        const pNext = curve.getPointAt((i + 0.5) / (count - 1));
        ropePts.push(new THREE.Vector3(pNext.x, 0.74, pNext.z));
      }
    }
  }
  pickets.castShadow = true;
  g.add(pickets);

  // largueros horizontales rojos
  for (const ry of [0.24, 0.66]) {
    const railPts = [];
    for (let i = 0; i <= 24; i++) {
      const p = curve.getPointAt(i / 24);
      railPts.push(new THREE.Vector3(p.x, ry, p.z));
    }
    const rail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 36, 0.024, 4, false),
      matsRef.red
    );
    g.add(rail);
  }

  if (ledRope && ropePts.length > 3) {
    const rope = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ropePts), Math.min(220, ropePts.length * 2), 0.02, 4, false),
      matsRef.bulbWarm
    );
    g.add(rope);
  }

  if (hedgeBack !== 0) {
    const hCount = Math.max(2, Math.floor(len / 1.5));
    const hedges = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 0.92, 0.85), matsRef.hedge, hCount);
    for (let i = 0; i < hCount; i++) {
      const t = (i + 0.5) / hCount;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z * hedgeBack;
      const nz = tan.x * hedgeBack;
      d.position.set(p.x + nx * 0.65, 0.46, p.z + nz * 0.65);
      d.rotation.set(0, Math.atan2(tan.x, tan.z) + PI / 2, 0);
      d.scale.set(1.12, 0.95 + (i % 3) * 0.05, 1);
      d.updateMatrix();
      hedges.setMatrixAt(i, d.matrix);
    }
    hedges.castShadow = true;
    hedges.receiveShadow = true;
    g.add(hedges);
  }
  return g;
}

function ellipsePicket(cx, cz, rx, rz, gapStart = 0.2, gapSize = 0.35, withLed = true) {
  const g = new THREE.Group();
  const n = Math.round((rx + rz) * 3.1);
  const mesh = new THREE.InstancedMesh(
    getPointedPicketGeo(),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58 }),
    n
  );
  const d = new THREE.Object3D();
  const red = new THREE.Color(0xb6292b);
  const green = new THREE.Color(0x1f5c3c);
  let idx = 0;
  const ropePts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    if (a > gapStart && a < gapStart + gapSize) continue;
    const x = cx + Math.cos(a) * rx;
    const z = cz + Math.sin(a) * rz;
    d.position.set(x, 0.03, z);
    d.rotation.set(0, -a + PI / 2, 0);
    d.updateMatrix();
    mesh.setMatrixAt(idx, d.matrix);
    mesh.setColorAt(idx, i % 2 ? red : green);
    idx++;
    if (withLed) {
      ropePts.push(new THREE.Vector3(x, i % 2 ? 0.9 : 0.76, z));
    }
  }
  mesh.count = idx;
  g.add(mesh);
  for (const y of [0.26, 0.66]) {
    const pts = [];
    for (let i = 0; i <= 72; i++) {
      const a = gapStart + gapSize + (i / 72) * (TAU - gapSize);
      pts.push(new THREE.Vector3(cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz));
    }
    const rail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 100, 0.025, 4),
      matsRef.red
    );
    g.add(rail);
  }
  if (withLed && ropePts.length > 4) {
    const rope = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ropePts, false), Math.min(200, ropePts.length * 2), 0.02, 4),
      matsRef.bulbWarm
    );
    g.add(rope);
  }
  return g;
}

function giftBox(w, h, d, colorMat, ribbonMat, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.add(box(w, h, d, colorMat, 0, h / 2, 0));
  g.add(box(w * 1.03, h * 1.02, d * 0.15, ribbonMat, 0, h / 2, 0));
  g.add(box(w * 0.15, h * 1.02, d * 1.03, ribbonMat, 0, h / 2, 0));
  g.add(box(w * 0.28, 0.14, d * 0.28, ribbonMat, 0, h + 0.05, 0));
  return g;
}

/* ------------------------------------------------------------------ */
/*  Personaje Explorador en 3ª Persona (estilo referencia, articulado) */
/*  Frente local = +Z (nariz y botas), Espalda local = -Z (mochila).   */
/* ------------------------------------------------------------------ */

export function createAvatar() {
  const root = new THREE.Group();
  root.name = "avatar";
  const body = new THREE.Group();
  root.add(body);

  const skin = new THREE.MeshStandardMaterial({ color: 0xdba279, roughness: 0.75 });
  const jacket = new THREE.MeshStandardMaterial({ color: 0xc55a2b, roughness: 0.82 });
  const vest = new THREE.MeshStandardMaterial({ color: 0x294b3a, roughness: 0.86 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x263545, roughness: 0.9 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x35261d, roughness: 0.88 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x384634, roughness: 0.88 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x6e4c2d, roughness: 0.9 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xb2302d, roughness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b85c, metalness: 0.6, roughness: 0.35 });

  // Piernas con botas orientadas hacia +Z (frente real)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.16, 0.9, 0);
  leftLeg.add(box(0.18, 0.78, 0.19, pants, 0, -0.39, 0));
  leftLeg.add(box(0.2, 0.14, 0.29, bootMat, 0, -0.76, 0.05));

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.16, 0.9, 0);
  rightLeg.add(box(0.18, 0.78, 0.19, pants, 0, -0.39, 0));
  rightLeg.add(box(0.2, 0.14, 0.29, bootMat, 0, -0.76, 0.05));
  body.add(leftLeg, rightLeg);

  // Torso articulado con chaqueta, chaleco, cinturón y bufanda navideña
  const torso = new THREE.Group();
  torso.position.set(0, 0.92, 0);
  torso.add(box(0.5, 0.68, 0.31, jacket, 0, 0.36, 0));
  torso.add(box(0.52, 0.44, 0.33, vest, 0, 0.38, 0));
  torso.add(box(0.53, 0.085, 0.34, bootMat, 0, 0.06, 0));
  torso.add(box(0.1, 0.09, 0.04, goldMat, 0, 0.06, 0.17)); // hebilla frontal (+Z)
  torso.add(box(0.43, 0.12, 0.36, scarfMat, 0, 0.68, 0));
  torso.add(box(0.11, 0.26, 0.05, scarfMat, 0.11, 0.52, 0.18)); // punta de bufanda al frente

  // Mochila de explorador en la espalda (-Z)
  torso.add(box(0.37, 0.46, 0.19, packMat, 0, 0.38, -0.24));
  const roll = cyl(0.085, 0.085, 0.42, 8, scarfMat, 0, 0.64, -0.25);
  roll.rotation.z = PI / 2;
  torso.add(roll);
  body.add(torso);

  // Brazos
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.32, 1.55, 0);
  leftArm.add(box(0.15, 0.58, 0.17, jacket, 0, -0.28, 0));
  leftArm.add(sphere(0.08, skin, 0, -0.6, 0, 8, 6));

  const rightArm = new THREE.Group();
  rightArm.position.set(0.32, 1.55, 0);
  rightArm.add(box(0.15, 0.58, 0.17, jacket, 0, -0.28, 0));
  rightArm.add(sphere(0.08, skin, 0, -0.6, 0, 8, 6));
  body.add(leftArm, rightArm);

  // Cabeza con sombrero explorador y rostro estrictamente hacia +Z
  const head = new THREE.Group();
  head.position.set(0, 1.82, 0);
  head.add(sphere(0.21, skin, 0, 0, 0, 12, 10));
  head.add(sphere(0.034, skin, 0, -0.02, 0.205, 6, 5)); // nariz (+Z)
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1b140e, roughness: 0.5 });
  head.add(sphere(0.02, eyeMat, -0.068, 0.025, 0.188, 6, 5));
  head.add(sphere(0.02, eyeMat, 0.068, 0.025, 0.188, 6, 5));
  // cabello en la nuca (-Z) para distinguir claramente espalda y frente
  const hairBack = sphere(0.205, bootMat, 0, 0.01, -0.03, 10, 8);
  hairBack.scale.set(1.0, 0.92, 0.92);
  head.add(hairBack);
  // sombrero
  head.add(cyl(0.34, 0.34, 0.035, 16, hatMat, 0, 0.14, 0));
  head.add(cyl(0.2, 0.24, 0.17, 12, hatMat, 0, 0.23, 0));
  head.add(cyl(0.242, 0.245, 0.038, 12, scarfMat, 0, 0.165, 0));
  body.add(head);

  return {
    group: root,
    body,
    parts: { torso, head, leftLeg, rightLeg, leftArm, rightArm },
  };
}

/* Visitantes secundarios (NPCs paseando) */
const SHIRTS = [0xc0392b, 0x2d5f9a, 0x2f6f4f, 0xd9a441, 0x7a4a8c, 0xe07b22];
const PANTS = [0x2b3746, 0x3c3f44, 0x1f2d3d, 0x444a52];

function person({ shirt = 0xc0392b, pants = 0x2b3746, skin = 0xd7a079, height = 1 } = {}) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.78 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 0.9 });

  const torso = box(0.38, 0.56, 0.24, bodyMat, 0, 1.12, 0);
  g.add(torso);
  const head = sphere(0.15, skinMat, 0, 1.56, 0, 10, 8);
  g.add(head);
  const hair = sphere(0.155, hairMat, 0, 1.6, -0.02, 10, 8);
  hair.scale.set(1, 0.82, 0.95);
  g.add(hair);

  const legGeo = new THREE.BoxGeometry(0.14, 0.68, 0.15);
  legGeo.translate(0, -0.34, 0);
  const armGeo = new THREE.BoxGeometry(0.11, 0.52, 0.13);
  armGeo.translate(0, -0.26, 0);
  const parts = { torso, head };
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.11, 0.82, 0);
    const lm = new THREE.Mesh(legGeo, pantsMat);
    lm.castShadow = true;
    leg.add(lm);
    g.add(leg);
    const arm = new THREE.Group();
    arm.position.set(side * 0.25, 1.36, 0);
    const am = new THREE.Mesh(armGeo, bodyMat);
    am.castShadow = true;
    arm.add(am);
    g.add(arm);
    parts[side < 0 ? "leftLeg" : "rightLeg"] = leg;
    parts[side < 0 ? "leftArm" : "rightArm"] = arm;
  }
  g.scale.setScalar(height);
  return { group: g, parts };
}

function santaCutoutFigure(mrs = false) {
  const g = new THREE.Group();
  const suit = mrs ? matsRef.red : matsRef.red;
  const trim = matsRef.white;
  g.add(cyl(0.38, 0.48, 0.95, 12, suit, 0, 0.58, 0));
  g.add(cyl(0.49, 0.5, 0.1, 12, trim, 0, 0.14, 0));
  if (!mrs) g.add(cyl(0.41, 0.42, 0.1, 12, matsRef.black, 0, 0.55, 0));
  g.add(sphere(0.22, matsRef.skin, 0, 1.24, 0, 12, 10));
  if (!mrs) {
    const beard = sphere(0.23, trim, 0, 1.14, 0.1, 10, 8);
    beard.scale.set(1.05, 1.15, 0.65);
    g.add(beard);
  } else {
    const bun = sphere(0.14, trim, 0, 1.42, -0.1, 8, 6);
    g.add(bun);
  }
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 10), matsRef.red);
  hat.position.set(0, 1.54, 0);
  hat.rotation.z = mrs ? -0.2 : 0.2;
  g.add(hat);
  g.add(cyl(0.23, 0.23, 0.08, 10, trim, 0, 1.37, 0));
  g.add(sphere(0.06, trim, mrs ? -0.12 : 0.12, 1.74, 0, 6, 5));
  for (const side of [-1, 1]) {
    const arm = cyl(0.075, 0.065, 0.52, 8, suit, side * 0.44, 0.98, 0);
    arm.rotation.z = side < 0 ? 0.85 : -0.45;
    g.add(arm);
  }
  return g;
}

/* ================================================================== */
/*  01 · ENTRADA PRINCIPAL Y PABELLÓN TECHADO AZUL                     */
/* ================================================================== */

function buildEntrance(scene, colliders) {
  // Pabellón techado real (techo azul en Plano General, paredes verde/rojo, porche azul con baranda verde en X)
  const pav = new THREE.Group();
  const px = -24.5, pz = 32.5;
  pav.position.set(px, 0, pz);
  pav.rotation.y = -0.35;

  // losa azul cielo
  pav.add(box(10.5, 0.16, 8.6, matsRef.skyBluePad, 0, 0.08, 0));
  // cuerpo trasero cerrado (mitad inferior roja, mitad superior verde con rejas rojas)
  pav.add(box(9.6, 1.15, 4.4, matsRef.red, 0, 0.72, -1.6));
  pav.add(box(9.6, 1.55, 4.4, matsRef.greenDeep, 0, 2.05, -1.6));
  for (const wx of [-2.6, 0, 2.6]) {
    pav.add(box(1.7, 0.95, 0.14, matsRef.black, wx, 2.05, 0.62));
    for (let b = -2; b <= 2; b++) {
      pav.add(box(0.05, 0.98, 0.18, matsRef.red, wx + b * 0.32, 2.05, 0.64));
    }
  }
  // columnas rojas del porche delantero
  for (const cx of [-4.5, -1.5, 1.5, 4.5]) {
    pav.add(box(0.16, 3.1, 0.16, matsRef.red, cx, 1.65, 3.8));
  }
  // barandas verdes en X en los laterales del porche
  for (const sx of [-4.5, 4.5]) {
    pav.add(box(0.07, 0.07, 3.2, matsRef.green, sx, 0.95, 2.2));
    const d1 = box(0.05, 0.05, 3.3, matsRef.green, sx, 0.55, 2.2);
    d1.rotation.x = 0.26;
    const d2 = box(0.05, 0.05, 3.3, matsRef.green, sx, 0.55, 2.2);
    d2.rotation.x = -0.26;
    pav.add(d1, d2);
  }
  // techo a dos aguas azul (tal como se ve en vista satelital y Plano General)
  const blueRoof = new THREE.MeshStandardMaterial({ map: texRef.roofMetal, color: 0x3b73a8, roughness: 0.6, metalness: 0.22 });
  const r1 = box(11.2, 0.14, 5.1, blueRoof, 0, 3.55, -2.15);
  r1.rotation.x = 0.26;
  const r2 = box(11.2, 0.14, 5.1, blueRoof, 0, 3.55, 2.15);
  r2.rotation.x = -0.26;
  pav.add(r1, r2);
  pav.add(box(11.3, 0.16, 0.22, matsRef.white, 0, 4.18, 0));
  glow(pav, 0, 2.8, 1.8, 5.2, 0xffe0a8, 0.45);
  scene.add(pav);
  colliders.push({ x: px, z: pz - 1.2, r: 4.8 });

  // Estructura truss metálica con valla vertical «BIENVENIDOS PARQUE LA NAVIDAD» (01-entrada.jpg)
  const truss = new THREE.Group();
  truss.position.set(-37.5, 0, 33.0);
  truss.rotation.y = 0.35;
  for (const sx of [-1.75, 1.75]) {
    for (const sz of [-0.35, 0.35]) {
      truss.add(cyl(0.05, 0.05, 5.4, 6, matsRef.metal, sx, 2.7, sz));
    }
    for (let k = 0; k < 5; k++) {
      const br = box(0.04, 0.04, 0.72, matsRef.metal, sx, 0.8 + k * 1.0, 0);
      truss.add(br);
    }
  }
  truss.add(box(3.8, 0.1, 0.74, matsRef.metal, 0, 5.4, 0));
  const banner = plane(3.3, 3.8, matsRef.signBienvenidos, 0, 3.3, 0.4);
  truss.add(banner);
  const bannerBack = plane(3.3, 3.8, matsRef.signBienvenidos, 0, 3.3, -0.4);
  bannerBack.rotation.y = PI;
  truss.add(bannerBack);
  glow(truss, 0, 3.5, 0.55, 4.5, 0xffe4b4, 0.38);
  scene.add(truss);
  colliders.push({ x: -37.5, z: 33.0, r: 2.0 });

  // Caseta azul pequeña al sur del pabellón (visible en Plano General)
  const booth = new THREE.Group();
  booth.position.set(-18.5, 0, 41.5);
  booth.rotation.y = -0.35;
  booth.add(box(2.8, 2.4, 2.8, matsRef.cream, 0, 1.2, 0));
  const bRoof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.1, 4), blueRoof);
  bRoof.position.y = 2.95;
  bRoof.rotation.y = PI / 4;
  booth.add(bRoof);
  scene.add(booth);
  colliders.push({ x: -18.5, z: 41.5, r: 1.9 });
}

/* ================================================================== */
/*  02 · KIOSCO GASTRONÓMICO DE JENGIBRE (04-kiosco.jpg)               */
/* ================================================================== */

function buildKiosk(scene, colliders) {
  const cx = -16.2, cz = 49.5;
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);
  g.rotation.y = -1.25; // mira hacia la plazoleta y el paseo (-X / sur)

  // plataforma azul cielo pintada en el piso
  g.add(box(10.8, 0.08, 8.2, matsRef.skyBluePad, 0, 0.045, 0.7));
  // cabaña marrón chocolate
  g.add(box(7.8, 2.85, 4.5, matsRef.gingerbread, 0, 1.46, -0.4));
  // mural lateral con los 3 muñecos de jengibre (foto 8.40.08 PM (5))
  const muralL = plane(4.2, 2.55, matsRef.gingerbreadMural, -3.93, 1.48, -0.4);
  muralL.rotation.y = -PI / 2;
  g.add(muralL);
  const muralR = plane(4.2, 2.55, matsRef.gingerbreadMural, 3.93, 1.48, -0.4);
  muralR.rotation.y = PI / 2;
  g.add(muralR);

  // bastones de caramelo en esquinas y poste central (04-kiosco.jpg)
  for (const sx of [-3.85, 0, 3.85]) {
    g.add(cyl(0.11, 0.11, 2.88, 10, matsRef.candy, sx, 1.46, 1.86));
  }
  for (const sx of [-3.85, 3.85]) {
    g.add(cyl(0.11, 0.11, 2.88, 10, matsRef.candy, sx, 1.46, -2.64));
  }

  // techo grueso de nieve blanca con luces cálidas bajo el alero
  const roofL = box(8.6, 0.26, 2.85, matsRef.snow, 0, 3.12, -1.65);
  roofL.rotation.x = 0.16;
  const roofR = box(8.6, 0.26, 2.85, matsRef.snow, 0, 3.12, 0.85);
  roofR.rotation.x = -0.16;
  g.add(roofL, roofR);
  // adorno rojo de caramelo sobre el techo
  g.add(sphere(0.32, matsRef.red, -2.6, 3.45, -0.4, 10, 8));

  // tira cálida LED bajo el alero frontal
  const eaveBulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 5, 4), matsRef.bulbWarm, 26);
  const d = new THREE.Object3D();
  for (let i = 0; i < 26; i++) {
    d.position.set(-4.0 + (i / 25) * 8.0, 2.9, 2.15);
    d.updateMatrix();
    eaveBulbs.setMatrixAt(i, d.matrix);
  }
  g.add(eaveBulbs);

  // dos amplias ventanas iluminadas de atención al público
  for (const wx of [-1.95, 1.95]) {
    g.add(box(2.55, 1.32, 0.12, matsRef.white, wx, 1.62, 1.84));
    g.add(plane(2.35, 1.14, matsRef.windowWarm, wx, 1.62, 1.92));
    glow(g, wx, 1.65, 2.1, 3.0, 0xffca74, 0.45);
  }

  // mesas cuadradas rojas y sillas plásticas verde oscuro frente al kiosco (04-kiosco.jpg)
  for (const [tx, tz, isRed] of [[-2.7, 3.9, true], [0.1, 3.7, true], [2.8, 3.9, false]]) {
    g.add(box(0.95, 0.06, 0.95, isRed ? matsRef.red : matsRef.greenDeep, tx, 0.74, tz));
    for (const [lx, lz] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) {
      g.add(box(0.05, 0.72, 0.05, isRed ? matsRef.red : matsRef.greenDeep, tx + lx, 0.36, tz + lz));
    }
    for (const [cxo, czo, rot] of [[-0.78, 0, PI / 2], [0.78, 0, -PI / 2], [0, -0.78, 0], [0, 0.78, PI]]) {
      const ch = new THREE.Group();
      ch.position.set(tx + cxo, 0, tz + czo);
      ch.rotation.y = rot;
      const cMat = isRed ? matsRef.greenDeep : matsRef.red;
      ch.add(box(0.42, 0.05, 0.42, cMat, 0, 0.44, 0));
      ch.add(box(0.42, 0.42, 0.05, cMat, 0, 0.66, -0.19));
      ch.add(box(0.05, 0.44, 0.05, cMat, -0.17, 0.22, -0.17));
      ch.add(box(0.05, 0.44, 0.05, cMat, 0.17, 0.22, -0.17));
      ch.add(box(0.05, 0.44, 0.05, cMat, -0.17, 0.22, 0.17));
      ch.add(box(0.05, 0.44, 0.05, cMat, 0.17, 0.22, 0.17));
      g.add(ch);
    }
  }

  scene.add(g);
  colliders.push({ x: cx, z: cz, r: 4.5 });
  return g;
}

/* ================================================================== */
/*  03 · ZONA FOTOGRÁFICA NAVIDEÑA (05-zona-foto.jpg)                  */
/* ================================================================== */

function buildPhotoZone(scene, colliders, updaters) {
  const cx = -11.5, cz = 63.5;
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);
  g.rotation.y = -1.25; // mira hacia el paseo principal

  // tarima baja alfombrada en rojo
  g.add(box(9.6, 0.16, 5.8, matsRef.redDeep, 0, 0.08, 0));
  // pared de fondo roja intensa con 3 coronas navideñas
  g.add(box(8.8, 3.7, 0.24, matsRef.red, 0, 1.95, -2.4));
  for (const wx of [-2.5, 0, 2.5]) {
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 8, 20), matsRef.green);
    wreath.position.set(wx, 3.05, -2.24);
    g.add(wreath);
    g.add(box(0.24, 0.18, 0.08, matsRef.redDeep, wx, 3.44, -2.18));
    glow(g, wx, 3.05, -2.15, 1.1, 0xffe1a0, 0.45);
  }
  // siluetas blancas de casitas nevadas frente al telón
  for (const hx of [-2.7, -0.9, 1.1]) {
    g.add(box(1.4, 1.45, 0.15, matsRef.cream, hx, 1.0, -2.1));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.75, 4), matsRef.white);
    roof.position.set(hx, 2.08, -2.1);
    roof.rotation.y = PI / 4;
    g.add(roof);
  }
  // cartel luminoso «Feliz Navidad» al frente de la tarima
  const feliz = plane(5.6, 1.65, matsRef.signFelizNavidad, 0, 1.05, 0.85);
  g.add(feliz);
  glow(g, 0, 1.2, 1.0, 5.4, 0xffd98e, 0.45);

  // dos pinos navideños decorados a ambos lados del letrero
  const stars = [];
  for (const tx of [-2.8, 2.4]) {
    const tree = new THREE.Group();
    tree.position.set(tx, 0.16, 0.3);
    for (let i = 0; i < 4; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15 - i * 0.22, 1.05, 10), matsRef.greenDeep);
      cone.position.y = 0.65 + i * 0.72;
      cone.castShadow = true;
      tree.add(cone);
    }
    const ornamentGeo = new THREE.SphereGeometry(0.065, 6, 5);
    const omats = [matsRef.bulbWarm, matsRef.bulbRed, matsRef.bulbGreen, matsRef.bulbCool];
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU * 3;
      const y = 0.4 + (i / 22) * 2.5;
      const r = 1.02 * (1 - (y - 0.4) / 3.0);
      const o = new THREE.Mesh(ornamentGeo, omats[i % 4]);
      o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      tree.add(o);
    }
    const st = new THREE.Mesh(starGeometry(0.28, 0.12, 0.08, 5), matsRef.starGold);
    st.position.y = 3.45;
    tree.add(st);
    stars.push(st);
    g.add(tree);
  }

  // cajas de regalo coloridas alrededor
  const giftPalette = [matsRef.blue, matsRef.red, matsRef.greenLight, matsRef.pink, matsRef.purple];
  for (let i = 0; i < 7; i++) {
    const gb = giftBox(
      0.55 + (i % 3) * 0.16,
      0.5 + (i % 2) * 0.22,
      0.55,
      giftPalette[i % giftPalette.length],
      matsRef.gold,
      -3.8 + i * 1.22,
      0.16,
      1.7 + (i % 2) * 0.45
    );
    gb.rotation.y = i * 0.4;
    g.add(gb);
  }

  // poste blanco con brazo triangular reflector a la izquierda (05-zona-foto.jpg)
  const mast = new THREE.Group();
  mast.position.set(-5.2, 0, 1.6);
  mast.add(cyl(0.07, 0.09, 4.5, 8, matsRef.white, 0, 2.25, 0));
  const arm = box(3.6, 0.08, 0.08, matsRef.white, 1.75, 4.3, 0);
  arm.rotation.z = 0.14;
  mast.add(arm);
  const strut = box(2.2, 0.06, 0.06, matsRef.white, 1.0, 3.6, 0);
  strut.rotation.z = 0.52;
  mast.add(strut);
  mast.add(sphere(0.14, matsRef.lampGlass, 3.4, 4.52, 0, 8, 6));
  glow(mast, 3.4, 4.52, 0, 2.4, 0xe8f4ff, 0.75, true);
  g.add(mast);

  // Santa y Sra. Claus junto al seto lateral derecho (05-zona-foto.jpg)
  const santa = santaCutoutFigure(false);
  santa.position.set(5.4, 0, 1.4);
  santa.scale.setScalar(1.18);
  g.add(santa);
  const mrs = santaCutoutFigure(true);
  mrs.position.set(6.7, 0, 1.5);
  mrs.scale.setScalar(1.12);
  g.add(mrs);

  scene.add(g);
  colliders.push({ x: cx, z: cz, r: 4.8 });
  updaters.push((dt, t) => {
    for (const st of stars) st.rotation.y = t * 0.8;
  });
  return g;
}

/* ================================================================== */
/*  04 · MONUMENTO ÁRBOL DE NAVIDAD — ÁRBOL DE ALUMINIO (03-arbol.jpg) */
/* ================================================================== */

function buildAluminumTree(scene, colliders, updaters) {
  const cx = -12, cz = 85;
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);

  // Pedestal central de acero y plataforma anular elevada (~2.0 m sobre el césped, fiel a 03-arbol.jpg)
  g.add(cyl(0.95, 1.25, 0.25, 16, matsRef.concrete, 0, 0.12, 0));
  g.add(cyl(0.42, 0.52, 16.8, 12, matsRef.aluminum, 0, 8.5, 0));
  // anillo estructural inferior elevado sobre patas finas
  const baseY = 2.05;
  const baseR = 5.6;
  const ringFrame = new THREE.Mesh(new THREE.TorusGeometry(baseR, 0.09, 8, 48), matsRef.aluminum);
  ringFrame.rotation.x = PI / 2;
  ringFrame.position.y = baseY;
  g.add(ringFrame);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    // rayos radiales desde el mástil central
    const spoke = box(baseR, 0.09, 0.09, matsRef.aluminum, Math.cos(a) * (baseR / 2), baseY, Math.sin(a) * (baseR / 2));
    spoke.rotation.y = -a;
    g.add(spoke);
    // patas exteriores finas
    g.add(cyl(0.055, 0.065, baseY, 6, matsRef.aluminum, Math.cos(a) * (baseR - 0.3), baseY / 2, Math.sin(a) * (baseR - 0.3)));
  }

  // 8 niveles escalonados de paneles verticales de aluminio cepillado + anillos LED cálidos
  const tiers = 8;
  const vaneGeo = new THREE.BoxGeometry(0.56, 1.72, 0.055);
  const vaneMat = new THREE.MeshStandardMaterial({
    map: texRef.metal,
    color: 0xe3e8ef,
    emissive: 0xffdca0,
    emissiveIntensity: 0.34,
    roughness: 0.26,
    metalness: 0.84,
  });
  const vanes = new THREE.InstancedMesh(vaneGeo, vaneMat, 220);
  const d = new THREE.Object3D();
  let idx = 0;
  const ledRingMat = new THREE.MeshBasicMaterial({ color: 0xfff0c2, toneMapped: false });

  for (let i = 0; i < tiers; i++) {
    const k = i / (tiers - 1);
    const y = baseY + i * 1.82;
    const radius = lerp(5.35, 0.92, k);
    const n = Math.max(7, Math.round(lerp(26, 8, k)));
    for (let j = 0; j < n; j++) {
      const a = (j / n) * TAU + i * 0.19;
      d.position.set(Math.cos(a) * radius, y + 0.88, Math.sin(a) * radius);
      // orientación tangencial/radial mixta cinética como las aspas de Otero
      d.rotation.set(0, -a + PI / 4, 0);
      d.scale.set(1 - k * 0.25, 1, 1);
      d.updateMatrix();
      vanes.setMatrixAt(idx++, d.matrix);
    }
    // anillo horizontal LED cálido brillante en cada piso
    const ledRing = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.08, 0.055, 6, 56), ledRingMat);
    ledRing.rotation.x = PI / 2;
    ledRing.position.y = y + 1.76;
    g.add(ledRing);
    if (i === 0) {
      const bottomLed = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.08, 0.055, 6, 56), ledRingMat);
      bottomLed.rotation.x = PI / 2;
      bottomLed.position.y = baseY + 0.04;
      g.add(bottomLed);
    }
    glow(g, 0, y + 1.7, 0, radius * 2.25, 0xffe4a8, 0.18);
  }
  vanes.count = idx;
  vanes.castShadow = true;
  vanes.receiveShadow = true;
  g.add(vanes);

  // aguja superior cinética y estrella
  g.add(cyl(0.05, 0.16, 2.2, 8, matsRef.aluminum, 0, baseY + tiers * 1.82 + 0.9, 0));
  const topStar = new THREE.Mesh(starGeometry(0.68, 0.28, 0.14, 8), matsRef.starGold);
  topStar.position.set(0, baseY + tiers * 1.82 + 2.0, 0);
  g.add(topStar);
  glow(g, 0, 10.2, 0, 18, 0xffe6b4, 0.45);
  glow(g, 0, baseY + tiers * 1.82 + 2.0, 0, 3.8, 0xfff3cf, 0.9);

  // cerquita roja y verde frontal y perimetral (03-arbol.jpg)
  g.add(ellipsePicket(0, 0, 7.2, 7.2, -PI * 0.62, 0.42, false));

  // bombillos navideños decorativos y arbolito cónico amarillo en el césped lateral (fotos_5.jpg)
  const coneTree = new THREE.Mesh(
    new THREE.ConeGeometry(1.05, 2.8, 12),
    new THREE.MeshStandardMaterial({ color: 0xffd24c, emissive: 0xffaa22, emissiveIntensity: 1.2, roughness: 0.4 })
  );
  coneTree.position.set(-8.6, 1.4, -5.5);
  g.add(coneTree);
  glow(g, -8.6, 1.6, -5.5, 3.4, 0xffcc55, 0.55);

  const light = new THREE.PointLight(0xffe0a6, 65, 48, 1.8);
  light.position.set(0, 9, 0);
  g.add(light);

  scene.add(g);
  colliders.push({ x: cx, z: cz, r: 7.5 });

  updaters.push((dt, t) => {
    const pulse = 0.28 + Math.sin(t * 1.8) * 0.1 + Math.sin(t * 4.3) * 0.04;
    vaneMat.emissiveIntensity = pulse;
    topStar.rotation.y = t * 0.55;
  });
  return { group: g, light };
}

/* ================================================================== */
/*  05 · PARQUE INFANTIL SUR (Plano General / IMG_0920 / fotos_4)      */
/* ================================================================== */

function buildSouthPlayground(scene, colliders, updaters) {
  const cx = 11, cz = 53;
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);
  g.rotation.y = -0.35;

  // arenero rectangular amplio con brocales rojo y verde (IMG_0920.jpg)
  const sand = box(14.5, 0.08, 10.5, matsRef.dirt, 0, 0.04, 0);
  g.add(sand);
  g.add(box(14.8, 0.2, 0.22, matsRef.red, 0, 0.1, -5.25));
  g.add(box(14.8, 0.2, 0.22, matsRef.greenDeep, 0, 0.1, 5.25));
  g.add(box(0.22, 0.2, 10.5, matsRef.red, -7.25, 0.1, 0));
  g.add(box(0.22, 0.2, 10.5, matsRef.greenDeep, 7.25, 0.1, 0));

  // casita infantil con techo amarillo/rojo y tobogán rojo metálico
  const tower = new THREE.Group();
  tower.position.set(-3.6, 0.08, -1.2);
  for (const sx of [-0.9, 0.9]) {
    for (const sz of [-0.9, 0.9]) {
      tower.add(cyl(0.07, 0.07, 2.3, 6, matsRef.red, sx, 1.15, sz));
    }
  }
  tower.add(box(2.0, 0.12, 2.0, matsRef.blue, 0, 1.45, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.0, 4), matsRef.yellow);
  roof.position.y = 2.8;
  roof.rotation.y = PI / 4;
  tower.add(roof);
  const slideRamp = box(0.75, 0.08, 3.1, matsRef.red, 0, 0.78, 2.1);
  slideRamp.rotation.x = -0.52;
  tower.add(slideRamp);
  g.add(tower);

  // dos sube y baja (seesaws) animados verdes y rojos (IMG_0920 fila 3)
  const seesaws = [];
  for (const sz of [-1.8, 1.6]) {
    const base = new THREE.Group();
    base.position.set(0.8, 0.08, sz);
    base.add(cyl(0.06, 0.08, 0.55, 6, matsRef.greenDeep, 0, 0.28, 0));
    const plank = new THREE.Group();
    plank.position.y = 0.56;
    plank.add(box(3.2, 0.07, 0.24, matsRef.green, 0, 0, 0));
    plank.add(box(0.35, 0.06, 0.3, matsRef.red, -1.4, 0.06, 0));
    plank.add(box(0.35, 0.06, 0.3, matsRef.red, 1.4, 0.06, 0));
    base.add(plank);
    g.add(base);
    seesaws.push(plank);
  }

  // pórtico rojo de columpios
  const swing = new THREE.Group();
  swing.position.set(4.5, 0.08, -0.4);
  for (const sx of [-1.6, 1.6]) {
    const l1 = cyl(0.06, 0.06, 2.8, 6, matsRef.red, sx, 1.35, -0.9);
    l1.rotation.x = 0.3;
    const l2 = cyl(0.06, 0.06, 2.8, 6, matsRef.red, sx, 1.35, 0.9);
    l2.rotation.x = -0.3;
    swing.add(l1, l2);
  }
  swing.add(cyl(0.06, 0.06, 3.5, 6, matsRef.red, 0, 2.65, 0).rotateZ(PI / 2));
  const seats = [];
  for (const sx of [-0.8, 0.8]) {
    const piv = new THREE.Group();
    piv.position.set(sx, 2.62, 0);
    piv.add(box(0.02, 1.45, 0.02, matsRef.metal, -0.22, -0.72, 0));
    piv.add(box(0.02, 1.45, 0.02, matsRef.metal, 0.22, -0.72, 0));
    piv.add(box(0.52, 0.05, 0.24, matsRef.blue, 0, -1.45, 0));
    swing.add(piv);
    seats.push(piv);
  }
  g.add(swing);

  scene.add(g);
  colliders.push(
    { x: cx - 3.4, z: cz - 1.0, r: 2.2 },
    { x: cx + 4.3, z: cz - 0.4, r: 2.1 },
    { x: cx + 0.8, z: cz, r: 1.8 }
  );

  updaters.push((dt, t) => {
    seesaws[0].rotation.z = Math.sin(t * 1.5) * 0.22;
    seesaws[1].rotation.z = Math.sin(t * 1.3 + 1.4) * 0.2;
    seats[0].rotation.x = Math.sin(t * 1.8) * 0.34;
    seats[1].rotation.x = Math.sin(t * 1.6 + 1.1) * 0.28;
  });
  return g;
}

/* ================================================================== */
/*  06 · ESCULTURA DEL TROLL (NORUEGA) (12-troll.jpg / fotos_2)        */
/* ================================================================== */

function buildTroll(scene, colliders, updaters) {
  const tx = 2, tz = 26;
  const g = new THREE.Group();
  g.position.set(tx, 0, tz);
  g.rotation.y = -0.55; // mira hacia el sendero suroeste

  // losa azul cielo pintada
  g.add(box(7.8, 0.14, 6.4, matsRef.skyBluePad, 0, 0.07, 0));
  // 4 columnas rojas + techo rojo acanalado a dos aguas
  for (const sx of [-3.1, 3.1]) {
    for (const sz of [-2.3, 2.3]) {
      g.add(box(0.14, 3.6, 0.14, matsRef.red, sx, 1.85, sz));
    }
  }
  const r1 = box(7.2, 0.12, 2.9, matsRef.roof, 0, 3.82, -1.2);
  r1.rotation.x = 0.34;
  const r2 = box(7.2, 0.12, 2.9, matsRef.roof, 0, 3.82, 1.2);
  r2.rotation.x = -0.34;
  g.add(r1, r2);
  g.add(box(7.3, 0.12, 0.14, matsRef.red, 0, 4.24, 0));

  // baranda perimetral real: pasamanos superior rojo y postes verticales verde oscuro (fotos_2.jpg)
  for (const sz of [-2.3, 2.3]) {
    g.add(box(6.3, 0.08, 0.08, matsRef.red, 0, 0.92, sz));
    for (let i = -3; i <= 3; i++) {
      g.add(box(0.07, 0.88, 0.07, i % 2 === 0 ? matsRef.red : matsRef.greenDeep, i * 0.95, 0.48, sz));
    }
  }
  for (const sx of [-3.1, 3.1]) {
    g.add(box(0.08, 0.08, 4.6, matsRef.red, sx, 0.92, 0));
  }

  // aviso pequeño «PROHIBIDO EL PASO» en la columna frontal derecha
  const proh = label("PROHIBIDO", 0.56, 0.42, {
    w: 256, h: 192, bg: "#f5f4ef", fg: "#1e3a6e",
    font: "900 40px 'Segoe UI', Arial", sub: "EL PASO", subColor: "#c0392b", border: "#1e3a6e",
  });
  proh.position.set(3.1, 1.18, 2.39);
  g.add(proh);

  // escultura del Troll sobre pedestal oscuro con placa CVG Venalum
  const troll = new THREE.Group();
  troll.position.set(0, 0.14, 0);
  troll.add(box(1.25, 0.46, 1.1, matsRef.black, 0, 0.23, 0));
  const plaque = label("CVG venalum", 0.72, 0.18, { w: 256, h: 64, bg: "transparent", fg: "#f2efe4", font: "700 34px Georgia, serif" });
  plaque.position.set(0, 0.26, 0.56);
  troll.add(plaque);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0x8f6243, roughness: 0.86 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.92 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x241913, roughness: 0.95 });

  for (const side of [-1, 1]) {
    troll.add(cyl(0.22, 0.26, 0.62, 8, skinMat, side * 0.3, 0.74, 0));
    troll.add(sphere(0.25, skinMat, side * 0.32, 0.5, 0.12, 8, 6));
  }
  const belly = sphere(0.68, shortsMat, 0, 1.24, 0, 12, 10);
  belly.scale.set(1.05, 0.95, 0.92);
  troll.add(belly);
  const chest = sphere(0.62, skinMat, 0, 1.62, 0.04, 12, 10);
  troll.add(chest);
  for (const side of [-1, 1]) {
    const arm = cyl(0.17, 0.2, 0.95, 8, skinMat, side * 0.72, 1.48, 0.08);
    arm.rotation.z = side * 0.25;
    troll.add(arm);
  }
  troll.add(sphere(0.58, skinMat, 0, 2.34, 0.06, 14, 12));
  const nose = sphere(0.27, skinMat, 0, 2.28, 0.58, 10, 8);
  nose.scale.set(0.95, 1.05, 1.35);
  troll.add(nose);
  for (const ex of [-0.22, 0.22]) {
    troll.add(sphere(0.1, matsRef.white, ex, 2.46, 0.52, 8, 6));
    troll.add(sphere(0.05, matsRef.black, ex, 2.46, 0.6, 6, 5));
  }
  // melena despeinada característica del Troll
  const crownHair = sphere(0.62, hairMat, 0, 2.52, -0.04, 12, 10);
  crownHair.scale.set(1.08, 0.86, 1.08);
  troll.add(crownHair);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const lock = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.58, 5), hairMat);
    lock.position.set(Math.cos(a) * 0.55, 2.42, Math.sin(a) * 0.52 - 0.04);
    lock.rotation.x = PI + Math.sin(a) * 0.25;
    lock.rotation.z = -Math.cos(a) * 0.28;
    troll.add(lock);
  }
  g.add(troll);

  // reflector verde esmeralda real bajo el techo (fotos_2.jpg 8.40.06 PM (1)(4))
  const greenLamp = sphere(0.11, matsRef.bulbGreen, 1.2, 3.35, 1.4, 8, 6);
  g.add(greenLamp);
  glow(g, 1.2, 3.35, 1.4, 2.2, 0x3dff88, 0.85);
  const trollSpot = new THREE.PointLight(0x4aff95, 18, 11, 2);
  trollSpot.position.set(1.0, 3.2, 1.4);
  g.add(trollSpot);

  // cartel rojo en "C" «TROLL» + planta de agave en jardinera junto a la tarima (fotos_3.jpg)
  cFrameSign(g, matsRef.signTroll, 1.65, 1.15, -4.5, 2.5, 0.35);
  const agave = new THREE.Group();
  agave.position.set(-4.3, 0, 3.6);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.95, 4), matsRef.greenLight);
    leaf.position.set(Math.cos(a) * 0.25, 0.38, Math.sin(a) * 0.25);
    leaf.rotation.x = 0.72 + (i % 2) * 0.22;
    leaf.rotation.y = -a;
    agave.add(leaf);
  }
  g.add(agave);

  scene.add(g);
  colliders.push({ x: tx, z: tz, r: 4.4 });
  updaters.push((dt, t) => {
    trollSpot.intensity = 17 + Math.sin(t * 2.1) * 2.5;
  });
  return g;
}

/* ================================================================== */
/*  07 · PISTA DEL TRENCITO, CASETA Y ARCO AÑO NUEVO (06-tren.jpg)     */
/* ================================================================== */

function buildTrain(scene, colliders, updaters) {
  // Pista ovalada Norte-Sur al oeste del corredor (Plano General / IMG_0917)
  const cx = -43.0, cz = 2.0;
  const rx = 5.4, rz = 11.2;

  const pts = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU;
    pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]);
  }
  const curve = makeCurve(pts, true, 0);

  // losa ovalada azul cielo
  const pad = new THREE.Mesh(new THREE.CircleGeometry(1, 48), matsRef.skyBluePad);
  pad.rotation.x = -PI / 2;
  pad.scale.set(rx + 1.8, rz + 1.8, 1);
  pad.position.set(cx, 0.042, cz);
  pad.receiveShadow = true;
  scene.add(pad);

  // isla central de grama verde
  const island = new THREE.Mesh(new THREE.CircleGeometry(1, 40), matsRef.grass);
  island.rotation.x = -PI / 2;
  island.scale.set(rx - 1.4, rz - 1.8, 1);
  island.position.set(cx, 0.055, cz);
  island.receiveShadow = true;
  scene.add(island);

  // cerquita roja y verde con manguera LED alrededor del óvalo
  scene.add(ellipsePicket(cx, cz, rx + 2.05, rz + 2.05, 0.05, 0.26, true));

  // caseta del trencito al norte de la pista (verde y roja con cenefa blanca ondulada, fotos_3.jpg)
  const shed = new THREE.Group();
  shed.position.set(cx - 0.5, 0, cz - rz - 3.6);
  shed.add(box(5.6, 1.1, 3.6, matsRef.red, 0, 0.55, 0));
  shed.add(box(5.6, 1.25, 3.6, matsRef.green, 0, 1.72, 0));
  const shedRoof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.0, 4), matsRef.roof);
  shedRoof.position.y = 2.85;
  shedRoof.rotation.y = PI / 4;
  shed.add(shedRoof);
  shed.add(box(5.9, 0.24, 3.9, matsRef.white, 0, 2.34, 0)); // cenefa blanca
  scene.add(shed);
  colliders.push({ x: cx - 0.5, z: cz - rz - 3.6, r: 3.1 });

  // pequeño túnel rojo sobre la recta oeste de la vía (IMG_0917 fila 3)
  const tunnel = new THREE.Group();
  tunnel.position.set(cx - rx, 0.15, cz + 1.5);
  const archGeo = new THREE.CylinderGeometry(1.15, 1.15, 3.4, 14, 1, true, 0, PI);
  archGeo.rotateZ(PI / 2);
  archGeo.rotateY(PI / 2);
  const tMesh = new THREE.Mesh(archGeo, new THREE.MeshStandardMaterial({ color: 0xa82828, roughness: 0.6, side: THREE.DoubleSide }));
  tMesh.position.y = 0.85;
  tunnel.add(tMesh);
  tunnel.add(box(0.14, 0.9, 3.4, matsRef.greenDeep, -1.12, 0.45, 0));
  tunnel.add(box(0.14, 0.9, 3.4, matsRef.greenDeep, 1.12, 0.45, 0));
  scene.add(tunnel);

  // chupeta gigante de menta inclinada junto a la cerca (06-tren.jpg)
  const candyProp = new THREE.Group();
  candyProp.position.set(cx + rx + 2.3, 0, cz + 4.5);
  const stick = cyl(0.09, 0.09, 1.65, 8, matsRef.white, -0.15, 0.8, 0);
  stick.rotation.z = 0.22;
  candyProp.add(stick);
  const swirl = cyl(0.46, 0.46, 0.12, 20, matsRef.candy, 0.12, 1.52, 0.08);
  swirl.rotation.x = PI / 2;
  candyProp.add(swirl);
  scene.add(candyProp);

  // rieles y durmientes
  for (const off of [-0.46, 0.46]) {
    const railPts = [];
    for (let i = 0; i < 80; i++) {
      const t = i / 80;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      railPts.push(new THREE.Vector3(p.x - tan.z * off, 0.16, p.z + tan.x * off));
    }
    const rail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts, true), 150, 0.04, 5, true),
      matsRef.metal
    );
    scene.add(rail);
  }
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(1.35, 0.06, 0.16), matsRef.woodDark, 68);
  const sd = new THREE.Object3D();
  for (let i = 0; i < 68; i++) {
    const t = i / 68;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    sd.position.set(p.x, 0.1, p.z);
    sd.rotation.set(0, Math.atan2(-tan.z, tan.x), 0);
    sd.updateMatrix();
    sleepers.setMatrixAt(i, sd.matrix);
  }
  scene.add(sleepers);

  // Locomotora roja/negra + 3 vagones abiertos crema/rojo (fotos_3.jpg 8.40.07 PM (5)(6))
  const train = new THREE.Group();
  const loco = new THREE.Group();
  const boiler = cyl(0.38, 0.38, 1.8, 12, matsRef.red, 0.25, 0.78, 0);
  boiler.rotation.z = PI / 2;
  loco.add(boiler);
  loco.add(box(1.1, 1.2, 1.15, matsRef.red, -0.95, 0.98, 0));
  loco.add(box(1.25, 0.1, 1.28, matsRef.black, -0.95, 1.62, 0));
  loco.add(box(2.3, 0.22, 1.2, matsRef.black, -0.1, 0.38, 0));
  loco.add(cyl(0.12, 0.16, 0.68, 10, matsRef.black, 0.85, 1.38, 0));
  loco.add(sphere(0.12, matsRef.lampGlass, 1.18, 0.82, 0, 8, 6));
  glow(loco, 1.28, 0.82, 0, 1.3, 0xffe6b0, 0.85);

  const wheels = [];
  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.12, 10);
  wheelGeo.rotateX(PI / 2);
  for (const wx of [-0.85, 0.0, 0.78]) {
    for (const wz of [-0.58, 0.58]) {
      const w = new THREE.Mesh(wheelGeo, matsRef.metalDark);
      w.position.set(wx, 0.26, wz);
      loco.add(w);
      wheels.push(w);
    }
  }
  train.add(loco);

  const wagons = [];
  for (let i = 0; i < 3; i++) {
    const wagon = new THREE.Group();
    wagon.add(box(1.55, 0.18, 1.08, matsRef.black, 0, 0.36, 0));
    wagon.add(box(1.48, 0.42, 1.04, matsRef.cream, 0, 0.66, 0));
    wagon.add(box(1.52, 0.1, 1.08, matsRef.red, 0, 0.9, 0));
    for (const bx of [-0.38, 0.38]) {
      wagon.add(box(0.32, 0.08, 0.88, matsRef.woodH, bx, 0.68, 0));
    }
    for (const wx of [-0.48, 0.48]) {
      for (const wz of [-0.52, 0.52]) {
        const w = new THREE.Mesh(wheelGeo, matsRef.metalDark);
        w.scale.setScalar(0.82);
        w.position.set(wx, 0.22, wz);
        wagon.add(w);
        wheels.push(w);
      }
    }
    scene.add(wagon);
    wagons.push(wagon);
  }
  scene.add(train);

  // humo animado
  const smoke = [];
  const smokeMat = matsRef.glow(0xe2e2e2, 0.32);
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Sprite(smokeMat.clone());
    s.visible = false;
    scene.add(s);
    smoke.push({ sprite: s, life: 0 });
  }

  // Arco metálico plateado «FELIZ AÑO NUEVO 2027» con estrella VA inclinada (foto 8.40.07 PM (7))
  const arch = new THREE.Group();
  arch.position.set(-37.5, 0, 9.5);
  arch.rotation.y = 0.12;
  for (const sx of [-5.8, 5.8]) {
    arch.add(cyl(0.09, 0.11, 7.6, 6, matsRef.aluminum, sx - 0.18, 3.8, 0));
    arch.add(cyl(0.09, 0.11, 7.6, 6, matsRef.aluminum, sx + 0.18, 3.8, 0));
    for (let k = 0; k < 7; k++) {
      arch.add(box(0.42, 0.05, 0.05, matsRef.aluminum, sx, 0.9 + k * 1.0, 0));
    }
  }
  // banda arqueada
  const archPts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const x = -5.8 + t * 11.6;
    const y = 7.3 + Math.sin(t * PI) * 1.15;
    archPts.push(new THREE.Vector3(x, y, 0));
  }
  const archTube = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts), 32, 0.14, 6, false),
    matsRef.aluminum
  );
  arch.add(archTube);
  const banner = plane(10.8, 0.98, matsRef.signAnoNuevo, 0, 7.95, 0.16);
  banner.rotation.z = -0.05;
  arch.add(banner);
  const bannerBack = plane(10.8, 0.98, matsRef.signAnoNuevo, 0, 7.95, -0.16);
  bannerBack.rotation.y = PI;
  bannerBack.rotation.z = 0.05;
  arch.add(bannerBack);
  const star = new THREE.Mesh(starGeometry(1.35, 0.56, 0.24, 5), matsRef.aluminum);
  star.position.set(-5.9, 8.2, 0);
  star.rotation.z = 0.22;
  arch.add(star);
  glow(arch, -5.9, 8.2, 0, 3.6, 0xfff0c6, 0.72);
  glow(arch, 0, 8.0, 0.3, 8.5, 0xffe0a4, 0.32);
  scene.add(arch);

  // colisión suave del óvalo del tren (sin bloquear el corredor en x = -35)
  for (const dz of [-8, -4, 0, 4, 8]) {
    colliders.push({ x: cx, z: cz + dz, r: rx + 1.4 });
  }

  let u = 0;
  updaters.push((dt) => {
    u = (u + 0.032 * dt) % 1;
    const p = curve.getPointAt(u);
    const tan = curve.getTangentAt(u);
    train.position.set(p.x, 0.08, p.z);
    train.rotation.y = Math.atan2(-tan.z, tan.x);
    for (const w of wheels) w.rotation.z -= dt * 9;
    wagons.forEach((wagon, i) => {
      const uu = (u - (i + 1) * 0.048 + 1) % 1;
      const wp = curve.getPointAt(uu);
      const wt = curve.getTangentAt(uu);
      wagon.position.set(wp.x, 0.08, wp.z);
      wagon.rotation.y = Math.atan2(-wt.z, wt.x);
    });
    if (Math.random() < 0.42) {
      const sm = smoke.find((s) => s.life <= 0);
      if (sm) {
        sm.life = 1.4;
        sm.sprite.position.set(p.x, 1.65, p.z);
        sm.sprite.visible = true;
      }
    }
    for (const sm of smoke) {
      if (sm.life > 0) {
        sm.life -= dt;
        sm.sprite.position.y += dt * 1.2;
        const k = 1 - sm.life / 1.4;
        sm.sprite.scale.setScalar(0.4 + k * 1.9);
        sm.sprite.material.opacity = 0.28 * (1 - k);
        if (sm.life <= 0) sm.sprite.visible = false;
      }
    }
  });
  return { group: train, curve };
}

/* ================================================================== */
/*  08 · BAÑOS PÚBLICOS Y SERVICIOS (07-banos.jpg)                     */
/* ================================================================== */

function buildBathrooms(scene, colliders) {
  const x = -45.2, z = -22.0;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = PI / 2; // fachada con 3 puertas mirando al corredor este

  // acera perimetral blanca/gris
  g.add(box(8.2, 0.1, 4.4, matsRef.concrete, 0, 0.05, 0.2));
  // mitad inferior roja, mitad superior verde oscuro (07-banos.jpg)
  g.add(box(7.4, 1.15, 3.6, matsRef.red, 0, 0.62, 0));
  g.add(box(7.4, 1.45, 3.6, matsRef.greenDeep, 0, 1.92, 0));
  // techo blanco con alero sobresaliente
  const roof = box(8.3, 0.16, 4.5, matsRef.white, 0, 2.72, 0.15);
  roof.rotation.x = 0.04;
  g.add(roof);
  // tanque de agua azul en el techo
  g.add(cyl(0.75, 0.72, 0.95, 16, matsRef.blue, 1.1, 3.24, -0.2));
  g.add(cyl(0.8, 0.8, 0.1, 16, matsRef.blueDeep, 1.1, 3.74, -0.2));
  // 3 puertas rojas con cartelito blanco sanitario
  for (const dx of [-2.35, 0.35, 2.35]) {
    g.add(box(0.88, 1.95, 0.1, matsRef.redDeep, dx, 1.05, 1.82));
    const icon = label("WC", 0.24, 0.3, { w: 128, h: 160, bg: "#f5f4ef", fg: "#1e3a6e", font: "900 58px 'Segoe UI', Arial" });
    icon.position.set(dx, 1.55, 1.89);
    g.add(icon);
  }
  // bombillo exterior brillante entre puerta izquierda y centro (07-banos.jpg)
  g.add(sphere(0.14, matsRef.lampGlass, -1.15, 2.28, 1.88, 8, 6));
  glow(g, -1.15, 2.28, 2.0, 2.2, 0xfff0c8, 0.82);

  scene.add(g);
  colliders.push({ x, z, r: 4.1 });
  return g;
}

/* ================================================================== */
/*  09 · ENTRADA SECUNDARIA Y CARTEL DE REGLAMENTOS (08-entrada-sec)   */
/* ================================================================== */

function buildSecondaryEntrance(scene, colliders) {
  const x = -52.5, z = -34.0;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = 1.25;

  // pilares bajos de acceso oeste
  for (const sx of [-2.4, 2.4]) {
    g.add(box(0.65, 2.2, 0.65, matsRef.cream, sx, 1.1, 0));
    g.add(box(0.8, 0.24, 0.8, matsRef.red, sx, 2.28, 0));
  }
  // valla oficial REGLAMENTOS sobre un poste central verde oscuro (08-entrada-secundaria.jpg)
  const reg = new THREE.Group();
  reg.position.set(2.2, 0, 3.2);
  reg.rotation.y = -0.5;
  reg.add(box(0.11, 2.35, 0.11, matsRef.greenDeep, 0, 1.17, 0));
  reg.add(box(2.74, 1.72, 0.05, matsRef.metalDark, 0, 2.15, 0));
  reg.add(plane(2.68, 1.66, matsRef.signReglamentos, 0, 2.15, 0.032));
  const regBack = plane(2.68, 1.66, matsRef.signReglamentos, 0, 2.15, -0.032);
  regBack.rotation.y = PI;
  reg.add(regBack);
  g.add(reg);

  scene.add(g);
  colliders.push({ x: x - 1.5, z: z - 1.5, r: 0.9 }, { x: x + 1.2, z: z + 2.4, r: 0.9 });
  return g;
}

/* ================================================================== */
/*  10 · PARQUE INFANTIL NORTE — MADERA (09-parque-madera.jpg)         */
/* ================================================================== */

function buildNorthWoodPlayground(scene, colliders, updaters) {
  const cx = -53.0, cz = -53.0;
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);
  g.rotation.y = 0.55;

  // arenero rectangular con brocal rojo
  g.add(box(12.6, 0.08, 9.2, matsRef.dirt, 0, 0.04, 0));
  g.add(box(12.9, 0.2, 0.2, matsRef.red, 0, 0.1, 4.6));
  g.add(box(12.9, 0.2, 0.2, matsRef.red, 0, 0.1, -4.6));
  g.add(box(0.2, 0.2, 9.2, matsRef.red, -6.35, 0.1, 0));
  g.add(box(0.2, 0.2, 9.2, matsRef.red, 6.35, 0.1, 0));

  const wood = matsRef.woodDark;
  const greenRoof = new THREE.MeshStandardMaterial({ color: 0x2a4e37, roughness: 0.78 });

  const buildWoodTower = (tx) => {
    const t = new THREE.Group();
    t.position.set(tx, 0.08, -0.4);
    for (const sx of [-0.95, 0.95]) {
      for (const sz of [-0.95, 0.95]) {
        t.add(box(0.15, 2.6, 0.15, wood, sx, 1.3, sz));
      }
    }
    t.add(box(2.05, 0.12, 2.05, wood, 0, 1.42, 0));
    // techo verde empinado a dos aguas (09-parque-madera.jpg)
    const r1 = box(2.3, 0.1, 1.55, greenRoof, 0, 3.05, -0.52);
    r1.rotation.x = 0.72;
    const r2 = box(2.3, 0.1, 1.55, greenRoof, 0, 3.05, 0.52);
    r2.rotation.x = -0.72;
    t.add(r1, r2);
    // escalera inclinada de madera al frente
    for (let s = 0; s < 5; s++) {
      t.add(box(0.95, 0.07, 0.24, wood, 0, 0.28 + s * 0.26, 2.0 - s * 0.24));
    }
    const stringerL = box(0.09, 1.75, 0.12, wood, -0.48, 0.78, 1.52);
    stringerL.rotation.x = -0.68;
    const stringerR = stringerL.clone();
    stringerR.position.x = 0.48;
    t.add(stringerL, stringerR);
    return t;
  };
  g.add(buildWoodTower(-3.0), buildWoodTower(0.8));

  // puente con baranda tupida de listones verticales de madera (09-parque-madera.jpg)
  g.add(box(2.1, 0.1, 1.2, wood, -1.1, 1.5, -0.4));
  for (const sz of [-0.95, 0.15]) {
    g.add(box(2.1, 0.08, 0.08, wood, -1.1, 2.32, sz));
    for (let i = -4; i <= 4; i++) {
      g.add(box(0.12, 0.78, 0.04, wood, -1.1 + i * 0.22, 1.92, sz));
    }
  }

  // toboganes tubulares/acanalados verdes (09-parque-madera.jpg)
  const slideMat = new THREE.MeshStandardMaterial({ color: 0x1e8255, roughness: 0.42 });
  const tubeSlide = cyl(0.38, 0.38, 2.9, 12, slideMat, -1.8, 0.85, -1.9);
  tubeSlide.rotation.x = 0.85;
  tubeSlide.rotation.z = -0.25;
  g.add(tubeSlide);
  const chuteSlide = box(0.75, 0.12, 2.8, slideMat, 1.6, 0.82, -1.85);
  chuteSlide.rotation.x = 0.56;
  g.add(chuteSlide);

  // pórtico lateral de madera «CVG venalum» con columpio góndola doble (09-parque-madera.jpg)
  const frame = new THREE.Group();
  frame.position.set(3.4, 0.08, -0.4);
  frame.add(box(3.2, 0.16, 0.16, wood, 0, 2.52, 0));
  frame.add(box(0.15, 2.55, 0.15, wood, 1.5, 1.27, -0.45));
  frame.add(box(0.15, 2.55, 0.15, wood, 1.5, 1.27, 0.45));
  const cvg = label("CVG venalum", 1.1, 0.22, { w: 384, h: 80, bg: "#2b2f33", fg: "#f2efe6", font: "700 40px 'Segoe UI', Arial" });
  cvg.position.set(0.2, 2.52, 0.1);
  frame.add(cvg);

  const gondola = new THREE.Group();
  gondola.position.set(0.15, 2.48, 0);
  for (const sx of [-0.45, 0.45]) {
    for (const sz of [-0.35, 0.35]) {
      const rod = cyl(0.018, 0.018, 1.65, 5, matsRef.yellow, sx, -0.82, sz);
      gondola.add(rod);
    }
  }
  gondola.add(box(1.05, 0.06, 0.9, matsRef.metalDark, 0, -1.65, 0));
  for (const sz of [-0.36, 0.36]) {
    gondola.add(box(0.98, 0.36, 0.06, matsRef.red, 0, -1.42, sz));
  }
  frame.add(gondola);
  g.add(frame);

  scene.add(g);
  colliders.push(
    { x: cx - 2.5, z: cz, r: 2.6 },
    { x: cx + 1.5, z: cz, r: 2.8 }
  );
  updaters.push((dt, t) => {
    gondola.rotation.x = Math.sin(t * 1.6) * 0.22;
  });
  return g;
}

/* ================================================================== */
/*  11 · ZONA DE COLUMPIOS Y CALISTENIA (10-columpios.jpg / fotos_1)   */
/* ================================================================== */

function buildSwingsAndFitness(scene, colliders, updaters) {
  const cx = -40.5, cz = -73.0;
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);
  g.rotation.y = 0.4;

  // explanada de arena rojiza con brocal rojo
  const sand = new THREE.Mesh(new THREE.CircleGeometry(8.2, 32), matsRef.dirt);
  sand.rotation.x = -PI / 2;
  sand.position.y = 0.04;
  sand.receiveShadow = true;
  g.add(sand);
  const curb = new THREE.Mesh(new THREE.RingGeometry(8.05, 8.35, 36), matsRef.red);
  curb.rotation.x = -PI / 2;
  curb.position.y = 0.055;
  g.add(curb);

  // 1) Estructura trepadora verde en doble riel en forma de M/onda con arcos altos (10-columpios.jpg)
  const wave = new THREE.Group();
  wave.position.set(-1.2, 0.05, 1.4);
  const greenPipe = matsRef.greenDeep;
  const waveProfile = [
    [-3.6, 0.05], [-2.2, 1.55], [-1.5, 1.55], [0, 0.58], [1.5, 1.55], [2.2, 1.55], [3.6, 0.05],
  ];
  for (const sz of [-0.24, 0.24]) {
    const pts = waveProfile.map(([px, py]) => new THREE.Vector3(px, py, sz));
    const rail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.25), 48, 0.045, 6),
      greenPipe
    );
    rail.castShadow = true;
    wave.add(rail);
  }
  // peldaños transversales
  const curveRef = new THREE.CatmullRomCurve3(waveProfile.map(([px, py]) => new THREE.Vector3(px, py, 0)));
  for (let i = 1; i < 18; i++) {
    const p = curveRef.getPointAt(i / 18);
    const rung = cyl(0.03, 0.03, 0.48, 5, greenPipe, p.x, p.y, 0);
    rung.rotation.x = PI / 2;
    wave.add(rung);
  }
  // postes verticales con arcos redondeados altos en los picos y centro (10-columpios.jpg)
  for (const [px, archH] of [[-1.85, 2.75], [0, 1.68], [1.85, 2.75]]) {
    for (const sz of [-0.26, 0.26]) {
      wave.add(cyl(0.045, 0.045, archH, 6, greenPipe, px, archH / 2, sz));
    }
    const topLoop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 6, 12, PI), greenPipe);
    topLoop.position.set(px, archH, 0);
    topLoop.rotation.y = PI / 2;
    wave.add(topLoop);
  }
  g.add(wave);

  // 2) Pórtico rectangular negro de barras de calistenia (fotos_1.jpg 8.40.04 PM (1)(2))
  const cali = new THREE.Group();
  cali.position.set(2.8, 0.05, -2.4);
  const blackSteel = matsRef.black;
  for (const sx of [-1.7, 1.7]) {
    for (const sz of [-0.55, 0.55]) {
      cali.add(cyl(0.06, 0.06, 2.45, 8, blackSteel, sx, 1.22, sz));
    }
    for (let r = 0; r < 4; r++) {
      const rung = cyl(0.03, 0.03, 1.1, 6, blackSteel, sx, 0.55 + r * 0.48, 0);
      rung.rotation.x = PI / 2;
      cali.add(rung);
    }
  }
  for (const sz of [-0.55, 0.55]) {
    const beam = cyl(0.06, 0.06, 3.4, 8, blackSteel, 0, 2.45, sz);
    beam.rotation.z = PI / 2;
    cali.add(beam);
  }
  for (let i = -3; i <= 3; i++) {
    const bar = cyl(0.03, 0.03, 1.1, 6, blackSteel, i * 0.46, 2.45, 0);
    bar.rotation.x = PI / 2;
    cali.add(bar);
  }
  g.add(cali);

  // 3) Batería de columpios
  const swings = new THREE.Group();
  swings.position.set(-3.4, 0.05, -2.8);
  for (const sx of [-1.7, 1.7]) {
    const l1 = cyl(0.055, 0.055, 2.7, 6, matsRef.greenDeep, sx, 1.3, -0.85);
    l1.rotation.x = 0.3;
    const l2 = cyl(0.055, 0.055, 2.7, 6, matsRef.greenDeep, sx, 1.3, 0.85);
    l2.rotation.x = -0.3;
    swings.add(l1, l2);
  }
  swings.add(cyl(0.06, 0.06, 3.6, 6, matsRef.greenDeep, 0, 2.58, 0).rotateZ(PI / 2));
  const swingPivots = [];
  for (const sx of [-0.85, 0.85]) {
    const piv = new THREE.Group();
    piv.position.set(sx, 2.55, 0);
    piv.add(box(0.02, 1.45, 0.02, matsRef.metal, -0.24, -0.72, 0));
    piv.add(box(0.02, 1.45, 0.02, matsRef.metal, 0.24, -0.72, 0));
    piv.add(box(0.54, 0.05, 0.24, matsRef.red, 0, -1.45, 0));
    swings.add(piv);
    swingPivots.push(piv);
  }
  g.add(swings);

  scene.add(g);
  colliders.push(
    { x: cx - 1.2, z: cz + 1.4, r: 3.2 },
    { x: cx + 2.6, z: cz - 2.3, r: 2.2 },
    { x: cx - 3.2, z: cz - 2.6, r: 2.1 }
  );

  updaters.push((dt, t) => {
    swingPivots[0].rotation.x = Math.sin(t * 1.7) * 0.3;
    swingPivots[1].rotation.x = Math.sin(t * 1.9 + 1.3) * 0.26;
  });
  return g;
}

/* ================================================================== */
/*  12 · EL MOLINO (MIRADOR) (11-molino.jpg / fotos_1 / IMG_0921)      */
/* ================================================================== */

function buildWindmill(scene, colliders, updaters) {
  const cx = -16.0, cz = -92.0;
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);
  g.rotation.y = -0.22; // cara frontal con heladería y aspas mirando hacia el sendero sur-suroeste

  // suave colina mirador y terraza octogonal azul cielo (11-molino.jpg)
  g.add(cyl(10.5, 13.5, 0.65, 28, matsRef.dirt, 0, 0.32, 0));
  const deck = cyl(7.4, 7.8, 0.28, 8, matsRef.skyBluePad, 0, 0.72, 0);
  deck.rotation.y = PI / 8;
  g.add(deck);
  // lengua azul de acceso frontal (11-molino.jpg)
  g.add(box(5.2, 0.14, 4.4, matsRef.skyBluePad, 0, 0.68, 7.6));

  // 1) PLANTA BAJA BLANCA VERTICAL OCTOGONAL (fiel a 11-molino.jpg y IMG_0921)
  const baseY = 0.86;
  const groundH = 2.65;
  const rGround = 4.65;
  const groundFloor = cyl(rGround, rGround, groundH, 8, matsRef.white, 0, baseY + groundH / 2, 0);
  groundFloor.rotation.y = PI / 8;
  g.add(groundFloor);

  // abertura luminosa de la heladería en la cara frontal (+Z) + puertas marrones + cartel HELADOS
  const zFrontGround = rGround * Math.cos(PI / 8);
  g.add(box(1.95, 2.05, 0.16, matsRef.windowWarm, 0, baseY + 1.08, zFrontGround + 0.02));
  g.add(box(1.9, 0.9, 0.24, matsRef.pink, 0, baseY + 0.48, zFrontGround + 0.05)); // mostrador
  g.add(box(1.25, 2.05, 0.14, matsRef.woodDark, -1.65, baseY + 1.08, zFrontGround + 0.04)); // puerta madera izq
  const heladosPoster = label("HELADOS", 1.15, 1.55, {
    w: 320, h: 440, bg: "#f7f5ee", fg: "#235c3b",
    font: "900 54px 'Segoe UI', Arial", sub: "BARQUILLAS · CAFÉ", subColor: "#c0392b", border: "#235c3b",
  });
  heladosPoster.position.set(1.65, baseY + 1.25, zFrontGround + 0.09);
  g.add(heladosPoster);
  glow(g, 0, baseY + 1.3, zFrontGround + 0.4, 3.6, 0xffd699, 0.52);

  // ventanas cuadradas marrones en las demás caras de la planta baja blanca (IMG_0921)
  for (let f = 1; f < 8; f++) {
    const a = (f / 8) * TAU;
    const wx = Math.sin(a) * (zFrontGround + 0.03);
    const wz = Math.cos(a) * (zFrontGround + 0.03);
    const win = box(0.95, 0.95, 0.08, matsRef.woodDark, wx, baseY + 1.4, wz);
    win.rotation.y = a;
    g.add(win);
  }

  // mesitas cuadradas de madera con 4 banquitos frente a la heladería (11-molino.jpg)
  for (const tx of [-1.45, 1.45]) {
    const tbl = new THREE.Group();
    tbl.position.set(tx, 0.86, zFrontGround + 1.85);
    tbl.add(box(0.85, 0.07, 0.85, matsRef.woodH, 0, 0.68, 0));
    tbl.add(box(0.1, 0.66, 0.1, matsRef.woodDark, -0.32, 0.33, -0.32));
    tbl.add(box(0.1, 0.66, 0.1, matsRef.woodDark, 0.32, 0.33, -0.32));
    tbl.add(box(0.1, 0.66, 0.1, matsRef.woodDark, -0.32, 0.33, 0.32));
    tbl.add(box(0.1, 0.66, 0.1, matsRef.woodDark, 0.32, 0.33, 0.32));
    for (const [sx, sz] of [[-0.68, 0], [0.68, 0], [0, -0.68], [0, 0.68]]) {
      tbl.add(box(0.36, 0.42, 0.36, matsRef.woodH, sx, 0.21, sz));
    }
    g.add(tbl);
  }

  // 2) TORRE TRONCOCÓNICA OCTOGONAL EN TEJAS TERRACOTA + 8 NERVADURAS BLANCAS (sin bandas horizontales falsas)
  const yTower0 = baseY + groundH; // 3.51
  const towerH = 9.4;
  const yTower1 = yTower0 + towerH; // 12.91
  const rBot = 4.95; // ligero vuelo sobre la planta baja blanca tal como en 11-molino.jpg
  const rTop = 3.25;

  // alero inferior de tejas
  const skirt = cyl(rBot, rBot + 0.12, 0.22, 8, matsRef.terracottaTiles, 0, yTower0 + 0.1, 0);
  skirt.rotation.y = PI / 8;
  g.add(skirt);

  const tower = cyl(rTop, rBot, towerH, 8, matsRef.terracottaTiles, 0, yTower0 + towerH / 2, 0);
  tower.rotation.y = PI / 8;
  tower.castShadow = true;
  g.add(tower);

  const upVec = new THREE.Vector3(0, 1, 0);
  const radiusAt = (y) => rBot + ((y - yTower0) / towerH) * (rTop - rBot);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + PI / 8;
    const p0 = new THREE.Vector3(Math.sin(a) * (rBot + 0.03), yTower0 + 0.15, Math.cos(a) * (rBot + 0.03));
    const p1 = new THREE.Vector3(Math.sin(a) * (rTop + 0.03), yTower1, Math.cos(a) * (rTop + 0.03));
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const dir = p1.clone().sub(p0);
    const rib = box(0.22, dir.length(), 0.18, matsRef.cream, 0, 0, 0);
    rib.position.copy(mid);
    rib.quaternion.setFromUnitVectors(upVec, dir.normalize());
    g.add(rib);
  }

  // ventanas reales con marco blanco y vidrio oscuro en las caras visibles (3 abajo, 2 medio, 1 arriba por cara)
  const slopeTilt = -Math.atan2((rBot - rTop) * Math.cos(PI / 8), towerH);
  const rows = [
    { y: yTower0 + 2.1, fracs: [-0.62, 0, 0.62] },
    { y: yTower0 + 5.1, fracs: [-0.38, 0.38] },
    { y: yTower0 + 7.6, fracs: [0] },
  ];
  for (const faceIdx of [0, 1, 7, 2, 6]) {
    const faceAngle = (faceIdx / 8) * TAU;
    const faceGroup = new THREE.Group();
    faceGroup.rotation.y = faceAngle;
    for (const r of rows) {
      const rad = radiusAt(r.y) * Math.cos(PI / 8);
      const halfW = radiusAt(r.y) * Math.sin(PI / 8);
      for (const fr of r.fracs) {
        const win = new THREE.Group();
        win.position.set(fr * halfW, r.y, rad + 0.03);
        win.rotation.x = slopeTilt;
        win.add(box(0.58, 0.84, 0.06, matsRef.white, 0, 0, 0));
        win.add(box(0.44, 0.7, 0.07, matsRef.black, 0, 0, 0.015));
        faceGroup.add(win);
      }
    }
    g.add(faceGroup);
  }

  // 3) CÚPULA NEGRA HOLANDESA FACETADA + REFLECTORES LED BAJO ALERO + LOGO LUMINOSO «VA»
  const capGroup = new THREE.Group();
  capGroup.position.y = yTower1;
  const capLower = cyl(3.75, 3.45, 1.05, 8, matsRef.black, 0, 0.52, 0);
  capLower.rotation.y = PI / 8;
  const capUpper = cyl(1.65, 3.75, 1.35, 8, matsRef.black, 0, 1.72, 0);
  capUpper.rotation.y = PI / 8;
  capGroup.add(capLower, capUpper);

  // reflectores blancos bajo la cúpula (11-molino.jpg)
  for (const fx of [-1.45, 1.45]) {
    capGroup.add(box(0.52, 0.1, 0.24, matsRef.lampGlass, fx, 0.04, 3.18));
    glow(capGroup, fx, 0.0, 3.3, 1.9, 0xfff5e0, 0.78);
  }
  // emblema blanco luminoso «VA» (CVG Venalum) en el frente de la cúpula negra
  const vaLogo = label("VA", 1.55, 0.9, {
    w: 320, h: 192, bg: "transparent", fg: "#ffffff", font: "900 138px 'Segoe UI', Arial",
  });
  vaLogo.position.set(0, 1.38, 3.16);
  vaLogo.rotation.x = -0.58;
  capGroup.add(vaLogo);
  glow(capGroup, 0, 1.38, 3.3, 2.2, 0xfff4d4, 0.65);
  g.add(capGroup);

  // 4) CUATRO ASPAS BLANCAS RETICULADAS CON LUCES CÁLIDAS Y PUNTAS DE COLOR (AZUL / ÁMBAR / ROJO)
  const hub = new THREE.Group();
  hub.position.set(0, yTower1 + 0.95, 3.65);
  hub.rotation.x = -0.08;
  hub.add(cyl(0.32, 0.38, 0.7, 10, matsRef.black, 0, 0, 0).rotateX(PI / 2));

  const blades = new THREE.Group();
  blades.rotation.z = PI / 5;
  const tipColors = [
    { mat: new THREE.MeshBasicMaterial({ color: 0x3b88ff, toneMapped: false }), hex: 0x3b88ff },
    { mat: new THREE.MeshBasicMaterial({ color: 0xffaa33, toneMapped: false }), hex: 0xffaa33 },
    { mat: new THREE.MeshBasicMaterial({ color: 0xff4433, toneMapped: false }), hex: 0xff4433 },
    { mat: new THREE.MeshBasicMaterial({ color: 0xffe49a, toneMapped: false }), hex: 0xffe49a },
  ];

  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * PI) / 2;
    const len = 6.9;
    // mástil central blanco y entramado reticulado blanco (11-molino.jpg)
    blade.add(box(0.16, len, 0.14, matsRef.white, 0, len / 2, 0));
    blade.add(box(0.09, len - 0.8, 0.08, matsRef.white, -0.52, len / 2 + 0.3, 0));
    blade.add(box(0.09, len - 0.8, 0.08, matsRef.white, 0.52, len / 2 + 0.3, 0));
    for (let k = 0; k < 12; k++) {
      const ry = 0.9 + (k / 11) * (len - 1.0);
      blade.add(box(1.08, 0.06, 0.07, matsRef.white, 0, ry, 0));
    }
    // bombillos cálidos en los bordes y punta de color luminoso (fotos_1.jpg / IMG_0921)
    const bulbGeo = new THREE.SphereGeometry(0.055, 4, 4);
    const warmBulbs = new THREE.InstancedMesh(bulbGeo, matsRef.bulbWarm, 26);
    const tipBulbs = new THREE.InstancedMesh(bulbGeo, tipColors[i].mat, 10);
    const bdd = new THREE.Object3D();
    let wi = 0, ti = 0;
    for (let k = 0; k < 18; k++) {
      const ry = 1.0 + (k / 17) * (len - 1.05);
      for (const sx of [-0.54, 0.54]) {
        bdd.position.set(sx, ry, 0.08);
        bdd.updateMatrix();
        if (k >= 13) {
          if (ti < 10) tipBulbs.setMatrixAt(ti++, bdd.matrix);
        } else if (wi < 26) {
          warmBulbs.setMatrixAt(wi++, bdd.matrix);
        }
      }
    }
    warmBulbs.count = wi;
    tipBulbs.count = ti;
    blade.add(warmBulbs, tipBulbs);
    glow(blade, 0, len * 0.52, 0.25, 2.8, 0xffd9a0, 0.22);
    glow(blade, 0, len - 0.45, 0.3, 2.3, tipColors[i].hex, 0.72);
    blades.add(blade);
  }
  hub.add(blades);
  g.add(hub);

  // cartel rojo en "C" «MOLINO DE VIENTO» a la derecha y papelera roja a la izquierda (11-molino.jpg)
  cFrameSign(g, matsRef.signMolino, 1.35, 0.88, 3.6, 8.2, -0.3);

  const pl = new THREE.PointLight(0xffd29a, 58, 38, 1.7);
  pl.position.set(0, 6.5, 8.5);
  g.add(pl);

  scene.add(g);
  colliders.push({ x: cx, z: cz, r: 5.8 });

  updaters.push((dt, t) => {
    blades.rotation.z = PI / 5 + t * 0.38;
  });
  return { group: g, light: pl };
}

/* ================================================================== */
/*  Ambientación general: vehículos, partículas, visitantes y beacons  */
/* ================================================================== */

function buildCars(scene, updaters) {
  const cars = [];
  const defs = [
    { curve: makeCurve([[-73, -52], [-65, -14], [-55, 28], [-44, 70], [-34, 104]], false, 0.05), color: 0x2d5f9a, speed: 0.013, offset: 0.12, flip: false },
    { curve: makeCurve([[-70, -52], [-62, -14], [-52, 28], [-41, 70], [-31, 104]], false, 0.05), color: 0xb23535, speed: 0.01, offset: 0.58, flip: true },
    { curve: makeCurve([[-88, -48], [-68, -74], [-42, -101], [-14, -120]], false, 0.05), color: 0xd9a441, speed: 0.014, offset: 0.32, flip: false },
  ];
  for (const def of defs) {
    const car = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.42, metalness: 0.32 });
    car.add(box(3.5, 0.62, 1.65, bodyMat, 0, 0.52, 0));
    car.add(box(1.85, 0.56, 1.45, bodyMat, -0.15, 1.08, 0));
    car.add(box(1.65, 0.42, 1.38, matsRef.windowCool, -0.15, 1.1, 0));
    for (const [wx, wz] of [[-1.15, 0.82], [1.15, 0.82], [-1.15, -0.82], [1.15, -0.82]]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 10), matsRef.metalDark);
      w.rotation.x = PI / 2;
      w.position.set(wx, 0.3, wz);
      car.add(w);
    }
    glow(car, 1.88, 0.56, 0.52, 1.1, 0xffe6b0, 0.7);
    glow(car, 1.88, 0.56, -0.52, 1.1, 0xffe6b0, 0.7);
    scene.add(car);
    cars.push({ group: car, ...def });
  }
  updaters.push((dt, t) => {
    for (const c of cars) {
      const rawU = (c.offset + t * c.speed) % 1;
      const u = c.flip ? 1 - rawU : rawU;
      const p = c.curve.getPointAt(u);
      const tan = c.curve.getTangentAt(u);
      c.group.position.set(p.x, 0, p.z);
      c.group.rotation.y = Math.atan2(-tan.z, tan.x) + (c.flip ? PI : 0);
    }
  });
}

function buildWalkers(scene, updaters) {
  const routes = [
    { pts: [[-30, 37], [-25, 48], [-20, 62], [-14, 77]], speed: 0.025, offset: 0.15, color: 0xc0392b },
    { pts: [[-11, 79], [2, 74], [17, 58], [17, 40], [3, 28], [-26, 35]], speed: 0.015, offset: 0.42, color: 0x2d5f9a },
    { pts: [[-31, 33], [-35, 12], [-38, -12], [-46, -30], [-48, -50], [-36, -70], [-20, -86]], speed: 0.012, offset: 0.25, color: 0xd9a441 },
  ];
  const walkers = [];
  routes.forEach((r, i) => {
    const curve = makeCurve(r.pts, false, 0);
    const p1 = person({ shirt: r.color, pants: PANTS[i % PANTS.length], height: 0.98 });
    scene.add(p1.group);
    walkers.push({ curve, speed: r.speed, offset: r.offset, p: p1, phase: i * 1.7 });
  });
  updaters.push((dt, t) => {
    for (const w of walkers) {
      const cycle = (w.offset + t * w.speed) % 2;
      const forward = cycle <= 1;
      const u = forward ? cycle : 2 - cycle;
      const pos = w.curve.getPointAt(u);
      const tan = w.curve.getTangentAt(u);
      const dirX = forward ? tan.x : -tan.x;
      const dirZ = forward ? tan.z : -tan.z;
      w.p.group.position.set(pos.x, 0.04, pos.z);
      w.p.group.rotation.y = Math.atan2(dirX, dirZ);
      const sw = Math.sin(t * 5.6 + w.phase) * 0.55;
      w.p.parts.leftLeg.rotation.x = sw;
      w.p.parts.rightLeg.rotation.x = -sw;
      w.p.parts.leftArm.rotation.x = -sw * 0.75;
      w.p.parts.rightArm.rotation.x = sw * 0.75;
    }
  });
}

function buildAmbientParticles(scene, updaters, tex) {
  const count = 340;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const seed = [];
  for (let i = 0; i < count; i++) {
    pos[i * 3] = -58 + rng.next() * 114;
    pos[i * 3 + 1] = 0.6 + rng.next() * 8.5;
    pos[i * 3 + 2] = -98 + rng.next() * 188;
    seed.push({ phase: rng.next() * TAU, speed: 0.35 + rng.next() * 0.65, baseY: pos[i * 3 + 1] });
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    map: tex.glowWarm,
    color: 0xffe4ad,
    size: 0.34,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  updaters.push((dt, t) => {
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] = seed[i].baseY + Math.sin(t * seed[i].speed + seed[i].phase) * 0.45;
    }
    geo.attributes.position.needsUpdate = true;
  });
}

/* ================================================================== */
/*  Ensamblaje completo del parque                                     */
/* ================================================================== */

export function buildPark(scene, tex, mats) {
  matsRef = mats;
  texRef = tex;
  allGlows.length = 0;
  const colliders = [];
  const updaters = [];
  const lights = [];

  buildEntrance(scene, colliders);
  buildKiosk(scene, colliders);
  buildPhotoZone(scene, colliders, updaters);
  const giant = buildAluminumTree(scene, colliders, updaters);
  lights.push(giant.light);
  buildSouthPlayground(scene, colliders, updaters);
  const troll = buildTroll(scene, colliders, updaters);
  buildTrain(scene, colliders, updaters);
  buildBathrooms(scene, colliders);
  buildSecondaryEntrance(scene, colliders);
  buildNorthWoodPlayground(scene, colliders, updaters);
  buildSwingsAndFitness(scene, colliders, updaters);
  const windmill = buildWindmill(scene, colliders, updaters);
  lights.push(windmill.light);

  buildCars(scene, updaters);
  buildWalkers(scene, updaters);
  buildAmbientParticles(scene, updaters, tex);

  // Cerquitas navideñas rojas y verdes con mangueras LED en ondas y seto (como en IMG_0915 y IMG_0973)
  const festiveSegments = [
    { pts: [[-45.5, 41.2], [-36.0, 39.2]], ledRope: true, hedgeBack: -1 },
    { pts: [[-45.0, 36.6], [-35.2, 34.8]], ledRope: true, hedgeBack: 1 },
    { pts: [[-28.8, 43.0], [-25.0, 53.0], [-21.0, 64.5], [-16.2, 77.5]], ledRope: true, hedgeBack: 1 },
    { pts: [[-34.2, 28.0], [-36.6, 16.0], [-37.8, 6.0]], ledRope: true, hedgeBack: 1 },
    { pts: [[-39.6, -6.0], [-41.8, -16.5]], ledRope: true, hedgeBack: 1 },
  ];
  for (const seg of festiveSegments) {
    scene.add(festivePicketLine(seg.pts, seg));
  }

  // Postes envueltos en luces cálidas a lo largo de los senderos principales
  const spiralPoles = [
    [-42, 40.5], [-34, 39.2], [-27, 45], [-23, 56], [-19, 67], [-16, 76], [-9, 76],
    [-31, 26], [-33, 14], [-34, 1], [-36, -12], [-43, -27],
  ];
  spiralPoles.forEach(([x, z], i) => {
    const p = spiralLightPole(4.5);
    p.position.set(x, 0, z);
    scene.add(p);
    if (i % 3 === 0) {
      const pl = new THREE.PointLight(0xffd89c, 18, 20, 2);
      pl.position.set(x, 4.3, z);
      scene.add(pl);
      lights.push(pl);
    }
  });

  // Postes de caramelo en el circuito sur, Troll, juegos norte y mirador
  const candyPoles = [
    [4, 72], [19, 59], [19, 39], [6, 30], [-14, 31],
    [-51, -43], [-45, -60], [-34, -68], [-27, -80], [-6, -96], [18, -83], [22, -63],
  ];
  candyPoles.forEach(([x, z], i) => {
    const p = candyLightPole();
    p.position.set(x, 0, z);
    scene.add(p);
    if (i % 4 === 0) {
      const pl = new THREE.PointLight(0xffd89c, 15, 19, 2);
      pl.position.set(x, 4.3, z);
      scene.add(pl);
      lights.push(pl);
    }
  });

  // Bancas reales con espaldar a lo largo del recorrido (fuera del centro de la caminería)
  const benchDefs = [
    [-33.5, 40.5, -2.9, "green"],
    [-25.5, 42.5, 1.2, "red"],
    [-16.8, 72.5, -1.3, "green"],
    [5.0, 68.0, -0.8, "red"],
    [21.0, 46.0, -1.7, "green"],
    [-7.5, 28.0, 0.3, "red"],
    [-31.2, 18.0, -1.4, "green"],
    [-33.0, -5.0, -1.4, "red"],
    [-45.8, -46.5, 1.1, "green"],
    [-32.5, -66.5, -0.7, "red"],
    [-24.5, -83.5, 0.8, "red"],
    [10.0, -92.5, -0.5, "green"],
  ];
  for (const [x, z, rot, col] of benchDefs) {
    const b = bench(col);
    b.position.set(x, 0, z);
    b.rotation.y = rot;
    scene.add(b);
    colliders.push({ x, z, r: 0.85 });
  }

  // Papeleras «ENCÉSTALO AQUÍ»
  for (const [x, z, rot] of [
    [-28.5, 40.5, -0.4], [-15.2, 75.0, -1.2], [4.5, 30.2, 0.4],
    [-33.5, 8.5, -1.3], [-45.5, -30.5, 0.8], [-22.5, -86.0, 0.5],
  ]) {
    const bin = litterBin();
    bin.position.set(x, 0, z);
    bin.rotation.y = rot;
    scene.add(bin);
  }

  // Estrellas luminosas colgantes en árboles del Paseo del Árbol y Parque Sur (03-arbol.jpg / fotos_4)
  const starGeo = starGeometry(0.36, 0.16, 0.08, 5);
  for (const [x, z] of [[-19, 73], [-20, 78], [-17, 54], [6, 58], [16, 48], [-28, 30]]) {
    const y = 4.5 + (Math.abs(x + z) % 3) * 0.45;
    const s = new THREE.Mesh(starGeo, matsRef.starGold);
    s.position.set(x, y, z);
    s.rotation.y = x * 0.3;
    scene.add(s);
    glow(scene, x, y, z, 1.25, 0xffe6a8, 0.5);
  }

  // Marcadores 3D de estación estilo videojuego (gema/estrella flotante en el sendero + icono sutil)
  const hotspots = [];
  const beacons = [];
  const beaconStarGeo = starGeometry(0.32, 0.14, 0.1, 5);
  for (const zone of ZONES) {
    const spotX = zone.walkSpot ? zone.walkSpot[0] : zone.pos[0];
    const spotZ = zone.walkSpot ? zone.walkSpot[1] : zone.pos[1];
    const bg = new THREE.Group();
    bg.position.set(spotX, 0, spotZ);

    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfff0c2,
      emissive: 0xf0b84c,
      emissiveIntensity: 1.5,
      metalness: 0.4,
      roughness: 0.2,
    });
    const starMesh = new THREE.Mesh(beaconStarGeo, starMat);
    starMesh.position.y = 1.25;
    bg.add(starMesh);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf0c063,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const groundRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.08, 32), ringMat);
    groundRing.rotation.x = -PI / 2;
    groundRing.position.y = 0.075;
    bg.add(groundRing);

    const mat = new THREE.SpriteMaterial({
      map: tex.marker,
      color: 0xffeab3,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      toneMapped: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(zone.pos[0], 5.6, zone.pos[1]);
    sprite.scale.set(1.65, 1.65, 1);
    sprite.userData.zoneId = zone.id;
    scene.add(sprite);
    scene.add(bg);

    hotspots.push(sprite);
    beacons.push({ zoneId: zone.id, starMesh, starMat, groundRing, ringMat, sprite, mat, discovered: false });
  }

  const markDiscovered = (zoneId) => {
    const b = beacons.find((item) => item.zoneId === zoneId);
    if (!b || b.discovered) return false;
    b.discovered = true;
    b.starMat.color.set(0xb8ffe0);
    b.starMat.emissive.set(0x3ad68e);
    b.ringMat.color.set(0x6bf0b5);
    b.mat.color.set(0x9effd4);
    return true;
  };

  const setNightMode = (night) => {
    for (const l of lights) {
      if (!l.userData.base) l.userData.base = l.intensity;
      l.intensity = night ? l.userData.base : l.userData.base * 0.25;
    }
    for (const s of allGlows) {
      s.material.opacity = night ? s.userData.baseOpacity : s.userData.baseOpacity * 0.2;
    }
  };

  const update = (dt, t) => {
    for (const u of updaters) u(dt, t);
    for (const b of beacons) {
      b.starMesh.rotation.y = t * 1.3 + b.sprite.position.x;
      b.starMesh.position.y = 1.22 + Math.sin(t * 2.1 + b.sprite.position.x) * 0.16;
      const pulse = 0.9 + Math.sin(t * 2.2 + b.sprite.position.z) * 0.1;
      b.sprite.scale.set(1.65 * pulse, 1.65 * pulse, 1);
      b.groundRing.scale.setScalar(0.94 + Math.sin(t * 2.5 + b.sprite.position.x) * 0.08);
    }
  };

  return {
    colliders,
    hotspots,
    lights,
    update,
    setNightMode,
    markDiscovered,
    troll,
    windmill,
    giant,
  };
}

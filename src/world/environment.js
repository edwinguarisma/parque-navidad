/* =========================================================================
   Entorno 3D: cielo, terreno, avenidas, Bosque Central, Plaza de las Banderas,
   senderos con paños de concreto/ladrillo, vegetación e iluminación.
   ========================================================================= */
import * as THREE from "../../vendor/three.module.js";
import { createCanvas, makeRng, clamp, lerp } from "../core/utils.js";
import { ZONES } from "../data/zones.js";
import {
  PARK_BOUNDARY,
  ROADS,
  PATHS,
  PLAZAS,
  RESERVED,
  CENTRAL_FOREST_BOX,
} from "./layout.js";

const rng = makeRng(9137);

/* ------------------------------------------------------------------ */
/*  Cinta a lo largo de una curva (caminos, calles, aceras)            */
/* ------------------------------------------------------------------ */
export function makeCurve(points, closed = false, y = 0) {
  const pts = points.map(([x, z]) => new THREE.Vector3(x, y, z));
  return new THREE.CatmullRomCurve3(pts, closed, "catmullrom", 0.35);
}

export function makeRibbon(curve, width, segments = 160, y = 0.02, uvScale = 0.5, lateralOffset = 0) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const len = curve.getLength();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const nx = -tan.z;
    const nz = tan.x;
    const cx = p.x + nx * lateralOffset;
    const cz = p.z + nz * lateralOffset;
    const half = width / 2;
    positions.push(cx + nx * half, y, cz + nz * half);
    positions.push(cx - nx * half, y, cz - nz * half);
    const u = (t * len) / uvScale;
    uvs.push(u, 1, u, 0);
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function flatShapeGeometry(poly) {
  const shape = new THREE.Shape();
  poly.forEach(([x, z], i) => (i === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z)));
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/* ------------------------------------------------------------------ */
/*  Cielo                                                              */
/* ------------------------------------------------------------------ */

const SKY_NIGHT = {
  top: new THREE.Color("#081026"),
  mid: new THREE.Color("#223a68"),
  horizon: new THREE.Color("#9e5f4d"),
  glow: new THREE.Color("#ff9d63"),
};
const SKY_DAY = {
  top: new THREE.Color("#3c7ec2"),
  mid: new THREE.Color("#8ec1e6"),
  horizon: new THREE.Color("#f0cd9e"),
  glow: new THREE.Color("#ffd89a"),
};

function buildSky(scene, tex) {
  const uniforms = {
    uTop: { value: SKY_NIGHT.top.clone() },
    uMid: { value: SKY_NIGHT.mid.clone() },
    uHorizon: { value: SKY_NIGHT.horizon.clone() },
    uGlow: { value: SKY_NIGHT.glow.clone() },
    uSunDir: { value: new THREE.Vector3(-0.55, 0.16, 0.82).normalize() },
    uNight: { value: 1 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uGlow;
      uniform vec3 uSunDir; uniform float uNight;
      varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, -0.15, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.17, h));
        col = mix(col, uTop, smoothstep(0.14, 0.78, h));
        float sun = max(dot(d, normalize(uSunDir)), 0.0);
        col += uGlow * pow(sun, 22.0) * 0.52;
        col += uGlow * pow(sun, 4.0) * 0.10;
        col += uGlow * exp(-pow((h - 0.01) * 18.0, 2.0)) * (0.17 + 0.1 * uNight);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(460, 40, 24), material);
  dome.renderOrder = -10;
  scene.add(dome);

  // Estrellas
  const starCount = 850;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const u = rng.next();
    const v = rng.next() * 0.62 + 0.06;
    const theta = u * Math.PI * 2;
    const phi = Math.acos(v);
    const r = 420;
    positions[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    positions[i * 3 + 1] = Math.cos(phi) * r;
    positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    const warm = rng.chance(0.22);
    colors[i * 3] = warm ? 1 : 0.85;
    colors[i * 3 + 1] = warm ? 0.9 : 0.92;
    colors[i * 3 + 2] = warm ? 0.75 : 1;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  sg.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const stars = new THREE.Points(
    sg,
    new THREE.PointsMaterial({
      size: 1.6,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    })
  );
  stars.renderOrder = -9;
  scene.add(stars);

  // Luna
  const moon = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glow,
      color: 0xfff3cf,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      fog: false,
    })
  );
  moon.scale.set(34, 34, 1);
  moon.position.set(-150, 165, -310);
  moon.renderOrder = -8;
  scene.add(moon);

  // Nubes suaves
  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.cloud,
        color: 0x9fb2d6,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      })
    );
    const a = rng.next() * Math.PI * 2;
    const r = 155 + rng.next() * 170;
    s.position.set(Math.cos(a) * r, 48 + rng.next() * 46, Math.sin(a) * r);
    const w = 90 + rng.next() * 130;
    s.scale.set(w, w * 0.42, 1);
    s.userData.speed = 0.35 + rng.next() * 0.65;
    scene.add(s);
    clouds.push(s);
  }

  return { dome, uniforms, stars, clouds, moon, material };
}

/* ------------------------------------------------------------------ */
/*  Vegetación y Bosque Central                                        */
/* ------------------------------------------------------------------ */

function distanceToPath(x, z) {
  let min = Infinity;
  for (const p of PATHS) {
    for (let i = 0; i < p.points.length - 1; i++) {
      const [ax, az] = p.points[i];
      const [bx, bz] = p.points[i + 1];
      const vx = bx - ax, vz = bz - az;
      const wx = x - ax, wz = z - az;
      const t = clamp((wx * vx + wz * vz) / (vx * vx + vz * vz || 1), 0, 1);
      const d = Math.hypot(x - (ax + vx * t), z - (az + vz * t));
      min = Math.min(min, d - p.width / 2);
    }
  }
  for (const pl of PLAZAS) {
    min = Math.min(min, Math.hypot(x - pl.x, z - pl.z) - pl.r);
  }
  return min;
}

function insideBoundary(x, z, margin = 2.5) {
  let inside = false;
  const poly = PARK_BOUNDARY;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1];
    const xj = poly[j][0], zj = poly[j][1];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  if (!inside) return false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const ax = poly[j][0], az = poly[j][1];
    const bx = poly[i][0], bz = poly[i][1];
    const vx = bx - ax, vz = bz - az;
    const t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1);
    if (Math.hypot(x - (ax + vx * t), z - (az + vz * t)) < margin) return false;
  }
  return true;
}

function buildPalm(x, z, h, mats) {
  const palm = new THREE.Group();
  const segs = 4;
  for (let s = 0; s < segs; s++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15 - s * 0.015, 0.19 - s * 0.015, h / segs, 6),
      mats.barkPale
    );
    seg.position.set(Math.sin(s * 0.35) * 0.2, (s + 0.5) * (h / segs), 0);
    seg.rotation.z = -0.05 * s;
    seg.castShadow = true;
    palm.add(seg);
  }
  for (let f = 0; f < 9; f++) {
    const a = (f / 9) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 2.9, 1, 4), mats.palm);
    frond.position.set(Math.sin(a) * 1.15, h + Math.cos(f * 1.7) * 0.18, Math.cos(a) * 1.15);
    frond.rotation.set(-0.55 - rng.next() * 0.28, a, 0.08);
    frond.castShadow = true;
    palm.add(frond);
  }
  palm.position.set(x, 0, z);
  return palm;
}

function buildVegetation(scene, mats) {
  const viewReserved = [];
  for (const z of ZONES) {
    const a = z.camera.pos;
    const b = z.camera.target;
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      viewReserved.push({ x: lerp(a[0], b[0], t), z: lerp(a[2], b[2], t), r: 4.4 });
    }
    viewReserved.push({ x: a[0], z: a[2], r: 5.0 });
  }
  const reservedAll = RESERVED.concat(viewReserved);
  const trees = [];
  const treeColliders = [];

  const canPlaceTree = (x, z, minTreeDist = 4.6) => {
    if (!insideBoundary(x, z, 3.2)) return false;
    if (distanceToPath(x, z) < 2.6) return false;
    for (const r of reservedAll) {
      if (Math.hypot(x - r.x, z - r.z) < r.r + 1.0) return false;
    }
    if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < minTreeDist)) return false;
    return true;
  };

  // 1) Bosque Central / Áreas Verdes (alta densidad fiel al Plano General)
  for (let i = 0; i < 1200 && trees.length < 95; i++) {
    const x = CENTRAL_FOREST_BOX.minX + rng.next() * (CENTRAL_FOREST_BOX.maxX - CENTRAL_FOREST_BOX.minX);
    const z = CENTRAL_FOREST_BOX.minZ + rng.next() * (CENTRAL_FOREST_BOX.maxZ - CENTRAL_FOREST_BOX.minZ);
    // despejar la explanada abierta del mirador norte-este
    if (z < -48 && x > -8) continue;
    if (!canPlaceTree(x, z, 4.1)) continue;
    trees.push({ x, z, h: 7.0 + rng.next() * 5.2, r: 2.1 + rng.next() * 2.1 });
  }

  // 2) Árboles ornamentales alrededor de los senderos y parques
  for (let i = 0; i < 900 && trees.length < 152; i++) {
    const x = -60 + rng.next() * 118;
    const z = -102 + rng.next() * 196;
    // la meseta este del Molino es más despejada (tierra rojiza y palmas)
    if (z < -58 && x > 4 && rng.next() < 0.78) continue;
    if (!canPlaceTree(x, z, 5.4)) continue;
    trees.push({ x, z, h: 5.8 + rng.next() * 4.2, r: 1.7 + rng.next() * 1.7 });
  }

  // Troncos instanciados
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.38, 1, 7);
  trunkGeo.translate(0, 0.5, 0);
  const trunkMesh = new THREE.InstancedMesh(trunkGeo, mats.bark, trees.length);
  trunkMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  const temp = new THREE.Object3D();
  trees.forEach((t, i) => {
    temp.position.set(t.x, 0, t.z);
    temp.scale.set(1, t.h * 0.74, 1);
    temp.rotation.set(0, rng.next() * Math.PI, 0);
    temp.updateMatrix();
    trunkMesh.setMatrixAt(i, temp.matrix);
    treeColliders.push({ x: t.x, z: t.z, r: 0.48 });
  });

  // Copas facetadas orgánicas (como en el proyecto referencia)
  const canopyGeo = new THREE.IcosahedronGeometry(1, 1);
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    flatShading: true,
  });
  const canopy = new THREE.InstancedMesh(canopyGeo, canopyMat, trees.length * 4);
  const dummy = new THREE.Object3D();
  const greens = [0x3d6d38, 0x497b41, 0x335d30, 0x558848, 0x2d532b, 0x4c7942];
  let ci = 0;
  for (const t of trees) {
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + rng.next();
      const rr = k === 0 ? 0 : t.r * 0.36;
      dummy.position.set(
        t.x + Math.cos(a) * rr,
        t.h * (0.72 + (k === 0 ? 0.16 : rng.next() * 0.14)),
        t.z + Math.sin(a) * rr
      );
      dummy.scale.set(
        t.r * (0.68 + rng.next() * 0.24),
        t.r * (0.48 + rng.next() * 0.18),
        t.r * (0.68 + rng.next() * 0.24)
      );
      dummy.rotation.set(rng.next() * 0.5, rng.next() * Math.PI, rng.next() * 0.5);
      dummy.updateMatrix();
      canopy.setMatrixAt(ci, dummy.matrix);
      canopy.setColorAt(
        ci,
        new THREE.Color(greens[Math.floor(rng.next() * greens.length)]).multiplyScalar(0.86 + rng.next() * 0.26)
      );
      ci++;
    }
  }
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  scene.add(trunkMesh, canopy);

  // Palmas tropicales: isla central de Av. Las Américas + sector mirador este + Troll
  const palmSpots = [
    [-69, -38], [-65, -18], [-60, 4], [-55, 24], [-50, 46], [-44, 68], [-38, 90],
    [22, -90], [27, -88], [24, -85], [6, 22], [-6, 29],
  ];
  for (const [px, pz] of palmSpots) {
    const palm = buildPalm(px, pz, 5.2 + rng.next() * 2.4, mats);
    scene.add(palm);
  }

  // Arbustos bajos facetados en áreas verdes (nunca sobre pavimento)
  const bushGeo = new THREE.IcosahedronGeometry(1, 1);
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x2f572f, roughness: 0.92, flatShading: true });
  const bushSpots = [];
  for (let i = 0; i < 600 && bushSpots.length < 110; i++) {
    const x = -56 + rng.next() * 110;
    const z = -98 + rng.next() * 188;
    if (!insideBoundary(x, z, 2.8)) continue;
    if (distanceToPath(x, z) < 2.2) continue;
    if (reservedAll.some((r) => Math.hypot(x - r.x, z - r.z) < r.r * 0.85)) continue;
    bushSpots.push({ x, z });
  }
  const bushes = new THREE.InstancedMesh(bushGeo, bushMat, bushSpots.length);
  bushSpots.forEach((b, i) => {
    dummy.position.set(b.x, 0.32, b.z);
    dummy.scale.set(0.85 + rng.next() * 1.15, 0.48 + rng.next() * 0.45, 0.85 + rng.next() * 1.15);
    dummy.rotation.set(0, rng.next() * Math.PI, 0);
    dummy.updateMatrix();
    bushes.setMatrixAt(i, dummy.matrix);
  });
  bushes.castShadow = true;
  bushes.receiveShadow = true;
  scene.add(bushes);

  // Briznas de hierba estilizadas sobre el césped (estilo referencia, limpio)
  const bladeShape = new THREE.ConeGeometry(0.08, 0.45, 3);
  bladeShape.translate(0, 0.22, 0);
  const grassSpots = [];
  for (let i = 0; i < 1600 && grassSpots.length < 480; i++) {
    const x = -56 + rng.next() * 112;
    const z = -100 + rng.next() * 192;
    if (!insideBoundary(x, z, 2.2)) continue;
    if (distanceToPath(x, z) < 1.6) continue;
    grassSpots.push({ x, z });
  }
  const grassBlades = new THREE.InstancedMesh(
    bladeShape,
    new THREE.MeshStandardMaterial({ color: 0x4f7d3d, roughness: 0.92, flatShading: true }),
    grassSpots.length
  );
  grassSpots.forEach((g, i) => {
    dummy.position.set(g.x, 0, g.z);
    dummy.rotation.set((rng.next() - 0.5) * 0.25, rng.next() * Math.PI * 2, (rng.next() - 0.5) * 0.25);
    const s = 0.7 + rng.next() * 0.9;
    dummy.scale.set(s, s * (0.8 + rng.next() * 0.6), s);
    dummy.updateMatrix();
    grassBlades.setMatrixAt(i, dummy.matrix);
  });
  scene.add(grassBlades);

  return { trees, treeColliders };
}

/* ------------------------------------------------------------------ */
/*  Cerca perimetral, setos y entorno urbano (Plaza de las Banderas)   */
/* ------------------------------------------------------------------ */

function buildPerimeterAndLandmarks(scene, mats, tex) {
  // Cerca ciclón en el borde oeste (Av. Las Américas) y sur (Cuchivero), con aberturas en entradas
  const fenceLines = [
    [[-62, -56], [-56, -16], [-47, 28], [-37, 70], [-27, 99]],
    [[-27, 99], [-6, 98], [22, 90], [46, 70]],
  ];
  const gaps = [
    { x: -45, z: 39, r: 7.5 }, // Entrada Principal
    { x: -53, z: -34, r: 6.5 }, // Entrada Secundaria
  ];
  const postPositions = [];
  const d = new THREE.Object3D();

  for (const line of fenceLines) {
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = line[i];
      const [bx, bz] = line[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      const segs = Math.max(1, Math.round(len / 7));
      for (let s = 0; s < segs; s++) {
        const t0 = s / segs, t1 = (s + 1) / segs;
        const mx = ax + (bx - ax) * ((t0 + t1) / 2);
        const mz = az + (bz - az) * ((t0 + t1) / 2);
        if (gaps.some((g) => Math.hypot(mx - g.x, mz - g.z) < g.r)) continue;
        const px0 = ax + (bx - ax) * t0, pz0 = az + (bz - az) * t0;
        const px1 = ax + (bx - ax) * t1, pz1 = az + (bz - az) * t1;
        const segLen = Math.hypot(px1 - px0, pz1 - pz0);
        const geo = new THREE.PlaneGeometry(segLen, 1.85, 1, 1);
        const mat = mats.fence.clone();
        mat.map = mats.fence.map.clone();
        mat.map.repeat.set(segLen / 1.8, 1.1);
        mat.map.needsUpdate = true;
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set((px0 + px1) / 2, 0.92, (pz0 + pz1) / 2);
        mesh.rotation.y = Math.atan2(px1 - px0, pz1 - pz0) + Math.PI / 2;
        scene.add(mesh);
        postPositions.push([px0, pz0]);
      }
    }
  }
  const posts = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.05, 0.065, 2.0, 5),
    mats.metalDark,
    postPositions.length
  );
  postPositions.forEach(([x, z], i) => {
    d.position.set(x, 1.0, z);
    d.rotation.set(0, 0, 0);
    d.scale.set(1, 1, 1);
    d.updateMatrix();
    posts.setMatrixAt(i, d.matrix);
  });
  scene.add(posts);

  // Estacionamiento diagonal de Av. Guayana junto a El Molino (Plano General)
  const parking = new THREE.Group();
  parking.position.set(-44, 0.025, -90);
  parking.rotation.y = 0.76;
  const lot = new THREE.Mesh(new THREE.PlaneGeometry(34, 9.5), mats.concrete);
  lot.rotation.x = -Math.PI / 2;
  lot.receiveShadow = true;
  parking.add(lot);
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xe6dec8 });
  for (let i = -5; i <= 5; i++) {
    const bay = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 5.2), lineMat);
    bay.rotation.x = -Math.PI / 2;
    bay.rotation.z = 0.35;
    bay.position.set(i * 2.7, 0.01, -1.2);
    parking.add(bay);
  }
  scene.add(parking);

  // Plaza de las Banderas (CVG) en la esquina suroeste (visible en Plano General y fotos)
  const banderas = new THREE.Group();
  banderas.position.set(-64, 0, 96);
  const plazaDisc = new THREE.Mesh(
    new THREE.CircleGeometry(15, 36),
    new THREE.MeshStandardMaterial({ color: 0xc98a6b, roughness: 0.9 })
  );
  plazaDisc.rotation.x = -Math.PI / 2;
  plazaDisc.position.y = 0.03;
  banderas.add(plazaDisc);
  const fountainRim = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.0, 0.55, 28), mats.white);
  fountainRim.position.y = 0.28;
  banderas.add(fountainRim);
  const waterDisc = new THREE.Mesh(
    new THREE.CircleGeometry(5.2, 28),
    new THREE.MeshStandardMaterial({ color: 0x39a4c6, emissive: 0x165e7a, emissiveIntensity: 0.55, roughness: 0.25 })
  );
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = 0.58;
  banderas.add(waterDisc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 9.5, 6), mats.metal);
    pole.position.set(Math.cos(a) * 12, 4.75, Math.sin(a) * 12);
    banderas.add(pole);
  }
  scene.add(banderas);

  // Torres de telecomunicaciones lejanas al suroeste/oeste (visibles en las fotos reales)
  const towerMat = new THREE.MeshStandardMaterial({ color: 0x454e59, metalness: 0.6, roughness: 0.5 });
  for (const [tx, tz, th] of [[-86, 62, 36], [-94, 48, 42], [-88, 78, 32]]) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.55, th, 4, 1, true), towerMat);
    tower.position.set(tx, th / 2, tz);
    scene.add(tower);
    const beacon = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.glowWarm,
        color: 0xff4030,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
    );
    beacon.position.set(tx, th + 0.6, tz);
    beacon.scale.set(2.2, 2.2, 1);
    scene.add(beacon);
  }
}

/* ------------------------------------------------------------------ */
/*  Ciudad alrededor del parque                                        */
/* ------------------------------------------------------------------ */

function buildCity(scene, tex, mats) {
  const bins = { low: [], mid: [], tall: [] };
  const step = 54;
  for (let gx = -290; gx <= 290; gx += step) {
    for (let gz = -310; gz <= 310; gz += step) {
      if (gx > -115 && gx < 105 && gz > -145 && gz < 130) continue;
      if (rng.chance(0.32)) continue;
      const x = gx + (rng.next() - 0.5) * 20;
      const z = gz + (rng.next() - 0.5) * 20;
      if (Math.abs(x) > 310 || Math.abs(z) > 330) continue;
      let h = 4 + Math.pow(rng.next(), 2.3) * 14;
      if (rng.chance(0.07)) h += 12 + rng.next() * 12;
      const w = 8 + rng.next() * 11;
      const d = 8 + rng.next() * 11;
      const rot = (rng.next() - 0.5) * 0.18;
      const bin = h < 10 ? "low" : h < 20 ? "mid" : "tall";
      bins[bin].push({ x, z, h, w, d, rot, tint: 0.7 + rng.next() * 0.45 });
    }
  }

  const makeMaterial = (key, repeat) => {
    const map = tex[key].clone();
    map.repeat.set(repeat[0], repeat[1]);
    map.needsUpdate = true;
    return new THREE.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: 0xffc98a,
      emissiveIntensity: 0.36,
      color: 0x58616e,
      roughness: 0.92,
      metalness: 0.04,
    });
  };
  const matsCity = {
    low: makeMaterial("windowsWarm", [2, 2]),
    mid: makeMaterial("windowsWarm", [2, 4]),
    tall: makeMaterial("windowsCool", [3, 6]),
  };
  const geo = new THREE.BoxGeometry(1, 1, 1);
  geo.translate(0, 0.5, 0);
  const d = new THREE.Object3D();
  for (const key of Object.keys(bins)) {
    const list = bins[key];
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(geo, matsCity[key], list.length);
    list.forEach((b, i) => {
      d.position.set(b.x, 0, b.z);
      d.rotation.set(0, b.rot, 0);
      d.scale.set(b.w, b.h, b.d);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
      mesh.setColorAt(i, new THREE.Color(0xffffff).multiplyScalar(b.tint));
    });
    scene.add(mesh);
  }

  // Alumbrado público de las avenidas
  const polePts = [];
  for (const road of ROADS) {
    const curve = makeCurve(road.points, false, 0);
    const len = curve.getLength();
    const count = Math.max(3, Math.round(len / 22));
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z, nz = tan.x;
      const off = road.width / 2 + 2.2;
      polePts.push({ x: p.x + nx * off, z: p.z + nz * off });
    }
  }
  const poleMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.07, 0.1, 7, 5),
    new THREE.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.6, metalness: 0.4 }),
    polePts.length
  );
  const lampMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.17, 6, 5),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false }),
    polePts.length
  );
  polePts.forEach((p, i) => {
    d.position.set(p.x, 3.5, p.z);
    d.scale.set(1, 1, 1);
    d.rotation.set(0, 0, 0);
    d.updateMatrix();
    poleMesh.setMatrixAt(i, d.matrix);
    d.position.set(p.x, 7.05, p.z);
    d.updateMatrix();
    lampMesh.setMatrixAt(i, d.matrix);
  });
  scene.add(poleMesh, lampMesh);

  return matsCity;
}

/* ------------------------------------------------------------------ */
/*  Iluminación                                                        */
/* ------------------------------------------------------------------ */

function buildLights(scene) {
  const hemi = new THREE.HemisphereLight(0x8ea9d8, 0x3b3a2c, 1.08);
  scene.add(hemi);
  const ambient = new THREE.AmbientLight(0x93a7cc, 0.36);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xffbe86, 2.55);
  sun.position.set(-110, 78, 90);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -135;
  sun.shadow.camera.right = 135;
  sun.shadow.camera.top = 135;
  sun.shadow.camera.bottom = -135;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 420;
  sun.shadow.bias = -0.0007;
  sun.shadow.normalBias = 0.045;
  sun.target.position.set(-12, 0, -6);
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0x8fb8e6, 0.55);
  fill.position.set(80, 52, -80);
  scene.add(fill);
  return { hemi, ambient, sun, fill };
}

/* ------------------------------------------------------------------ */
/*  Entorno completo                                                   */
/* ------------------------------------------------------------------ */

export function createEnvironment(scene, renderer, tex, mats) {
  const sky = buildSky(scene, tex);
  const lights = buildLights(scene);

  // Entorno equirectangular para reflejos PBR (especialmente el Árbol de Aluminio)
  const envCanvas = createCanvas(512, 256);
  const ectx = envCanvas.getContext("2d");
  const eg = ectx.createLinearGradient(0, 0, 0, 256);
  eg.addColorStop(0, "#0c142c");
  eg.addColorStop(0.45, "#283d6a");
  eg.addColorStop(0.58, "#b07258");
  eg.addColorStop(0.66, "#271f1d");
  eg.addColorStop(1, "#0d1014");
  ectx.fillStyle = eg;
  ectx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 10; i++) {
    const x = 30 + rng.next() * 452;
    const y = 140 + rng.next() * 30;
    const g = ectx.createRadialGradient(x, y, 0, x, y, 26 + rng.next() * 34);
    g.addColorStop(0, "rgba(255,225,168,.95)");
    g.addColorStop(1, "rgba(255,190,120,0)");
    ectx.fillStyle = g;
    ectx.fillRect(0, 0, 512, 256);
  }
  const envTex = new THREE.CanvasTexture(envCanvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  scene.environment = envTex;

  scene.fog = new THREE.FogExp2(0x142038, 0.0028);

  // Terreno exterior
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(580, 580), mats.ground);
  outer.rotation.x = -Math.PI / 2;
  outer.position.y = -0.08;
  outer.receiveShadow = true;
  scene.add(outer);

  // Polígono verde del parque
  const park = new THREE.Mesh(flatShapeGeometry(PARK_BOUNDARY), mats.grass);
  park.position.y = 0;
  park.receiveShadow = true;
  scene.add(park);

  // Avenidas perimetrales con aceras reales siguiendo la normal de cada curva
  for (const road of ROADS) {
    const curve = makeCurve(road.points, false, 0.01);
    const mesh = new THREE.Mesh(makeRibbon(curve, road.width, 200, 0.014, 8, 0), mats.road);
    mesh.receiveShadow = true;
    scene.add(mesh);

    // isla divisoria / línea central
    if (road.id === "americas") {
      const median = new THREE.Mesh(makeRibbon(curve, 1.8, 180, 0.032, 6, 0), mats.grass);
      scene.add(median);
    } else {
      const laneMat = new THREE.MeshBasicMaterial({ color: 0xd9d2b8, transparent: true, opacity: 0.52 });
      const laneMesh = new THREE.Mesh(makeRibbon(curve, 0.16, 180, 0.03, 8, 0), laneMat);
      scene.add(laneMesh);
    }

    // aceras a ambos lados
    for (const side of [-1, 1]) {
      const off = side * (road.width / 2 + 1.8);
      const sw = new THREE.Mesh(makeRibbon(curve, 3.2, 160, 0.024, 4, off), mats.concrete);
      sw.receiveShadow = true;
      scene.add(sw);
    }

    // brocal amarillo/negro del lado del parque
    const curbOff = -(road.width / 2 + 0.25);
    const curb = new THREE.Mesh(makeRibbon(curve, 0.45, 180, 0.04, 4, curbOff), mats.curb);
    scene.add(curb);
  }

  // Pasos peatonales (cebras) frente a Entrada Principal y Acceso Oeste
  const zebraMat = new THREE.MeshBasicMaterial({ color: 0xeae4d3, transparent: true, opacity: 0.72 });
  for (const [zx, zz, rot] of [[-54, 37, 0.24], [-63, -24, 0.21]]) {
    const zg = new THREE.Group();
    zg.position.set(zx, 0.035, zz);
    zg.rotation.y = rot;
    for (let k = -4; k <= 4; k++) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 3.8), zebraMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.x = k * 1.3;
      zg.add(stripe);
    }
    scene.add(zg);
  }

  // Caminos internos (con paños de ladrillo en los paseos principales)
  const pathTex = tex.concrete.clone();
  pathTex.repeat.set(1, 1);
  pathTex.needsUpdate = true;
  const pathMat = new THREE.MeshStandardMaterial({ map: pathTex, color: 0xd5cfc0, roughness: 0.93 });

  const brickGridTex = tex.concreteBrick.clone();
  brickGridTex.repeat.set(1, 1);
  brickGridTex.needsUpdate = true;
  const pathBrickGridMat = new THREE.MeshStandardMaterial({ map: brickGridTex, color: 0xdcd5c6, roughness: 0.91 });

  const borderMat = new THREE.MeshStandardMaterial({ map: tex.brick, roughness: 0.9, color: 0xc2977c });
  const paths = [];
  for (const p of PATHS) {
    const curve = makeCurve(p.points, !!p.closed, 0.05);
    const border = new THREE.Mesh(makeRibbon(curve, p.width + 0.95, 180, 0.042, 1.5), borderMat);
    border.receiveShadow = true;
    scene.add(border);
    const mesh = new THREE.Mesh(
      makeRibbon(curve, p.width, 200, 0.055, 2.2),
      p.brickGrid ? pathBrickGridMat : pathMat
    );
    mesh.receiveShadow = true;
    scene.add(mesh);
    paths.push({ id: p.id, curve, width: p.width });
  }

  // Plazas con trama de concreto y franjas de ladrillo
  const plazaTex = tex.concreteBrick.clone();
  plazaTex.repeat.set(4, 4);
  plazaTex.needsUpdate = true;
  const plazaMat = new THREE.MeshStandardMaterial({ map: plazaTex, color: 0xd8d0bd, roughness: 0.91 });
  for (const p of PLAZAS) {
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(p.r, 56), plazaMat);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(p.x, 0.039, p.z);
    plaza.receiveShadow = true;
    scene.add(plaza);
    const ring = new THREE.Mesh(new THREE.RingGeometry(p.r, p.r + 0.75, 64), borderMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(p.x, 0.041, p.z);
    scene.add(ring);
  }

  // Explanadas de tierra rojiza natural en la colina del mirador norte-este (Plano General / IMG_0921)
  const dirtPatches = [
    [12, -78, 19, 12],
    [28, -73, 14, 9],
    [-4, -76, 12, 9],
    [-20, -86, 13, 8],
  ];
  for (const [x, z, rx, rz] of dirtPatches) {
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(1, 26), mats.dirt);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = 0.25;
    mesh.scale.set(rx, rz, 1);
    mesh.position.set(x, 0.025, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  buildPerimeterAndLandmarks(scene, mats, tex);
  const veg = buildVegetation(scene, mats);
  const cityMats = buildCity(scene, tex, mats);

  const setDayMode = (day) => {
    const night = day ? 0 : 1;
    sky.uniforms.uTop.value.copy(SKY_DAY.top).lerp(SKY_NIGHT.top, night);
    sky.uniforms.uMid.value.copy(SKY_DAY.mid).lerp(SKY_NIGHT.mid, night);
    sky.uniforms.uHorizon.value.copy(SKY_DAY.horizon).lerp(SKY_NIGHT.horizon, night);
    sky.uniforms.uGlow.value.copy(SKY_DAY.glow).lerp(SKY_NIGHT.glow, night);
    sky.uniforms.uSunDir.value.set(...(day ? [0.35, 0.62, 0.55] : [-0.55, 0.16, 0.82])).normalize();
    sky.uniforms.uNight.value = night;
    sky.stars.material.opacity = day ? 0 : 0.9;
    sky.moon.material.opacity = day ? 0 : 0.92;
    for (const c of sky.clouds) {
      c.material.opacity = day ? 0.32 : 0.2;
      c.material.color.set(day ? 0xe8eef8 : 0x9fb2d6);
    }
    lights.sun.intensity = day ? 3.7 : 2.5;
    lights.sun.color.set(day ? 0xfff0d2 : 0xffbe86);
    lights.sun.position.set(...(day ? [80, 140, 60] : [-110, 78, 90]));
    lights.hemi.intensity = day ? 1.35 : 1.08;
    lights.hemi.color.set(day ? 0xbcd8f5 : 0x8ea9d8);
    lights.ambient.intensity = day ? 0.46 : 0.36;
    scene.fog.color.set(day ? 0xa9c4d8 : 0x142038);
    scene.fog.density = day ? 0.002 : 0.0028;
    renderer.toneMappingExposure = day ? 1.06 : 1.22;
    for (const key of Object.keys(cityMats)) {
      cityMats[key].emissiveIntensity = day ? 0.1 : 0.48;
    }
  };

  const update = (dt) => {
    for (const c of sky.clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 380) c.position.x = -380;
    }
  };

  return {
    setDayMode,
    update,
    paths,
    trees: veg.trees,
    treeColliders: veg.treeColliders,
    lights,
    cityMats,
  };
}

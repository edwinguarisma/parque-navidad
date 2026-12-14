/* =========================================================================
   Sistema de cámaras y mecánicas de juego (inspirado en el proyecto referencia):
   - 3ª Persona con Pointer Lock (el ratón sigue de verdad), salto, sprint/energía,
     colisiones deslizantes y orientación natural hacia la velocidad.
   - 1ª Persona con Pointer Lock, salto y sprint.
   - Recorrido Guiado cinemático sobre los senderos reales + mirada libre con ratón.
   - Vista Aérea y Enfoque orbital sobre cada estación.
   ========================================================================= */
import * as THREE from "../../vendor/three.module.js";
import { clamp, lerp, easeInOut, pointInPolygon } from "../core/utils.js";
import { ZONES, ZONE_BY_ID } from "../data/zones.js";
import { PARK_BOUNDARY, WALK_START, TOUR_LEGS, PARK_CENTER } from "../world/layout.js";

const UP = new THREE.Vector3(0, 1, 0);
const EYE_HEIGHT = 1.68;

function clampInsidePark(x, z) {
  if (pointInPolygon(x, z, PARK_BOUNDARY)) {
    // empuje suave si se acerca a menos de 1.6 m del borde
    let nx = x, nz = z;
    for (let i = 0, j = PARK_BOUNDARY.length - 1; i < PARK_BOUNDARY.length; j = i++) {
      const ax = PARK_BOUNDARY[j][0], az = PARK_BOUNDARY[j][1];
      const bx = PARK_BOUNDARY[i][0], bz = PARK_BOUNDARY[i][1];
      const vx = bx - ax, vz = bz - az;
      const t = clamp(((nx - ax) * vx + (nz - az) * vz) / (vx * vx + vz * vz || 1), 0, 1);
      const px = ax + vx * t, pz = az + vz * t;
      const dx = nx - px, dz = nz - pz;
      const d = Math.hypot(dx, dz);
      if (d < 1.6 && d > 0.0001) {
        nx = px + (dx / d) * 1.6;
        nz = pz + (dz / d) * 1.6;
      }
    }
    return { x: nx, z: nz };
  }
  // si salió del polígono, proyectar al segmento más cercano hacia adentro
  let bestX = x, bestZ = z, bestD = Infinity;
  for (let i = 0, j = PARK_BOUNDARY.length - 1; i < PARK_BOUNDARY.length; j = i++) {
    const ax = PARK_BOUNDARY[j][0], az = PARK_BOUNDARY[j][1];
    const bx = PARK_BOUNDARY[i][0], bz = PARK_BOUNDARY[i][1];
    const vx = bx - ax, vz = bz - az;
    const t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1);
    const px = ax + vx * t, pz = az + vz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < bestD) {
      bestD = d;
      bestX = px;
      bestZ = pz;
    }
  }
  const toCenterX = PARK_CENTER.x - bestX;
  const toCenterZ = PARK_CENTER.z - bestZ;
  const len = Math.hypot(toCenterX, toCenterZ) || 1;
  return { x: bestX + (toCenterX / len) * 1.8, z: bestZ + (toCenterZ / len) * 1.8 };
}

export class CameraRig {
  constructor(camera, dom, {
    colliders = [],
    onStation = null,
    onMode = null,
    onPointerLockChange = null,
    canLockPointer = null,
  } = {}) {
    this.camera = camera;
    this.dom = dom;
    this.colliders = colliders;
    this.onStation = onStation;
    this.onMode = onMode;
    this.onPointerLockChange = onPointerLockChange;
    this.canLockPointer = canLockPointer;

    this.mode = "aerial";
    this.zoneId = "entrada";
    this.keys = new Set();
    this.dragging = false;
    this.dragMoved = 0;
    this.wasLocked = false;
    this.pointerLockSupported = true;
    this.lastX = 0;
    this.lastY = 0;
    this.touch = null;

    this.target = new THREE.Vector3(PARK_CENTER.x, 2.5, PARK_CENTER.z + 10);
    this.look = new THREE.Vector3(PARK_CENTER.x, 2.5, PARK_CENTER.z + 10);

    // Vista aérea
    this.aerial = { theta: -0.58, phi: 0.96, radius: 112, auto: true };

    // Estado físico del jugador (compartido entre 3ª y 1ª persona)
    // Convención: camYaw = 0 => cámara en +Z mirando hacia -Z (Norte).
    // WALK_START.yaw = -1.18 => cámara mirando hacia el Este-Sureste (Entrada Principal).
    const initCamYaw = WALK_START.yaw;
    const initFwdX = -Math.sin(initCamYaw);
    const initFwdZ = -Math.cos(initCamYaw);
    this.player = {
      x: WALK_START.x,
      y: 0,
      z: WALK_START.z,
      vx: 0,
      vz: 0,
      vy: 0,
      grounded: true,
      jumpLatch: false,
      rotY: Math.atan2(initFwdX, initFwdZ), // frente local (+Z del modelo) apunta hacia donde mira la cámara
      walkPhase: 0,
      speed2d: 0,
      stamina: 100,
      sprinting: false,
    };

    // Cámara de jugador
    this.cam = {
      yaw: initCamYaw,
      pitchThird: 0.3,
      pitchWalk: -0.03,
      dist: 5.8,
    };
    this.moving = false;

    // Enfoque de estación
    this.focus = { theta: 0, phi: 1.08, radius: 18, target: new THREE.Vector3() };

    // Recorrido guiado sobre los senderos reales
    this.tour = {
      index: 0,
      from: -1,
      phase: "travel",
      timer: 0,
      travelDur: 6.0,
      dwellDur: 5.4,
      paused: false,
      prevPos: new THREE.Vector3(),
      prevLook: new THREE.Vector3(),
      lookYawOff: 0,
      lookPitchOff: 0,
      lastMouseMove: 0,
      legs: [],
    };
    this.paused = false;

    // Curvas peatonales suaves a altura humana/cinemática sobre los senderos reales
    const walkTourY = 2.65;
    this.tour.legs = TOUR_LEGS.map((leg, i) => {
      const b = ZONES[(i + 1) % ZONES.length];
      const pts = leg.map(([x, z]) => new THREE.Vector3(x, walkTourY, z));
      pts.push(new THREE.Vector3(...b.camera.pos));
      return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.35);
    });

    this.initInput();
    this.setMode("aerial", "entrada", true);
    const a = this.aerial;
    this.camera.position.set(
      this.target.x + Math.sin(a.theta) * Math.sin(a.phi) * a.radius,
      this.target.y + Math.cos(a.phi) * a.radius,
      this.target.z + Math.cos(a.theta) * Math.sin(a.phi) * a.radius
    );
    this.camera.lookAt(this.target);
    this.look.copy(this.target);
  }

  /* ---------------------------------------------------------------- */
  /*  Pointer Lock + Ratón + Teclado                                   */
  /* ---------------------------------------------------------------- */
  isLocked() {
    return document.pointerLockElement === this.dom;
  }

  wantsPointerLock() {
    return this.mode === "third" || this.mode === "walk";
  }

  lockPointer() {
    if (!this.pointerLockSupported || !this.wantsPointerLock()) return;
    if (this.canLockPointer && !this.canLockPointer()) return;
    if (this.isLocked()) return;
    try {
      const p = this.dom.requestPointerLock();
      if (p && typeof p.catch === "function") {
        p.catch(() => { /* ignorar rechazo temporal tras Esc */ });
      }
    } catch {
      this.pointerLockSupported = false;
    }
  }

  unlockPointer() {
    if (this.isLocked()) {
      try { document.exitPointerLock(); } catch { /* ignore */ }
    }
  }

  applyLookDelta(dx, dy, scale = 1) {
    if (this.mode === "third") {
      this.cam.yaw -= dx * 0.0023 * scale;
      this.cam.pitchThird = clamp(this.cam.pitchThird + dy * 0.0019 * scale, 0.04, 1.02);
    } else if (this.mode === "walk") {
      this.cam.yaw -= dx * 0.0022 * scale;
      this.cam.pitchWalk = clamp(this.cam.pitchWalk - dy * 0.0019 * scale, -1.15, 1.15);
    } else if (this.mode === "tour") {
      this.tour.lookYawOff = clamp(this.tour.lookYawOff - dx * 0.0022 * scale, -1.25, 1.25);
      this.tour.lookPitchOff = clamp(this.tour.lookPitchOff - dy * 0.0016 * scale, -0.55, 0.55);
      this.tour.lastMouseMove = performance.now();
    } else if (this.mode === "aerial") {
      this.aerial.theta -= dx * 0.0045;
      this.aerial.phi = clamp(this.aerial.phi - dy * 0.0038, 0.3, 1.42);
    } else if (this.mode === "focus") {
      this.focus.theta -= dx * 0.0048;
      this.focus.phi = clamp(this.focus.phi - dy * 0.0038, 0.34, 1.4);
    }
  }

  initInput() {
    const dom = this.dom;

    dom.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      this.dragging = true;
      this.dragMoved = 0;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      if (this.mode === "aerial") this.aerial.auto = false;
    });

    window.addEventListener("pointerup", () => {
      this.dragging = false;
    });

    window.addEventListener("mousemove", (e) => {
      if (this.canLockPointer && !this.canLockPointer()) return;
      if (this.isLocked()) {
        this.applyLookDelta(e.movementX || 0, e.movementY || 0, 1);
      } else if (this.dragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.dragMoved += Math.abs(dx) + Math.abs(dy);
        this.applyLookDelta(dx, dy, 1.65);
      } else if (this.mode === "tour") {
        // En recorrido guiado el ratón permite asomarse suavemente sin arrastrar
        const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        this.tour.targetHoverYaw = -nx * 0.32;
        this.tour.targetHoverPitch = -ny * 0.16;
      }
    });

    dom.addEventListener("wheel", (e) => {
      if (this.mode === "aerial") {
        this.aerial.radius = clamp(this.aerial.radius + Math.sign(e.deltaY) * 8, 42, 200);
        e.preventDefault();
      } else if (this.mode === "focus") {
        this.focus.radius = clamp(this.focus.radius + Math.sign(e.deltaY) * 2.5, 7, 65);
        e.preventDefault();
      } else if (this.mode === "third") {
        this.cam.dist = clamp(this.cam.dist + Math.sign(e.deltaY) * 0.65, 3.4, 11.5);
        e.preventDefault();
      }
    }, { passive: false });

    document.addEventListener("pointerlockchange", () => {
      const locked = this.isLocked();
      const exitedLock = this.wasLocked && !locked;
      this.wasLocked = locked;
      if (this.onPointerLockChange) this.onPointerLockChange(locked, exitedLock);
    });
    document.addEventListener("pointerlockerror", () => {
      if (this.onPointerLockChange) this.onPointerLockChange(false, false);
    });

    // Teclado
    window.addEventListener("keydown", (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
    window.addEventListener("blur", () => {
      this.keys.clear();
      this.dragging = false;
    });

    // Soporte táctil
    dom.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        this.touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });
    dom.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && this.touch) {
        const dx = e.touches[0].clientX - this.touch.x;
        const dy = e.touches[0].clientY - this.touch.y;
        this.touch.x = e.touches[0].clientX;
        this.touch.y = e.touches[0].clientY;
        this.applyLookDelta(dx, dy, 1.8);
      }
    }, { passive: true });
  }

  /* ---------------------------------------------------------------- */
  /*  Cambios de modo y teletransporte                                 */
  /* ---------------------------------------------------------------- */
  placePlayerNearZone(zoneId) {
    const z = ZONE_BY_ID[zoneId];
    if (!z) return;
    if (z.walkSpot) {
      const [sx, sz] = z.walkSpot;
      this.player.x = sx;
      this.player.z = sz;
    } else {
      const offsets = [[0, 7], [7, 0], [-7, 0], [0, -7], [8, 8], [-8, 8]];
      for (const [ox, oz] of offsets) {
        if (this.isFreeSpot(z.pos[0] + ox, z.pos[1] + oz)) {
          this.player.x = z.pos[0] + ox;
          this.player.z = z.pos[1] + oz;
          break;
        }
      }
    }
    this.player.y = 0;
    this.player.vx = 0;
    this.player.vz = 0;
    this.player.vy = 0;
    this.player.grounded = true;
    // orientar la cámara y el personaje mirando hacia el monumento de la estación
    const dx = z.pos[0] - this.player.x;
    const dz = z.pos[1] - this.player.z;
    this.cam.yaw = Math.atan2(-dx, -dz);
    this.player.rotY = Math.atan2(dx, dz);
  }

  setMode(mode, zoneId = null, silent = false) {
    const prevMode = this.mode;
    if (zoneId) this.zoneId = zoneId;

    if (mode !== "third" && mode !== "walk") {
      this.unlockPointer();
    }

    if (mode === "focus") {
      const z = ZONE_BY_ID[this.zoneId] || ZONES[0];
      this.applyFocusZone(z, silent);
    } else if (mode === "tour") {
      const idx = zoneId ? Math.max(0, ZONES.findIndex((z) => z.id === zoneId)) : (silent ? 0 : this.tour.index);
      this.startTour(idx);
    } else if (mode === "walk" || mode === "third") {
      // Si venimos de aérea/tour/enfoque o se pidió una zona específica, ubicamos al jugador limpiamente
      if (zoneId || (prevMode !== "walk" && prevMode !== "third")) {
        this.placePlayerNearZone(this.zoneId);
      }
      if (mode === "third") this.snapThird();
    }

    this.mode = mode;
    this.aerial.auto = mode === "aerial";
    if (this.onMode) this.onMode(mode, this.zoneId);
  }

  cycleMode() {
    const order = ["third", "walk", "tour", "aerial"];
    const i = order.indexOf(this.mode);
    const next = order[(i + 1) % order.length];
    this.setMode(next);
    return next;
  }

  focusZone(zoneId) {
    this.zoneId = zoneId;
    this.unlockPointer();
    this.applyFocusZone(ZONE_BY_ID[zoneId] || ZONES[0], false);
    this.mode = "focus";
    this.aerial.auto = false;
    if (this.onMode) this.onMode("focus", zoneId);
  }

  teleportToZone(zoneId, playMode = "third") {
    this.zoneId = zoneId;
    this.placePlayerNearZone(zoneId);
    this.mode = playMode;
    if (playMode === "third") this.snapThird();
    if (this.onMode) this.onMode(playMode, zoneId);
  }

  applyFocusZone(zone, snap = false) {
    const p = new THREE.Vector3(...zone.camera.pos);
    const t = new THREE.Vector3(...zone.camera.target);
    const off = p.clone().sub(t);
    const rad = off.length();
    this.focus.radius = rad;
    this.focus.theta = Math.atan2(off.x, off.z);
    this.focus.phi = Math.acos(clamp(off.y / rad, -1, 1));
    this.focus.target.copy(t);
    if (snap) {
      this.camera.position.copy(p);
      this.look.copy(t);
      this.camera.lookAt(t);
    }
  }

  /* ---------------------------------------------------------------- */
  /*  Recorrido Guiado                                                 */
  /* ---------------------------------------------------------------- */
  startTour(index = 0) {
    this.tour.index = clamp(index, 0, ZONES.length - 1);
    this.zoneId = ZONES[this.tour.index].id;
    this.tour.from = -1;
    this.tour.travelDur = 4.6;
    this.tour.phase = "travel";
    this.tour.timer = 0;
    this.tour.paused = false;
    this.tour.lookYawOff = 0;
    this.tour.lookPitchOff = 0;
    this.tour.prevPos.copy(this.camera.position);
    this.tour.prevLook.copy(this.look);
    if (this.onStation) this.onStation(this.tour.index, false);
  }

  togglePause() {
    if (this.mode === "tour") {
      this.tour.paused = !this.tour.paused;
    } else {
      this.paused = !this.paused;
    }
    return this.isPaused();
  }

  isPaused() {
    return this.mode === "tour" ? this.tour.paused : this.paused;
  }

  setTravelDuration() {
    if (this.tour.from >= 0 && this.tour.legs[this.tour.from]) {
      const len = this.tour.legs[this.tour.from].getLength();
      this.tour.travelDur = clamp(len / 7.5, 4.2, 11.5);
    } else {
      this.tour.travelDur = 4.6;
    }
  }

  nextStation() {
    if (this.mode !== "tour") this.setMode("tour");
    const from = this.tour.index;
    this.tour.index = (this.tour.index + 1) % ZONES.length;
    this.zoneId = ZONES[this.tour.index].id;
    this.tour.from = from;
    this.setTravelDuration();
    this.tour.phase = "travel";
    this.tour.timer = 0;
    this.tour.prevPos.copy(this.camera.position);
    this.tour.prevLook.copy(this.look);
    if (this.onStation) this.onStation(this.tour.index, false);
  }

  prevStation() {
    if (this.mode !== "tour") this.setMode("tour");
    this.tour.prevPos.copy(this.camera.position);
    this.tour.prevLook.copy(this.look);
    this.tour.index = (this.tour.index - 1 + ZONES.length) % ZONES.length;
    this.zoneId = ZONES[this.tour.index].id;
    this.tour.from = -1;
    this.tour.travelDur = 4.4;
    this.tour.phase = "travel";
    this.tour.timer = 0;
    if (this.onStation) this.onStation(this.tour.index, false);
  }

  getTourInfo() {
    const total = ZONES.length;
    const base = this.tour.index / total;
    const p = this.tour.phase === "travel"
      ? ((this.tour.timer / this.tour.travelDur) * 0.55) / total
      : (0.55 + (this.tour.timer / this.tour.dwellDur) * 0.45) / total;
    return {
      index: this.tour.index,
      zone: ZONES[this.tour.index],
      phase: this.tour.phase,
      progress: clamp(base + p, 0, 1),
      paused: this.tour.paused,
    };
  }

  /* ---------------------------------------------------------------- */
  /*  Actualización por fotograma                                      */
  /* ---------------------------------------------------------------- */
  update(dt) {
    if (this.mode === "third") {
      this.updateThird(dt);
      return;
    }
    if (this.mode === "walk") {
      this.updateWalk(dt);
      return;
    }
    if (this.mode === "tour") {
      this.updateTour(dt);
      return;
    }

    const desired = new THREE.Vector3();
    if (this.mode === "aerial") {
      const a = this.aerial;
      if (a.auto && !this.dragging) a.theta += dt * 0.04;
      const sinPhi = Math.sin(a.phi);
      desired.set(
        this.target.x + Math.sin(a.theta) * sinPhi * a.radius,
        this.target.y + Math.cos(a.phi) * a.radius,
        this.target.z + Math.cos(a.theta) * sinPhi * a.radius
      );
      this.camera.position.lerp(desired, 1 - Math.exp(-3.4 * dt));
      this.look.lerp(this.target, 1 - Math.exp(-4.2 * dt));
      this.camera.lookAt(this.look);
    } else if (this.mode === "focus") {
      const f = this.focus;
      const sinPhi = Math.sin(f.phi);
      desired.set(
        f.target.x + Math.sin(f.theta) * sinPhi * f.radius,
        f.target.y + Math.cos(f.phi) * f.radius,
        f.target.z + Math.cos(f.theta) * sinPhi * f.radius
      );
      this.camera.position.lerp(desired, 1 - Math.exp(-4.0 * dt));
      this.look.lerp(f.target, 1 - Math.exp(-5.4 * dt));
      this.camera.lookAt(this.look);
    }
  }

  updateTour(dt) {
    const tour = this.tour;
    // Suavizado del vistazo con el ratón durante el recorrido guiado
    if (!this.dragging && performance.now() - tour.lastMouseMove > 1400) {
      const targetYaw = tour.targetHoverYaw || 0;
      const targetPitch = tour.targetHoverPitch || 0;
      tour.lookYawOff = lerp(tour.lookYawOff, targetYaw, 1 - Math.exp(-3.2 * dt));
      tour.lookPitchOff = lerp(tour.lookPitchOff, targetPitch, 1 - Math.exp(-3.2 * dt));
    }

    if (tour.paused) {
      this.applyTourLookOffset();
      return;
    }

    const zone = ZONES[tour.index];
    const stationPos = new THREE.Vector3(...zone.camera.pos);
    const stationLook = new THREE.Vector3(...zone.camera.target);
    tour.timer += dt;

    if (tour.phase === "travel") {
      const k = clamp(tour.timer / tour.travelDur, 0, 1);
      const e = easeInOut(k);
      let pos;
      let baseLook;
      if (tour.from >= 0 && tour.legs[tour.from]) {
        const leg = tour.legs[tour.from];
        pos = leg.getPointAt(e);
        // Mientras camina por el sendero, mira hacia adelante por el camino y al acercarse encuadra el monumento
        const aheadT = Math.min(1, e + 0.14);
        const pathAhead = leg.getPointAt(aheadT);
        pathAhead.y = 2.3;
        const monumentBlend = easeInOut(clamp((k - 0.42) / 0.58, 0, 1));
        baseLook = pathAhead.lerp(stationLook, monumentBlend);
      } else {
        pos = new THREE.Vector3().lerpVectors(tour.prevPos, stationPos, e);
        pos.y += Math.sin(k * Math.PI) * 1.6;
        baseLook = new THREE.Vector3().lerpVectors(tour.prevLook, stationLook, e);
      }
      this.camera.position.lerp(pos, 1 - Math.exp(-10 * dt));
      this.look.lerp(baseLook, 1 - Math.exp(-7 * dt));
      this.applyTourLookOffset();

      if (k >= 1) {
        tour.phase = "dwell";
        tour.timer = 0;
        if (this.onStation) this.onStation(tour.index, true);
      }
    } else {
      const k = clamp(tour.timer / tour.dwellDur, 0, 1);
      const off = new THREE.Vector3().subVectors(stationPos, stationLook).normalize();
      const right = new THREE.Vector3().crossVectors(off, UP).normalize();
      const sway = Math.sin(tour.timer * 0.55) * 1.35;
      const pos = stationPos.clone().addScaledVector(right, sway);
      pos.y += Math.sin(tour.timer * 0.45) * 0.35;
      this.camera.position.lerp(pos, 1 - Math.exp(-5 * dt));
      this.look.lerp(stationLook, 1 - Math.exp(-6 * dt));
      this.applyTourLookOffset();

      if (k >= 1) {
        const from = tour.index;
        tour.index = (tour.index + 1) % ZONES.length;
        tour.from = from;
        this.zoneId = ZONES[tour.index].id;
        this.setTravelDuration();
        tour.prevPos.copy(this.camera.position);
        tour.prevLook.copy(this.look);
        tour.phase = "travel";
        tour.timer = 0;
        if (this.onStation) this.onStation(tour.index, false);
      }
    }
  }

  applyTourLookOffset() {
    const dir = this.look.clone().sub(this.camera.position);
    const dist = Math.max(1, dir.length());
    dir.normalize();
    const baseYaw = Math.atan2(dir.x, -dir.z);
    const basePitch = Math.asin(clamp(dir.y, -0.98, 0.98));
    const yaw = baseYaw - this.tour.lookYawOff;
    const pitch = clamp(basePitch + this.tour.lookPitchOff, -1.1, 1.1);
    const cp = Math.cos(pitch);
    const finalTarget = new THREE.Vector3(
      this.camera.position.x + Math.sin(yaw) * cp * dist,
      this.camera.position.y + Math.sin(pitch) * dist,
      this.camera.position.z - Math.cos(yaw) * cp * dist
    );
    this.camera.lookAt(finalTarget);
  }

  /* ---------------------------------------------------------------- */
  /*  Física y movimiento del jugador (3ª y 1ª persona)                */
  /* ---------------------------------------------------------------- */
  stepPlayerPhysics(dt, alignBodyToVelocity) {
    const p = this.player;
    const keys = this.keys;

    // Vector frontal de la cámara en XZ: camYaw = 0 mira hacia -Z
    const fwdX = -Math.sin(this.cam.yaw);
    const fwdZ = -Math.cos(this.cam.yaw);
    const rightX = Math.cos(this.cam.yaw);
    const rightZ = -Math.sin(this.cam.yaw);

    const iz = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
    const ix = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);

    let wishX = fwdX * iz + rightX * ix;
    let wishZ = fwdZ * iz + rightZ * ix;
    const wishLen = Math.hypot(wishX, wishZ);
    this.moving = wishLen > 0.001;
    if (this.moving) {
      wishX /= wishLen;
      wishZ /= wishLen;
    }

    const wantsSprint = (keys.has("ShiftLeft") || keys.has("ShiftRight")) && this.moving && p.stamina > 1;
    p.sprinting = wantsSprint;
    if (wantsSprint) p.stamina = Math.max(0, p.stamina - 22 * dt);
    else p.stamina = Math.min(100, p.stamina + 16 * dt);

    const maxSpeed = wantsSprint ? 8.2 : 4.5;
    const accel = p.grounded ? 14 : 5.5;
    const k = 1 - Math.exp(-accel * dt);
    p.vx = lerp(p.vx, wishX * maxSpeed, k);
    p.vz = lerp(p.vz, wishZ * maxSpeed, k);
    if (!this.moving && p.grounded) {
      const damp = Math.exp(-9 * dt);
      p.vx *= damp;
      p.vz *= damp;
    }

    let nx = p.x + p.vx * dt;
    let nz = p.z + p.vz * dt;

    // Resolución suave de colisiones circulares (se desliza por bordes como en referencia)
    const PR = 0.42;
    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < this.colliders.length; i++) {
        const c = this.colliders[i];
        const dx = nx - c.x;
        const dz = nz - c.z;
        const minD = c.r + PR;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD && d2 > 0.000001) {
          const d = Math.sqrt(d2);
          nx = c.x + (dx / d) * minD;
          nz = c.z + (dz / d) * minD;
        }
      }
    }

    const bounded = clampInsidePark(nx, nz);
    p.x = bounded.x;
    p.z = bounded.z;

    // Salto con Espacio (en modos de exploración)
    const jumpDown = keys.has("Space");
    if (!jumpDown) p.jumpLatch = false;
    if (p.grounded && jumpDown && !p.jumpLatch) {
      p.vy = 6.1;
      p.grounded = false;
      p.jumpLatch = true;
      p.stamina = Math.max(0, p.stamina - 5);
    }
    if (!p.grounded) {
      p.vy -= 19.5 * dt;
      p.y += p.vy * dt;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
        p.grounded = true;
      }
    }

    p.speed2d = Math.hypot(p.vx, p.vz);
    if (p.speed2d > 0.15 && p.grounded) {
      p.walkPhase += dt * (5.0 + p.speed2d * 1.25);
    }

    // Orientación del modelo 3D: frente local (+Z) apunta a la velocidad (vx, vz)
    if (alignBodyToVelocity) {
      if (p.speed2d > 0.22) {
        const targetRot = Math.atan2(p.vx, p.vz);
        let diff = targetRot - p.rotY;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        p.rotY += diff * Math.min(1, dt * 12);
      }
    } else {
      p.rotY = Math.atan2(fwdX, fwdZ);
    }
  }

  updateWalk(dt) {
    this.stepPlayerPhysics(dt, false);
    const p = this.player;
    const bob = p.grounded && p.speed2d > 0.25 ? Math.sin(p.walkPhase) * 0.042 : 0;
    const eyeY = p.y + EYE_HEIGHT + bob;
    this.camera.position.set(p.x, eyeY, p.z);
    const cp = Math.cos(this.cam.pitchWalk);
    const fwdX = -Math.sin(this.cam.yaw) * cp;
    const fwdY = Math.sin(this.cam.pitchWalk);
    const fwdZ = -Math.cos(this.cam.yaw) * cp;
    this.look.set(p.x + fwdX * 12, eyeY + fwdY * 12, p.z + fwdZ * 12);
    this.camera.lookAt(this.look);
  }

  computeThirdDesired(outPos, outTarget) {
    const p = this.player;
    const cp = Math.cos(this.cam.pitchThird);
    const sp = Math.sin(this.cam.pitchThird);
    const tx = p.x;
    const ty = p.y + 1.48;
    const tz = p.z;
    const dist = this.cam.dist;
    outPos.set(
      tx + Math.sin(this.cam.yaw) * cp * dist,
      Math.max(0.75, ty + sp * dist + 0.32),
      tz + Math.cos(this.cam.yaw) * cp * dist
    );
    outTarget.set(tx, ty, tz);
  }

  updateThird(dt) {
    this.stepPlayerPhysics(dt, true);
    const desired = new THREE.Vector3();
    const target = new THREE.Vector3();
    this.computeThirdDesired(desired, target);
    this.camera.position.lerp(desired, 1 - Math.exp(-10 * dt));
    this.look.lerp(target, 1 - Math.exp(-14 * dt));
    this.camera.lookAt(this.look);
  }

  snapThird() {
    const desired = new THREE.Vector3();
    const target = new THREE.Vector3();
    this.computeThirdDesired(desired, target);
    this.camera.position.copy(desired);
    this.look.copy(target);
    this.camera.lookAt(target);
  }

  isFreeSpot(x, z) {
    if (!pointInPolygon(x, z, PARK_BOUNDARY)) return false;
    for (const c of this.colliders) {
      if (Math.hypot(x - c.x, z - c.z) < c.r + 0.45) return false;
    }
    return true;
  }

  teleportWalk(x, z, camYaw = WALK_START.yaw) {
    this.player.x = x;
    this.player.y = 0;
    this.player.z = z;
    this.player.vx = 0;
    this.player.vz = 0;
    this.player.vy = 0;
    this.player.grounded = true;
    this.cam.yaw = camYaw;
    this.player.rotY = Math.atan2(-Math.sin(camYaw), -Math.cos(camYaw));
    if (this.mode === "third") this.snapThird();
  }
}

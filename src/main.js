/* =========================================================================
   Punto de entrada: motor Three.js, mecánicas estilo juego (exploración en
   3ª / 1ª persona con Pointer Lock, guía luminosa, descubrimiento de estaciones,
   recorrido guiado sobre senderos reales y modales interactivos).
   ========================================================================= */
import * as THREE from "../vendor/three.module.js";
import { createTextures } from "./core/textures.js";
import { createMaterials } from "./world/materials.js";
import { createEnvironment } from "./world/environment.js";
import { buildPark, createAvatar } from "./world/props.js";
import { CameraRig } from "./cam/rig.js";
import { HUD } from "./ui/hud.js";
import { ParkAudio } from "./core/audio.js";
import { ZONES, ZONE_BY_ID } from "./data/zones.js";
import { WALK_START } from "./world/layout.js";
import { clamp, lerp } from "./core/utils.js";

const $ = (id) => document.getElementById(id);
const canvas = $("scene");
const tick = (ms = 24) => new Promise((r) => setTimeout(r, ms));

let renderer, scene, camera, rig, hud, audio, env, park, tex;
let avatar = null, avatarBody = null, avatarParts = null;
let wisp = null, wispSprite = null;
let animTime = 10;
let day = false;
let running = false;
let inMenu = true;
let suppressAutoPause = false;
let guideActive = false;
let guideTarget = null;
let nearStation = null;

let raycaster, pointer, hovered = null;
let last = performance.now();
let frames = 0, fpsTime = 0, fps = 60;
const tmpVec = new THREE.Vector3();

/* ------------------------------------------------------------------ */
/*  Estrella Guía 3D (inspirada en el Wisp del proyecto referencia)    */
/* ------------------------------------------------------------------ */
function buildGuideWisp() {
  const g = new THREE.Group();
  const spMat = new THREE.SpriteMaterial({
    map: tex.glow,
    color: 0x7feaff,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  wispSprite = new THREE.Sprite(spMat);
  wispSprite.scale.set(1.5, 1.5, 1);
  g.add(wispSprite);

  const arrowGeo = new THREE.ConeGeometry(0.18, 0.72, 8);
  arrowGeo.rotateX(Math.PI / 2);
  const arrow = new THREE.Mesh(
    arrowGeo,
    new THREE.MeshStandardMaterial({
      color: 0xeaffff,
      emissive: 0x4ad6ff,
      emissiveIntensity: 2.0,
      metalness: 0.2,
      roughness: 0.25,
    })
  );
  arrow.position.z = 0.2;
  g.add(arrow);
  g.visible = false;
  scene.add(g);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Arranque                                                           */
/* ------------------------------------------------------------------ */
async function boot() {
  hud = new HUD({
    onStart: startExperience,
    onStartAtZone: (zoneId) => startExperience("third", zoneId),
    onStartTourAt: (zoneId) => startExperience("tour", zoneId),
    onPlay: togglePlay,
    onPrev: () => { rig.prevStation(); hud.setTourInfo(rig.getTourInfo()); },
    onNext: () => { rig.nextStation(); hud.setTourInfo(rig.getTourInfo()); },
    onReset: resetExperience,
    onCamera: cycleCamera,
    onSelectMode: (m) => enterMode(m),
    onTeleport: teleportToStation,
    onInfo: () => inspectStation(nearStation?.id || rig.zoneId || "entrada"),
    onZone: goToZone,
    onToggleGuide: toggleGuide,
    onSound: toggleSound,
    onLight: toggleDay,
    onBackToIntro: backToIntro,
    onModalOpening: () => {
      suppressAutoPause = true;
      rig?.unlockPointer();
      setTimeout(() => { suppressAutoPause = false; }, 120);
    },
    onResumeFromModal: () => {
      if (!inMenu && rig?.wantsPointerLock()) {
        rig.lockPointer();
      }
    },
  });

  hud.setLoading(4, "Inicializando motor WebGL…");
  await tick(40);

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
  } catch (err) {
    console.error(err);
    $("loading")?.classList.add("hidden");
    $("fatal")?.classList.remove("hidden");
    return;
  }

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 950);
  camera.position.set(-76, 56, 86);

  hud.setLoading(16, "Generando texturas y señalética del parque…");
  await tick(30);
  tex = createTextures(renderer);

  hud.setLoading(34, "Configurando materiales PBR y reflejos…");
  await tick(25);
  const mats = createMaterials(tex);

  hud.setLoading(54, "Trazando Plano General, avenidas y Bosque Central…");
  await tick(30);
  env = createEnvironment(scene, renderer, tex, mats);

  hud.setLoading(76, "Construyendo monumentos, Trencito, Troll y El Molino…");
  await tick(30);
  park = buildPark(scene, tex, mats);

  // Sincronizar estaciones ya descubiertas en sesiones previas
  for (const id of hud.discovered) {
    park.markDiscovered(id);
  }

  const avatarBuilt = createAvatar();
  avatar = avatarBuilt.group;
  avatarBody = avatarBuilt.body;
  avatarParts = avatarBuilt.parts;
  avatar.visible = false;
  scene.add(avatar);

  wisp = buildGuideWisp();

  hud.setLoading(90, "Encendiendo iluminación navideña y audio ambiental…");
  await tick(25);
  env.setDayMode(false);
  park.setNightMode(true);

  audio = new ParkAudio();
  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2(-2, -2);

  const allColliders = [...park.colliders, ...(env.treeColliders || [])];

  rig = new CameraRig(camera, canvas, {
    colliders: allColliders,
    canLockPointer: () => !inMenu && !hud.isAnyOverlayOpen(),
    onPointerLockChange: (locked, exitedLock) => {
      if (inMenu) return;
      hud.setLockHint(!locked && rig.wantsPointerLock() && !hud.isAnyOverlayOpen());
      // Solo pausar automáticamente si el jugador YA tenía el ratón capturado y pulsó ESC
      if (exitedLock && !suppressAutoPause && !hud.isAnyOverlayOpen() && rig.wantsPointerLock()) {
        hud.showPause();
      }
    },
    onStation: (index, dwell) => {
      const zone = ZONES[index];
      hud.setZone(zone.id);
      hud.setTourInfo(rig.getTourInfo());
      if (dwell) {
        registerDiscovery(zone.id, false);
        hud.toast(`Estación ${String(zone.num).padStart(2, "0")} · ${zone.name}`, 3000);
      }
    },
    onMode: (mode, zoneId) => hud.setMode(mode, zoneId),
  });

  hud.setLoading(100, "¡Parque La Navidad listo!");
  await tick(220);
  hud.hideLoading();
  hud.showIntro();

  bindGlobalEvents();
  running = true;
  last = performance.now();
  requestAnimationFrame(loop);

  // Parámetros URL opcionales para pruebas o capturas (?auto=third|tour|walk|aerial&zone=molino&day=1&hud=0)
  const params = new URLSearchParams(location.search);
  if (params.get("day") === "1") toggleDay();
  if (params.get("hud") === "0") hud.toggleCinema();
  if (params.get("auto")) {
    const mode = params.get("auto");
    const zId = params.get("zone") || null;
    startExperience(mode, zId, true);
    if (params.get("ficha") === "1") inspectStation(zId || rig.zoneId);
  }
  if (params.get("map") === "1") hud.toggleMap(true);
  if (params.get("pause") === "1") hud.showPause();

  window.__parque = { renderer, scene, camera, rig, hud, env, park, get fps() { return fps; } };
}

/* ------------------------------------------------------------------ */
/*  Bucle principal                                                    */
/* ------------------------------------------------------------------ */
function loop(now) {
  requestAnimationFrame(loop);
  if (!running) return;
  const raw = (now - last) / 1000;
  last = now;
  const dt = clamp(raw, 0.0001, 0.05);

  const modalPaused = !inMenu && hud.isAnyOverlayOpen();
  const tourPaused = rig?.isPaused?.() === true;
  if (!modalPaused && !tourPaused) {
    animTime += dt;
  }

  env.update(dt, animTime);
  park.update(dt, animTime);

  if (inMenu) {
    // Vista panorámica suave detrás de la tarjeta de inicio (como en el proyecto referencia)
    const a = animTime * 0.045;
    camera.position.set(Math.cos(a) * 86 - 14, 38 + Math.sin(animTime * 0.14) * 3.5, Math.sin(a) * 86 + 6);
    camera.lookAt(-16, 4, 18);
  } else if (!modalPaused) {
    rig.update(dt);
    updateAvatar(dt);
    updateExplorationProximity();
    updateGuideWisp(animTime);
    updateHover();
    if (rig.mode === "tour") hud.setTourInfo(rig.getTourInfo());
  }

  // Actualizar brújula y mapa si está abierto
  if (!inMenu) {
    const dir = camera.getWorldDirection(tmpVec);
    const camHeading = (rig.mode === "third" || rig.mode === "walk")
      ? rig.cam.yaw
      : Math.atan2(-dir.x, -dir.z);
    const pos = (rig.mode === "third" || rig.mode === "walk")
      ? { x: rig.player.x, z: rig.player.z, yaw: camHeading }
      : { x: camera.position.x, z: camera.position.z, yaw: camHeading };

    const activeZoneObj = nearStation || ZONE_BY_ID[rig.zoneId];
    hud.updateCompass(
      camHeading,
      guideActive && guideTarget ? guideTarget : null,
      pos,
      activeZoneObj ? activeZoneObj.short : "NORTE"
    );
    hud.drawParkMap(pos);
  }

  renderer.render(scene, camera);

  frames++;
  fpsTime += raw;
  if (fpsTime >= 0.6) {
    fps = frames / fpsTime;
    frames = 0;
    fpsTime = 0;
    hud.setFPS(fps);
  }
}

/* ------------------------------------------------------------------ */
/*  Animación articulada del personaje (estilo referencia)             */
/* ------------------------------------------------------------------ */
function updateAvatar() {
  if (!avatar) return;
  avatar.visible = !inMenu && rig.mode === "third";
  if (!avatar.visible) return;

  const p = rig.player;
  avatar.position.set(p.x, p.y, p.z);
  avatar.rotation.y = p.rotY;

  const moveAmt = clamp(p.speed2d / 5.2, 0, 1);
  if (!p.grounded) {
    // Pose de salto en el aire
    avatarParts.leftLeg.rotation.x = lerp(avatarParts.leftLeg.rotation.x, -0.52, 0.22);
    avatarParts.rightLeg.rotation.x = lerp(avatarParts.rightLeg.rotation.x, 0.28, 0.22);
    avatarParts.leftArm.rotation.x = lerp(avatarParts.leftArm.rotation.x, -0.68, 0.22);
    avatarParts.rightArm.rotation.x = lerp(avatarParts.rightArm.rotation.x, -0.68, 0.22);
    avatarParts.torso.rotation.x = lerp(avatarParts.torso.rotation.x, 0.08, 0.2);
  } else if (moveAmt > 0.04) {
    const sw = Math.sin(p.walkPhase) * 0.72 * moveAmt;
    avatarParts.leftLeg.rotation.x = sw;
    avatarParts.rightLeg.rotation.x = -sw;
    avatarParts.leftArm.rotation.x = -sw * 0.82;
    avatarParts.rightArm.rotation.x = sw * 0.82;
    avatarBody.position.y = Math.abs(Math.sin(p.walkPhase)) * 0.055 * moveAmt;
    avatarParts.torso.rotation.x = 0.04 + moveAmt * 0.07; // ligera inclinación hacia adelante (+Z)
  } else {
    // Respiración suave en reposo
    avatarParts.leftLeg.rotation.x = lerp(avatarParts.leftLeg.rotation.x, 0, 0.16);
    avatarParts.rightLeg.rotation.x = lerp(avatarParts.rightLeg.rotation.x, 0, 0.16);
    avatarParts.leftArm.rotation.x = lerp(avatarParts.leftArm.rotation.x, Math.sin(animTime * 1.6) * 0.025, 0.12);
    avatarParts.rightArm.rotation.x = lerp(avatarParts.rightArm.rotation.x, -Math.sin(animTime * 1.6) * 0.025, 0.12);
    avatarBody.position.y = lerp(avatarBody.position.y, Math.sin(animTime * 1.8) * 0.01, 0.12);
    avatarParts.torso.rotation.x = lerp(avatarParts.torso.rotation.x, 0, 0.12);
  }
}

/* ------------------------------------------------------------------ */
/*  Proximidad a estaciones, energía y estrella guía                   */
/* ------------------------------------------------------------------ */
function updateExplorationProximity() {
  if (rig.mode !== "third" && rig.mode !== "walk") return;
  const px = rig.player.x;
  const pz = rig.player.z;

  let closest = null;
  let closestDist = Infinity;
  let interactTarget = null;
  let interactDist = Infinity;

  for (const z of ZONES) {
    const dCenter = Math.hypot(px - z.pos[0], pz - z.pos[1]);
    const dSpot = z.walkSpot ? Math.hypot(px - z.walkSpot[0], pz - z.walkSpot[1]) : dCenter;
    const d = Math.min(dCenter, dSpot);
    if (d < closestDist) {
      closestDist = d;
      closest = z;
    }
    if ((dCenter < 13.5 || dSpot < 8.0) && d < interactDist) {
      interactDist = d;
      interactTarget = z;
    }
  }

  if (closest) {
    rig.zoneId = closest.id;
    hud.activeZone = closest.id;
  }

  // Autodescubrir al llegar caminando muy cerca del punto de observación
  if (interactTarget && interactDist < 5.5 && !hud.discovered.has(interactTarget.id)) {
    registerDiscovery(interactTarget.id, true);
  }

  nearStation = interactTarget;
  hud.setPrompt(nearStation);
  hud.setStamina(rig.player.stamina, closest ? closest.short : "");
}

function registerDiscovery(zoneId, notify = true) {
  const isNew = hud.discoverZone(zoneId);
  park.markDiscovered(zoneId);
  if (isNew) {
    audio?.chime();
    const z = ZONE_BY_ID[zoneId];
    if (guideTarget && guideTarget.id === zoneId) {
      guideTarget = hud.nextUndiscovered(rig.player.x, rig.player.z);
      if (!guideTarget) {
        guideActive = false;
        hud.setGuideActive(false);
      }
    }
    if (notify && z) {
      if (hud.discovered.size === ZONES.length) {
        hud.toast(`✦ ¡Recorrido completado! Descubriste las ${ZONES.length} estaciones`, 4200);
      } else {
        hud.toast(`✦ Estación descubierta: ${z.short} (${hud.discovered.size}/${ZONES.length})`, 3000);
      }
    }
  }
}

function toggleGuide() {
  audio?.ensure();
  audio?.ui();
  if (guideActive) {
    guideActive = false;
    guideTarget = null;
    wisp.visible = false;
    hud.setGuideActive(false);
    hud.toast("Estrella guía desactivada", 1800);
    return;
  }
  const refX = (rig.mode === "third" || rig.mode === "walk") ? rig.player.x : camera.position.x;
  const refZ = (rig.mode === "third" || rig.mode === "walk") ? rig.player.z : camera.position.z;
  guideTarget = hud.nextUndiscovered(refX, refZ) || ZONES[(ZONES.findIndex((z) => z.id === rig.zoneId) + 1) % ZONES.length];
  guideActive = true;
  hud.setGuideActive(true);
  const d = Math.round(Math.hypot(guideTarget.pos[0] - refX, guideTarget.pos[1] - refZ));
  hud.toast(`✦ La luz te guía hacia ${guideTarget.short} · ${d} m`, 3000);
}

function updateGuideWisp(t) {
  if (!wisp) return;
  if (!guideActive || !guideTarget || (rig.mode !== "third" && rig.mode !== "walk")) {
    wisp.visible = false;
    return;
  }
  const px = rig.player.x;
  const pz = rig.player.z;
  const dx = guideTarget.pos[0] - px;
  const dz = guideTarget.pos[1] - pz;
  const len = Math.hypot(dx, dz) || 1;
  if (len < 6.5) {
    // Cambiar al siguiente destino pendiente
    const next = hud.nextUndiscovered(px, pz);
    if (next && next.id !== guideTarget.id) {
      guideTarget = next;
    } else {
      wisp.visible = false;
      return;
    }
  }
  const ux = dx / len;
  const uz = dz / len;
  wisp.position.set(px + ux * 2.9, rig.player.y + 1.55 + Math.sin(t * 2.6) * 0.14, pz + uz * 2.9);
  wisp.rotation.y = Math.atan2(ux, uz);
  wispSprite.material.opacity = 0.68 + Math.sin(t * 4.2) * 0.2;
  wisp.visible = true;
}

/* ------------------------------------------------------------------ */
/*  Flujo de experiencia y controles                                   */
/* ------------------------------------------------------------------ */
function startExperience(mode = "third", zoneId = null, skipVeil = false) {
  audio?.ensure();
  audio?.ui();
  const launch = () => {
    inMenu = false;
    hud.hideIntro();
    if (zoneId) {
      rig.setMode(mode, zoneId);
    } else if (mode === "third" || mode === "walk") {
      rig.zoneId = "entrada";
      rig.teleportWalk(WALK_START.x, WALK_START.z, WALK_START.yaw);
      rig.setMode(mode);
    } else {
      rig.setMode(mode, "entrada");
    }
    hud.setMode(rig.mode, rig.zoneId);
    updateAvatar();

    if (rig.wantsPointerLock()) {
      rig.lockPointer();
      hud.setLockHint(!rig.isLocked());
    }
    const msg = mode === "tour"
      ? "Recorrido guiado por el sendero real · Mueve el ratón para mirar alrededor"
      : mode === "third"
        ? "Explora el Parque La Navidad · Acércate a las estaciones y pulsa E"
        : mode === "walk"
          ? "Modo 1ª Persona · WASD para caminar y ratón para mirar"
          : "Vista aérea orbital · Arrastra el ratón y usa la rueda para acercar";
    hud.toast(msg, 3600);
  };

  if (skipVeil) launch();
  else hud.flashVeil(launch);
}

function backToIntro() {
  suppressAutoPause = true;
  rig?.unlockPointer();
  inMenu = true;
  guideActive = false;
  hud.setGuideActive(false);
  if (wisp) wisp.visible = false;
  if (avatar) avatar.visible = false;
  hud.showIntro();
  setTimeout(() => { suppressAutoPause = false; }, 120);
}

function enterMode(mode) {
  if (!rig) return;
  suppressAutoPause = true;
  rig.setMode(mode);
  hud.setMode(mode, rig.zoneId);
  updateAvatar();
  if (rig.wantsPointerLock()) {
    rig.lockPointer();
    hud.setLockHint(!rig.isLocked());
  }
  const names = {
    third: "3ª Persona · Modo Explorador",
    walk: "1ª Persona",
    tour: "Recorrido Guiado sobre senderos",
    aerial: "Vista Aérea",
    focus: "Enfoque de Estación",
  };
  hud.toast(`Cámara: ${names[mode] || mode}`, 2200);
  setTimeout(() => { suppressAutoPause = false; }, 120);
}

function cycleCamera() {
  if (!rig) return;
  suppressAutoPause = true;
  const mode = rig.cycleMode();
  hud.setMode(mode, rig.zoneId);
  updateAvatar();
  if (rig.wantsPointerLock()) {
    rig.lockPointer();
    hud.setLockHint(!rig.isLocked());
  }
  const names = { third: "3ª Persona", walk: "1ª Persona", tour: "Recorrido Guiado", aerial: "Vista Aérea" };
  hud.toast(`Cámara: ${names[mode] || mode}`, 2000);
  setTimeout(() => { suppressAutoPause = false; }, 120);
}

function teleportToStation(zoneId) {
  const z = ZONE_BY_ID[zoneId];
  if (!z) return;
  const targetMode = (rig.mode === "walk") ? "walk" : "third";
  hud.flashVeil(() => {
    rig.teleportToZone(zoneId, targetMode);
    hud.setMode(targetMode, zoneId);
    registerDiscovery(zoneId, false);
    updateAvatar();
    rig.lockPointer();
    hud.toast(`Viaje rápido: ${String(z.num).padStart(2, "0")} · ${z.short}`, 2600);
  });
}

function inspectStation(zoneId) {
  if (!ZONE_BY_ID[zoneId]) return;
  registerDiscovery(zoneId, false);
  hud.showInfo(zoneId);
}

function goToZone(zoneId, focusCam = true) {
  const zone = ZONE_BY_ID[zoneId];
  if (!zone) return;
  suppressAutoPause = true;
  rig.zoneId = zoneId;
  hud.setZone(zoneId);
  if (focusCam) {
    rig.focusZone(zoneId);
    hud.setMode("focus", zoneId);
    registerDiscovery(zoneId, false);
    hud.toast(`${String(zone.num).padStart(2, "0")} · ${zone.name}`, 2400);
  }
  updateAvatar();
  setTimeout(() => { suppressAutoPause = false; }, 120);
}

function togglePlay() {
  if (!rig) return;
  if (rig.mode !== "tour") {
    enterMode("tour");
    return;
  }
  const isPaused = rig.togglePause();
  hud.setPaused(isPaused);
  hud.setTourInfo(rig.getTourInfo());
  hud.toast(isPaused ? "Recorrido en pausa" : "Recorrido reanudado", 1800);
}

function resetExperience() {
  if (!rig) return;
  animTime = 10;
  if (rig.mode === "tour") {
    rig.startTour(0);
    hud.setTourInfo(rig.getTourInfo());
    hud.toast("Recorrido reiniciado en Entrada Principal", 2200);
  } else if (rig.mode === "third" || rig.mode === "walk") {
    rig.teleportWalk(WALK_START.x, WALK_START.z, WALK_START.yaw);
    rig.lockPointer();
    hud.toast("Explorador reiniciado en Entrada Principal", 2200);
  } else {
    rig.setMode("aerial", "entrada");
    hud.setMode("aerial", "entrada");
    hud.toast("Vista aérea reiniciada", 2000);
  }
  updateAvatar();
}

function toggleSound() {
  if (!audio) return;
  audio.ensure().then(() => {
    const muted = audio.toggle();
    hud.setAudio(muted);
    hud.toast(muted ? "Audio silenciado" : "Audio ambiental activado", 1600);
  });
}

function toggleDay() {
  day = !day;
  env.setDayMode(day);
  park.setNightMode(!day);
  hud.setDay(day);
  hud.toast(day ? "Iluminación: Día soleado · 10:30" : "Iluminación: Azul Hora navideña · 18:45", 2200);
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}

/* ------------------------------------------------------------------ */
/*  Eventos globales y Raycasting                                      */
/* ------------------------------------------------------------------ */
function bindGlobalEvents() {
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) last = performance.now();
  });

  window.addEventListener("keydown", (e) => {
    if (e.target instanceof HTMLInputElement) return;
    const code = e.code;

    // Si estamos en la portada
    if (inMenu) {
      if (code === "Escape") hud.closeAllModals(false);
      else if (code === "Enter" && !hud.isAnyOverlayOpen()) startExperience("third");
      return;
    }

    // Si hay un modal abierto
    if (hud.isAnyOverlayOpen()) {
      if (code === "Escape") {
        e.preventDefault();
        hud.closeAllModals(true);
      } else if (code === "KeyM" && !$("mapModal")?.classList.contains("hidden")) {
        hud.closeModal("mapModal", true);
      }
      return;
    }

    // Controles en juego
    if (code === "KeyE" && !e.repeat) {
      const target = nearStation || ZONE_BY_ID[rig.zoneId];
      if (target) inspectStation(target.id);
    } else if (code === "KeyM" && !e.repeat) {
      hud.toggleMap();
    } else if (code === "KeyG" && !e.repeat) {
      toggleGuide();
    } else if (code === "KeyI" && !e.repeat) {
      inspectStation(nearStation?.id || rig.zoneId || "entrada");
    } else if (code === "KeyC" && !e.repeat) {
      cycleCamera();
    } else if (code === "Digit1") enterMode("third");
    else if (code === "Digit2") enterMode("walk");
    else if (code === "Digit3") enterMode("tour");
    else if (code === "Digit4") enterMode("aerial");
    else if (code === "Digit5") enterMode("focus");
    else if (code === "Space" && rig.mode === "tour") {
      e.preventDefault();
      togglePlay();
    } else if (code === "KeyR" && !e.repeat) {
      resetExperience();
    } else if (code === "KeyN" && !e.repeat) {
      toggleDay();
    } else if (code === "KeyU" && !e.repeat) {
      const clean = hud.toggleCinema();
      if (!clean) hud.toast("Interfaz visible", 1400);
    } else if (code === "KeyH" && !e.repeat) {
      hud.toggleHelp();
    } else if (code === "KeyF" && !e.repeat) {
      toggleFullscreen();
    } else if (code === "Escape" && !rig.isLocked()) {
      hud.showPause();
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    pointer.clientX = e.clientX;
    pointer.clientY = e.clientY;
  });

  canvas.addEventListener("pointerleave", () => {
    pointer.x = -2;
    pointer.y = -2;
    hud.setHover(null);
  });

  canvas.addEventListener("click", () => {
    if (inMenu || hud.isAnyOverlayOpen()) return;
    // En 3ª o 1ª persona, un clic captura el ratón para seguimiento fluido (como en referencia)
    if (rig.wantsPointerLock() && !rig.isLocked()) {
      if ((rig.dragMoved || 0) <= 5) {
        const hit = pickHotspot();
        if (hit && ZONE_BY_ID[hit.userData.zoneId]) {
          inspectStation(hit.userData.zoneId);
          return;
        }
      }
      rig.lockPointer();
      return;
    }
    if ((rig.dragMoved || 0) > 5) return;
    const hit = pickHotspot();
    if (hit) {
      const zone = ZONE_BY_ID[hit.userData.zoneId];
      if (zone) {
        inspectStation(zone.id);
      }
    }
  });

  const unlockAudio = () => {
    audio?.ensure();
    window.removeEventListener("pointerdown", unlockAudio);
    window.removeEventListener("keydown", unlockAudio);
  };
  window.addEventListener("pointerdown", unlockAudio, { once: true });
  window.addEventListener("keydown", unlockAudio, { once: true });
}

function onResize() {
  if (!renderer) return;
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(w, h);
}

let hoverCheck = 0;
function pickHotspot() {
  if (!park || pointer.x < -1.5) return null;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(park.hotspots, false);
  return hits.length ? hits[0].object : null;
}

function updateHover() {
  const now = performance.now();
  if (now - hoverCheck < 65) return;
  hoverCheck = now;
  if (rig.isLocked()) {
    if (hovered) {
      hovered = null;
      hud.setHover(null);
    }
    return;
  }
  const hit = pickHotspot();
  if (hit) {
    hovered = hit;
    hud.setHover(
      ZONE_BY_ID[hit.userData.zoneId],
      pointer.clientX ?? window.innerWidth / 2,
      pointer.clientY ?? window.innerHeight / 2
    );
    canvas.style.cursor = "pointer";
  } else if (hovered) {
    hovered = null;
    hud.setHover(null);
    canvas.style.cursor = rig.wantsPointerLock() ? "crosshair" : "grab";
  }
}

/* ------------------------------------------------------------------ */
boot();

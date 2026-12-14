/* =========================================================================
   HUD Estilo Juego: interfaz minimalista, brújula, energía, prompt [E] y
   modales interactivos (Mapa Plano General, Códice de Estación, Pausa, Ayuda).
   ========================================================================= */
import { ZONES, SITE, ZONE_BY_ID } from "../data/zones.js";
import { PARK_BOUNDARY, ROADS, PATHS, PLAZAS, TOUR_LEGS, CENTRAL_FOREST_BOX } from "../world/layout.js";
import { clamp } from "../core/utils.js";

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "parqueNavidadDescubiertas.v2";

const MODAL_IDS = ["loading", "intro", "pauseModal", "mapModal", "zoneModal", "siteModal", "helpModal"];

export class HUD {
  constructor(handlers = {}) {
    this.h = handlers;
    this.activeZone = "entrada";
    this.mode = "aerial";
    this.day = false;
    this.muted = false;
    this.cinema = false;
    this.guideActive = false;
    this.discovered = new Set(this.loadDiscovered());
    this.dots = [];
    this.mapBase = null;
    this.lastView = { x: -40, z: 38, yaw: 0 };

    this.buildCompassTicks();
    this.buildStationDots();
    this.buildIntroList();
    this.buildMapStationList();
    this.buildSiteModal();
    this.buildMapBase();
    this.bind();
    this.refreshProgressUI();
  }

  /* ---------------------------------------------------------------- */
  /*  Persistencia de estaciones descubiertas                          */
  /* ---------------------------------------------------------------- */
  loadDiscovered() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((id) => ZONE_BY_ID[id]) : [];
    } catch {
      return [];
    }
  }

  saveDiscovered() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.discovered]));
    } catch {
      /* ignore */
    }
  }

  discoverZone(zoneId) {
    if (!ZONE_BY_ID[zoneId]) return false;
    const isNew = !this.discovered.has(zoneId);
    if (isNew) {
      this.discovered.add(zoneId);
      this.saveDiscovered();
      this.buildMapBase(); // actualiza color en mapa base
      this.refreshProgressUI();
    }
    return isNew;
  }

  nextUndiscovered(fromX, fromZ) {
    let best = null;
    let bestDist = Infinity;
    for (const z of ZONES) {
      if (this.discovered.has(z.id)) continue;
      const d = Math.hypot(z.pos[0] - fromX, z.pos[1] - fromZ);
      if (d < bestDist) {
        bestDist = d;
        best = z;
      }
    }
    return best;
  }

  refreshProgressUI() {
    const count = this.discovered.size;
    const total = ZONES.length;
    const fc = $("foundCount");
    if (fc) fc.textContent = `${count} / ${total}`;
    const ip = $("introProgress");
    if (ip) ip.textContent = `${count} / ${total}`;
    const ps = $("pauseSummary");
    if (ps) ps.textContent = `Has descubierto ${count} de ${total} estaciones del Parque La Navidad.`;

    ZONES.forEach((z, idx) => {
      const done = this.discovered.has(z.id);
      if (this.dots[idx]) this.dots[idx].classList.toggle("on", done);
    });
    this.buildIntroList();
    this.buildMapStationList();
  }

  /* ---------------------------------------------------------------- */
  /*  Construcción de widgets                                          */
  /* ---------------------------------------------------------------- */
  buildCompassTicks() {
    const comp = $("compass");
    if (!comp) return;
    for (let i = 0; i < 24; i++) {
      const tick = document.createElement("span");
      tick.style.cssText = `position:absolute;left:50%;top:50%;width:2px;height:4px;margin-left:-1px;margin-top:-49px;transform-origin:50% 49px;transform:rotate(${i * 15}deg);background:rgba(233,196,106,${i % 6 === 0 ? 0.52 : 0.18});border-radius:1px;`;
      comp.appendChild(tick);
    }
  }

  buildStationDots() {
    const wrap = $("stationDots");
    if (!wrap) return;
    wrap.innerHTML = "";
    this.dots = ZONES.map(() => {
      const i = document.createElement("i");
      wrap.appendChild(i);
      return i;
    });
  }

  buildIntroList() {
    const list = $("introRouteList");
    if (!list) return;
    list.innerHTML = "";
    for (const z of ZONES) {
      const done = this.discovered.has(z.id);
      const btn = document.createElement("button");
      btn.className = "route-item" + (done ? " done" : "");
      btn.innerHTML = `
        <span class="num">${String(z.num).padStart(2, "0")}</span>
        <span class="nm">${z.name}</span>
        <span class="st">${done ? "✦" : "○"}</span>
      `;
      btn.addEventListener("click", () => this.h.onStartAtZone?.(z.id));
      list.appendChild(btn);
    }
  }

  buildMapStationList() {
    const list = $("mapStationList");
    if (!list) return;
    list.innerHTML = "";
    for (const z of ZONES) {
      const done = this.discovered.has(z.id);
      const row = document.createElement("div");
      row.className = "map-row" + (this.activeZone === z.id ? " active" : "");
      row.innerHTML = `
        <span class="m-num">${done ? "✦" : String(z.num).padStart(2, "0")}</span>
        <div class="m-title">${z.short}<span class="m-sub">${z.tagline}</span></div>
        <button class="btn tiny ghost" data-ficha="${z.id}">Ficha</button>
        <button class="btn tiny" data-go="${z.id}">Viajar</button>
      `;
      row.querySelector("[data-ficha]")?.addEventListener("click", () => {
        this.closeModal("mapModal", false);
        this.showInfo(z.id);
      });
      row.querySelector("[data-go]")?.addEventListener("click", () => {
        this.closeModal("mapModal", false);
        this.h.onTeleport?.(z.id);
      });
      list.appendChild(row);
    }
  }

  buildSiteModal() {
    const f = SITE.ficha;
    const set = (id, text) => { const el = $(id); if (el) el.textContent = text; };
    set("siteLocation", f.ubicacion);
    set("siteImportance", f.importancia);
    set("siteHow", f.comoLlegar);
    const list = (id, items) => {
      const el = $(id);
      if (!el) return;
      el.innerHTML = "";
      items.forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        el.appendChild(li);
      });
    };
    list("siteActivities", f.actividades);
    list("siteTips", f.recomendaciones);
  }

  /* ---------------------------------------------------------------- */
  /*  Eventos de UI                                                    */
  /* ---------------------------------------------------------------- */
  isAnyOverlayOpen() {
    return MODAL_IDS.some((id) => {
      const el = $(id);
      return el && !el.classList.contains("hidden");
    });
  }

  closeAllModals(resumeGame = true) {
    for (const id of ["pauseModal", "mapModal", "zoneModal", "siteModal", "helpModal"]) {
      $(id)?.classList.add("hidden");
    }
    if (resumeGame) this.h.onResumeFromModal?.();
  }

  closeModal(id, resumeGame = true) {
    $(id)?.classList.add("hidden");
    if (resumeGame && !this.isAnyOverlayOpen()) {
      this.h.onResumeFromModal?.();
    }
  }

  bind() {
    // Portada
    $("startThird")?.addEventListener("click", () => this.h.onStart?.("third"));
    $("startTour")?.addEventListener("click", () => this.h.onStart?.("tour"));
    $("startWalk")?.addEventListener("click", () => this.h.onStart?.("walk"));
    $("startAerial")?.addEventListener("click", () => this.h.onStart?.("aerial"));
    $("introSiteBtn")?.addEventListener("click", () => this.showSite());

    // HUD superior
    $("guideBtn")?.addEventListener("click", () => this.h.onToggleGuide?.());
    $("mapBtn")?.addEventListener("click", () => this.toggleMap());
    $("cameraBtn")?.addEventListener("click", () => this.h.onCamera?.());
    $("infoBtn")?.addEventListener("click", () => this.h.onInfo?.());
    $("lightBtn")?.addEventListener("click", () => this.h.onLight?.());
    $("soundBtn")?.addEventListener("click", () => this.h.onSound?.());
    $("menuBtnHud")?.addEventListener("click", () => this.showPause());

    // Controles de Recorrido Guiado
    $("playBtn")?.addEventListener("click", () => this.h.onPlay?.());
    $("prevBtn")?.addEventListener("click", () => this.h.onPrev?.());
    $("nextBtn")?.addEventListener("click", () => this.h.onNext?.());
    $("resetTourBtn")?.addEventListener("click", () => this.h.onReset?.());
    $("tourFichaBtn")?.addEventListener("click", () => this.h.onInfo?.());

    // Pausa
    $("resumeBtn")?.addEventListener("click", () => this.closeAllModals(true));
    $("pauseMapBtn")?.addEventListener("click", () => {
      $("pauseModal")?.classList.add("hidden");
      this.toggleMap(true);
    });
    $("pauseSiteBtn")?.addEventListener("click", () => {
      $("pauseModal")?.classList.add("hidden");
      this.showSite();
    });
    $("pauseHelpBtn")?.addEventListener("click", () => {
      $("pauseModal")?.classList.add("hidden");
      this.toggleHelp(true);
    });
    $("pauseResetBtn")?.addEventListener("click", () => {
      this.closeAllModals(false);
      this.h.onReset?.();
    });
    $("pauseIntroBtn")?.addEventListener("click", () => {
      this.closeAllModals(false);
      this.h.onBackToIntro?.();
    });
    document.querySelectorAll("#pauseModal [data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = btn.getAttribute("data-mode");
        this.closeAllModals(false);
        this.h.onSelectMode?.(m);
      });
    });

    // Acciones en Ficha de Estación
    $("infoWalkHere")?.addEventListener("click", () => {
      const z = this.activeZone;
      this.closeModal("zoneModal", false);
      this.h.onTeleport?.(z);
    });
    $("infoFocusHere")?.addEventListener("click", () => {
      const z = this.activeZone;
      this.closeModal("zoneModal", false);
      this.h.onZone?.(z, true);
    });
    $("infoSite")?.addEventListener("click", () => {
      $("zoneModal")?.classList.add("hidden");
      this.showSite();
    });

    // Acción en Mapa
    $("mapStartTourBtn")?.addEventListener("click", () => {
      const z = this.activeZone;
      this.closeModal("mapModal", false);
      this.h.onStartTourAt?.(z);
    });

    // Cerrar modales por botón o fondo
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-close");
        this.closeModal(id, true);
      });
    });
    for (const id of ["pauseModal", "mapModal", "zoneModal", "siteModal", "helpModal"]) {
      $(id)?.addEventListener("click", (e) => {
        if (e.target === $(id)) this.closeModal(id, true);
      });
    }

    // Clic sobre una estación en el Plano General
    $("parkMapCanvas")?.addEventListener("click", (e) => {
      const canvasEl = e.currentTarget;
      const rect = canvasEl.getBoundingClientRect();
      const map = this.mapCoords(canvasEl.width, canvasEl.height);
      const px = (e.clientX - rect.left) * (canvasEl.width / rect.width);
      const py = (e.clientY - rect.top) * (canvasEl.height / rect.height);
      const x = (px - map.ox) / map.s;
      const z = (py - map.oy) / map.s;
      let best = null;
      let bestD = 15;
      for (const zone of ZONES) {
        const d = Math.hypot(x - zone.pos[0], z - zone.pos[1]);
        if (d < bestD) { bestD = d; best = zone; }
      }
      if (best) {
        this.closeModal("mapModal", false);
        this.h.onTeleport?.(best.id);
      }
    });
  }

  /* ---------------------------------------------------------------- */
  /*  Estados de Pantalla                                              */
  /* ---------------------------------------------------------------- */
  setLoading(pct, status, tip) {
    const p = Math.round(pct);
    const fill = $("loadFill");
    if (fill) fill.style.width = `${p}%`;
    const pctEl = $("loadPct");
    if (pctEl) pctEl.textContent = `${p}%`;
    if (status) {
      const el = $("loadStatus");
      if (el) el.textContent = status;
    }
    if (tip) {
      const el = $("loadTip");
      if (el) el.innerHTML = tip;
    }
  }

  hideLoading() {
    $("loading")?.classList.add("hidden");
  }

  showIntro() {
    $("hud")?.classList.add("hidden");
    this.buildIntroList();
    $("intro")?.classList.remove("hidden");
  }

  hideIntro() {
    $("intro")?.classList.add("hidden");
    $("hud")?.classList.remove("hidden");
  }

  flashVeil(cb) {
    const v = $("veil");
    if (!v) { cb?.(); return; }
    v.classList.add("show");
    setTimeout(() => {
      cb?.();
      setTimeout(() => v.classList.remove("show"), 80);
    }, 220);
  }

  setMode(mode, zoneId) {
    this.mode = mode;
    const labels = {
      third: "3ª Persona",
      walk: "1ª Persona",
      tour: "Recorrido",
      aerial: "Vista Aérea",
      focus: "Enfoque",
    };
    const el = $("modeLabel");
    if (el) el.textContent = labels[mode] || mode;

    $("crosshair")?.classList.toggle("hidden", mode !== "walk");
    $("tourBar")?.classList.toggle("hidden", mode !== "tour");
    $("staminaPanel")?.classList.toggle("hidden", mode !== "third" && mode !== "walk");
    if (mode !== "third" && mode !== "walk") {
      this.setPrompt(null);
      this.setLockHint(false);
    }

    document.querySelectorAll("#pauseModal [data-mode]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-mode") === mode);
    });
    if (zoneId) this.setZone(zoneId);
  }

  setLockHint(visible) {
    $("lockHint")?.classList.toggle("hidden", !visible);
  }

  setPrompt(zone) {
    const pr = $("prompt");
    if (!pr) return;
    if (!zone) {
      pr.classList.remove("show");
      return;
    }
    const nm = $("promptName");
    if (nm) nm.textContent = zone.short || zone.name;
    pr.classList.add("show");
  }

  setStamina(pct, nearZoneName = "") {
    const p = clamp(pct, 0, 100);
    const fill = $("staminaFill");
    if (fill) fill.style.width = `${p.toFixed(1)}%`;
    $("staminaBar")?.classList.toggle("low", p < 25);
    if (nearZoneName) {
      const nz = $("nearZoneLabel");
      if (nz) nz.textContent = nearZoneName;
    }
  }

  updateCompass(camYaw, guideTarget = null, playerPos = null, currentZoneName = "") {
    const needle = $("needle");
    const comp = $("compass");
    const dest = $("compassDest");
    if (!needle || !comp || !dest) return;

    if (guideTarget && playerPos) {
      const dx = guideTarget.pos[0] - playerPos.x;
      const dz = guideTarget.pos[1] - playerPos.z;
      const targetHeading = Math.atan2(dx, -dz);
      const rel = targetHeading + camYaw;
      needle.style.transform = `rotate(${rel}rad)`;
      comp.classList.add("guide");
      const dist = Math.round(Math.hypot(dx, dz));
      dest.textContent = `✦ ${guideTarget.short.toUpperCase()} · ${dist} m`;
      dest.classList.add("guide");
    } else {
      needle.style.transform = `rotate(${camYaw}rad)`;
      comp.classList.remove("guide");
      dest.textContent = (currentZoneName || "NORTE").toUpperCase();
      dest.classList.remove("guide");
    }
  }

  setGuideActive(active) {
    this.guideActive = active;
    $("guideBtn")?.classList.toggle("active", active);
  }

  toggleCinema() {
    this.cinema = !this.cinema;
    $("hud")?.classList.toggle("cinema", this.cinema);
    return this.cinema;
  }

  setZone(zoneId) {
    const zone = ZONE_BY_ID[zoneId];
    if (!zone) return;
    this.activeZone = zoneId;
    const nz = $("nearZoneLabel");
    if (nz) nz.textContent = zone.short;
  }

  setTourInfo(info) {
    if (!info) return;
    const zone = info.zone;
    const z = $("tpZone"), c = $("tpCount"), f = $("tpFill");
    if (z) z.textContent = `${String(zone.num).padStart(2, "0")} · ${zone.name}`;
    if (c) c.textContent = `${info.index + 1} / ${ZONES.length}`;
    if (f) f.style.width = `${Math.round(info.progress * 100)}%`;
    if (this.activeZone !== zone.id) this.setZone(zone.id);
    const play = $("playBtn");
    if (play) {
      play.querySelector(".i-play")?.classList.toggle("hidden", !info.paused);
      play.querySelector(".i-pause")?.classList.toggle("hidden", info.paused);
    }
  }

  setPaused(paused) {
    const play = $("playBtn");
    if (play) {
      play.querySelector(".i-play")?.classList.toggle("hidden", !paused);
      play.querySelector(".i-pause")?.classList.toggle("hidden", paused);
    }
  }

  setAudio(muted) {
    this.muted = muted;
    $("soundBtn")?.querySelector(".i-on")?.classList.toggle("hidden", muted);
    $("soundBtn")?.querySelector(".i-off")?.classList.toggle("hidden", !muted);
  }

  setDay(day) {
    this.day = day;
  }

  toast(msg, ms = 2600) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove("show"), ms);
  }

  setFPS(fps) {
    const el = $("fps");
    if (el) el.textContent = `${Math.round(fps)} FPS`;
  }

  setHover(zone, x, y) {
    const el = $("hoverLabel");
    if (!el) return;
    if (!zone) {
      el.classList.add("hidden");
      return;
    }
    el.textContent = `${String(zone.num).padStart(2, "0")} · ${zone.name}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.classList.remove("hidden");
  }

  /* ---------------------------------------------------------------- */
  /*  Apertura de Modales                                              */
  /* ---------------------------------------------------------------- */
  showPause() {
    this.h.onModalOpening?.();
    this.refreshProgressUI();
    document.querySelectorAll("#pauseModal [data-mode]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-mode") === this.mode);
    });
    $("pauseModal")?.classList.remove("hidden");
  }

  showInfo(zoneId) {
    const zone = ZONE_BY_ID[zoneId];
    if (!zone) return;
    this.h.onModalOpening?.();
    this.activeZone = zoneId;
    const isDisc = this.discovered.has(zoneId);
    const photo = $("infoPhoto");
    if (photo) photo.style.backgroundImage = `url("${zone.photo}")`;
    const set = (id, t) => { const el = $(id); if (el) el.textContent = t; };
    set("infoKicker", `Estación ${String(zone.num).padStart(2, "0")} / ${ZONES.length} · ${isDisc ? "Descubierta ✦" : "Ficha Turística"}`);
    set("infoTitle", zone.name);
    set("infoTagline", zone.tagline);
    set("infoDesc", zone.description);
    set("infoLocation", zone.info.ubicacion);
    set("infoImportance", zone.info.importancia);
    const fill = (id, items) => {
      const el = $(id);
      if (!el) return;
      el.innerHTML = "";
      items.forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        el.appendChild(li);
      });
    };
    fill("infoActivities", zone.info.actividades);
    fill("infoTips", zone.info.recomendaciones);
    $("zoneModal")?.classList.remove("hidden");
  }

  hideInfo() {
    this.closeModal("zoneModal", true);
  }

  toggleMap(force) {
    const el = $("mapModal");
    if (!el) return;
    const open = force !== undefined ? force : el.classList.contains("hidden");
    if (open) {
      this.h.onModalOpening?.();
      this.buildMapStationList();
      this.drawParkMap(this.lastView);
      el.classList.remove("hidden");
    } else {
      this.closeModal("mapModal", true);
    }
  }

  toggleHelp(force) {
    const el = $("helpModal");
    if (!el) return;
    const open = force !== undefined ? force : el.classList.contains("hidden");
    if (open) {
      this.h.onModalOpening?.();
      el.classList.remove("hidden");
    } else {
      this.closeModal("helpModal", true);
    }
  }

  showSite() {
    this.h.onModalOpening?.();
    $("siteModal")?.classList.remove("hidden");
  }

  /* ---------------------------------------------------------------- */
  /*  Plano General Cartográfico Interactivo                           */
  /* ---------------------------------------------------------------- */
  mapCoords(W = 520, H = 580) {
    const minX = -88, maxX = 66, minZ = -124, maxZ = 112;
    const pad = 22;
    const s = Math.min((W - pad * 2) / (maxX - minX), (H - pad * 2) / (maxZ - minZ));
    return {
      s,
      ox: (W - (maxX - minX) * s) / 2 - minX * s,
      oy: (H - (maxZ - minZ) * s) / 2 - minZ * s,
      W,
      H,
    };
  }

  buildMapBase() {
    const W = 520, H = 580;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const m = this.mapCoords(W, H);
    const X = (x) => m.ox + x * m.s;
    const Y = (z) => m.oy + z * m.s;

    // Fondo nocturno cartográfico
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0a1720");
    g.addColorStop(1, "#061017");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Avenidas (Av. Las Américas, Av. Guayana, Cuchivero)
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const road of ROADS) {
      ctx.strokeStyle = "rgba(130, 144, 160, 0.28)";
      ctx.lineWidth = road.width * m.s;
      ctx.beginPath();
      road.points.forEach(([x, z], i) => (i ? ctx.lineTo(X(x), Y(z)) : ctx.moveTo(X(x), Y(z))));
      ctx.stroke();
    }

    // Polígono verde del parque
    ctx.beginPath();
    PARK_BOUNDARY.forEach(([x, z], i) => (i ? ctx.lineTo(X(x), Y(z)) : ctx.moveTo(X(x), Y(z))));
    ctx.closePath();
    ctx.fillStyle = "rgba(56, 122, 74, 0.32)";
    ctx.fill();
    ctx.strokeStyle = "rgba(128, 186, 114, 0.55)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Mancha del Bosque Central
    ctx.fillStyle = "rgba(38, 96, 54, 0.42)";
    ctx.beginPath();
    ctx.ellipse(X(18), Y(-14), 32 * m.s, 36 * m.s, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(190, 226, 185, 0.42)";
    ctx.font = "700 10px 'Segoe UI', Arial";
    ctx.textAlign = "center";
    ctx.fillText("BOSQUE CENTRAL", X(20), Y(-12));

    // Plaza de las Banderas (CVG) referencia suroeste
    ctx.beginPath();
    ctx.arc(X(-64), Y(96), 13 * m.s, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(210, 140, 108, 0.25)";
    ctx.fill();
    ctx.fillStyle = "rgba(245, 236, 218, 0.45)";
    ctx.font = "600 9px 'Segoe UI', Arial";
    ctx.fillText("Plaza Banderas", X(-56), Y(106));

    // Plazas internas
    for (const p of PLAZAS) {
      ctx.beginPath();
      ctx.arc(X(p.x), Y(p.z), Math.max(4, p.r * m.s * 0.62), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(232, 220, 198, 0.14)";
      ctx.fill();
    }

    // Senderos secundarios
    for (const path of PATHS) {
      ctx.beginPath();
      path.points.forEach(([x, z], i) => (i ? ctx.lineTo(X(x), Y(z)) : ctx.moveTo(X(x), Y(z))));
      ctx.strokeStyle = "rgba(235, 224, 202, 0.34)";
      ctx.lineWidth = Math.max(2.2, path.width * m.s * 0.65);
      ctx.stroke();
    }

    // Ruta destacada roja/coral con línea punteada central (como el PLANO GENERAL)
    ctx.strokeStyle = "rgba(226, 98, 76, 0.85)";
    ctx.lineWidth = 4.5;
    for (const leg of TOUR_LEGS) {
      ctx.beginPath();
      leg.forEach(([x, z], i) => (i ? ctx.lineTo(X(x), Y(z)) : ctx.moveTo(X(x), Y(z))));
      ctx.stroke();
    }
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(255, 244, 224, 0.8)";
    ctx.lineWidth = 1.3;
    for (const leg of TOUR_LEGS) {
      ctx.beginPath();
      leg.forEach(([x, z], i) => (i ? ctx.lineTo(X(x), Y(z)) : ctx.moveTo(X(x), Y(z))));
      ctx.stroke();
    }
    ctx.restore();

    // Estaciones numeradas
    for (const zone of ZONES) {
      const x = X(zone.pos[0]);
      const y = Y(zone.pos[1]);
      const disc = this.discovered.has(zone.id);
      ctx.beginPath();
      ctx.arc(x, y, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = disc ? "#133a2c" : "#18140c";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = disc ? "#6ee7b7" : "#e9c46a";
      ctx.stroke();

      ctx.fillStyle = disc ? "#a7f3d0" : "#f8e2a6";
      ctx.font = "800 9.5px 'Segoe UI', Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(zone.num).padStart(2, "0"), x, y + 0.5);
    }

    // Etiquetas de avenidas
    ctx.save();
    ctx.fillStyle = "rgba(245, 236, 218, 0.44)";
    ctx.font = "700 9.5px 'Segoe UI', Arial";
    ctx.translate(X(-62), Y(22));
    ctx.rotate(1.33);
    ctx.fillText("AV. LAS AMÉRICAS", 0, 0);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(245, 236, 218, 0.44)";
    ctx.font = "700 9.5px 'Segoe UI', Arial";
    ctx.translate(X(-54), Y(-92));
    ctx.rotate(-0.75);
    ctx.fillText("AV. GUAYANA", 0, 0);
    ctx.restore();

    this.mapBase = canvas;
  }

  drawParkMap(view) {
    if (view) this.lastView = view;
    const canvas = $("parkMapCanvas");
    if (!canvas || !this.mapBase) return;
    if ($("mapModal")?.classList.contains("hidden")) return;

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(this.mapBase, 0, 0);

    const m = this.mapCoords(canvas.width, canvas.height);
    const X = (x) => m.ox + x * m.s;
    const Y = (z) => m.oy + z * m.s;

    // Resaltar estación activa
    const zone = ZONE_BY_ID[this.activeZone];
    if (zone) {
      ctx.beginPath();
      ctx.arc(X(zone.pos[0]), Y(zone.pos[1]), 14, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(233, 196, 106, 0.85)";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Posición y rumbo en vivo del jugador / cámara
    const v = this.lastView;
    if (v && Number.isFinite(v.x)) {
      const x = X(v.x);
      const y = Y(v.z);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-(v.yaw ?? 0));
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(6, 7);
      ctx.lineTo(0, 3.2);
      ctx.lineTo(-6, 7);
      ctx.closePath();
      ctx.fillStyle = "#7ff0cf";
      ctx.shadowColor = "rgba(127, 240, 207, 0.95)";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.restore();
    }
  }
}

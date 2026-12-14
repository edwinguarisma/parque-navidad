/* =========================================================================
   Materiales compartidos (PBR) y materiales emisivos para las luces.
   ========================================================================= */
import * as THREE from "../../vendor/three.module.js";

export function createMaterials(tex) {
  const std = (opts) => new THREE.MeshStandardMaterial(opts);
  const m = {};

  m.grass = std({ map: tex.grass, color: 0xb8c49c, roughness: 0.96, metalness: 0 });
  m.ground = std({ map: tex.dirt, color: 0x998c7c, roughness: 1, metalness: 0 });
  m.dirt = std({ map: tex.dirtPatch, roughness: 1, metalness: 0 });
  m.road = std({ map: tex.asphalt, roughness: 0.94, metalness: 0 });
  m.concrete = std({ map: tex.concrete, roughness: 0.9, metalness: 0 });
  m.path = std({ map: tex.concrete, color: 0xd8d2c4, roughness: 0.92 });
  m.pathAlt = std({ map: tex.concrete, color: 0xc9c2b2, roughness: 0.92 });
  m.brick = std({ map: tex.brick, roughness: 0.9 });
  m.curb = std({ map: tex.curb, roughness: 0.8 });
  m.wood = std({ map: tex.wood, roughness: 0.82 });
  m.woodH = std({ map: tex.woodH, roughness: 0.82 });
  m.woodDark = std({ map: tex.wood, color: 0x8a5b3e, roughness: 0.85 });
  m.terracottaTiles = std({ map: tex.terracottaTiles, roughness: 0.78, metalness: 0.04 });
  m.aluminum = std({ map: tex.metal, color: 0xdce2ea, roughness: 0.28, metalness: 0.82 });
  m.skyBluePad = std({ color: 0x5d9ac2, roughness: 0.82, metalness: 0.02 });
  m.gingerbreadMural = std({ map: tex.gingerbreadMural, roughness: 0.78 });
  m.roof = std({ map: tex.roofMetal, roughness: 0.68, metalness: 0.18 });
  m.metal = std({ map: tex.metal, roughness: 0.52, metalness: 0.65 });
  m.metalDark = std({ color: 0x24282c, roughness: 0.5, metalness: 0.6 });
  m.black = std({ color: 0x1b1e21, roughness: 0.62, metalness: 0.35 });
  m.white = std({ color: 0xf1ece1, roughness: 0.55 });
  m.snow = std({ color: 0xf7f4ec, roughness: 0.82 });
  m.cream = std({ color: 0xe9dfc9, roughness: 0.8 });
  m.red = std({ color: 0xb23535, roughness: 0.55 });
  m.redDeep = std({ color: 0x8c2424, roughness: 0.6 });
  m.green = std({ color: 0x2f6f4f, roughness: 0.62 });
  m.greenDeep = std({ color: 0x1f4d3a, roughness: 0.68 });
  m.greenLight = std({ color: 0x3f8a60, roughness: 0.6 });
  m.yellow = std({ color: 0xd9a441, roughness: 0.55 });
  m.gold = std({ color: 0xd9a441, roughness: 0.32, metalness: 0.55 });
  m.blue = std({ color: 0x2d5f9a, roughness: 0.6 });
  m.blueDeep = std({ color: 0x16365e, roughness: 0.62 });
  m.purple = std({ color: 0x5b3a7e, roughness: 0.6 });
  m.orange = std({ color: 0xd97a32, roughness: 0.6 });
  m.pink = std({ color: 0xd9718f, roughness: 0.6 });
  m.skin = std({ color: 0xd7a079, roughness: 0.75 });
  m.beard = std({ color: 0xf2efe7, roughness: 0.9 });
  m.hedge = std({ map: tex.hedge, roughness: 1 });
  m.fabricGreen = std({ map: tex.fabricGreen, roughness: 0.9, side: THREE.DoubleSide });
  m.fabricRed = std({ map: tex.fabricRed, roughness: 0.9, side: THREE.DoubleSide });
  m.candy = std({ map: tex.candy, roughness: 0.48 });
  m.gingerbread = std({ map: tex.gingerbread, roughness: 0.78 });
  m.bark = std({ color: 0x6b4d38, roughness: 0.95 });
  m.barkPale = std({ color: 0x9c8b74, roughness: 0.95 });
  m.leaf = std({ color: 0x3f6b37, roughness: 0.9 });
  m.leafDeep = std({ color: 0x2b4f2b, roughness: 0.92 });
  m.palm = std({ color: 0x3c6b3c, roughness: 0.85, side: THREE.DoubleSide });
  m.tarp = std({ color: 0x1d5c48, roughness: 0.88, side: THREE.DoubleSide });

  m.lampGlass = new THREE.MeshBasicMaterial({ color: 0xfff2cf, toneMapped: false });
  m.bulbWarm = new THREE.MeshBasicMaterial({ color: 0xffd98f, toneMapped: false });
  m.bulbCool = new THREE.MeshBasicMaterial({ color: 0xe8f4ff, toneMapped: false });
  m.bulbRed = new THREE.MeshBasicMaterial({ color: 0xff6152, toneMapped: false });
  m.bulbGreen = new THREE.MeshBasicMaterial({ color: 0x6dffb0, toneMapped: false });
  m.windowWarm = new THREE.MeshBasicMaterial({ color: 0xffc46b, toneMapped: false });
  m.windowCool = new THREE.MeshBasicMaterial({ color: 0xbfe2ff, toneMapped: false });
  m.starGold = new THREE.MeshBasicMaterial({ color: 0xffe4a3, toneMapped: false });
  m.starWhite = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  m.treeWhite = new THREE.MeshStandardMaterial({
    color: 0xf6f1e2,
    emissive: 0xffe9b8,
    emissiveIntensity: 1.4,
    roughness: 0.5,
  });
  m.moon = new THREE.MeshBasicMaterial({ color: 0xfff5d8, toneMapped: false });

  const sign = (key, opts = {}) =>
    new THREE.MeshBasicMaterial({ map: tex[key], transparent: !!opts.transparent, toneMapped: false, side: opts.side ?? THREE.FrontSide });
  m.signBienvenidos = sign("signBienvenidos");
  m.signReglamentos = sign("signReglamentos");
  m.signTroll = sign("signTroll");
  m.signMolino = sign("signMolino");
  m.signEnceitalo = sign("signEnceitalo");
  m.signDulces = sign("signDulces");
  m.signFelizNavidad = sign("signFelizNavidad", { transparent: true, side: THREE.DoubleSide });
  m.signAnoNuevo = sign("signAnoNuevo", { transparent: true, side: THREE.DoubleSide });
  m.signArcoParque = sign("signArcoParque", { side: THREE.DoubleSide });
  m.signCircular = sign("signCircular", { transparent: true, side: THREE.DoubleSide });

  m.fence = new THREE.MeshStandardMaterial({
    map: tex.fenceAlpha,
    transparent: true,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
    roughness: 0.6,
    metalness: 0.3,
    color: 0x8fa08f,
  });
  m.fencePicketRed = std({ color: 0xa32f2f, roughness: 0.6 });
  m.fencePicketGreen = std({ color: 0x245c3e, roughness: 0.6 });

  m.glow = (color = 0xffd9a0, opacity = 0.85) =>
    new THREE.SpriteMaterial({
      map: tex.glowWarm,
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });

  m.glowCool = (opacity = 0.8) =>
    new THREE.SpriteMaterial({
      map: tex.glow,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });

  return m;
}

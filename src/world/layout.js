/* =========================================================================
   Trazado real del Parque La Navidad (Puerto Ordaz, Ciudad Guayana)
   Alineado con PLANO GENERAL, imagen satelital y videos de recorrido.
   Norte = -Z, Sur = +Z, Este = +X, Oeste = -X · 1 unidad = 1 metro.
   ========================================================================= */

export const PARK_BOUNDARY = [
  [-62, -62],
  [-48, -84],
  [-26, -104],
  [-4, -108],
  [26, -94],
  [54, -72],
  [58, -42],
  [60, -4],
  [58, 34],
  [44, 68],
  [18, 92],
  [-18, 100],
  [-34, 72],
  [-46, 32],
  [-56, -12],
];

export const ROADS = [
  {
    id: "americas",
    name: "Avenida Las Américas / Carrera Macagua",
    width: 15,
    points: [
      [-74, -56],
      [-66, -16],
      [-56, 28],
      [-45, 70],
      [-34, 108],
    ],
  },
  {
    id: "guayana",
    name: "Avenida Guayana",
    width: 16,
    points: [
      [-92, -46],
      [-72, -74],
      [-44, -102],
      [-14, -122],
      [14, -126],
    ],
  },
  {
    id: "cuchivero",
    name: "Calle Cuchivero",
    width: 13,
    points: [
      [-40, 110],
      [-6, 106],
      [30, 96],
      [68, 82],
    ],
  },
];

/* Senderos peatonales reales (Ruta destacada del Plano General) */
export const PATHS = [
  {
    id: "acceso-principal",
    width: 4.0,
    brickGrid: true,
    points: [
      [-46, 39],
      [-37, 37],
      [-30, 36],
    ],
  },
  {
    id: "paseo-sur-arbol",
    width: 3.8,
    brickGrid: true,
    points: [
      [-30, 36],
      [-26, 44],
      [-22, 54],
      [-18, 65],
      [-15, 75],
      [-12, 83],
    ],
  },
  {
    id: "circuito-sur-troll",
    width: 3.2,
    points: [
      [-12, 83],
      [-2, 79],
      [8, 70],
      [18, 60],
      [22, 50],
      [18, 39],
      [9, 31],
      [0, 27],
      [-14, 30],
      [-30, 36],
    ],
  },
  {
    id: "enlace-parque-sur",
    width: 2.6,
    points: [
      [-20, 58],
      [-6, 56],
      [8, 54],
    ],
  },
  {
    id: "corredor-oeste-tren",
    width: 3.5,
    brickGrid: true,
    points: [
      [-30, 36],
      [-33, 24],
      [-35, 13],
      [-36, 2],
      [-38, -10],
      [-40, -21],
      [-45, -29],
      [-51, -34],
    ],
  },
  {
    id: "sendero-norte-molino",
    width: 3.3,
    points: [
      [-51, -34],
      [-53, -43],
      [-49, -52],
      [-43, -61],
      [-37, -70],
      [-30, -80],
      [-23, -87],
      [-16, -91],
    ],
  },
  {
    id: "sendero-este-mirador",
    width: 3.0,
    points: [
      [-16, -91],
      [-6, -98],
      [7, -94],
      [22, -84],
      [38, -72],
      [42, -66],
      [24, -62],
      [4, -61],
      [-16, -64],
      [-35, -70],
    ],
  },
  {
    id: "atajo-mirador",
    width: 2.5,
    points: [
      [-4, -96],
      [1, -80],
      [3, -62],
    ],
  },
  {
    id: "sendero-bosque-oeste",
    width: 2.4,
    points: [
      [-40, -21],
      [-33, -34],
      [-31, -48],
      [-34, -68],
    ],
  },
];

/* Plazas y plataformas pavimentadas */
export const PLAZAS = [
  { id: "entrada", x: -31, z: 36, r: 9.5 },
  { id: "kiosco-plaza", x: -23, z: 49, r: 9.0 },
  { id: "fotos-plaza", x: -18, z: 62, r: 8.0 },
  { id: "arbol", x: -12, z: 85, r: 11.5 },
  { id: "troll", x: 1, z: 26, r: 7.2 },
  { id: "banos", x: -40, z: -22, r: 6.8 },
  { id: "molino", x: -16, z: -92, r: 10.5 },
];

/* Aparición inicial del jugador: frente a la Entrada Principal mirando al paseo */
export const WALK_START = { x: -40, z: 38, yaw: -1.18 };

/* Tramos continuos sobre los senderos entre las 12 estaciones del recorrido guiado */
export const TOUR_LEGS = [
  // 01 Entrada -> 02 Kiosco
  [[-35, 37], [-30, 36], [-27, 42], [-24, 48]],
  // 02 Kiosco -> 03 Zona Fotográfica
  [[-24, 48], [-22, 54], [-20, 60]],
  // 03 Zona Fotográfica -> 04 Monumento Árbol de Navidad
  [[-20, 60], [-17, 68], [-14, 76], [-12, 80]],
  // 04 Árbol -> 05 Parque Infantil Sur
  [[-12, 80], [-3, 78], [7, 70], [16, 60], [18, 54]],
  // 05 Parque Infantil Sur -> 06 Escultura del Troll
  [[18, 54], [20, 44], [14, 34], [5, 29], [0, 28]],
  // 06 Troll -> 07 Pista del Trencito
  [[0, 28], [-14, 31], [-29, 35], [-33, 24], [-35, 13], [-35, 4]],
  // 07 Trencito -> 08 Baños Públicos
  [[-35, 4], [-37, -8], [-39, -18]],
  // 08 Baños -> 09 Entrada Secundaria
  [[-39, -18], [-43, -26], [-49, -32]],
  // 09 Entrada Secundaria -> 10 Parque Infantil Norte
  [[-49, -32], [-52, -42], [-48, -50]],
  // 10 Parque Infantil Norte -> 11 Zona de Columpios
  [[-48, -50], [-43, -60], [-37, -69]],
  // 11 Zona de Columpios -> 12 El Molino (Mirador)
  [[-37, -69], [-30, -79], [-23, -86], [-18, -88]],
  // 12 El Molino -> Sendero Este -> regreso a Entrada Principal
  [[-16, -90], [-5, -97], [10, -92], [28, -80], [40, -68], [20, -62], [-8, -63], [-32, -68], [-32, -46], [-36, -22], [-35, 6], [-32, 34]],
];

/* Ruta peatonal continua para dibujar en el mapa y guiar al jugador */
export const MAIN_ROUTE_POINTS = TOUR_LEGS.flat();

export const PARK_CENTER = { x: -12, z: -6 };

/* Áreas despejadas donde no debe crecer bosque denso */
export const RESERVED = [
  { x: -31, z: 36, r: 13 },
  { x: -23, z: 50, r: 12 },
  { x: -18, z: 63, r: 11 },
  { x: -12, z: 85, r: 15 },
  { x: 11, z: 53, r: 13 },
  { x: 2, z: 26, r: 10 },
  { x: -36, z: 2, r: 15 },
  { x: -40, z: -22, r: 10 },
  { x: -51, z: -34, r: 8 },
  { x: -48, z: -52, r: 12 },
  { x: -35, z: -72, r: 13 },
  { x: -16, z: -92, r: 17 },
];

/* Zona del Bosque Central (alta densidad arbórea) */
export const CENTRAL_FOREST_BOX = {
  minX: -18,
  maxX: 52,
  minZ: -54,
  maxZ: 20,
};

export function pathPoints(id) {
  const p = PATHS.find((x) => x.id === id);
  return p ? p.points : [];
}

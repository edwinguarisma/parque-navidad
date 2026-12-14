# Modelo del sitio — Parque La Navidad

Documento de dominio y trazabilidad entre el **Plano General**, las fotografías, los videos y la escena 3D implementada. Es la referencia para el informe, el código y la demostración.

![Plano General](plano-principal.jpg)

---

## 1. Convenciones espaciales

| Concepto | Valor |
| --- | --- |
| Unidad | 1 unidad = 1 metro |
| Eje X | Este (+) / Oeste (−) |
| Eje Z | Sur (+) / Norte (−) |
| Eje Y | Altura |
| Origen de referencia | Centro del parque, aproximadamente `(-12, -6)` |
| Orientación | La Avenida Las Américas queda al oeste; la Avenida Guayana al norte; la calle Cuchivero al sur |
| Escala | 1:1 en unidades de escena, con proporciones tomadas del Plano General |

El plano fuente distingue tres áreas: el **Paseo Sur** (Entrada Principal, kiosco, fotos, árbol monumental, parque sur y Troll), el **corredor oeste** (Trencito, baños, acceso oeste, parque norte y columpios) y el **sendero este** que sube al Molino y bordea el Bosque Central.

---

## 2. Entidades del dominio

| Entidad | Responsabilidad | Implementación |
| --- | --- | --- |
| **Sitio** (`SITE`) | Ficha turística general, ubicación, importancia, actividades y recomendaciones | `src/data/zones.js` |
| **Estación** (`ZONE`) | Punto de interés con número, nombre, descripción, posición, punto de aparición, cámara y ficha | `src/data/zones.js` |
| **Ruta** | Senderos peatonales y tramos del recorrido guiado | `TOUR_LEGS`, `MAIN_ROUTE_POINTS`, `PATHS` en `src/world/layout.js` |
| **Bosque Central** | Área de alta densidad arbórea que la ruta bordea | `CENTRAL_FOREST_BOX` y `buildVegetation` |
| **Jugador / Avatar** | Explorador visible en 3ª persona, con energía, salto y colisiones | `createAvatar`, `CameraRig.player` |
| **Descubrimiento** | Estación visitada; persiste en `localStorage` | `HUD.discovered`, `registerDiscovery` |
| **Estrella guía** | Objeto 3D que conduce a la siguiente estación pendiente | `buildGuideWisp` + `updateGuideWisp` |
| **Mapa** | Plano cartográfico interactivo con viaje rápido | `HUD.buildMapBase`, `drawParkMap`, `mapModal` |
| **Modo de cámara** | 3ª persona, 1ª persona, recorrido guiado, aérea y enfoque | `CAMERA_MODES` + `CameraRig` |
| **Tramo de recorrido** | Curva Catmull-Rom entre dos estaciones, sobre el sendero | `TOUR_LEGS` |
| **Ficha** | Datos turísticos de una estación o del parque | `zoneModal` y `siteModal` |

---

## 3. Las 12 estaciones reales

Coordenadas aproximadas en el plano de la escena. `walkSpot` es el punto de aparición del jugador en 3ª/1ª persona.

| # | Estación | Centro (x, z) | Aparición (x, z) | Objetos construidos | Foto |
| --- | --- | --- | --- | --- | --- |
| 1 | Entrada Principal y Paseo de las Luces | (−31, 36) | (−38, 38) | Pabellón de techo azul, cartel «Bienvenidos», pórtico, cerca roja/verde con LED, setos y caminería de ladrillo | `01-entrada.jpg` |
| 2 | Kiosco Gastronómico de Jengibre | (−23, 50) | (−27, 45) | Kiosco de jengibre, techo nevado, candy canes, mesas y sillones, luces cálidas | `04-kiosco.jpg` |
| 3 | Zona Fotográfica Navideña | (−18, 63) | (−23, 59) | Telón «Feliz Navidad», Santa y Sra. Claus, árbol, regalos, buzón | `05-zona-foto.jpg` |
| 4 | Monumento Árbol de Navidad (Alejandro Otero) | (−12, 85) | (−14, 73) | Árbol de Aluminio de 8 niveles, 220 aspas, anillos LED, estrella cinética, reja perimetral | `03-arbol.jpg` |
| 5 | Parque Infantil Sur | (11, 53) | (17, 57) | Arenero, toboganes, sube y baja, columpios, cerco de madera | Fotos del parque sur |
| 6 | Escultura del Troll (Noruega) | (2, 26) | (−3, 30) | Troll de gran formato, techo rojo, cartel informativo, mirador | `12-troll.jpg` |
| 7 | Pista del Trencito y Arco de Año Nuevo | (−36, 2) | (−32, 10) | Circuito ovalado, tren rojo, estación, arco «Feliz Año Nuevo 2027», estrella | `06-tren.jpg` |
| 8 | Baños Públicos y Servicios | (−40, −22) | (−36, −17) | Módulo verde/rojo, tanque azul, lámparas, plazoleta | `07-banos.jpg` |
| 9 | Entrada Secundaria (Acceso Oeste) y Reglamentos | (−51, −34) | (−46, −32) | Pórtico oeste, cartel de reglamentos, jardineras, acceso peatonal | `08-entrada-secundaria.jpg` |
| 10 | Parque Infantil Norte (Parque de Madera) | (−48, −52) | (−43, −47) | Torres de madera, puente colgante, toboganes verdes, arenero | `09-parque-madera.jpg` |
| 11 | Zona de Columpios y Calistenia | (−35, −72) | (−31, −66) | Trepador en onda, barras, columpios, arena roja, bancas | `10-columpios.jpg` |
| 12 | El Molino (Mirador) y Sendero Este | (−16, −92) | (−19, −79) | Molino holandés, aspas iluminadas, heladería, mesas, mirador y sendero este | `11-molino.jpg` |

---

## 4. Ruta peatonal y recorrido guiado

El Plano General define un recorrido continuo en forma de herradura:

```
Entrada Principal (1)
  → Kiosco de Jengibre (2)
  → Zona Fotográfica (3)
  → Árbol de Navidad (4)
  → Parque Infantil Sur (5)
  → Troll (6)
  → Pista del Trencito (7)
  → Baños (8)
  → Entrada Oeste (9)
  → Parque Infantil Norte (10)
  → Columpios / Calistenia (11)
  → El Molino (12)
  → Sendero Este → regreso a la Entrada Principal
```

- **`TOUR_LEGS`** contiene un tramo Catmull-Rom por cada par consecutivo de estaciones; el recorrido guiado los recorre a una altura de cámara de 2.65 m.
- **`MAIN_ROUTE_POINTS`** es la unión de todos los tramos y se usa para dibujar la ruta continua en el mapa y para la guía.
- El **Bosque Central** queda al este del eje de estaciones; el sendero este del Molino lo bordea y vuelve a la entrada.
- La ruta se dibuja en el mapa con línea coral y se ilumina en el HUD.

---

## 5. Estados de cámara

```mermaid
stateDiagram-v2
    [*] --> TerceraPersona
    TerceraPersona --> PrimeraPersona: C / 2
    PrimeraPersona --> RecorridoGuiado: C / 3
    RecorridoGuiado --> VistaAerea: C / 4
    VistaAerea --> TerceraPersona: C / 1
    TerceraPersona --> Enfoque: ficha → Enfocar monumento
    Enfoque --> TerceraPersona: C / 1
```

| Modo | Entrada | Comportamiento |
| --- | --- | --- |
| **3ª Persona** (principal) | `1` / botón | Avatar visible; WASD mueve, el ratón orbita y la cámara sigue con amortiguación; salto y carrera. |
| **1ª Persona** | `2` / botón | Cámara a 1.7 m; WASD, ratón, salto y carrera; interacción con estaciones. |
| **Recorrido Guiado** | `3` / botón | Viaje cinemático por las 12 estaciones sobre el sendero; pausa, anterior y siguiente; el ratón permite mirar alrededor. |
| **Vista Aérea** | `4` / botón | Órbita panorámica del parque; arrastre y rueda. |
| **Enfoque de estación** | Ficha → «Enfocar monumento» | Órbita cercana sobre la estación seleccionada. |

El botón **Cámara** y la tecla `C` recorren los cuatro modos principales. `ESC` libera el ratón y abre el menú de pausa.

---

## 6. Datos de una estación

```js
{
  id: "arbol",
  num: 4,
  name: "Monumento Árbol de Navidad (Alejandro Otero)",
  short: "Árbol Monumental",
  pos: [-12, 85],                  // centro lógico
  walkSpot: [-14, 73, -3.0],       // x, z, yaw de aparición
  camera: {
    pos: [-28, 7.5, 98],
    target: [-12, 9, 85]
  },
  photo: "assets/fotos/03-arbol.jpg",
  tagline: "Escultura cinética de aluminio iluminada en el extremo sur",
  description: "…",
  info: {
    ubicacion: "…",
    importancia: "…",
    actividades: ["…"],
    recomendaciones: ["…"]
  }
}
```

---

## 7. Mecánicas de juego y patrimonio

| Mecánica | Implementación | Valor turístico |
| --- | --- | --- |
| **Descubrimiento** | Distancia al jugador + `E`; `HUD.discoverZone`; persistencia en `localStorage` | Convierte la visita en un recorrido progresivo de 12 estaciones |
| **Progreso** | `0 / 12`, puntos en el HUD y lista del mapa | Motiva a completar el recorrido |
| **Estrella guía** | `buildGuideWisp`, `nextUndiscovered`, tecla `G` | Orienta al visitante hacia lo que aún no conoce |
| **Energía** | Barra de stamina; `Shift` corre y consume; se recupera al caminar | Sugiere un recorrido activo y pausado |
| **Salto y gravedad** | `Space`, velocidad vertical y suelo en `CameraRig` | Hace creíble la exploración en 3ª persona |
| **Mapa y viaje rápido** | `M`, `mapModal`, botones **FICHA** y **VIAJAR** | Permite planificar la visita y saltar a una estación |
| **Ficha turística** | `zoneModal` y `siteModal` | Comunica ubicación, importancia, actividades y recomendaciones |
| **Guía luminosa** | Wisp 3D + flecha azul | Recurso de orientación dentro del parque |
| **Modo cine** | `U` oculta el HUD | Permite apreciar la escena y tomar capturas |
| **Azul hora / día** | `N` cambia cielo, luces y exposición | Muestra dos condiciones de visita |

---

## 8. Animaciones y transformaciones

| Tipo | Objeto | Implementación |
| --- | --- | --- |
| Traslación | Avatar / jugador | Desplazamiento por el sendero con colisiones y pendiente |
| Traslación | Tren | Recorre el circuito ovalado sobre una curva cerrada |
| Traslación | Visitantes y vehículos | Rutas y calles con `getPointAt` |
| Traslación | Estrella guía | Sigue la posición del jugador y apunta a la estación objetivo |
| Rotación | Aspas del Molino | `rotation.z` continua |
| Rotación | Aspas del Árbol de Aluminio / estrella | Paneles cinéticos y estrella superior |
| Rotación | Ruedas del tren | Rotación sincronizada |
| Escala | Regalos y luces | Pulsación suave |
| Compuesta | Avatar | Traslación + rotación + jerarquía de piernas/brazos + salto + escala del sombrero |
| Compuesta | Tren | Traslación por curva + orientación a la tangente + ruedas + humo |
| Partículas | Bosque / ambiente | Polvo, luciérnagas y destellos |

---

## 9. Iluminación y atmósfera

- **Azul hora** como ambiente principal y **día** conmutables con `N`.
- `HemisphereLight` cielo/suelo, `AmbientLight`, `DirectionalLight` con sombras PCF y luces puntuales en estaciones.
- Cielo procedural con horizonte cálido, estrellas, luna y nubes.
- **Bosque Central** con vegetación instanciada y colisiones de troncos.
- Ciudad y avenidas de contexto; farolas y ventanas emisivas.
- Materiales PBR, `ACESFilmicToneMapping`, halos aditivos y texturas procedurales.

---

## 10. Texturas y materiales

Todas las texturas se generan con `CanvasTexture` en `src/core/textures.js`:

- Césped, tierra, concreto, losa, ladrillo, asfalto, borde amarillo/negro.
- Madera vertical/horizontal, techo de zinc, metal cepillado, aluminio, tela, nieve.
- Galleta de jengibre, caramelo, ventanas cálidas/frías.
- Señalética: bienvenida, reglamentos, Troll, Molino, Trencito, dulces, Feliz Navidad, Feliz Año Nuevo, mapa.

---

## 11. Persistencia y estado

| Clave / estado | Uso |
| --- | --- |
| `parqueNavidadDescubiertas.v2` | IDs de estaciones descubiertas en `localStorage` |
| `HUD.discovered` | Conjunto en memoria sincronizado con el almacenamiento |
| `nearStation` | Estación dentro del radio de interacción, usada por `E` y el prompt |
| `guideTarget` | Estación objetivo de la estrella guía |
| `inMenu` | Bloquea Pointer Lock y pausa la experiencia |
| `rig.mode` | Modo de cámara activo |

---

## 12. Trazabilidad requisito → evidencia

| Requisito | Evidencia |
| --- | --- |
| Escena 3D representativa | Plano General + 12 estaciones + Bosque Central |
| 5+ objetos o zonas | 12 estaciones reales |
| Traslación, rotación, escala y compuesta | Avatar, tren, molino, árbol, regalos |
| Iluminación y sombreado | Azul hora / día, sombras PCF, luces de estaciones |
| Texturas/mapeo | 20+ texturas procedurales |
| Animación por frames/tiempo real | Bucle con `dt`, tren, avatar, aspas, partículas |
| 2+ cámaras | 4 modos principales + enfoque |
| 3+ acciones | Descubrir, guiar, mapa, viaje, ficha, cámara, energía, salto, audio, día/noche |
| Ficha turística | Ficha por estación y ficha general |
| Documentación | Informe, plan, modelo, guía, créditos |

---

## 13. Fuentes

- `docs/plano-principal.jpg` — Plano General del parque con las 12 estaciones.
- `planos/` — planos de límites y caminos.
- `fotos/` — fotografías originales del equipo.
- `recorrido-video/` — recorridos en video usados como referencia de secuencia y escala.
- Informe antecedente del equipo y enunciado de Computación Gráfica.

> El montaje navideño es temporal y no aparece completo en la imagen satelital; el Plano General se usa como fuente principal para la ubicación lógica de las estaciones y el sendero.

# Parque La Navidad · Exploración Interactiva 3D

Experiencia web en 3D del **Parque La Navidad de Puerto Ordaz** (Ciudad Guayana, estado Bolívar), reconstruida a partir del **Plano General** del parque, fotografías del equipo y recorridos en video. Proyecto final de **Computación Gráfica** — Edwin y Nicole, 2026.

![Portada](docs/capturas/jpg/portada.jpg)

## Qué incluye

- **12 estaciones reales** del Plano General: Entrada Principal, Kiosco de Jengibre, Zona de Fotos, Monumento Árbol de Navidad (Árbol de Aluminio de Alejandro Otero), Parque Sur, Troll noruego, Pista del Trencito, Baños, Entrada Oeste, Parque Norte, Columpios/Calistenia y El Molino.
- **4 modos de experiencia** + enfoque de monumento: **3ª persona** (modo explorador), **1ª persona**, **recorrido guiado** y **vista aérea**.
- **Descubrimiento de estaciones** con progreso `0 / 12` persistente en `localStorage`, puntos en el HUD y mapa.
- **Mapa interactivo** (`M`) con el plano del parque y viaje rápido a cualquier estación.
- **Estrella guía** (`G`) que conduce a la siguiente estación no descubierta.
- **Energía, carrera y salto**; cámara con ratón tipo juego (Pointer Lock), menú de pausa (`ESC`), fichas turísticas (`E` / `I`), audio procedural, modo día/noche (`N`) y pantalla limpia (`U`).
- **Escena procedural**: Bosque Central, avenidas, senderos, plaza de las banderas, ciudad, iluminación de azul hora y texturas generadas por código.
- **Funciona con doble clic** en `index.html`; el build `dist/app.bundle.js` no necesita servidor ni internet.

## Cómo abrir

1. Doble clic en `index.html`.
2. Pulsa **Explorar en 3ª Persona**.
3. Haz clic en la escena para capturar el ratón y caminar con `WASD`.

Para desarrollo:

```bash
npm install
npm run serve     # http://localhost:8080
npm run build     # regenera dist/app.bundle.js
```

## Controles

| Acción | Tecla / control |
| --- | --- |
| Caminar | `W` `A` `S` `D` |
| Mirar | Ratón (clic en la escena para capturar; `ESC` libera) |
| Correr | `Shift` (consume energía) |
| Saltar | `Espacio` |
| Descubrir / abrir ficha | `E` cerca de una estación |
| Estrella guía | `G` |
| Mapa interactivo | `M` |
| Ficha de la estación actual | `I` |
| Cambiar modo | `C`, teclas `1`–`4` |
| Día / azul hora | `N` |
| Ocultar HUD / modo cine | `U` |
| Menú de pausa | `ESC` |
| Pantalla completa | `F` |

También puedes usar la barra de estaciones del mapa, el menú de pausa y los botones del HUD.

## Estructura

```
index.html                  Interfaz, portada, HUD y modales
styles.css                  Diseño responsivo de la experiencia
src/main.js                 Motor, estados, descubrimiento, guía y bucle
src/core/                   Texturas, audio, utilidades
src/world/                  Terreno, caminos, 12 estaciones, vegetación y props
src/cam/rig.js              Cámaras, Pointer Lock, física del avatar y recorrido
src/ui/hud.js               HUD, mapa cartográfico, fichas y modales
src/data/zones.js           Ficha turística y datos de las 12 estaciones
docs/plano-principal.jpg   Plano General fuente del trazado
assets/fotos/               Fotos optimizadas de las fichas
docs/                       Informe, plan, modelo, guía, créditos y capturas
dist/app.bundle.js          Build listo para abrir sin servidor
```

## Documentación

- [Informe técnico (PDF)](docs/Informe-Recorrido-Parque-La-Navidad.pdf)
- [Informe técnico (Markdown)](docs/INFORME-TECNICO.md)
- [Plan de trabajo](docs/PLAN-DE-TRABAJO.md)
- [Modelo del sitio](docs/MODELO-DEL-SITIO.md)
- [Guía de uso](docs/GUIA-DE-USO.md)
- [Créditos](docs/CREDITOS.md)
- [Entregables](docs/ENTREGABLES.md)
- [Cómo publicar en GitHub](docs/GUIA-GITHUB.md)
- [Capturas](docs/capturas/)

## Créditos

Fotografías, Plano General y recorridos del equipo. Three.js r170 (MIT). Referencia de arquitectura y mecánica de guía: *El Bosque de los Objetos Perdidos*. Música navideña tradicional de dominio público sintetizada con Web Audio. Ver [docs/CREDITOS.md](docs/CREDITOS.md).

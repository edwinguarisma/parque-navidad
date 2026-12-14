# Créditos y fuentes

## Equipo

- **Edwin** — análisis del Plano General y las fotografías; modelado procedural de estaciones, terreno y mobiliario; texturas, materiales y optimización.
- **Nicole** — iluminación y atmósfera; cámaras, Pointer Lock y recorrido guiado; HUD, mapa, fichas, descubrimiento, audio, pruebas y documentación.

Proyecto final de **Computación Gráfica**, Competencia específica N.º 5, 2026.

## Material del sitio

| Recurso | Autoría | Uso |
| --- | --- | --- |
| `docs/plano-principal.jpg` | Equipo | Plano General con las 12 estaciones y el sendero |
| `planos/plano-limites.jpg` | Equipo | Límites, avenidas y contexto |
| `planos/plano-limites-caminos.jpg` | Equipo | Trazado de caminos y vegetación |
| `fotos/` (50 imágenes) | Equipo | Fidelidad de estaciones, objetos y colores |
| `recorrido-video/` | Equipo | Secuencia, escala y ambientación |
| Informe antecedente *Doc Recorrido de Plaza de Navidad – Edwin y Nicole* | Equipo | Justificación, objetivos y enfoque |

Las fotografías se tomaron en el Parque La Navidad, Puerto Ordaz, durante la temporada 2026–2027. Las versiones de `assets/fotos/` están optimizadas para las fichas.

## Software y librerías

- **Three.js r170** — licencia MIT. Copia local en `vendor/three.module.js`.
- **esbuild** — licencia MIT; solo para empaquetar el build.
- **WebGL 2, Canvas 2D y Web Audio API** — APIs nativas del navegador.

## Referencia de arquitectura

El proyecto `referencia/` (*El Bosque de los Objetos Perdidos*) se usó como referencia de organización, HUD, escena procedural, audio y **estrella guía (wisp)**. No se reutilizaron sus modelos, texturas, textos ni código de juego.

## Audio

La melodía está inspirada en *Jingle Bells*, composición tradicional de dominio público. El arreglo, la síntesis, el viento y los sonidos ambientales se generan en tiempo real con Web Audio.

## Tipografías e imágenes

Se usan fuentes del sistema (`Segoe UI`, `Georgia`) para evitar descargas externas. Las texturas de césped, madera, metal, señalética y ciudad se generan con Canvas 2D.

## Agradecimientos

A la facilitadora de Computación Gráfica por el acompañamiento, y a las familias y comerciantes del Parque La Navidad por permitir documentar el espacio.

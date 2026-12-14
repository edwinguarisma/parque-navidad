# Entregables del proyecto

## 1. Producto ejecutable

| Entregable | Ruta | Estado |
| --- | --- | --- |
| Aplicación para doble clic | `index.html` + `dist/app.bundle.js` | Listo y probado en `file://` |
| Servidor de desarrollo | `server.mjs` (`npm run serve`) | Listo |
| Código fuente modular | `src/` | Listo |
| Three.js local | `vendor/three.module.js` | Listo |
| Fotos de las fichas | `assets/fotos/` | Listo |
| Plano General fuente | `docs/plano-principal.jpg` | Incluido |

## 2. Documentación

| Entregable | Ruta | Estado |
| --- | --- | --- |
| Informe técnico (PDF) | `docs/Informe-Recorrido-Parque-La-Navidad.pdf` | Listo (19 páginas, 2.3 MB) |
| Informe editable | `docs/INFORME-TECNICO.md` / `docs/informe.html` | Listo |
| Plan de trabajo | `docs/PLAN-DE-TRABAJO.md` | Listo |
| Modelo del sitio | `docs/MODELO-DEL-SITIO.md` | Listo |
| Guía de uso | `docs/GUIA-DE-USO.md` | Listo |
| Créditos | `docs/CREDITOS.md` | Listo |
| Capturas | `docs/capturas/jpg/` | Portada, 3ª/1ª persona, aérea, recorrido, mapa, ficha, pausa y día |

## 3. Evidencias para la defensa

- Portada: `docs/capturas/jpg/portada.jpg`.
- 3ª persona: `docs/capturas/jpg/tercera-persona.jpg`.
- 1ª persona: `docs/capturas/jpg/primera-persona.jpg`.
- Vista aérea: `docs/capturas/jpg/vista-aerea.jpg`.
- Recorrido guiado: `docs/capturas/jpg/recorrido-guiado.jpg`.
- Mapa interactivo: `docs/capturas/jpg/mapa.jpg`.
- Ficha de estación: `docs/capturas/jpg/ficha-estacion.jpg`.
- Menú de pausa: `docs/capturas/jpg/pausa.jpg`.
- Modo día: `docs/capturas/jpg/modo-dia.jpg`.
- Plano General: `docs/plano-principal.jpg`.

## 4. Checklist contra la rúbrica

| Criterio | Evidencia |
| --- | --- |
| Valor turístico-comunicativo (3 pts) | Ficha turística + 12 estaciones + recorrido guiado |
| Escena 3D y modelado (3 pts) | 12 estaciones, Bosque Central, El Molino, Trencito, Troll |
| Transformaciones y animación (3 pts) | Avatar, tren, molino, árbol cinético, regalos, partículas |
| Iluminación, color y texturas (3 pts) | Azul hora/día, sombras PCF, 20+ texturas |
| Cámaras e interactividad (3 pts) | 4 modos + enfoque, descubrimiento, guía, mapa, fichas, energía y salto |
| Funcionamiento y demostración (3 pts) | Build IIFE, sin CDN, pruebas sin errores |
| Documentación y exposición (2 pts) | Informe PDF, plan, modelo, guía y créditos |

## 5. Cómo preparar la entrega

1. Abrir `index.html` desde otra ruta (por ejemplo, una memoria USB) y comprobar que cargan `dist/app.bundle.js` y `assets/fotos`.
2. Comprobar el recorrido guiado, el mapa, las fichas, el progreso persistente y el audio.
3. Revisar el PDF del informe.
4. Llevar una copia del proyecto y probar pantalla completa (`F`), Pointer Lock y día/noche (`N`).
5. Repasar el reparto: Edwin (escena, modelado, materiales) y Nicole (iluminación, cámaras, HUD, documentación).

## 6. Notas para la sustentación

- La portada muestra las 12 estaciones y el progreso `0 / 12`.
- El descubrimiento se guarda en `localStorage`.
- La **G** activa la estrella guía; la **M** abre el mapa con viaje rápido.
- La ficha de estación cumple los cinco campos del enunciado.
- El código separa datos (`zones.js`), escena (`world/`), cámara (`cam/rig.js`), interfaz (`ui/hud.js`) y arranque (`main.js`).

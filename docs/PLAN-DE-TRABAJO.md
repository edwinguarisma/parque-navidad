# Plan de trabajo — Parque La Navidad · Exploración Interactiva 3D

**Asignatura:** Computación Gráfica · Competencia específica N.º 5  
**Proyecto:** Animación gráfica 3D interactiva para la promoción turística de Ciudad Guayana  
**Sitio:** Parque La Navidad, Puerto Ordaz (Ciudad Guayana, estado Bolívar)  
**Stack:** JavaScript ES6+ · Three.js r170 · WebGL 2 · HTML5/CSS3 · Web Audio API  
**Equipo:** Edwin y Nicole  
**Año:** 2026

---

## 1. Interpretación del encargo

El proyecto debe funcionar como un **recorrido virtual turístico interactivo** del Parque La Navidad. La versión actual evolucionó a una **experiencia estilo juego**:

- Exploración en **3ª persona** con avatar, cámara de seguimiento y Pointer Lock.
- **1ª persona**, **recorrido guiado** por el sendero real y **vista aérea**.
- **12 estaciones reales** del Plano General, con **descubrimiento persistente**, **estrella guía**, **mapa interactivo**, **fichas turísticas**, energía, carrera y salto.
- Escena procedural con **Bosque Central**, avenidas, senderos, patrimonio industrial y ciudad de contexto.

“Tree Js” se interpreta como **Three.js**, la librería usada por la referencia y por el proyecto.

### Fuentes de verdad

| Fuente | Uso |
| --- | --- |
| `docs/plano-principal.jpg` | Plano General con las 12 estaciones y el sendero peatonal |
| `planos/` | Límites, avenidas y caminos |
| `fotos/` (50 imágenes) | Fidelidad de estaciones, objetos y colores |
| `recorrido-video/` | Secuencia, escala y ambientación del recorrido |
| Informe antecedente del equipo | Justificación, objetivos y enfoque turístico |
| Enunciado y requerimientos | Rúbrica, requisitos mínimos y entrega |

---

## 2. Objetivo del producto

Permitir que cualquier visitante:

1. **Comprenda** la distribución del parque y el valor patrimonial de sus monumentos.
2. **Recorra** el sendero real en 3ª persona, 1ª persona o recorrido guiado.
3. **Descubra** las 12 estaciones con un sistema de progreso.
4. **Se oriente** con el mapa, la brújula y la estrella guía.
5. **Consulte** fichas turísticas con foto, ubicación, importancia, actividades y recomendaciones.
6. **Interactúe** con cámaras, energía, salto, audio, iluminación y HUD.

---

## 3. Alcance

### Dentro del alcance

- Plano General a escala lógica, Bosque Central, avenidas y ciudad de contexto.
- **12 estaciones**: Entrada Principal, Kiosco de Jengibre, Zona de Fotos, Árbol de Aluminio de Alejandro Otero, Parque Sur, Troll noruego, Pista del Trencito, Baños, Entrada Oeste, Parque Norte, Columpios/Calistenia y El Molino.
- **4 modos principales** de cámara + enfoque de monumento.
- Descubrimiento `0 / 12` persistente, puntos de progreso, mapa cartográfico, viaje rápido y estrella guía.
- Energía, carrera, salto y física básica.
- Iluminación de azul hora/día, sombras, texturas procedurales y audio.
- HUD estilo juego, menú de pausa, fichas y modo cine.
- Build ejecutable con doble clic.

### Fuera del alcance

- Multijugador, cuentas o pagos.
- WebXR/realidad virtual inmersiva.
- Simulación de multitudes con IA o físicas complejas entre agentes.
- Reproducción tipográfica exacta de la cartelería.

---

## 4. Las 12 estaciones del Plano General

| # | Estación | Coordenadas (x, z) | Objetos clave |
| --- | --- | --- | --- |
| 1 | Entrada Principal y Paseo de las Luces | (−31, 36) | Pabellón azul, cartel de bienvenida, pórtico, cerca LED, setos |
| 2 | Kiosco Gastronómico de Jengibre | (−23, 50) | Kiosco de jengibre, techo nevado, candy canes, mesas |
| 3 | Zona Fotográfica Navideña | (−18, 63) | Telón Feliz Navidad, Santa/Sra. Claus, regalos, buzón |
| 4 | Monumento Árbol de Navidad | (−12, 85) | Árbol de Aluminio de Otero, 220 aspas, anillos LED, estrella |
| 5 | Parque Infantil Sur | (11, 53) | Arenero, toboganes, sube y baja, columpios |
| 6 | Escultura del Troll | (2, 26) | Troll noruego, techo rojo, cartel, mirador |
| 7 | Pista del Trencito | (−36, 2) | Circuito oval, tren, estación, arco 2027 |
| 8 | Baños Públicos y Servicios | (−40, −22) | Módulo verde/rojo, tanque, lámparas |
| 9 | Entrada Secundaria Oeste | (−51, −34) | Pórtico, reglamentos, jardineras |
| 10 | Parque Infantil Norte | (−48, −52) | Torres de madera, puente, toboganes |
| 11 | Zona de Columpios y Calistenia | (−35, −72) | Trepador en onda, barras, columpios |
| 12 | El Molino (Mirador) y Sendero Este | (−16, −92) | Molino holandés, aspas, heladería, mirador |

La ruta consecutiva es: **1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → sendero este → 1**.

---

## 5. Arquitectura técnica

```
index.html                  Interfaz, portada, HUD y modales
styles.css                  Diseño responsivo
vendor/three.module.js      Three.js r170 local
src/main.js                 Motor, estados, descubrimiento, guía y bucle
src/core/                   Texturas, audio, utilidades
src/world/environment.js    Cielo, terreno, senderos, Bosque Central y ciudad
src/world/props.js          12 estaciones y animaciones
src/world/layout.js         Plano, ruta, TOUR_LEGS, plazas y reservas
src/world/materials.js      Materiales PBR
src/cam/rig.js              Cámaras, Pointer Lock, física y recorrido
src/ui/hud.js               HUD, mapa, fichas y modales
src/data/zones.js           Datos y fichas de las 12 estaciones
server.mjs                  Servidor local
dist/app.bundle.js          Build para doble clic
tools/                      Generación del informe PDF
```

Reglas:

- Cero peticiones a terceros en ejecución.
- Arte 3D y texturas generados por código.
- Datos de estaciones separados de la lógica.
- Módulos ES6 y build IIFE para la entrega.

---

## 6. Trazabilidad de requisitos

| Requisito | Implementación | Evidencia |
| --- | --- | --- |
| Escena 3D representativa | Plano General + Bosque Central + 12 estaciones | Vista aérea |
| ≥ 5 objetos/zonas | 12 estaciones reales | Mapa y HUD |
| Traslación | Avatar, tren, visitantes, vehículos, guía | Bucle de animación |
| Rotación | Aspas del Molino, paneles del Árbol, ruedas, avatar | Animaciones |
| Escala | Regalos, luces, humo, avatar | Bucle |
| Transformación compuesta | Avatar (traslación + rotación + articulaciones + salto) y tren | Código y capturas |
| Iluminación y sombreado | Azul hora/día, sombras PCF, luces puntuales | Capturas |
| Color y texturas | 20+ texturas procedurales y paleta del plano | Capturas |
| Animación por frames/tiempo real | Bucle `dt`, tren, avatar, aspas, partículas | Demo |
| ≥ 2 cámaras | 4 modos + enfoque | Selector de cámara |
| ≥ 3 acciones | Descubrir, guiar, mapa, viaje, ficha, cámara, salto, energía, audio, día | Tabla de controles |
| Ficha turística | Ficha por estación y ficha general | Modal de ficha |
| Documentación | Informe, plan, modelo, guía y créditos | PDF y Markdown |

---

## 7. Fases y estado

| Fase | Estado | Evidencia |
| --- | --- | --- |
| 0 · Análisis del Plano General | Completada | Plano, modelo y estaciones |
| 1 · Base ejecutable | Completada | Renderer, terreno, cámara y bucle |
| 2 · Construcción del parque | Completada | 12 estaciones y Bosque Central |
| 3 · Iluminación y atmósfera | Completada | Azul hora, día, sombras y ciudad |
| 4 · Mecánicas e interactividad | Completada | Avatar, descubrimiento, guía, mapa y fichas |
| 5 · Pruebas y documentación | Completada | Informe PDF, capturas y build |

---

## 8. Reparto de tareas

| Integrante | Responsabilidad | Evidencia |
| --- | --- | --- |
| **Edwin** | Análisis del plano y fotos; modelado procedural, texturas, materiales y optimización | Recorrido por la escena y las estaciones |
| **Nicole** | Iluminación, cámaras, Pointer Lock, HUD, mapa, fichas, audio y documentación | Demostración de modos, mapa, fichas y pruebas |

---

## 9. Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Escena pesada | `InstancedMesh`, materiales compartidos, sombras limitadas y niebla |
| Pérdida de orientación | Brújula, mapa, guía luminosa y progreso |
| Fidelidad del plano | Estaciones ancladas a `walkSpot`, cámara y ruta del Plano General |
| Pointer Lock bloqueado | Fallback de arrastre y mensaje de ayuda |
| Sin internet en la entrega | Three.js local, texturas procedurales y build IIFE |

---

## 10. Criterios de aceptación

1. `index.html` abre con doble clic y muestra la escena sin errores.
2. Se identifican las 12 estaciones y el Bosque Central.
3. Funcionan 3ª persona, 1ª persona, recorrido guiado y vista aérea.
4. Descubrir con `E`, guía `G`, mapa `M`, viaje rápido y fichas.
5. El progreso `0 / 12` persiste al recargar.
6. La ficha turística contiene los cinco campos exigidos.
7. El programa se mantiene fluido en un equipo de gama media.
8. El informe cubre los 8 puntos de la entrega y el reparto de tareas.

---

## 11. Mejoras futuras

1. Modelos GLB de detalle para el Árbol de Aluminio, el Troll y El Molino.
2. Audio espacial y voces guía.
3. WebXR para visores de realidad virtual.
4. Analítica de estaciones más visitadas.
5. Ampliación de la cartelería histórica con fuentes verificadas.

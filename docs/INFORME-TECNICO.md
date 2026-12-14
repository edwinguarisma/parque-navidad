# Informe técnico — Parque La Navidad · Exploración Interactiva 3D

**Asignatura:** Computación Gráfica  
**Competencia específica N.º 5:** Animación gráfica 3D e interactividad  
**Proyecto final:** Recorrido virtual turístico de Ciudad Guayana  
**Sitio:** Parque La Navidad, Puerto Ordaz, Municipio Caroní, estado Bolívar  
**Equipo:** Edwin y Nicole  
**Tecnologías:** JavaScript ES6+, Three.js r170, WebGL 2, HTML5, CSS3, Web Audio API  
**Año:** 2026

---

## Resumen

Se desarrolló una **experiencia web 3D estilo juego** que reconstruye el Parque La Navidad de Puerto Ordaz y funciona como recorrido virtual turístico. La escena se genera con código a partir del **Plano General del parque**: avenidas, senderos, Bosque Central, 12 estaciones reales, iluminación, vegetación, ciudad y audio. El visitante puede explorar en **3ª persona** con un avatar, caminar en **1ª persona**, seguir un **recorrido guiado** por el sendero peatonal o abrir una **vista aérea**; además puede descubrir estaciones, usar una **estrella guía**, consultar el **mapa interactivo**, abrir fichas turísticas, correr, saltar y alternar día/azul hora.

El proyecto cumple y supera los requisitos mínimos: **12 estaciones** (mínimo cinco), **cuatro modos de cámara** más enfoque de monumento (mínimo dos), más de ocho acciones de interacción (mínimo tres), transformaciones de traslación, rotación, escala y compuesta, iluminación con sombras, más de veinte texturas procedurales, animaciones en tiempo real y ficha turística por estación y del sitio.

---

## 1. Ficha turística del sitio

| Campo | Contenido |
| --- | --- |
| **Nombre** | Parque La Navidad (CVG Venalum) |
| **Ubicación** | Entre la Avenida Las Américas (Carrera Macagua), la Avenida Guayana y la calle Cuchivero, frente a la Plaza de las Banderas (CVG), Puerto Ordaz, Municipio Caroní, Ciudad Guayana, estado Bolívar. |
| **Importancia** | Principal espacio público recreativo y navideño de Puerto Ordaz y pulmón vegetal urbano gracias a su Bosque Central. Integra patrimonio artístico e industrial —el Árbol de Aluminio de Alejandro Otero, el Molino holandés y el Troll obsequiado por Noruega a CVG Venalum— con instalaciones lumínicas, parques infantiles y feria de emprendedores. |
| **Actividades** | Recorrer el sendero peatonal iluminado con cerquitas navideñas y postes envueltos en luces cálidas; admirar el Monumento Árbol de Navidad; visitar el Kiosco de Jengibre y la Zona Fotográfica; disfrutar de la Pista del Trencito, el Arco de Año Nuevo y los parques infantiles Sur y Norte; conocer la Escultura del Troll y subir al mirador de El Molino. |
| **Recomendaciones** | Horario habitual: lunes a jueves de 7:00 a.m. a 9:30 p.m.; viernes a domingo hasta las 11:30 p.m. Transitar por las caminerías pavimentadas, cuidar los jardines y el Bosque Central, supervisar a los niños en el Trencito y los parques, no ingresar mascotas, no fumar ni consumir alcohol. Usar las papeleras «Encéstalo Aquí» y acordar un punto de encuentro familiar. |
| **Cómo llegar** | Por la Avenida Las Américas (Carrera Macagua) frente a la Plaza de las Banderas de la CVG, para ingresar por la Entrada Principal o el Acceso Oeste; o desde la Avenida Guayana usando el estacionamiento diagonal junto a El Molino. |

La ficha también está integrada en el programa: se abre desde la portada, el menú de pausa y el HUD, y cada estación tiene su propia ficha con foto, ubicación, importancia patrimonial, actividades y recomendaciones.

---

## 2. Descripción de la escena y lista de estaciones

### 2.1 Composición general

- Terreno de aproximadamente **220 × 200 m**, delimitado por la Avenida Las Américas (oeste), la Avenida Guayana (norte) y la calle Cuchivero (sur).
- **Bosque Central** con vegetación densa, colisiones de troncos, senderos perimetrales y claros en las estaciones.
- **Paseo Sur** con la Entrada Principal, kiosco, zona de fotos, Árbol de Aluminio, parque infantil sur y Troll.
- **Corredor oeste** con la Pista del Trencito, baños, acceso oeste, parque infantil norte y columpios.
- **Sendero este** que sube a El Molino, bordea el bosque y regresa a la entrada.
- Ciudad y avenidas de contexto, plaza de las banderas, señalética, farolas y vehículos.
- Cielo procedural de azul hora con estrellas, luna y nubes; niebla azul y ciudad con ventanas encendidas.

### 2.2 Las 12 estaciones implementadas

| # | Estación | Objetos principales |
| --- | --- | --- |
| 1 | Entrada Principal y Paseo de las Luces | Pabellón de techo azul, cartel «Bienvenidos al Parque La Navidad», pórtico, cerca roja/verde con LED, setos, bancas y caminería de ladrillo |
| 2 | Kiosco Gastronómico de Jengibre | Kiosco de jengibre, techo nevado, candy canes, ventanas cálidas, mesas y silletas |
| 3 | Zona Fotográfica Navideña | Telón «Feliz Navidad», Santa y Sra. Claus, árbol decorado, regalos, buzón |
| 4 | Monumento Árbol de Navidad (Alejandro Otero) | Árbol de Aluminio de 8 niveles, 220 aspas cinéticas, anillos LED, estrella superior, reja perimetral |
| 5 | Parque Infantil Sur | Arenero, toboganes, sube y baja, columpios, cerco de madera |
| 6 | Escultura del Troll (Noruega) | Troll de gran formato bajo techo rojo, cartel informativo, mirador |
| 7 | Pista del Trencito y Arco de Año Nuevo | Circuito ovalado, tren rojo, estación, arco «Feliz Año Nuevo 2027», estrella |
| 8 | Baños Públicos y Servicios | Módulo verde/rojo, tanque azul, lámparas, plazoleta |
| 9 | Entrada Secundaria (Acceso Oeste) y Reglamentos | Pórtico oeste, cartel de reglamentos, jardineras, acceso peatonal |
| 10 | Parque Infantil Norte (Parque de Madera) | Torres de madera, puente colgante, toboganes verdes, arenero |
| 11 | Zona de Columpios y Calistenia | Trepador en onda, barras deportivas, columpios, arena y bancas |
| 12 | El Molino (Mirador) y Sendero Este | Molino holandés, aspas iluminadas, heladería, mesas, mirador y sendero este |

### 2.3 Plano General

![Plano General del Parque La Navidad](plano-principal.jpg)

*Plano General usado como fuente para la ubicación de las 12 estaciones y el sendero peatonal.*

---

## 3. Transformaciones geométricas y animación

El bucle principal usa tiempo real (`dt`) y actualiza la escena, el avatar, la cámara y las partículas en cada cuadro.

### 3.1 Traslación

- **Avatar:** se desplaza por los senderos con `WASD`, respeta colisiones y sigue la pendiente del terreno.
- **Tren:** recorre la vía ovalada sobre una curva cerrada; los vagones siguen con retraso.
- **Visitantes y vehículos:** caminan o circulan por rutas y calles del parque.
- **Estrella guía:** se desplaza hacia el jugador y apunta a la estación pendiente.

### 3.2 Rotación

- **Aspas de El Molino:** rotación continua sobre el eje local.
- **Paneles del Árbol de Aluminio:** giro cinético y estrella superior.
- **Ruedas del tren:** rotación sincronizada con el avance.
- **Cabeza y extremidades del avatar:** orientación hacia la dirección de movimiento.

### 3.3 Escala

- **Regalos y luces:** pulsación suave de escala.
- **Humo del tren:** crece y se desvanece.
- **Partículas ambientales:** tamaño variable con la distancia.

### 3.4 Transformación compuesta

El **avatar** es el caso principal: combina **traslación** por el sendero, **rotación** del grupo hacia la dirección de avance, **rotación jerárquica** de brazos y piernas, **salto** con gravedad y una ligera **escala/balanceo** del cuerpo. El **tren** combina traslación sobre la curva, orientación a la tangente, rotación de ruedas y escala del humo.

### 3.5 Física básica

- Gravedad y salto: `v = v + g·dt`, `y = y + v·dt`; al tocar el suelo se reinicia la velocidad vertical.
- Colisiones con estaciones, árboles, cercas y límites del parque.
- Energía: correr consume la barra de stamina; al agotarse se vuelve a caminar y la barra se recupera.

---

## 4. Iluminación, color y texturas

### 4.1 Iluminación

| Elemento | Función |
| --- | --- |
| `HemisphereLight` | Luz ambiental de cielo y suelo |
| `AmbientLight` | Relleno general |
| `DirectionalLight` con sombras PCF | Luz principal de azul hora y modo día |
| Luces puntuales | Entrada, árbol, kiosco, tren, baños, Troll, Molino y parques |
| Sprites aditivos | Halos de bombillos, farolas, estrella guía y luces navideñas |
| Materiales emisivos | Ventanas, anillos LED, carteles y ventanas de la ciudad |

El modo **Azul Hora** reproduce la atmósfera de las fotografías; la tecla `N` cambia a **Día** y ajusta cielo, posición/intensidad del sol, niebla, estrellas y exposición.

### 4.2 Color

| Uso | Color aproximado |
| --- | --- |
| Rojo navideño | `#b23535` / `#8c2424` |
| Verde bosque y cerquitas | `#2f6f4f` / `#1f4d3a` |
| Dorado de luces | `#f0c063` / `#f8e0a5` |
| Azul de pabellones y cielo | `#2d5f9a` / `#243a66` |
| Concreto y ladrillo | `#d8d2c4` / `#8a7466` |
| Cielo azul hora | `#070c1f` → `#243a66` → `#a4634f` |

### 4.3 Texturas procedurales

Se generan con `CanvasTexture` en `src/core/textures.js`:

- Césped, tierra, concreto, losa, ladrillo, asfalto y borde amarillo/negro.
- Madera vertical/horizontal, techo de zinc, metal cepillado, aluminio, tela y nieve.
- Galleta de jengibre, caramelo, ventanas cálidas/frías.
- Señalética de bienvenida, reglamentos, Troll, Molino, Trencito, dulces, Feliz Navidad, Feliz Año Nuevo y mapa.

### 4.4 Sombras y post-procesamiento

- Sombras PCF suaves en la luz direccional.
- Materiales PBR (`MeshStandardMaterial`/`MeshPhysicalMaterial`) con rugosidad, metalicidad y emisivos.
- Halos aditivos y *tone mapping* ACES para mantener el rendimiento sin un bloom completo.

---

## 5. Cámaras, recorrido e interactividad

### 5.1 Modos de cámara

| Modo | Entrada | Comportamiento |
| --- | --- | --- |
| **3ª Persona** (principal) | `1` / botón | Avatar visible, cámara de seguimiento, ratón orbita, `WASD`, salto y carrera |
| **1ª Persona** | `2` / botón | Cámara a 1.7 m, `WASD`, ratón, salto y carrera |
| **Recorrido Guiado** | `3` / botón | Viaje cinemático por las 12 estaciones sobre el sendero; pausa y salto de estación |
| **Vista Aérea** | `4` / botón | Órbita panorámica del parque con arrastre y rueda |
| **Enfoque de estación** | Ficha → «Enfocar monumento» | Órbita cercana sobre la estación seleccionada |

`C` recorre los cuatro modos principales; `1`–`4` permiten entrar directamente. `ESC` libera el ratón y abre el menú de pausa.

### 5.2 Controles y acciones

| Acción | Entrada |
| --- | --- |
| Caminar | `W` `A` `S` `D` |
| Mirar | Ratón; clic en la escena para capturar, `ESC` libera |
| Correr | `Shift` (consume energía) |
| Saltar | `Espacio` |
| Descubrir estación | `E` |
| Estrella guía | `G` |
| Mapa interactivo | `M` |
| Ficha de estación | `E` / `I` |
| Cambiar cámara | `C` / `1`–`4` |
| Día / azul hora | `N` |
| Ocultar HUD | `U` |
| Menú de pausa | `ESC` |
| Pantalla completa | `F` |

### 5.3 Descubrimiento y progreso

- El HUD muestra `0 / 12` estaciones y doce puntos de progreso.
- Al acercarse a una estación aparece «Descubrir … [E]»; al pulsar `E` se registra el descubrimiento y se abre la ficha.
- El progreso se guarda en `localStorage` (`parqueNavidadDescubiertas.v2`) y se restaura al recargar.
- El mapa muestra las estaciones descubiertas y las pendientes; el recorrido guiado también registra estaciones al detenerse.

### 5.4 Mapa, viaje rápido y guía

- `M` abre el **Plano General interactivo** con el sendero, el Bosque Central, la posición del jugador y las 12 estaciones.
- Cada estación ofrece **FICHA** y **VIAJAR**; el viaje rápido coloca al jugador en su `walkSpot`.
- **G** activa la estrella guía, que vuela hacia la siguiente estación no descubierta y muestra la distancia.
- El menú de pausa permite cambiar de modo, abrir mapa, ficha o controles, reiniciar en la entrada o volver a la portada.

### 5.5 Audio

El audio se genera con Web Audio API: viento, ambiente del parque y melodía navideña sintetizada. Se activa con el primer gesto del usuario y se silencia desde el HUD.

---

## 6. Capturas de pantalla

### 6.1 Portada de la experiencia

![Portada](capturas/jpg/portada.jpg)

*Portada con la ruta de las 12 estaciones y el progreso persistente.*

### 6.2 Exploración en 3ª persona

![Tercera persona](capturas/jpg/tercera-persona.jpg)

*Avatar, HUD de juego, brújula, energía y prompt para descubrir la Entrada Principal.*

### 6.3 Primera persona

![Primera persona](capturas/jpg/primera-persona.jpg)

*Paseo inmersivo a la altura de los ojos por el pabellón de la Entrada Principal.*

### 6.4 Vista aérea y Bosque Central

![Vista aérea](capturas/jpg/vista-aerea.jpg)

*Vista aérea con el Bosque Central, el sendero, El Molino, el Trencito y las estaciones.*

### 6.5 Mapa interactivo

![Mapa](capturas/jpg/mapa.jpg)

*Plano General con el sendero peatonal, estaciones descubiertas, fichas y viaje rápido.*

### 6.6 Ficha de estación

![Ficha de estación](capturas/jpg/ficha-estacion.jpg)

*Ficha del Monumento Árbol de Navidad con foto, ubicación, importancia patrimonial, actividades y recomendaciones.*

### 6.7 Menú de pausa

![Menú de pausa](capturas/jpg/pausa.jpg)

*Cambio de modo, mapa, ficha turística, controles y reinicio.*

### 6.8 Modo día

![Modo día](capturas/jpg/modo-dia.jpg)

*El parque con iluminación diurna, activable con la tecla N.*

---

## 7. Arquitectura y funcionamiento

### 7.1 Estructura modular

```
index.html                 Interfaz, portada, HUD y modales
styles.css                 Diseño responsivo de la experiencia
vendor/three.module.js     Three.js r170 local (MIT)
src/main.js                Motor, estados, descubrimiento, guía y bucle
src/core/                  Texturas, audio, utilidades
src/world/environment.js   Cielo, terreno, senderos, Bosque Central y ciudad
src/world/props.js        12 estaciones, mobiliario y animaciones
src/world/layout.js        Plano, ruta, TOUR_LEGS, plazas y reservas
src/world/materials.js     Materiales PBR compartidos
src/cam/rig.js             Cámaras, Pointer Lock, física y recorrido
src/ui/hud.js              HUD, mapa cartográfico, fichas y modales
src/data/zones.js          Ficha turística y datos de las 12 estaciones
server.mjs                 Servidor local de desarrollo
dist/app.bundle.js         Build único para abrir con doble clic
```

### 7.2 Flujo de datos

1. `zones.js` define las 12 estaciones, sus fichas, coordenadas, puntos de aparición y cámaras.
2. `layout.js` define el Plano General, `TOUR_LEGS`, `MAIN_ROUTE_POINTS` y las áreas reservadas.
3. `environment.js` y `props.js` construyen la escena, el Bosque Central y las estaciones.
4. `main.js` conecta el motor con el HUD, el avatar, la guía y las mecánicas de juego.
5. `hud.js` gestiona el progreso, el mapa, las fichas y los modales.
6. El bucle actualiza física, animaciones, cámara y minimapa y renderiza.

### 7.3 Ejecución

- **Desarrollo:** `npm install` y `npm run serve`; abrir `http://localhost:8080`.
- **Entrega:** `npm run build` genera `dist/app.bundle.js`; `index.html` funciona con doble clic, sin servidor ni internet.

### 7.4 Rendimiento

- `InstancedMesh` para vegetación, árboles, arbustos, aspas, pickets, durmientes y edificios.
- Materiales y texturas compartidos; geometrías reutilizadas.
- Sombras limitadas a la luz direccional y luces puntuales sin sombra.
- `PixelRatio` limitado a 1.75; escena optimizada para equipos de gama media.

---

## 8. Pruebas y resultados

| Prueba | Resultado |
| --- | --- |
| Apertura con doble clic | Correcta |
| Carga inicial | Pantalla de progreso por etapas |
| 3ª persona | Avatar, cámara, salto, carrera, colisiones y Pointer Lock |
| 1ª persona | Movimiento, mirada, salto y descubrimiento |
| Recorrido guiado | 12 estaciones sobre el sendero, pausa y navegación |
| Vista aérea | Órbita, arrastre y zoom |
| Mapa interactivo | 12 estaciones, fichas y viaje rápido |
| Descubrimiento | Progreso `0 / 12` persistente en `localStorage` |
| Estrella guía | Apunta a la siguiente estación pendiente |
| Ficha de estación | Foto, ubicación, importancia, actividades y recomendaciones |
| Audio | Activa, silencia y persiste |
| Día/noche | Cambio de cielo, luces y exposición |
| Responsive | Interfaz adaptada a escritorio y móvil |
| Consola | Sin errores en las pruebas realizadas |

**Limitaciones declaradas:** no hay multijugador, realidad virtual, simulación de multitudes con IA, físicas complejas entre agentes ni pagos. La cartelería es una recreación estilizada de las fotos.

---

## 9. Reparto de tareas

| Integrante | Responsabilidades | Evidencia |
| --- | --- | --- |
| **Edwin** | Análisis del Plano General y fotos; modelado procedural de estaciones, terreno y mobiliario; texturas y materiales; optimización con instancing. | Recorrido por la escena, El Molino, el Árbol de Aluminio, el Trencito y las texturas. |
| **Nicole** | Iluminación y atmósfera; cámaras, Pointer Lock y recorrido guiado; HUD, mapa, fichas, descubrimiento, audio, pruebas y documentación. | Demostración de los cuatro modos, mapa, fichas, progreso, día/noche y pruebas. |

**Trabajo conjunto:** guion de las 12 estaciones, paleta, revisión de fidelidad contra el plano y las fotos, pruebas de usabilidad y redacción del informe.

---

## 10. Fuentes y créditos

### 10.1 Fuentes del sitio

- **Plano General del Parque La Navidad** (`docs/plano-principal.jpg`), usado para la ubicación de las 12 estaciones y el sendero.
- Planos de límites y caminos (`planos/`).
- Fotografías del parque tomadas por el equipo (`fotos/`).
- Videos de recorrido (`recorrido-video/`) como referencia de secuencia y escala.
- Informe antecedente del equipo y enunciado del proyecto final de Computación Gráfica.

### 10.2 Créditos técnicos

- **Three.js r170**, licencia MIT; copia local en `vendor/three.module.js`.
- **esbuild** para empaquetar el build de desarrollo.
- **Referencia de arquitectura y guía luminosa:** *El Bosque de los Objetos Perdidos*; no se reutilizaron sus modelos, texturas ni textos.
- **Audio:** melodía navideña tradicional de dominio público, sintetizada con Web Audio.
- **Fotografías y plano:** material del equipo.

---

## 11. Conclusiones

La experiencia traduce el Plano General del Parque La Navidad en un recorrido navegable y comprensible: las 12 estaciones están ubicadas sobre el sendero real, el Bosque Central organiza la geografía y las mecánicas de descubrimiento, guía y mapa convierten la visita en una experiencia interactiva. La separación entre datos, escena, cámara e interfaz facilita el mantenimiento y permite añadir nuevas estaciones o ediciones sin reescribir el motor.

Como trabajo futuro se propone incorporar modelos GLB de detalle para las piezas patrimoniales, audio espacial, WebXR y analítica de visita.

---

## Anexo A — Comandos

```bash
npm install
npm run serve
npm run build
npm run watch
```

## Anexo B — Documentos relacionados

- `docs/PLAN-DE-TRABAJO.md`
- `docs/MODELO-DEL-SITIO.md`
- `docs/GUIA-DE-USO.md`
- `docs/ENTREGABLES.md`
- `docs/CREDITOS.md`
- `docs/capturas/`

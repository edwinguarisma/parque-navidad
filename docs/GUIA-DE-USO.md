# Guía de uso — Parque La Navidad · Exploración Interactiva 3D

## 1. Abrir la experiencia

### Entrega

1. Abre la carpeta del proyecto.
2. Haz doble clic en `index.html`.
3. En la portada pulsa **Explorar en 3ª Persona**.
4. Haz clic sobre la escena para capturar el ratón.

`index.html` carga `dist/app.bundle.js`, un paquete autocontenido: no necesita internet, servidor ni instalación.

### Desarrollo

```bash
npm install
npm run serve      # http://localhost:8080
npm run build      # regenera dist/app.bundle.js
npm run watch      # build en modo vigilancia
```

---

## 2. Portada

| Opción | Qué hace |
| --- | --- |
| **Explorar en 3ª Persona** | Modo principal: avatar visible, cámara de seguimiento y control tipo juego. |
| **Recorrido Guiado** | Viaje cinematográfico por las 12 estaciones siguiendo el sendero peatonal. |
| **1ª Persona** | Paseo inmersivo a la altura de los ojos. |
| **Vista Aérea** | Panorámica orbital del parque. |
| **Ficha Turística** | Abre la ficha general del sitio. |

La columna **Ruta del Parque** muestra las 12 estaciones y el progreso `0 / 12`; al hacer clic en una estación puedes comenzar directamente allí.

---

## 3. Controles

### Teclado y ratón

| Entrada | Acción |
| --- | --- |
| `W` `A` `S` `D` | Caminar en 3ª o 1ª persona |
| Ratón | Mirar / orbitar. Haz clic en la escena para capturar el ratón; `ESC` lo libera y abre el menú |
| `Shift` | Correr (consume la barra de energía) |
| `Espacio` | Saltar en exploración; pausar/reanudar en el recorrido guiado |
| `E` | Descubrir y abrir la ficha de la estación cercana |
| `G` | Activar o desactivar la estrella guía hacia la siguiente estación |
| `M` | Abrir el Plano General interactivo |
| `I` | Abrir la ficha de la estación actual |
| `C` | Alternar 3ª Persona → 1ª Persona → Recorrido Guiado → Vista Aérea |
| `1` `2` `3` `4` | Ir directamente a 3ª Persona, 1ª Persona, Recorrido Guiado o Vista Aérea |
| `N` | Alternar Azul Hora / Día |
| `U` | Ocultar o mostrar el HUD (modo cine) |
| `F` | Pantalla completa |
| `ESC` | Liberar el ratón y abrir el menú de pausa |

### HUD superior

| Botón | Acción |
| --- | --- |
| **Guía** (`G`) | Estrella luminosa hacia la siguiente estación no descubierta |
| **Mapa** (`M`) | Plano General interactivo con viaje rápido |
| **Cámara** (`C`) | Cambia el modo de experiencia |
| **Ficha** (`I`) | Ficha de la estación cercana o actual |
| **Sol/luna** (`N`) | Iluminación día/azul hora |
| **Altavoz** | Activa o silencia el audio |
| **Menú** (`ESC`) | Pausa y opciones |

### Acciones dentro del juego

- **Descubrir estaciones:** acércate hasta que aparezca «Descubrir … [E]» y pulsa `E`. La estación se marca como descubierta y el progreso se guarda en el navegador.
- **Estrella guía:** pulsa `G`; una luz azul te conduce a la estación pendiente más cercana.
- **Viaje rápido:** abre el mapa con `M`, elige una estación y pulsa **VIAJAR**.
- **Ficha de estación:** muestra descripción, ubicación, importancia patrimonial, actividades y recomendaciones; permite **Caminar desde aquí** o **Enfocar monumento**.
- **Energía:** correr consume la barra; al agotarse, el explorador vuelve a caminar y la barra se recupera.
- **Salto:** `Espacio` en 3ª o 1ª persona; el avatar aplica gravedad y aterriza en el suelo.

---

## 4. Menú de pausa

`ESC` o el botón de menú abre:

- Cambio entre **3ª Persona**, **1ª Persona**, **Recorrido Guiado** y **Vista Aérea**.
- **Mapa del parque**.
- **Ficha turística** general.
- **Controles**.
- **Reiniciar en Entrada**.
- **Volver a portada**.

---

## 5. Mapa interactivo

El Plano General (`M`) muestra:

- El sendero peatonal y el Bosque Central.
- Las 12 estaciones con su estado (descubierta / por visitar).
- Tu posición actual y el progreso general.
- Lista de estaciones con **FICHA** y **VIAJAR**.
- Botón para iniciar el recorrido guiado desde la estación activa.

---

## 6. Recorrido recomendado para la demostración

1. Abrir la portada y mostrar la ruta de 12 estaciones.
2. Entrar en **3ª Persona** y caminar desde la Entrada Principal.
3. Descubrir una estación con `E` y abrir su ficha.
4. Activar la **estrella guía** con `G`.
5. Abrir el **mapa** con `M` y viajar a la Pista del Trencito.
6. Mostrar el **Árbol de Aluminio** y el Troll.
7. Cambiar a **1ª Persona** y a **Vista Aérea**.
8. Iniciar el **Recorrido Guiado** y pausar con `Espacio`.
9. Alternar **Día / Azul Hora** con `N`.
10. Abrir la **ficha turística** general y el menú de pausa.

---

## 7. Enlaces de demostración

```
index.html?auto=third
index.html?auto=walk
index.html?auto=tour
index.html?auto=aerial
index.html?auto=third&zone=arbol
index.html?auto=third&zone=tren&ficha=1
index.html?auto=third&map=1
index.html?auto=third&pause=1
index.html?auto=aerial&day=1
index.html?auto=third&hud=0
```

| Parámetro | Valores |
| --- | --- |
| `auto` | `third`, `walk`, `tour`, `aerial` |
| `zone` | `entrada`, `kiosco`, `fotos`, `arbol`, `parque-sur`, `troll`, `tren`, `banos`, `entrada-secundaria`, `juegos`, `columpios`, `molino` |
| `ficha=1` | Abre la ficha de la estación `zone` |
| `map=1` | Abre el mapa interactivo |
| `pause=1` | Abre el menú de pausa |
| `day=1` | Inicia en modo día |
| `hud=0` | Oculta el HUD para capturas |

---

## 8. Problemas frecuentes

| Problema | Solución |
| --- | --- |
| El ratón no gira | Haz clic sobre la escena para capturarlo. `ESC` lo libera y abre el menú. |
| La cámara no responde al mover el ratón | Verifica que la pestaña tenga el foco y que el navegador no esté bloqueando Pointer Lock. |
| No se oye audio | Pulsa cualquier botón o tecla; el audio requiere un gesto del usuario. Revisa el altavoz del HUD. |
| Va lento | Cierra otras pestañas 3D, reduce el tamaño de la ventana o usa un navegador con aceleración por hardware. |
| No abre con doble clic | Comprueba que `dist/app.bundle.js` exista; si falta, ejecuta `npm run build`. |
| El progreso no aparece | El progreso se guarda en `localStorage`; revisa que el navegador no bloquee el almacenamiento local. |

---

## 9. Archivos principales

```
index.html          Interfaz y HUD
styles.css          Diseño visual
src/                Código fuente modular
dist/app.bundle.js  Build para doble clic
assets/fotos/       Fotos de las fichas
docs/               Informe, plan, modelo, guía y capturas
skills-lock.json    Configuración local de skills (no se sube)
```

---

## 10. Créditos

Plano General, fotografías y videos del equipo. Three.js r170 (MIT). Referencia de arquitectura y guía luminosa: *El Bosque de los Objetos Perdidos*. Música navideña tradicional de dominio público. Ver `docs/CREDITOS.md`.

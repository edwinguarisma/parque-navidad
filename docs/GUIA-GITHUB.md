# Publicar el proyecto en GitHub

## 1. Qué se sube y qué no

El archivo `.gitignore` ya está configurado para dejar fuera lo que pesa demasiado:

| Se sube | No se sube |
| --- | --- |
| `index.html`, `styles.css`, `src/`, `vendor/` | `node_modules/` |
| `dist/app.bundle.js` | `recorrido-video/` (3 GB) |
| `assets/fotos/` optimizadas | `fotos/` originales |
| `docs/` (informe, plan, modelo, guía, PDF, JPG) | `referencia/` (proyecto de referencia) |
| `docs/plano-principal.jpg` | `docs/plano-principal.jpeg` original |
| `planos/` | `docs/capturas/*.png` (solo se versionan las JPG) |
| `tools/`, `server.mjs`, `package.json` | `.agents/`, `.claude/`, `skills-lock.json` |

Con esto el repositorio queda en unos **10–15 MB** aproximadamente, en lugar de superar los 3 GB por los videos.

## 2. Primera publicación

Desde la carpeta del proyecto:

```bash
git init -b main
git add .
git commit -m "Parque La Navidad: experiencia interactiva 3D"
git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
git push -u origin main
```

Si el repositorio ya existe, omite `git init` y usa el `remote` correspondiente.

## 3. Comprobar antes de subir

```bash
git status
git ls-files | Measure-Object -Line
```

No deben aparecer `recorrido-video/`, `fotos/`, `node_modules/`, `referencia/` ni `docs/capturas/*.png`.

También puedes verificar que el build funciona:

```bash
npm run build
```

## 4. GitHub Pages (opcional)

1. En GitHub abre **Settings → Pages**.
2. En **Build and deployment** elige **Deploy from a branch**.
3. Selecciona la rama `main` y la carpeta **/ (root)**.
4. Guarda y espera unos minutos.

La página quedará disponible en `https://TU-USUARIO.github.io/TU-REPO/`. `index.html` y `dist/app.bundle.js` están incluidos, así que funciona sin configuración adicional.

## 5. Actualizaciones posteriores

```bash
npm run build
git add .
git commit -m "Actualiza escena y documentación"
git push
```

## 6. Si necesitas incluir los videos

GitHub rechaza archivos individuales de más de 100 MB y el repositorio no debería superar 1 GB. Los `.MOV` de `recorrido-video/` pesan cientos de MB. Súbelos a Google Drive, OneDrive o YouTube y enlázalos desde el README o el informe.

## 7. Seguridad

- No subas tokens, contraseñas ni archivos `.env`.
- Revisa `git status` antes del primer commit.
- Si ya habías agregado un archivo pesado por error, usa `git rm --cached <archivo>` y confirma que `.gitignore` lo excluya.

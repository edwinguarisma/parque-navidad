#!/usr/bin/env python3
"""Añade metadatos, marcadores y numeración al PDF del informe."""
import re
import sys
from pathlib import Path
import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT / "docs" / "Informe-Recorrido-Parque-La-Navidad.pdf"

SECTIONS = [
    ("Resumen", "Resumen"),
    ("1. Ficha turística del sitio", "1. Ficha turística del sitio"),
    ("2. Descripción de la escena y 12 estaciones", "2. Descripción de la escena"),
    ("3. Transformaciones geométricas y animación", "3. Transformaciones geométricas"),
    ("4. Iluminación, color y texturas", "4. Iluminación, color y texturas"),
    ("5. Cámaras, recorrido e interactividad", "5. Cámaras, recorrido e interactividad"),
    ("6. Capturas de pantalla", "6. Capturas de pantalla"),
    ("7. Arquitectura y funcionamiento", "7. Arquitectura y funcionamiento"),
    ("8. Pruebas y resultados", "8. Pruebas y resultados"),
    ("9. Reparto de tareas", "9. Reparto de tareas"),
    ("10. Fuentes y créditos", "10. Fuentes y créditos"),
    ("11. Conclusiones", "11. Conclusiones"),
    ("Anexo A — Comandos", "Anexo A — Comandos"),
    ("Anexo B — Documentos relacionados", "Anexo B — Documentos relacionados"),
]


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip().lower()


def main():
    doc = fitz.open(PDF)
    n = len(doc)
    doc.set_metadata({
        "title": "Recorrido virtual interactivo 3D del Parque La Navidad",
        "author": "Edwin y Nicole",
        "subject": "Proyecto final de Computación Gráfica · Competencia 5",
        "keywords": "Three.js, WebGL, recorrido virtual, Parque La Navidad, Ciudad Guayana, Computación Gráfica",
        "creator": "Three.js / esbuild",
        "producer": "OpenCode · PyMuPDF",
    })

    # Localizar el inicio de cada sección (desde la página 3 para evitar el índice)
    pages_text = [norm(p.get_text()) for p in doc]
    toc = [[1, "Portada", 1], [1, "Índice", 2]]
    for title, needle in SECTIONS:
        page = None
        for i in range(2, n):
            if norm(needle) in pages_text[i]:
                page = i + 1
                break
        if page:
            toc.append([1, title, page])
    doc.set_toc(toc)

    # Pie de página con numeración (excepto portada)
    for i in range(1, n):
        page = doc[i]
        page.draw_line((42, 806), (553, 806), color=(0.82, 0.80, 0.75), width=0.5)
        page.insert_text((42, 817), "Parque La Navidad · Recorrido virtual 3D",
                         fontname="helv", fontsize=7, color=(0.48, 0.44, 0.38))
        page.insert_textbox(fitz.Rect(450, 808, 553, 824), f"{i + 1} / {n}",
                            fontname="helv", fontsize=7, align=2,
                            color=(0.48, 0.44, 0.38))

    tmp = PDF.with_suffix(".tmp.pdf")
    doc.save(tmp, garbage=4, deflate=True)
    doc.close()
    tmp.replace(PDF)
    print(f"PDF finalizado: {PDF} · {n} páginas · {PDF.stat().st_size/1024/1024:.1f} MB")
    print("Marcadores:", ", ".join(f"{t} p.{p}" for _, t, p in toc))


if __name__ == "__main__":
    main()

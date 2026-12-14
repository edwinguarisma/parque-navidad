#!/usr/bin/env python3
"""Convierte el informe Markdown a un HTML imprimible y luego a PDF con Edge."""
import html
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MD = ROOT / "docs" / "INFORME-TECNICO.md"
OUT = ROOT / "docs" / "informe.html"


def inline(text: str) -> str:
    text = html.escape(text, quote=False)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', text)
    return text


def convert(md: str) -> str:
    lines = md.splitlines()
    out = []
    i = 0
    in_list = None
    in_code = False
    code_buf = []
    table_buf = []

    def flush_table():
        nonlocal table_buf
        if not table_buf:
            return
        rows = [[c.strip() for c in r.strip().strip("|").split("|")] for r in table_buf]
        if len(rows) >= 2 and re.match(r"^:?-{2,}", rows[1][0] or ""):
            header = rows[0]
            body = rows[2:]
            out.append("<table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in header) + "</tr></thead><tbody>")
            for row in body:
                out.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in row) + "</tr>")
            out.append("</tbody></table>")
        else:
            for row in rows:
                out.append("<p>" + " · ".join(inline(c) for c in row) + "</p>")
        table_buf = []

    def close_list():
        nonlocal in_list
        if in_list:
            out.append(f"</{in_list}>")
            in_list = None

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if stripped.startswith("```"):
            if in_code:
                out.append("<pre><code>" + html.escape("\n".join(code_buf)) + "</code></pre>")
                code_buf = []
                in_code = False
            else:
                flush_table()
                close_list()
                in_code = True
            i += 1
            continue
        if in_code:
            code_buf.append(line)
            i += 1
            continue

        if stripped.startswith("|"):
            close_list()
            table_buf.append(line)
            i += 1
            continue
        else:
            flush_table()

        if not stripped:
            close_list()
            i += 1
            continue

        if stripped.startswith("#"):
            close_list()
            m = re.match(r"^(#{1,6})\s+(.*)$", stripped)
            if m:
                level = len(m.group(1))
                text = m.group(2)
                slug = re.sub(r"[^a-z0-9áéíóúñ]+", "-", text.lower()).strip("-")
                out.append(f'<h{level} id="{slug}">{inline(text)}</h{level}>')
                i += 1
                continue

        if stripped in ("---", "***", "___"):
            close_list()
            out.append("<hr/>")
            i += 1
            continue

        img = re.match(r"^!\[([^\]]*)\]\(([^)]+)\)$", stripped)
        if img:
            close_list()
            alt, src = img.group(1), img.group(2)
            if src.startswith("capturas/") and src.endswith(".png"):
                src = "capturas/jpg/" + src[len("capturas/"):-4] + ".jpg"
            out.append(f'<figure><img src="{src}" alt="{html.escape(alt)}"/><figcaption>{inline(alt)}</figcaption></figure>')
            i += 1
            continue

        if stripped.startswith(">"):
            close_list()
            out.append("<blockquote>" + inline(stripped[1:].strip()) + "</blockquote>")
            i += 1
            continue

        if re.match(r"^[-*]\s+", stripped):
            if in_list != "ul":
                close_list()
                out.append("<ul>")
                in_list = "ul"
            out.append("<li>" + inline(re.sub(r"^[-*]\s+", "", stripped)) + "</li>")
            i += 1
            continue

        if re.match(r"^\d+\.\s+", stripped):
            if in_list != "ol":
                close_list()
                out.append("<ol>")
                in_list = "ol"
            out.append("<li>" + inline(re.sub(r"^\d+\.\s+", "", stripped)) + "</li>")
            i += 1
            continue

        close_list()
        out.append("<p>" + inline(stripped) + "</p>")
        i += 1

    flush_table()
    close_list()
    if in_code:
        out.append("<pre><code>" + html.escape("\n".join(code_buf)) + "</code></pre>")
    return "\n".join(out)


def main():
    md = MD.read_text(encoding="utf-8")
    title_match = re.search(r"^#\s+(.+)$", md, re.M)
    title = title_match.group(1) if title_match else "Informe técnico"
    # Quitar el título y el bloque de metadatos hasta el primer separador ---
    first_hr = md.find("\n---")
    body_md = md[first_hr + 4 :] if first_hr != -1 else md
    body = convert(body_md)

    # Índice a partir de los H2
    toc = []
    for m in re.finditer(r"^##\s+(.+)$", body_md, re.M):
        text = m.group(1)
        slug = re.sub(r"[^a-z0-9áéíóúñ]+", "-", text.lower()).strip("-")
        toc.append((text, slug))
    toc_html = "".join(f'<li><a href="#{slug}">{html.escape(text)}</a></li>' for text, slug in toc)

    css = """
    :root{--ink:#17202c;--muted:#5f6b7a;--gold:#b9822f;--line:#d9d2c6;--soft:#f7f3ea}
    *{box-sizing:border-box}
    html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
    body{margin:0;font-family:"Segoe UI",system-ui,Arial,sans-serif;color:var(--ink);background:#fff;font-size:10.5pt;line-height:1.55}
    .page{max-width:190mm;margin:0 auto;padding:0 4mm}
    h1,h2,h3,h4{font-family:Georgia,"Times New Roman",serif;color:#20160c;line-height:1.15;page-break-after:avoid}
    h1{font-size:28pt;margin:0 0 6mm}
    h2{font-size:18pt;margin:12mm 0 3mm;border-bottom:1.5pt solid var(--gold);padding-bottom:1.5mm}
    h3{font-size:12.5pt;margin:7mm 0 2mm;color:#4a2f17}
    h4{font-size:11pt;margin:5mm 0 1.5mm}
    p{margin:0 0 3.2mm;text-align:justify}
    strong{color:#1b1208}
    a{color:#8a5a1c;text-decoration:none}
    ul,ol{margin:0 0 4mm 5mm;padding-left:4mm}
    li{margin:0 0 1.2mm}
    table{width:100%;border-collapse:collapse;margin:3mm 0 5mm;font-size:9pt;page-break-inside:avoid}
    th,td{border:0.6pt solid var(--line);padding:1.8mm 2.2mm;vertical-align:top;text-align:left}
    th{background:#f1eadc;font-size:8.6pt;letter-spacing:.04em;text-transform:uppercase;color:#5b3b18}
    tbody tr:nth-child(even) td{background:#fbf8f2}
    code{font-family:Consolas,"Courier New",monospace;background:#f4efe5;border-radius:2px;padding:0 1mm;font-size:9pt}
    pre{background:#17202c;color:#f6ecd8;padding:4mm;border-radius:3mm;overflow:auto;font-size:8.5pt;line-height:1.45;page-break-inside:avoid}
    pre code{background:none;color:inherit;padding:0}
    blockquote{margin:3mm 0;padding:3mm 4mm;border-left:3pt solid var(--gold);background:var(--soft);font-style:italic;color:#4b4234}
    figure{margin:5mm 0;page-break-inside:avoid;text-align:center}
    figure img{max-width:100%;max-height:105mm;border-radius:2mm;border:0.6pt solid var(--line)}
    figure img[src*="plano-principal"]{max-height:200mm;width:auto;max-width:100%}
    figcaption{font-size:8.5pt;color:var(--muted);margin-top:1.5mm}
    hr{border:none;border-top:0.6pt solid var(--line);margin:6mm 0}
    .cover{height:257mm;display:flex;flex-direction:column;justify-content:space-between;padding:18mm 14mm;background:linear-gradient(160deg,#0a1220 0%,#101d33 55%,#1c2b44 100%);color:#f6ecd8;page-break-after:always}
    .cover .kicker{font-size:9pt;letter-spacing:.24em;text-transform:uppercase;color:#f0c063;font-weight:700}
    .cover h1{color:#f6ecd8;font-size:40pt;margin:4mm 0 2mm;line-height:1}
    .cover h1 em{color:#f0c063;font-style:italic}
    .cover .sub{font-size:13pt;color:#d8cfbf;max-width:150mm}
    .cover img{width:100%;height:105mm;object-fit:cover;border-radius:3mm;margin:8mm 0;border:0.6pt solid rgba(240,192,99,.35)}
    .cover .meta{font-size:10pt;line-height:1.7;color:#cfc5b5}
    .cover .meta b{color:#f6ecd8}
    .toc{page-break-after:always;padding-top:8mm}
    .toc h2{margin-top:0;border-bottom:1.5pt solid var(--gold)}
    .toc ol{list-style:none;margin:0;padding:0;columns:2;column-gap:12mm}
    .toc li{margin:0 0 2.6mm;font-size:10.5pt}
    .toc li a{color:#17202c}
    .toc li a::after{content:leader('.') target-counter(attr(href),page);color:var(--muted)}
    .footer{font-size:8pt;color:var(--muted);text-align:center;margin:8mm 0 0;border-top:0.6pt solid var(--line);padding-top:3mm}
    @page{size:A4;margin:16mm 14mm 18mm}
    @media print{body{font-size:10pt}.page{max-width:none;padding:0}}
    """

    doc = f"""<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>{html.escape(title)}</title>
<style>{css}</style></head><body>
<section class="cover">
  <div>
    <div class="kicker">Computación Gráfica · Competencia 5 · Proyecto final</div>
    <h1>Parque <em>La Navidad</em></h1>
    <div class="sub">Recorrido virtual interactivo 3D para la promoción turística de Ciudad Guayana</div>
  </div>
  <img src="capturas/jpg/vista-aerea.jpg" alt="Vista aérea del Parque La Navidad"/>
  <div class="meta">
    <b>Equipo:</b> Edwin y Nicole<br/>
    <b>Sitio:</b> Parque La Navidad · Puerto Ordaz · Ciudad Guayana · Estado Bolívar<br/>
    <b>Tecnologías:</b> Three.js r170 · WebGL 2 · JavaScript ES6+ · Web Audio API<br/>
    <b>Año:</b> 2026
  </div>
</section>
<section class="toc">
  <div class="kicker" style="color:#b9822f">Contenido</div>
  <h2>Índice</h2>
  <ol>{toc_html}</ol>
  <div class="footer">Parque La Navidad · Recorrido virtual 3D · Edwin y Nicole · 2026</div>
</section>
<section class="page">
{body}
<div class="footer">Parque La Navidad · Recorrido virtual 3D · Edwin y Nicole · 2026</div>
</section>
</body></html>"""
    OUT.write_text(doc, encoding="utf-8")
    print(f"HTML generado: {OUT} ({len(doc)} bytes)")


if __name__ == "__main__":
    main()

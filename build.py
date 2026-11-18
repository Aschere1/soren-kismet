#!/usr/bin/env python3
"""Zero-Node static site builder for Soren Saju & Oracle Lab (saju.sorencraft.com)."""

import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
DIST = ROOT / "dist"

PUBLIC_ROUTES = [
    ("/", "1.0", "weekly"),
    ("/relocation/", "0.9", "weekly"),
    ("/oracle/", "0.9", "weekly"),
    ("/sample/", "0.8", "monthly"),
    ("/submit-brief/", "0.8", "monthly"),
    ("/terms/", "0.4", "yearly"),
    ("/privacy/", "0.4", "yearly"),
    ("/refund/", "0.4", "yearly"),
]

PAGE_MAP = [
    ("src/pages/index.html", "dist/index.html", "home"),
    ("src/pages/relocation.html", "dist/relocation/index.html", "relocation"),
    ("src/pages/oracle.html", "dist/oracle/index.html", "oracle"),
    ("src/pages/sample.html", "dist/sample/index.html", "sample"),
    ("src/pages/submit-brief.html", "dist/submit-brief/index.html", "submit"),
    ("src/pages/my-reading.html", "dist/my-reading/index.html", "reading"),
    ("src/pages/admin.html", "dist/admin/index.html", "admin"),
    ("src/pages/legal/terms.html", "dist/terms/index.html", "terms"),
    ("src/pages/legal/privacy.html", "dist/privacy/index.html", "privacy"),
    ("src/pages/legal/refund.html", "dist/refund/index.html", "refund"),
]

NAV_TOKENS = {
    "home": "{{NAV_HOME}}",
    "relocation": "{{NAV_RELOCATION}}",
    "oracle": "{{NAV_ORACLE}}",
    "sample": "{{NAV_SAMPLE}}",
    "submit": "{{NAV_SUBMIT}}",
    "reading": "{{NAV_READING}}",
}


def render_header(header_tpl: str, active_key: str) -> str:
    out = header_tpl
    for key, token in NAV_TOKENS.items():
        out = out.replace(token, "active" if key == active_key else "")
    return out


FAVICON_TAG = (
    '<link rel="icon" type="image/svg+xml" '
    'href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 28 28%27%3E'
    '%3Crect width=%2728%27 height=%2728%27 rx=%276%27 fill=%27%23A63D2D%27/%3E'
    '%3Ccircle cx=%2714%27 cy=%2714%27 r=%279.6%27 fill=%27none%27 stroke=%27%23FFFCF6%27 stroke-width=%271.4%27 stroke-opacity=%270.85%27/%3E'
    '%3Cpolygon points=%2714,4.2 16.1,11.9 23.8,14 16.1,16.1 14,23.8 11.9,16.1 4.2,14 11.9,11.9%27 fill=%27%23FFFCF6%27 fill-opacity=%270.2%27 stroke=%27%23FFFCF6%27 stroke-width=%271.2%27/%3E'
    '%3Crect x=%2712.2%27 y=%2712.2%27 width=%273.6%27 height=%273.6%27 fill=%27%23FFFCF6%27/%3E%3C/svg%3E">'
)


def build() -> None:
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True, exist_ok=True)

    # Copy asset folders
    for folder in ("vendor", "styles", "data", "engine"):
        src_dir = SRC / folder
        if src_dir.exists():
            shutil.copytree(src_dir, DIST / folder)

    header_tpl = (SRC / "partials" / "header.html").read_text(encoding="utf-8")
    footer_tpl = (SRC / "partials" / "footer.html").read_text(encoding="utf-8")

    # Build HTML pages
    for src_rel, dest_rel, active_key in PAGE_MAP:
        src_path = ROOT / src_rel
        dest_path = ROOT / dest_rel
        dest_path.parent.mkdir(parents=True, exist_ok=True)
        html = src_path.read_text(encoding="utf-8")
        if 'rel="icon"' not in html:
            html = html.replace("</head>", f"  {FAVICON_TAG}\n</head>")
        html = html.replace("<!-- INCLUDE:HEADER -->", render_header(header_tpl, active_key))
        html = html.replace("<!-- INCLUDE:FOOTER -->", footer_tpl)
        dest_path.write_text(html, encoding="utf-8")

    # Generate robots.txt
    robots_txt = "\n".join([
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin/",
        "Disallow: /my-reading/",
        "Disallow: /api/",
        "",
        "Sitemap: https://saju.sorencraft.com/sitemap.xml",
        "",
    ])
    (DIST / "robots.txt").write_text(robots_txt, encoding="utf-8")

    # Generate sitemap.xml (public routes only)
    urls_xml = []
    for route, priority, freq in PUBLIC_ROUTES:
        urls_xml.append(
            f"  <url>\n"
            f"    <loc>https://saju.sorencraft.com{route}</loc>\n"
            f"    <changefreq>{freq}</changefreq>\n"
            f"    <priority>{priority}</priority>\n"
            f"  </url>"
        )
    sitemap_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(urls_xml)
        + "\n</urlset>\n"
    )
    (DIST / "sitemap.xml").write_text(sitemap_xml, encoding="utf-8")
    print(f"Built {len(PAGE_MAP)} pages and static assets into {DIST}")


if __name__ == "__main__":
    build()

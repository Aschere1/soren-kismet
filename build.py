#!/usr/bin/env python3
"""Zero-Node static site & open-reference builder for Soren Saju & Oracle Lab (saju.sorencraft.com)."""

import html as html_lib
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
DATASETS_DIR = ROOT / "datasets"
DIST = ROOT / "dist"

SITE_ORIGIN = "https://saju.sorencraft.com"
REPO_URL = "https://github.com/Aschere1/soren-kismet"
OG_IMAGE = f"{SITE_ORIGIN}/assets/og-cover.png"

# Optional passive display-ad slot: leave empty until traffic scales (~200+ daily UV),
# then set to "ca-pub-xxxxxxxxxxxxxxxx" and run `python3 build.py` to activate cleanly.
ADSENSE_CLIENT_ID = ""

BASE_PUBLIC_ROUTES = [
    ("/", "1.0", "weekly"),
    ("/relocation/", "0.9", "weekly"),
    ("/oracle/", "0.9", "weekly"),
    ("/hexagrams/", "0.9", "weekly"),
    ("/day-masters/", "0.9", "weekly"),
    ("/guides/", "0.85", "weekly"),
    ("/guides/true-solar-time-saju/", "0.85", "monthly"),
    ("/guides/korean-saju-vs-chinese-bazi/", "0.85", "monthly"),
    ("/guides/saju-relocation-city-comparison/", "0.85", "monthly"),
    ("/guides/day-master-ilju-saju-calculator/", "0.85", "monthly"),
    ("/sample/", "0.75", "monthly"),
    ("/terms/", "0.4", "yearly"),
    ("/privacy/", "0.4", "yearly"),
    ("/refund/", "0.4", "yearly"),
]

PUBLIC_PAGE_ROUTES = {
    "home": ("/", "website"),
    "relocation": ("/relocation/", "website"),
    "oracle": ("/oracle/", "website"),
    "hexagrams": ("/hexagrams/", "website"),
    "day_masters": ("/day-masters/", "website"),
    "guides": ("/guides/", "website"),
    "guide_tst": ("/guides/true-solar-time-saju/", "article"),
    "guide_saju_bazi": ("/guides/korean-saju-vs-chinese-bazi/", "article"),
    "guide_reloc": ("/guides/saju-relocation-city-comparison/", "article"),
    "guide_ilju": ("/guides/day-master-ilju-saju-calculator/", "article"),
    "sample": ("/sample/", "article"),
    "terms": ("/terms/", "website"),
    "privacy": ("/privacy/", "website"),
    "refund": ("/refund/", "website"),
}

PAGE_MAP = [
    ("src/pages/index.html", "dist/index.html", "home"),
    ("src/pages/relocation.html", "dist/relocation/index.html", "relocation"),
    ("src/pages/oracle.html", "dist/oracle/index.html", "oracle"),
    ("src/pages/guides/index.html", "dist/guides/index.html", "guides"),
    ("src/pages/guides/true-solar-time-saju.html", "dist/guides/true-solar-time-saju/index.html", "guide_tst"),
    ("src/pages/guides/korean-saju-vs-chinese-bazi.html", "dist/guides/korean-saju-vs-chinese-bazi/index.html", "guide_saju_bazi"),
    ("src/pages/guides/saju-relocation-city-comparison.html", "dist/guides/saju-relocation-city-comparison/index.html", "guide_reloc"),
    ("src/pages/guides/day-master-ilju-saju-calculator.html", "dist/guides/day-master-ilju-saju-calculator/index.html", "guide_ilju"),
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
    "hexagrams": "{{NAV_HEXAGRAMS}}",
    "day_masters": "{{NAV_DAY_MASTERS}}",
    "guides": "{{NAV_GUIDES}}",
    "sample": "{{NAV_SAMPLE}}",
}

HOME_FAQS = [
    (
        "What makes True Solar Time important in Korean Saju (Four Pillars)?",
        "Standard civil clocks group wide regions into a single time zone and sometimes apply Daylight Saving Time, "
        "which can shift local solar time by 20 to 90+ minutes. Soren Saju & Oracle Lab calculates longitude "
        "correction, the Equation of Time, and exact JieQi solar-term boundaries so boundary births land in the right "
        "Hour and Month Pillars.",
    ),
    (
        "What if I do not know my exact birth time?",
        "Check \"Birth time unknown\" in the calculator. Instead of silently guessing 12:00 noon, the engine honestly "
        "omits the Hour Pillar while computing your verified Year, Month, and Day Pillars, Five-Element balance, and "
        "10-Year Daeun timeline.",
    ),
    (
        "Do I need an account or email address to use the tools or library?",
        "No. Every calculator—Korean Saju & Synastry, the 60-city Great-Circle Relocation Comparator, the 3-Coin "
        "I Ching & Omikuji Lab, and all 74 Hexagram/Day Master reference pages—runs 100% locally in your browser with "
        "zero email wall and shareable chart URLs (?c=SAJU1-...).",
    ),
    (
        "Is the calculation engine and cultural dataset open source?",
        "Yes. The deterministic TypeScript/JavaScript calendar engines, True Solar Time math, Zero-Node Python SSG, "
        "and structured JSON datasets (64 Hexagrams, 10 Day Masters, and 10 Gods) are published under the MIT License.",
    ),
    (
        "Are readings deterministic claims about the future?",
        "No. All calculators and reference guides are strictly cultural, educational, and self-reflection tools for "
        "organizing personal trade-offs—never guaranteed claims or medical, legal, or financial advice.",
    ),
]

GUIDE_META = {
    "guide_tst": {
        "crumb": "True Solar Time in Korean Saju",
        "headline": "True Solar Time in Korean Saju: Longitude, Equation of Time & DST",
        "faqs": [
            (
                "Does True Solar Time change my Year, Month, or Day Pillar?",
                "Usually True Solar Time adjusts your Hour Pillar (and occasionally your Day Pillar if your birth sits "
                "near 23:00–00:59 midnight). It can also determine which side of an exact JieQi solar-term minute your "
                "birth falls on—for instance, within an hour of Ipchun (Beginning of Spring).",
            ),
            (
                "Why does Seoul have a -32 minute offset in Korean Saju?",
                "South Korea's standard time (UTC+9) follows the 135°E longitude meridian, whereas Seoul sits at "
                "126.98°E. Multiplying the 8.02-degree westward gap by 4 minutes per degree shifts solar noon roughly "
                "32 minutes later on civil watches.",
            ),
            (
                "Should I convert my birth time myself before entering it?",
                "No. Enter the civil clock time printed on your hospital or birth record, select your birth city (or "
                "custom longitude), and keep the True Solar Time checkbox enabled. If DST was active on your birth date, "
                "click the -1h DST toggle to test the solar shift.",
            ),
        ],
    },
    "guide_saju_bazi": {
        "crumb": "Korean Saju vs. Chinese BaZi",
        "headline": "Korean Saju vs. Chinese BaZi: Same Four Pillars, Different Reading Tradition",
        "faqs": [
            (
                "Do Korean Saju and Chinese BaZi give me different Four Pillars?",
                "No—when both use exact JieQi solar terms, True Solar Time for your birth longitude, and the same Rat "
                "Hour rollover convention (Sect 1 or Sect 2), Korean Saju and Chinese BaZi produce the exact same eight "
                "Hanja characters.",
            ),
            (
                "Does Saju follow my lunar birthday or solar calendar?",
                "Saju calculates directly from the astronomical solar calendar (the 24 solar terms along Earth's orbit), "
                "NOT lunar month phases. Even if someone knows only their Gregorian birthday, that converts "
                "deterministically without ambiguity.",
            ),
            (
                "Why do Koreans talk so much about \"Ilju\" (Day Pillar) animals?",
                "Each of the 60 possible Day Pillars (Gapja) combines a Day Master stem with an earthy Day Branch "
                "carrying distinct hidden elements. Focusing on the 60 Ilju archetypes gives an intuitive shorthand for "
                "daily temperament before examining the surrounding year, month, and hour context.",
            ),
        ],
    },
    "guide_reloc": {
        "crumb": "Saju Relocation & City Comparison",
        "headline": "Saju Relocation & City Comparison: Five Elements + Nine Star Ki",
        "faqs": [
            (
                "Does Saju relocation mean moving to a lower-scoring city guarantees failure?",
                "No. All relocation scores are strictly interpretive cultural weightings designed to highlight "
                "environmental stressors and practical trade-offs—never deterministic claims that any city harms your "
                "life. Strong job offers, financial cushions, and local community matter far more.",
            ),
            (
                "Why include Nine Star Ki alongside Korean Saju?",
                "Korean Saju evaluates how a city's climate and industry tempo interact with your natal Five Elements, "
                "while classical Nine Star Ki adds directional travel orientation across specific calendar years. "
                "Combining them at 60/40 separates climate fit from annual travel direction.",
            ),
            (
                "How does the 60-city comparator handle Pacific routes?",
                "Our equirectangular SVG map computes true spherical great-circle routes and splits trans-Pacific "
                "paths cleanly across the ±180° International Date Line when Pacific bearings are shorter than Atlantic crossings.",
            ),
        ],
    },
    "guide_ilju": {
        "crumb": "Day Master (Ilju) & Saju Calculator",
        "headline": "Korean Saju Day Master (Ilju), Ten Gods & Unknown Birth Time",
        "faqs": [
            (
                "What is a Day Master (Ilju) in a Korean Saju calculator?",
                "Your Day Master is the Heavenly Stem of your Day Pillar (paired with its Day Branch to form your Ilju). "
                "All Ten Gods labels, Five Element balance weights, and 10-Year Daeun luck cycles are calculated "
                "relative to your Day Master.",
            ),
            (
                "Can I still run a Saju calculator if I do not know my birth time?",
                "Yes. Checking \"Birth time unknown\" computes your verified Year, Month, Day Pillar (Ilju), seasonal "
                "strength, and Daeun sequence while honestly omitting the Hour Pillar instead of inventing a fake noon chart.",
            ),
            (
                "What are 10-Year Daeun cycles and why does gender matter?",
                "Daeun (대운) are 10-year seasonal phases derived from your Month Pillar. In classical Korean Saju and "
                "BaZi formulas, the interaction of birth-year stem polarity and gender determines whether those 10-year "
                "pillars step forward or backward through the calendar.",
            ),
        ],
    },
}


def render_header(header_tpl: str, active_key: str) -> str:
    out = header_tpl
    if active_key.startswith("guide"):
        nav_active = "guides"
    elif active_key.startswith("hex"):
        nav_active = "hexagrams"
    elif active_key.startswith("dm"):
        nav_active = "day_masters"
    else:
        nav_active = active_key
    for key, token in NAV_TOKENS.items():
        out = out.replace(token, "active" if key == nav_active else "")
    return out


FAVICON_TAG = (
    '<link rel="icon" type="image/svg+xml" '
    'href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 28 28%27%3E'
    '%3Crect width=%2728%27 height=%2728%27 rx=%276%27 fill=%27%23A63D2D%27/%3E'
    '%3Ccircle cx=%2714%27 cy=%2714%27 r=%279.6%27 fill=%27none%27 stroke=%27%23FFFCF6%27 stroke-width=%271.4%27 stroke-opacity=%270.85%27/%3E'
    '%3Cpolygon points=%2714,4.2 16.1,11.9 23.8,14 16.1,16.1 14,23.8 11.9,16.1 4.2,14 11.9,11.9%27 fill=%27%23FFFCF6%27 fill-opacity=%270.2%27 stroke=%27%23FFFCF6%27 stroke-width=%271.2%27/%3E'
    '%3Crect x=%2712.2%27 y=%2712.2%27 width=%273.6%27 height=%273.6%27 fill=%27%23FFFCF6%27/%3E%3C/svg%3E">'
)


def extract_head_meta(html_text: str) -> tuple[str, str]:
    title_m = re.search(r"<title>(.*?)</title>", html_text, re.I | re.S)
    desc_m = re.search(
        r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']',
        html_text,
        re.I | re.S,
    )
    raw_title = html_lib.unescape(title_m.group(1).strip()) if title_m else "Soren Saju & Oracle Lab"
    raw_desc = html_lib.unescape(desc_m.group(1).strip()) if desc_m else ""
    return raw_title, raw_desc


def build_json_ld(active_key: str, url: str, title: str, desc: str) -> dict:
    website_ref = {"@type": "WebSite", "name": "Soren Saju & Oracle Lab", "url": f"{SITE_ORIGIN}/"}
    person_author = {
        "@type": "Person",
        "name": "Soren",
        "url": "https://sorencraft.com/about/",
        "sameAs": ["https://x.com/Soren0577"],
    }
    org = {
        "@type": "Organization",
        "name": "Soren Saju & Oracle Lab",
        "url": f"{SITE_ORIGIN}/",
        "email": "soren@sorencraft.com",
        "sameAs": ["https://sorencraft.com/", "https://x.com/Soren0577", REPO_URL],
    }

    if active_key == "home":
        return {
            "@context": "https://schema.org",
            "@graph": [
                org,
                website_ref,
                {
                    "@type": "WebApplication",
                    "name": "Korean Saju Four Pillars & Synastry Calculator",
                    "url": url,
                    "description": desc,
                    "applicationCategory": "UtilitiesApplication",
                    "operatingSystem": "Any",
                    "browserRequirements": "Requires JavaScript",
                    "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
                },
                {
                    "@type": "SoftwareSourceCode",
                    "name": "Soren Saju & Oracle Lab Open-Source Engine",
                    "codeRepository": REPO_URL,
                    "license": "https://opensource.org/licenses/MIT",
                    "programmingLanguage": ["JavaScript", "Python"],
                    "author": person_author,
                },
                {
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": q,
                            "acceptedAnswer": {"@type": "Answer", "text": a},
                        }
                        for q, a in HOME_FAQS
                    ],
                },
            ],
        }

    if active_key == "guides":
        return {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "CollectionPage",
                    "name": title,
                    "description": desc,
                    "url": url,
                    "isPartOf": website_ref,
                    "hasPart": [
                        {"@type": "Article", "url": f"{SITE_ORIGIN}/guides/true-solar-time-saju/"},
                        {"@type": "Article", "url": f"{SITE_ORIGIN}/guides/korean-saju-vs-chinese-bazi/"},
                        {"@type": "Article", "url": f"{SITE_ORIGIN}/guides/saju-relocation-city-comparison/"},
                        {"@type": "Article", "url": f"{SITE_ORIGIN}/guides/day-master-ilju-saju-calculator/"},
                    ],
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_ORIGIN}/"},
                        {"@type": "ListItem", "position": 2, "name": "Guides", "item": f"{SITE_ORIGIN}/guides/"},
                    ],
                },
            ],
        }

    if active_key in GUIDE_META:
        g = GUIDE_META[active_key]
        return {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Article",
                    "headline": g["headline"],
                    "description": desc,
                    "url": url,
                    "image": OG_IMAGE,
                    "author": person_author,
                    "publisher": org,
                    "mainEntityOfPage": url,
                    "isPartOf": website_ref,
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_ORIGIN}/"},
                        {"@type": "ListItem", "position": 2, "name": "Guides", "item": f"{SITE_ORIGIN}/guides/"},
                        {"@type": "ListItem", "position": 3, "name": g["crumb"], "item": url},
                    ],
                },
                {
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": q,
                            "acceptedAnswer": {"@type": "Answer", "text": a},
                        }
                        for q, a in g["faqs"]
                    ],
                },
            ],
        }

    if active_key == "hexagrams":
        return {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "CollectionPage",
                    "name": title,
                    "description": desc,
                    "url": url,
                    "isPartOf": website_ref,
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_ORIGIN}/"},
                        {"@type": "ListItem", "position": 2, "name": "64 Hexagrams", "item": url},
                    ],
                },
            ],
        }

    if active_key == "day_masters":
        return {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "CollectionPage",
                    "name": title,
                    "description": desc,
                    "url": url,
                    "isPartOf": website_ref,
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_ORIGIN}/"},
                        {"@type": "ListItem", "position": 2, "name": "Day Masters", "item": url},
                    ],
                },
            ],
        }

    if active_key == "relocation":
        return {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "City Comparison & Great-Circle Relocation Map",
            "url": url,
            "description": desc or "60/40 Saju Elemental Fit and Nine Star Ki directional model on an equirectangular great-circle vector map.",
            "applicationCategory": "UtilitiesApplication",
            "operatingSystem": "Any",
            "browserRequirements": "Requires JavaScript",
            "isPartOf": website_ref,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
        }

    if active_key == "oracle":
        return {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Soren Oracle Reflection Lab — 3-Coin I Ching & Meihua Omikuji",
            "url": url,
            "description": desc or "Classical Najia Liuyao 3-coin I Ching casting and 64-hexagram Meihua Omikuji reflection tool.",
            "applicationCategory": "UtilitiesApplication",
            "operatingSystem": "Any",
            "browserRequirements": "Requires JavaScript",
            "isPartOf": website_ref,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
        }

    if active_key == "sample":
        return {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": "Sample 3-Page Saju Decision Case Study: Elena — Chicago vs. Austin",
            "description": desc,
            "url": url,
            "image": OG_IMAGE,
            "author": person_author,
            "publisher": org,
            "mainEntityOfPage": url,
            "isPartOf": website_ref,
        }

    return {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": title,
        "description": desc,
        "url": url,
        "isPartOf": website_ref,
    }


def render_seo_head(
    route_path: str,
    og_type: str,
    title: str,
    desc: str,
    ld_obj: dict,
    include_msvalidate: bool = False,
) -> str:
    canonical_url = f"{SITE_ORIGIN}{route_path}"
    esc_title = html_lib.escape(title, quote=True)
    esc_desc = html_lib.escape(desc, quote=True)
    esc_url = html_lib.escape(canonical_url, quote=True)
    esc_img = html_lib.escape(OG_IMAGE, quote=True)
    og_alt = html_lib.escape(
        "Soren Saju & Oracle Lab — True Solar Time Korean Saju, Nine Star Ki & 64 Hexagrams",
        quote=True,
    )
    ld_json = json.dumps(ld_obj, ensure_ascii=False).replace("<", r"\u003c")

    tags = [f'  <link rel="canonical" href="{esc_url}">']
    if include_msvalidate:
        tags.append('  <meta name="msvalidate.01" content="692E9A20D3D6B609410F167904A59677">')
    if ADSENSE_CLIENT_ID:
        esc_pub = html_lib.escape(ADSENSE_CLIENT_ID, quote=True)
        tags.append(
            f'  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={esc_pub}" crossorigin="anonymous"></script>'
        )
    tags.extend([
        '  <meta property="og:site_name" content="Soren Saju &amp; Oracle Lab">',
        f'  <meta property="og:type" content="{og_type}">',
        f'  <meta property="og:title" content="{esc_title}">',
        f'  <meta property="og:description" content="{esc_desc}">',
        f'  <meta property="og:url" content="{esc_url}">',
        f'  <meta property="og:image" content="{esc_img}">',
        '  <meta property="og:image:width" content="1200">',
        '  <meta property="og:image:height" content="630">',
        f'  <meta property="og:image:alt" content="{og_alt}">',
        '  <meta name="twitter:card" content="summary_large_image">',
        '  <meta name="twitter:creator" content="@Soren0577">',
        f'  <meta name="twitter:title" content="{esc_title}">',
        f'  <meta name="twitter:description" content="{esc_desc}">',
        f'  <meta name="twitter:image" content="{esc_img}">',
        f'  <script type="application/ld+json">{ld_json}</script>',
    ])
    return "\n".join(tags) + "\n"


def render_adsense_slot() -> str:
    if not ADSENSE_CLIENT_ID:
        return ""
    esc_pub = html_lib.escape(ADSENSE_CLIENT_ID, quote=True)
    return (
        '<aside class="card-alt" aria-label="Advertisement" style="margin-top:1.25rem;text-align:center;">\n'
        f'  <ins class="adsbygoogle" style="display:block" data-ad-client="{esc_pub}" '
        'data-ad-format="auto" data-full-width-responsive="true"></ins>\n'
        '  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>\n'
        '</aside>\n'
    )


def render_hexagram_svg(bits: str, world_line: int = 0, response_line: int = 0) -> str:
    """Render 6-line I Ching SVG (bits index 0 = bottom line 1, index 5 = top line 6)."""
    parts = [
        '<svg viewBox="0 0 180 124" width="168" height="116" role="img" '
        'aria-label="Six-line I Ching Hexagram diagram" style="display:block;">'
    ]
    for idx in range(6):
        line_num = 6 - idx
        bit = bits[line_num - 1]
        y = 10 + idx * 18
        is_yang = bit == "1"
        stroke = "#A63D2D" if line_num == world_line else ("#2D6351" if line_num == response_line else "#1A1816")
        if is_yang:
            parts.append(f'<rect x="18" y="{y}" width="114" height="9" rx="2" fill="{stroke}"/>')
        else:
            parts.append(f'<rect x="18" y="{y}" width="49" height="9" rx="2" fill="{stroke}"/>')
            parts.append(f'<rect x="83" y="{y}" width="49" height="9" rx="2" fill="{stroke}"/>')
        if line_num == world_line:
            parts.append(f'<text x="142" y="{y + 8}" font-size="10" font-weight="700" fill="#A63D2D">世</text>')
        elif line_num == response_line:
            parts.append(f'<text x="142" y="{y + 8}" font-size="10" font-weight="700" fill="#2D6351">应</text>')
    parts.append("</svg>")
    return "".join(parts)


def build_reference_page_html(
    *,
    title: str,
    desc: str,
    route_path: str,
    og_type: str,
    ld_obj: dict,
    active_key: str,
    header_tpl: str,
    footer_tpl: str,
    main_html: str,
    extra_scripts: str = "",
) -> str:
    esc_title = html_lib.escape(title)
    esc_desc = html_lib.escape(desc, quote=True)
    seo_head = render_seo_head(route_path, og_type, title, desc, ld_obj, include_msvalidate=False)
    ad_block = render_adsense_slot()
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="index, follow">
  <title>{esc_title}</title>
  <meta name="description" content="{esc_desc}">
  {FAVICON_TAG}
  <link rel="stylesheet" href="/styles/main.css">
{seo_head}</head>
<body>
{render_header(header_tpl, active_key)}

<main class="container">
{main_html}
{ad_block}</main>

{footer_tpl}

<script src="/engine/uiHelpers.js"></script>
<script src="/engine/publicAnalytics.js"></script>
{extra_scripts}
</body>
</html>
"""


def build_hexagram_pages(header_tpl: str, footer_tpl: str, hexagrams: list[dict]) -> list[tuple[str, str, str]]:
    """Build /hexagrams/ hub + 64 individual /hexagrams/{slug}/ pages."""
    routes: list[tuple[str, str, str]] = []
    e = html_lib.escape
    website_ref = {"@type": "WebSite", "name": "Soren Saju & Oracle Lab", "url": f"{SITE_ORIGIN}/"}
    person_author = {"@type": "Person", "name": "Soren", "url": "https://sorencraft.com/about/", "sameAs": ["https://x.com/Soren0577"]}
    org = {"@type": "Organization", "name": "Soren Saju & Oracle Lab", "url": f"{SITE_ORIGIN}/", "email": "soren@sorencraft.com", "sameAs": ["https://sorencraft.com/", "https://x.com/Soren0577", REPO_URL]}

    # 1. Hub page /hexagrams/
    cards = []
    for hx in hexagrams:
        cards.append(
            f'<a href="/hexagrams/{e(hx["slug"])}/" class="card-alt hex-card-item" data-element="{e(hx["palace"]["element"])}" '
            f'data-search="{e((str(hx["number"]) + " " + hx["hanzi"] + " " + hx["pinyin"] + " " + hx["english"]).lower())}" '
            'style="text-decoration:none;color:inherit;display:flex;flex-direction:column;justify-content:space-between;margin-bottom:0;">'
            f'<div><div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">'
            f'<span class="mono xs muted">#{hx["number"]:02d}</span>'
            f'<span class="badge">{e(hx["palace"]["element"])}</span></div>'
            f'<h2 style="font-size:1.08rem;margin:0.45rem 0 0.2rem;">{e(hx["hanzi"])} · {e(hx["pinyin"])}</h2>'
            f'<p class="xs" style="font-weight:600;margin:0 0 0.35rem;color:var(--accent);">{e(hx["english"])}</p>'
            f'<p class="xs muted" style="margin:0;">{e(hx["upperTrigram"]["english"])} over {e(hx["lowerTrigram"]["english"])}</p></div>'
            '</a>'
        )

    hub_main = f"""  <section class="hero-card">
    <span class="badge badge-accent">Open I Ching Reference · 64 Hexagrams</span>
    <h1>All 64 I Ching Hexagrams (King Wen Sequence &amp; Jing Fang 8-Palace)</h1>
    <p class="lead">Inspect every classical hexagram's six-line Yin/Yang geometry, Upper &amp; Lower Trigrams, World (世) and Response (应) lines, and grounded decision prompt—100% free and backed by our <a href="/datasets/hexagrams-64.json">open JSON dataset</a>.</p>
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;">
      <div class="btn-row">
        <input type="search" id="hex-search" placeholder="Filter by number, Pinyin, or keyword..." style="width:240px;padding:0.42rem 0.65rem;font-size:0.86rem;">
        <button type="button" class="btn btn-sm btn-primary hex-filter-btn" data-el="all">All (64)</button>
        <button type="button" class="btn btn-sm btn-secondary hex-filter-btn" data-el="Wood">Wood</button>
        <button type="button" class="btn btn-sm btn-secondary hex-filter-btn" data-el="Fire">Fire</button>
        <button type="button" class="btn btn-sm btn-secondary hex-filter-btn" data-el="Earth">Earth</button>
        <button type="button" class="btn btn-sm btn-secondary hex-filter-btn" data-el="Metal">Metal</button>
        <button type="button" class="btn btn-sm btn-secondary hex-filter-btn" data-el="Water">Water</button>
      </div>
      <a href="/oracle/" class="btn btn-celadon btn-sm">Cast 3-Coin I Ching &rarr;</a>
    </div>
  </section>

  <section class="grid-4" id="hex-grid" style="margin-bottom:1.25rem;">
    {"".join(cards)}
  </section>"""

    filter_script = """<script>
(function () {
  var activeEl = 'all';
  var searchEl = document.getElementById('hex-search');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.hex-card-item'));
  var btns = Array.prototype.slice.call(document.querySelectorAll('.hex-filter-btn'));
  function applyFilter() {
    var q = (searchEl && searchEl.value || '').trim().toLowerCase();
    cards.forEach(function (card) {
      var el = card.getAttribute('data-element');
      var txt = card.getAttribute('data-search') || '';
      var show = (activeEl === 'all' || el === activeEl) && (!q || txt.indexOf(q) !== -1);
      card.style.display = show ? 'flex' : 'none';
    });
  }
  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeEl = btn.getAttribute('data-el') || 'all';
      btns.forEach(function (b) { b.className = 'btn btn-sm hex-filter-btn ' + (b === btn ? 'btn-primary' : 'btn-secondary'); });
      applyFilter();
    });
  });
  if (searchEl) searchEl.addEventListener('input', applyFilter);
})();
</script>"""

    hub_title = "All 64 I Ching Hexagrams: Meanings, Trigrams & 8-Palace Reference | Soren Lab"
    hub_desc = "Browse all 64 classical I Ching hexagrams with SVG line geometry, Jing Fang 8-Palace World/Response lines, reflection prompts, and free JSON dataset."
    hub_html = build_reference_page_html(
        title=hub_title,
        desc=hub_desc,
        route_path="/hexagrams/",
        og_type="website",
        ld_obj=build_json_ld("hexagrams", f"{SITE_ORIGIN}/hexagrams/", hub_title, hub_desc),
        active_key="hexagrams",
        header_tpl=header_tpl,
        footer_tpl=footer_tpl,
        main_html=hub_main,
        extra_scripts=filter_script,
    )
    (DIST / "hexagrams").mkdir(parents=True, exist_ok=True)
    (DIST / "hexagrams" / "index.html").write_text(hub_html, encoding="utf-8")

    # 2. Individual 64 hexagram pages
    for idx, hx in enumerate(hexagrams):
        num = hx["number"]
        slug = hx["slug"]
        route_path = f"/hexagrams/{slug}/"
        prev_hx = hexagrams[idx - 1] if idx > 0 else None
        next_hx = hexagrams[idx + 1] if idx + 1 < len(hexagrams) else None

        up = hx["upperTrigram"]
        lo = hx["lowerTrigram"]
        pal = hx["palace"]
        svg = render_hexagram_svg(hx["bits"], pal["worldLine"], pal["responseLine"])

        nav_prev = (
            f'<a href="/hexagrams/{e(prev_hx["slug"])}/" class="btn btn-secondary btn-sm">&larr; #{prev_hx["number"]} {e(prev_hx["hanzi"])} ({e(prev_hx["pinyin"])})</a>'
            if prev_hx
            else '<a href="/hexagrams/" class="btn btn-secondary btn-sm">&larr; All 64 Hexagrams</a>'
        )
        nav_next = (
            f'<a href="/hexagrams/{e(next_hx["slug"])}/" class="btn btn-secondary btn-sm">#{next_hx["number"]} {e(next_hx["hanzi"])} ({e(next_hx["pinyin"])}) &rarr;</a>'
            if next_hx
            else '<a href="/hexagrams/" class="btn btn-secondary btn-sm">Browse All 64 Hexagrams &rarr;</a>'
        )

        detail_main = f"""  <nav aria-label="Breadcrumb" class="xs muted" style="margin-bottom:0.65rem;">
    <a href="/">Home</a> &rsaquo; <a href="/hexagrams/">64 Hexagrams</a> &rsaquo; <span>#{num} {e(hx["hanzi"])} ({e(hx["pinyin"])})</span>
  </nav>

  <section class="hero-card">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1.25rem;">
      <div style="flex:1;min-width:240px;">
        <span class="badge badge-accent">Hexagram #{num:02d} · {e(pal["hanzi"])} ({e(pal["pinyin"])}) Palace · {e(pal["element"])}</span>
        <h1>{e(hx["hanzi"])} {e(hx["pinyin"])} — {e(hx["english"])}</h1>
        <p class="lead">{e(hx["judgmentSummary"])}</p>
        <div class="btn-row">
          <a href="/oracle/" class="btn btn-primary btn-sm">Cast This in 3-Coin Oracle Lab</a>
          <a href="/datasets/hexagrams-64.json" class="btn btn-secondary btn-sm">JSON Dataset</a>
        </div>
      </div>
      <div class="card-alt" style="margin-bottom:0;text-align:center;">
        {svg}
        <div class="xs mono muted" style="margin-top:0.35rem;">Bits (L1→L6): {e(hx["bits"])}</div>
      </div>
    </div>
  </section>

  <section class="grid-2" style="margin-bottom:1.15rem;">
    <article class="card" style="margin-bottom:0;">
      <h2>Trigram Structure &amp; Najia Coordinates</h2>
      <div class="table-wrap" style="margin-top:0.65rem;">
        <table class="data-table">
          <tbody>
            <tr><th>Upper Trigram (Lines 4–6)</th><td>{e(up["hanzi"])} {e(up["pinyin"])} · {e(up["english"])} ({e(up["element"])}, bits <code>{e(up["bits"])}</code>)</td></tr>
            <tr><th>Lower Trigram (Lines 1–3)</th><td>{e(lo["hanzi"])} {e(lo["pinyin"])} · {e(lo["english"])} ({e(lo["element"])}, bits <code>{e(lo["bits"])}</code>)</td></tr>
            <tr><th>Jing Fang 8-Palace</th><td>{e(pal["hanzi"])} {e(pal["pinyin"])} ({e(pal["element"])}) · {e(pal["generationLabel"])}</td></tr>
            <tr><th>World Line (世) / Response (应)</th><td>Line {pal["worldLine"]} (Subject) · Line {pal["responseLine"]} (Counterpart)</td></tr>
          </tbody>
        </table>
      </div>
    </article>

    <article class="hanji-card" style="margin-bottom:0;">
      <h2>Self-Reflection Lens</h2>
      <p class="small muted">Traditional I Ching study uses hexagram structure to weigh pacing, boundaries, and counterpart alignment—never rigid fate claims.</p>
      <div class="card-alt" style="margin-top:0.75rem;margin-bottom:0.75rem;">
        <strong class="small">Core Reflection Prompt</strong>
        <p style="margin:0.35rem 0 0;">{e(hx["actionPrompt"])}</p>
      </div>
      <p class="xs muted" style="margin:0;">World Line <strong>#{pal["worldLine"]}</strong> highlights what is directly inside your control; Response Line <strong>#{pal["responseLine"]}</strong> points to external timing, partners, or market conditions.</p>
    </article>
  </section>

  <section class="card">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;">
      {nav_prev}
      <a href="/hexagrams/" class="btn btn-ghost btn-sm">Index of 64 Hexagrams</a>
      {nav_next}
    </div>
  </section>"""

        page_title = f"Hexagram #{num} {hx['hanzi']} ({hx['pinyin']} · {hx['english']}) Meaning & Structure | Soren Lab"
        page_desc = f"I Ching Hexagram #{num} {hx['pinyin']} ({hx['hanzi']}, {hx['english']}): {up['english']} over {lo['english']}. {hx['judgmentSummary']}"
        ld_obj = {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Article",
                    "headline": f"Hexagram #{num} {hx['hanzi']} ({hx['pinyin']}): {hx['english']}",
                    "description": page_desc,
                    "url": f"{SITE_ORIGIN}{route_path}",
                    "image": OG_IMAGE,
                    "author": person_author,
                    "publisher": org,
                    "mainEntityOfPage": f"{SITE_ORIGIN}{route_path}",
                    "isPartOf": website_ref,
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_ORIGIN}/"},
                        {"@type": "ListItem", "position": 2, "name": "64 Hexagrams", "item": f"{SITE_ORIGIN}/hexagrams/"},
                        {"@type": "ListItem", "position": 3, "name": f"#{num} {hx['hanzi']} {hx['pinyin']}", "item": f"{SITE_ORIGIN}{route_path}"},
                    ],
                },
            ],
        }
        out_dir = DIST / "hexagrams" / slug
        out_dir.mkdir(parents=True, exist_ok=True)
        out_dir.write_text if False else None
        (out_dir / "index.html").write_text(
            build_reference_page_html(
                title=page_title,
                desc=page_desc,
                route_path=route_path,
                og_type="article",
                ld_obj=ld_obj,
                active_key="hexagrams",
                header_tpl=header_tpl,
                footer_tpl=footer_tpl,
                main_html=detail_main,
            ),
            encoding="utf-8",
        )
        routes.append((route_path, "0.75", "monthly"))

    return routes


def build_day_master_pages(
    header_tpl: str,
    footer_tpl: str,
    day_masters: list[dict],
    ten_gods: list[dict],
) -> list[tuple[str, str, str]]:
    """Build /day-masters/ hub + 10 individual /day-masters/{slug}/ pages."""
    routes: list[tuple[str, str, str]] = []
    e = html_lib.escape
    website_ref = {"@type": "WebSite", "name": "Soren Saju & Oracle Lab", "url": f"{SITE_ORIGIN}/"}
    person_author = {"@type": "Person", "name": "Soren", "url": "https://sorencraft.com/about/", "sameAs": ["https://x.com/Soren0577"]}
    org = {"@type": "Organization", "name": "Soren Saju & Oracle Lab", "url": f"{SITE_ORIGIN}/", "email": "soren@sorencraft.com", "sameAs": ["https://sorencraft.com/", "https://x.com/Soren0577", REPO_URL]}

    dm_cards = []
    for dm in day_masters:
        dm_cards.append(
            f'<a href="/day-masters/{e(dm["slug"])}/" class="card-alt" style="text-decoration:none;color:inherit;margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;">'
            f'<div><div style="display:flex;justify-content:space-between;align-items:center;">'
            f'<span class="badge">{e(dm["polarity"])} {e(dm["element"])}</span>'
            f'<span class="xs mono muted">{e(dm["korean"])}</span></div>'
            f'<h2 style="font-size:1.18rem;margin:0.45rem 0 0.2rem;">{e(dm["stem"])} {e(dm["pinyin"])} ({e(dm["label"])})</h2>'
            f'<p class="xs" style="color:var(--accent);font-weight:600;margin:0 0 0.35rem;">{e(dm["metaphor"])}</p>'
            f'<p class="xs muted" style="margin:0;">{e(dm["summary"])}</p></div>'
            '</a>'
        )

    tg_rows = "".join(
        f'<tr><td><strong>{e(tg["hanzi"])}</strong> · {e(tg["english"])}</td>'
        f'<td class="xs">{e(tg["korean"])}</td>'
        f'<td class="xs">{e(tg["category"])}</td>'
        f'<td class="xs muted">{e(tg["role"])}</td></tr>'
        for tg in ten_gods
    )

    hub_main = f"""  <section class="hero-card">
    <span class="badge badge-celadon">Open Saju Reference · 10 Heavenly Stems &amp; 10 Gods</span>
    <h1>All 10 Saju Day Masters (Ilju Stems) &amp; Ten Gods Reference</h1>
    <p class="lead">Your Day Master (the Heavenly Stem of your Day Pillar) anchors Five-Element balance, Ten Gods roles, and 10-Year Daeun timing. Browse all 10 archetypes free or pull the <a href="/datasets/day-masters-10.json">open JSON dataset</a>.</p>
    <div class="btn-row">
      <a href="/" class="btn btn-primary btn-sm">Find Your Day Master (True Solar Time) &rarr;</a>
      <a href="/guides/day-master-ilju-saju-calculator/" class="btn btn-secondary btn-sm">How Day Master &amp; Ilju Work</a>
    </div>
  </section>

  <section class="grid-2" style="margin-bottom:1.25rem;">
    {"".join(dm_cards)}
  </section>

  <section class="card">
    <h2>Ten Gods (十神 / Sipshin) Structural Glossary</h2>
    <p class="small muted">Once your Day Master is known, every other stem and hidden stem in your Four Pillars maps to one of these ten relational roles (<a href="/datasets/ten-gods-10.json">JSON dataset</a>).</p>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Ten God</th><th>Korean</th><th>Elemental Relation</th><th>Practical Lens</th></tr></thead>
        <tbody>{tg_rows}</tbody>
      </table>
    </div>
  </section>"""

    hub_title = "All 10 Korean Saju Day Masters & Ten Gods Reference | Soren Lab"
    hub_desc = "Complete guide to the 10 Heavenly Stem Day Masters (Jia Wood to Gui Water), 60 Ilju pillars, and Ten Gods (Sipshin) in Korean Saju and BaZi."
    hub_html = build_reference_page_html(
        title=hub_title,
        desc=hub_desc,
        route_path="/day-masters/",
        og_type="website",
        ld_obj=build_json_ld("day_masters", f"{SITE_ORIGIN}/day-masters/", hub_title, hub_desc),
        active_key="day_masters",
        header_tpl=header_tpl,
        footer_tpl=footer_tpl,
        main_html=hub_main,
    )
    (DIST / "day-masters").mkdir(parents=True, exist_ok=True)
    (DIST / "day-masters" / "index.html").write_text(hub_html, encoding="utf-8")

    for idx, dm in enumerate(day_masters):
        slug = dm["slug"]
        route_path = f"/day-masters/{slug}/"
        prev_dm = day_masters[idx - 1] if idx > 0 else None
        next_dm = day_masters[idx + 1] if idx + 1 < len(day_masters) else None

        strengths_li = "".join(f"<li>{e(s)}</li>" for s in dm["strengths"])
        ilju_badges = "".join(f'<span class="badge" style="font-size:0.88rem;">{e(p)}</span>' for p in dm["iljuPillars"])
        prompts_li = "".join(f"<li>{e(q)}</li>" for q in dm["reflectionQuestions"])

        nav_prev = (
            f'<a href="/day-masters/{e(prev_dm["slug"])}/" class="btn btn-secondary btn-sm">&larr; {e(prev_dm["stem"])} {e(prev_dm["pinyin"])}</a>'
            if prev_dm
            else '<a href="/day-masters/" class="btn btn-secondary btn-sm">&larr; All 10 Day Masters</a>'
        )
        nav_next = (
            f'<a href="/day-masters/{e(next_dm["slug"])}/" class="btn btn-secondary btn-sm">{e(next_dm["stem"])} {e(next_dm["pinyin"])} &rarr;</a>'
            if next_dm
            else '<a href="/day-masters/" class="btn btn-secondary btn-sm">All 10 Day Masters &rarr;</a>'
        )

        detail_main = f"""  <nav aria-label="Breadcrumb" class="xs muted" style="margin-bottom:0.65rem;">
    <a href="/">Home</a> &rsaquo; <a href="/day-masters/">10 Day Masters</a> &rsaquo; <span>{e(dm["stem"])} {e(dm["pinyin"])} ({e(dm["label"])})</span>
  </nav>

  <section class="hero-card">
    <span class="badge badge-celadon">Day Master #{dm["index"]:02d} · {e(dm["korean"])} · {e(dm["label"])}</span>
    <h1>{e(dm["stem"])} {e(dm["pinyin"])} Day Master — {e(dm["metaphor"])}</h1>
    <p class="lead">{e(dm["summary"])}</p>
    <div class="btn-row">
      <a href="/" class="btn btn-primary btn-sm">Check If You Are {e(dm["pinyin"])} {e(dm["element"])}</a>
      <a href="/relocation/" class="btn btn-secondary btn-sm">Test 60-City Elemental Fit</a>
      <a href="/datasets/day-masters-10.json" class="btn btn-ghost btn-sm">JSON Dataset</a>
    </div>
  </section>

  <section class="grid-2" style="margin-bottom:1.15rem;">
    <article class="card" style="margin-bottom:0;">
      <h2>Core Traits &amp; Stress Patterns</h2>
      <ul class="small" style="padding-left:1.15rem;margin-top:0.5rem;">{strengths_li}</ul>
      <div class="card-alt" style="margin-top:0.85rem;margin-bottom:0;">
        <strong class="small">Friction / Imbalance Watchout</strong>
        <p class="small muted" style="margin:0.35rem 0 0;">{e(dm["stressPattern"])}</p>
      </div>
    </article>

    <article class="hanji-card" style="margin-bottom:0;">
      <h2>Five-Element Balance &amp; 6 Ilju Pillars</h2>
      <p class="small muted">{e(dm["balancingLens"])}</p>
      <div style="margin:0.85rem 0;">
        <strong class="small">6 Exact {e(dm["stem"])} Day Pillars (Ilju / 일주):</strong>
        <div class="btn-row" style="margin-top:0.45rem;">{ilju_badges}</div>
      </div>
      <strong class="small">Reflection Questions</strong>
      <ul class="small muted" style="padding-left:1.15rem;margin:0.35rem 0 0;">{prompts_li}</ul>
    </article>
  </section>

  <section class="card">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;">
      {nav_prev}
      <a href="/day-masters/" class="btn btn-ghost btn-sm">Index of 10 Day Masters</a>
      {nav_next}
    </div>
  </section>"""

        page_title = f"{dm['stem']} {dm['pinyin']} ({dm['label']} · {dm['korean']}) Saju Day Master Guide | Soren Lab"
        page_desc = f"{dm['stem']} {dm['pinyin']} ({dm['label']}, {dm['metaphor']}) in Korean Saju & BaZi: {dm['summary']}"
        ld_obj = {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Article",
                    "headline": f"{dm['stem']} {dm['pinyin']} ({dm['label']}) Saju Day Master",
                    "description": page_desc,
                    "url": f"{SITE_ORIGIN}{route_path}",
                    "image": OG_IMAGE,
                    "author": person_author,
                    "publisher": org,
                    "mainEntityOfPage": f"{SITE_ORIGIN}{route_path}",
                    "isPartOf": website_ref,
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_ORIGIN}/"},
                        {"@type": "ListItem", "position": 2, "name": "Day Masters", "item": f"{SITE_ORIGIN}/day-masters/"},
                        {"@type": "ListItem", "position": 3, "name": f"{dm['stem']} {dm['pinyin']}", "item": f"{SITE_ORIGIN}{route_path}"},
                    ],
                },
            ],
        }
        out_dir = DIST / "day-masters" / slug
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / "index.html").write_text(
            build_reference_page_html(
                title=page_title,
                desc=page_desc,
                route_path=route_path,
                og_type="article",
                ld_obj=ld_obj,
                active_key="day_masters",
                header_tpl=header_tpl,
                footer_tpl=footer_tpl,
                main_html=detail_main,
            ),
            encoding="utf-8",
        )
        routes.append((route_path, "0.8", "monthly"))

    return routes


def generate_llms_txt() -> str:
    return "\n".join([
        "# Soren Saju & Oracle Lab",
        "",
        "> 100% free, zero-login open-source calculators and cultural encyclopedia for Korean Saju (Four Pillars), "
        "60-city Great-Circle Relocation comparison, 10 Saju Day Masters, and 64 I Ching Hexagrams by Soren "
        "(@Soren0577 on X).",
        "",
        f"Canonical Root: {SITE_ORIGIN}/",
        f"Source Repository (MIT): {REPO_URL}",
        "Parent Portfolio: https://sorencraft.com/",
        "Contact: soren@sorencraft.com",
        "",
        "## Deterministic Technical Mechanics",
        "- **True Solar Time Engine**: Calculates longitude correction relative to standard meridian plus Equation of Time; respects civil clock DST test toggles (-1h) and never defaults unknown birth hours to noon.",
        "- **Astronomical Solar Terms (JieQi / Ipchun)**: Uses exact astronomical solar-term boundaries via vendored `lunar.js` for year and month pillar transitions, with configurable Rat Hour rollover (Sect 1 vs Sect 2).",
        "- **60-City Great-Circle Relocation Map**: Equirectangular SVG world map splitting Pacific routes across the International Date Line, combining a 60% Saju Elemental Fit and 40% Nine Star Ki directional bearing weighting.",
        "- **Classic Oracle Lab**: Dual reflective modes supporting 3-coin Najia Liuyao (64 hexagrams, World/Response lines, changed hexagram) and Meihua Yishu / Omikuji number casting.",
        "",
        "## Public Interactive Tools & Reference Hubs",
        f"- [Korean Saju & Synastry Calculator]({SITE_ORIGIN}/)",
        f"- [City Comparison & Great-Circle Relocation Map]({SITE_ORIGIN}/relocation/)",
        f"- [Oracle Lab: 3-Coin I Ching & Omikuji Cylinder]({SITE_ORIGIN}/oracle/)",
        f"- [All 64 I Ching Hexagrams Reference]({SITE_ORIGIN}/hexagrams/)",
        f"- [All 10 Saju Day Masters & Ten Gods Reference]({SITE_ORIGIN}/day-masters/)",
        f"- [Sample 3-Page Case Study]({SITE_ORIGIN}/sample/)",
        f"- [Terms of Service]({SITE_ORIGIN}/terms/)",
        f"- [Privacy Policy]({SITE_ORIGIN}/privacy/)",
        f"- [Refund Policy]({SITE_ORIGIN}/refund/)",
        "",
        "## Open JSON Datasets (MIT License)",
        f"- [64 I Ching Hexagrams Dataset (JSON)]({SITE_ORIGIN}/datasets/hexagrams-64.json)",
        f"- [10 Saju Day Masters Dataset (JSON)]({SITE_ORIGIN}/datasets/day-masters-10.json)",
        f"- [10 Saju Ten Gods Dataset (JSON)]({SITE_ORIGIN}/datasets/ten-gods-10.json)",
        "",
        "## Methodology Guides",
        f"- [Methodology Guides Hub]({SITE_ORIGIN}/guides/)",
        f"- [True Solar Time in Korean Saju: Longitude, Equation of Time & DST]({SITE_ORIGIN}/guides/true-solar-time-saju/)",
        f"- [Korean Saju vs. Chinese BaZi: Terminology & Ipchun Boundaries]({SITE_ORIGIN}/guides/korean-saju-vs-chinese-bazi/)",
        f"- [Saju Relocation & City Comparison: Five Elements + Nine Star Ki]({SITE_ORIGIN}/guides/saju-relocation-city-comparison/)",
        f"- [Korean Saju Day Master (Ilju), Ten Gods & Unknown Birth Time]({SITE_ORIGIN}/guides/day-master-ilju-saju-calculator/)",
        "",
        "## Access & Scope",
        "- **100% Free & Local-First ($0)**: All calculators and reference guides execute locally in the browser with zero account wall and zero email capture.",
        "- **Cultural Self-Reflection Only**: Built for educational study and organizing personal trade-offs—not medical, legal, financial, or predictive claims.",
        "",
    ])


def build() -> None:
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True, exist_ok=True)

    # Copy asset folders & open JSON datasets
    for folder in ("vendor", "styles", "data", "engine", "assets"):
        src_dir = SRC / folder
        if src_dir.exists():
            shutil.copytree(src_dir, DIST / folder)
    if DATASETS_DIR.exists():
        shutil.copytree(DATASETS_DIR, DIST / "datasets")

    header_tpl = (SRC / "partials" / "header.html").read_text(encoding="utf-8")
    footer_tpl = (SRC / "partials" / "footer.html").read_text(encoding="utf-8")

    # Build template HTML pages
    for src_rel, dest_rel, active_key in PAGE_MAP:
        src_path = ROOT / src_rel
        dest_path = ROOT / dest_rel
        dest_path.parent.mkdir(parents=True, exist_ok=True)
        html = src_path.read_text(encoding="utf-8")

        head_inject = ""
        if 'rel="icon"' not in html:
            head_inject += f"  {FAVICON_TAG}\n"
        if active_key in PUBLIC_PAGE_ROUTES:
            route_path, og_type = PUBLIC_PAGE_ROUTES[active_key]
            title, desc = extract_head_meta(html)
            ld_obj = build_json_ld(active_key, f"{SITE_ORIGIN}{route_path}", title, desc)
            head_inject += render_seo_head(
                route_path,
                og_type,
                title,
                desc,
                ld_obj,
                include_msvalidate=(active_key == "home"),
            )
        if head_inject:
            html = html.replace("</head>", f"{head_inject}</head>", 1)

        html = html.replace("<!-- INCLUDE:HEADER -->", render_header(header_tpl, active_key))
        html = html.replace("<!-- INCLUDE:FOOTER -->", footer_tpl)
        dest_path.write_text(html, encoding="utf-8")

    # Build 65 Hexagram pages + 11 Day Master pages from datasets/
    hex_data = json.loads((DATASETS_DIR / "hexagrams-64.json").read_text(encoding="utf-8"))["hexagrams"]
    dm_data = json.loads((DATASETS_DIR / "day-masters-10.json").read_text(encoding="utf-8"))["dayMasters"]
    tg_data = json.loads((DATASETS_DIR / "ten-gods-10.json").read_text(encoding="utf-8"))["tenGods"]

    hex_routes = build_hexagram_pages(header_tpl, footer_tpl, hex_data)
    dm_routes = build_day_master_pages(header_tpl, footer_tpl, dm_data, tg_data)
    all_sitemap_routes = BASE_PUBLIC_ROUTES + hex_routes + dm_routes

    # Generate robots.txt
    robots_txt = "\n".join([
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin/",
        "Disallow: /my-reading/",
        "Disallow: /submit-brief/",
        "Disallow: /api/",
        "Disallow: /cdn-cgi/",
        "",
        f"Sitemap: {SITE_ORIGIN}/sitemap.xml",
        "",
    ])
    (DIST / "robots.txt").write_text(robots_txt, encoding="utf-8")

    # Generate sitemap.xml (public routes only)
    urls_xml = [
        f"  <url>\n    <loc>{SITE_ORIGIN}{route}</loc>\n    <changefreq>{freq}</changefreq>\n    <priority>{priority}</priority>\n  </url>"
        for route, priority, freq in all_sitemap_routes
    ]
    sitemap_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(urls_xml)
        + "\n</urlset>\n"
    )
    (DIST / "sitemap.xml").write_text(sitemap_xml, encoding="utf-8")

    # Generate llms.txt
    (DIST / "llms.txt").write_text(generate_llms_txt(), encoding="utf-8")

    total_pages = len(PAGE_MAP) + len(hex_routes) + 1 + len(dm_routes) + 1
    print(f"Built {total_pages} HTML pages ({len(all_sitemap_routes)} in sitemap.xml), 3 JSON datasets, and llms.txt into {DIST}")


if __name__ == "__main__":
    build()

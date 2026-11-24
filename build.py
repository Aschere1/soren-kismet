#!/usr/bin/env python3
"""Zero-Node static site builder for Soren Saju & Oracle Lab (saju.sorencraft.com)."""

import html as html_lib
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
DIST = ROOT / "dist"

SITE_ORIGIN = "https://saju.sorencraft.com"
OG_IMAGE = f"{SITE_ORIGIN}/assets/og-cover.png"

PUBLIC_ROUTES = [
    ("/", "1.0", "weekly"),
    ("/relocation/", "0.9", "weekly"),
    ("/oracle/", "0.9", "weekly"),
    ("/guides/", "0.85", "weekly"),
    ("/guides/true-solar-time-saju/", "0.85", "monthly"),
    ("/guides/korean-saju-vs-chinese-bazi/", "0.85", "monthly"),
    ("/guides/saju-relocation-city-comparison/", "0.85", "monthly"),
    ("/guides/day-master-ilju-saju-calculator/", "0.85", "monthly"),
    ("/sample/", "0.8", "monthly"),
    ("/submit-brief/", "0.8", "monthly"),
    ("/terms/", "0.4", "yearly"),
    ("/privacy/", "0.4", "yearly"),
    ("/refund/", "0.4", "yearly"),
]

PUBLIC_PAGE_ROUTES = {
    "home": ("/", "website"),
    "relocation": ("/relocation/", "website"),
    "oracle": ("/oracle/", "website"),
    "guides": ("/guides/", "website"),
    "guide_tst": ("/guides/true-solar-time-saju/", "article"),
    "guide_saju_bazi": ("/guides/korean-saju-vs-chinese-bazi/", "article"),
    "guide_reloc": ("/guides/saju-relocation-city-comparison/", "article"),
    "guide_ilju": ("/guides/day-master-ilju-saju-calculator/", "article"),
    "sample": ("/sample/", "article"),
    "submit": ("/submit-brief/", "website"),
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
    "guides": "{{NAV_GUIDES}}",
    "sample": "{{NAV_SAMPLE}}",
    "submit": "{{NAV_SUBMIT}}",
    "reading": "{{NAV_READING}}",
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
        "omits the Hour Pillar while computing your verified Year, Month, and Day Pillars. On $14.90 and $24.90 "
        "dossiers, Soren can also cross-check past life milestones to calibrate boundary cases.",
    ),
    (
        "Do I need an account or email address to use the calculators?",
        "No. The Korean Saju & Synastry calculator, 60-city Great-Circle Relocation Comparator, and 3-Coin I Ching & "
        "Omikuji Lab run 100% locally in your browser with zero email wall, zero login, and shareable chart URLs "
        "(?c=SAJU1-...).",
    ),
    (
        "How are paid decision dossiers prepared and delivered?",
        "Paid briefs and dossiers are AI-assisted drafts personally calibrated, reviewed, and edited by Soren against "
        "your stated real-world constraints (budget, commute, family, and timeline). Completed A4-printable dossiers are "
        "delivered inside a private /my-reading/ portal within 2 business days.",
    ),
    (
        "Are readings predictive or guaranteed, and what is the refund policy?",
        "All calculators and dossiers are cultural and reflective frameworks for organizing personal trade-offs—never "
        "guaranteed outcomes or medical, legal, or financial advice. Pre-drafting cancellations receive a 100% "
        "unconditional refund, and deliveries later than 2 business days qualify for a full refund or priority "
        "next-day completion.",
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
                "What should I prepare before ordering a $14.90 City Decision Dossier?",
                "Bring up to two realistic target cities or offers, up to 800 words covering monthly rent ceiling, "
                "salary difference, commute setup, family responsibilities, and 1–3 past milestone years so Soren can "
                "verify your chart boundary before writing.",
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
    nav_active = "guides" if active_key.startswith("guide") else active_key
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
        "sameAs": ["https://sorencraft.com/", "https://x.com/Soren0577"],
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
                    "@type": "Service",
                    "name": "Personalized Korean Saju & Relocation Decision Dossiers",
                    "provider": {"@type": "Organization", "name": "Soren Saju & Oracle Lab", "url": f"{SITE_ORIGIN}/"},
                    "serviceType": "Cultural Four Pillars & Decision Reflection Dossier",
                    "areaServed": "Worldwide",
                    "offers": [
                        {
                            "@type": "Offer",
                            "name": "Single Crossroads Brief",
                            "price": "7.90",
                            "priceCurrency": "USD",
                            "url": f"{SITE_ORIGIN}/submit-brief/?tier=single_brief",
                        },
                        {
                            "@type": "Offer",
                            "name": "2-Option / City Decision Dossier",
                            "price": "14.90",
                            "priceCurrency": "USD",
                            "url": f"{SITE_ORIGIN}/submit-brief/?tier=city_dossier",
                        },
                        {
                            "@type": "Offer",
                            "name": "Synastry & Annual Strategy Dossier",
                            "price": "24.90",
                            "priceCurrency": "USD",
                            "url": f"{SITE_ORIGIN}/submit-brief/?tier=synastry_strategy",
                        },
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
            "headline": "Sample 3-Page Saju Decision Dossier: Elena — Chicago vs. Austin",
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


def render_seo_head(active_key: str, html_text: str) -> str:
    if active_key not in PUBLIC_PAGE_ROUTES:
        return ""
    route_path, og_type = PUBLIC_PAGE_ROUTES[active_key]
    canonical_url = f"{SITE_ORIGIN}{route_path}"
    title, desc = extract_head_meta(html_text)

    esc_title = html_lib.escape(title, quote=True)
    esc_desc = html_lib.escape(desc, quote=True)
    esc_url = html_lib.escape(canonical_url, quote=True)
    esc_img = html_lib.escape(OG_IMAGE, quote=True)
    og_alt = html_lib.escape(
        "Soren Saju & Oracle Lab — True Solar Time Korean Saju Calculator & Decision Dossiers",
        quote=True,
    )

    ld_obj = build_json_ld(active_key, canonical_url, title, desc)
    ld_json = json.dumps(ld_obj, ensure_ascii=False).replace("<", r"\u003c")

    tags = [
        f'  <link rel="canonical" href="{esc_url}">',
    ]
    if active_key == "home":
        tags.append('  <meta name="msvalidate.01" content="692E9A20D3D6B609410F167904A59677">')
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


def generate_llms_txt() -> str:
    return "\n".join([
        "# Soren Saju & Oracle Lab",
        "",
        "> Zero-email browser calculators for Korean Saju (Four Pillars), 60-city Great-Circle Relocation comparison, "
        "and classic 64-hexagram I Ching self-reflection, paired with human-calibrated written decision dossiers by Soren "
        "(@Soren0577 on X).",
        "",
        f"Canonical Root: {SITE_ORIGIN}/",
        "Parent Portfolio: https://sorencraft.com/",
        "Contact: soren@sorencraft.com",
        "",
        "## Deterministic Technical Mechanics",
        "- **True Solar Time Engine**: Calculates longitude correction relative to standard meridian plus Equation of Time; respects civil clock DST test toggles (-1h) and never defaults unknown birth hours to noon.",
        "- **Astronomical Solar Terms (JieQi / Ipchun)**: Uses exact astronomical solar-term boundaries via vendored `lunar.js` for year and month pillar transitions, with configurable Rat Hour rollover (Sect 1 vs Sect 2).",
        "- **60-City Great-Circle Relocation Map**: Equirectangular SVG world map splitting Pacific routes across the International Date Line, combining a 60% Saju Elemental Fit and 40% Nine Star Ki directional bearing weighting.",
        "- **Classic Oracle Lab**: Dual reflective modes supporting 3-coin Najia Liuyao (64 hexagrams, World/Response lines, changed hexagram) and Meihua Yishu / Omikuji number casting.",
        "",
        "## Public Pages",
        f"- [Korean Saju & Synastry Calculator]({SITE_ORIGIN}/)",
        f"- [City Comparison & Great-Circle Relocation Map]({SITE_ORIGIN}/relocation/)",
        f"- [Oracle Lab: 3-Coin I Ching & Omikuji Cylinder]({SITE_ORIGIN}/oracle/)",
        f"- [Sample 3-Page Decision Dossier (Fictional Case Study)]({SITE_ORIGIN}/sample/)",
        f"- [Submit Decision Brief]({SITE_ORIGIN}/submit-brief/)",
        f"- [Terms of Service]({SITE_ORIGIN}/terms/)",
        f"- [Privacy Policy]({SITE_ORIGIN}/privacy/)",
        f"- [Refund & Clarification Policy]({SITE_ORIGIN}/refund/)",
        "",
        "## Methodology Guides",
        f"- [Methodology Guides Hub]({SITE_ORIGIN}/guides/)",
        f"- [True Solar Time in Korean Saju: Longitude, Equation of Time & DST]({SITE_ORIGIN}/guides/true-solar-time-saju/)",
        f"- [Korean Saju vs. Chinese BaZi: Terminology & Ipchun Boundaries]({SITE_ORIGIN}/guides/korean-saju-vs-chinese-bazi/)",
        f"- [Saju Relocation & City Comparison: Five Elements + Nine Star Ki]({SITE_ORIGIN}/guides/saju-relocation-city-comparison/)",
        f"- [Korean Saju Day Master (Ilju), Ten Gods & Unknown Birth Time]({SITE_ORIGIN}/guides/day-master-ilju-saju-calculator/)",
        "",
        "## Editorial Dossier Tiers & Scope",
        "- **Free Calculators ($0)**: 100% browser-executed with zero account wall and URL-encoded sharing (`?c=SAJU1-...`).",
        "- **Single Crossroads Brief ($7.90 USD)**: Focused manual review of one concrete choice (within 300 background words, 1 clarification round within 7 days).",
        "- **2-Option / City Decision Dossier ($14.90 USD)**: Two-option or two-city comparison with milestone calibration and A4-printable deliverable (within 800 words, 2 clarifications within 14 days).",
        "- **Synastry & Annual Strategy Dossier ($24.90 USD)**: Dual-chart relational timing and 24-month decision window synthesis (within 1,200 words, 3 clarifications within 21 days).",
        "- **Clarification Add-On Pack ($6.90 USD)**: +2 follow-up rounds (+14 days) on active delivered dossiers.",
        "- **Turnaround & Policy**: Delivered within 2 business days to a private token-protected portal link. Offered strictly for cultural self-reflection and organizing personal trade-offs—not medical, legal, or financial advice, and with no claims of deterministic outcomes.",
        "",
    ])


def build() -> None:
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True, exist_ok=True)

    # Copy asset folders
    for folder in ("vendor", "styles", "data", "engine", "assets"):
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

        head_inject = ""
        if 'rel="icon"' not in html:
            head_inject += f"  {FAVICON_TAG}\n"
        head_inject += render_seo_head(active_key, html)
        if head_inject:
            html = html.replace("</head>", f"{head_inject}</head>", 1)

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
        "Disallow: /cdn-cgi/",
        "",
        f"Sitemap: {SITE_ORIGIN}/sitemap.xml",
        "",
    ])
    (DIST / "robots.txt").write_text(robots_txt, encoding="utf-8")

    # Generate sitemap.xml (public routes only)
    urls_xml = []
    for route, priority, freq in PUBLIC_ROUTES:
        urls_xml.append(
            f"  <url>\n"
            f"    <loc>{SITE_ORIGIN}{route}</loc>\n"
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

    # Generate llms.txt
    (DIST / "llms.txt").write_text(generate_llms_txt(), encoding="utf-8")

    print(f"Built {len(PAGE_MAP)} pages, llms.txt, and static assets into {DIST}")


if __name__ == "__main__":
    build()

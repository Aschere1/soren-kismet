# Soren Saju & Oracle Lab (`saju.sorencraft.com`)

> Zero-framework, client-first astronomical Korean Saju (Four Pillars / 四柱), Nine Star Ki (九星気学), 60-city Great-Circle relocation comparator, and 64-hexagram I Ching / Najia Liuyao engine + 90-page static reference library. MIT Licensed.

- **Live Site**: https://saju.sorencraft.com/
- **Portfolio**: https://sorencraft.com/
- **License**: [MIT](LICENSE)

---

## Engineering Highlights

1. **Astronomical True Solar Time & Deterministic Calendar Math**:
   - Longitude offset correction relative to local civil time meridians (`(lng - tz*15) * 4` min) + **Equation of Time** + explicit historical `-1h DST` test toggle (`src/engine/trueSolarTime.js`).
   - Exact **JieQi / Ipchun** solar-term boundaries via locally vendored `lunar-javascript@1.7.8` with configurable Rat Hour rollover (`Sect 1` vs `Sect 2`).
   - Honest **Unknown Birth Hour** handling: omits the Hour Pillar instead of silently substituting `12:00 PM`.
2. **Zero-Node Static Site Generator & 90-Page Reference Encyclopedia**:
   - Pure Python SSG (`build.py`) with zero npm runtime dependencies in production, generating 90 static HTML pages (`dist/`), per-page JSON-LD (`WebApplication`, `SoftwareSourceCode`, `Article`, `BreadcrumbList`, `FAQPage`), `sitemap.xml`, and `llms.txt`.
   - Generates **76 encyclopedia pages** directly from open JSON datasets: 64 I Ching Hexagram pages (with inline 6-line SVG diagrams & Jing Fang 8-Palace World/Response lines) + 10 Saju Day Master guides + 2 searchable hubs.
3. **Zero-CDN, Zero-Login Privacy**:
   - 100% browser-side execution for all calculators; zero external fonts or JS CDNs; URL-encoded portable chart sharing (`?c=SAJU1-...`).
4. **Full-Stack Local Parity & Automated Verification**:
   - Deterministic JS math suite runnable under Node or macOS `jsc`, paired with a pure-Python SQLite mirror (`scripts/local_server.py`) of Cloudflare Pages Functions + D1 (`scripts/check-kismet.py`).

---

## Open Cultural Datasets (`datasets/`, MIT)

Structured, developer-friendly JSON datasets shipped both in Git and live over HTTPS:

| File | Records | Contents |
|---|---|---|
| `datasets/hexagrams-64.json` | 64 | King Wen #1–#64, Hanzi, Pinyin, English title, 6-bit Yin/Yang code, Upper/Lower trigrams, Jing Fang 8-Palace & World/Response (`世`/`应`) lines, reflection prompts |
| `datasets/day-masters-10.json` | 10 | `甲` Jia Wood through `癸` Gui Water Day Masters, Korean/Pinyin labels, metaphors, strengths, stress patterns, Five-Element balancing lenses, and 60 Ilju Day Pillars |
| `datasets/ten-gods-10.json` | 10 | Classical Ten Gods (`比肩`–`正印`) with Korean Romanization (`Sipshin`), elemental relation, and practical lens |

---

## Quickstart (Local Build, Test & Preview)

Zero `npm install` required—requires only Python 3 (and Node or macOS `jsc` for running JS engine tests):

```bash
# 1. Build 90 static pages, datasets, sitemap.xml, and llms.txt into dist/
python3 build.py

# 2. Run the full automated math, backend SQLite, SEO, and compliance suite
python3 scripts/check-kismet.py

# 3. Preview locally (static + SQLite /api/* simulator)
python3 scripts/local_server.py --port 8787
```

Open `http://127.0.0.1:8787/` in your browser.

---

## Repository Layout

```text
soren-kismet/
├── build.py                         # Zero-Node static generator -> dist/ (90 HTML pages + SEO/GEO + optional AdSense hook)
├── datasets/                        # Open MIT JSON datasets (hexagrams-64, day-masters-10, ten-gods-10)
├── LICENSE                          # MIT License
├── schema.sql                       # Cloudflare D1 / local SQLite schema
├── wrangler.toml.example            # Cloudflare Pages & D1 config template
├── scripts/
│   ├── check-kismet.py              # JS engine math + SQLite lifecycle + static SEO/compliance audit
│   └── local_server.py              # Local Python 3 HTTP + SQLite simulator
├── src/
│   ├── vendor/lunar.js              # Locally vendored lunar-javascript@1.7.8
│   ├── data/                        # Cities (60), Hexagrams (64), fictional sample & config
│   ├── engine/                      # Pure JS calculation engines (TrueSolarTime, Saju, NineStarKi, CityCompare, Oracle)
│   ├── partials/                    # Shared header & footer templates
│   ├── styles/                      # Self-contained Hanji editorial CSS
│   └── pages/                       # Calculators, methodology guides, and legal pages
└── functions/api/                   # Cloudflare Pages Functions API routes
```

---

## Optional AdSense / Passive Monetization Toggle

`build.py` includes an opt-in `ADSENSE_CLIENT_ID = ""` constant. While empty, zero third-party ad scripts or layout boxes are emitted. Once traffic scales, setting `ADSENSE_CLIENT_ID = "ca-pub-..."` and rebuilding injects the AdSense script and a responsive below-content slot across reference and guide pages automatically.

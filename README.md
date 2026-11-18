# Kismet Lab (`kismet.sorencraft.com`)

Editorial Korean-Japanese Eastern Chronobiology (`Korean Saju` · `Japanese Nine Star Ki` · `60-City Relocation Map` · `I Ching & Meihua Instant Oracle`) standalone product repository.

---

## 1. Architecture Overview

- **Target Origin**: `https://kismet.sorencraft.com` (sub-domain under `sorencraft.com`, isolated from personal portfolio `soren-studio` and quiz lab `soren-quiz`).
- **Stack**: Zero-dependency static frontend (`HTML/CSS/ES6+` + locally vendored `lunar-javascript@1.7.8`), built cleanly via `python3 build.py` into `dist/` — works on both macOS and Windows with zero `node_modules` bloat.
- **Core UX & Monetization**:
  - **100% Zero Email Wall**: Free Saju + Nine Star Ki charts, Top 2 Power Cities, Couple/Idol Compatibility scores, and Instant Oracle casts require **no email and no sign-up**, with shareable `?c=KISMET1-...` permalinks.
  - **Instant On-Screen Unlock + Browser A4 PDF Export**: Customers paying via **Gumroad** or **Creem.io** return to `/unlock-success/` (or enter a portable Pass Recovery Code `KMPASS-...`), unlocking all hidden cities, 12-month turning points, deep timing windows (`应期`), and clean print-to-PDF reports (`window.print()`) with **zero waiting**.
  - **Multi-Cast Pricing Ladder (No Subscriptions)**:
    - Free (`$0`): Core Saju + Nine Star Ki + Top 2 Cities + Unlimited Basic Oracle Casts
    - `Oracle 3-Cast Pass` (`$2.90`): 3 Deep Oracle follow-up readings (`<$1`/cast)
    - `Full Life & City Blueprint + 5 Oracle Casts` (`$7.90` Most Popular): Full 15-page blueprint, 20-city map, couple deep dive + 5 Oracle deep casts
    - `All-Access 30-Cast Pass & Unlimited Blueprints` (`$14.90`): 30 Oracle deep casts + unlimited PDF exports + 1 optional bespoke email review via `/studio-desk/`

---

## 2. Repository Structure

```text
soren-kismet/
├── build.py                         # Zero-Node static builder -> dist/
├── docs/
│   └── PRD-V1-KISMET-HYDROGEN.md    # Complete V1.0 specification for Hydrogen
├── scripts/
│   └── check-kismet.py              # Runs macOS jsc engine math tests + HTML/SEO checks
├── src/
│   ├── vendor/
│   │   └── lunar.js                 # Locally vendored lunar-javascript@1.7.8
│   ├── data/
│   │   ├── citiesBirth120.js        # Birth city coordinates + historical timezone offsets
│   │   ├── citiesRelocation60.js    # 60 Global & US destination cities w/ Five-Element tags
│   │   ├── hexagrams64.js           # 64 I Ching hexagrams + 8-Palace + Shi/Ying metadata
│   │   ├── idolsPresets.js          # Quick-select K-Pop idol & celebrity birth presets
│   │   └── checkoutConfig.js        # Gumroad / Creem checkout links & pass definitions
│   ├── engine/
│   │   ├── trueSolarTime.js         # Longitude & Equation of Time correction
│   │   ├── sajuEngine.js            # Korean Saju Four Pillars, Sipsin, Ohaeng, Yongsin
│   │   ├── nineStarKiEngine.js      # Lichun boundary, Honmeisei/Getsumeisei, 2026-2027 compass
│   │   ├── relocationEngine.js      # Dual-factor city scoring (60% Yongsin + 40% Bearing)
│   │   ├── compatibilityEngine.js   # Day Stem/Branch & Elemental synastry
│   │   ├── oracleEngine.js          # Meihua Yishu (Omikuji/Numbers) & Najia Liuyao (3-Coin)
│   │   ├── synthesisEngine.js       # Deterministic 15-page blueprint & timing composer
│   │   ├── readingCodeCodec.js      # Base64URL KISMET1-... encode/decode
│   │   └── passManager.js           # localStorage + deterministic KMPASS-... credits manager
│   ├── pages/                       # HTML templates + print stylesheet
│   └── ui/                          # Interactive tabs, SVG relocation map, coin/stick ritual
└── dist/                            # Built static output for Cloudflare Pages (gitignored)
```

---

## 3. Local Build & Verification Commands

```bash
# Build static site into ./dist
python3 build.py

# Preview locally
python3 -m http.server 8787 --directory dist

# Run full JS engine unit tests (via macOS jsc) + SEO/link integrity checks
python3 scripts/check-kismet.py
```

---

## 4. GitHub & Cloudflare Pages Deployment

### Push to Private GitHub Repo (`soren-kismet`)
```bash
git remote add origin https://github.com/<your-username>/soren-kismet.git
git push -u origin main
```

### Deploy to Cloudflare Pages (`kismet.sorencraft.com`)
- **Option A (Cloudflare Pages Direct ZIP / Git Integration — zero local Node required)**:
  1. Connect the GitHub repo in Cloudflare Dashboard → **Workers & Pages** → Create Pages project `soren-kismet` (or upload a ZIP of `dist/`).
  2. If using Git CI: Build command `python3 build.py`, Build output directory `dist`.
  3. Bind custom domain `kismet.sorencraft.com` (Cloudflare automatically provisions CNAME & SSL).
- **Option B (On a machine with Node/Wrangler installed)**:
  ```bash
  npx wrangler pages deploy dist --project-name soren-kismet --branch main
  ```

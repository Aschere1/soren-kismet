# Soren Saju & Oracle Lab — Repository Agent Instructions

## Production Stack & Integrations
- **Live Origin**: `https://saju.sorencraft.com/`
- **GitHub -> Cloudflare Pages**: `git@github.com:Aschere1/soren-kismet.git` (`main` branch auto-deploys to Cloudflare Pages project `soren-saju-oracle-lab` with build command `python3 build.py` and output `dist/`).
- **Database**: Cloudflare D1 `soren-saju-db` (`DB` binding, schema in `schema.sql`: `tickets`, `ticket_messages`, `funnel_daily`).
- **Checkout**: Ko-fi Commissions (`https://ko-fi.com/sorencraft/commissions`) via China PayPal (`single_brief` `$7.90`, `city_dossier` `$14.90`, `synastry_strategy` `$24.90`, `followup_pack` `$6.90`), configured in `src/data/checkoutConfig.js`. (Dodo Payments and Creem.io explicitly prohibit human-labor consulting/readings and are not used for this fulfillment model.)
- **Notifications**: Resend (`noreply@saju.sorencraft.com`, `reply_to: soren@sorencraft.com`), Cloudflare Email Routing (`soren@sorencraft.com`), PushPlus WeChat instant alerts.
- **Analytics & Indexing**:
  - Microsoft Clarity (`zfo8o35dty` in `src/data/checkoutConfig.js`) — public pages ONLY.
  - Google Search Console (`https://saju.sorencraft.com/`, `sitemap.xml`) and Bing Webmaster Tools (`msvalidate.01` verification meta tag in `build.py` for `/` — **NEVER remove**).

## Required Build & Verification Commands
Run before every commit and push:
```bash
python3 build.py && python3 scripts/check-kismet.py
```
The command **must** exit `0` and print `ALL AUTOMATED CHECKS GREEN!`.

For local full-stack manual testing (SQLite + all `/api/*` endpoints on port `8787`):
```bash
ADMIN_PASSWORD=demo python3 scripts/local_server.py
```

## Non-Negotiable Invariants
1. **Zero-Node Static Architecture**: Vanilla HTML/CSS/ES6+ and vendored `src/vendor/lunar.js` only. Never introduce external CDNs (`fonts.googleapis.com`, `unpkg.com`, `cdn.jsdelivr.net`, etc.) or npm build dependencies.
2. **Compliant Copy & Consumer Privacy**:
   - No `fortune telling` / `fortune-telling` (except the exact whitelisted legal disclaimer in `scripts/check-kismet.py`), `predict the future`, `eastern chronobiology`, `100% accurate guarantee`, `lucky money`, `avoid disaster`, or `here will drain your life`.
   - Never expose `(Ko-fi`, `(Dodo`, `(Creem`, or `Ko-fi Commissions` inside consumer checkout CTAs.
   - Never place `<input type="email">` on free calculator/tool pages (`/`, `/relocation/`, `/oracle/`, `/guides/*`).
   - Never use native `alert(...)`, `confirm(...)`, or `prompt(...)`; use custom UI helpers.
3. **Private Route Isolation (`/admin/` & `/my-reading/`)**:
   - Must keep `<meta name="robots" content="noindex, nofollow">`.
   - Must NEVER contain `clarity.ms`, `publicAnalytics.js`, `rel="canonical"`, or `application/ld+json`, and must remain excluded from `sitemap.xml` and `llms.txt`.
4. **Routing & Funnel Allowlist Parity**:
   - Any new public route (such as `/guides/<slug>/`) must be added to `PUBLIC_ROUTES`, `PUBLIC_PAGE_ROUTES`, `PAGE_MAP`, and `generate_llms_txt()` in `build.py`, asserted in `scripts/check-kismet.py`, and permitted cleanly in BOTH `functions/api/_lib/utils.js` (`ALLOWED_TRACK_PAGES` / `isAllowedTrackPage`) and `scripts/local_server.py` (`ALLOWED_TRACK_PAGES` / `is_allowed_track_page`).
5. **No Synthetic Pollution in Production D1**:
   - Do not fire manual/curl hits to live `https://saju.sorencraft.com/api/track` or `/api/submit` unless explicitly testing production and scrubbing test rows afterward. Enable `localStorage.soren_ignore_track = '1'` when testing locally/in browser after signing into `/admin/`.
6. **Secrets Hygiene**:
   - Never commit or hardcode secrets (`ADMIN_PASSWORD`, `RESEND_API_KEY`, `PUSHPLUS_TOKEN`, `OWNER_QQ_EMAIL`). Production secrets live in Cloudflare Pages Environment Variables; local testing overrides live strictly in gitignored `.dev.vars`.

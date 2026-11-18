# Soren Saju & Oracle Lab (`saju.sorencraft.com`)

Editorial Korean Saju (`사주팔자`), Japanese Nine Star Ki (`九星気学`), Decision-Comparison (`City A vs. City B`), and Instant I Ching / Omikuji Oracle platform with a **Customer Clarification Ticket Portal (`/my-reading/`)** and **Admin Fulfillment Console (`/admin/`)** with instant QQ Email / WeChat alerts.

---

## 1. Architecture Overview

- **Target Origin**: `https://saju.sorencraft.com` (renamed from `kismet` after audit discovered brand collision with `Kismet K` at `korean-saju.com`; completely isolated from `sorencraft.com` personal studio and `quiz.sorencraft.com`).
- **Frontend Stack**: Zero-Node static site (`HTML/CSS/ES6+` + locally vendored `lunar-javascript@1.7.8`), built via `python3 build.py` into `dist/`.
- **Backend & Quota/Ticket Layer (Zero LLM API Cost)**:
  - **Production (Cloudflare Pages)**: `/functions/api/*` backed by **Cloudflare D1** (free SQLite), **Resend API** (free 3,000 emails/mo to notify customers & QQ Mail), and **PushPlus / ServerChan** (instant WeChat push alerts to Vincent's phone).
  - **Local Mac Development (No Node/Wrangler needed)**: `python3 scripts/local_server.py` runs a full local HTTP server + SQLite simulator mirroring every `/api/*` endpoint on port `8787`.
- **Fulfillment Model (0 Marginal API Key Exposure)**:
  - Free users run 100% client-side `lunar-javascript` calculators with **Zero Email Wall**.
  - Paying customers submit a brief (`Reading Code` or direct birth details, email, Order ID, 1 question, <=2 options, <=800 words context, 1–2 past milestone years) via `/submit-brief/` (or post-checkout redirect from **Ko-fi Commissions** / **Dodo Payments** / **Creem.io**).
  - Vincent receives an instant WeChat/QQ alert, opens `/admin/`, verifies/calibrates the chart (persisted back to DB), injects his practitioner verdict, copies a **de-identified Master Prompt** (customer name/email/order ID stripped for privacy) into ChatGPT Plus / Gemini Pro, reviews & polishes the 2–3 page bespoke dossier, and clicks **`Publish & Notify Customer`** -> automatically stores the report in D1, emails the buyer a link to `/my-reading/?ticket=TK-...`, and tracks their **14/30-day clarification rounds & $6.90 add-ons**.

---

## 2. Repository Structure

```text
soren-kismet/
├── build.py                         # Zero-Node static builder -> dist/
├── schema.sql                       # Cloudflare D1 / local SQLite tables (tickets, ticket_messages)
├── wrangler.toml.example            # D1 binding & Pages env var template (RESEND_API_KEY, PUSHPLUS_TOKEN, ADMIN_PASSWORD)
├── docs/
│   └── PRD-V2-SOREN-SAJU-HYDROGEN.md # Complete V2.0 specification (Consumer UX, World Map SVG, 3D Oracle, CRM, Legal)
├── functions/
│   └── api/                         # Cloudflare Pages Functions (submit, view, lookup, followup, request-addon, admin)
├── scripts/
│   ├── local_server.py              # Local Python 3 HTTP + SQLite simulator for full E2E testing
│   └── check-kismet.py              # Runs Node/macOS jsc engine math tests + SQLite lifecycle + dist/SEO/legal checks
├── src/
│   ├── vendor/lunar.js              # Locally vendored lunar-javascript@1.7.8
│   ├── data/                        # 60 relocation/birth cities, 64 hexagrams, checkoutConfig, fictional sample
│   ├── engine/                      # Deterministic JS engines (TrueSolarTime, Saju, NineStarKi, CityCompare, Oracle, ReadingCode, PromptRedactor, UIHelpers)
│   └── pages/                       # /, /relocation/, /oracle/, /sample/, /submit-brief/, /my-reading/, /admin/, /terms/, /privacy/, /refund/
└── dist/                            # Built static site (gitignored)
```

---

## 3. Local Preview, Full-Stack Test & Deployment

```bash
# 1. Build static files into ./dist
python3 build.py

# 2. Run local full-stack simulator (serves dist/ + /api/* + local SQLite DB + /admin/ + /my-reading/)
ADMIN_PASSWORD=demo python3 scripts/local_server.py

# 3. Run automated JS engine math tests (via macOS jsc) + SQLite ticket/quota tests + SEO checks
python3 scripts/check-kismet.py
```

### Cloudflare Pages + D1 Deployment
1. Push repository to GitHub (`soren-kismet`).
2. Connect repo in Cloudflare Dashboard -> **Workers & Pages** (`Build command: python3 build.py`, `Output directory: dist`).
3. Create Cloudflare D1 database `soren-saju-db`, apply `schema.sql`, bind `DB` + secrets (`ADMIN_PASSWORD`, `RESEND_API_KEY`, `PUSHPLUS_TOKEN`, `OWNER_QQ_EMAIL`) in Pages Settings.
4. Bind custom domain **`saju.sorencraft.com`**.

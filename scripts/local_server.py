#!/usr/bin/env python3
"""
Local full-stack HTTP + SQLite simulator for Soren Saju & Oracle Lab (V2.0).
Mirrors all 7 Cloudflare Pages Functions under /api/* and serves ./dist/.
"""

import hmac
import json
import mimetypes
import os
import re
import secrets
import sqlite3
import sys
import threading
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
SCHEMA_PATH = ROOT / "schema.sql"
DEFAULT_DB_PATH = ROOT / "data" / "local_kismet.db"

TIER_CONFIG = {
    "single_brief": {
        "id": "single_brief",
        "label": "Single Question Quick Brief",
        "max_words": 300,
        "rounds": 1,
        "days": 7,
        "max_followup_words": 150,
    },
    "city_dossier": {
        "id": "city_dossier",
        "label": "Saju Decision & City Comparison Dossier",
        "max_words": 800,
        "rounds": 2,
        "days": 14,
        "max_followup_words": 250,
    },
    "synastry_strategy": {
        "id": "synastry_strategy",
        "label": "Synastry / Annual Strategy Dossier",
        "max_words": 800,
        "rounds": 2,
        "days": 21,
        "max_followup_words": 250,
    },
}

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")

ALLOWED_TRACK_EVENTS = {
    "visit_session",
    "engaged_10s",
    "tool_computed",
    "pillar_inspected",
    "chart_link_copied",
    "sample_viewed",
    "sample_completed",
    "pricing_viewed",
    "cta_to_brief_clicked",
    "checkout_clicked",
    "brief_started",
}

ALLOWED_TRACK_PAGES = {
    "/",
    "/relocation/",
    "/oracle/",
    "/guides/",
    "/sample/",
    "/submit-brief/",
    "/terms/",
    "/privacy/",
    "/refund/",
}


def is_allowed_track_page(page: str) -> bool:
    return page in ALLOWED_TRACK_PAGES or bool(re.fullmatch(r"/guides/[a-z0-9-]+/", page))


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def add_days_iso(base_iso: str, days: int) -> str:
    now = datetime.now(timezone.utc)
    base = now
    if base_iso:
        try:
            parsed = datetime.fromisoformat(base_iso.replace("Z", "+00:00"))
            if parsed > now:
                base = parsed
        except ValueError:
            pass
    return (base + timedelta(days=days)).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def word_count(text: str) -> int:
    return len([w for w in str(text or "").strip().split() if w])


def init_db(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
    conn.commit()
    return conn


def sanitize_ticket_for_client(row: sqlite3.Row) -> dict:
    d = dict(row)
    d.pop("practitioner_notes", None)
    d.pop("access_token", None)
    d.pop("internal_notes", None)
    return d


def synchronized(method):
    def wrapper(self, *args, **kwargs):
        with self._lock:
            return method(self, *args, **kwargs)
    return wrapper


class SorenLocalBackend:
    """Pure Python/SQLite implementation of the 9 Soren Saju API endpoints."""

    def __init__(self, db_path: Path, admin_password: str):
        self._lock = threading.RLock()
        self.db_path = Path(db_path)
        self.admin_password = str(admin_password or "").strip()
        self.conn = init_db(self.db_path)
        self.notifications_log = []

    def close(self):
        with self._lock:
            self.conn.close()

    def _log_notify(self, channel: str, title: str, detail: str):
        self.notifications_log.append({"channel": channel, "title": title, "detail": detail})

    def _verify_admin(self, auth_header: str) -> bool:
        if not self.admin_password:
            return False
        if not auth_header or not auth_header.startswith("Bearer "):
            return False
        supplied = auth_header[7:].strip()
        return hmac.compare_digest(supplied, self.admin_password)

    @synchronized
    def handle_submit(self, body: dict):
        tier = str(body.get("tier") or "").strip()
        cfg = TIER_CONFIG.get(tier)
        if not cfg:
            return 400, {"ok": False, "error": "Unsupported service tier."}

        email = str(body.get("customer_email") or "").strip().lower()
        if not EMAIL_RE.match(email):
            return 400, {"ok": False, "error": "Please enter a valid email address."}

        question = str(body.get("question") or "").strip()
        if not question or len(question) > 600:
            return 400, {"ok": False, "error": "Question is required and must be 600 characters or fewer."}

        background = str(body.get("background_context") or "").strip()
        if not background:
            return 400, {"ok": False, "error": "Background context is required."}
        bg_words = word_count(background)
        if bg_words > cfg["max_words"]:
            return 400, {
                "ok": False,
                "error": f"Background context ({bg_words} words) exceeds the {cfg['max_words']}-word limit for {cfg['label']}.",
            }

        order_ref = str(body.get("order_ref") or "").strip()
        if order_ref:
            dup = self.conn.execute("SELECT ticket_id FROM tickets WHERE order_ref = ? LIMIT 1", (order_ref,)).fetchone()
            if dup:
                return 409, {"ok": False, "error": "This Order ID has already been linked to an existing reading ticket."}

        raw_birth_json = str(body.get("raw_birth_json") or "{}").strip()
        try:
            json.loads(raw_birth_json)
        except Exception:
            raw_birth_json = "{}"

        reading_code = str(body.get("reading_code") or "").strip() or f"SAJU1-DIRECT-{int(datetime.now().timestamp())}"
        now_iso = utc_now_iso()
        date_part = datetime.now(timezone.utc).strftime("%Y%m%d")
        ticket_id = f"TK-{date_part}-{secrets.token_hex(2).upper()}"
        access_token = secrets.token_hex(16)
        portal_url = f"/my-reading/?ticket={ticket_id}&token={access_token}"

        self.conn.execute(
            """INSERT INTO tickets (
                ticket_id, access_token, tier, payment_provider, order_ref, payment_verified,
                customer_email, reading_code, raw_birth_json, question, option_a, option_b,
                background_context, past_milestones, practitioner_notes, status,
                rounds_total, rounds_used, expires_at, delivered_report_md, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, '', 'pending_verification', ?, 0, NULL, '', ?, ?)""",
            (
                ticket_id,
                access_token,
                tier,
                str(body.get("payment_provider") or "kofi").strip(),
                order_ref,
                email,
                reading_code,
                raw_birth_json,
                question,
                str(body.get("option_a") or "").strip()[:200],
                str(body.get("option_b") or "").strip()[:200],
                background,
                str(body.get("past_milestones") or "").strip()[:1200],
                cfg["rounds"],
                now_iso,
                now_iso,
            ),
        )
        self.conn.execute(
            "INSERT INTO ticket_messages (ticket_id, sender_role, body, created_at) VALUES (?, 'customer_brief', ?, ?)",
            (ticket_id, f"{question}\n\n{background}", now_iso),
        )
        self._record_funnel_hit("brief_submitted", "/submit-brief/", tier)
        self.conn.commit()
        self._log_notify("wechat", f"New Order {ticket_id}", question[:80])
        self._log_notify("email", f"Receipt to {email}", portal_url)

        return 201, {
            "ok": True,
            "ticket_id": ticket_id,
            "access_token": access_token,
            "portal_url": portal_url,
            "rounds_total": cfg["rounds"],
        }

    @synchronized
    def handle_view(self, ticket_id: str, token: str):
        if not ticket_id or not token:
            return 400, {"ok": False, "error": "Missing ticket or access token."}
        row = self.conn.execute(
            "SELECT * FROM tickets WHERE ticket_id = ? AND access_token = ? LIMIT 1",
            (ticket_id, token),
        ).fetchone()
        if not row:
            return 404, {"ok": False, "error": "Reading ticket not found or invalid access token."}

        msgs = [
            dict(r)
            for r in self.conn.execute(
                "SELECT id, ticket_id, sender_role, body, created_at FROM ticket_messages WHERE ticket_id = ? ORDER BY created_at ASC, id ASC",
                (ticket_id,),
            ).fetchall()
        ]
        cfg = TIER_CONFIG.get(row["tier"], TIER_CONFIG["city_dossier"])
        now_iso = utc_now_iso()
        is_expired = bool(row["expires_at"] and row["expires_at"] <= now_iso)
        rounds_remaining = max(0, int(row["rounds_total"]) - int(row["rounds_used"]))
        can_followup = row["status"] in ("delivered", "followup_pending") and not is_expired and rounds_remaining > 0

        return 200, {
            "ok": True,
            "ticket": sanitize_ticket_for_client(row),
            "messages": msgs,
            "max_followup_words": cfg["max_followup_words"],
            "rounds_remaining": rounds_remaining,
            "is_expired": is_expired,
            "can_followup": can_followup,
        }

    @synchronized
    def handle_lookup(self, body: dict):
        email = str(body.get("email") or "").strip().lower()
        order_ref = str(body.get("order_ref") or "").strip()
        if not EMAIL_RE.match(email):
            return 400, {"ok": False, "error": "Please provide a valid email address."}

        if order_ref:
            rows = self.conn.execute(
                "SELECT ticket_id, access_token, tier, status, created_at FROM tickets WHERE LOWER(customer_email) = LOWER(?) AND TRIM(order_ref) = TRIM(?) ORDER BY created_at DESC",
                (email, order_ref),
            ).fetchall()
            if not rows:
                return 404, {"ok": False, "error": "No matching order found for that email and Order ID."}
            items = [
                {
                    "ticket_id": r["ticket_id"],
                    "tier": r["tier"],
                    "status": r["status"],
                    "created_at": r["created_at"],
                    "portal_url": f"/my-reading/?ticket={r['ticket_id']}&token={r['access_token']}",
                }
                for r in rows
            ]
            return 200, {"ok": True, "matched": True, "portal_url": items[0]["portal_url"], "tickets": items}

        # Email-only lookup: uniform 200 response with zero enumeration or token leakage
        rows = self.conn.execute(
            "SELECT ticket_id, access_token FROM tickets WHERE LOWER(customer_email) = LOWER(?)",
            (email,),
        ).fetchall()
        if rows:
            self._log_notify("email", f"Recovery links sent to {email}", f"{len(rows)} tickets")
        return 200, {
            "ok": True,
            "matched": False,
            "message": "If any dossiers are associated with that email address, secure portal links have been sent to your inbox.",
        }

    @synchronized
    def handle_followup(self, body: dict):
        ticket_id = str(body.get("ticket_id") or "").strip()
        token = str(body.get("access_token") or "").strip()
        text = str(body.get("body") or "").strip()
        if not ticket_id or not token:
            return 400, {"ok": False, "error": "Missing ticket_id or access_token."}
        if not text:
            return 400, {"ok": False, "error": "Clarification message cannot be empty."}

        row = self.conn.execute(
            "SELECT * FROM tickets WHERE ticket_id = ? AND access_token = ? LIMIT 1",
            (ticket_id, token),
        ).fetchone()
        if not row:
            return 404, {"ok": False, "error": "Ticket not found or invalid access token."}

        cfg = TIER_CONFIG.get(row["tier"], TIER_CONFIG["city_dossier"])
        words = word_count(text)
        if words > cfg["max_followup_words"]:
            return 400, {
                "ok": False,
                "error": f"Clarification message ({words} words) exceeds the {cfg['max_followup_words']}-word limit for your tier.",
            }

        now_iso = utc_now_iso()
        cur = self.conn.execute(
            """UPDATE tickets
               SET rounds_used = rounds_used + 1, status = 'followup_pending', updated_at = ?
               WHERE ticket_id = ?
                 AND access_token = ?
                 AND status IN ('delivered', 'followup_pending')
                 AND rounds_used < rounds_total
                 AND (expires_at IS NULL OR expires_at > ?)""",
            (now_iso, ticket_id, token, now_iso),
        )
        if cur.rowcount == 0:
            self.conn.commit()
            return 409, {"ok": False, "error": "No clarification rounds remaining, ticket closed/refunded, or window expired."}

        self.conn.execute(
            "INSERT INTO ticket_messages (ticket_id, sender_role, body, created_at) VALUES (?, 'customer_followup', ?, ?)",
            (ticket_id, text, now_iso),
        )
        self.conn.commit()
        updated = self.conn.execute("SELECT rounds_used, rounds_total FROM tickets WHERE ticket_id = ?", (ticket_id,)).fetchone()
        self._log_notify("wechat", f"Follow-up on {ticket_id}", text[:100])
        return 200, {
            "ok": True,
            "rounds_used": updated["rounds_used"],
            "rounds_total": updated["rounds_total"],
            "rounds_remaining": max(0, updated["rounds_total"] - updated["rounds_used"]),
        }

    @synchronized
    def handle_request_addon(self, body: dict):
        ticket_id = str(body.get("ticket_id") or "").strip()
        token = str(body.get("access_token") or "").strip()
        addon_ref = str(body.get("addon_order_ref") or "").strip()
        provider = str(body.get("payment_provider") or "checkout").strip()
        if not ticket_id or not token:
            return 400, {"ok": False, "error": "Missing ticket_id or access_token."}
        if not addon_ref:
            return 400, {"ok": False, "error": "Add-on Order ID is required."}

        row = self.conn.execute(
            "SELECT * FROM tickets WHERE ticket_id = ? AND access_token = ? LIMIT 1",
            (ticket_id, token),
        ).fetchone()
        if not row:
            return 404, {"ok": False, "error": "Reading ticket not found or invalid access token."}
        if row["status"] in ("closed", "refunded"):
            return 409, {"ok": False, "error": "This ticket is closed or refunded and cannot accept add-on requests."}

        existing = self.conn.execute(
            "SELECT body FROM ticket_messages WHERE ticket_id = ? AND sender_role = 'customer_addon'",
            (ticket_id,),
        ).fetchall()
        if any(addon_ref.lower() in str(m["body"]).lower() for m in existing):
            return 409, {"ok": False, "error": "This Add-On Order ID has already been submitted for verification."}

        now_iso = utc_now_iso()
        msg_body = f"[ADD-ON REQUEST $6.90] Order ID: {addon_ref} (Channel: {provider})"
        self.conn.execute(
            "INSERT INTO ticket_messages (ticket_id, sender_role, body, created_at) VALUES (?, 'customer_addon', ?, ?)",
            (ticket_id, msg_body, now_iso),
        )
        self.conn.execute("UPDATE tickets SET updated_at = ? WHERE ticket_id = ?", (now_iso, ticket_id))
        self.conn.commit()
        self._log_notify("wechat", f"Add-On $6.90 Pending - {ticket_id}", addon_ref)
        return 200, {"ok": True, "message": "Add-on Order ID logged for verification. Soren has been notified."}

    @synchronized
    def handle_admin_tickets(self, auth_header: str):
        if not self._verify_admin(auth_header):
            return 401, {"ok": False, "error": "Unauthorized."}

        rows = [dict(r) for r in self.conn.execute("SELECT * FROM tickets ORDER BY created_at DESC").fetchall()]
        msgs = [
            dict(m)
            for m in self.conn.execute(
                "SELECT id, ticket_id, sender_role, body, created_at FROM ticket_messages ORDER BY created_at ASC, id ASC"
            ).fetchall()
        ]
        email_counts = {}
        for r in rows:
            em = r["customer_email"].strip().lower()
            email_counts[em] = email_counts.get(em, 0) + 1
        msgs_map = {}
        for m in msgs:
            msgs_map.setdefault(m["ticket_id"], []).append(m)

        for r in rows:
            em = r["customer_email"].strip().lower()
            r["email_order_count"] = email_counts.get(em, 1)
            r["messages"] = msgs_map.get(r["ticket_id"], [])

        return 200, {"ok": True, "tickets": rows}

    @synchronized
    def handle_admin_action(self, auth_header: str, body: dict):
        if not self._verify_admin(auth_header):
            return 401, {"ok": False, "error": "Unauthorized."}

        action = str(body.get("action") or "").strip()
        ticket_id = str(body.get("ticket_id") or "").strip()
        if not ticket_id:
            return 400, {"ok": False, "error": "ticket_id is required."}

        row = self.conn.execute("SELECT * FROM tickets WHERE ticket_id = ? LIMIT 1", (ticket_id,)).fetchone()
        if not row:
            return 404, {"ok": False, "error": "Ticket not found."}

        now_iso = utc_now_iso()

        if action == "verify_payment":
            new_status = "awaiting_analysis" if row["status"] == "pending_verification" else row["status"]
            rounds_total = int(body.get("rounds_total")) if body.get("rounds_total") is not None else row["rounds_total"]
            extend_days = int(body.get("extend_days") or 0)
            new_expires = add_days_iso(row["expires_at"], extend_days) if extend_days > 0 else row["expires_at"]
            notes = str(body["practitioner_notes"]) if "practitioner_notes" in body else row["practitioner_notes"]
            raw_birth = str(body["raw_birth_json"]) if "raw_birth_json" in body else row["raw_birth_json"]
            self.conn.execute(
                """UPDATE tickets SET payment_verified = 1, status = ?, rounds_total = ?, expires_at = ?,
                   practitioner_notes = ?, raw_birth_json = ?, updated_at = ? WHERE ticket_id = ?""",
                (new_status, rounds_total, new_expires, notes, raw_birth, now_iso, ticket_id),
            )
            self.conn.commit()
            return 200, {"ok": True, "status": new_status, "rounds_total": rounds_total, "expires_at": new_expires}

        if action == "approve_addon":
            if row["status"] == "refunded":
                return 409, {"ok": False, "error": "Cannot approve add-on on a refunded ticket."}
            new_rounds = int(row["rounds_total"]) + 2
            new_expires = add_days_iso(row["expires_at"], 14)
            new_status = "delivered" if row["status"] in ("closed", "followup_pending") else row["status"]
            self.conn.execute(
                """UPDATE tickets SET payment_verified = 1, rounds_total = ?, expires_at = ?, status = ?, updated_at = ?
                   WHERE ticket_id = ?""",
                (new_rounds, new_expires, new_status, now_iso, ticket_id),
            )
            self.conn.execute(
                "INSERT INTO ticket_messages (ticket_id, sender_role, body, created_at) VALUES (?, 'admin_reply', ?, ?)",
                (ticket_id, "Add-On Verified: +2 clarification rounds and +14 days added to your reading portal.", now_iso),
            )
            self.conn.commit()
            return 200, {"ok": True, "rounds_total": new_rounds, "expires_at": new_expires, "status": new_status}

        if action in ("save_notes", "save_calibration"):
            notes = str(body["practitioner_notes"]) if "practitioner_notes" in body else row["practitioner_notes"]
            raw_birth = str(body["raw_birth_json"]) if "raw_birth_json" in body else row["raw_birth_json"]
            reading_code = str(body["reading_code"]) if "reading_code" in body else row["reading_code"]
            self.conn.execute(
                "UPDATE tickets SET practitioner_notes = ?, raw_birth_json = ?, reading_code = ?, updated_at = ? WHERE ticket_id = ?",
                (notes, raw_birth, reading_code, now_iso, ticket_id),
            )
            self.conn.commit()
            return 200, {"ok": True, "saved": True}

        if action == "publish_report":
            report_md = str(body.get("report_md") or "").strip()
            if not report_md:
                return 400, {"ok": False, "error": "report_md cannot be empty."}
            notes = str(body["practitioner_notes"]) if "practitioner_notes" in body else row["practitioner_notes"]
            raw_birth = str(body["raw_birth_json"]) if "raw_birth_json" in body else row["raw_birth_json"]
            reading_code = str(body["reading_code"]) if "reading_code" in body else row["reading_code"]
            cfg = TIER_CONFIG.get(row["tier"], TIER_CONFIG["city_dossier"])
            is_initial = not (row["delivered_report_md"] and row["delivered_report_md"].strip()) or body.get("mode") == "initial"
            next_expires = row["expires_at"] if row["expires_at"] else add_days_iso(None, cfg["days"])
            next_report = report_md if is_initial else row["delivered_report_md"]
            msg_role = "admin_report" if is_initial else "admin_reply"

            self.conn.execute(
                """UPDATE tickets SET payment_verified = 1, status = 'delivered', delivered_report_md = ?,
                   expires_at = ?, practitioner_notes = ?, raw_birth_json = ?, reading_code = ?, updated_at = ?
                   WHERE ticket_id = ?""",
                (next_report, next_expires, notes, raw_birth, reading_code, now_iso, ticket_id),
            )
            self.conn.execute(
                "INSERT INTO ticket_messages (ticket_id, sender_role, body, created_at) VALUES (?, ?, ?, ?)",
                (ticket_id, msg_role, report_md, now_iso),
            )
            self.conn.commit()
            self._log_notify("email", f"Published report to {row['customer_email']}", ticket_id)
            return 200, {"ok": True, "status": "delivered", "expires_at": next_expires, "is_initial": is_initial}

        if action == "close_or_refund":
            target_status = str(body.get("target_status") or "").strip()
            if target_status not in ("closed", "refunded"):
                return 400, {"ok": False, "error": "target_status must be closed or refunded."}
            self.conn.execute(
                "UPDATE tickets SET status = ?, updated_at = ? WHERE ticket_id = ?",
                (target_status, now_iso, ticket_id),
            )
            self.conn.commit()
            return 200, {"ok": True, "status": target_status}

        return 400, {"ok": False, "error": "Unknown admin action."}

    def _record_funnel_hit(self, event: str, page: str, meta: str = ""):
        day = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        now_iso = utc_now_iso()
        safe_meta = re.sub(r"[^a-zA-Z0-9_.:/-]", "", str(meta or ""))[:40]
        self.conn.execute(
            """INSERT INTO funnel_daily (day, event, page, meta, hits, updated_at)
               VALUES (?, ?, ?, ?, 1, ?)
               ON CONFLICT(day, event, page, meta) DO UPDATE SET
                 hits = hits + 1,
                 updated_at = excluded.updated_at""",
            (day, event, page, safe_meta, now_iso),
        )

    @synchronized
    def handle_track(self, body: dict):
        event = str(body.get("event") or "").strip()
        page = str(body.get("page") or "").strip()
        meta_raw = "" if body.get("meta") is None else str(body.get("meta")).strip()
        if event not in ALLOWED_TRACK_EVENTS:
            return 400, {"ok": False, "error": "Unsupported funnel event."}
        if not is_allowed_track_page(page):
            return 400, {"ok": False, "error": "Tracking is restricted to allowed public pages."}
        if "@" in meta_raw:
            return 400, {"ok": False, "error": "PII or email strings are prohibited in funnel metadata."}

        self._record_funnel_hit(event, page, meta_raw)
        self.conn.commit()
        return 200, {"ok": True}

    @synchronized
    def handle_admin_funnel(self, auth_header: str, body: dict):
        if not self._verify_admin(auth_header):
            return 401, {"ok": False, "error": "Unauthorized."}

        days = max(1, min(90, int(body.get("days") or 7)))
        now = datetime.now(timezone.utc)
        start_dt = now - timedelta(days=days - 1)
        start_day = start_dt.strftime("%Y-%m-%d")
        end_day = now.strftime("%Y-%m-%d")

        rows = [
            dict(r)
            for r in self.conn.execute(
                "SELECT day, event, page, meta, hits FROM funnel_daily WHERE day >= ? ORDER BY day DESC",
                (start_day,),
            ).fetchall()
        ]

        by_event = {}
        by_meta = {}
        by_page = {}
        for r in rows:
            hits = int(r["hits"] or 0)
            ev = r["event"]
            pg = r["page"]
            mt = r["meta"]
            by_event[ev] = by_event.get(ev, 0) + hits
            by_page[pg] = by_page.get(pg, 0) + hits
            if mt:
                by_meta.setdefault(ev, {})
                by_meta[ev][mt] = by_meta[ev].get(mt, 0) + hits

        return 200, {
            "ok": True,
            "days": days,
            "start_day": start_day,
            "end_day": end_day,
            "by_event": by_event,
            "by_meta": by_meta,
            "by_page": by_page,
            "rows": rows,
        }


def make_handler(backend: SorenLocalBackend):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, format, *args):
            sys.stdout.write(f"[local_server] {self.address_string()} - {format % args}\n")

        def _send_json(self, status: int, data: dict):
            payload = json.dumps(data).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)

        def _read_json(self) -> dict:
            length = int(self.headers.get("Content-Length") or "0")
            raw = self.rfile.read(length) if length > 0 else b"{}"
            return json.loads(raw.decode("utf-8"))

        def do_GET(self):
            parsed = urlparse(self.path)
            if parsed.path == "/api/tickets/view":
                qs = parse_qs(parsed.query)
                ticket_id = (qs.get("ticket") or [""])[0]
                token = (qs.get("token") or [""])[0]
                status, data = backend.handle_view(ticket_id, token)
                self._send_json(status, data)
                return

            rel_path = unquote(parsed.path.lstrip("/"))
            target = (DIST_DIR / rel_path).resolve()
            if DIST_DIR.resolve() not in target.parents and target != DIST_DIR.resolve():
                self.send_error(403)
                return
            if target.is_dir():
                target = target / "index.html"
            if not target.exists():
                self.send_error(404)
                return

            ctype, _ = mimetypes.guess_type(str(target))
            if not ctype:
                ctype = "application/octet-stream"
            data = target.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", f"{ctype}; charset=utf-8" if ctype.startswith("text/") or "javascript" in ctype or "xml" in ctype else ctype)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_POST(self):
            parsed = urlparse(self.path)
            try:
                body = self._read_json()
            except Exception:
                self._send_json(400, {"ok": False, "error": "Invalid JSON payload."})
                return

            if parsed.path == "/api/tickets/submit":
                s, d = backend.handle_submit(body)
                self._send_json(s, d)
            elif parsed.path == "/api/tickets/lookup-by-email":
                s, d = backend.handle_lookup(body)
                self._send_json(s, d)
            elif parsed.path == "/api/tickets/followup":
                s, d = backend.handle_followup(body)
                self._send_json(s, d)
            elif parsed.path == "/api/tickets/request-addon":
                s, d = backend.handle_request_addon(body)
                self._send_json(s, d)
            elif parsed.path == "/api/admin/tickets":
                s, d = backend.handle_admin_tickets(self.headers.get("Authorization", ""))
                self._send_json(s, d)
            elif parsed.path == "/api/admin/action":
                s, d = backend.handle_admin_action(self.headers.get("Authorization", ""), body)
                self._send_json(s, d)
            elif parsed.path == "/api/track":
                s, d = backend.handle_track(body)
                self._send_json(s, d)
            elif parsed.path == "/api/admin/funnel":
                s, d = backend.handle_admin_funnel(self.headers.get("Authorization", ""), body)
                self._send_json(s, d)
            else:
                self._send_json(404, {"ok": False, "error": "Endpoint not found."})

    return Handler


def load_dev_vars(root_dir: Path) -> dict:
    vars_path = root_dir / ".dev.vars"
    out = {}
    if not vars_path.exists():
        return out
    for raw_line in vars_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        out[k.strip()] = v.strip().strip('"').strip("'")
    return out


def main():
    port = int(os.environ.get("PORT", "8787"))
    dev_vars = load_dev_vars(ROOT)
    admin_pw = os.environ.get("ADMIN_PASSWORD", "").strip() or dev_vars.get("ADMIN_PASSWORD", "").strip()
    if not admin_pw:
        admin_pw = "local-dev-pass"
        print("[local_server] WARNING: ADMIN_PASSWORD not set; using local-only dev password 'local-dev-pass'. Never use defaults in Cloudflare production.")
    backend = SorenLocalBackend(DEFAULT_DB_PATH, admin_pw)
    server = ThreadingHTTPServer(("127.0.0.1", port), make_handler(backend))
    print(f"Soren Saju local server listening on http://127.0.0.1:{port} (DB: {DEFAULT_DB_PATH})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down...")
        server.server_close()
        backend.close()


if __name__ == "__main__":
    main()

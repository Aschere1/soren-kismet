export const TIER_CONFIG = {
  single_brief: {
    id: 'single_brief',
    label: 'Single Question Quick Brief',
    maxWords: 300,
    rounds: 1,
    days: 7,
    maxFollowupWords: 150
  },
  city_dossier: {
    id: 'city_dossier',
    label: 'Saju Decision & City Comparison Dossier',
    maxWords: 800,
    rounds: 2,
    days: 14,
    maxFollowupWords: 250
  },
  synastry_strategy: {
    id: 'synastry_strategy',
    label: 'Synastry / Annual Strategy Dossier',
    maxWords: 800,
    rounds: 2,
    days: 21,
    maxFollowupWords: 250
  }
};

export const ALLOWED_TRACK_EVENTS = new Set([
  'visit_session',
  'engaged_10s',
  'tool_computed',
  'pillar_inspected',
  'chart_link_copied',
  'sample_viewed',
  'sample_completed',
  'pricing_viewed',
  'cta_to_brief_clicked',
  'checkout_clicked',
  'brief_started'
]);

export const ALLOWED_TRACK_PAGES = new Set([
  '/',
  '/relocation/',
  '/oracle/',
  '/guides/',
  '/sample/',
  '/submit-brief/',
  '/terms/',
  '/privacy/',
  '/refund/'
]);

export function isAllowedTrackPage(page) {
  return ALLOWED_TRACK_PAGES.has(page) || /^\/guides\/[a-z0-9-]+\/$/.test(page);
}

export async function recordFunnelHit(db, { event, page, meta = '' }) {
  const day = new Date().toISOString().slice(0, 10);
  const nowIso = new Date().toISOString();
  const safeMeta = String(meta || '').replace(/[\r\n\t]/g, '').slice(0, 40);
  await db.prepare(
    `INSERT INTO funnel_daily (day, event, page, meta, hits, updated_at)
     VALUES (?, ?, ?, ?, 1, ?)
     ON CONFLICT(day, event, page, meta) DO UPDATE SET
       hits = hits + 1,
       updated_at = excluded.updated_at`
  ).bind(day, event, page, safeMeta, nowIso).run();
}

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export function errorResponse(message, status = 400) {
  return jsonResponse({ ok: false, error: message }, status);
}

export function wordCount(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

export function generateTicketId() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const bytes = new Uint8Array(2);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `TK-${y}${m}${d}-${hex}`;
}

export function generateAccessToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function constantTimeEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

export function verifyAdminBearer(request, env) {
  const expected = env && env.ADMIN_PASSWORD ? String(env.ADMIN_PASSWORD).trim() : '';
  if (!expected) return false; // Fail-Closed in production if secret missing
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return false;
  const supplied = auth.slice(7).trim();
  if (!supplied) return false;
  return constantTimeEqual(supplied, expected);
}

export function sanitizeTicketForClient(row) {
  if (!row) return null;
  // Explicitly project safe fields; strictly omit practitioner_notes and internal_notes
  return {
    ticket_id: row.ticket_id,
    tier: row.tier,
    payment_provider: row.payment_provider,
    order_ref: row.order_ref,
    payment_verified: row.payment_verified,
    reading_code: row.reading_code,
    raw_birth_json: row.raw_birth_json,
    question: row.question,
    option_a: row.option_a,
    option_b: row.option_b,
    background_context: row.background_context,
    past_milestones: row.past_milestones,
    status: row.status,
    rounds_total: row.rounds_total,
    rounds_used: row.rounds_used,
    expires_at: row.expires_at,
    delivered_report_md: row.delivered_report_md,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

export function addDaysIso(baseIsoOrNull, days) {
  const nowMs = Date.now();
  const baseMs = baseIsoOrNull ? Math.max(nowMs, new Date(baseIsoOrNull).getTime() || nowMs) : nowMs;
  return new Date(baseMs + days * 24 * 60 * 60 * 1000).toISOString();
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function notifyOwnerWeChat({ title, content, env }) {
  try {
    if (env && env.PUSHPLUS_TOKEN) {
      await fetch('https://www.pushplus.plus/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: env.PUSHPLUS_TOKEN,
          title,
          content,
          template: 'txt'
        })
      });
    } else if (env && env.SERVERCHAN_KEY) {
      await fetch(`https://sctapi.ftqq.com/${encodeURIComponent(env.SERVERCHAN_KEY)}.send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, desp: content })
      });
    }
  } catch (err) {
    // Non-blocking alert
  }
}

export async function sendResendEmail({ to, subject, html, text, env }) {
  try {
    if (!env || !env.RESEND_API_KEY || !to) return;
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.RESEND_API_KEY}`
      },
      body: JSON.stringify({
        from: env.RESEND_FROM || 'Soren Saju & Oracle Lab <noreply@saju.sorencraft.com>',
        reply_to: (env && env.RESEND_REPLY_TO) || 'soren@sorencraft.com',
        to: [to],
        subject,
        html,
        text
      })
    });
  } catch (err) {
    // Non-blocking email
  }
}

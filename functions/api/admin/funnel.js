import {
  jsonResponse,
  errorResponse,
  verifyAdminBearer
} from '../_lib/utils.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!verifyAdminBearer(request, env)) {
    return errorResponse('Unauthorized.', 401);
  }

  let body = {};
  try {
    const raw = await request.text();
    if (raw) body = JSON.parse(raw);
  } catch {
    body = {};
  }

  const days = Math.max(1, Math.min(90, Number(body.days) || 7));
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (days - 1)));
  const startDay = start.toISOString().slice(0, 10);
  const endDay = now.toISOString().slice(0, 10);

  const res = await env.DB.prepare(
    'SELECT day, event, page, meta, hits FROM funnel_daily WHERE day >= ? ORDER BY day DESC'
  ).bind(startDay).all();
  const rows = res.results || [];

  const byEvent = {};
  const byMeta = {};
  const byPage = {};

  rows.forEach((r) => {
    const hits = Number(r.hits || 0);
    byEvent[r.event] = (byEvent[r.event] || 0) + hits;
    byPage[r.page] = (byPage[r.page] || 0) + hits;
    if (r.meta) {
      if (!byMeta[r.event]) byMeta[r.event] = {};
      byMeta[r.event][r.meta] = (byMeta[r.event][r.meta] || 0) + hits;
    }
  });

  return jsonResponse({
    ok: true,
    days,
    start_day: startDay,
    end_day: endDay,
    by_event: byEvent,
    by_meta: byMeta,
    by_page: byPage,
    rows
  });
}

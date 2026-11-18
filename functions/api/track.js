import {
  ALLOWED_TRACK_EVENTS,
  ALLOWED_TRACK_PAGES,
  jsonResponse,
  errorResponse,
  recordFunnelHit
} from './_lib/utils.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  let body;
  try {
    const raw = await request.text();
    body = raw ? JSON.parse(raw) : {};
  } catch {
    return errorResponse('Invalid JSON payload.', 400);
  }

  const event = String(body.event || '').trim();
  const page = String(body.page || '').trim();
  const metaRaw = body.meta === undefined || body.meta === null ? '' : String(body.meta).trim();

  if (!ALLOWED_TRACK_EVENTS.has(event)) {
    return errorResponse('Unsupported funnel event.', 400);
  }
  if (!ALLOWED_TRACK_PAGES.has(page)) {
    return errorResponse('Tracking is restricted to allowed public pages.', 400);
  }
  if (metaRaw.includes('@')) {
    return errorResponse('PII or email strings are prohibited in funnel metadata.', 400);
  }

  const cleanMeta = metaRaw.replace(/[^a-zA-Z0-9_.:/-]/g, '').slice(0, 40);
  await recordFunnelHit(env.DB, { event, page, meta: cleanMeta });

  return jsonResponse({ ok: true });
}

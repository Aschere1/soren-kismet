import {
  TIER_CONFIG,
  jsonResponse,
  errorResponse,
  sanitizeTicketForClient
} from '../_lib/utils.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const ticketId = (url.searchParams.get('ticket') || '').trim();
  const token = (url.searchParams.get('token') || '').trim();

  if (!ticketId || !token) {
    return errorResponse('Missing ticket or access token.', 400);
  }

  const row = await env.DB.prepare(
    'SELECT * FROM tickets WHERE ticket_id = ? AND access_token = ? LIMIT 1'
  ).bind(ticketId, token).first();

  if (!row) {
    return errorResponse('Reading ticket not found or invalid access token.', 404);
  }

  const msgResult = await env.DB.prepare(
    'SELECT id, ticket_id, sender_role, body, created_at FROM ticket_messages WHERE ticket_id = ? ORDER BY created_at ASC, id ASC'
  ).bind(ticketId).all();

  const cfg = TIER_CONFIG[row.tier] || TIER_CONFIG.city_dossier;
  const nowIso = new Date().toISOString();
  const isExpired = Boolean(row.expires_at && row.expires_at <= nowIso);
  const roundsRemaining = Math.max(0, Number(row.rounds_total || 0) - Number(row.rounds_used || 0));
  const canFollowup =
    (row.status === 'delivered' || row.status === 'followup_pending') &&
    !isExpired &&
    roundsRemaining > 0;

  return jsonResponse({
    ok: true,
    ticket: sanitizeTicketForClient(row),
    messages: msgResult.results || [],
    max_followup_words: cfg.maxFollowupWords,
    rounds_remaining: roundsRemaining,
    is_expired: isExpired,
    can_followup: canFollowup
  });
}

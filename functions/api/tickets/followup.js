import {
  TIER_CONFIG,
  jsonResponse,
  errorResponse,
  wordCount,
  notifyOwnerWeChat,
  sendResendEmail,
  escapeHtml
} from '../_lib/utils.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  let body;
  try {
    body = await request.json();
  } catch {
    return errorResponse('Invalid JSON payload.', 400);
  }

  const ticketId = String(body.ticket_id || '').trim();
  const token = String(body.access_token || '').trim();
  const text = String(body.body || '').trim();

  if (!ticketId || !token) {
    return errorResponse('Missing ticket_id or access_token.', 400);
  }
  if (!text) {
    return errorResponse('Clarification message cannot be empty.', 400);
  }

  const row = await env.DB.prepare(
    'SELECT * FROM tickets WHERE ticket_id = ? AND access_token = ? LIMIT 1'
  ).bind(ticketId, token).first();

  if (!row) {
    return errorResponse('Ticket not found or invalid access token.', 404);
  }

  const cfg = TIER_CONFIG[row.tier] || TIER_CONFIG.city_dossier;
  const words = wordCount(text);
  if (words > cfg.maxFollowupWords) {
    return errorResponse(
      `Clarification message (${words} words) exceeds the ${cfg.maxFollowupWords}-word limit for your tier.`,
      400
    );
  }

  const nowIso = new Date().toISOString();
  const updateRes = await env.DB.prepare(
    `UPDATE tickets
     SET rounds_used = rounds_used + 1, status = 'followup_pending', updated_at = ?
     WHERE ticket_id = ?
       AND access_token = ?
       AND status IN ('delivered', 'followup_pending')
       AND rounds_used < rounds_total
       AND (expires_at IS NULL OR expires_at > ?)`
  ).bind(nowIso, ticketId, token, nowIso).run();

  const changes = updateRes && updateRes.meta ? updateRes.meta.changes : 0;
  if (!changes) {
    return errorResponse('No clarification rounds remaining, ticket closed/refunded, or window expired.', 409);
  }

  await env.DB.prepare(
    `INSERT INTO ticket_messages (ticket_id, sender_role, body, created_at)
     VALUES (?, 'customer_followup', ?, ?)`
  ).bind(ticketId, text, nowIso).run();

  const updated = await env.DB.prepare(
    'SELECT rounds_used, rounds_total FROM tickets WHERE ticket_id = ?'
  ).bind(ticketId).first();

  const siteOrigin = ((env && env.SITE_ORIGIN) || 'https://saju.sorencraft.com').replace(/\/$/, '');
  const adminUrl = `${siteOrigin}/admin/`;

  const alertPromise = Promise.all([
    notifyOwnerWeChat({
      title: `客户追问通知 (${updated.rounds_used}/${updated.rounds_total}) - ${ticketId}`,
      content: `追问内容(${words}词): ${text.slice(0, 120)}\n后台处理: ${adminUrl}`,
      env
    }),
    env.OWNER_QQ_EMAIL
      ? sendResendEmail({
          to: env.OWNER_QQ_EMAIL,
          subject: `[Soren Saju] 客户追问 ${ticketId} (${updated.rounds_used}/${updated.rounds_total})`,
          html: `<p><strong>工单号:</strong> ${escapeHtml(ticketId)} (已用追问 ${updated.rounds_used}/${updated.rounds_total})</p><p>${escapeHtml(text)}</p><p><a href="${escapeHtml(adminUrl)}">打开中文后台回复追问 ↗</a></p>`,
          text: `客户追问 ${ticketId} (${updated.rounds_used}/${updated.rounds_total}):\n${text}\n后台: ${adminUrl}`,
          env
        })
      : Promise.resolve()
  ]);
  if (context.waitUntil) context.waitUntil(alertPromise);

  return jsonResponse({
    ok: true,
    rounds_used: updated.rounds_used,
    rounds_total: updated.rounds_total,
    rounds_remaining: Math.max(0, updated.rounds_total - updated.rounds_used)
  });
}

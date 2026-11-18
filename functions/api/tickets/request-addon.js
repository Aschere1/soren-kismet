import {
  jsonResponse,
  errorResponse,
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
  const addonOrderRef = String(body.addon_order_ref || '').trim();
  const provider = String(body.payment_provider || 'checkout').trim();

  if (!ticketId || !token) {
    return errorResponse('Missing ticket_id or access_token.', 400);
  }
  if (!addonOrderRef) {
    return errorResponse('Add-on Order ID is required.', 400);
  }

  const row = await env.DB.prepare(
    'SELECT * FROM tickets WHERE ticket_id = ? AND access_token = ? LIMIT 1'
  ).bind(ticketId, token).first();

  if (!row) {
    return errorResponse('Reading ticket not found or invalid access token.', 404);
  }

  if (row.status === 'closed' || row.status === 'refunded') {
    return errorResponse('This ticket is closed or refunded and cannot accept add-on requests.', 409);
  }

  // Prevent accidental duplicate submissions of the same add-on order ID on the ticket
  const existingAddons = await env.DB.prepare(
    "SELECT body FROM ticket_messages WHERE ticket_id = ? AND sender_role = 'customer_addon'"
  ).bind(ticketId).all();
  const dup = (existingAddons.results || []).some((m) =>
    String(m.body || '').toLowerCase().includes(addonOrderRef.toLowerCase())
  );
  if (dup) {
    return errorResponse('This Add-On Order ID has already been submitted for verification.', 409);
  }

  const nowIso = new Date().toISOString();
  const msgBody = `[ADD-ON REQUEST $6.90] Order ID: ${addonOrderRef} (Channel: ${provider})`;

  await env.DB.prepare(
    `INSERT INTO ticket_messages (ticket_id, sender_role, body, created_at)
     VALUES (?, 'customer_addon', ?, ?)`
  ).bind(ticketId, msgBody, nowIso).run();

  await env.DB.prepare(
    'UPDATE tickets SET updated_at = ? WHERE ticket_id = ?'
  ).bind(nowIso, ticketId).run();

  const siteOrigin = ((env && env.SITE_ORIGIN) || 'https://saju.sorencraft.com').replace(/\/$/, '');
  const adminUrl = `${siteOrigin}/admin/`;

  const alertPromise = Promise.all([
    notifyOwnerWeChat({
      title: `客户加购 $6.90 追问包待核销 - ${ticketId}`,
      content: `新单号: ${addonOrderRef} (${provider}) · 原工单 ${ticketId}\n后台核销: ${adminUrl}`,
      env
    }),
    env.OWNER_QQ_EMAIL
      ? sendResendEmail({
          to: env.OWNER_QQ_EMAIL,
          subject: `[Soren Saju] $6.90 加购待核销 (${ticketId})`,
          html: `<p><strong>原工单:</strong> ${escapeHtml(ticketId)}<br><strong>加购订单号:</strong> ${escapeHtml(addonOrderRef)} (${escapeHtml(provider)})</p><p><a href="${escapeHtml(adminUrl)}">打开中文后台核销加购 ↗</a></p>`,
          text: `工单 ${ticketId} 提交了 $6.90 加购单号: ${addonOrderRef} (${provider})\n后台核销: ${adminUrl}`,
          env
        })
      : Promise.resolve()
  ]);
  if (context.waitUntil) context.waitUntil(alertPromise);

  return jsonResponse({
    ok: true,
    message: 'Add-on Order ID logged for verification. Soren has been notified.'
  });
}

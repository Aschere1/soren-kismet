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

  const rowsRes = await env.DB.prepare(
    'SELECT * FROM tickets ORDER BY created_at DESC'
  ).all();
  const rows = rowsRes.results || [];

  const msgRes = await env.DB.prepare(
    'SELECT id, ticket_id, sender_role, body, created_at FROM ticket_messages ORDER BY created_at ASC, id ASC'
  ).all();
  const allMsgs = msgRes.results || [];

  const emailCounts = {};
  rows.forEach((r) => {
    const em = String(r.customer_email || '').trim().toLowerCase();
    emailCounts[em] = (emailCounts[em] || 0) + 1;
  });

  const msgsByTicket = {};
  allMsgs.forEach((m) => {
    if (!msgsByTicket[m.ticket_id]) msgsByTicket[m.ticket_id] = [];
    msgsByTicket[m.ticket_id].push(m);
  });

  const tickets = rows.map((r) => {
    const em = String(r.customer_email || '').trim().toLowerCase();
    return {
      ...r,
      email_order_count: emailCounts[em] || 1,
      messages: msgsByTicket[r.ticket_id] || []
    };
  });

  return jsonResponse({
    ok: true,
    tickets
  });
}

import {
  jsonResponse,
  errorResponse,
  isValidEmail,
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

  const email = String(body.email || '').trim().toLowerCase();
  const orderRef = String(body.order_ref || '').trim();
  if (!isValidEmail(email)) {
    return errorResponse('Please provide a valid email address.', 400);
  }

  if (orderRef) {
    const matches = await env.DB.prepare(
      'SELECT ticket_id, access_token, tier, status, created_at FROM tickets WHERE LOWER(customer_email) = LOWER(?) AND TRIM(order_ref) = TRIM(?) ORDER BY created_at DESC'
    ).bind(email, orderRef).all();
    const list = matches.results || [];
    if (!list.length) {
      return errorResponse('No matching order found for that email and Order ID.', 404);
    }
    const items = list.map((r) => ({
      ticket_id: r.ticket_id,
      tier: r.tier,
      status: r.status,
      created_at: r.created_at,
      portal_url: `/my-reading/?ticket=${encodeURIComponent(r.ticket_id)}&token=${encodeURIComponent(r.access_token)}`
    }));
    return jsonResponse({
      ok: true,
      matched: true,
      portal_url: items[0].portal_url,
      tickets: items
    });
  }

  // Email-only lookup: NEVER reveal existence, count, or tokens in HTTP response
  const rows = await env.DB.prepare(
    'SELECT ticket_id, access_token, tier, created_at FROM tickets WHERE LOWER(customer_email) = LOWER(?) ORDER BY created_at DESC'
  ).bind(email).all();
  const list = rows.results || [];
  if (list.length > 0) {
    const siteOrigin = (env && env.SITE_ORIGIN) || 'https://saju.sorencraft.com';
    const linksHtml = list.map((r) => {
      const u = `${siteOrigin}/my-reading/?ticket=${encodeURIComponent(r.ticket_id)}&token=${encodeURIComponent(r.access_token)}`;
      return `<li><a href="${escapeHtml(u)}">${escapeHtml(r.ticket_id)} (${escapeHtml(r.tier)})</a></li>`;
    }).join('');
    const linksText = list.map((r) =>
      `${r.ticket_id}: ${siteOrigin}/my-reading/?ticket=${encodeURIComponent(r.ticket_id)}&token=${encodeURIComponent(r.access_token)}`
    ).join('\n');

    const emailPromise = sendResendEmail({
      to: email,
      subject: 'Your Soren Saju & Oracle Lab Reading Portal Links',
      html: `<p>Here are the private reading portal links associated with your email address:</p><ul>${linksHtml}</ul>`,
      text: `Your private reading portal links:\n${linksText}`,
      env
    });
    if (context.waitUntil) context.waitUntil(emailPromise);
  }

  return jsonResponse({
    ok: true,
    matched: false,
    message: 'If any dossiers are associated with that email address, secure portal links have been sent to your inbox.'
  });
}

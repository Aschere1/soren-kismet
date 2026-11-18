import {
  TIER_CONFIG,
  jsonResponse,
  errorResponse,
  verifyAdminBearer,
  addDaysIso,
  sendResendEmail,
  escapeHtml
} from '../_lib/utils.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!verifyAdminBearer(request, env)) {
    return errorResponse('Unauthorized.', 401);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return errorResponse('Invalid JSON payload.', 400);
  }

  const action = String(body.action || '').trim();
  const ticketId = String(body.ticket_id || '').trim();
  if (!ticketId) {
    return errorResponse('ticket_id is required.', 400);
  }

  const row = await env.DB.prepare(
    'SELECT * FROM tickets WHERE ticket_id = ? LIMIT 1'
  ).bind(ticketId).first();

  if (!row) {
    return errorResponse('Ticket not found.', 404);
  }

  const nowIso = new Date().toISOString();
  const siteOrigin = (env && env.SITE_ORIGIN) || 'https://saju.sorencraft.com';
  const portalUrl = `${siteOrigin}/my-reading/?ticket=${encodeURIComponent(row.ticket_id)}&token=${encodeURIComponent(row.access_token)}`;

  if (action === 'verify_payment') {
    const newStatus = row.status === 'pending_verification' ? 'awaiting_analysis' : row.status;
    const roundsTotal = body.rounds_total !== undefined ? Math.max(0, Number(body.rounds_total)) : row.rounds_total;
    const extendDays = body.extend_days ? Number(body.extend_days) : 0;
    const newExpires = extendDays > 0 ? addDaysIso(row.expires_at, extendDays) : row.expires_at;
    const notes = body.practitioner_notes !== undefined ? String(body.practitioner_notes) : row.practitioner_notes;
    const rawBirth = body.raw_birth_json !== undefined ? String(body.raw_birth_json) : row.raw_birth_json;

    await env.DB.prepare(
      `UPDATE tickets
       SET payment_verified = 1, status = ?, rounds_total = ?, expires_at = ?,
           practitioner_notes = ?, raw_birth_json = ?, updated_at = ?
       WHERE ticket_id = ?`
    ).bind(newStatus, roundsTotal, newExpires, notes, rawBirth, nowIso, ticketId).run();

    return jsonResponse({ ok: true, status: newStatus, rounds_total: roundsTotal, expires_at: newExpires });
  }

  if (action === 'approve_addon') {
    if (row.status === 'refunded') {
      return errorResponse('Cannot approve add-on on a refunded ticket.', 409);
    }
    const newRoundsTotal = Number(row.rounds_total || 0) + 2;
    const newExpires = addDaysIso(row.expires_at, 14);
    const newStatus = row.status === 'closed' || row.status === 'followup_pending' ? 'delivered' : row.status;

    await env.DB.prepare(
      `UPDATE tickets
       SET payment_verified = 1, rounds_total = ?, expires_at = ?, status = ?, updated_at = ?
       WHERE ticket_id = ?`
    ).bind(newRoundsTotal, newExpires, newStatus, nowIso, ticketId).run();

    await env.DB.prepare(
      `INSERT INTO ticket_messages (ticket_id, sender_role, body, created_at)
       VALUES (?, 'admin_reply', ?, ?)`
    ).bind(ticketId, 'Add-On Verified: +2 clarification rounds and +14 days added to your reading portal.', nowIso).run();

    const emailPromise = sendResendEmail({
      to: row.customer_email,
      subject: `Add-On Activated (+2 Clarifications) — ${ticketId}`,
      html: `<p>Your $6.90 Clarification Add-On for <strong>${escapeHtml(ticketId)}</strong> is now active (+2 rounds, extended through ${escapeHtml(newExpires.slice(0, 10))}).</p><p><a href="${escapeHtml(portalUrl)}">Return to your reading portal</a></p>`,
      text: `Your $6.90 Add-On for ${ticketId} is active (+2 rounds, extended to ${newExpires.slice(0, 10)}). Portal: ${portalUrl}`,
      env
    });
    if (context.waitUntil) context.waitUntil(emailPromise);

    return jsonResponse({ ok: true, rounds_total: newRoundsTotal, expires_at: newExpires, status: newStatus });
  }

  if (action === 'save_notes' || action === 'save_calibration') {
    const notes = body.practitioner_notes !== undefined ? String(body.practitioner_notes) : row.practitioner_notes;
    const rawBirth = body.raw_birth_json !== undefined ? String(body.raw_birth_json) : row.raw_birth_json;
    const readingCode = body.reading_code !== undefined ? String(body.reading_code) : row.reading_code;

    await env.DB.prepare(
      `UPDATE tickets
       SET practitioner_notes = ?, raw_birth_json = ?, reading_code = ?, updated_at = ?
       WHERE ticket_id = ?`
    ).bind(notes, rawBirth, readingCode, nowIso, ticketId).run();

    return jsonResponse({ ok: true, saved: true });
  }

  if (action === 'publish_report') {
    const reportMd = String(body.report_md || '').trim();
    if (!reportMd) {
      return errorResponse('report_md cannot be empty.', 400);
    }
    const notes = body.practitioner_notes !== undefined ? String(body.practitioner_notes) : row.practitioner_notes;
    const rawBirth = body.raw_birth_json !== undefined ? String(body.raw_birth_json) : row.raw_birth_json;
    const readingCode = body.reading_code !== undefined ? String(body.reading_code) : row.reading_code;
    const cfg = TIER_CONFIG[row.tier] || TIER_CONFIG.city_dossier;

    const isInitial = !row.delivered_report_md || !String(row.delivered_report_md).trim() || body.mode === 'initial';
    const nextExpires = row.expires_at ? row.expires_at : addDaysIso(null, cfg.days);
    const nextReport = isInitial ? reportMd : row.delivered_report_md;
    const msgRole = isInitial ? 'admin_report' : 'admin_reply';

    await env.DB.prepare(
      `UPDATE tickets
       SET payment_verified = 1, status = 'delivered', delivered_report_md = ?,
           expires_at = ?, practitioner_notes = ?, raw_birth_json = ?,
           reading_code = ?, updated_at = ?
       WHERE ticket_id = ?`
    ).bind(nextReport, nextExpires, notes, rawBirth, readingCode, nowIso, ticketId).run();

    await env.DB.prepare(
      `INSERT INTO ticket_messages (ticket_id, sender_role, body, created_at)
       VALUES (?, ?, ?, ?)`
    ).bind(ticketId, msgRole, reportMd, nowIso).run();

    const excerpt = reportMd.replace(/[#>*_`]/g, '').slice(0, 260);
    const emailPromise = sendResendEmail({
      to: row.customer_email,
      subject: isInitial ? `Your Soren Saju Dossier Is Ready (${ticketId})` : `New Clarification Reply from Soren (${ticketId})`,
      html: `<p>${isInitial ? 'Your personalized dossier' : 'Soren\'s clarification reply'} for <strong>${escapeHtml(ticketId)}</strong> has been delivered.</p><blockquote>${escapeHtml(excerpt)}…</blockquote><p><a href="${escapeHtml(portalUrl)}">Read &amp; Download A4 PDF in Your Private Portal</a></p>`,
      text: `Your dossier/reply for ${ticketId} is ready.\n\nPreview: ${excerpt}...\n\nOpen your private portal: ${portalUrl}`,
      env
    });
    if (context.waitUntil) context.waitUntil(emailPromise);

    return jsonResponse({ ok: true, status: 'delivered', expires_at: nextExpires, is_initial: isInitial });
  }

  if (action === 'close_or_refund') {
    const targetStatus = String(body.target_status || '').trim();
    if (targetStatus !== 'closed' && targetStatus !== 'refunded') {
      return errorResponse('target_status must be closed or refunded.', 400);
    }
    await env.DB.prepare(
      'UPDATE tickets SET status = ?, updated_at = ? WHERE ticket_id = ?'
    ).bind(targetStatus, nowIso, ticketId).run();

    return jsonResponse({ ok: true, status: targetStatus });
  }

  return errorResponse('Unknown admin action.', 400);
}

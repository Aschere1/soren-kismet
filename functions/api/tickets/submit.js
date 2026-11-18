import {
  TIER_CONFIG,
  jsonResponse,
  errorResponse,
  wordCount,
  isValidEmail,
  generateTicketId,
  generateAccessToken,
  notifyOwnerWeChat,
  sendResendEmail,
  escapeHtml,
  recordFunnelHit
} from '../_lib/utils.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  let body;
  try {
    body = await request.json();
  } catch {
    return errorResponse('Invalid JSON payload.', 400);
  }

  const tier = String(body.tier || '').trim();
  const cfg = TIER_CONFIG[tier];
  if (!cfg) {
    return errorResponse('Unsupported service tier.', 400);
  }

  const email = String(body.customer_email || '').trim().toLowerCase();
  if (!isValidEmail(email)) {
    return errorResponse('Please enter a valid email address.', 400);
  }

  const question = String(body.question || '').trim();
  if (!question || question.length > 600) {
    return errorResponse('Question is required and must be 600 characters or fewer.', 400);
  }

  const background = String(body.background_context || '').trim();
  if (!background) {
    return errorResponse('Background context is required.', 400);
  }
  const bgWords = wordCount(background);
  if (bgWords > cfg.maxWords) {
    return errorResponse(
      `Background context (${bgWords} words) exceeds the ${cfg.maxWords}-word limit for ${cfg.label}.`,
      400
    );
  }

  const orderRef = String(body.order_ref || '').trim();
  if (orderRef) {
    const existing = await env.DB.prepare(
      'SELECT ticket_id FROM tickets WHERE order_ref = ? LIMIT 1'
    ).bind(orderRef).first();
    if (existing) {
      return errorResponse('This Order ID has already been linked to an existing reading ticket.', 409);
    }
  }

  let rawBirthJson = String(body.raw_birth_json || '{}').trim();
  try {
    JSON.parse(rawBirthJson);
  } catch {
    rawBirthJson = '{}';
  }

  let readingCode = String(body.reading_code || '').trim();
  if (!readingCode) {
    readingCode = 'SAJU1-DIRECT-' + Date.now();
  }

  const provider = String(body.payment_provider || 'kofi').trim();
  const ticketId = generateTicketId();
  const accessToken = generateAccessToken();
  const nowIso = new Date().toISOString();
  const siteOrigin = ((env && env.SITE_ORIGIN) || 'https://saju.sorencraft.com').replace(/\/$/, '');
  const adminUrl = `${siteOrigin}/admin/`;
  const portalPath = `/my-reading/?ticket=${encodeURIComponent(ticketId)}&token=${encodeURIComponent(accessToken)}`;
  const fullPortalUrl = `${siteOrigin}${portalPath}`;

  await env.DB.prepare(
    `INSERT INTO tickets (
      ticket_id, access_token, tier, payment_provider, order_ref, payment_verified,
      customer_email, reading_code, raw_birth_json, question, option_a, option_b,
      background_context, past_milestones, practitioner_notes, status,
      rounds_total, rounds_used, expires_at, delivered_report_md, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, '', 'pending_verification', ?, 0, NULL, '', ?, ?)`
  ).bind(
    ticketId,
    accessToken,
    tier,
    provider,
    orderRef,
    email,
    readingCode,
    rawBirthJson,
    question,
    String(body.option_a || '').trim().slice(0, 200),
    String(body.option_b || '').trim().slice(0, 200),
    background,
    String(body.past_milestones || '').trim().slice(0, 1200),
    cfg.rounds,
    nowIso,
    nowIso
  ).run();

  await env.DB.prepare(
    `INSERT INTO ticket_messages (ticket_id, sender_role, body, created_at)
     VALUES (?, 'customer_brief', ?, ?)`
  ).bind(ticketId, `${question}\n\n${background}`, nowIso).run();

  await recordFunnelHit(env.DB, {
    event: 'brief_submitted',
    page: '/submit-brief/',
    meta: tier
  });

  const notifyPromise = Promise.all([
    notifyOwnerWeChat({
      title: `新订单提醒 [${tier}] - ${ticketId}`,
      content: `渠道: ${provider} | 单号: ${orderRef || '待核'} | 字数: ${bgWords}词\n问题: ${question.slice(0, 100)}\n后台处理: ${adminUrl}`,
      env
    }),
    env.OWNER_QQ_EMAIL
      ? sendResendEmail({
          to: env.OWNER_QQ_EMAIL,
          subject: `[Soren Saju] 新订单 ${ticketId} (${tier} · ${orderRef || '待核单号'})`,
          html: `<p><strong>工单号:</strong> ${escapeHtml(ticketId)}<br><strong>档位:</strong> ${escapeHtml(tier)}<br><strong>收款渠道 / 单号:</strong> ${escapeHtml(provider)} / ${escapeHtml(orderRef || '未填')}<br><strong>客户邮箱:</strong> ${escapeHtml(email)}<br><strong>背景字数:</strong> ${bgWords} 词<br><strong>核心问题:</strong> ${escapeHtml(question)}</p><p><a href="${escapeHtml(adminUrl)}">打开中文管理后台校盘与交付 ↗</a></p>`,
          text: `新订单: ${ticketId} (${tier})\n渠道/单号: ${provider} / ${orderRef}\n邮箱: ${email}\n问题: ${question}\n后台: ${adminUrl}`,
          env
        })
      : Promise.resolve(),
    sendResendEmail({
      to: email,
      subject: `Brief Received — Your Soren Reading Portal (${ticketId})`,
      html: `<p>Thank you. Your brief for <strong>${escapeHtml(ticketId)}</strong> has been recorded.</p><p><a href="${escapeHtml(fullPortalUrl)}">Open your private reading portal</a></p>`,
      text: `Thank you. Your brief for ${ticketId} is recorded.\nOpen your private portal: ${fullPortalUrl}`,
      env
    })
  ]);

  if (context.waitUntil) context.waitUntil(notifyPromise);

  return jsonResponse({
    ok: true,
    ticket_id: ticketId,
    access_token: accessToken,
    portal_url: portalPath,
    rounds_total: cfg.rounds
  }, 201);
}

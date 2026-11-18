(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenCheckoutConfig = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SITE_NAME = 'Soren Saju & Oracle Lab';
  var SITE_ORIGIN = 'https://saju.sorencraft.com';
  var SUPPORT_EMAIL = 'soren@sorencraft.com';

  // Switch between 'kofi' (default), 'dodo', or 'creem' without changing UI markup.
  var ACTIVE_PROVIDER = 'kofi';

  // Optional UX session heatmap project ID for public tool pages ONLY (never loaded on /admin/ or /my-reading/).
  var ANALYTICS_CONFIG = {
    clarityId: 'zfo8o35dty'
  };

  var PROVIDERS = {
    kofi: {
      id: 'kofi',
      checkoutUrls: {
        single_brief: 'https://ko-fi.com/c/14aa8b03af',
        city_dossier: 'https://ko-fi.com/c/81ad358107',
        synastry_strategy: 'https://ko-fi.com/c/2caa89b3f6',
        followup_pack: 'https://ko-fi.com/c/ed8dce1993'
      }
    },
    dodo: {
      id: 'dodo',
      checkoutUrls: {
        single_brief: 'https://checkout.dodopayments.com/buy/soren-single-brief',
        city_dossier: 'https://checkout.dodopayments.com/buy/soren-city-dossier',
        synastry_strategy: 'https://checkout.dodopayments.com/buy/soren-synastry-dossier',
        followup_pack: 'https://checkout.dodopayments.com/buy/soren-addon-rounds'
      }
    },
    creem: {
      id: 'creem',
      checkoutUrls: {
        single_brief: 'https://www.creem.io/payment/soren-personalized-brief',
        city_dossier: 'https://www.creem.io/payment/soren-personalized-dossier',
        synastry_strategy: 'https://www.creem.io/payment/soren-personalized-strategy',
        followup_pack: 'https://www.creem.io/payment/soren-clarification-pack'
      }
    }
  };

  var TIERS = {
    single_brief: {
      id: 'single_brief',
      name: 'Single Question Quick Brief (+1 Clarification)',
      shortName: 'Single Question Quick Brief',
      badge: 'Focused Inquiry',
      priceUsd: 7.9,
      priceFormatted: '$7.90',
      regularPriceFormatted: '$12',
      ctaLabel: 'Order Brief — $7.90',
      oracleCtaLabel: 'Ask Soren to Review This Cast — $7.90 ->',
      maxBackgroundWords: 300,
      includesCalibration: false,
      roundsTotal: 1,
      validityDays: 7,
      maxFollowupWords: 150,
      turnaround: 'Within 2 business days after verified payment and completed brief',
      deliverable: '1–1.5 page concise written brief + printable A4 PDF',
      scopeSummary: '1 focused question, up to 300 words of context (no past-year hour calibration; ideal for I Ching/Meihua casts or a single clear decision), plus 1 clarification round within 7 days (up to 150 words).'
    },
    city_dossier: {
      id: 'city_dossier',
      name: 'Saju Decision & City Comparison Dossier (+2 Clarifications)',
      shortName: 'Decision & City Comparison Dossier',
      badge: 'Most Chosen',
      priceUsd: 14.9,
      priceFormatted: '$14.90',
      regularPriceFormatted: '$24',
      ctaLabel: 'Order Dossier — $14.90',
      maxBackgroundWords: 800,
      includesCalibration: true,
      roundsTotal: 2,
      validityDays: 14,
      maxFollowupWords: 250,
      turnaround: 'Within 2 business days after verified payment and completed brief',
      deliverable: '2–3 page bespoke decision dossier + printable A4 PDF',
      scopeSummary: 'Up to 2 candidate cities or 2 career routes, up to 800 words of real-world constraints, 1–2 past milestone years for manual birth-hour & favorable-element calibration, plus 2 clarification rounds within 14 days (up to 250 words each).'
    },
    synastry_strategy: {
      id: 'synastry_strategy',
      name: 'Synastry / Annual Strategy Dossier (+2 Clarifications)',
      shortName: 'Synastry / Annual Strategy Dossier',
      badge: 'Dual Chart or Annual',
      priceUsd: 24.9,
      priceFormatted: '$24.90',
      regularPriceFormatted: '$35',
      ctaLabel: 'Order Synastry Dossier — $24.90',
      maxBackgroundWords: 800,
      includesCalibration: true,
      roundsTotal: 2,
      validityDays: 21,
      maxFollowupWords: 250,
      turnaround: 'Within 2 business days after verified payment and completed brief',
      deliverable: '3 page dual-chart synastry or multi-quarter strategy dossier + printable A4 PDF',
      scopeSummary: 'Full Person A + Person B birth charts (or 4-quarter annual pacing plan), up to 800 words of context, past milestone calibration across charts, plus 2 clarification rounds within 21 days (up to 250 words each).'
    },
    followup_pack: {
      id: 'followup_pack',
      name: '+2 Clarification Rounds Add-On',
      shortName: 'Clarification Add-On (+2 Rounds)',
      badge: 'Existing Ticket',
      priceUsd: 6.9,
      priceFormatted: '$6.90',
      regularPriceFormatted: null,
      ctaLabel: 'Order Add-On — $6.90',
      maxBackgroundWords: 250,
      includesCalibration: false,
      addRounds: 2,
      extendDays: 14,
      maxFollowupWords: 250,
      turnaround: 'Activated immediately once your submitted Order ID is verified in the admin desk',
      deliverable: '+2 clarification rounds and +14 calendar days added to your active reading portal',
      scopeSummary: 'Adds 2 focused clarification rounds (up to 250 words each) and extends your clarification window by 14 days on an existing delivered reading.'
    }
  };

  var SERVICE_IDENTITY_DISCLOSURE =
    'Traditional Korean Saju & Classic I Ching Interpretation for Self-Reflection (AI-assisted draft, personally checked and edited by Soren before delivery).';

  var CLARIFICATION_RULES_DISCLOSURE =
    'Quick Brief ($7.90) accepts up to 300 words and includes 1 clarification round within 7 days (up to 150 words). Decision Dossier ($14.90) and Synastry / Annual Strategy ($24.90) accept up to 800 words plus 1–2 past milestone years for chart calibration and include 2 clarification rounds within 14 or 21 days (up to 250 words each). Introducing a new person, city, or unrelated decision requires a separate reading. Calculation errors are always corrected free of charge.';

  var PRIVACY_MINIMIZATION_NOTICE =
    'Please omit sensitive government IDs, street addresses, or full legal names of third parties. Before drafting, identifying details (name, email, order ID) are automatically stripped from the analysis prompt.';

  function getTier(tierId) {
    return TIERS[tierId] || TIERS.city_dossier;
  }

  function getCheckoutUrl(tierId, providerOverride) {
    var providerKey = providerOverride && PROVIDERS[providerOverride] ? providerOverride : ACTIVE_PROVIDER;
    var provider = PROVIDERS[providerKey] || PROVIDERS.kofi;
    return provider.checkoutUrls[tierId] || provider.checkoutUrls.city_dossier;
  }

  function getSubmitUrl(tierId, readingCode) {
    var params = [];
    if (tierId) params.push('tier=' + encodeURIComponent(tierId));
    if (readingCode) params.push('c=' + encodeURIComponent(readingCode));
    return '/submit-brief/' + (params.length ? '?' + params.join('&') : '');
  }

  return {
    SITE_NAME: SITE_NAME,
    SITE_ORIGIN: SITE_ORIGIN,
    SUPPORT_EMAIL: SUPPORT_EMAIL,
    ACTIVE_PROVIDER: ACTIVE_PROVIDER,
    ANALYTICS_CONFIG: ANALYTICS_CONFIG,
    PROVIDERS: PROVIDERS,
    TIERS: TIERS,
    SERVICE_IDENTITY_DISCLOSURE: SERVICE_IDENTITY_DISCLOSURE,
    CLARIFICATION_RULES_DISCLOSURE: CLARIFICATION_RULES_DISCLOSURE,
    PRIVACY_MINIMIZATION_NOTICE: PRIVACY_MINIMIZATION_NOTICE,
    getTier: getTier,
    getCheckoutUrl: getCheckoutUrl,
    getSubmitUrl: getSubmitUrl
  };
});

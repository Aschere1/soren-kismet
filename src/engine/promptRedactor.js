(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenPromptRedactor = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function redactPII(text, knownNames) {
    if (!text) return '';
    var out = String(text);

    // Strip tokenized portal URLs or URLs containing query tokens
    out = out.replace(/https?:\/\/[^\s]*(?:token=|auth=|ticket=)[^\s]*/gi, '[REDACTED]');

    // Strip email addresses
    out = out.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED]');

    // Strip labeled order / transaction references
    out = out.replace(/\b(?:order|ref|tx|txn|receipt|invoice|kofi|dodo|creem)[\s#:_-]*[A-Z0-9-]{4,}\b/gi, '[REDACTED]');

    // Strip phone numbers (keeping $2,100 or 4-digit years untouched)
    out = out.replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\b\d{3})[\s.-]\d{3}[\s.-]\d{4}\b/g, '[REDACTED]');

    // Strip 7+ digit uninterrupted numbers (accounts/IDs/phones) while preserving $2,100 or 1994
    out = out.replace(/\b\d{7,}\b/g, '[REDACTED]');

    // Strip optional user-supplied names
    if (Array.isArray(knownNames)) {
      knownNames.forEach(function (name) {
        var trimmed = String(name || '').trim();
        if (trimmed.length >= 2) {
          var re = new RegExp('\\b' + escapeRegex(trimmed) + '\\b', 'gi');
          out = out.replace(re, 'Client');
        }
      });
    }

    return out;
  }

  function formatChartBlock(label, chart) {
    if (!chart || !chart.pillars) return label + ': (No Saju chart attached)';
    var p = chart.pillars;
    var lines = [];
    lines.push('### ' + label);
    lines.push('- Pillars: ' + chart.pillarString + (chart.input && chart.input.unknownTimeRescuedByOverride ? ' [Hour Pillar Calibrated by Soren]' : ''));
    lines.push('- True Solar Time: ' + (chart.trueSolar && chart.trueSolar.solarDate ? chart.trueSolar.solarDate.formatted : (chart.input && chart.input.effectiveUnknownTime ? 'Hour Unknown / Omitted' : 'Clock Time')));
    lines.push('- Calibration Switches: useTrueSolar=' + (chart.input && chart.input.useTrueSolar) + ', dstOffsetHours=' + (chart.input && chart.input.dstOffsetHours) + ', ratHourSect=' + (chart.input && chart.input.ratHourSect));
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var col = p[k];
      if (!col) {
        lines.push('  - ' + k.toUpperCase() + ': Unknown / Omitted');
      } else {
        lines.push('  - ' + k.toUpperCase() + ': ' + col.ganZhi + ' [' + col.tenGod + ' | Hidden: ' + col.hiddenTenGodsSummary + ']' + (col.isOverridden ? ' (Calibrated)' : ''));
      }
    });
    var el = chart.fiveElements.percentages;
    lines.push('- Five Elements: Wood ' + el.Wood + '% · Fire ' + el.Fire + '% · Earth ' + el.Earth + '% · Metal ' + el.Metal + '% · Water ' + el.Water + '%');
    lines.push('- Day Master Balance: ' + chart.dayMasterBalance.dayStem + ' (' + chart.dayMasterBalance.dayElement + ') · ' + chart.dayMasterBalance.strength + ' · Favorable: ' + chart.dayMasterBalance.favorableElements.join(', '));
    if (chart.annualFlows && chart.annualFlows[2026]) {
      lines.push('- 2026 Flow (丙午): ' + chart.annualFlows[2026].tenGodEn + ' · ' + chart.annualFlows[2026].interactions.join('; '));
    }
    return lines.join('\n');
  }

  function buildMasterPrompt(opts) {
    opts = opts || {};
    var ticket = opts.ticket || {};
    var knownNames = opts.knownNames || [];
    var practitionerVerdict = String(opts.practitionerVerdict || '').trim();

    var sections = [];
    sections.push('# SOREN SAJU & ORACLE LAB — DE-IDENTIFIED DOSSIER DRAFT BRIEF');
    sections.push('Client Reference: Client [' + (ticket.ticket_id || 'TK-NEW') + ']');
    sections.push('Service Tier: ' + (ticket.tier || 'city_dossier'));
    sections.push('Disclosure Alignment: Traditional Korean Saju & Classic I Ching Interpretation for Self-Reflection (personally calibrated & edited by Soren). No medical, legal, tax, immigration, or absolute future guarantees.');
    sections.push('');

    sections.push('## 1. PRACTITIONER CORE VERDICT (INJECTED BY SOREN — ANCHOR THE ENTIRE DRAFT TO THIS)');
    sections.push(practitionerVerdict || '(No practitioner verdict entered yet — calibrate the chart and write your directional judgment here first.)');
    sections.push('');

    sections.push('## 2. VERIFIED & CALIBRATED CHART / ORACLE PARAMETERS');
    if (opts.calibratedChart) {
      sections.push(formatChartBlock('Primary Chart (Person A)', opts.calibratedChart));
    }
    if (opts.personBChart) {
      sections.push('');
      sections.push(formatChartBlock('Secondary Chart (Person B)', opts.personBChart));
    }
    if (opts.synastry) {
      sections.push('');
      sections.push('- Synastry Summary: ' + opts.synastry.summary);
      sections.push('- Complements: ' + opts.synastry.elementComplements.join(' | '));
    }
    if (opts.oracleSummary) {
      sections.push('');
      sections.push('### Oracle Cast Summary');
      sections.push(opts.oracleSummary);
    }
    sections.push('');

    sections.push('## 3. CLIENT QUESTION, OPTIONS & DE-IDENTIFIED CONTEXT');
    sections.push('- Focused Question: ' + redactPII(ticket.question || '', knownNames));
    if (ticket.option_a) sections.push('- Option A: ' + redactPII(ticket.option_a, knownNames));
    if (ticket.option_b) sections.push('- Option B: ' + redactPII(ticket.option_b, knownNames));
    sections.push('- Real-World Context (Redacted):');
    sections.push(redactPII(ticket.background_context || '', knownNames));
    if (ticket.past_milestones) {
      sections.push('- Past Calibration Milestones (Redacted):');
      sections.push(redactPII(ticket.past_milestones, knownNames));
    }
    sections.push('');
    sections.push('## 4. OUTPUT STRUCTURE REQUIREMENTS');
    sections.push('- Deliver warm, clear, grounded English prose.');
    sections.push('- Page 1: Direct Bottom-Line Recommendation honoring the client\'s concrete constraints.');
    sections.push('- Page 2: Calibrated Saju / Oracle Mechanics explaining Soren\'s Core Verdict and past milestone fit.');
    sections.push('- Page 3: 3 Concrete, Verifiable Real-World Actions & Negotiation Questions before signing/committing.');

    // Final safety sweep so no stray email/order ref slips through any field
    return redactPII(sections.join('\n'), knownNames);
  }

  return {
    redactPII: redactPII,
    buildMasterPrompt: buildMasterPrompt
  };
});

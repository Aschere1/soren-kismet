(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenUI = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function esc(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function wordCount(str) {
    var trimmed = String(str || '').trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).filter(Boolean).length;
  }

  function ensureToastContainer() {
    if (typeof document === 'undefined') return null;
    var el = document.getElementById('soren-toast-container');
    if (!el) {
      el = document.createElement('div');
      el.id = 'soren-toast-container';
      el.className = 'toast-container';
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    return el;
  }

  function showToast(message, tone, durationMs) {
    tone = tone || 'info';
    durationMs = durationMs || 3500;
    var container = ensureToastContainer();
    if (!container) return;

    var card = document.createElement('div');
    card.className = 'toast-card toast-' + tone;
    card.setAttribute('role', 'status');

    var msgSpan = document.createElement('span');
    msgSpan.className = 'toast-message';
    msgSpan.textContent = String(message || '');

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.textContent = '×';

    card.appendChild(msgSpan);
    card.appendChild(closeBtn);
    container.appendChild(card);

    var dismissed = false;
    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      card.classList.add('toast-leaving');
      setTimeout(function () {
        if (card.parentNode) card.parentNode.removeChild(card);
      }, 220);
    }

    closeBtn.addEventListener('click', dismiss);
    setTimeout(dismiss, durationMs);
  }

  function askInlineConfirm(anchorEl, opts) {
    if (!anchorEl || typeof document === 'undefined') return;
    opts = opts || {};
    var parent = anchorEl.parentNode;
    if (!parent) return;

    // Remove existing inline confirm attached to the same parent
    var existing = parent.querySelector('.inline-confirm-bar');
    if (existing) existing.parentNode.removeChild(existing);

    var bar = document.createElement('div');
    bar.className = 'inline-confirm-bar inline-confirm-' + (opts.tone || 'warn');

    var text = document.createElement('span');
    text.className = 'inline-confirm-text';
    text.textContent = opts.message || 'Please confirm this action.';

    var actions = document.createElement('div');
    actions.className = 'inline-confirm-actions';

    var confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'btn btn-sm ' + (opts.tone === 'danger' ? 'btn-danger' : 'btn-primary');
    confirmBtn.textContent = opts.confirmLabel || 'Confirm';

    var cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-sm btn-ghost';
    cancelBtn.textContent = opts.cancelLabel || 'Cancel';

    actions.appendChild(confirmBtn);
    actions.appendChild(cancelBtn);
    bar.appendChild(text);
    bar.appendChild(actions);

    if (anchorEl.nextSibling) {
      parent.insertBefore(bar, anchorEl.nextSibling);
    } else {
      parent.appendChild(bar);
    }

    function cleanup() {
      if (bar.parentNode) bar.parentNode.removeChild(bar);
    }

    cancelBtn.addEventListener('click', function () {
      cleanup();
      if (typeof opts.onCancel === 'function') opts.onCancel();
    });

    confirmBtn.addEventListener('click', function () {
      cleanup();
      if (typeof opts.onConfirm === 'function') opts.onConfirm();
    });
  }

  function fallbackCopyText(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(ta);
  }

  function copyWithFeedback(text, btnEl, opts) {
    opts = opts || {};
    var feedbackText = opts.feedbackText || '✓ Copied to Clipboard';
    var toastText = opts.toastText || 'Copied to clipboard.';

    var finish = function () {
      if (btnEl) {
        if (!btnEl.dataset.originalLabel) {
          btnEl.dataset.originalLabel = btnEl.textContent;
        }
        btnEl.textContent = feedbackText;
        btnEl.classList.add('btn-copied');
        clearTimeout(btnEl._copyTimer);
        btnEl._copyTimer = setTimeout(function () {
          btnEl.textContent = btnEl.dataset.originalLabel || 'Copy';
          btnEl.classList.remove('btn-copied');
        }, 1800);
      }
      showToast(toastText, 'success');
    };

    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(finish, function () {
        fallbackCopyText(text);
        finish();
      });
    } else if (typeof document !== 'undefined') {
      fallbackCopyText(text);
      finish();
    }
  }

  function formatInlineMarkdown(escapedLine) {
    var s = escapedLine;
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return s;
  }

  function renderMarkdownSafe(md) {
    var safeRaw = esc(String(md || '').replace(/\r\n/g, '\n'));
    var lines = safeRaw.split('\n');
    var html = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];
      var trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      if (/^---+$/.test(trimmed)) {
        html.push('<hr>');
        i++;
        continue;
      }

      if (trimmed.indexOf('### ') === 0) {
        html.push('<h3>' + formatInlineMarkdown(trimmed.slice(4)) + '</h3>');
        i++;
        continue;
      }
      if (trimmed.indexOf('## ') === 0) {
        html.push('<h2>' + formatInlineMarkdown(trimmed.slice(3)) + '</h2>');
        i++;
        continue;
      }
      if (trimmed.indexOf('# ') === 0) {
        html.push('<h1>' + formatInlineMarkdown(trimmed.slice(2)) + '</h1>');
        i++;
        continue;
      }

      // Blockquote
      if (trimmed.indexOf('&gt; ') === 0 || trimmed === '&gt;') {
        var quoteLines = [];
        while (i < lines.length && (lines[i].trim().indexOf('&gt; ') === 0 || lines[i].trim() === '&gt;')) {
          quoteLines.push(formatInlineMarkdown(lines[i].trim().replace(/^&gt;\s?/, '')));
          i++;
        }
        html.push('<blockquote>' + quoteLines.join('<br>') + '</blockquote>');
        continue;
      }

      // Markdown table
      if (trimmed.indexOf('|') === 0 && i + 1 < lines.length && /^\|?[\s:-]+\|/.test(lines[i + 1].trim())) {
        var parseRow = function (r) {
          return r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) {
            return formatInlineMarkdown(c.trim());
          });
        };
        var headers = parseRow(line);
        i += 2; // skip header & separator
        var tbl = '<div class="table-wrap"><table class="md-table"><thead><tr>';
        headers.forEach(function (h) { tbl += '<th>' + h + '</th>'; });
        tbl += '</tr></thead><tbody>';
        while (i < lines.length && lines[i].trim().indexOf('|') !== -1) {
          var cells = parseRow(lines[i]);
          tbl += '<tr>';
          cells.forEach(function (c) { tbl += '<td>' + c + '</td>'; });
          tbl += '</tr>';
          i++;
        }
        tbl += '</tbody></table></div>';
        html.push(tbl);
        continue;
      }

      // Unordered list
      if (/^[-*]\s+/.test(trimmed)) {
        html.push('<ul>');
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          html.push('<li>' + formatInlineMarkdown(lines[i].trim().replace(/^[-*]\s+/, '')) + '</li>');
          i++;
        }
        html.push('</ul>');
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        html.push('<ol>');
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          html.push('<li>' + formatInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, '')) + '</li>');
          i++;
        }
        html.push('</ol>');
        continue;
      }

      // Paragraph
      var para = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,3}\s|[-*]\s|\d+\.\s|---+$|&gt;\s?|\|)/.test(lines[i].trim())
      ) {
        para.push(formatInlineMarkdown(lines[i].trim()));
        i++;
      }
      html.push('<p>' + para.join(' ') + '</p>');
    }

    return html.join('\n');
  }

  function getElementClass(elName) {
    return 'el-' + String(elName || 'earth').toLowerCase();
  }

  function renderFourPillarsHtml(chart, opts) {
    opts = opts || {};
    var p = chart.pillars;
    var order = ['year', 'month', 'day', 'hour'];
    var delays = ['0ms', '70ms', '210ms', '140ms'];
    var activeKey = opts.activeKey || 'day';

    var html = '<div class="pillars-grid" role="list">';
    order.forEach(function (key, idx) {
      var col = p[key];
      var delayStyle = 'animation-delay:' + delays[idx] + ';';
      var dayCls = key === 'day' ? ' pillar-day' : '';
      if (!col || col.isKnown === false) {
        html +=
          '<button type="button" class="pillar-card pillar-unknown' + dayCls + (activeKey === key ? ' active' : '') + '" data-pillar-key="' + key + '" style="' + delayStyle + '">' +
            '<div class="pillar-top"><span class="pillar-badge">' + key.toUpperCase() + '</span></div>' +
            '<div class="pillar-ganzhi muted-char">??</div>' +
            '<div class="pillar-roman">Hour omitted</div>' +
          '</button>';
        return;
      }

      var stemCls = getElementClass(col.stemElement);
      var branchCls = getElementClass(col.branchElement);
      var meaningLine = key === 'day'
        ? (esc(col.romanized) + ' · ' + esc(col.stemElement) + ' Day Master')
        : (esc(col.romanized) + ' · ' + esc(col.zodiac));

      html +=
        '<button type="button" class="pillar-card' + dayCls + (activeKey === key ? ' active' : '') + (col.isOverridden ? ' pillar-calibrated' : '') + '" data-pillar-key="' + key + '" style="' + delayStyle + '">' +
          '<div class="pillar-top">' +
            '<span class="pillar-badge">' + esc(key.toUpperCase()) + (col.isOverridden ? ' · Calibrated' : '') + '</span>' +
          '</div>' +
          '<div class="pillar-ganzhi">' +
            '<span class="char-stem ' + stemCls + '">' + esc(col.stem) + '</span>' +
            '<span class="char-branch ' + branchCls + '">' + esc(col.branch) + '</span>' +
          '</div>' +
          '<div class="pillar-roman">' + meaningLine + '</div>' +
        '</button>';
    });
    html += '</div>';
    if (opts.includeInspector !== false) {
      html += '<div class="pillar-inspector" aria-live="polite">' + renderInspectorBody(chart, activeKey) + '</div>';
    }
    return html;
  }

  function renderInspectorBody(chart, key) {
    var col = chart.pillars[key];
    if (!col || col.isKnown === false) {
      return (
        '<div class="inspector-head">' +
          '<div><strong>Hour Pillar Omitted (Unknown Birth Time)</strong><span class="inspector-sub">Late-life craft, private bandwidth &amp; children palace</span></div>' +
        '</div>' +
        '<p class="inspector-copy">We intentionally do not guess 12:00 PM when your birth time is unknown. Year, Month, and Day pillars remain accurate, while the Hour Pillar is left open for past-milestone calibration in a calibrated Dossier.</p>'
      );
    }

    var hiddenRows = col.hiddenTenGods.map(function (h) {
      return '<li><strong>' + esc(h.stem) + ' (' + esc(h.element) + ' · ' + esc(h.role) + ')</strong>: ' + esc(h.tenGod) + ' — ' + esc(h.tenGodEn) + '</li>';
    }).join('');

    var branchQiLabel = col.branchMainTenGodEn || col.branchMainTenGod || '';

    return (
      '<div class="inspector-head">' +
        '<div><strong>' + esc(col.palaceTitle) + ' — ' + esc(col.ganZhi) + ' (' + esc(col.romanized) + ')</strong>' +
        '<span class="inspector-sub">' + esc(col.palaceRange) + ' · Select any pillar above to inspect details</span></div>' +
        '<span class="inspector-tag ' + getElementClass(col.stemElement) + '">' + esc(col.stemElement) + ' / ' + esc(col.branchElement) + '</span>' +
      '</div>' +
      '<p class="inspector-copy">' + esc(col.palaceMeaning) + ' <strong>Ten God:</strong> ' + esc(col.tenGod) + ' (' + esc(col.tenGodEn) + ') — ' + esc(col.tenGodGloss) + '</p>' +
      (branchQiLabel ? '<p class="xs muted" style="margin:0.35rem 0 0.4rem;"><strong>Branch Qi:</strong> ' + esc(branchQiLabel) + '</p>' : '') +
      '<ul class="inspector-hidden-list">' + hiddenRows + '</ul>'
    );
  }

  function mountPillarInspector(containerEl, chart, defaultKey) {
    if (!containerEl || !chart) return;
    defaultKey = defaultKey || 'day';
    var inspectorEl = containerEl.querySelector('.pillar-inspector');
    var cards = containerEl.querySelectorAll('.pillar-card');
    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        var key = card.getAttribute('data-pillar-key');
        cards.forEach(function (c) { c.classList.remove('active'); });
        card.classList.add('active');
        if (inspectorEl) {
          inspectorEl.innerHTML = renderInspectorBody(chart, key);
        }
      });
    });
    if (inspectorEl) {
      inspectorEl.innerHTML = renderInspectorBody(chart, defaultKey);
    }
  }

  function renderElementsHtml(fiveElements) {
    var order = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
    var pcts = fiveElements.percentages;
    var html = '<div class="elements-bars">';
    order.forEach(function (el) {
      var val = pcts[el] || 0;
      html +=
        '<div class="element-row">' +
          '<div class="element-meta"><span class="element-dot ' + getElementClass(el) + '"></span><strong>' + el + '</strong><span class="mono">' + val + '%</span></div>' +
          '<div class="element-track"><div class="element-fill ' + getElementClass(el) + '" style="width:0%" data-target-width="' + val + '%"></div></div>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  function animateElements(containerEl) {
    if (!containerEl || typeof requestAnimationFrame === 'undefined') return;
    var fills = containerEl.querySelectorAll('.element-fill');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        fills.forEach(function (bar) {
          bar.style.width = bar.getAttribute('data-target-width') || '0%';
        });
      });
    });
  }

  var PUBLIC_TRACK_PAGES = {
    '/': true,
    '/relocation/': true,
    '/oracle/': true,
    '/guides/': true,
    '/sample/': true,
    '/submit-brief/': true,
    '/terms/': true,
    '/privacy/': true,
    '/refund/': true
  };

  function isAllowedPublicTrackPage(page) {
    return Boolean(PUBLIC_TRACK_PAGES[page] || /^\/guides\/[a-z0-9-]+\/$/.test(page));
  }

  function getReferrerBucket() {
    if (typeof document === 'undefined' || !document.referrer) return 'other';
    try {
      var refHost = new URL(document.referrer).hostname.toLowerCase();
      if (!refHost || refHost === window.location.hostname.toLowerCase()) return 'internal';
      if (refHost.indexOf('google.') !== -1) return 'google';
      if (refHost.indexOf('reddit.com') !== -1 || refHost.indexOf('redd.it') !== -1) return 'reddit';
      if (refHost === 't.co' || refHost.indexOf('twitter.com') !== -1 || refHost.indexOf('x.com') !== -1) return 'x';
      return 'other';
    } catch (e) {
      return 'other';
    }
  }

  function trackEvent(eventName, pagePath, metaVal, opts) {
    if (typeof window === 'undefined') return false;
    opts = opts || {};
    var host = (window.location && window.location.hostname ? window.location.hostname : '').toLowerCase();
    if (host && host !== 'saju.sorencraft.com' && host !== '127.0.0.1' && host !== 'localhost') {
      return false;
    }
    var page = pagePath || window.location.pathname || '/';
    if (!isAllowedPublicTrackPage(page)) return false;
    if (page.indexOf('/admin/') === 0 || page.indexOf('/my-reading/') === 0) return false;

    try {
      if (window.localStorage && window.localStorage.getItem('soren_ignore_track') === '1') {
        return false;
      }
    } catch (e) {}

    var cleanMeta = String(metaVal === undefined || metaVal === null ? '' : metaVal)
      .replace(/[^a-zA-Z0-9_.:/-]/g, '')
      .slice(0, 40);
    if (cleanMeta.indexOf('@') !== -1) return false;

    if (opts.dedupe !== false && typeof sessionStorage !== 'undefined') {
      var dedupeKey = 'soren_trk:' + page + ':' + eventName + ':' + cleanMeta;
      try {
        if (sessionStorage.getItem(dedupeKey) === '1') return false;
        sessionStorage.setItem(dedupeKey, '1');
      } catch (e) {}
    }

    var payload = JSON.stringify({
      event: eventName,
      page: page,
      meta: cleanMeta
    });

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        var blob = new Blob([payload], { type: 'application/json' });
        if (navigator.sendBeacon('/api/track', blob)) return true;
      }
    } catch (e) {}

    if (typeof fetch === 'function') {
      try {
        fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true
        }).catch(function () {});
        return true;
      } catch (e) {}
    }
    return false;
  }

  function initMobileNavDrawer() {
    if (typeof document === 'undefined') return;
    var toggleBtn = document.getElementById('mobile-menu-toggle');
    var drawer = document.getElementById('mobile-nav-drawer');
    if (!toggleBtn || !drawer || toggleBtn.dataset.wired === '1') return;
    toggleBtn.dataset.wired = '1';

    function setOpen(open) {
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggleBtn.textContent = open ? 'Close' : 'Menu';
      if (open) {
        drawer.removeAttribute('hidden');
        requestAnimationFrame(function () {
          drawer.classList.add('is-open');
        });
      } else {
        drawer.classList.remove('is-open');
        setTimeout(function () {
          if (!drawer.classList.contains('is-open')) {
            drawer.setAttribute('hidden', '');
          }
        }, 240);
      }
    }

    toggleBtn.addEventListener('click', function () {
      var isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggleBtn.focus();
      }
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initMobileNavDrawer);
    } else {
      initMobileNavDrawer();
    }
  }

  return {
    esc: esc,
    wordCount: wordCount,
    showToast: showToast,
    askInlineConfirm: askInlineConfirm,
    copyWithFeedback: copyWithFeedback,
    renderMarkdownSafe: renderMarkdownSafe,
    renderFourPillarsHtml: renderFourPillarsHtml,
    mountPillarInspector: mountPillarInspector,
    renderElementsHtml: renderElementsHtml,
    animateElements: animateElements,
    getReferrerBucket: getReferrerBucket,
    trackEvent: trackEvent
  };
});

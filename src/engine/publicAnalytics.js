(function () {
  'use strict';

  if (typeof window === 'undefined' || !window.SorenUI) return;
  var UI = window.SorenUI;
  var path = window.location.pathname || '/';

  // Hard guard: never execute public tracking or Clarity on private routes or preview deployments
  if (path.indexOf('/admin/') === 0 || path.indexOf('/my-reading/') === 0) {
    return;
  }

  var host = (window.location && window.location.hostname ? window.location.hostname : '').toLowerCase();
  var isProdHost = host === 'saju.sorencraft.com';
  var isLocalHost = host === '127.0.0.1' || host === 'localhost';
  if (!isProdHost && !isLocalHost) {
    return;
  }

  try {
    if (window.localStorage && window.localStorage.getItem('soren_ignore_track') === '1') {
      return;
    }
  } catch (e) {}

  // 1. Session entry event
  UI.trackEvent('visit_session', path, UI.getReferrerBucket());

  // 2. Engaged >=10s or >=25% scroll depth
  var engagedFired = false;
  function fireEngaged() {
    if (engagedFired) return;
    engagedFired = true;
    UI.trackEvent('engaged_10s', path, '');
  }
  setTimeout(fireEngaged, 10000);
  window.addEventListener('scroll', function () {
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    if (docH > 0 && (window.scrollY / docH) >= 0.25) {
      fireEngaged();
    }
  }, { passive: true });

  // 3. IntersectionObserver for #pricing and /sample/ Page 1 & Page 3
  if (typeof IntersectionObserver !== 'undefined') {
    var pricingEl = document.getElementById('pricing');
    if (pricingEl) {
      var pObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            UI.trackEvent('pricing_viewed', path, '');
            pObs.disconnect();
          }
        });
      }, { threshold: 0.05 });
      pObs.observe(pricingEl);
    }

    if (path === '/sample/') {
      var samplePages = document.getElementById('sample-pages');
      if (samplePages) {
        var checkSampleObs = function () {
          var articles = samplePages.querySelectorAll('article');
          if (articles.length >= 1) {
            var s1Obs = new IntersectionObserver(function (entries) {
              if (entries[0] && entries[0].isIntersecting) {
                UI.trackEvent('sample_viewed', '/sample/', 'page1');
                s1Obs.disconnect();
              }
            }, { threshold: 0.05 });
            s1Obs.observe(articles[0]);
          }
          if (articles.length >= 3) {
            var s3Obs = new IntersectionObserver(function (entries) {
              if (entries[0] && entries[0].isIntersecting) {
                UI.trackEvent('sample_completed', '/sample/', 'page3');
                s3Obs.disconnect();
              }
            }, { threshold: 0.25 });
            s3Obs.observe(articles[2]);
          }
        };
        setTimeout(checkSampleObs, 200);
      }
    }
  }

  // 4. Delegated click tracking for checkout & brief CTAs
  document.addEventListener('click', function (e) {
    var target = e.target && e.target.closest ? e.target.closest('a, button') : null;
    if (!target) return;

    var checkoutTier = target.getAttribute('data-checkout-tier');
    if (checkoutTier) {
      UI.trackEvent('checkout_clicked', path, checkoutTier, { dedupe: false });
      return;
    }
    var briefTier = target.getAttribute('data-brief-tier');
    if (briefTier) {
      UI.trackEvent('cta_to_brief_clicked', path, briefTier, { dedupe: false });
    }
  });

  // 5. Optional Microsoft Clarity injection (production public domain ONLY)
  var cfg = window.SorenCheckoutConfig && window.SorenCheckoutConfig.ANALYTICS_CONFIG;
  var clarityId = cfg && cfg.clarityId ? String(cfg.clarityId).trim() : '';
  if (isProdHost && clarityId && /^[a-zA-Z0-9_-]{4,32}$/.test(clarityId)) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r);
      t.async = 1;
      t.src = ['https://www.', 'clarity.ms', '/tag/'].join('') + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', clarityId);
  }
})();

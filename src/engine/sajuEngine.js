(function (root, factory) {
  var TrueSolarTime = root && root.SorenTrueSolarTime;
  var LunarLib = root && root.Solar ? root : null;
  if (typeof module !== 'undefined' && module.exports) {
    if (!TrueSolarTime) {
      try { TrueSolarTime = require('./trueSolarTime.js'); } catch (e) {}
    }
    if (!LunarLib) {
      try { LunarLib = require('../vendor/lunar.js'); } catch (e) {}
    }
  }
  var api = factory(TrueSolarTime, LunarLib, root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenSaju = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (TrueSolarTimeArg, LunarLibArg, rootScope) {
  'use strict';

  function resolveTrueSolar() {
    if (TrueSolarTimeArg) return TrueSolarTimeArg;
    if (rootScope && rootScope.SorenTrueSolarTime) return rootScope.SorenTrueSolarTime;
    if (typeof SorenTrueSolarTime !== 'undefined') return SorenTrueSolarTime;
    throw new Error('trueSolarTime.js must be loaded before sajuEngine.js');
  }

  function resolveLunar() {
    if (LunarLibArg && LunarLibArg.Solar) return LunarLibArg;
    if (rootScope && rootScope.Solar) return rootScope;
    if (typeof Solar !== 'undefined') return { Solar: Solar, Lunar: Lunar };
    if (typeof module !== 'undefined' && module.exports && module.exports.Solar) return module.exports;
    throw new Error('lunar.js must be loaded before sajuEngine.js');
  }

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var ELEMENT_INDEX = { Wood: 0, Fire: 1, Earth: 2, Metal: 3, Water: 4 };

  var STEM_META = {
    '甲': { element: 'Wood', polarity: 'Yang', pinyin: 'Jia', korean: 'Gap', label: 'Yang Wood' },
    '乙': { element: 'Wood', polarity: 'Yin', pinyin: 'Yi', korean: 'Eul', label: 'Yin Wood' },
    '丙': { element: 'Fire', polarity: 'Yang', pinyin: 'Bing', korean: 'Byeong', label: 'Yang Fire' },
    '丁': { element: 'Fire', polarity: 'Yin', pinyin: 'Ding', korean: 'Jeong', label: 'Yin Fire' },
    '戊': { element: 'Earth', polarity: 'Yang', pinyin: 'Wu', korean: 'Mu', label: 'Yang Earth' },
    '己': { element: 'Earth', polarity: 'Yin', pinyin: 'Ji', korean: 'Gi', label: 'Yin Earth' },
    '庚': { element: 'Metal', polarity: 'Yang', pinyin: 'Geng', korean: 'Gyeong', label: 'Yang Metal' },
    '辛': { element: 'Metal', polarity: 'Yin', pinyin: 'Xin', korean: 'Sin', label: 'Yin Metal' },
    '壬': { element: 'Water', polarity: 'Yang', pinyin: 'Ren', korean: 'Im', label: 'Yang Water' },
    '癸': { element: 'Water', polarity: 'Yin', pinyin: 'Gui', korean: 'Gye', label: 'Yin Water' }
  };

  var BRANCH_META = {
    '子': { element: 'Water', polarity: 'Yang', pinyin: 'Zi', korean: 'Ja', zodiac: 'Rat' },
    '丑': { element: 'Earth', polarity: 'Yin', pinyin: 'Chou', korean: 'Chuk', zodiac: 'Ox' },
    '寅': { element: 'Wood', polarity: 'Yang', pinyin: 'Yin', korean: 'In', zodiac: 'Tiger' },
    '卯': { element: 'Wood', polarity: 'Yin', pinyin: 'Mao', korean: 'Myo', zodiac: 'Rabbit' },
    '辰': { element: 'Earth', polarity: 'Yang', pinyin: 'Chen', korean: 'Jin', zodiac: 'Dragon' },
    '巳': { element: 'Fire', polarity: 'Yin', pinyin: 'Si', korean: 'Sa', zodiac: 'Snake' },
    '午': { element: 'Fire', polarity: 'Yang', pinyin: 'Wu', korean: 'O', zodiac: 'Horse' },
    '未': { element: 'Earth', polarity: 'Yin', pinyin: 'Wei', korean: 'Mi', zodiac: 'Goat' },
    '申': { element: 'Metal', polarity: 'Yang', pinyin: 'Shen', korean: 'Sin', zodiac: 'Monkey' },
    '酉': { element: 'Metal', polarity: 'Yin', pinyin: 'You', korean: 'Yu', zodiac: 'Rooster' },
    '戌': { element: 'Earth', polarity: 'Yang', pinyin: 'Xu', korean: 'Sul', zodiac: 'Dog' },
    '亥': { element: 'Water', polarity: 'Yin', pinyin: 'Hai', korean: 'Hae', zodiac: 'Pig' }
  };

  // Exact classical hidden stems (本气 / 中气 / 余气) aligned with lunar-javascript ZHI_HIDE_GAN
  var HIDDEN_STEMS_BY_BRANCH = {
    '子': ['癸'],
    '丑': ['己', '癸', '辛'],
    '寅': ['甲', '丙', '戊'],
    '卯': ['乙'],
    '辰': ['戊', '乙', '癸'],
    '巳': ['丙', '庚', '戊'],
    '午': ['丁', '己'],
    '未': ['己', '丁', '乙'],
    '申': ['庚', '壬', '戊'],
    '酉': ['辛'],
    '戌': ['戊', '辛', '丁'],
    '亥': ['壬', '甲']
  };

  var TEN_GOD_ENGLISH = {
    '日主': { en: 'Day Master', gloss: 'Core self, baseline temperament, and how you process pressure.' },
    '比肩': { en: 'Friend (Bi-gyeon)', gloss: 'Peers, independence, self-reliance, and shared goals.' },
    '劫财': { en: 'Rob Wealth (Geop-jae)', gloss: 'Competitive drive, shared resources, and bold boundary tests.' },
    '食神': { en: 'Eating God (Sik-sin)', gloss: 'Craftsmanship, steady creative output, and personal pacing.' },
    '伤官': { en: 'Hurting Officer (Sang-gwan)', gloss: 'Sharp expression, challenging convention, and visible talent.' },
    '偏财': { en: 'Indirect Wealth (Pyeon-jae)', gloss: 'Fluid opportunities, entrepreneurial risk, and broader logistics.' },
    '正财': { en: 'Direct Wealth (Jeong-jae)', gloss: 'Predictable salary, structured budgeting, and steady assets.' },
    '七杀': { en: 'Seven Killings (Chil-sal)', gloss: 'High-stakes pressure, decisive execution, and crisis grit.' },
    '正官': { en: 'Direct Officer (Jeong-gwan)', gloss: 'Governance, institutional rank, reputation, and clear rules.' },
    '偏印': { en: 'Indirect Resource (Pyeon-in)', gloss: 'Unconventional intuition, niche mastery, and solitude recharge.' },
    '正印': { en: 'Direct Resource (Jeong-in)', gloss: 'Formal learning, protective mentors, and steady recovery.' }
  };

  var PILLAR_LIFE_PALACES = {
    year: {
      title: 'Year Pillar (Roots & Early Environment)',
      range: 'Ages ~0–18 · Ancestral & Social Backdrop',
      meaning: 'Describes your family climate, earliest habits, and how distant networks or institutions first encounter you.'
    },
    month: {
      title: 'Month Pillar (Career & Outer Arena)',
      range: 'Ages ~19–35 · Work Structure & Authority',
      meaning: 'The strongest seasonal engine of the chart. Reveals work rhythm, management style, and external career pressure.'
    },
    day: {
      title: 'Day Pillar (Core Self & Partner Palace)',
      range: 'Ages ~36–55 · Identity & Intimate Partnership',
      meaning: 'The Upper Stem is your Day Master (core decision lens). The Lower Branch represents your domestic base and partner dynamics.'
    },
    hour: {
      title: 'Hour Pillar (Craft, Legacy & Private Bandwidth)',
      range: 'Ages ~56+ · Children, Side Projects & Inner Aspirations',
      meaning: 'Governs late-cycle outcomes, autonomous creative work, and private habits when nobody else is watching.'
    }
  };

  var FIVE_COMBINATIONS = {
    '甲己': 'Earth Transform Affinity (甲己合)',
    '己甲': 'Earth Transform Affinity (甲己合)',
    '乙庚': 'Metal Transform Affinity (乙庚合)',
    '庚乙': 'Metal Transform Affinity (乙庚合)',
    '丙辛': 'Water Transform Affinity (丙辛合)',
    '辛丙': 'Water Transform Affinity (丙辛合)',
    '丁壬': 'Wood Transform Affinity (丁壬合)',
    '壬丁': 'Wood Transform Affinity (丁壬合)',
    '戊癸': 'Fire Transform Affinity (戊癸合)',
    '癸戊': 'Fire Transform Affinity (戊癸合)'
  };

  var BRANCH_SIX_HARMONY = {
    '子丑': 'Six Harmony (子丑合)', '丑子': 'Six Harmony (子丑合)',
    '寅亥': 'Six Harmony (寅亥合)', '亥寅': 'Six Harmony (寅亥合)',
    '卯戌': 'Six Harmony (卯戌合)', '戌卯': 'Six Harmony (卯戌合)',
    '辰酉': 'Six Harmony (辰酉合)', '酉辰': 'Six Harmony (辰酉合)',
    '巳申': 'Six Harmony (巳申合)', '申巳': 'Six Harmony (巳申合)',
    '午未': 'Six Harmony (午未合)', '未午': 'Six Harmony (午未合)'
  };

  var BRANCH_CLASHES = {
    '子午': 'Six Clash (子午冲)', '午子': 'Six Clash (子午冲)',
    '丑未': 'Six Clash (丑未冲)', '未丑': 'Six Clash (丑未冲)',
    '寅申': 'Six Clash (寅申冲)', '申寅': 'Six Clash (寅申冲)',
    '卯酉': 'Six Clash (卯酉冲)', '酉卯': 'Six Clash (卯酉冲)',
    '辰戌': 'Six Clash (辰戌冲)', '戌辰': 'Six Clash (辰戌冲)',
    '巳亥': 'Six Clash (巳亥冲)', '亥巳': 'Six Clash (巳亥冲)'
  };

  var BRANCH_HARMS_PUNISH = {
    '午午': 'Self-Friction (午午自刑)',
    '辰辰': 'Self-Friction (辰辰自刑)',
    '酉酉': 'Self-Friction (酉酉自刑)',
    '亥亥': 'Self-Friction (亥亥自刑)',
    '子卯': 'Uncivil Tension (子卯相刑)', '卯子': 'Uncivil Tension (子卯相刑)',
    '子未': 'Six Harm (子未害)', '未子': 'Six Harm (子未害)',
    '丑午': 'Six Harm (丑午害)', '午丑': 'Six Harm (丑午害)',
    '寅巳': 'Six Harm (寅巳害)', '巳寅': 'Six Harm (寅巳害)',
    '卯辰': 'Six Harm (卯辰害)', '辰卯': 'Six Harm (卯辰害)',
    '申亥': 'Six Harm (申亥害)', '亥申': 'Six Harm (申亥害)',
    '酉戌': 'Six Harm (酉戌害)', '戌酉': 'Six Harm (酉戌害)'
  };

  function isValidGanZhi(gz) {
    if (!gz || typeof gz !== 'string') return false;
    var trimmed = gz.trim();
    if (trimmed.length !== 2) return false;
    return Boolean(STEM_META[trimmed[0]] && BRANCH_META[trimmed[1]]);
  }

  function computeTenGod(dayStem, targetStem) {
    var dMeta = STEM_META[dayStem];
    var tMeta = STEM_META[targetStem];
    if (!dMeta || !tMeta) return '';
    var dEl = ELEMENT_INDEX[dMeta.element];
    var tEl = ELEMENT_INDEX[tMeta.element];
    var diff = (tEl - dEl + 5) % 5;
    var samePol = dMeta.polarity === tMeta.polarity;
    if (diff === 0) return samePol ? '比肩' : '劫财';
    if (diff === 1) return samePol ? '食神' : '伤官';
    if (diff === 2) return samePol ? '偏财' : '正财';
    if (diff === 3) return samePol ? '七杀' : '正官';
    return samePol ? '偏印' : '正印';
  }

  function buildPillarObject(position, stem, branch, dayStem, opts) {
    opts = opts || {};
    var sMeta = STEM_META[stem];
    var bMeta = BRANCH_META[branch];
    var hiddenList = HIDDEN_STEMS_BY_BRANCH[branch] || [];
    var roleLabels = ['本气', '中气', '余气'];
    var hiddenDetailed = hiddenList.map(function (hStem, idx) {
      var tg = computeTenGod(dayStem, hStem);
      var tgInfo = TEN_GOD_ENGLISH[tg] || { en: tg, gloss: '' };
      return {
        stem: hStem,
        element: STEM_META[hStem].element,
        role: roleLabels[idx] || '余气',
        tenGod: tg,
        tenGodEn: tgInfo.en
      };
    });

    var stemTenGod = position === 'day' ? '日主' : computeTenGod(dayStem, stem);
    var stemTenGodInfo = TEN_GOD_ENGLISH[stemTenGod] || { en: stemTenGod, gloss: '' };
    var mainHidden = hiddenDetailed[0] || null;
    var palaceMeta = PILLAR_LIFE_PALACES[position];

    return {
      position: position,
      label: position.charAt(0).toUpperCase() + position.slice(1) + ' Pillar',
      palaceTitle: palaceMeta.title,
      palaceRange: palaceMeta.range,
      palaceMeaning: palaceMeta.meaning,
      stem: stem,
      branch: branch,
      ganZhi: stem + branch,
      stemElement: sMeta.element,
      branchElement: bMeta.element,
      stemPolarity: sMeta.polarity,
      romanized: sMeta.korean + '-' + bMeta.korean,
      pinyin: sMeta.pinyin + ' ' + bMeta.pinyin,
      zodiac: bMeta.zodiac,
      tenGod: stemTenGod,
      tenGodEn: stemTenGodInfo.en,
      tenGodGloss: stemTenGodInfo.gloss,
      branchMainTenGod: mainHidden ? mainHidden.tenGod : '',
      branchMainTenGodEn: mainHidden ? mainHidden.tenGodEn : '',
      hiddenStems: hiddenList.slice(),
      hiddenTenGods: hiddenDetailed,
      hiddenTenGodsSummary: hiddenDetailed.map(function (h) { return h.stem + '(' + h.tenGod + ')'; }).join('/'),
      isKnown: true,
      isOverridden: Boolean(opts.isOverridden),
      rescuedFromUnknown: Boolean(opts.rescuedFromUnknown)
    };
  }

  function applyManualOverrides(rawPillars, overrides, options) {
    overrides = overrides || {};
    options = options || {};
    var originalUnknownTime = Boolean(options.unknownTime);

    var keys = ['year', 'month', 'day', 'hour'];
    var activeSpecs = {};
    var hasOverrides = false;
    var effectiveUnknownTime = originalUnknownTime;
    var unknownTimeRescuedByOverride = false;

    keys.forEach(function (k) {
      var base = rawPillars[k];
      var overrideGz = overrides[k] && typeof overrides[k] === 'string' ? overrides[k].trim() : '';
      if (overrideGz && isValidGanZhi(overrideGz)) {
        hasOverrides = true;
        var rescued = k === 'hour' && originalUnknownTime;
        if (rescued) {
          effectiveUnknownTime = false;
          unknownTimeRescuedByOverride = true;
        }
        activeSpecs[k] = {
          stem: overrideGz[0],
          branch: overrideGz[1],
          isOverridden: true,
          rescuedFromUnknown: rescued
        };
      } else if (base && base.isKnown !== false && base.stem && base.branch) {
        activeSpecs[k] = {
          stem: base.stem,
          branch: base.branch,
          isOverridden: Boolean(base.isOverridden),
          rescuedFromUnknown: Boolean(base.rescuedFromUnknown)
        };
      } else {
        activeSpecs[k] = null;
      }
    });

    if (effectiveUnknownTime && !activeSpecs.hour) {
      activeSpecs.hour = null;
    }

    var finalDayStem = activeSpecs.day ? activeSpecs.day.stem : rawPillars.day.stem;
    var rebuilt = {};
    keys.forEach(function (k) {
      var spec = activeSpecs[k];
      if (!spec) {
        rebuilt[k] = null;
      } else {
        rebuilt[k] = buildPillarObject(k, spec.stem, spec.branch, finalDayStem, {
          isOverridden: spec.isOverridden,
          rescuedFromUnknown: spec.rescuedFromUnknown
        });
      }
    });

    return {
      pillars: rebuilt,
      finalDayStem: finalDayStem,
      effectiveUnknownTime: effectiveUnknownTime,
      unknownTimeRescuedByOverride: unknownTimeRescuedByOverride,
      hasOverrides: hasOverrides
    };
  }

  function computeFiveElements(pillars) {
    var scores = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
    var hiddenWeights = [0.7, 0.35, 0.2];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p || !p.isKnown) return;
      var stemWeight = k === 'day' ? 1.2 : 1.0;
      var branchBoost = k === 'month' ? 1.6 : 1.0;
      scores[p.stemElement] += stemWeight;
      p.hiddenTenGods.forEach(function (h, idx) {
        var w = (hiddenWeights[idx] || 0.2) * branchBoost;
        scores[h.element] += w;
      });
    });

    var total = 0;
    ELEMENTS.forEach(function (el) { total += scores[el]; });
    if (total <= 0) total = 1;

    var pcts = {};
    var running = 0;
    ELEMENTS.forEach(function (el, idx) {
      if (idx === ELEMENTS.length - 1) {
        pcts[el] = Math.max(0, 100 - running);
      } else {
        var v = Math.round((scores[el] / total) * 100);
        pcts[el] = v;
        running += v;
      }
    });

    return {
      raw: scores,
      percentages: pcts,
      dominant: ELEMENTS.slice().sort(function (a, b) { return pcts[b] - pcts[a]; })[0],
      lowest: ELEMENTS.slice().sort(function (a, b) { return pcts[a] - pcts[b]; })[0]
    };
  }

  function assessDayMasterBalance(pillars, fiveElements) {
    var dayPillar = pillars.day;
    var dayStem = dayPillar.stem;
    var dayEl = dayPillar.stemElement;
    var dIdx = ELEMENT_INDEX[dayEl];
    var resourceEl = ELEMENTS[(dIdx + 4) % 5];
    var outputEl = ELEMENTS[(dIdx + 1) % 5];
    var wealthEl = ELEMENTS[(dIdx + 2) % 5];
    var powerEl = ELEMENTS[(dIdx + 3) % 5];

    var pcts = fiveElements.percentages;
    var supportPct = (pcts[dayEl] || 0) + (pcts[resourceEl] || 0);
    var monthEl = pillars.month ? pillars.month.branchElement : dayEl;
    var monthSupportBonus = (monthEl === dayEl || monthEl === resourceEl) ? 10 : -4;
    var effectiveSupport = supportPct + monthSupportBonus;

    var strength = 'Balanced';
    var favorable = [];
    var unfavorable = [];
    var summary = '';

    if (effectiveSupport >= 52) {
      strength = 'Strong';
      favorable = [wealthEl, outputEl, powerEl];
      unfavorable = [dayEl, resourceEl];
      summary = 'Your ' + dayEl + ' Day Master carries ample support (' + supportPct + '% Companion + Resource). Channels that vent, structure, or test energy (' + outputEl + ', ' + wealthEl + ', ' + powerEl + ') bring clarity and traction.';
    } else if (effectiveSupport <= 36) {
      strength = 'Weak';
      favorable = [resourceEl, dayEl];
      unfavorable = [outputEl, wealthEl, powerEl];
      summary = 'Your ' + dayEl + ' Day Master faces heavier external output/demand (' + supportPct + '% Companion + Resource). Grounding routines, steady recovery, and mentorship (' + resourceEl + ', ' + dayEl + ') protect sustainability.';
    } else {
      strength = 'Balanced';
      favorable = [fiveElements.lowest, resourceEl];
      if (favorable[0] === favorable[1]) favorable = [fiveElements.lowest, outputEl];
      unfavorable = [fiveElements.dominant];
      summary = 'Your ' + dayEl + ' Day Master sits in a workable middle range (' + supportPct + '% Companion + Resource). Look toward balancing your lightest element (' + fiveElements.lowest + ') while avoiding excess ' + fiveElements.dominant + '.';
    }

    return {
      dayStem: dayStem,
      dayElement: dayEl,
      resourceElement: resourceEl,
      outputElement: outputEl,
      wealthElement: wealthEl,
      powerElement: powerEl,
      strength: strength,
      supportPct: supportPct,
      favorableElements: favorable,
      unfavorableElements: unfavorable,
      summary: summary
    };
  }

  function calculateSajuChart(input) {
    var TrueSolarTime = resolveTrueSolar();
    var LunarLib = resolveLunar();

    var year = Number(input.year);
    var month = Number(input.month);
    var day = Number(input.day);
    var hour = input.hour === undefined || input.hour === null || input.hour === '' ? 12 : Number(input.hour);
    var minute = input.minute === undefined || input.minute === null || input.minute === '' ? 0 : Number(input.minute);
    var lng = Number(input.lng || 0);
    var tzOffsetHours = Number(input.tzOffsetHours || 0);
    var dstOffsetHours = Number(input.dstOffsetHours || 0);
    var unknownTime = Boolean(input.unknownTime);
    var useTrueSolar = input.useTrueSolar !== false;
    var ratHourSect = Number(input.ratHourSect) === 1 ? 1 : 2;
    var gender = input.gender === 'male' ? 'male' : 'female';
    var manualOverrides = input.manualOverrides || {};

    var tst = TrueSolarTime.calculateTrueSolarTime({
      year: year,
      month: month,
      day: day,
      hour: hour,
      minute: minute,
      lng: lng,
      tzOffsetHours: tzOffsetHours,
      dstOffsetHours: dstOffsetHours,
      unknownTime: unknownTime,
      useTrueSolar: useTrueSolar
    });

    var calcDt = unknownTime
      ? { year: year, month: month, day: day, hour: 12, minute: 0 }
      : tst.solarDate;

    var solar = LunarLib.Solar.fromYmdHms(calcDt.year, calcDt.month, calcDt.day, calcDt.hour, calcDt.minute, 0);
    var lunar = solar.getLunar();
    var ec = lunar.getEightChar();
    ec.setSect(ratHourSect);

    var rawPillars = {
      year: { stem: ec.getYearGan(), branch: ec.getYearZhi(), isKnown: true },
      month: { stem: ec.getMonthGan(), branch: ec.getMonthZhi(), isKnown: true },
      day: { stem: ec.getDayGan(), branch: ec.getDayZhi(), isKnown: true },
      hour: unknownTime ? null : { stem: ec.getTimeGan(), branch: ec.getTimeZhi(), isKnown: true }
    };

    var overrideResult = applyManualOverrides(rawPillars, manualOverrides, {
      unknownTime: unknownTime
    });

    var pillars = overrideResult.pillars;
    var fiveElements = computeFiveElements(pillars);
    var dayMasterBalance = assessDayMasterBalance(pillars, fiveElements);

    // Ten-year Daeun timeline via lunar-javascript
    var yun = ec.getYun(gender === 'male' ? 1 : 0);
    var rawDaYun = yun.getDaYun() || [];
    var daeun = [];
    for (var i = 0; i < rawDaYun.length; i++) {
      var gz = rawDaYun[i].getGanZhi();
      if (!gz || gz.length !== 2) continue;
      daeun.push({
        startYear: rawDaYun[i].getStartYear(),
        endYear: rawDaYun[i].getEndYear(),
        startAge: rawDaYun[i].getStartAge(),
        ganZhi: gz,
        stem: gz[0],
        branch: gz[1],
        stemElement: STEM_META[gz[0]] ? STEM_META[gz[0]].element : '',
        branchElement: BRANCH_META[gz[1]] ? BRANCH_META[gz[1]].element : '',
        stemTenGod: computeTenGod(overrideResult.finalDayStem, gz[0])
      });
    }

    // 2026 Bing-Wu & 2027 Ding-Wei annual flow context
    var annual2026 = buildAnnualFlow(2026, '丙', '午', pillars, overrideResult.finalDayStem);
    var annual2027 = buildAnnualFlow(2027, '丁', '未', pillars, overrideResult.finalDayStem);

    var jieQiTable = lunar.getJieQiTable ? lunar.getJieQiTable() : {};
    var liChunObj = jieQiTable['立春'];
    var liChunStr = liChunObj && liChunObj.toYmdHms ? liChunObj.toYmdHms() : '';

    var pillarString = ['year', 'month', 'day', 'hour'].map(function (k) {
      return pillars[k] ? pillars[k].ganZhi : '??';
    }).join(' · ');

    return {
      input: {
        year: year,
        month: month,
        day: day,
        hour: unknownTime ? null : hour,
        minute: unknownTime ? null : minute,
        lng: lng,
        tzOffsetHours: tzOffsetHours,
        dstOffsetHours: dstOffsetHours,
        unknownTime: unknownTime,
        effectiveUnknownTime: overrideResult.effectiveUnknownTime,
        unknownTimeRescuedByOverride: overrideResult.unknownTimeRescuedByOverride,
        hasManualOverrides: overrideResult.hasOverrides,
        useTrueSolar: useTrueSolar,
        ratHourSect: ratHourSect,
        gender: gender,
        cityName: input.cityName || ''
      },
      trueSolar: tst,
      pillars: pillars,
      pillarString: pillarString,
      fiveElements: fiveElements,
      dayMasterBalance: dayMasterBalance,
      daeun: daeun.slice(0, 8),
      annualFlows: { 2026: annual2026, 2027: annual2027 },
      jieQiInfo: {
        currentJieQi: lunar.getJieQi ? lunar.getJieQi() : '',
        liChunTime: liChunStr
      }
    };
  }

  function buildAnnualFlow(yearNum, stem, branch, pillars, dayStem) {
    var stemMeta = STEM_META[stem];
    var branchMeta = BRANCH_META[branch];
    var tg = computeTenGod(dayStem, stem);
    var tgInfo = TEN_GOD_ENGLISH[tg] || { en: tg };
    var notes = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      var stemCombo = FIVE_COMBINATIONS[p.stem + stem];
      if (stemCombo) notes.push(k.toUpperCase() + ' stem ' + stemCombo);
      var bHarmony = BRANCH_SIX_HARMONY[p.branch + branch];
      if (bHarmony) notes.push(k.toUpperCase() + ' branch ' + bHarmony);
      var bClash = BRANCH_CLASHES[p.branch + branch];
      if (bClash) notes.push(k.toUpperCase() + ' branch ' + bClash);
      var bHarm = BRANCH_HARMS_PUNISH[p.branch + branch];
      if (bHarm) notes.push(k.toUpperCase() + ' branch ' + bHarm);
    });
    return {
      year: yearNum,
      ganZhi: stem + branch,
      stemElement: stemMeta.element,
      branchElement: branchMeta.element,
      romanized: stemMeta.korean + '-' + branchMeta.korean,
      tenGod: tg,
      tenGodEn: tgInfo.en,
      interactions: notes.length ? notes : ['No major natal branch clash or direct stem fusion; operates cleanly through elemental balance.']
    };
  }

  function compareCharts(chartA, chartB) {
    var dayA = chartA.pillars.day;
    var dayB = chartB.pillars.day;

    var score = 62;
    var stemPair = dayA.stem + dayB.stem;
    var stemRelation = FIVE_COMBINATIONS[stemPair] || 'Independent Day Master cadence';
    if (FIVE_COMBINATIONS[stemPair]) score += 16;

    var branchPair = dayA.branch + dayB.branch;
    var branchRelation = 'Neutral domestic pacing';
    if (BRANCH_SIX_HARMONY[branchPair]) {
      branchRelation = BRANCH_SIX_HARMONY[branchPair];
      score += 14;
    } else if (BRANCH_CLASHES[branchPair]) {
      branchRelation = BRANCH_CLASHES[branchPair];
      score -= 10;
    } else if (BRANCH_HARMS_PUNISH[branchPair]) {
      branchRelation = BRANCH_HARMS_PUNISH[branchPair];
      score -= 6;
    }

    // Elemental complementarity checks
    var pctA = chartA.fiveElements.percentages;
    var pctB = chartB.fiveElements.percentages;
    var complements = [];

    chartA.dayMasterBalance.favorableElements.forEach(function (el) {
      if ((pctB[el] || 0) >= 24) {
        score += 5;
        complements.push('Person B brings ' + (pctB[el] || 0) + '% ' + el + ', reinforcing Person A\'s favorable ' + el + ' balance.');
      }
    });
    chartB.dayMasterBalance.favorableElements.forEach(function (el) {
      if ((pctA[el] || 0) >= 24) {
        score += 5;
        complements.push('Person A carries ' + (pctA[el] || 0) + '% ' + el + ', supporting Person B\'s favorable ' + el + ' margin.');
      }
    });

    if (!complements.length) {
      complements.push('Neither chart relies solely on one extreme element; focus on transparent communication agreements and realistic workload splits.');
    }

    score = Math.max(30, Math.min(96, score));

    return {
      resonanceScore: score,
      dayStemRelation: stemRelation,
      dayBranchRelation: branchRelation,
      elementComplements: complements,
      summary: 'Person A (' + dayA.ganZhi + ' ' + dayA.stemElement + ') & Person B (' + dayB.ganZhi + ' ' + dayB.stemElement + ') score ' + score + '/100 on structural resonance (' + stemRelation + '; ' + branchRelation + ').'
    };
  }

  return {
    STEMS: STEMS,
    BRANCHES: BRANCHES,
    ELEMENTS: ELEMENTS,
    STEM_META: STEM_META,
    BRANCH_META: BRANCH_META,
    HIDDEN_STEMS_BY_BRANCH: HIDDEN_STEMS_BY_BRANCH,
    TEN_GOD_ENGLISH: TEN_GOD_ENGLISH,
    PILLAR_LIFE_PALACES: PILLAR_LIFE_PALACES,
    isValidGanZhi: isValidGanZhi,
    computeTenGod: computeTenGod,
    applyManualOverrides: applyManualOverrides,
    computeFiveElements: computeFiveElements,
    assessDayMasterBalance: assessDayMasterBalance,
    calculateSajuChart: calculateSajuChart,
    compareCharts: compareCharts
  };
});

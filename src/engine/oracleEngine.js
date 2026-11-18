(function (root, factory) {
  var Hexagrams = root && root.SorenHexagrams;
  if (typeof module !== 'undefined' && module.exports && !Hexagrams) {
    try { Hexagrams = require('../data/hexagrams64.js'); } catch (e) {}
  }
  var api = factory(Hexagrams, root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenOracle = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (HexArg, rootScope) {
  'use strict';

  function resolveHex() {
    if (HexArg) return HexArg;
    if (rootScope && rootScope.SorenHexagrams) return rootScope.SorenHexagrams;
    if (typeof SorenHexagrams !== 'undefined') return SorenHexagrams;
    throw new Error('hexagrams64.js must be loaded before oracleEngine.js');
  }

  var ELEMENT_ORDER = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

  var BRANCH_ELEMENT = {
    '子': 'Water', '丑': 'Earth', '寅': 'Wood', '卯': 'Wood',
    '辰': 'Earth', '巳': 'Fire', '午': 'Fire', '未': 'Earth',
    '申': 'Metal', '酉': 'Metal', '戌': 'Earth', '亥': 'Water'
  };

  var SIX_SPIRITS = [
    '青龙 · Azure Dragon',
    '朱雀 · Vermilion Bird',
    '勾陈 · Hooked Snake',
    '腾蛇 · Coiled Serpent',
    '白虎 · White Tiger',
    '玄武 · Dark Tortoise'
  ];

  var DAY_STEM_SPIRIT_OFFSET = {
    '甲': 0, '乙': 0,
    '丙': 1, '丁': 1,
    '戊': 2,
    '己': 3,
    '庚': 4, '辛': 4,
    '壬': 5, '癸': 5
  };

  function getSixRelative(palaceElement, lineElement) {
    var pIdx = ELEMENT_ORDER.indexOf(palaceElement);
    var lIdx = ELEMENT_ORDER.indexOf(lineElement);
    var diff = (lIdx - pIdx + 5) % 5;
    if (diff === 0) return '兄弟 · Siblings/Peers';
    if (diff === 1) return '子孙 · Output/Craft';
    if (diff === 2) return '妻财 · Wealth/Resources';
    if (diff === 3) return '官鬼 · Authority/Pressure';
    return '父母 · Mentors/Docs';
  }

  function flipBit(c) {
    return c === '1' ? '0' : '1';
  }

  function castIChingCoins(lines, question, options) {
    var Hex = resolveHex();
    options = options || {};
    if (!Array.isArray(lines) || lines.length !== 6) {
      throw new Error('Exactly 6 coin toss lines are required.');
    }

    var normalized = lines.map(function (v) {
      var n = Number(v);
      if ([6, 7, 8, 9].indexOf(n) === -1) {
        throw new Error('Each line value must be 6, 7, 8, or 9.');
      }
      return n;
    });

    var baseBits = '';
    var changedBits = '';
    var movingLines = [];

    normalized.forEach(function (val, idx) {
      var isYang = val === 7 || val === 9;
      var isMoving = val === 6 || val === 9;
      var baseChar = isYang ? '1' : '0';
      baseBits += baseChar;
      changedBits += isMoving ? flipBit(baseChar) : baseChar;
      if (isMoving) movingLines.push(idx + 1);
    });

    var baseHex = Hex.getByBits(baseBits);
    var changedHex = Hex.getByBits(changedBits);

    var dayStem = options.dayStem && DAY_STEM_SPIRIT_OFFSET[options.dayStem] !== undefined ? options.dayStem : '甲';
    var spiritOffset = DAY_STEM_SPIRIT_OFFSET[dayStem] || 0;

    var lowerBranches = baseHex.lower.innerBranches;
    var upperBranches = baseHex.upper.outerBranches;
    var allBranches = lowerBranches.concat(upperBranches);

    var linesDetailed = normalized.map(function (val, idx) {
      var lineNum = idx + 1;
      var branch = allBranches[idx];
      var branchEl = BRANCH_ELEMENT[branch];
      var relative = getSixRelative(baseHex.palaceElement, branchEl);
      var spirit = SIX_SPIRITS[(spiritOffset + idx) % 6];
      var isMoving = val === 6 || val === 9;
      var typeLabel = val === 6 ? 'Old Yin (× Moving)' : val === 7 ? 'Young Yang (Static)' : val === 8 ? 'Young Yin (Static)' : 'Old Yang (○ Moving)';
      return {
        lineNumber: lineNum,
        coinSum: val,
        polarity: (val === 7 || val === 9) ? 'Yang' : 'Yin',
        isMoving: isMoving,
        typeLabel: typeLabel,
        branch: branch,
        branchElement: branchEl,
        sixRelative: relative,
        sixSpirit: spirit,
        isWorld: lineNum === baseHex.worldLine,
        isResponse: lineNum === baseHex.responseLine
      };
    });

    return {
      method: 'iching',
      question: String(question || '').trim(),
      lines: normalized,
      baseBits: baseBits,
      changedBits: changedBits,
      movingLines: movingLines,
      hasMovingLines: movingLines.length > 0,
      baseHexagram: baseHex,
      changedHexagram: movingLines.length > 0 ? changedHex : null,
      dayStemUsed: dayStem,
      linesDetailed: linesDetailed
    };
  }

  function evaluateTiYong(tiElement, yongElement) {
    var tIdx = ELEMENT_ORDER.indexOf(tiElement);
    var yIdx = ELEMENT_ORDER.indexOf(yongElement);
    var diff = (yIdx - tIdx + 5) % 5;
    if (diff === 4) {
      return {
        code: 'yong_generates_ti',
        chinese: '用生体',
        label: 'External Generates Host (用生体)',
        omikujiRank: '大吉 Daikichi (Great Clarity)',
        tone: 'favorable',
        explanation: 'External conditions (' + yongElement + ') nourish and reinforce your core stance (' + tiElement + '). Tailwinds favor thoughtful initiative.'
      };
    }
    if (diff === 0) {
      return {
        code: 'peer_harmony',
        chinese: '比和',
        label: 'Mutual Resonance (比和)',
        omikujiRank: '中吉 Chukichi (Steady Harmony)',
        tone: 'favorable',
        explanation: 'Both Host (' + tiElement + ') and External (' + yongElement + ') share the same element, supporting collaborative pacing and honest terms.'
      };
    }
    if (diff === 2) {
      return {
        code: 'ti_controls_yong',
        chinese: '体克用',
        label: 'Host Governs External (体克用)',
        omikujiRank: '吉 Kichi (Earned Traction)',
        tone: 'neutral',
        explanation: 'Your stance (' + tiElement + ') can shape external circumstances (' + yongElement + '), though steady diligence is needed to land results.'
      };
    }
    if (diff === 1) {
      return {
        code: 'ti_generates_yong',
        chinese: '体生用',
        label: 'Host Invests into External (体生用)',
        omikujiRank: '小吉 Shokichi (Mindful Outflow)',
        tone: 'caution',
        explanation: 'You expend energy (' + tiElement + ' -> ' + yongElement + '). Make sure time, rent, or effort outlay comes with concrete written safeguards.'
      };
    }
    return {
      code: 'yong_controls_ti',
      chinese: '用克体',
      label: 'External Pressures Host (用克体)',
      omikujiRank: '末吉 Suekichi (Guardrails Needed)',
      tone: 'warning',
      explanation: 'External friction (' + yongElement + ' pressing ' + tiElement + ') signals elevated resistance; trim downside exposure and negotiate terms carefully.'
    };
  }

  function castMeihuaOmikuji(n1, n2, n3, question) {
    var Hex = resolveHex();
    var a = Math.max(1, Math.floor(Math.abs(Number(n1) || 1)));
    var b = Math.max(1, Math.floor(Math.abs(Number(n2) || 1)));
    var c = Math.max(1, Math.floor(Math.abs(Number(n3) || 1)));

    var upperIdx = ((a - 1) % 8) + 1;
    var lowerIdx = ((b - 1) % 8) + 1;
    var movingLine = ((a + b + c - 1) % 6) + 1;

    var upperTri = Hex.getTrigram(upperIdx);
    var lowerTri = Hex.getTrigram(lowerIdx);

    var baseBits = lowerTri.bits + upperTri.bits;
    var nuclearLowerBits = baseBits.slice(1, 4);
    var nuclearUpperBits = baseBits.slice(2, 5);
    var nuclearBits = nuclearLowerBits + nuclearUpperBits;

    var changedArr = baseBits.split('');
    changedArr[movingLine - 1] = flipBit(changedArr[movingLine - 1]);
    var changedBits = changedArr.join('');

    var baseHex = Hex.getByBits(baseBits);
    var nuclearHex = Hex.getByBits(nuclearBits);
    var changedHex = Hex.getByBits(changedBits);

    var tiTrigram = movingLine <= 3 ? upperTri : lowerTri;
    var yongTrigram = movingLine <= 3 ? lowerTri : upperTri;
    var tiPosition = movingLine <= 3 ? 'Upper Trigram (Static Host)' : 'Lower Trigram (Static Host)';
    var yongPosition = movingLine <= 3 ? 'Lower Trigram (Moving External)' : 'Upper Trigram (Moving External)';

    var relation = evaluateTiYong(tiTrigram.element, yongTrigram.element);

    return {
      method: 'meihua',
      question: String(question || '').trim(),
      numbers: [a, b, c],
      arithmetic: {
        upperFormula: a + ' mod 8 -> ' + upperIdx + ' (' + upperTri.hanzi + ' ' + upperTri.pinyin + ' · ' + upperTri.element + ')',
        lowerFormula: b + ' mod 8 -> ' + lowerIdx + ' (' + lowerTri.hanzi + ' ' + lowerTri.pinyin + ' · ' + lowerTri.element + ')',
        movingFormula: '(' + a + ' + ' + b + ' + ' + c + ') mod 6 -> Line ' + movingLine
      },
      movingLine: movingLine,
      baseHexagram: baseHex,
      nuclearHexagram: nuclearHex,
      changedHexagram: changedHex,
      tiTrigram: tiTrigram,
      yongTrigram: yongTrigram,
      tiPosition: tiPosition,
      yongPosition: yongPosition,
      relation: relation
    };
  }

  return {
    SIX_SPIRITS: SIX_SPIRITS,
    getSixRelative: getSixRelative,
    castIChingCoins: castIChingCoins,
    castMeihuaOmikuji: castMeihuaOmikuji
  };
});

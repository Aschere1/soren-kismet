(function (root, factory) {
  var LunarLib = root && root.Solar ? root : null;
  if (typeof module !== 'undefined' && module.exports && !LunarLib) {
    try { LunarLib = require('../vendor/lunar.js'); } catch (e) {}
  }
  var api = factory(LunarLib, root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenNineStarKi = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (LunarLibArg, rootScope) {
  'use strict';

  function resolveLunar() {
    if (LunarLibArg && LunarLibArg.Solar) return LunarLibArg;
    if (rootScope && rootScope.Solar) return rootScope;
    if (typeof Solar !== 'undefined') return { Solar: Solar, Lunar: Lunar };
    if (typeof module !== 'undefined' && module.exports && module.exports.Solar) return module.exports;
    throw new Error('lunar.js must be loaded before nineStarKiEngine.js');
  }

  var STARS = {
    1: { id: 1, hanzi: '一白', name: '1 White Water (Ichihaku)', element: 'Water', trigram: 'Kan' },
    2: { id: 2, hanzi: '二黑', name: '2 Black Earth (Jikoku)', element: 'Earth', trigram: 'Kun' },
    3: { id: 3, hanzi: '三碧', name: '3 Jade Wood (Sanpeki)', element: 'Wood', trigram: 'Zhen' },
    4: { id: 4, hanzi: '四绿', name: '4 Green Wood (Shiroku)', element: 'Wood', trigram: 'Xun' },
    5: { id: 5, hanzi: '五黄', name: '5 Yellow Earth (Goou)', element: 'Earth', trigram: 'Center' },
    6: { id: 6, hanzi: '六白', name: '6 White Metal (Roppaku)', element: 'Metal', trigram: 'Qian' },
    7: { id: 7, hanzi: '七赤', name: '7 Red Metal (Shichiseki)', element: 'Metal', trigram: 'Dui' },
    8: { id: 8, hanzi: '八白', name: '8 White Earth (Happaku)', element: 'Earth', trigram: 'Gen' },
    9: { id: 9, hanzi: '九紫', name: '9 Purple Fire (Kyushi)', element: 'Fire', trigram: 'Li' }
  };

  // Base Lo Shu palace positions for the 8 cardinal/intercardinal directions
  // When Center = 5: S=9, SW=2, W=7, NW=6, N=1, NE=8, E=3, SE=4
  var BASE_PALACES = {
    N: 1,
    SW: 2,
    E: 3,
    SE: 4,
    Center: 5,
    NW: 6,
    W: 7,
    NE: 8,
    S: 9
  };

  var OPPOSITE_DIR = {
    N: 'S', S: 'N',
    E: 'W', W: 'E',
    NE: 'SW', SW: 'NE',
    NW: 'SE', SE: 'NW',
    Center: 'Center'
  };

  function wrapStar(n) {
    return ((n - 1) % 9 + 9) % 9 + 1;
  }

  function parseYmdHmsToUtcMs(str) {
    // Expected format "YYYY-MM-DD HH:MM:SS"
    var m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(String(str || ''));
    if (!m) return null;
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6]));
  }

  function getLiChunUtcMs(year) {
    var LunarLib = resolveLunar();
    // Query June 15 of the target year so lunar.getJieQiTable() returns that solar year's 立春
    var midSolar = LunarLib.Solar.fromYmdHms(year, 6, 15, 12, 0, 0);
    var table = midSolar.getLunar().getJieQiTable();
    var lc = table['立春'];
    if (!lc) return Date.UTC(year, 1, 4, 0, 0, 0);
    var parsed = parseYmdHmsToUtcMs(lc.toYmdHms());
    return parsed !== null ? parsed : Date.UTC(year, 1, 4, 0, 0, 0);
  }

  function getStarForYear(effectiveYear) {
    var rem = effectiveYear % 9 || 9;
    return wrapStar(11 - rem);
  }

  function calculatePrincipalStar(input) {
    var year = Number(input.year);
    var month = Number(input.month);
    var day = Number(input.day);
    var hour = input.hour === undefined || input.hour === null ? 12 : Number(input.hour);
    var minute = input.minute === undefined || input.minute === null ? 0 : Number(input.minute);

    var birthMs = Date.UTC(year, month - 1, day, hour, minute, 0);
    var liChunMs = getLiChunUtcMs(year);
    var effectiveYear = birthMs < liChunMs ? year - 1 : year;
    var starNum = getStarForYear(effectiveYear);

    return {
      effectiveYear: effectiveYear,
      beforeLiChun: birthMs < liChunMs,
      starNumber: starNum,
      star: STARS[starNum]
    };
  }

  function getAnnualBoard(targetYear, honmeiStarNum) {
    var centerStar = getStarForYear(Number(targetYear));
    var shift = centerStar - 5;
    var sectors = {};
    var goouDir = null;
    var ankenDir = null;
    var honmeiDir = null;
    var honmeiTekiDir = null;

    Object.keys(BASE_PALACES).forEach(function (dir) {
      var starId = wrapStar(BASE_PALACES[dir] + shift);
      sectors[dir] = {
        direction: dir,
        starNumber: starId,
        star: STARS[starId],
        warnings: [],
        favorable: false
      };
      if (dir !== 'Center') {
        if (starId === 5) goouDir = dir;
        if (honmeiStarNum && starId === honmeiStarNum) honmeiDir = dir;
      }
    });

    if (goouDir) {
      ankenDir = OPPOSITE_DIR[goouDir];
      sectors[goouDir].warnings.push('Goou-Satsu (五黄煞 · 5 Yellow)');
      sectors[ankenDir].warnings.push('Anken-Satsu (暗剑煞 · Dark Sword)');
    }
    if (honmeiDir) {
      honmeiTekiDir = OPPOSITE_DIR[honmeiDir];
      sectors[honmeiDir].warnings.push('Honmeisatsu (本命杀)');
      sectors[honmeiTekiDir].warnings.push('Honmei-Tekisatsu (本命的杀)');
    }

    var elCycle = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
    var userEl = honmeiStarNum ? STARS[honmeiStarNum].element : null;
    Object.keys(sectors).forEach(function (dir) {
      if (dir === 'Center') return;
      var s = sectors[dir];
      if (s.warnings.length === 0 && userEl) {
        var uIdx = elCycle.indexOf(userEl);
        var sIdx = elCycle.indexOf(s.star.element);
        if (s.star.element === userEl || (sIdx + 1) % 5 === uIdx || (uIdx + 1) % 5 === sIdx) {
          s.favorable = true;
        }
      }
    });

    return {
      targetYear: Number(targetYear),
      centerStarNumber: centerStar,
      centerStar: STARS[centerStar],
      sectors: sectors,
      goouDir: goouDir,
      ankenDir: ankenDir,
      honmeiDir: honmeiDir,
      honmeiTekiDir: honmeiTekiDir
    };
  }

  return {
    STARS: STARS,
    BASE_PALACES: BASE_PALACES,
    OPPOSITE_DIR: OPPOSITE_DIR,
    getStarForYear: getStarForYear,
    calculatePrincipalStar: calculatePrincipalStar,
    getAnnualBoard: getAnnualBoard
  };
});

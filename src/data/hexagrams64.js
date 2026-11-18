(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenHexagrams = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Early Heaven (XianTian) numbers 1..8, bits ordered bottom-to-top (L1, L2, L3)
  var BAGUA = {
    1: { id: 1, key: 'qian', hanzi: '乾', pinyin: 'Qian', english: 'Heaven', element: 'Metal', bits: '111', innerBranches: ['子', '寅', '辰'], outerBranches: ['午', '申', '戌'] },
    2: { id: 2, key: 'dui', hanzi: '兑', pinyin: 'Dui', english: 'Lake', element: 'Metal', bits: '110', innerBranches: ['巳', '卯', '丑'], outerBranches: ['亥', '酉', '未'] },
    3: { id: 3, key: 'li', hanzi: '离', pinyin: 'Li', english: 'Fire', element: 'Fire', bits: '101', innerBranches: ['卯', '丑', '亥'], outerBranches: ['酉', '未', '巳'] },
    4: { id: 4, key: 'zhen', hanzi: '震', pinyin: 'Zhen', english: 'Thunder', element: 'Wood', bits: '100', innerBranches: ['子', '寅', '辰'], outerBranches: ['午', '申', '戌'] },
    5: { id: 5, key: 'xun', hanzi: '巽', pinyin: 'Xun', english: 'Wind', element: 'Wood', bits: '011', innerBranches: ['丑', '亥', '酉'], outerBranches: ['未', '巳', '卯'] },
    6: { id: 6, key: 'kan', hanzi: '坎', pinyin: 'Kan', english: 'Water', element: 'Water', bits: '010', innerBranches: ['寅', '辰', '午'], outerBranches: ['申', '戌', '子'] },
    7: { id: 7, key: 'gen', hanzi: '艮', pinyin: 'Gen', english: 'Mountain', element: 'Earth', bits: '001', innerBranches: ['辰', '午', '申'], outerBranches: ['戌', '子', '寅'] },
    8: { id: 8, key: 'kun', hanzi: '坤', pinyin: 'Kun', english: 'Earth', element: 'Earth', bits: '000', innerBranches: ['未', '巳', '卯'], outerBranches: ['丑', '亥', '酉'] }
  };

  var BAGUA_BY_BITS = {};
  Object.keys(BAGUA).forEach(function (k) {
    BAGUA_BY_BITS[BAGUA[k].bits] = BAGUA[k];
  });

  // [number, hanzi, pinyin, english, upperId, lowerId, summary, prompt]
  var RAW_HEXAGRAMS = [
    [1, '乾', 'Qian', 'Creative Initiative', 1, 1, 'Focused vitality is high, yet sustained strength requires pacing and clear boundaries rather than brute force.', 'Where does your initiative need structure before you accelerate?'],
    [2, '坤', 'Kun', 'Receptive Grounding', 8, 8, 'Real leverage now comes from steady responsiveness, gathering verified facts, and supporting existing foundations.', 'What signals from your environment deserve listening before deciding?'],
    [3, '屯', 'Zhun', 'Initial Sprouting', 6, 4, 'Early-stage friction is normal when organizing a new chapter; recruit trustworthy allies and sequence one step at a time.', 'Which single bottleneck needs clearing before scaling effort?'],
    [4, '蒙', 'Meng', 'Disciplined Inquiry', 7, 6, 'Clarity matures through honest questions and structured mentorship rather than rushing toward premature certainty.', 'What assumption have you left unexamined in this choice?'],
    [5, '需', 'Xu', 'Prepared Waiting', 6, 1, 'Conditions are still ripening; use the interval to refine readiness, cash buffers, and documentation.', 'How can you strengthen your position while timing catches up?'],
    [6, '讼', 'Song', 'Measured Conflict', 1, 6, 'Competing interests risk escalating into costly friction; aim for mediated boundaries and written clarity.', 'Is winning an argument worth the hidden relationship or time cost?'],
    [7, '师', 'Shi', 'Organized Leadership', 8, 6, 'Complex logistics demand clear roles, disciplined resource allocation, and steady accountability.', 'Who holds explicit responsibility for each moving part?'],
    [8, '比', 'Bi', 'Cohesive Alliance', 6, 8, 'Lasting alignment forms around shared principles and transparent expectations rather than convenience alone.', 'Do both parties agree on what fairness looks like six months in?'],
    [9, '小畜', 'Xiao Chu', 'Quiet Accumulation', 5, 1, 'Progress occurs through modest, compounding adjustments while larger structural forces remain in flux.', 'Which small daily habit or negotiation term makes the biggest difference?'],
    [10, '履', 'Lv', 'Careful Footing', 1, 2, 'Navigating high-stakes dynamics succeeds through composure, courtesy, and strict attention to protocol.', 'Where does tone matter as much as the underlying numbers?'],
    [11, '泰', 'Tai', 'Harmonious Exchange', 8, 1, 'Communication flows smoothly between planning and execution; lock in durable routines while goodwill is high.', 'How can you convert current momentum into lasting stability?'],
    [12, '否', 'Pi', 'Temporary Deadlock', 1, 8, 'Misaligned incentives block direct traction; conserve energy, trim overhead, and avoid forcing an unready deal.', 'What can be paused cleanly until better alignment returns?'],
    [13, '同人', 'Tong Ren', 'Open Fellowship', 1, 3, 'Transparent purpose attracts capable partners outside narrow circles; keep criteria merit-based.', 'Are you collaborating out of shared standards or familiarity?'],
    [14, '大有', 'Da You', 'Stewarded Abundance', 3, 1, 'Strong capability brings visibility and resources; pair confidence with humility and disciplined oversight.', 'What safeguard keeps abundance from turning into overextension?'],
    [15, '谦', 'Qian', 'Grounded Modesty', 8, 7, 'Understated competence removes unnecessary resistance and lets practical results speak without ego.', 'Where would letting go of status earn you better terms?'],
    [16, '豫', 'Yu', 'Resonant Readiness', 4, 8, 'Enthusiasm opens doors when anchored by contingency plans rather than optimism alone.', 'What is your fallback if early excitement cools off?'],
    [17, '随', 'Sui', 'Adaptive Alignment', 2, 4, 'Flexibility beats rigid insistence when facts change; follow what proves workable while honoring core values.', 'Which part of your original plan is worth updating today?'],
    [18, '蛊', 'Gu', 'Repairing Neglect', 7, 5, 'Accumulated clutter or unspoken tension asks for patient cleanup, root-cause fixes, and clear reset rules.', 'What overdue maintenance have you been deferring?'],
    [19, '临', 'Lin', 'Steady Approach', 8, 2, 'Growing engagement brings opportunity alongside future responsibility; build capacity before peak load arrives.', 'How will your schedule hold up if volume doubles in eight months?'],
    [20, '观', 'Guan', 'Calm Observation', 5, 8, 'Step back to see the wider pattern before committing; inspect behaviors rather than promises.', 'What pattern becomes obvious when you zoom out one level?'],
    [21, '噬嗑', 'Shi He', 'Decisive Resolution', 3, 4, 'A clear obstacle blocks progress and requires direct, principled enforcement of boundaries or contract terms.', 'Which unresolved issue needs a clear yes-or-no conversation?'],
    [22, '贲', 'Bi', 'Refined Form', 7, 3, 'Presentation and clarity polish an existing strength, though substance must still anchor style.', 'Are you refining the packaging or fixing the core mechanics?'],
    [23, '剥', 'Bo', 'Pruning Excess', 7, 8, 'Outworn structures are shedding weight; protect essential reserves and refrain from risky expansion.', 'What non-essential commitment should you release now?'],
    [24, '复', 'Fu', 'Quiet Renewal', 8, 4, 'A fresh cycle begins gently; protect tender early progress with rest and simple consistency.', 'What one foundational routine deserves a clean restart?'],
    [25, '无妄', 'Wu Wang', 'Unforced Sincerity', 1, 4, 'Act from grounded honesty without contrived maneuvering, yet still double-check practical risks.', 'Are your motives clear even if the outcome takes longer?'],
    [26, '大畜', 'Da Chu', 'Deep Restraint', 7, 1, 'Holding back major moves while building mastery and capital creates disproportionate readiness later.', 'What skill or reserve are you quietly compounding right now?'],
    [27, '颐', 'Yi', 'Mindful Nourishment', 7, 4, 'Examine what inputs—sleep, mentors, cash flow, commitments—genuinely sustain you versus what drains you.', 'Which daily input restores your judgment rather than depleting it?'],
    [28, '大过', 'Da Guo', 'Critical Load', 2, 5, 'Structural weight exceeds normal framing; relieve pressure quickly or reinforce weak supports before proceeding.', 'Where is your schedule or budget carrying unsustainable tension?'],
    [29, '坎', 'Kan', 'Navigating Deep Water', 6, 6, 'Repeated complexity demands steady nerves, strict risk controls, and moving carefully through proven channels.', 'What single safety check prevents a cascading mistake here?'],
    [30, '离', 'Li', 'Clear Illumination', 3, 3, 'Dependence on clean criteria and steady attention brings discernment; avoid burning energy on distractions.', 'What needs to be written down in plain language right now?'],
    [31, '咸', 'Xian', 'Mutual Resonance', 2, 7, 'Genuine attraction and receptivity open dialogue; stay patient so warmth translates into verifiable trust.', 'Is chemistry matched by shared practical habits?'],
    [32, '恒', 'Heng', 'Durable Rhythm', 4, 5, 'Consistency outperforms intensity; choose terms and routines you can comfortably maintain over years.', 'Would this choice still feel sustainable in year three?'],
    [33, '遁', 'Dun', 'Strategic Retreat', 1, 7, 'Stepping back early from unfavorable terrain preserves leverage, calm, and optionality for better ground.', 'What polite exit protects your long-term bandwidth?'],
    [34, '大壮', 'Da Zhuang', 'Disciplined Momentum', 4, 1, 'Abundant drive needs ethical restraint and pacing so force does not outrun precision.', 'Where could pushing harder create avoidable pushback?'],
    [35, '晋', 'Jin', 'Steady Advancement', 3, 8, 'Clear contribution earns visible recognition; stay collaborative as responsibilities expand.', 'How can you make your work unmistakably legible to decision-makers?'],
    [36, '明夷', 'Ming Yi', 'Guarded Clarity', 8, 3, 'In a noisy or unsupportive setting, keep inner clarity steady, protect sensitive plans, and operate discreetly.', 'Which plans are best kept private until finalized?'],
    [37, '家人', 'Jia Ren', 'Household Order', 5, 3, 'Inner alignment—home budget, caregiving logistics, clear domestic roles—stabilizes outer ambition.', 'Does your daily home structure actually support this move?'],
    [38, '睽', 'Kui', 'Divergent Perspectives', 3, 2, 'Different priorities prevent full merger right now; cooperate cleanly on narrow shared ground.', 'Can you collaborate on one small scope without forcing total agreement?'],
    [39, '蹇', 'Jian', 'Constructive Detour', 6, 7, 'Direct advance meets structural resistance; pause, seek seasoned counsel, and build strength on side routes.', 'What alternative route bypasses the current bottleneck?'],
    [40, '解', 'Xie', 'Unknotting Tension', 4, 6, 'Pressure begins lifting; settle minor loose ends quickly and return promptly to normal rhythm.', 'What lingering obligation can you resolve cleanly this week?'],
    [41, '损', 'Sun', 'Focused Simplification', 7, 2, 'Trimming non-essential vanity or cost frees real energy for what truly moves the needle.', 'What expense or obligation can you consciously trim for clarity?'],
    [42, '益', 'Yi', 'Generous Expansion', 5, 4, 'Favorable tailwinds reward timely reinvestment into capability, shared upside, and decisive execution.', 'Where does adding resources now multiply long-term value?'],
    [43, '夬', 'Guai', 'Candid Breakthrough', 2, 1, 'An ambiguous issue is ripe for transparent resolution; speak firmly without needlessly burning bridges.', 'What truth needs to be stated calmly and unambiguously?'],
    [44, '姤', 'Gou', 'Unexpected Encounter', 1, 5, 'A compelling new variable enters unexpectedly; inspect its true foundation before giving it long-term space.', 'Is this sudden opening aligned with your core guardrails?'],
    [45, '萃', 'Cui', 'Focused Gathering', 2, 8, 'Resources and people converge around a clear center; prepare contingency governance before pooling assets.', 'What written rules protect everyone once resources combine?'],
    [46, '升', 'Sheng', 'Gradual Ascent', 8, 5, 'Patient, step-by-step climbing builds durable elevation; honor small milestones rather than skipping rungs.', 'What is the very next concrete step on solid footing?'],
    [47, '困', 'Kun', 'Constrained Reserves', 2, 6, 'Tight bandwidth or cash limits chatter; rely on quiet integrity, lean budgeting, and selective communication.', 'What must be protected while bandwidth is temporarily tight?'],
    [48, '井', 'Jing', 'Reliable Source', 6, 5, 'Maintain the core craft, pipeline, or support system that everyone quietly depends upon.', 'Is the underlying system clean and well-maintained?'],
    [49, '革', 'Ge', 'Deliberate Reinvention', 2, 3, 'Old arrangements no longer fit current reality; change decisively only once alternatives are fully prepared.', 'Have you validated the new structure before dismantling the old?'],
    [50, '鼎', 'Ding', 'Refined Synthesis', 3, 5, 'Diverse ingredients combine into stable, high-craft value when handled with care and proper timing.', 'What distinct strengths are you integrating into one offering?'],
    [51, '震', 'Zhen', 'Wake-Up Shock', 4, 4, 'A sudden shift startles routine, yet composed checking reveals what remains intact and actionable.', 'Once initial surprise settles, what concrete fact actually changed?'],
    [52, '艮', 'Gen', 'Stillness & Boundary', 7, 7, 'Stopping cleanly at the right boundary prevents noisy overreaction and restores calm judgment.', 'Where is pausing the wisest active move available?'],
    [53, '渐', 'Jian (Gradual)', 'Measured Progression', 5, 7, 'Stepwise, unhurried sequencing builds trust and durability—especially across relocation or partnership commitments.', 'Are you honoring each stage instead of skipping directly to the finish?'],
    [54, '归妹', 'Gui Mei', 'Secondary Position', 4, 2, 'Entering an already-fixed arrangement limits autonomy; verify terms and expectations before signing on.', 'Are you accepting unfavorable constraints just to move faster?'],
    [55, '丰', 'Feng', 'Peak Fullness', 4, 3, 'Activity and visibility reach peak daylight; manage scheduling carefully before fatigue sets in after noon.', 'How do you keep clarity intact when everything happens at once?'],
    [56, '旅', 'Lv (Traveler)', 'Careful Sojourning', 3, 7, 'In unfamiliar territory, travel light, respect local norms, and double-check every logistical detail.', 'What local constraint in this new setting deserves extra homework?'],
    [57, '巽', 'Xun', 'Persistent Penetration', 5, 5, 'Gentle, repeated follow-through shapes outcomes more reliably than one dramatic push.', 'Where does patient, clear follow-up win over confrontation?'],
    [58, '兑', 'Dui', 'Candid Dialogue', 2, 2, 'Shared clarity and constructive morale grow when conversation stays honest rather than merely agreeable.', 'Are people smiling in agreement or genuinely aligned on details?'],
    [59, '涣', 'Huan', 'Dissolving Stagnation', 5, 6, 'Disperse rigid bottlenecks through fresh air, mobility, and shared purpose across silos.', 'What artificial wall can be lowered to restore movement?'],
    [60, '节', 'Jie', 'Workable Limits', 6, 2, 'Sustainable boundaries protect freedom; avoid rules so harsh they cannot be lived with long-term.', 'Which guardrail keeps you healthy without creating resentment?'],
    [61, '中孚', 'Zhong Fu', 'Inner Trust', 5, 2, 'Credibility comes from alignment between spoken intent, private priorities, and observable follow-through.', 'Do your calendar and budget match what you say matters most?'],
    [62, '小过', 'Xiao Guo', 'Small Adjustments', 4, 7, 'High-altitude ambition can wait; keep close to ground-level logistics, modest targets, and conservative margins.', 'What tiny conservative tweak protects downside right now?'],
    [63, '既济', 'Ji Ji', 'After Completion', 6, 3, 'Things fit cleanly for now, yet order requires ongoing vigilance so complacency does not erode gains.', 'Which maintenance check keeps a good setup from drifting?'],
    [64, '未济', 'Wei Ji', 'Before Crossing', 3, 6, 'Transition is nearly complete, not finished; keep attention sharp until every final step lands cleanly.', 'What final 10% detail still needs careful crossing?']
  ];

  // Compute Jing Fang 8-Palace & World/Response (世/应) mathematically
  // Compare Lower (bits 0..2) and Upper (bits 3..5) against each pure palace P (bits p0,p1,p2)
  function flipBitChar(c) {
    return c === '1' ? '0' : '1';
  }

  function buildPalaceLookup() {
    var map = {};
    Object.keys(BAGUA).forEach(function (pid) {
      var p = BAGUA[pid];
      var b = p.bits.split(''); // [L1, L2, L3]
      // Helper to assemble 6-bit string from 6-element boolean flip mask
      function makeHexBits(flipMask) {
        var res = '';
        for (var i = 0; i < 6; i++) {
          var baseChar = b[i % 3];
          res += flipMask[i] ? flipBitChar(baseChar) : baseChar;
        }
        return res;
      }

      var generations = [
        { gen: 0, label: 'Pure Palace (本宫)', world: 6, response: 3, mask: [0, 0, 0, 0, 0, 0] },
        { gen: 1, label: '1st Gen (一世)', world: 1, response: 4, mask: [1, 0, 0, 0, 0, 0] },
        { gen: 2, label: '2nd Gen (二世)', world: 2, response: 5, mask: [1, 1, 0, 0, 0, 0] },
        { gen: 3, label: '3rd Gen (三世)', world: 3, response: 6, mask: [1, 1, 1, 0, 0, 0] },
        { gen: 4, label: '4th Gen (四世)', world: 4, response: 1, mask: [1, 1, 1, 1, 0, 0] },
        { gen: 5, label: '5th Gen (五世)', world: 5, response: 2, mask: [1, 1, 1, 1, 1, 0] },
        { gen: 6, label: 'Wandering Soul (游魂)', world: 4, response: 1, mask: [1, 1, 1, 0, 1, 0] },
        { gen: 7, label: 'Returning Soul (归魂)', world: 3, response: 6, mask: [0, 0, 0, 0, 1, 0] }
      ];

      generations.forEach(function (g) {
        var hexBits = makeHexBits(g.mask);
        map[hexBits] = {
          palaceId: p.id,
          palaceHanzi: p.hanzi,
          palacePinyin: p.pinyin,
          palaceElement: p.element,
          generation: g.gen,
          generationLabel: g.label,
          worldLine: g.world,
          responseLine: g.response
        };
      });
    });
    return map;
  }

  var PALACE_MAP = buildPalaceLookup();
  var HEXAGRAMS_BY_BITS = {};
  var HEXAGRAMS_BY_NUMBER = {};
  var HEXAGRAMS_LIST = [];

  RAW_HEXAGRAMS.forEach(function (row) {
    var num = row[0];
    var upper = BAGUA[row[4]];
    var lower = BAGUA[row[5]];
    var bits = lower.bits + upper.bits;
    var palaceMeta = PALACE_MAP[bits];
    var obj = {
      number: num,
      hanzi: row[1],
      pinyin: row[2],
      english: row[3],
      name: row[2] + ' · ' + row[3],
      upperId: upper.id,
      lowerId: lower.id,
      upper: upper,
      lower: lower,
      bits: bits,
      palaceId: palaceMeta.palaceId,
      palaceHanzi: palaceMeta.palaceHanzi,
      palacePinyin: palaceMeta.palacePinyin,
      palaceElement: palaceMeta.palaceElement,
      generationLabel: palaceMeta.generationLabel,
      worldLine: palaceMeta.worldLine,
      responseLine: palaceMeta.responseLine,
      judgmentSummary: row[6],
      actionPrompt: row[7]
    };
    HEXAGRAMS_BY_BITS[bits] = obj;
    HEXAGRAMS_BY_NUMBER[num] = obj;
    HEXAGRAMS_LIST.push(obj);
  });

  function getByBits(bits) {
    return HEXAGRAMS_BY_BITS[bits] || null;
  }

  function getByNumber(num) {
    return HEXAGRAMS_BY_NUMBER[Number(num)] || null;
  }

  function getTrigram(id) {
    return BAGUA[Number(id)] || null;
  }

  return {
    BAGUA: BAGUA,
    BAGUA_BY_BITS: BAGUA_BY_BITS,
    HEXAGRAMS_LIST: HEXAGRAMS_LIST,
    HEXAGRAMS_BY_BITS: HEXAGRAMS_BY_BITS,
    HEXAGRAMS_BY_NUMBER: HEXAGRAMS_BY_NUMBER,
    getByBits: getByBits,
    getByNumber: getByNumber,
    getTrigram: getTrigram
  };
});

(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenSampleDossiers = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ELENA_SAMPLE = {
    id: 'elena-chicago-austin-2026',
    title: 'Chicago vs. Austin Job Offer — Elena (Fictional Sample Dossier)',
    subtitle: 'Byeong-Hwa (丙火) Chart Weighing a $2,100 Rent Cap, 4-Day Heat Commute, and Aging Parent Care',
    tier: 'Saju Decision & City Comparison Dossier ($14.90)',
    fictionalDisclosure: '100% fictional client scenario demonstrating how Soren combines verified Four Pillars calibration with real-world budget, commute, and family constraints.',
    subject: {
      name: 'Elena (Fictional Client)',
      birthDate: '1994-03-21',
      birthClock: '20:00',
      birthDisplay: 'Born March 21, 1994 at 20:00 Local Clock (Age 32 in 2026)',
      birthCity: 'Evanston / Chicago Metro, IL',
      pillarsText: '甲戌 · 丁卯 · 丙午 · 戊戌',
      dayMaster: '丙火 (Byeong-Hwa · Yang Fire)',
      annualFlow: '2026 丙午 (Double Fire · Intense Output & Peer Competition)',
      constraints: [
        'Strict $2,100/month all-in housing & rent cap (including utilities/parking)',
        'Austin offer requires 4 days/week car commute in Texas summer heat vs. Chicago 2-day hybrid transit corridor',
        'Aging parents reside 45 minutes outside Chicago in northern Illinois and need monthly weekend check-ins'
      ],
      milestones: [
        {
          year: '2020 (庚子 · Gyeong-Ja · Metal over Water)',
          event: 'Transferred to a transit-accessible product operations team and earned a calm, steady promotion.',
          calibrationTakeaway: 'Verifies that cooling Metal and Water phases clarify judgment and stabilize stamina for this Fire-heavy chart.'
        },
        {
          year: '2023 (癸卯 · Gye-Myo · Wood feeding Fire)',
          event: 'Took on overlapping launches alongside a tiring cross-town commute, hitting physical burnout by autumn.',
          calibrationTakeaway: 'Confirms excess Wood feeding Fire plus long daily transit friction rapidly drains recovery margins.'
        }
      ]
    },
    pages: [
      {
        pageNumber: 1,
        heading: 'Page 1 · Direct Answer & Real-World Guardrails',
        bottomLine: 'Choose the Chicago 2-day hybrid offer—even though the Austin base salary looks $9,000 higher on paper—unless the Austin employer puts remote flexibility and a relocation/housing stipend in writing.',
        summaryParagraphs: [
          'At first glance, Austin scores strongly on headline tech momentum and nominal tax savings. Yet once your real constraints ($2,100 monthly housing ceiling, 4-day car commuting in prolonged heat, and 45-minute proximity to your aging parents in Illinois) are laid beside your chart mechanics, the apparent $9,000 headline lead reverses cleanly.',
          'Your chart carries bright 丙午 (Yang Fire over Yang Fire Horse) sitting next to 卯 Wood and flanked by two dry 戌 Earth storage pillars (甲戌 · 丁卯 · 丙午 · 戊戌). With 2026 arriving as a 丙午 (Byeong-O) doubling year, external intensity, heat, and output pressure are already elevated. In practical terms, your margin comes from cooling structure (Metal clarity + Water recovery + transit predictability), not adding four extra days of highway heat.'
        ]
      },
      {
        pageNumber: 2,
        heading: 'Page 2 · Chart Calibration & 4-Dimension Decision Matrix',
        calibrationNotes: 'March 21, 1994 at 20:00 Local Clock places birth prior to 1994 US Daylight Saving Time (which started April 3, 1994), yielding True Solar Time ~20:02 in Chicago and confirming the 戊戌 (Earth Dog) Hour Pillar. Your 2020 (庚子 Metal-Water) promotion and 2023 (癸卯 Wood-Fire) burnout align tightly with this calibrated natal balance.',
        matrix: [
          {
            dimension: '1. Financial Margin ($2,100 Rent Cap)',
            chicago: 'Older 1-bed units near CTA rail lines hold near $1,850–$2,050 without mandatory car insurance/fuel escalation.',
            austin: 'Modern complex + AC utility spikes + car note/insurance near office corridors press total monthly outlay past $2,350.',
            edge: 'Chicago'
          },
          {
            dimension: '2. Commute & 2026 Burnout Risk',
            chicago: '2-day hybrid transit leaves 3 quiet deep-work mornings and preserves Lake Michigan cooling Water rhythm.',
            austin: '4-day solo highway driving in 38°C summers replicates the exact 2023 Wood-Fire depletion pattern.',
            edge: 'Chicago'
          },
          {
            dimension: '3. Caregiving & Family Proximity',
            chicago: '45-minute drive lets you handle parental check-ins on ordinary Saturdays without flight overhead.',
            austin: 'Every family urgency triggers $450+ last-minute airfare, PTO burn, and split focus.',
            edge: 'Chicago'
          },
          {
            dimension: '4. 2026–2027 Career Pacing',
            chicago: 'Steady Metal-Water operational anchor keeps credibility intact during 2026 丙午 peak noise.',
            austin: 'High-visibility sprint looks exciting in Q2, but risks Q3–Q4 scope creep unless staffing is written down.',
            edge: 'Chicago (unless terms revised)'
          }
        ]
      },
      {
        pageNumber: 3,
        heading: 'Page 3 · Three Verifiable Actions Before Signing & Clarification Scope',
        actions: [
          {
            title: '1. Request Written Hybrid & Bandwidth Clarity First',
            detail: 'Before declining Austin outright, ask the Austin recruiter in writing if the role can convert to 2-day hybrid after a 90-day onboarding window plus a $4,500 relocation adjustment. If the answer is a flat no, you decline with clean data instead of lingering regret.'
          },
          {
            title: '2. Run the Chicago Total-Cost Sheet Against $2,100',
            detail: 'Price two concrete apartments within a 12-minute walk of your Chicago transit line (factoring winter heating and CTA pass) and verify your net monthly savings rate beats Austin after car insurance, gas, and quarterly Illinois flights.'
          },
          {
            title: '3. Protect Two Recovery Blocks During Q2–Q3 2026',
            detail: 'Because 2026 丙午 doubles your natal Day Pillar intensity, schedule hard stop-times two evenings a week and lock quarterly medical/errand days for your parents onto the calendar before summer sprints begin.'
          }
        ],
        scopeFootnote: 'Included Clarification Scope: This $14.90 Decision & City Comparison Dossier includes 2 focused follow-up rounds within 14 calendar days (up to 250 words each) to test revised offer numbers or lease options on these two paths.'
      }
    ]
  };

  return {
    ELENA_SAMPLE: ELENA_SAMPLE
  };
});

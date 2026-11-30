#!/usr/bin/env python3
"""
Automated verification suite for Soren Saju & Oracle Lab (V2.0):
1. JS Math, Calendar, Great-Circle Map & Override Rescue/Recalculation (node or macOS jsc)
2. Full-Stack SQLite Backend Lifecycle, Fail-Closed Security & $6.90 Add-On Closed Loop
3. Static ./dist/ Compliance, Button Privacy, Zero-Alert/Confirm, Legal >=600 Words & V2 Hardware Audit
"""

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
JSC_PATH = Path("/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc")

sys.path.insert(0, str(ROOT / "scripts"))
from local_server import SorenLocalBackend  # noqa: E402


def assert_true(cond, msg):
    if not cond:
        raise AssertionError(f"ASSERTION FAILED: {msg}")


def find_js_runtime():
    node = shutil.which("node")
    if node:
        return ("node", node)
    if JSC_PATH.exists():
        return ("jsc", str(JSC_PATH))
    raise RuntimeError("Neither node nor macOS jsc found.")


def run_js_engine_tests():
    kind, bin_path = find_js_runtime()
    print(f"[1/3] Running JS Engine & Math Verification via {kind} ({bin_path})...")

    js_script = f"""
var ROOT = {json.dumps(str(ROOT))};
if (typeof load === 'function') {{
  var window = this;
  var global = this;
  var module = {{ exports: {{}} }};
  var exports = module.exports;
  load(ROOT + '/src/vendor/lunar.js');
  var LunarExports = module.exports;
  globalThis.Solar = LunarExports.Solar;
  globalThis.Lunar = LunarExports.Lunar;
  load(ROOT + '/src/data/checkoutConfig.js');
  load(ROOT + '/src/data/citiesRelocation60.js');
  load(ROOT + '/src/data/hexagrams64.js');
  load(ROOT + '/src/data/sampleDossiers.js');
  load(ROOT + '/src/engine/trueSolarTime.js');
  load(ROOT + '/src/engine/sajuEngine.js');
  load(ROOT + '/src/engine/nineStarKiEngine.js');
  load(ROOT + '/src/engine/cityCompareEngine.js');
  load(ROOT + '/src/engine/oracleEngine.js');
  load(ROOT + '/src/engine/readingCode.js');
  load(ROOT + '/src/engine/promptRedactor.js');
}} else {{
  var LunarExports = require(ROOT + '/src/vendor/lunar.js');
  globalThis.Solar = LunarExports.Solar;
  globalThis.Lunar = LunarExports.Lunar;
  globalThis.SorenCheckoutConfig = require(ROOT + '/src/data/checkoutConfig.js');
  globalThis.SorenCities = require(ROOT + '/src/data/citiesRelocation60.js');
  globalThis.SorenHexagrams = require(ROOT + '/src/data/hexagrams64.js');
  globalThis.SorenSampleDossiers = require(ROOT + '/src/data/sampleDossiers.js');
  globalThis.SorenTrueSolarTime = require(ROOT + '/src/engine/trueSolarTime.js');
  globalThis.SorenSaju = require(ROOT + '/src/engine/sajuEngine.js');
  globalThis.SorenNineStarKi = require(ROOT + '/src/engine/nineStarKiEngine.js');
  globalThis.SorenCityCompare = require(ROOT + '/src/engine/cityCompareEngine.js');
  globalThis.SorenOracle = require(ROOT + '/src/engine/oracleEngine.js');
  globalThis.SorenReadingCode = require(ROOT + '/src/engine/readingCode.js');
  globalThis.SorenPromptRedactor = require(ROOT + '/src/engine/promptRedactor.js');
}}

function ok(cond, msg) {{
  if (!cond) throw new Error('JS TEST FAILED: ' + msg);
}}

// 1. LiChun boundary
var preChart = SorenSaju.calculateSajuChart({{ year: 2026, month: 2, day: 3, hour: 18, minute: 0, lng: 120, tzOffsetHours: 8 }});
var postChart = SorenSaju.calculateSajuChart({{ year: 2026, month: 2, day: 5, hour: 10, minute: 0, lng: 120, tzOffsetHours: 8 }});
var nsPre = SorenNineStarKi.calculatePrincipalStar({{ year: 2026, month: 2, day: 3, hour: 18, minute: 0 }});
var nsPost = SorenNineStarKi.calculatePrincipalStar({{ year: 2026, month: 2, day: 5, hour: 10, minute: 0 }});
ok(preChart.pillars.year.ganZhi === '乙巳', 'Pre-LiChun year should be 乙巳');
ok(postChart.pillars.year.ganZhi === '丙午', 'Post-LiChun year should be 丙午');
ok(nsPre.starNumber === 2 && nsPre.star.hanzi === '二黑', 'Pre-LiChun Nine Star should be 二黑');
ok(nsPost.starNumber === 1 && nsPost.star.hanzi === '一白', 'Post-LiChun Nine Star should be 一白');

// 2. True Solar Time & Sect 1 vs Sect 2 rollover
var urumqi = SorenSaju.calculateSajuChart({{ year: 1998, month: 5, day: 15, hour: 23, minute: 15, lng: 87.6168, tzOffsetHours: 8, ratHourSect: 2 }});
var tokyo2 = SorenSaju.calculateSajuChart({{ year: 1998, month: 5, day: 15, hour: 23, minute: 15, lng: 139.6503, tzOffsetHours: 9, ratHourSect: 2 }});
var tokyo1 = SorenSaju.calculateSajuChart({{ year: 1998, month: 5, day: 15, hour: 23, minute: 15, lng: 139.6503, tzOffsetHours: 9, ratHourSect: 1 }});
ok(urumqi.pillars.hour.branch === '亥', 'Urumqi 23:15 TST must fall back to 亥 hour');
ok(tokyo2.pillars.day.ganZhi === '壬戌' && tokyo2.pillars.hour.ganZhi === '壬子', 'Tokyo Sect 2 should be 壬戌 day / 壬子 hour');
ok(tokyo1.pillars.day.ganZhi === '癸亥' && tokyo1.pillars.hour.ganZhi === '壬子', 'Tokyo Sect 1 should advance day to 癸亥');

// 3. Unknown Time honesty + Elena March 21 1994 20:00 verification
var unk = SorenSaju.calculateSajuChart({{ year: 1994, month: 3, day: 21, unknownTime: true, lng: -87.6298, tzOffsetHours: -6 }});
ok(unk.pillars.hour === null && unk.input.effectiveUnknownTime === true, 'Unknown time must omit hour pillar');

var elena = SorenSaju.calculateSajuChart({{ year: 1994, month: 3, day: 21, hour: 20, minute: 0, lng: -87.6298, tzOffsetHours: -6 }});
ok(elena.pillarString === '甲戌 · 丁卯 · 丙午 · 戊戌', 'Elena 1994-03-21 20:00 must be 甲戌 · 丁卯 · 丙午 · 戊戌, got ' + elena.pillarString);

// 4. manualOverrides rescue + full Ten Gods & Hidden Stems recomputation
var rescued = SorenSaju.calculateSajuChart({{
  year: 1994, month: 3, day: 21, unknownTime: true, lng: -87.6298, tzOffsetHours: -6,
  manualOverrides: {{ day: '甲子', hour: '戊戌' }}
}});
ok(rescued.pillars.hour !== null, 'Rescued hour pillar must not be null');
ok(rescued.pillars.hour.ganZhi === '戊戌', 'Rescued hour ganZhi must be 戊戌');
ok(rescued.pillars.hour.tenGod === '偏财', 'Rescued hour tenGod relative to 甲 day stem must be 偏财, got ' + rescued.pillars.hour.tenGod);
ok(rescued.pillars.hour.hiddenTenGodsSummary === '戊(偏财)/辛(正官)/丁(伤官)', 'Hidden ten gods mismatch: ' + rescued.pillars.hour.hiddenTenGodsSummary);
ok(rescued.input.unknownTimeRescuedByOverride === true && rescued.input.effectiveUnknownTime === false, 'Rescued flags must update');

// 5. Cities count + Great Circle dateline split + City Compare
ok(SorenCities.CITIES.length === 60, 'Expected 60 cities, got ' + SorenCities.CITIES.length);
var seoul = SorenCities.getCityById('seoul');
var chicago = SorenCities.getCityById('chicago');
var austin = SorenCities.getCityById('austin');
var gc = SorenCityCompare.computeGreatCirclePoints(seoul.lat, seoul.lng, chicago.lat, chicago.lng, 28);
ok(gc.crossesDateline === true && gc.segments.length === 2, 'Seoul->Chicago must split cleanly across Pacific dateline');
gc.segments.forEach(function(seg) {{
  seg.forEach(function(pt) {{
    ok(!isNaN(pt.lat) && !isNaN(pt.lng), 'Great-circle point has NaN');
  }});
}});
var cmp = SorenCityCompare.compareCities({{ chart: elena, originCity: seoul, cityA: chicago, cityB: austin, targetYear: 2026 }});
ok(!isNaN(cmp.cityA.compositeScore) && !isNaN(cmp.cityB.compositeScore), 'City scores must be numbers');

// 6. Oracle: Meihua (10,15,8) + Najia I Ching
ok(SorenHexagrams.HEXAGRAMS_LIST.length === 64, 'Must have all 64 hexagrams');
var mh = SorenOracle.castMeihuaOmikuji(10, 15, 8, 'Offer check');
ok(mh.baseHexagram.upper.hanzi === '兑' && mh.baseHexagram.lower.hanzi === '艮', 'Meihua (10,15,8) must be 兑上艮下');
ok(mh.movingLine === 3 && mh.relation.chinese === '用生体', 'Meihua (10,15,8) must be line 3 用生体');

var icQian = SorenOracle.castIChingCoins([7,7,7,7,7,7], 'Test');
ok(icQian.baseHexagram.number === 1 && icQian.baseHexagram.worldLine === 6 && icQian.baseHexagram.responseLine === 3, 'All-7 must be Qian W=6 R=3');
var icGou = SorenOracle.castIChingCoins([9,7,7,7,7,7], 'Test');
ok(icGou.changedHexagram && icGou.changedHexagram.number === 44 && icGou.changedHexagram.hanzi === '姤', 'Line 1 moving on Qian must yield #44 姤');

// 7. ReadingCode roundtrip (including Synastry) & Redactor
var synPayload = {{
  type: 'synastry',
  personA: {{ year: 1994, month: 3, day: 21, hour: 20, minute: 0, cityId: 'chicago', cityName: 'Chicago, IL' }},
  personB: {{ year: 1992, month: 11, day: 8, hour: 9, minute: 15, cityId: 'seoul', cityName: 'Seoul, South Korea' }}
}};
var code = SorenReadingCode.encode(synPayload);
var decoded = SorenReadingCode.decode(code);
ok(decoded && decoded.type === 'synastry' && decoded.personB.cityId === 'seoul', 'Synastry ReadingCode roundtrip failed');

var promptOut = SorenPromptRedactor.buildMasterPrompt({{
  ticket: {{
    ticket_id: 'TK-TEST-01',
    tier: 'city_dossier',
    customer_email: 'secretbuyer@example.com',
    order_ref: 'KOFI-998877',
    question: 'Should Elena pick Chicago or Austin?',
    background_context: 'Email me at secretbuyer@example.com or call 415-555-0199 order KOFI-998877. Budget $2,100 in 2026.',
    past_milestones: '2020: good role; 2023: burnout'
  }},
  calibratedChart: elena,
  practitionerVerdict: '身强丙火喜金水调候，2026忌过劳。',
  knownNames: ['Elena']
}});
ok(promptOut.indexOf('secretbuyer@example.com') === -1, 'Email leaked into Master Prompt');
ok(promptOut.indexOf('KOFI-998877') === -1, 'Order ref leaked into Master Prompt');
ok(promptOut.indexOf('415-555-0199') === -1, 'Phone leaked into Master Prompt');
ok(promptOut.indexOf('$2,100') !== -1 && promptOut.indexOf('2026') !== -1, 'Legit budget/year stripped improperly');
ok(promptOut.indexOf('身强丙火喜金水调候') !== -1, 'Practitioner Chinese verdict missing from prompt');

// 8. Checkout config tiers check
ok(SorenCheckoutConfig.getTier('single_brief').priceUsd === 7.9 && SorenCheckoutConfig.getTier('single_brief').maxBackgroundWords === 300, 'single_brief config mismatch');
ok(SorenCheckoutConfig.getTier('city_dossier').priceUsd === 14.9 && SorenCheckoutConfig.getTier('city_dossier').maxBackgroundWords === 800, 'city_dossier config mismatch');
ok(SorenCheckoutConfig.getTier('synastry_strategy').priceUsd === 24.9 && SorenCheckoutConfig.getTier('synastry_strategy').validityDays === 21, 'synastry_strategy config mismatch');
ok(SorenCheckoutConfig.getTier('followup_pack').priceUsd === 6.9, 'followup_pack config mismatch');

(typeof console !== 'undefined' && console.log ? console.log : print)('ALL_JS_ENGINE_ASSERTIONS_PASSED');
"""

    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tmp:
        tmp.write(js_script)
        tmp_path = tmp.name

    try:
        proc = subprocess.run([bin_path, tmp_path], capture_output=True, text=True, check=False)
        if proc.returncode != 0 or "ALL_JS_ENGINE_ASSERTIONS_PASSED" not in proc.stdout:
            raise AssertionError(f"JS test runner failed ({proc.returncode}):\nSTDOUT:\n{proc.stdout}\nSTDERR:\n{proc.stderr}")
    finally:
        os.unlink(tmp_path)
    print("    -> JS Engine & Math Verification PASSED.")


def run_backend_lifecycle_tests():
    print("[2/3] Running SQLite Backend Lifecycle, Fail-Closed Auth & $6.90 Add-On Loop...")
    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = Path(tmpdir) / "test_kismet.db"
        backend = SorenLocalBackend(db_path, "test-secret-pass-99")
        fail_closed_backend = SorenLocalBackend(Path(tmpdir) / "failclosed.db", "")

        try:
            # Fail-closed check when ADMIN_PASSWORD is empty
            fc_status, _ = fail_closed_backend.handle_admin_tickets("Bearer ")
            assert_true(fc_status == 401, "Empty admin password must fail-closed with 401")
            fc_status2, _ = fail_closed_backend.handle_admin_tickets("Bearer soren-admin-dev")
            assert_true(fc_status2 == 401, "Hardcoded fallback password must fail-closed with 401")

            # Tier word limits
            words_350 = " ".join(["word"] * 350)
            s, d = backend.handle_submit({
                "tier": "single_brief",
                "customer_email": "alice@example.com",
                "order_ref": "ORD-350",
                "question": "Focus question?",
                "background_context": words_350,
            })
            assert_true(s == 400, f"single_brief 350 words must return 400, got {s}")

            words_850 = " ".join(["word"] * 850)
            s, d = backend.handle_submit({
                "tier": "city_dossier",
                "customer_email": "alice@example.com",
                "order_ref": "ORD-850",
                "question": "Focus question?",
                "background_context": words_850,
            })
            assert_true(s == 400, f"city_dossier 850 words must return 400, got {s}")

            words_600 = " ".join(["context"] * 600)
            s, sub = backend.handle_submit({
                "tier": "city_dossier",
                "customer_email": "alice@example.com",
                "order_ref": "ORD-1001",
                "payment_provider": "kofi",
                "question": "Chicago vs Austin?",
                "option_a": "Chicago",
                "option_b": "Austin",
                "background_context": words_600,
                "raw_birth_json": json.dumps({"birth": {"year": 1994, "month": 3, "day": 21, "unknownTime": True}}),
            })
            assert_true(s == 201 and sub["ok"] and sub["rounds_total"] == 2, f"Submit 600 words expected 201, got {s}: {sub}")
            tid = sub["ticket_id"]
            tok = sub["access_token"]

            # Duplicate order_ref -> 409
            s_dup, _ = backend.handle_submit({
                "tier": "city_dossier",
                "customer_email": "bob@example.com",
                "order_ref": "ORD-1001",
                "question": "Dup?",
                "background_context": "Short context here",
            })
            assert_true(s_dup == 409, f"Duplicate order_ref expected 409, got {s_dup}")

            # Email-only lookup -> uniform 200 with zero token/count leakage
            s_lkp, d_lkp = backend.handle_lookup({"email": "alice@example.com"})
            assert_true(s_lkp == 200 and not d_lkp.get("matched") and "portal_url" not in d_lkp, "Email-only lookup leaked portal_url")
            s_lkp_unk, d_lkp_unk = backend.handle_lookup({"email": "nobody@example.com"})
            assert_true(s_lkp_unk == 200 and d_lkp_unk.get("message") == d_lkp.get("message"), "Email-only lookup must return uniform copy")

            # Email + wrong order_ref -> 404; Email + right order_ref -> 200
            s_bad_ref, _ = backend.handle_lookup({"email": "alice@example.com", "order_ref": "WRONG"})
            assert_true(s_bad_ref == 404, "Wrong order_ref must return 404")
            s_good_ref, d_good_ref = backend.handle_lookup({"email": "alice@example.com", "order_ref": "ORD-1001"})
            assert_true(s_good_ref == 200 and d_good_ref.get("matched") and tok in d_good_ref.get("portal_url", ""), "Matching email+order_ref failed")

            # Admin auth check
            s_unauth, _ = backend.handle_admin_tickets("Bearer wrong-pass")
            assert_true(s_unauth == 401, "Wrong admin password must return 401")
            s_auth, d_auth = backend.handle_admin_tickets("Bearer test-secret-pass-99")
            assert_true(s_auth == 200 and len(d_auth["tickets"]) == 1, "Admin list failed")

            # Publish report with calibrated raw_birth_json & private notes
            calibrated_raw = json.dumps({
                "birth": {"year": 1994, "month": 3, "day": 21, "unknownTime": True},
                "calibration": {"manualOverrides": {"hour": "戊戌"}, "unknownTimeRescued": True}
            }, ensure_ascii=False)
            s_pub, d_pub = backend.handle_admin_action("Bearer test-secret-pass-99", {
                "action": "publish_report",
                "ticket_id": tid,
                "report_md": "# Dossier\n\nChoose **Chicago**.",
                "practitioner_notes": json.dumps({"verdict": "身强丙火喜金水", "internalNotes": "PRIVATE_ADMIN_ONLY"}),
                "raw_birth_json": calibrated_raw,
            })
            assert_true(s_pub == 200 and d_pub["status"] == "delivered", "publish_report failed")

            # Client view must see calibrated raw_birth_json and ZERO practitioner_notes
            s_view, d_view = backend.handle_view(tid, tok)
            assert_true(s_view == 200, "Client view failed")
            assert_true("practitioner_notes" not in d_view["ticket"], "practitioner_notes leaked to client view")
            assert_true("PRIVATE_ADMIN_ONLY" not in json.dumps(d_view), "Internal admin note leaked to client view")
            assert_true("戊戌" in d_view["ticket"]["raw_birth_json"], "Calibrated raw_birth_json not synced to client view")

            # Submit single_brief to check 150-word follow-up limit
            _, sub_sb = backend.handle_submit({
                "tier": "single_brief",
                "customer_email": "quick@example.com",
                "order_ref": "ORD-SB-1",
                "question": "Quick choice?",
                "background_context": "Short 10 word context for quick brief test.",
            })
            backend.handle_admin_action("Bearer test-secret-pass-99", {
                "action": "publish_report",
                "ticket_id": sub_sb["ticket_id"],
                "report_md": "Concise answer.",
            })
            s_sb_over, _ = backend.handle_followup({
                "ticket_id": sub_sb["ticket_id"],
                "access_token": sub_sb["access_token"],
                "body": " ".join(["word"] * 160),
            })
            assert_true(s_sb_over == 400, f"single_brief follow-up > 150 words must return 400, got {s_sb_over}")

            # Atomic follow-up rounds on city_dossier (0 -> 1 -> 2, 3rd -> 409)
            s_f1, d_f1 = backend.handle_followup({"ticket_id": tid, "access_token": tok, "body": "Follow-up round 1 question."})
            assert_true(s_f1 == 200 and d_f1["rounds_used"] == 1, "Follow-up 1 failed")
            s_f2, d_f2 = backend.handle_followup({"ticket_id": tid, "access_token": tok, "body": "Follow-up round 2 question."})
            assert_true(s_f2 == 200 and d_f2["rounds_used"] == 2, "Follow-up 2 failed")
            s_f3, _ = backend.handle_followup({"ticket_id": tid, "access_token": tok, "body": "Follow-up round 3 should be blocked."})
            assert_true(s_f3 == 409, f"Follow-up 3 expected 409, got {s_f3}")

            # $6.90 Add-On Closed Loop: request_addon -> approve_addon -> 3rd follow-up succeeds!
            s_add_req, _ = backend.handle_request_addon({
                "ticket_id": tid,
                "access_token": tok,
                "addon_order_ref": "KOFI-ADDON-690",
                "payment_provider": "kofi",
            })
            assert_true(s_add_req == 200, f"request-addon expected 200, got {s_add_req}")

            s_add_app, d_add_app = backend.handle_admin_action("Bearer test-secret-pass-99", {
                "action": "approve_addon",
                "ticket_id": tid,
            })
            assert_true(s_add_app == 200 and d_add_app["rounds_total"] == 4, f"approve_addon expected rounds_total=4, got {d_add_app}")

            s_f3_after, d_f3_after = backend.handle_followup({"ticket_id": tid, "access_token": tok, "body": "Follow-up round 3 after add-on approval."})
            assert_true(s_f3_after == 200 and d_f3_after["rounds_used"] == 3, "Follow-up 3 after add-on should succeed with 200")

            # Refund locks both follow-up and request-addon
            s_ref, _ = backend.handle_admin_action("Bearer test-secret-pass-99", {
                "action": "close_or_refund",
                "ticket_id": tid,
                "target_status": "refunded",
            })
            assert_true(s_ref == 200, "close_or_refund failed")
            s_f_locked, _ = backend.handle_followup({"ticket_id": tid, "access_token": tok, "body": "After refund."})
            assert_true(s_f_locked == 409, "Follow-up after refund must return 409")
            s_add_locked, _ = backend.handle_request_addon({"ticket_id": tid, "access_token": tok, "addon_order_ref": "KOFI-NEW"})
            assert_true(s_add_locked == 409, "Add-on after refund must return 409")

            # Anonymous funnel /api/track allowlist, @ rejection & /api/admin/funnel aggregation
            s_t1, _ = backend.handle_track({"event": "visit_session", "page": "/", "meta": "google"})
            s_t2, _ = backend.handle_track({"event": "tool_computed", "page": "/", "meta": "saju"})
            s_t3, _ = backend.handle_track({"event": "checkout_clicked", "page": "/", "meta": "city_dossier"})
            assert_true(s_t1 == 200 and s_t2 == 200 and s_t3 == 200, "Valid funnel tracking hits should return 200")

            s_bad_ev, _ = backend.handle_track({"event": "fake_event", "page": "/", "meta": ""})
            s_bad_pg, _ = backend.handle_track({"event": "visit_session", "page": "/admin/", "meta": ""})
            s_bad_pg2, _ = backend.handle_track({"event": "visit_session", "page": "/my-reading/", "meta": ""})
            s_bad_pii, _ = backend.handle_track({"event": "tool_computed", "page": "/", "meta": "user@example.com"})
            assert_true(s_bad_ev == 400 and s_bad_pg == 400 and s_bad_pg2 == 400 and s_bad_pii == 400, "Disallowed funnel events, private pages, or @ PII must return 400")

            s_fn_unauth, _ = backend.handle_admin_funnel("Bearer wrong-pass", {"days": 7})
            assert_true(s_fn_unauth == 401, "Unauthorized /api/admin/funnel must return 401")

            s_fn_ok, d_fn = backend.handle_admin_funnel("Bearer test-secret-pass-99", {"days": 7})
            assert_true(s_fn_ok == 200 and d_fn["ok"], "/api/admin/funnel failed")
            by_ev = d_fn["by_event"]
            assert_true(by_ev.get("visit_session") == 1 and by_ev.get("tool_computed") == 1 and by_ev.get("checkout_clicked") == 1, f"Unexpected funnel event totals: {by_ev}")
            # Two valid tickets were submitted above (city_dossier + single_brief)
            assert_true(by_ev.get("brief_submitted") == 2, f"Expected brief_submitted == 2 auto-logged from ticket submits, got {by_ev.get('brief_submitted')}")

            # Guides sub-routes tracking allowlist & traversal guard
            s_g1, _ = backend.handle_track({"event": "visit_session", "page": "/guides/", "meta": "direct"})
            s_g2, _ = backend.handle_track({"event": "visit_session", "page": "/guides/true-solar-time-saju/", "meta": "google"})
            s_g_bad, _ = backend.handle_track({"event": "visit_session", "page": "/guides/../admin/", "meta": ""})
            assert_true(s_g1 == 200 and s_g2 == 200 and s_g_bad == 400, f"Unexpected guide tracking statuses: {s_g1}, {s_g2}, {s_g_bad}")
        finally:
            backend.close()
            fail_closed_backend.close()

    print("    -> SQLite Backend Lifecycle, Fail-Closed & $6.90 Add-On Loop PASSED.")


class VisibleTextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self._skip = False
        self.words = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self._skip = True

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript"):
            self._skip = False

    def handle_data(self, data):
        if not self._skip:
            self.words.extend([w for w in data.strip().split() if w])


def extract_visible_word_count(html_text: str) -> int:
    parser = VisibleTextExtractor()
    parser.feed(html_text)
    return len(parser.words)


def run_dist_and_security_audit():
    print("[3/3] Running ./dist/ Compliance, Fail-Closed Security, Button Privacy & Legal Depth Audit...")

    expected_pages = [
        "index.html",
        "relocation/index.html",
        "oracle/index.html",
        "guides/index.html",
        "guides/true-solar-time-saju/index.html",
        "guides/korean-saju-vs-chinese-bazi/index.html",
        "guides/saju-relocation-city-comparison/index.html",
        "guides/day-master-ilju-saju-calculator/index.html",
        "sample/index.html",
        "submit-brief/index.html",
        "my-reading/index.html",
        "admin/index.html",
        "terms/index.html",
        "privacy/index.html",
        "refund/index.html",
        "robots.txt",
        "sitemap.xml",
        "llms.txt",
        "assets/og-cover.png",
    ]
    for rel in expected_pages:
        assert_true((DIST / rel).exists(), f"Missing built file: dist/{rel}")

    # 1. Fail-closed check across functions/
    for js_file in (ROOT / "functions").rglob("*.js"):
        txt = js_file.read_text(encoding="utf-8")
        assert_true("soren-admin-dev" not in txt, f"Hardcoded password fallback found in {js_file}")

    # 2. Check robots.txt and sitemap.xml
    robots = (DIST / "robots.txt").read_text(encoding="utf-8")
    for dis in ("Disallow: /admin/", "Disallow: /my-reading/", "Disallow: /api/"):
        assert_true(dis in robots, f"robots.txt missing {dis}")

    sitemap = (DIST / "sitemap.xml").read_text(encoding="utf-8")
    assert_true(
        "/admin/" not in sitemap and "/my-reading/" not in sitemap and "/submit-brief/" not in sitemap,
        "sitemap.xml must exclude private/retired routes",
    )
    for pub in (
        "/relocation/",
        "/oracle/",
        "/hexagrams/",
        "/hexagrams/1-qian/",
        "/hexagrams/64-wei-ji/",
        "/day-masters/",
        "/day-masters/jia-wood/",
        "/day-masters/gui-water/",
        "/guides/",
        "/guides/true-solar-time-saju/",
        "/guides/korean-saju-vs-chinese-bazi/",
        "/guides/saju-relocation-city-comparison/",
        "/guides/day-master-ilju-saju-calculator/",
        "/sample/",
        "/terms/",
        "/privacy/",
        "/refund/",
    ):
        assert_true(pub in sitemap, f"sitemap.xml missing {pub}")

    # 2b. Check open JSON datasets exist and parse cleanly
    hex_json = json.loads((DIST / "datasets/hexagrams-64.json").read_text(encoding="utf-8"))
    dm_json = json.loads((DIST / "datasets/day-masters-10.json").read_text(encoding="utf-8"))
    tg_json = json.loads((DIST / "datasets/ten-gods-10.json").read_text(encoding="utf-8"))
    assert_true(len(hex_json.get("hexagrams", [])) == 64, "dist/datasets/hexagrams-64.json must contain 64 hexagrams")
    assert_true(len(dm_json.get("dayMasters", [])) == 10, "dist/datasets/day-masters-10.json must contain 10 day masters")
    assert_true(len(tg_json.get("tenGods", [])) == 10, "dist/datasets/ten-gods-10.json must contain 10 ten gods")

    # 3. Check noindex on private / retired portals
    for priv in ("admin/index.html", "my-reading/index.html", "submit-brief/index.html"):
        html = (DIST / priv).read_text(encoding="utf-8")
        assert_true("noindex, nofollow" in html, f"{priv} missing noindex, nofollow meta tag")

    # 4. Zero email inputs on free tools
    for free_page in ("index.html", "relocation/index.html", "oracle/index.html"):
        html = (DIST / free_page).read_text(encoding="utf-8")
        assert_true(not re.search(r'<input[^>]*type=["\']email["\']', html, re.I), f"Free page {free_page} contains prohibited email input")

    # 5. Zero dead links, zero external CDN, zero forbidden words, zero native alert/confirm/prompt
    forbidden_marketing = [
        "fortune telling",
        "fortune-telling",
        "predict the future",
        "eastern chronobiology",
        "100% accurate guarantee",
        "lucky money",
        "avoid disaster",
        "here will drain your life",
    ]
    forbidden_cdns = ["fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr.net", "unpkg.com", "cdnjs.cloudflare.com"]
    native_dialog_re = re.compile(r'(?:window\.|\b)(?:alert|confirm|prompt)\s*\(')

    all_html = list(DIST.rglob("*.html"))
    first_party_js = [p for p in (ROOT / "src").rglob("*.js") if "vendor" not in p.parts]

    for html_path in all_html:
        txt = html_path.read_text(encoding="utf-8")
        low = txt.lower()
        # Allow the explicit legal/compliance negative disclaimer while keeping all affirmative marketing uses banned.
        scan_low = low.replace(
            "we make no claims of fortune-telling accuracy or guaranteed life outcomes",
            "we make no predictive accuracy or guaranteed life outcome claims",
        )
        for w in forbidden_marketing:
            assert_true(w not in scan_low, f"Forbidden marketing phrase '{w}' in {html_path}")
        for cdn in forbidden_cdns:
            assert_true(cdn not in low, f"Prohibited external CDN '{cdn}' in {html_path}")
        assert_true(not native_dialog_re.search(txt), f"Native browser alert/confirm/prompt call found in {html_path}")

        # Verify local asset links resolve
        for m in re.finditer(r'(?:href|src)=["\'](/[^"\'#?]+)', txt):
            target_rel = m.group(1).lstrip("/")
            if not target_rel:
                continue
            target_p = DIST / target_rel
            if target_p.is_dir():
                target_p = target_p / "index.html"
            assert_true(target_p.exists(), f"Dead internal link /{target_rel} in {html_path}")

    for js_path in first_party_js:
        txt = js_path.read_text(encoding="utf-8")
        low = txt.lower()
        for w in forbidden_marketing:
            assert_true(w not in low, f"Forbidden marketing phrase '{w}' in {js_path}")
        assert_true(not native_dialog_re.search(txt), f"Native browser alert/confirm/prompt call found in {js_path}")

    # 6. Purchase CTA privacy audit (no (Ko-fi / (Dodo / (Creem in consumer CTA text)
    for page in ("index.html", "submit-brief/index.html", "oracle/index.html", "relocation/index.html", "sample/index.html"):
        txt = (DIST / page).read_text(encoding="utf-8")
        for pat in ("(ko-fi", "(dodo", "(creem", "ko-fi commissions"):
            assert_true(pat not in txt.lower(), f"Checkout channel label '{pat}' exposed in {page}")

    # 7. V2 Hardware Presence Checks
    reloc_html = (DIST / "relocation/index.html").read_text(encoding="utf-8")
    continent_paths = re.findall(r'<path[^>]*class=["\']continent-path["\']', reloc_html)
    assert_true(len(continent_paths) >= 5, f"Relocation map must have >= 5 continent paths, found {len(continent_paths)}")

    oracle_html = (DIST / "oracle/index.html").read_text(encoding="utf-8")
    assert_true("bronze-coin-0" in oracle_html and "bronze-coin-1" in oracle_html and "bronze-coin-2" in oracle_html, "Oracle missing 3 bronze coins")
    assert_true("omikuji-cylinder" in oracle_html, "Oracle missing Omikuji cylinder")

    submit_html = (DIST / "submit-brief/index.html").read_text(encoding="utf-8")
    assert_true("person-b-section" in submit_html and "Person B Birth Details" in submit_html, "Submit brief missing Person B dynamic section")

    sample_html = (DIST / "sample/index.html").read_text(encoding="utf-8")
    sample_js = (ROOT / "src/data/sampleDossiers.js").read_text(encoding="utf-8")
    assert_true("Age 32" in sample_html and "Age 32" in sample_js, "Sample must state Age 32 in 2026")
    assert_true("Age 34" not in sample_html and "Age 34" not in sample_js, "Outdated Age 34 found in sample")
    assert_true("March 21, 1994" in sample_html, "Sample must show March 21, 1994")

    # Chinese Admin Workbench & Clarity Isolation checks
    admin_html = (DIST / "admin/index.html").read_text(encoding="utf-8")
    reading_html = (DIST / "my-reading/index.html").read_text(encoding="utf-8")
    assert_true('<html lang="zh-CN">' in admin_html, "dist/admin/index.html must declare lang=\"zh-CN\"")
    for zh_tok in ("访客转化漏斗与瓶颈诊断", "核实已收款", "导出对账 CSV", "锁屏退出", "主理人中文核心断语", "待核实付款"):
        assert_true(zh_tok in admin_html, f"dist/admin/index.html missing Simplified Chinese UI label: {zh_tok}")
    assert_true("clarity.ms" not in admin_html and "publicAnalytics.js" not in admin_html, "Clarity/publicAnalytics must NEVER be in /admin/")
    assert_true("clarity.ms" not in reading_html and "publicAnalytics.js" not in reading_html, "Clarity/publicAnalytics must NEVER be in /my-reading/")

    # 8. Legal word count >= 600 words per page
    for legal_rel in ("terms/index.html", "privacy/index.html", "refund/index.html"):
        html = (DIST / legal_rel).read_text(encoding="utf-8")
        wc = extract_visible_word_count(html)
        assert_true(wc >= 600, f"Legal page {legal_rel} has only {wc} visible words (minimum 600)")
        print(f"    -> Legal {legal_rel}: {wc} visible words (>= 600 OK)")

    # 9. SEO & GEO Audit (canonical, OG, Twitter, JSON-LD, llms.txt & private exclusion)
    public_canonicals = {
        "index.html": "https://saju.sorencraft.com/",
        "relocation/index.html": "https://saju.sorencraft.com/relocation/",
        "oracle/index.html": "https://saju.sorencraft.com/oracle/",
        "hexagrams/index.html": "https://saju.sorencraft.com/hexagrams/",
        "day-masters/index.html": "https://saju.sorencraft.com/day-masters/",
        "guides/index.html": "https://saju.sorencraft.com/guides/",
        "guides/true-solar-time-saju/index.html": "https://saju.sorencraft.com/guides/true-solar-time-saju/",
        "guides/korean-saju-vs-chinese-bazi/index.html": "https://saju.sorencraft.com/guides/korean-saju-vs-chinese-bazi/",
        "guides/saju-relocation-city-comparison/index.html": "https://saju.sorencraft.com/guides/saju-relocation-city-comparison/",
        "guides/day-master-ilju-saju-calculator/index.html": "https://saju.sorencraft.com/guides/day-master-ilju-saju-calculator/",
        "sample/index.html": "https://saju.sorencraft.com/sample/",
        "terms/index.html": "https://saju.sorencraft.com/terms/",
        "privacy/index.html": "https://saju.sorencraft.com/privacy/",
        "refund/index.html": "https://saju.sorencraft.com/refund/",
    }
    for hx in hex_json["hexagrams"]:
        public_canonicals[f"hexagrams/{hx['slug']}/index.html"] = f"https://saju.sorencraft.com/hexagrams/{hx['slug']}/"
    for dm in dm_json["dayMasters"]:
        public_canonicals[f"day-masters/{dm['slug']}/index.html"] = f"https://saju.sorencraft.com/day-masters/{dm['slug']}/"
    guide_articles = {
        "guides/true-solar-time-saju/index.html",
        "guides/korean-saju-vs-chinese-bazi/index.html",
        "guides/saju-relocation-city-comparison/index.html",
        "guides/day-master-ilju-saju-calculator/index.html",
    }
    for rel_path, expected_canonical in public_canonicals.items():
        txt = (DIST / rel_path).read_text(encoding="utf-8")
        assert_true(
            f'<link rel="canonical" href="{expected_canonical}">' in txt,
            f"{rel_path}: missing exact canonical {expected_canonical}",
        )
        if rel_path == "index.html":
            assert_true(
                'name="msvalidate.01" content="692E9A20D3D6B609410F167904A59677"' in txt,
                "index.html missing Bing msvalidate.01 verification tag",
            )
        assert_true('property="og:image"' in txt, f"{rel_path}: missing og:image meta")
        assert_true('name="twitter:card"' in txt, f"{rel_path}: missing twitter:card meta")
        ld_blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', txt, re.S)
        assert_true(len(ld_blocks) >= 1, f"{rel_path}: missing JSON-LD block")
        for blk in ld_blocks:
            parsed_ld = json.loads(blk)
            if rel_path == "index.html":
                graph = parsed_ld.get("@graph", [])
                types = {node.get("@type") for node in graph if isinstance(node, dict)}
                assert_true("FAQPage" in types and "WebApplication" in types, "index.html JSON-LD missing FAQPage or WebApplication")
            elif rel_path == "guides/index.html":
                graph = parsed_ld.get("@graph", [])
                types = {node.get("@type") for node in graph if isinstance(node, dict)}
                assert_true("CollectionPage" in types and "BreadcrumbList" in types, "guides/index.html JSON-LD missing CollectionPage or BreadcrumbList")
            elif rel_path in guide_articles:
                graph = parsed_ld.get("@graph", [])
                types = {node.get("@type") for node in graph if isinstance(node, dict)}
                assert_true(
                    {"Article", "BreadcrumbList", "FAQPage"}.issubset(types),
                    f"{rel_path} JSON-LD missing Article, BreadcrumbList, or FAQPage",
                )

    for priv_path, priv_txt in (("admin/index.html", admin_html), ("my-reading/index.html", reading_html)):
        assert_true('rel="canonical"' not in priv_txt, f"{priv_path}: must NOT contain rel=\"canonical\"")
        assert_true("application/ld+json" not in priv_txt, f"{priv_path}: must NOT contain JSON-LD")

    llms_txt = (DIST / "llms.txt").read_text(encoding="utf-8")
    for required_llms in (
        "https://saju.sorencraft.com/",
        "https://saju.sorencraft.com/hexagrams/",
        "https://saju.sorencraft.com/day-masters/",
        "https://saju.sorencraft.com/datasets/hexagrams-64.json",
        "https://saju.sorencraft.com/guides/",
        "https://saju.sorencraft.com/guides/true-solar-time-saju/",
        "https://saju.sorencraft.com/guides/korean-saju-vs-chinese-bazi/",
        "https://saju.sorencraft.com/guides/saju-relocation-city-comparison/",
        "https://saju.sorencraft.com/guides/day-master-ilju-saju-calculator/",
    ):
        assert_true(required_llms in llms_txt, f"dist/llms.txt missing {required_llms}")
    assert_true(
        "/admin/" not in llms_txt and "/api/" not in llms_txt and "/submit-brief/" not in llms_txt,
        "dist/llms.txt must exclude /admin/, /api/, and /submit-brief/",
    )

    print("    -> Static ./dist/ Compliance & V2 Hardware Audit PASSED.")


def main():
    assert_true(DIST.exists(), "./dist/ does not exist. Run python3 build.py first.")
    run_js_engine_tests()
    run_backend_lifecycle_tests()
    run_dist_and_security_audit()
    print("\nALL AUTOMATED CHECKS GREEN!")


if __name__ == "__main__":
    main()

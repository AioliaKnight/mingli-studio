#!/usr/bin/env node
/**
 * MingLi Studio — Deterministic Metaphysics Engine Regression Test Suite
 *
 * Runs directly on Node 22+/25+ with zero external test framework bloat.
 * Uses Node's native module.registerHooks to resolve `@/*` aliases and `.ts` files.
 *
 * Command: npm run test:engines
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import module from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");

// Zero-dependency TypeScript + @/ alias resolver hook for Node 22.15+/25+
module.registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const base = path.join(SRC, specifier.slice(2));
      for (const cand of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")]) {
        if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
          return { url: pathToFileURL(cand).href, shortCircuit: true };
        }
      }
    }
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const base = path.resolve(parentDir, specifier);
      for (const cand of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")]) {
        if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
          return { url: pathToFileURL(cand).href, shortCircuit: true };
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

const results = [];
async function test(name, fn) {
  const t0 = Date.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Date.now() - t0 });
    console.log(`  ✓ ${name} (${Date.now() - t0}ms)`);
  } catch (err) {
    results.push({ name, ok: false, err });
    console.error(`  ✗ ${name}\n    ${err?.stack || err}`);
  }
}

console.log("=== MingLi Studio Deterministic Engine Regression Suite ===");

const sampleInput = {
  name: "陳宇軒",
  calendarType: "solar",
  isLeapMonth: false,
  unknownTime: false,
  date: "1992-08-18",
  time: "09:30",
  gender: "male",
  city: "台北",
  longitude: 121.5654,
  latitude: 25.033,
  timezoneOffset: 8,
  targetYear: 2026,
};

const unknownTimeInput = {
  ...sampleInput,
  name: "林清雅",
  gender: "female",
  unknownTime: true,
};

await test("1. True Solar Time: Taipei longitude & equation of time calculation", async () => {
  const { computeTrueSolarTime } = await import("@/lib/engines/trueSolarTime");
  const tst = computeTrueSolarTime("1992-08-18", "09:30", 121.5654, 8);
  assert.ok(tst.trueSolarTime.startsWith("1992-08-18 "), "Expected formatted true solar datetime");
  assert.ok(Math.abs(tst.totalOffsetMin) < 40, "Taipei offset should be within +/-40 minutes");
});

await test("2. BaZi Engine: 4 pillars, 60 Jiazi, Qiongtong/Sanming/BoneWeight & commentaries", async () => {
  const { calculateBazi } = await import("@/lib/engines/baziEngine");
  const bazi = calculateBazi(sampleInput);
  assert.equal(bazi.pillars.length, 4, "Must produce exactly 4 pillars");
  assert.equal(bazi.pillars[2].ganZhi, "丙寅", "1992-08-18 09:30 Taipei Day Pillar must be 丙寅");
  assert.ok(bazi.dayMaster.xiYong.length >= 1, "Must determine favorable elements (喜用神)");
  assert.equal(bazi.annualTransit?.monthlyRhythm?.length, 12, "Must compute 12 monthly transits");
  assert.equal(bazi.daoistProfile?.boneWeight?.components?.length, 4, "Must compute 4-pillar bone weight");
  assert.ok((bazi.facetCommentaries?.length ?? 0) >= 4, "Must include balanced facet commentaries");
});

await test("3. Zi Wei Dou Shu (iztro): 12 palaces, pattern badges & target year pressure", async () => {
  const { calculateZiWei } = await import("@/lib/engines/ziweiEngine");
  const zw = calculateZiWei(sampleInput);
  assert.equal(zw.palaces.length, 12, "Must compute 12 palaces");
  assert.ok(zw.fiveElementsClass.length >= 3, "Must identify 五行局");
  assert.ok(zw.targetYearInfo.pressureScore >= 0 && zw.targetYearInfo.pressureScore <= 100);
});

await test("4. Western Natal Chart (NASA VSOP87): 10+ planets, aspects, Big Three & Live Transits", async () => {
  const { calculateNatalChart } = await import("@/lib/engines/natalChartEngine");
  const nc = calculateNatalChart(sampleInput);
  assert.ok(nc.planets.length >= 10, "Must calculate at least 10 planets");
  assert.ok(nc.aspects.length >= 1, "Must compute Ptolemaic aspects");
  assert.ok(nc.sunSign.includes("獅子"), "Aug 18 Sun must be in Leo (獅子座)");
  assert.equal(nc.liveTransits?.skyPositions?.length, 5, "Must compute 5 live NASA outer-planet sky transits");
});

await test("5. Human Design + Gene Keys: Type, Profile, Authority & 64-gate alignment", async () => {
  const { calculateHumanDesign } = await import("@/lib/engines/humanDesignEngine");
  const hd = calculateHumanDesign(sampleInput);
  assert.ok(hd.type.length > 0, "Must determine HD type");
  assert.ok(hd.personality.length === 13 && hd.design.length === 13, "Must compute 13 Personality + 13 Design gates");
});

await test("6. Kangxi 5-Grid Nameology: real stroke lookup & SanCai classical luck", async () => {
  const { analyzeNameology } = await import("@/lib/engines/nameologyEngine");
  const { calculateBazi } = await import("@/lib/engines/baziEngine");
  const bazi = calculateBazi(sampleInput);
  const nm = analyzeNameology("陳宇軒", undefined, bazi.dayMaster.xiYong, bazi.dayMaster.jiShen, bazi.zodiac);
  assert.equal(nm.charBreakdown.length, 3, "Must analyze 3 characters for 陳宇軒");
  assert.ok(nm.baziMatchScore >= 0 && nm.baziMatchScore <= 100);
  assert.ok(Boolean(nm.sanCaiFlow?.classicalLuck), "Must include classical SanCai luck");
});

await test("7. Tarot v7.8 Engine: 78 unique cards, classicalEssence, 4-tier dignity & ZERO finance jargon", async () => {
  const { TAROT_78_DECK } = await import("@/lib/data/tarot78DB");
  const { drawTarotSpread } = await import("@/lib/engines/tarotEngine");
  assert.equal(TAROT_78_DECK.length, 78, "Deck must contain exactly 78 cards");
  assert.equal(new Set(TAROT_78_DECK.map((c) => c.id)).size, 78, "All 78 card IDs must be unique");
  for (const c of TAROT_78_DECK) {
    assert.ok(c.classicalEssence && c.classicalEssence.length >= 8, `Missing classicalEssence on ${c.id}`);
  }

  const cross = drawTarotSpread({ spreadId: "simple_cross", question: "接下來三個月如何突破瓶頸？", seed: "test-seed-1" });
  assert.equal(cross.cards.length, 5);
  assert.equal(cross.elementalDignityEligible, true, "simple_cross must enable Book T dignities");
  assert.equal(cross.clarifierPool.length, 1, "Strict Max-1 clarifier pool");
  assert.ok(cross.pictorialInteraction && cross.pictorialInteraction.pairLinks.length >= 4);

  const usedIds = [
    ...cross.cards.map((c) => c.cardId),
    ...(cross.shadowCard ? [cross.shadowCard.cardId] : []),
    ...cross.clarifierPool.map((c) => c.cardId),
  ];
  assert.equal(new Set(usedIds).size, usedIds.length, "Main, shadow, and clarifier cards must never duplicate");

  const career = drawTarotSpread({ spreadId: "career_wealth", question: "工作轉型方向？", seed: "test-seed-2" });
  assert.equal(career.elementalDignityEligible, false, "career_wealth must NOT force Book T triad clamping");
  const serialized = JSON.stringify({ cross, career });
  assert.ok(
    !/(投資倉位|現金流|抄底|滿倉|黑天鵝|清倉|高槓桿|倉促簽約下單|兩只完好資產|事業財富突破陣)/.test(serialized),
    "Tarot output must contain ZERO misplaced financial jargon"
  );
});

await test("8. Elder Futhark 24 Runes: strict 24 runes (15 reversible / 9 symmetrical), no blank rune", async () => {
  const { ELDER_FUTHARK_24, castRunes } = await import("@/lib/engines/runesEngine");
  assert.equal(ELDER_FUTHARK_24.length, 24, "Must have strictly 24 Elder Futhark runes");
  const revCount = ELDER_FUTHARK_24.filter((r) => r.reversible).length;
  assert.equal(revCount, 15, "Must have strictly 15 reversible and 9 symmetrical runes");
  const cast = castRunes({ spreadId: "three_norns", question: "近期方向？", seed: "rune-seed-1" });
  assert.equal(cast.drawn.length, 3);
  for (const item of cast.drawn) {
    if (!item.rune.reversible) {
      assert.notEqual(item.orientation, "逆位", `Symmetrical rune ${item.rune.name} must never be reversed`);
    }
  }
});

await test("9. LiuYao NaJia: deterministic 6-line hexagram casting", async () => {
  const { calculateLiuYao } = await import("@/lib/engines/liuyaoEngine");
  const ly = calculateLiuYao({ method: "numbers", numbers: [7, 13, 5], question: "此合作是否順利？" });
  assert.equal(ly.lines.length, 6, "Must cast 6 lines");
  assert.ok(ly.baseHexagram.name.length > 0);
});

await test("10. Unified 10-System Analysis (6x10 matrix, 100% zero-conflict audit, unknown-time degradation & zero '。。')", async () => {
  const { runUnifiedAnalysis, calculateCompatibility, calculateAuspiciousDays } = await import(
    "@/lib/engines/multiSystemEngine"
  );
  const full = runUnifiedAnalysis(sampleInput);
  assert.equal(full.crossVerification.dimensions.length, 6, "Must evaluate 6 life dimensions");
  assert.equal(full.crossVerification.systemSummaries?.length, 10, "Must aggregate 10 systems");
  assert.equal(
    full.crossVerification.consistencyAudit?.passedCount,
    full.crossVerification.consistencyAudit?.totalChecks,
    "Consistency audit must pass 100%"
  );
  assert.equal(full.personalProfile.topics.length, 6, "Must generate all 6 personal dossier topics");
  assert.ok(!JSON.stringify(full.personalProfile).includes("。。"), "Personal dossier must have zero double periods (。。)");

  const degraded = runUnifiedAnalysis(unknownTimeInput);
  assert.ok(Boolean(degraded.meta.unknownTimeNotice), "Unknown birth time must emit unknownTimeNotice");
  assert.ok(
    Boolean(degraded.crossVerification.timePrecisionNotice) || Boolean(degraded.meta.unknownTimeNotice),
    "Unknown birth time must propagate degradation notice"
  );

  const compat = calculateCompatibility(sampleInput, unknownTimeInput);
  assert.ok(compat.score >= 0 && compat.score <= 100);
  const timing = calculateAuspiciousDays("2026-12-06", full.bazi.dayMaster.xiYong, full.bazi.dayMaster.jiShen, 7);
  assert.equal(timing.length, 7, "Must compute 7 auspicious timing days");
});

await test("11. ZiWei Northern-School Flying-Star SiHua (48 canons) & BaZi 40 ShenSha Canon DB (100% engine coverage)", async () => {
  const { TEN_STEM_SIHUA_TABLE, ZIWEI_SIHUA_48_DB } = await import("@/lib/data/ziweiSiHuaFeiXingDB");
  const { BAZI_SHENSHA_40_DB, lookupBaziShenShaCanon } = await import("@/lib/data/baziShenShaCanonDB");
  const { calculateZiWei } = await import("@/lib/engines/ziweiEngine");
  const { calculateBazi } = await import("@/lib/engines/baziEngine");

  assert.equal(Object.keys(TEN_STEM_SIHUA_TABLE).length, 10, "Must cover all 10 Heavenly Stems");
  assert.equal(Object.keys(ZIWEI_SIHUA_48_DB).length, 48, "Must have all 48 SiHua x 12-palace canons");
  assert.equal(Object.keys(BAZI_SHENSHA_40_DB).length, 40, "Must have all 40 classical BaZi ShenSha entries");
  assert.ok(Boolean(lookupBaziShenShaCanon("天乙")), "Must resolve alias 天乙 -> 天乙貴人");
  assert.ok(Boolean(lookupBaziShenShaCanon("紅豔")), "Must resolve alias 紅豔 -> 紅豔煞");
  assert.ok(Boolean(lookupBaziShenShaCanon("天德合")), "Must resolve 天德合");
  assert.ok(Boolean(lookupBaziShenShaCanon("空亡")), "Must resolve 空亡");

  // Verify exact LiChun boundary (2024-02-04 16:26:53 CST -> 癸卯/乙丑 vs 甲辰/丙寅) & DaYun polarity direction
  const preLC = calculateBazi({ ...sampleInput, date: "2024-02-04", time: "16:00", longitude: 120, timezoneOffset: 8 });
  const postLC = calculateBazi({ ...sampleInput, date: "2024-02-04", time: "16:50", longitude: 120, timezoneOffset: 8 });
  assert.equal(preLC.pillars[0].ganZhi, "癸卯", "Before 2024 LiChun must remain 癸卯年");
  assert.equal(preLC.pillars[1].ganZhi, "乙丑", "Before 2024 LiChun must remain 乙丑月");
  assert.equal(postLC.pillars[0].ganZhi, "甲辰", "After 2024 LiChun must switch to 甲辰年");
  assert.equal(postLC.pillars[1].ganZhi, "丙寅", "After 2024 LiChun must switch to 丙寅月");
  assert.ok(postLC.startLuckInfo?.direction.includes("陽男順排"), "甲辰陽男 must go forward (順排)");
  const postLCFemale = calculateBazi({ ...sampleInput, gender: "female", date: "2024-02-04", time: "16:50", longitude: 120, timezoneOffset: 8 });
  assert.ok(postLCFemale.startLuckInfo?.direction.includes("陽女逆排"), "甲辰陽女 must go backward (逆排)");

  // Verify 100% 1-to-1 coverage & anti-spam rules: EVERY ShenSha emitted by calculateBazi must exist in BAZI_SHENSHA_40_DB
  const testDates = [
    sampleInput,
    { ...sampleInput, date: "1988-03-12", time: "06:15" },
    { ...sampleInput, date: "1995-11-28", time: "21:45" },
  ];
  for (const inp of testDates) {
    const bz = calculateBazi(inp);
    assert.ok(bz.shenSha.length > 0, "Chart must compute ShenSha");
    const deXiuHits = bz.shenSha.filter((s) => s.name === "德秀貴人");
    assert.ok(deXiuHits.length <= 1, "德秀貴人 must only mark primary pillar (no 4-pillar false-positive spam)");
    for (const s of bz.shenSha) {
      const canon = lookupBaziShenShaCanon(s.name);
      assert.ok(Boolean(canon), `Emitted ShenSha '${s.name}' MUST have a canon entry in BAZI_SHENSHA_40_DB`);
      assert.ok(canon.checkRule.length > 5 && canon.classicalVerse.length > 5, `Canon '${s.name}' must have checkRule & classicalVerse`);
    }
  }

  const zw = calculateZiWei(sampleInput);
  assert.equal(zw.flyingSiHua?.mingPalace?.traces.length, 4, "Ming Palace flying SiHua must trace all 4 mutagens");
  assert.equal(zw.flyingSiHua?.yearly?.traces.length, 4, "Yearly flying SiHua must trace all 4 mutagens");
  const jiTrace = zw.flyingSiHua?.mingPalace?.traces.find((t) => t.sihua === "化忌");
  assert.ok(Boolean(jiTrace?.clashPalace), "化忌 trace must compute opposite-palace clash (忌沖對宮)");
});

await test("12. Feng Shui Period-9 Xuan Kong 24-Mountain, 45 Dual-Star Canon, Monthly Flying Star & Safe 6-Room Guide", async () => {
  const {
    PERIOD9_24_MOUNTAIN_DB,
    SPECIAL_STAR_COMBOS,
    calculateMonthlyFlyingStar,
    evaluateAnnualMonthlyCombo,
    evaluateFengShuiDegree,
    evaluateLuopanMasterVerdict,
    buildSixRoomFengShuiGuide,
  } = await import("@/lib/data/fengShuiXuanKongDB");
  const { calculateFengShui } = await import("@/lib/engines/fengShuiAndCyclesEngine");

  assert.equal(Object.keys(PERIOD9_24_MOUNTAIN_DB).length, 24, "Must cover all 24 Period-9 mountains");
  assert.equal(Object.keys(SPECIAL_STAR_COMBOS).length, 45, "Must cover ALL 45 unordered classical XuanKong dual-star pairs (1-1 through 9-9)");

  // Verify zero generic fallback across all 9x9 = 81 star combinations
  const uniqueTitles = new Set();
  for (let a = 1; a <= 9; a++) {
    for (let b = 1; b <= 9; b++) {
      const c = evaluateAnnualMonthlyCombo(a, b);
      assert.ok(!c.title.includes("流轉漸進格"), `Pair ${a}-${b} must hit classical DB, not fallback`);
      assert.ok(c.classicalHint.length > 8 && c.plainAdvice.length > 10 && c.remedy.length > 6);
      uniqueTitles.add(c.title);
    }
  }
  assert.equal(uniqueTitles.size, 45, "All 45 unordered dual-star pairs must have unique classical titles");

  // 2026 丙午年 (午年屬於子午卯酉 -> 正月寅月起 8 白逆飛)
  const feb2026 = calculateMonthlyFlyingStar(new Date(2026, 1, 10)); // 寅月 (立春後)
  assert.equal(feb2026.centerStar, 8, "2026 午年寅月 must start at 8白中宮");
  assert.equal(feb2026.palaces.length, 9, "Monthly flying star chart must have 9 palaces");
  const mar2026 = calculateMonthlyFlyingStar(new Date(2026, 2, 10)); // 卯月 (驚蟄後)
  assert.equal(mar2026.centerStar, 7, "2026 午年卯月 must reverse-fly to 7赤中宮");

  const combo19 = evaluateAnnualMonthlyCombo(9, 1);
  assert.equal(combo19.tier, "大吉疊旺", "9x1 combo must be 大吉疊旺");
  const combo25 = evaluateAnnualMonthlyCombo(2, 5);
  assert.equal(combo25.tier, "煞疊須化", "2x5 combo must be 煞疊須化");
  const combo69 = evaluateAnnualMonthlyCombo(6, 9);
  assert.ok(combo69.title.includes("火燒天門"), "6x9 combo must identify 火燒天門");

  assert.equal(evaluateFengShuiDegree(180).status, "正線下卦", "180° exact South must be 正線下卦");
  assert.equal(evaluateFengShuiDegree(22.5).status, "大空亡警戒", "22.5° Bagua boundary must warn 大空亡警戒");

  const fsProfile = calculateFengShui(1992, 8, 15, "male", 2026);
  const wuHuangDir = fsProfile.palaces.find((p) => p.starNumber === 5)?.direction;
  const erHeiDir = fsProfile.palaces.find((p) => p.starNumber === 2)?.direction;
  const rooms = buildSixRoomFengShuiGuide({
    facingDir: "東南",
    sittingDir: "西北",
    kuaName: fsProfile.kuaName,
    bestDirections: fsProfile.bestDirections,
    annualPalaces: fsProfile.palaces,
    monthlyChart: feb2026,
    xiYongElement: "火",
  });
  assert.equal(rooms.length, 6, "Must generate all 6 practical living-room Feng Shui cards");
  for (const r of rooms.filter((x) => ["bedroom", "kitchen", "sanctuary"].includes(x.id))) {
    assert.notEqual(r.recommendedDir, wuHuangDir, `${r.roomName} must never recommend 5-Yellow (${wuHuangDir})`);
    assert.notEqual(r.recommendedDir, erHeiDir, `${r.roomName} must never recommend 2-Black (${erHeiDir})`);
  }

  // Verify unified 4-factor master verdict penalizes 大空亡 and builds crisp zero-scroll HUD fields
  const emptyLineVerdict = evaluateLuopanMasterVerdict({
    facingDir: "東北",
    facingMountainName: "丑",
    annualStarNum: 4,
    annualStarName: "四綠文曲",
    annualNature: "吉星",
    personalMatch: "個人吉方",
    isPersonalBest: true,
    starCombo: evaluateAnnualMonthlyCombo(4, 1),
    period9Mountain: PERIOD9_24_MOUNTAIN_DB["丑"],
    degreePrecision: evaluateFengShuiDegree(22.5),
    qimenScore: 78,
    qimenDoor: "開門",
    qimenDeity: "值符",
    qimenRating: "大吉奇門",
    bestQimenDir: "正西",
    bestQimenDoor: "生門",
    shichenLabel: "辰時",
    shichenRange: "07:00–09:00",
  });
  assert.equal(emptyLineVerdict.badgeLabel, "大空亡警戒");
  assert.equal(emptyLineVerdict.tone, "cinnabar");
  assert.ok(emptyLineVerdict.hudOneLiner.length > 10 && emptyLineVerdict.hudDoTag.length > 3);
});

await test("13. GitHub-Integrated Engines: Astro Dignities & Hellenistic Lots, I-Ching 4-View Transforms & HD Bridging Gates", async () => {
  const { calculateNatalChart } = await import("@/lib/engines/natalChartEngine");
  const { evaluateClassicalAstroDignities } = await import("@/lib/data/astroDignitySectDB");
  const { computeIChingFourTransforms } = await import("@/lib/data/ichingTransformDB");
  const { calculateHumanDesign } = await import("@/lib/engines/humanDesignEngine");
  const { analyzeHumanDesignStructure } = await import("@/lib/data/humanDesignBridgingDB");

  // 1. Classical Astro Dignities, Sect & Lots
  const natal = calculateNatalChart(sampleInput);
  const astroDig = evaluateClassicalAstroDignities(natal);
  assert.equal(astroDig.dignities.length, 7, "Must audit all 7 classical planets");
  assert.ok(astroDig.lotOfFortune.house >= 1 && astroDig.lotOfFortune.house <= 12, "Lot of Fortune house must be 1..12");
  assert.ok(astroDig.lotOfSpirit.house >= 1 && astroDig.lotOfSpirit.house <= 12, "Lot of Spirit house must be 1..12");

  // 2. I-Ching 錯綜互卦 (地天泰 111000 -> 錯=天地否 000111, 綜=天地否 000111, 互=雷澤歸妹 110100)
  const transforms = computeIChingFourTransforms("111000");
  assert.equal(transforms.length, 4, "Must compute 本卦/互卦/錯卦/綜卦");
  assert.equal(transforms[0].name, "地天泰");
  assert.equal(transforms[1].name, "雷澤歸妹", "Nuclear hexagram of 地天泰 (111000) must be 雷澤歸妹 (110100)");
  assert.equal(transforms[2].name, "天地否", "Opposite hexagram of 地天泰 must be 天地否");
  assert.equal(transforms[3].name, "天地否", "Inverted hexagram of 地天泰 must be 天地否");

  // 3. Human Design Split-Definition Bridging Gates & 4-Gate Cross
  const hd = calculateHumanDesign(sampleInput);
  const hdStruct = analyzeHumanDesignStructure(hd);
  assert.equal(hdStruct.crossPillars.length, 4, "Must decode all 4 Incarnation Cross gates");
  assert.ok(hdStruct.definitionPlainGuide.length > 10, "Must provide plain definition guide");
});

await test("14. Qimen Dunjia ChaiBu Rotating Plate: JieQi boundary, TianQin carriedStem, JiXing/MenPo/JiuDun & Host-Guest", async () => {
  const { calculateLiveQimenBoard } = await import("@/lib/engines/qimenLiveEngine");
  const { auditQimenPalaceConditions } = await import("@/lib/data/qimenCanonDeepDB");
  const { calculateBazi } = await import("@/lib/engines/baziEngine");
  const { calculateQimen } = await import("@/lib/engines/multiSystemEngine");

  // 2026-12-07 10:52:32 is exact 大雪 -> 00:30 must still be 小雪, 12:00 must be 大雪
  const preDaXue = calculateLiveQimenBoard(new Date(2026, 11, 7, 0, 30, 0));
  const postDaXue = calculateLiveQimenBoard(new Date(2026, 11, 7, 12, 0, 0));
  assert.equal(preDaXue.jieQi, "小雪", "Before 2026 大雪 moment must stay 小雪");
  assert.equal(postDaXue.jieQi, "大雪", "After 2026 大雪 moment must switch to 大雪");
  assert.equal(postDaXue.dunType, "陰遁", "大雪 must be 陰遁");

  // Authentic 天禽隨天芮寄干: exactly 1 outer palace must carry earthPlate[5] on 天芮(禽)
  const centerEarthStem = postDaXue.palaces.find((p) => p.palaceNum === 5)?.earthStem;
  const tianRuiPalace = postDaXue.palaces.find((p) => p.star === "天芮(禽)");
  assert.ok(Boolean(tianRuiPalace), "Outer ring must include 天芮(禽)");
  assert.equal(tianRuiPalace?.carriedStem, centerEarthStem, "天芮(禽) must carry center palace earth stem as 寄干");

  // Verify 擊刑, 門迫 & 天遁 deterministic canon rules
  const jx = auditQimenPalaceConditions({ palaceNum: 3, heavenStem: "戊", earthStem: "乙", door: "開門", deity: "值符" });
  assert.equal(jx.jiXing, "戊擊刑", "戊 in 震3宮 must trigger 戊擊刑");
  assert.equal(jx.menPo, "開門迫宮", "開門 in 震3宮 must trigger 開門迫宮");
  const td = auditQimenPalaceConditions({ palaceNum: 8, heavenStem: "丙", earthStem: "丁", door: "生門", deity: "九天" });
  assert.ok(td.jiuDun.includes("天遁") && td.jiuDun.includes("神遁"), "丙+丁+生門+九天 must detect 天遁 & 神遁");

  // Verify unified Birth-Hour Qimen never leaks 中宮 as auspiciousDirection
  const bz = calculateBazi(sampleInput);
  const birthQm = calculateQimen(bz);
  assert.ok(!birthQm.auspiciousDirection.includes("中宮"), "Birth Qimen must寄坤二 and never output 中宮");
});

await test("15. ZiWei Contextual Synthesis: 70 Domain-Star Readings, 24 Dual-Star Combos, Clamps, Strict Canons & Native Flying SiHua", async () => {
  const { calculateZiWei } = await import("@/lib/engines/ziweiEngine");
  const { computeZiWeiFlyingSiHua } = await import("@/lib/data/ziweiSiHuaFeiXingDB");
  const { matchZiWeiClassicalVerses } = await import("@/lib/data/ziweiClassicsCanonDB");
  const { ZIWEI_STARS_DB, ZIWEI_PATTERNS_DB } = await import("@/lib/data/ziweiStarsDB");
  const {
    ZIWEI_STAR_DOMAIN_DB,
    ZIWEI_DUAL_STAR_COMBOS,
    findZiWeiPalace,
    getStarContextualReading,
    matchDualStarCombo,
    synthesizePalaceReading,
    buildZiWeiSixDomains,
  } = await import("@/lib/data/ziweiSynthesisDB");

  assert.equal(Object.keys(ZIWEI_STAR_DOMAIN_DB).length, 14, "Must cover all 14 major ZiWei stars");
  assert.equal(ZIWEI_DUAL_STAR_COMBOS.length, 24, "Must cover all 24 canonical dual-star combinations");
  assert.ok(Object.keys(ZIWEI_STARS_DB).length >= 50, "ZIWEI_STARS_DB must include 50+ major/minor/adjective stars");
  assert.ok(ZIWEI_PATTERNS_DB.length >= 22, "ZIWEI_PATTERNS_DB must include 22+ canonical patterns");

  // Verify zero repetition across different palace domains for the same star
  const ziweiSelf = getStarContextualReading("紫微", "命宮");
  const ziweiCareer = getStarContextualReading("紫微", "官祿宮");
  const ziweiWealth = getStarContextualReading("紫微", "財帛宮");
  const ziweiLove = getStarContextualReading("紫微", "夫妻宮");
  const ziweiMove = getStarContextualReading("紫微", "遷移宮");
  assert.equal(new Set([ziweiSelf, ziweiCareer, ziweiWealth, ziweiLove, ziweiMove]).size, 5, "All 5 domains for 紫微 must be distinct");

  const combo = matchDualStarCombo(["廉貞", "七殺"]);
  assert.ok(combo && combo.title.includes("廉殺"), "Must match canonical 廉殺 dual-star synergy");

  const zw = calculateZiWei(sampleInput);

  // CRITICAL: Verify findZiWeiPalace resolves iztro short names ("官祿", "財帛", "夫妻", "疾厄") accurately — NEVER falling back to palaces[0]!
  const careerP = findZiWeiPalace(zw.palaces, "官祿宮");
  const wealthP = findZiWeiPalace(zw.palaces, "財帛宮");
  const spouseP = findZiWeiPalace(zw.palaces, "夫妻宮");
  assert.equal(careerP.name, "官祿", "findZiWeiPalace must resolve 官祿宮 to iztro 官祿");
  assert.equal(wealthP.name, "財帛", "findZiWeiPalace must resolve 財帛宮 to iztro 財帛");
  assert.equal(spouseP.name, "夫妻", "findZiWeiPalace must resolve 夫妻宮 to iztro 夫妻");

  // CRITICAL: Verify Northern-School Flying SiHua ONLY flies to native stars, NEVER borrowed stars in empty palaces!
  // On 1992-08-18, 官祿 (index 5) is EMPTY borrowing 天同/巨門 from 夫妻 (index 11).
  // 癸 stem flies 巨門化權 -> MUST land on 夫妻 (native), NOT 官祿 (borrowed)!
  const mingFly = computeZiWeiFlyingSiHua(zw.palaces, "命宮干", "命宮", "癸");
  const juMenTrace = mingFly?.traces.find((t) => t.star === "巨門");
  assert.equal(juMenTrace?.targetPalaceShort, "夫妻", "Flying SiHua must land on native 夫妻宮, never empty borrowed 官祿宮");

  // CRITICAL: Verify strict classical verse matching does NOT false-trigger 日麗中天 on 太陽 in 卯!
  const canon = matchZiWeiClassicalVerses(zw.palaces);
  assert.ok(!canon.matched.some((v) => v.id === "zw-rili"), "太陽居卯 must NOT false-match 日麗中天格 (午宮 only)");
  assert.ok(!canon.matched.some((v) => v.id === "zw-shouliang"), "天梁居卯 must NOT false-match 壽星入廟格 (午宮 only)");
  assert.ok(!canon.matched.some((v) => v.id === "zw-tanlang-huo"), "Must NOT false-match 火貪格 without 火星/鈴星 + 貪狼 in SanFang");

  // Verify EVERY patternBadge emitted by calculateZiWei matches a concrete entry in ZIWEI_PATTERNS_DB
  for (const badge of zw.patternBadges) {
    const hit = ZIWEI_PATTERNS_DB.find(
      (pt) => pt.name === badge || badge.includes(pt.name.replace("格", "")) || pt.name.includes(badge.replace("格", ""))
    );
    assert.ok(Boolean(hit), `Pattern badge "${badge}" must match a concrete entry in ZIWEI_PATTERNS_DB`);
  }

  const syn = synthesizePalaceReading(zw.palaces, 0);
  assert.ok(syn.strengths.length >= 1 && syn.watchouts.length >= 1 && syn.actionCue.length > 8, "Must output balanced evidence-weighted synthesis");

  // CRITICAL: Verify classical 安星法 placement of all 14 auxiliary & malefic stars on 1992-08-18 09:32 (壬申年 七月 巳時)
  const branchOf = (starName) =>
    zw.palaces.find((p) => p.minorStars.some((s) => s.name === starName))?.earthlyBranch;
  assert.equal(branchOf("祿存"), "亥", "壬年祿存必居亥");
  assert.equal(branchOf("擎羊"), "子", "壬年擎羊必居子");
  assert.equal(branchOf("陀羅"), "戌", "壬年陀羅必居戌");
  assert.equal(branchOf("天魁"), "卯", "壬年天魁必居卯");
  assert.equal(branchOf("天鉞"), "巳", "壬年天鉞必居巳");
  assert.equal(branchOf("天馬"), "寅", "申年天馬必居寅");
  assert.equal(branchOf("左輔"), "戌", "七月左輔必居戌");
  assert.equal(branchOf("右弼"), "辰", "七月右弼必居辰");
  assert.equal(branchOf("文昌"), "巳", "巳時文昌必居巳");
  assert.equal(branchOf("文曲"), "酉", "巳時文曲必居酉");
  assert.equal(branchOf("火星"), "未", "申年巳時火星必居未");
  assert.equal(branchOf("鈴星"), "卯", "申年巳時鈴星必居卯");
  assert.equal(branchOf("地劫"), "辰", "巳時地劫必居辰");
  assert.equal(branchOf("地空"), "午", "巳時地空必居午");

  // CRITICAL: Verify ZERO adjective star truncation & 100% DB coverage across all 12 palaces
  const brotherP = findZiWeiPalace(zw.palaces, "兄弟宮");
  assert.ok(brotherP.adjectiveStars.length >= 7, "兄弟宮 must preserve all 7 adjective stars without truncation");
  for (const p of zw.palaces) {
    for (const s of [...p.majorStars, ...p.minorStars]) {
      assert.ok(Boolean(ZIWEI_STARS_DB[s.name]), `Star ${s.name} must exist in ZIWEI_STARS_DB`);
    }
    for (const adj of p.adjectiveStars) {
      assert.ok(Boolean(ZIWEI_STARS_DB[adj]), `Adjective star ${adj} must exist in ZIWEI_STARS_DB`);
    }
  }

  // Verify all 12 palaces produce unique plain-language summaries
  const plainSet = new Set(zw.palaces.map((_, i) => synthesizePalaceReading(zw.palaces, i).plainSummary));
  assert.equal(plainSet.size, 12, "All 12 palaces must produce unique plain-language summaries");

  const six = buildZiWeiSixDomains(zw);
  assert.equal(six.length, 6, "Must build 6 thematic life arena dossiers");
  assert.equal(new Set(six.map((d) => d.summary)).size, 6, "All 6 life domain summaries must be unique");

  // CRITICAL: Verify Topic-Pure Six Life Domains V2 (84 star-arena profiles + zero cross-domain bleed + 6/6 unique strength/watchout/action)
  const { ZIWEI_STAR_SIX_ARENAS_DB, buildZiWeiSixDomainsV2 } = await import("@/lib/data/ziweiSixDomainsDB");
  assert.equal(Object.keys(ZIWEI_STAR_SIX_ARENAS_DB).length, 14, "Must have 14 major stars in ZIWEI_STAR_SIX_ARENAS_DB");
  for (const [star, entry] of Object.entries(ZIWEI_STAR_SIX_ARENAS_DB)) {
    const vals = [entry.career, entry.wealth, entry.love, entry.migration, entry.mind, entry.assets];
    assert.equal(new Set(vals).size, 6, `Star ${star} must have 6 completely distinct life-arena readings`);
    assert.ok(!entry.migration.includes("健康面") && !entry.migration.includes("用眼過度"), `${star} migration arena must NOT bleed into health copy`);
  }
  const sixV2 = buildZiWeiSixDomainsV2(zw);
  assert.equal(sixV2.length, 6, "V2 must return 6 life arena dossiers");
  assert.equal(new Set(sixV2.map((d) => d.summary)).size, 6, "All 6 V2 summaries must be unique");
  assert.equal(new Set(sixV2.map((d) => d.strength)).size, 6, "All 6 V2 strengths must be topic-specific & unique");
  assert.equal(new Set(sixV2.map((d) => d.watchout)).size, 6, "All 6 V2 watchouts must be topic-specific & unique");
  assert.equal(new Set(sixV2.map((d) => d.action)).size, 6, "All 6 V2 actions must be topic-specific & unique");
  const migrationCard = sixV2.find((d) => d.id === "migration");
  assert.ok(migrationCard && !migrationCard.summary.includes("健康面"), "Migration card must strictly cover external/travel/nobleman arena");

  // CRITICAL: Verify Complete 14 × 12 = 168 Pure Star-in-Palace Matrix & Zero Off-Topic Bleed across ALL 12 Palaces!
  const {
    ZIWEI_STAR_OTHER_SIX_DB,
    getPureStarInPalaceReading,
    getPalacePureStrengthWatchout,
  } = await import("@/lib/data/ziweiTwelvePalacesDB");
  const ALL_12_PALACES = ["命宮", "兄弟宮", "夫妻宮", "子女宮", "財帛宮", "疾厄宮", "遷移宮", "僕役宮", "官祿宮", "田宅宮", "福德宮", "父母宮"];
  assert.equal(Object.keys(ZIWEI_STAR_OTHER_SIX_DB).length, 14, "Must cover all 14 major stars in ZIWEI_STAR_OTHER_SIX_DB");
  for (const star of Object.keys(ZIWEI_STAR_SIX_ARENAS_DB)) {
    const readings12 = ALL_12_PALACES.map((pal) => getPureStarInPalaceReading(star, pal));
    assert.ok(readings12.every((r) => typeof r === "string" && r.length >= 20), `All 12 palace readings for ${star} must be rich & non-empty`);
    assert.equal(new Set(readings12).size, 12, `All 12 palace readings for ${star} must be completely distinct (168/168 unique matrix)`);
    const healthTxt = getPureStarInPalaceReading(star, "疾厄宮") || "";
    const brotherTxt = getPureStarInPalaceReading(star, "兄弟宮") || "";
    const friendsTxt = getPureStarInPalaceReading(star, "僕役宮") || "";
    const parentsTxt = getPureStarInPalaceReading(star, "父母宮") || "";
    assert.ok(!healthTxt.includes("人脈圈層") && !healthTxt.includes("伴侶"), `${star} 疾厄宮 must stay strictly on health/stress`);
    assert.ok(!brotherTxt.includes("甜言蜜語") && !brotherTxt.includes("表達愛意"), `${star} 兄弟宮 must NOT bleed into love copy`);
    assert.ok(!friendsTxt.includes("伴侶") && !friendsTxt.includes("吵架"), `${star} 僕役宮 must NOT bleed into love copy`);
    assert.ok(!parentsTxt.includes("創業破局") && !parentsTxt.includes("業務攻堅"), `${star} 父母宮 must NOT bleed into career entrepreneurship copy`);
  }
  const all12SW = zw.palaces.map((_, i) => getPalacePureStrengthWatchout(zw, i));
  assert.equal(new Set(all12SW.map((x) => x.strength)).size, 12, "All 12 palaces must have unique topic-pure strengths");
  assert.equal(new Set(all12SW.map((x) => x.watchout)).size, 12, "All 12 palaces must have unique topic-pure watchouts");
});

await test("16. Cross-Chart Anti-Boilerplate Audit: Astro 48 Lots, Personal 6 Topics, Cross-Verification & Master Overview", async () => {
  const { runUnifiedAnalysis } = await import("@/lib/engines/multiSystemEngine");
  const { buildAstroDeepAnalysis } = await import("@/lib/engines/astroDeepAnalysisEngine");

  const chartA = runUnifiedAnalysis({
    ...sampleInput,
    name: "林承翰",
    date: "1992-08-18",
    time: "09:32",
    gender: "male",
  });
  const chartB = runUnifiedAnalysis({
    ...sampleInput,
    name: "周書妍",
    date: "1988-03-04",
    time: "21:40",
    gender: "female",
  });

  // 1. Astro 4 Arabic Lots & Chart Ruler must differ across different birth charts (zero generic Lot copy!)
  const astroA = buildAstroDeepAnalysis(chartA.natalChart, 34);
  const astroB = buildAstroDeepAnalysis(chartB.natalChart, 38);
  assert.notEqual(astroA.chartRuler.summary, astroB.chartRuler.summary, "Chart Ruler summary must be house-specific");
  const distinctLotDiffs = astroA.lots.filter((l, i) => l.meaning !== astroB.lots[i].meaning).length;
  assert.ok(distinctLotDiffs >= 3, "At least 3/4 Arabic Lots must have distinct house/sign interpretations across different charts");

  // 2. Personal Profile 6 topics must NOT reuse static hardcoded pros/cons!
  for (let i = 0; i < 6; i++) {
    assert.notEqual(
      chartA.personalProfile.topics[i].pros,
      chartB.personalProfile.topics[i].pros,
      `Personal topic ${chartA.personalProfile.topics[i].key} pros must be chart-specific, not static boilerplate`
    );
    assert.notEqual(
      chartA.personalProfile.topics[i].cons,
      chartB.personalProfile.topics[i].cons,
      `Personal topic ${chartA.personalProfile.topics[i].key} cons must be chart-specific, not static boilerplate`
    );
  }

  // 3. Cross-Verification counterEvidence must cite real lowest-scoring system votes (zero static boilerplate!)
  for (const dim of chartA.crossVerification.dimensions) {
    assert.ok(dim.counterEvidence.includes("實盤反證"), `Cross dim ${dim.dimension} must cite live counter-evidence`);
  }
  const distinctCounter = chartA.crossVerification.dimensions.filter(
    (d, i) => d.counterEvidence !== chartB.crossVerification.dimensions[i].counterEvidence
  ).length;
  assert.ok(distinctCounter >= 5, "At least 5/6 Cross-Verification counterEvidence strings must differ across charts");

  // 4. Master Overview Chapters 3 & 4 brightSide/hardTruth must be chart-specific
  assert.notEqual(
    chartA.masterSynthesis.chapters[2].hardTruth,
    chartB.masterSynthesis.chapters[2].hardTruth,
    "Overview Chapter 3 hardTruth must be chart-specific"
  );
  assert.notEqual(
    chartA.masterSynthesis.chapters[3].hardTruth,
    chartB.masterSynthesis.chapters[3].hardTruth,
    "Overview Chapter 4 hardTruth must be chart-specific"
  );
});

const failed = results.filter((r) => !r.ok);
console.log(`\n=== ENGINE TESTS COMPLETE: ${results.length - failed.length}/${results.length} passed ===`);
if (failed.length > 0) process.exit(1);

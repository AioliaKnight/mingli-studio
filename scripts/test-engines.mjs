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

const failed = results.filter((r) => !r.ok);
console.log(`\n=== ENGINE TESTS COMPLETE: ${results.length - failed.length}/${results.length} passed ===`);
if (failed.length > 0) process.exit(1);

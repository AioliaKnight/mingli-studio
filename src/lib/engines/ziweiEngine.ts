import { astro } from "iztro";
import { computeZiWeiFlyingSiHua } from "../data/ziweiSiHuaFeiXingDB";
import { formatZiWeiPalaceName } from "../data/ziweiSynthesisDB";
import type { BirthInput, ZiWeiPalaceView, ZiWeiResult } from "../types";
import { computeTrueSolarTime } from "./trueSolarTime";

// Canonical Ten-Stem ZiWei Flying SiHua table (中州/三合標準十干四化表: 祿, 權, 科, 忌)
const TEN_STEM_SIHUA: Record<string, [string, string, string, string]> = {
  甲: ["廉貞", "破軍", "武曲", "太陽"],
  乙: ["天機", "天梁", "紫微", "太陰"],
  丙: ["天同", "天機", "文昌", "廉貞"],
  丁: ["太陰", "天同", "天機", "巨門"],
  戊: ["貪狼", "太陰", "右弼", "天機"],
  己: ["武曲", "貪狼", "天梁", "文曲"],
  庚: ["太陽", "武曲", "太陰", "天同"],
  辛: ["巨門", "太陽", "文曲", "文昌"],
  壬: ["天梁", "紫微", "左輔", "武曲"],
  癸: ["破軍", "巨門", "太陰", "貪狼"],
};

export function calculateZiWei(input: BirthInput): ZiWeiResult {
  const trueSolar = computeTrueSolarTime(
    input.date,
    input.time,
    input.longitude ?? 120.0,
    input.timezoneOffset ?? 8
  );
  const { year, month, day } = trueSolar.solarDate;
  const solarStr = `${year}-${month}-${day}`;
  const genderLabel = input.gender === "male" ? "男" : "女";

  const astrolabe = astro.bySolar(solarStr, trueSolar.shichenIndex, genderLabel, true, "zh-TW");
  const rawPalaces = astrolabe.palaces;

  const emptyPalaces: ZiWeiResult["emptyPalaces"] = [];
  const siHuaSummary: ZiWeiResult["siHuaSummary"] = [];
  const huaJiAlerts: ZiWeiResult["huaJiAlerts"] = [];

  const palaces: ZiWeiPalaceView[] = rawPalaces.map((p, idx) => {
    const oppIdx = (idx + 6) % 12;
    const triA = (idx + 4) % 12;
    const triB = (idx + 8) % 12;
    const oppPalace = rawPalaces[oppIdx];

    const isEmpty = !p.majorStars || p.majorStars.length === 0;
    const nativeMajorStars = (p.majorStars || []).map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
      mutagen: s.mutagen || undefined,
      borrowed: false,
    }));

    let majorStars = nativeMajorStars;
    let borrowedFrom: string | undefined;
    if (isEmpty && oppPalace && oppPalace.majorStars?.length) {
      borrowedFrom = oppPalace.name;
      majorStars = oppPalace.majorStars.map((s) => ({
        name: s.name,
        brightness: s.brightness || undefined,
        mutagen: s.mutagen || undefined,
        borrowed: true,
      }));
      emptyPalaces.push({
        palace: p.name,
        borrowedFrom: oppPalace.name,
        stars: oppPalace.majorStars.map((s) => s.name),
      });
    }

    const minorStars = (p.minorStars || []).map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
      mutagen: s.mutagen || undefined,
    }));

    // FIX: Collect natal Si Hua (祿權科忌) from ALL native major & minor stars
    // (including 文昌/文曲/左輔/右弼 sitting inside empty palaces!), never borrowed stars.
    for (const s of [...nativeMajorStars, ...minorStars]) {
      if (s.mutagen && ["祿", "權", "科", "忌"].includes(s.mutagen)) {
        siHuaSummary.push({
          mutagen: s.mutagen as "祿" | "權" | "科" | "忌",
          star: s.name,
          palace: p.name,
        });
      }
    }

    return {
      index: idx,
      name: p.name,
      heavenlyStem: p.heavenlyStem,
      earthlyBranch: p.earthlyBranch,
      isBodyPalace: p.isBodyPalace,
      isOriginalPalace: p.isOriginalPalace,
      isEmptyPalace: isEmpty,
      borrowedFrom,
      majorStars,
      minorStars,
      adjectiveStars: (p.adjectiveStars || []).slice(0, 4).map((s) => s.name),
      decadalRange: p.decadal?.range || [0, 0],
      sanFangIndices: [idx, oppIdx, triA, triB],
    };
  });

  // Sort SiHua in canonical order 祿 -> 權 -> 科 -> 忌
  const siHuaOrder: Record<string, number> = { 祿: 0, 權: 1, 科: 2, 忌: 3 };
  siHuaSummary.sort((a, b) => (siHuaOrder[a.mutagen] ?? 9) - (siHuaOrder[b.mutagen] ?? 9));

  // Target year horoscope & full Triple-Level Hua Ji / Hua Lu detection (learnwithu/mingli-master V2)
  const targetYear = input.targetYear || new Date().getFullYear();
  const scope = astrolabe.horoscope(`${targetYear}-06-15`, trueSolar.shichenIndex);
  const yearlyIndex = scope.yearly.index;
  const decadalIndex = scope.decadal.index;
  const yearlyPalace = palaces[yearlyIndex]?.name || "命宮";
  const decadalPalace = palaces[decadalIndex]?.name || "命宮";
  const yearlyMutagens = scope.yearly.mutagen || [];
  const decadalMutagens = scope.decadal.mutagen || [];

  const findNativeStarPalace = (starName: string | undefined) =>
    starName
      ? palaces.find((p) =>
          p.majorStars
            .filter((s) => !s.borrowed)
            .concat(p.minorStars)
            .some((s) => s.name === starName)
        )
      : undefined;

  const natalJi = siHuaSummary.find((s) => s.mutagen === "忌");
  const yearlyLuStar = yearlyMutagens[0];
  const yearlyJiStar = yearlyMutagens[3];
  const decadalJiStar = decadalMutagens[3];

  const decadalJiPalace = findNativeStarPalace(decadalJiStar);
  const yearlyJiPalace = findNativeStarPalace(yearlyJiStar);
  const yearlyLuPalace = findNativeStarPalace(yearlyLuStar);

  let pressureScore = 42;

  if (natalJi) {
    const natalJiPalaceObj = palaces.find((p) => p.name === natalJi.palace);
    const natalJiOpp = natalJiPalaceObj ? palaces[(natalJiPalaceObj.index + 6) % 12]?.name : "";
    const natalJiPalFull = formatZiWeiPalaceName(natalJi.palace);
    const natalJiOppFull = formatZiWeiPalaceName(natalJiOpp || "遷移");
    huaJiAlerts.push({
      level: "留意",
      description: `本命【${natalJi.star}化忌】落入${natalJiPalFull}，並沖照對宮【${natalJiOppFull}】，一生在該領域特別看重與執著，宜先定好邊界與停損再發力。`,
      basis: `本命四化 · ${natalJiPalFull}（${natalJi.star}忌）`,
    });

    if (yearlyPalace === natalJi.palace || yearlyPalace === natalJiOpp) {
      pressureScore += 26;
      huaJiAlerts.push({
        level: "高壓",
        description: `${targetYear} 流年命宮行入【${formatZiWeiPalaceName(yearlyPalace)}】，引動本命化忌軸線（${natalJiPalFull}↔${natalJiOppFull}），該年重大決策忌衝動、合約與合夥條款需逐條核對。`,
        basis: `${targetYear} 流年引動本命化忌軸`,
      });
    }

    // 本命忌 × 大限忌 同宮或對宮疊沖檢測
    if (decadalJiPalace && natalJiPalaceObj) {
      const sameOrOpp =
        decadalJiPalace.index === natalJiPalaceObj.index ||
        decadalJiPalace.index === (natalJiPalaceObj.index + 6) % 12;
      if (sameOrOpp) {
        pressureScore += 14;
        huaJiAlerts.push({
          level: "高壓",
          description: `現行大限【${decadalJiStar}化忌】與本命【${natalJi.star}化忌】同軸交會（${formatZiWeiPalaceName(decadalJiPalace.name)}↔${natalJiPalFull}），此十年大運須以穩健守成與結構化風控為先。`,
          basis: `本命忌 × 大限忌 十年同軸疊加`,
        });
      }
    }
  }

  if (yearlyJiStar && decadalJiStar && yearlyJiStar === decadalJiStar) {
    pressureScore += 22;
    huaJiAlerts.push({
      level: "高壓",
      description: `大限與 ${targetYear} 流年出現「雙化忌疊沖」於【${yearlyJiStar}】（${yearlyJiPalace ? formatZiWeiPalaceName(yearlyJiPalace.name) : "核心宮位"}），該宮與對宮為年度首要風控焦點。`,
      basis: `大限化忌(${decadalJiStar}) × 流年化忌(${yearlyJiStar}) 疊加`,
    });
  } else if (yearlyJiStar && yearlyJiPalace) {
    pressureScore += 12;
    const yearlyJiOppName = formatZiWeiPalaceName(palaces[(yearlyJiPalace.index + 6) % 12]?.name || "對宮");
    huaJiAlerts.push({
      level: "留意",
      description: `${targetYear} 流年【${yearlyJiStar}化忌】落入${formatZiWeiPalaceName(yearlyJiPalace.name)}（沖對宮${yearlyJiOppName}），今年在此領域宜降槓桿、預留安全邊際。`,
      basis: `${targetYear} 流年四化（${scope.yearly.heavenlyStem}干）`,
    });
  }

  // Positive Buffer: 流年化祿照會流年命宮三方四正
  const yearlySanFang = palaces[yearlyIndex]?.sanFangIndices || [];
  if (yearlyLuPalace && yearlySanFang.includes(yearlyLuPalace.index)) {
    pressureScore -= 10;
  }

  // Flying Star Self-Mutagen (飛星四化・宮干離心自化忌 / 自化祿) on 4 core palaces
  const coreSelfCheckNames = new Set(["命宮", "財帛", "官祿", "夫妻"]);
  for (const p of palaces) {
    if (!coreSelfCheckNames.has(p.name)) continue;
    const stemRule = TEN_STEM_SIHUA[p.heavenlyStem];
    if (!stemRule) continue;
    const nativeNames = new Set(
      p.majorStars.filter((s) => !s.borrowed).concat(p.minorStars).map((s) => s.name)
    );
    const [luStar, , , jiStar] = stemRule;
    if (nativeNames.has(jiStar)) {
      pressureScore += 6;
      const palFull = formatZiWeiPalaceName(p.name);
      huaJiAlerts.push({
        level: "留意",
        description: `飛星四化檢出【${palFull}（${p.heavenlyStem}${p.earthlyBranch}）】宮干引發「${jiStar}離心自化忌」，此領域資源易來去匆匆或心態反覆，宜以制度化鎖定機制減少無謂耗損。`,
        basis: `飛星四化 · ${palFull}${p.heavenlyStem}干自化忌(${jiStar})`,
      });
    } else if (nativeNames.has(luStar)) {
      pressureScore -= 3;
    }
  }

  // Authentic Classical ZiWei Pattern Recognition (20+《紫微斗數全書》canonical patterns)
  const mingPalace = palaces.find((p) => p.name === "命宮") || palaces[0];
  const prevPalace = palaces[(mingPalace.index + 11) % 12];
  const nextPalace = palaces[(mingPalace.index + 1) % 12];
  const neighborStars = new Set<string>([
    ...prevPalace.majorStars.map((s) => s.name),
    ...prevPalace.minorStars.map((s) => s.name),
    ...nextPalace.majorStars.map((s) => s.name),
    ...nextPalace.minorStars.map((s) => s.name),
  ]);
  const sanFangStars = new Set<string>();
  const sanFangAllStars = new Set<string>();
  const sanFangHasLu = mingPalace.sanFangIndices.some((idx) =>
    palaces[idx].majorStars.concat(palaces[idx].minorStars).some((s) => s.mutagen === "祿")
  );
  for (const idx of mingPalace.sanFangIndices) {
    for (const s of palaces[idx].majorStars) {
      sanFangStars.add(s.name);
      sanFangAllStars.add(s.name);
    }
    for (const s of palaces[idx].minorStars) sanFangAllStars.add(s.name);
    for (const s of palaces[idx].adjectiveStars) sanFangAllStars.add(s);
  }
  const mingMajorSet = new Set(mingPalace.majorStars.map((s) => s.name));
  const patternBadges: string[] = [];

  if (mingMajorSet.has("紫微") && mingMajorSet.has("天府")) {
    patternBadges.push("紫府同宮尊貴格");
  } else if (sanFangStars.has("紫微") && sanFangStars.has("天府")) {
    patternBadges.push("紫府朝垣統御格");
  }
  if (mingMajorSet.has("紫微") && sanFangAllStars.has("左輔") && sanFangAllStars.has("右弼")) {
    patternBadges.push("君臣慶會領袖格");
  }
  if (sanFangStars.has("七殺") && sanFangStars.has("破軍") && sanFangStars.has("貪狼")) {
    patternBadges.push("殺破狼變動開創格");
  }
  if (sanFangStars.has("天機") && sanFangStars.has("太陰") && sanFangStars.has("天同") && sanFangStars.has("天梁")) {
    patternBadges.push("機月同梁策劃格");
  }
  if (sanFangStars.has("天府") && sanFangStars.has("天相")) {
    patternBadges.push("府相朝垣穩健格");
  }
  if (sanFangStars.has("太陽") && sanFangStars.has("天梁") && (sanFangAllStars.has("文昌") || sanFangAllStars.has("祿存"))) {
    patternBadges.push("陽梁昌祿名譽格");
  }
  if (mingMajorSet.has("武曲") && mingMajorSet.has("貪狼")) {
    patternBadges.push("武貪同行大器晚成格");
  }
  if (mingMajorSet.has("貪狼") && (sanFangAllStars.has("火星") || sanFangAllStars.has("鈴星"))) {
    patternBadges.push("火鈴貪暴發突破格");
  }
  if (mingMajorSet.has("太陽") && mingPalace.earthlyBranch === "午") {
    patternBadges.push("日麗中天尊榮格");
  }
  if (mingMajorSet.has("太陽") && mingPalace.earthlyBranch === "卯") {
    patternBadges.push("日照雷門富貴格");
  }
  if (mingMajorSet.has("太陰") && mingPalace.earthlyBranch === "亥") {
    patternBadges.push("月朗天門清貴格");
  }
  if (mingMajorSet.has("巨門") && (mingPalace.earthlyBranch === "子" || mingPalace.earthlyBranch === "午")) {
    patternBadges.push("石中隱玉大器格");
  }
  if (mingMajorSet.has("天機") && mingMajorSet.has("巨門")) {
    patternBadges.push("機巨同臨謀略格");
  }
  if (sanFangStars.has("太陽") && sanFangStars.has("巨門")) {
    patternBadges.push("巨日會照論辯格");
  }
  if (sanFangHasLu && sanFangAllStars.has("祿存")) {
    patternBadges.push("雙祿交流富厚格");
  }
  if ((sanFangHasLu || sanFangAllStars.has("祿存")) && sanFangAllStars.has("天馬")) {
    patternBadges.push("祿馬交馳遠財格");
  }
  if (neighborStars.has("左輔") && neighborStars.has("右弼")) {
    patternBadges.push("左右夾命得助格");
  }
  if (neighborStars.has("文昌") && neighborStars.has("文曲")) {
    patternBadges.push("昌曲夾命才華格");
  }
  if (mingPalace.isEmptyPalace) {
    patternBadges.push(`命無正曜（借${mingPalace.borrowedFrom}星 · 彈性高）`);
  }
  if (patternBadges.length === 0) {
    patternBadges.push(`${mingPalace.majorStars.map((s) => s.name).join("·") || "主星"}坐命格`);
  }

  const shenPalace = palaces.find((p) => p.isBodyPalace);

  // Compute Northern-School Flying-Star SiHua (本命宮干飛四化 & 流年干飛四化)
  const flyingMing = computeZiWeiFlyingSiHua(
    palaces,
    `本命宮干（${mingPalace.heavenlyStem}${mingPalace.earthlyBranch}）`,
    mingPalace.name,
    mingPalace.heavenlyStem
  );
  const flyingYearly = computeZiWeiFlyingSiHua(
    palaces,
    `${targetYear} 流年干（${scope.yearly.heavenlyStem}）`,
    yearlyPalace,
    scope.yearly.heavenlyStem
  );

  return {
    solarDate: astrolabe.solarDate,
    lunarDate: astrolabe.lunarDate,
    chineseDate: astrolabe.chineseDate,
    fiveElementsClass: astrolabe.fiveElementsClass,
    soulMaster: astrolabe.soul,
    bodyMaster: astrolabe.body,
    mingPalaceBranch: mingPalace.earthlyBranch,
    shenPalaceName: shenPalace?.name || "命宮",
    palaces,
    emptyPalaces,
    siHuaSummary,
    huaJiAlerts,
    flyingSiHua: {
      mingPalace: flyingMing,
      yearly: flyingYearly,
    },
    targetYearInfo: {
      year: targetYear,
      yearlyPalace,
      yearlyStem: scope.yearly.heavenlyStem,
      yearlyMutagens: yearlyMutagens.map((st, i) => `${st}化${["祿", "權", "科", "忌"][i]}`),
      decadalPalace,
      pressureScore: Math.max(20, Math.min(95, pressureScore)),
    },
    patternBadges: patternBadges.slice(0, 4),
  };
}

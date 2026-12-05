import { astro } from "iztro";
import type { BirthInput, ZiWeiPalaceView, ZiWeiResult } from "../types";
import { computeTrueSolarTime } from "./trueSolarTime";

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
    let majorStars = (p.majorStars || []).map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
      mutagen: s.mutagen || undefined,
      borrowed: false,
    }));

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

    // Collect natal Si Hua (祿權科忌) from native stars only (avoid double-counting borrowed)
    if (!isEmpty) {
      for (const s of [...majorStars, ...minorStars]) {
        if (s.mutagen && ["祿", "權", "科", "忌"].includes(s.mutagen)) {
          siHuaSummary.push({
            mutagen: s.mutagen as "祿" | "權" | "科" | "忌",
            star: s.name,
            palace: p.name,
          });
        }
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

  // Target year horoscope & Hua Ji Chong detection (learnwithu/mingli-master V2)
  const targetYear = input.targetYear || new Date().getFullYear();
  const scope = astrolabe.horoscope(`${targetYear}-06-15`, trueSolar.shichenIndex);
  const yearlyIndex = scope.yearly.index;
  const decadalIndex = scope.decadal.index;
  const yearlyPalace = palaces[yearlyIndex]?.name || "命宮";
  const decadalPalace = palaces[decadalIndex]?.name || "命宮";
  const yearlyMutagens = scope.yearly.mutagen || [];
  const decadalMutagens = scope.decadal.mutagen || [];

  const natalJi = siHuaSummary.find((s) => s.mutagen === "忌");
  const yearlyJiStar = yearlyMutagens[3];
  const decadalJiStar = decadalMutagens[3];

  let pressureScore = 42;
  if (natalJi) {
    const natalJiPalaceObj = palaces.find((p) => p.name === natalJi.palace);
    const natalJiOpp = natalJiPalaceObj ? palaces[(natalJiPalaceObj.index + 6) % 12]?.name : "";
    huaJiAlerts.push({
      level: "留意",
      description: `本命【${natalJi.star}化忌】落入${natalJi.palace}，並直接沖照對宮【${natalJiOpp}】，一生在該領域易執著反覆，宜先收斂再發力。`,
      basis: `本命四化 · ${natalJi.palace}（${natalJi.star}忌）`,
    });
    if (yearlyPalace === natalJi.palace || yearlyPalace === natalJiOpp) {
      pressureScore += 28;
      huaJiAlerts.push({
        level: "高壓",
        description: `${targetYear} 流年命宮走入【${yearlyPalace}】，引動本命化忌軸線（${natalJi.palace}↔${natalJiOpp}），該年決策忌衝動、合約與合作需逐條核對。`,
        basis: `${targetYear} 流年引動本命化忌軸`,
      });
    }
  }
  if (yearlyJiStar && decadalJiStar && yearlyJiStar === decadalJiStar) {
    pressureScore += 24;
    huaJiAlerts.push({
      level: "高壓",
      description: `大限與 ${targetYear} 流年出現「雙化忌疊沖」於【${yearlyJiStar}】，該星所在宮位及對宮為年度核心壓力閥。`,
      basis: `大限化忌(${decadalJiStar}) × 流年化忌(${yearlyJiStar}) 疊加`,
    });
  } else if (yearlyJiStar) {
    const hitP = palaces.find((p) => !p.isEmptyPalace && p.majorStars.concat(p.minorStars).some((s) => s.name === yearlyJiStar));
    if (hitP) {
      pressureScore += 12;
      huaJiAlerts.push({
        level: "留意",
        description: `${targetYear} 流年【${yearlyJiStar}化忌】入${hitP.name}，今年在此宮位相關事務宜降槓桿、留安全邊際。`,
        basis: `${targetYear} 流年四化（${scope.yearly.heavenlyStem}干）`,
      });
    }
  }

  // Pattern badges detection
  const mingPalace = palaces.find((p) => p.name === "命宮") || palaces[0];
  const sanFangStars = new Set<string>();
  for (const idx of mingPalace.sanFangIndices) {
    for (const s of palaces[idx].majorStars) sanFangStars.add(s.name);
  }
  const patternBadges: string[] = [];
  if (sanFangStars.has("七殺") && sanFangStars.has("破軍") && sanFangStars.has("貪狼")) {
    patternBadges.push("殺破狼變動開創格");
  }
  if (sanFangStars.has("天機") && sanFangStars.has("太陰") && sanFangStars.has("天同") && sanFangStars.has("天梁")) {
    patternBadges.push("機月同梁策劃格");
  }
  if (sanFangStars.has("紫微") && sanFangStars.has("天府")) {
    patternBadges.push("紫府朝垣統御格");
  }
  if (sanFangStars.has("太陽") && sanFangStars.has("巨門")) {
    patternBadges.push("巨日會照論辯格");
  }
  if (mingPalace.isEmptyPalace) {
    patternBadges.push(`命無正曜（借${mingPalace.borrowedFrom}星 · 能量70%）`);
  }
  if (patternBadges.length === 0) {
    patternBadges.push(`${mingPalace.majorStars.map((s) => s.name).join("·") || "主星"}坐命格`);
  }

  const shenPalace = palaces.find((p) => p.isBodyPalace);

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
    targetYearInfo: {
      year: targetYear,
      yearlyPalace,
      yearlyStem: scope.yearly.heavenlyStem,
      yearlyMutagens: yearlyMutagens.map((st, i) => `${st}化${["祿", "權", "科", "忌"][i]}`),
      decadalPalace,
      pressureScore: Math.min(95, pressureScore),
    },
    patternBadges,
  };
}

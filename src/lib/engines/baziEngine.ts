import { Solar } from "lunar-typescript";
import type {
  BaziResult,
  BirthInput,
  ClassicalCitation,
  DaYunItem,
  ElementName,
  FortuneKLinePoint,
  PillarDetail,
} from "../types";
import { computeTrueSolarTime } from "./trueSolarTime";

export const GAN_ELEMENT: Record<string, ElementName> = {
  甲: "木", 乙: "木",
  丙: "火", 丁: "火",
  戊: "土", 己: "土",
  庚: "金", 辛: "金",
  壬: "水", 癸: "水",
};

export const GAN_POLARITY: Record<string, "陽" | "陰"> = {
  甲: "陽", 乙: "陰",
  丙: "陽", 丁: "陰",
  戊: "陽", 己: "陰",
  庚: "陽", 辛: "陰",
  壬: "陽", 癸: "陰",
};

export const ZHI_ELEMENT: Record<string, ElementName> = {
  子: "水", 丑: "土", 寅: "木", 卯: "木",
  辰: "土", 巳: "火", 午: "火", 未: "土",
  申: "金", 酉: "金", 戌: "土", 亥: "水",
};

export const ELEMENT_PRODUCES: Record<ElementName, ElementName> = {
  木: "火", 火: "土", 土: "金", 金: "水", 水: "木",
};

export const ELEMENT_CONTROLS: Record<ElementName, ElementName> = {
  木: "土", 火: "金", 土: "水", 金: "木", 水: "火",
};

export const ELEMENT_PRODUCED_BY: Record<ElementName, ElementName> = {
  木: "水", 火: "木", 土: "火", 金: "土", 水: "金",
};

export const ELEMENT_CONTROLLED_BY: Record<ElementName, ElementName> = {
  木: "金", 火: "水", 土: "木", 金: "火", 水: "土",
};

const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

const TIAN_YI: Record<string, string[]> = {
  甲: ["丑", "未"], 戊: ["丑", "未"], 庚: ["丑", "未"],
  乙: ["子", "申"], 己: ["子", "申"],
  丙: ["亥", "酉"], 丁: ["亥", "酉"],
  壬: ["卯", "巳"], 癸: ["卯", "巳"],
  辛: ["寅", "午"],
};

const WEN_CHANG: Record<string, string> = {
  甲: "巳", 乙: "午", 丙: "申", 丁: "酉", 戊: "申",
  己: "酉", 庚: "亥", 辛: "子", 壬: "寅", 癸: "卯",
};

const YANG_REN: Record<string, string> = {
  甲: "卯", 乙: "寅", 丙: "午", 丁: "巳", 戊: "午",
  己: "巳", 庚: "酉", 辛: "申", 壬: "子", 癸: "亥",
};

function getYiMa(branch: string): string {
  if ("申子辰".includes(branch)) return "寅";
  if ("寅午戌".includes(branch)) return "申";
  if ("巳酉丑".includes(branch)) return "亥";
  return "巳";
}

function getTaoHua(branch: string): string {
  if ("申子辰".includes(branch)) return "酉";
  if ("寅午戌".includes(branch)) return "卯";
  if ("巳酉丑".includes(branch)) return "午";
  return "子";
}

function getHuaGai(branch: string): string {
  if ("申子辰".includes(branch)) return "辰";
  if ("寅午戌".includes(branch)) return "戌";
  if ("巳酉丑".includes(branch)) return "丑";
  return "未";
}

export function getTenGod(dayGan: string, targetGan: string): string {
  const de = GAN_ELEMENT[dayGan];
  const te = GAN_ELEMENT[targetGan];
  const samePol = GAN_POLARITY[dayGan] === GAN_POLARITY[targetGan];
  if (de === te) return samePol ? "比肩" : "劫財";
  if (ELEMENT_PRODUCES[de] === te) return samePol ? "食神" : "傷官";
  if (ELEMENT_CONTROLS[de] === te) return samePol ? "偏財" : "正財";
  if (ELEMENT_CONTROLLED_BY[de] === te) return samePol ? "七殺" : "正官";
  return samePol ? "偏印" : "正印";
}

function getSeasonalTiaoHou(dayElement: ElementName, monthBranch: string): { text: string; excerpt: string } {
  const isWinter = "亥子丑".includes(monthBranch);
  const isSummer = "巳午未".includes(monthBranch);
  const isSpring = "寅卯辰".includes(monthBranch);

  if (isWinter) {
    return {
      text: "冬令水寒氣凍，首重【丙火】暖局調候，次取戊土制水防寒。",
      excerpt: "《窮通寶典》論冬月生人：寒氣凝結，非丙火照暖不足以發榮，調候為急。",
    };
  }
  if (isSummer) {
    return {
      text: "夏令火炎土燥，首重【壬癸水】潤澤降燥，次取庚辛金發水源。",
      excerpt: "《窮通寶典》論夏月生人：炎暑燥烈，必得壬癸水濟之，始能顯貴清透。",
    };
  }
  if (isSpring) {
    return {
      text: dayElement === "木"
        ? "春木當令生發，宜【丙火】洩秀開華、【庚金】修枝成器。"
        : "春月木旺，視日主喜忌取火通關或金修剪，重在氣勢流通。",
      excerpt: "《窮通寶典》論春月：木氣初萌漸盛，得陽火則榮，得清金則琢。",
    };
  }
  return {
    text: dayElement === "金"
      ? "秋金肅殺當令，宜【丁火】鍛煉成器、壬水淘洗顯光。"
      : "秋月金旺氣收，宜順其清肅之氣，佐以水火既濟平衡寒暖。",
    excerpt: "《窮通寶典》論秋月：金氣漸肅，火煉成器、水洗生輝，忌頑土埋金。",
  };
}

function determinePattern(monthMainTenGod: string, dayGan: string, monthZhi: string): {
  name: string;
  desc: string;
} {
  if (monthMainTenGod === "比肩") {
    return {
      name: "建祿格",
      desc: "月令得祿，日主根氣深厚，喜財官透出以成建祿用財官之局。",
    };
  }
  if (monthMainTenGod === "劫財" || YANG_REN[dayGan] === monthZhi) {
    return {
      name: "月刃格（羊刃駕殺傾向）",
      desc: "月令剛強氣盛，宜七殺制刃或食傷洩秀，忌比劫再重爭財。",
    };
  }
  const map: Record<string, string> = {
    正官: "正官格 — 守序重信，喜財生官、印護官，忌傷官無制直克。",
    七殺: "七殺格 — 魄力果決，喜食神制殺或印星化殺，成權威開創之象。",
    正印: "正印格 — 溫潤重學，喜官殺生印，忌重財直接壞印。",
    偏印: "偏印格（梟神） — 洞察敏銳走偏鋒，喜財制梟或食神配印。",
    正財: "正財格 — 務實積累，喜食傷生財、官星護財，忌比劫無制奪財。",
    偏財: "偏財格 — 格局寬廣善捕捉機會，喜身強任財、官星衛財。",
    食神: "食神格 — 才華輸出穩定，喜財星引通食神生財，忌梟神奪食。",
    傷官: "傷官格 — 銳氣創新敢破框架，喜配印制傷或生財化秀。",
  };
  const desc = map[monthMainTenGod] || "雜氣成格 — 視月令透干取用，靈活變通。";
  return { name: `${monthMainTenGod}格`, desc };
}

function yearGanZhi(year: number): string {
  const offset = ((year - 4) % 60 + 60) % 60;
  return STEMS[offset % 10] + BRANCHES[offset % 12];
}

export function calculateBazi(input: BirthInput): BaziResult {
  const trueSolar = computeTrueSolarTime(
    input.date,
    input.time,
    input.longitude ?? 120.0,
    input.timezoneOffset ?? 8
  );
  const { year, month, day, hour, minute } = trueSolar.solarDate;

  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();

  const yearGan = ec.getYearGan();
  const yearZhi = ec.getYearZhi();
  const monthGan = ec.getMonthGan();
  const monthZhi = ec.getMonthZhi();
  const dayGan = ec.getDayGan();
  const dayZhi = ec.getDayZhi();
  const timeGan = ec.getTimeGan();
  const timeZhi = ec.getTimeZhi();

  const buildPillar = (
    label: PillarDetail["label"],
    gan: string,
    zhi: string,
    hideGans: string[],
    naYin: string,
    lifeStage: string,
    kongWang: string
  ): PillarDetail => ({
    label,
    gan,
    zhi,
    ganZhi: gan + zhi,
    ganElement: GAN_ELEMENT[gan],
    zhiElement: ZHI_ELEMENT[zhi],
    tenGod: label === "日柱" ? "日主" : getTenGod(dayGan, gan),
    hiddenStems: hideGans.map((hg) => ({
      gan: hg,
      element: GAN_ELEMENT[hg],
      tenGod: getTenGod(dayGan, hg),
    })),
    naYin,
    lifeStage,
    kongWang,
  });

  const pillars: PillarDetail[] = [
    buildPillar("年柱", yearGan, yearZhi, ec.getYearHideGan(), ec.getYearNaYin(), ec.getYearDiShi(), ec.getYearXunKong()),
    buildPillar("月柱", monthGan, monthZhi, ec.getMonthHideGan(), ec.getMonthNaYin(), ec.getMonthDiShi(), ec.getMonthXunKong()),
    buildPillar("日柱", dayGan, dayZhi, ec.getDayHideGan(), ec.getDayNaYin(), ec.getDayDiShi(), ec.getDayXunKong()),
    buildPillar("時柱", timeGan, timeZhi, ec.getTimeHideGan(), ec.getTimeNaYin(), ec.getTimeDiShi(), ec.getTimeXunKong()),
  ];

  // Five-element weighted distribution (month branch carries seasonal weight 2.6x)
  const weights: Record<ElementName, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  const counts: Record<ElementName, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  pillars.forEach((p, idx) => {
    const ganW = idx === 2 ? 1.2 : 1.0;
    const zhiW = idx === 1 ? 2.6 : idx === 2 ? 1.5 : 1.1;
    weights[p.ganElement] += ganW;
    weights[p.zhiElement] += zhiW;
    counts[p.ganElement] += 1;
    counts[p.zhiElement] += 1;
  });

  const totalW = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const elements = (["木", "火", "土", "金", "水"] as ElementName[]).reduce((acc, el) => {
    acc[el] = {
      count: counts[el],
      weight: Math.round(weights[el] * 10) / 10,
      pct: Math.round((weights[el] / totalW) * 100),
    };
    return acc;
  }, {} as Record<ElementName, { count: number; weight: number; pct: number }>);

  // Day Master strength (得令 / 得地 / 得勢)
  const dmEl = GAN_ELEMENT[dayGan];
  const resourceEl = ELEMENT_PRODUCED_BY[dmEl];
  const outputEl = ELEMENT_PRODUCES[dmEl];
  const wealthEl = ELEMENT_CONTROLS[dmEl];
  const powerEl = ELEMENT_CONTROLLED_BY[dmEl];

  const monthEl = ZHI_ELEMENT[monthZhi];
  const deLing = monthEl === dmEl || monthEl === resourceEl;

  let deDiCount = 0;
  for (const p of pillars) {
    if (p.zhiElement === dmEl || p.zhiElement === resourceEl || p.hiddenStems.some((h) => h.element === dmEl)) {
      deDiCount += 1;
    }
  }
  let deShiCount = 0;
  for (const p of [pillars[0], pillars[1], pillars[3]]) {
    if (p.ganElement === dmEl || p.ganElement === resourceEl) deShiCount += 1;
  }

  const supportWeight = weights[dmEl] + weights[resourceEl];
  const strengthScore = Math.min(96, Math.max(8, Math.round((supportWeight / totalW) * 100)));

  let strengthLabel: BaziResult["dayMaster"]["strengthLabel"] = "中和";
  if (strengthScore >= 72) strengthLabel = "身極旺";
  else if (strengthScore >= 58) strengthLabel = "身旺";
  else if (strengthScore >= 52) strengthLabel = "中和偏旺";
  else if (strengthScore >= 46) strengthLabel = "中和";
  else if (strengthScore >= 38) strengthLabel = "中和偏弱";
  else if (strengthScore >= 22) strengthLabel = "身弱";
  else strengthLabel = "從格傾向";

  const isStrong = strengthScore >= 52;
  const xiYong: ElementName[] = isStrong ? [outputEl, wealthEl, powerEl] : [resourceEl, dmEl];
  const jiShen: ElementName[] = isStrong ? [dmEl, resourceEl] : [powerEl, wealthEl, outputEl];

  // Pattern from month main hidden stem
  const monthMainTenGod = pillars[1].hiddenStems[0]?.tenGod || getTenGod(dayGan, monthGan);
  const pattern = determinePattern(monthMainTenGod, dayGan, monthZhi);
  const tiaoHou = getSeasonalTiaoHou(dmEl, monthZhi);

  // ShenSha scan
  const shenSha: BaziResult["shenSha"] = [];
  const allBranches = pillars.map((p) => ({ label: p.label, zhi: p.zhi }));
  const tianYiTargets = TIAN_YI[dayGan] || [];
  for (const b of allBranches) {
    if (tianYiTargets.includes(b.zhi)) {
      shenSha.push({ name: "天乙貴人", pillar: b.label, meaning: "逢凶化吉、關鍵時刻易得貴人提攜" });
    }
    if (WEN_CHANG[dayGan] === b.zhi) {
      shenSha.push({ name: "文昌貴人", pillar: b.label, meaning: "思維敏銳、利於學習研究與內容輸出" });
    }
    if (YANG_REN[dayGan] === b.zhi) {
      shenSha.push({ name: "羊刃", pillar: b.label, meaning: "果斷剛烈有衝勁，須防情緒過急與冒進" });
    }
    if (getYiMa(yearZhi) === b.zhi || getYiMa(dayZhi) === b.zhi) {
      shenSha.push({ name: "驛馬", pillar: b.label, meaning: "主變動遠行、跨境發展或頻繁轉場" });
    }
    if (getTaoHua(yearZhi) === b.zhi || getTaoHua(dayZhi) === b.zhi) {
      shenSha.push({ name: "咸池桃花", pillar: b.label, meaning: "人緣魅力與公眾影響力強，利於社交傳播" });
    }
    if (getHuaGai(yearZhi) === b.zhi || getHuaGai(dayZhi) === b.zhi) {
      shenSha.push({ name: "華蓋", pillar: b.label, meaning: "獨立思考、重精神世界與獨到見解" });
    }
  }
  // Deduplicate ShenSha by name+pillar
  const uniqueShenSha = Array.from(
    new Map(shenSha.map((s) => [`${s.name}:${s.pillar}`, s])).values()
  ).slice(0, 8);

  // Nine-books classical citations (jinchenma94/bazi-skill)
  const citations: ClassicalCitation[] = [
    {
      book: "《子平真詮》",
      topic: `格局定性：${pattern.name}`,
      excerpt: "「八字用神，專求月令，以日干配月令地支，而生克不同，格局分焉。」",
      interpretation: pattern.desc,
      basis: `月支【${monthZhi}】主氣藏干為【${pillars[1].hiddenStems[0]?.gan || monthGan}】（${monthMainTenGod}）`,
    },
    {
      book: "《窮通寶典》",
      topic: `季節調候：${dayGan}${dmEl}生於${monthZhi}月`,
      excerpt: tiaoHou.excerpt,
      interpretation: tiaoHou.text,
      basis: `日主【${dayGan}${dmEl}】× 月令【${monthZhi}】寒暖燥濕分析`,
    },
    {
      book: "《滴天髓》",
      topic: `日主強弱：${strengthLabel}（${strengthScore}分）`,
      excerpt: "「能知衰旺之真機，其於三命之奧，思過半矣。」",
      interpretation: isStrong
        ? `命局印比幫身比重達 ${strengthScore}%（得令：${deLing ? "是" : "否"}，得地 ${deDiCount} 柱），氣勢偏旺，宜以【${xiYong.join("、")}】洩秀耗身取貴。`
        : `命局印比幫身比重為 ${strengthScore}%（得令：${deLing ? "是" : "否"}，得地 ${deDiCount} 柱），宜以【${xiYong.join("、")}】生扶強根，忌再逢【${jiShen.slice(0, 2).join("、")}】過度克洩。`,
      basis: `五行權重分布：木${elements.木.pct}% 火${elements.火.pct}% 土${elements.土.pct}% 金${elements.金.pct}% 水${elements.水.pct}%`,
    },
    {
      book: "《三命通會》",
      topic: `日柱本象：${pillars[2].ganZhi}（${pillars[2].naYin}）`,
      excerpt: "「日干為己身，日支為配偶與根基，十神透干見其心性，納音觀其氣象。」",
      interpretation: `日柱【${pillars[2].ganZhi}】坐下【${pillars[2].hiddenStems[0]?.tenGod || "比肩"}】，十二長生居【${pillars[2].lifeStage}】，搭配時干【${pillars[3].tenGod}】主晚景與事業收成傾向。`,
      basis: `日柱納音【${pillars[2].naYin}】｜日柱空亡【${pillars[2].kongWang}】`,
    },
  ];

  // DaYun calculation via lunar-typescript
  const genderFlag = input.gender === "male" ? 1 : 0;
  const yun = ec.getYun(genderFlag);
  const rawDaYun = yun.getDaYun();
  const daYun: DaYunItem[] = [];

  for (let i = 1; i < Math.min(rawDaYun.length, 9); i++) {
    const dy = rawDaYun[i];
    const gz = dy.getGanZhi();
    if (!gz || gz.length < 2) continue;
    const g = gz[0];
    const z = gz[1];
    const gEl = GAN_ELEMENT[g];
    const zEl = ZHI_ELEMENT[z];
    const favScore =
      (xiYong.includes(gEl) ? 1 : jiShen.includes(gEl) ? -1 : 0) +
      (xiYong.includes(zEl) ? 1.5 : jiShen.includes(zEl) ? -1.5 : 0);

    const favorability: DaYunItem["favorability"] =
      favScore >= 1 ? "喜用" : favScore <= -1 ? "忌神" : "中性";
    const tenGod = getTenGod(dayGan, g);
    daYun.push({
      index: i,
      startAge: dy.getStartAge(),
      endAge: dy.getEndAge(),
      startYear: dy.getStartYear(),
      endYear: dy.getEndYear(),
      ganZhi: gz,
      ganTenGod: tenGod,
      element: zEl,
      favorability,
      summary:
        favorability === "喜用"
          ? `【${tenGod}】主事且大運地支【${z}${zEl}】為喜用，宜把握擴張、累積資產與關鍵突破。`
          : favorability === "忌神"
          ? `大運五行【${zEl}】偏忌，宜守成控槓桿、重現金流與風控，避免盲目擴張。`
          : `運勢平穩過渡，【${tenGod}】特質顯現，適合打磨技能與佈局長期籌碼。`,
    });
  }

  // Generate 60-year Fortune K-Line OHLC JSON (xuemian168/bazi-skill feature)
  const fortuneKLine: FortuneKLinePoint[] = [];
  let prevClose = 55;
  const startKYear = Math.max(year + 15, (input.targetYear || new Date().getFullYear()) - 15);
  for (let y = startKYear; y < startKYear + 45; y++) {
    const age = y - year + 1;
    const lgz = yearGanZhi(y);
    const lg = lgz[0];
    const lz = lgz[1];
    const activeDy = daYun.find((d) => y >= d.startYear && y <= d.endYear) || daYun[0];
    const dyBoost = activeDy
      ? activeDy.favorability === "喜用"
        ? 8
        : activeDy.favorability === "忌神"
        ? -7
        : 1
      : 0;

    const gEl = GAN_ELEMENT[lg];
    const zEl = ZHI_ELEMENT[lz];
    const yearDelta =
      (xiYong.includes(gEl) ? 6 : jiShen.includes(gEl) ? -6 : 0) +
      (xiYong.includes(zEl) ? 9 : jiShen.includes(zEl) ? -8 : 0);

    // Clash with day branch introduces larger candle wick volatility
    const clashes = ["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"];
    const isDayClash = clashes.some((c) => c.includes(lz) && c.includes(dayZhi) && lz !== dayZhi);

    const open = Math.round(prevClose);
    const rawClose = Math.min(95, Math.max(18, open * 0.55 + (55 + dyBoost + yearDelta) * 0.45 + (isDayClash ? -5 : 2)));
    const close = Math.round(rawClose);
    const wickVol = isDayClash ? 12 : 6;
    const high = Math.min(98, Math.max(open, close) + wickVol);
    const low = Math.max(10, Math.min(open, close) - (isDayClash ? 11 : 5));
    const trend: FortuneKLinePoint["trend"] = close > open + 1 ? "bull" : close < open - 1 ? "bear" : "flat";

    const lTenGod = getTenGod(dayGan, lg);
    const tags: string[] = [lTenGod];
    if (activeDy?.favorability === "喜用") tags.push("喜用大運");
    if (isDayClash) tags.push("沖日支波動");
    if (xiYong.includes(zEl)) tags.push(`喜${zEl}`);

    fortuneKLine.push({
      year: y,
      age,
      ganZhi: lgz,
      daYun: activeDy?.ganZhi || "起運前",
      open,
      high,
      low,
      close,
      trend,
      highlight:
        trend === "bull"
          ? `${lgz}年【${lTenGod}】發力，流年五行【${zEl}】助勢，動能轉強`
          : trend === "bear"
          ? `${lgz}年波動加大${isDayClash ? "（逢日支沖動）" : ""}，宜先守後攻`
          : `${lgz}年結構換手整理，適合累積實力與耐心等待`,
      tags,
    });
    prevClose = close;
  }

  const prevJie = lunar.getPrevJieQi(false);
  const nextJie = lunar.getNextJieQi(false);

  return {
    solarText: `${solar.getYear()}年${solar.getMonth()}月${solar.getDay()}日 ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    lunarText: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()} ${lunar.getTimeZhi()}時`,
    zodiac: lunar.getYearShengXiao(),
    jieQiContext: `${prevJie?.getName() || "節氣"}後 · 距${nextJie?.getName() || "下節氣"}`,
    trueSolar,
    pillars,
    dayMaster: {
      gan: dayGan,
      element: dmEl,
      polarity: GAN_POLARITY[dayGan],
      strengthScore,
      strengthLabel,
      deLing,
      deDiCount,
      deShiCount,
      patternName: pattern.name,
      xiYong,
      jiShen,
      tiaoHou: tiaoHou.text,
    },
    elements,
    shenSha: uniqueShenSha,
    citations,
    daYun,
    fortuneKLine,
  };
}

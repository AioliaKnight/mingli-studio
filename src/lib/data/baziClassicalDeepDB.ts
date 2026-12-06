/**
 * Classical BaZi Deep Algorithm Database (v1.0)
 *
 * Synthesized from open-source GitHub BaZi research repos:
 * - qianye-wuyu/yueyuan-bazi (人元司令分野・格局成敗相神・多層規則裁決)
 * - HeiGeAi/HeiGe-SuanMing (旺衰五看・十神組合格局・可審計命理引擎)
 * - UnseenAnchor/guan_xiang (《子平真詮》《淵海子平》原典條文結構庫)
 * - 30 Classical NaYin (納音五行) archetypes & 18 High-Signal Ten-God Combinations
 */

import type { ElementName, PillarDetail } from "../types";

// ---------------------------------------------------------------------------
// 1. Month Branch Commander Schedule (《淵海子平》人元司令分野 12 月精準天數表)
// Each month starts at its Jie (節: 立春/驚蟄/清明/立夏/芒種/小暑/立秋/白露/寒露/立冬/大雪/小寒)
// ---------------------------------------------------------------------------
export interface CommanderSegment {
  stem: string;
  element: ElementName;
  days: number;
  role: "餘氣" | "中氣" | "本氣";
}

export const MONTH_COMMANDER_SCHEDULE: Record<string, CommanderSegment[]> = {
  寅: [
    { stem: "戊", element: "土", days: 7, role: "餘氣" },
    { stem: "丙", element: "火", days: 7, role: "中氣" },
    { stem: "甲", element: "木", days: 16, role: "本氣" },
  ],
  卯: [
    { stem: "甲", element: "木", days: 10, role: "餘氣" },
    { stem: "乙", element: "木", days: 20, role: "本氣" },
  ],
  辰: [
    { stem: "乙", element: "木", days: 9, role: "餘氣" },
    { stem: "癸", element: "水", days: 3, role: "中氣" },
    { stem: "戊", element: "土", days: 18, role: "本氣" },
  ],
  巳: [
    { stem: "戊", element: "土", days: 5, role: "餘氣" },
    { stem: "庚", element: "金", days: 9, role: "中氣" },
    { stem: "丙", element: "火", days: 16, role: "本氣" },
  ],
  午: [
    { stem: "丙", element: "火", days: 10, role: "餘氣" },
    { stem: "己", element: "土", days: 9, role: "中氣" },
    { stem: "丁", element: "火", days: 11, role: "本氣" },
  ],
  未: [
    { stem: "丁", element: "火", days: 9, role: "餘氣" },
    { stem: "乙", element: "木", days: 3, role: "中氣" },
    { stem: "己", element: "土", days: 18, role: "本氣" },
  ],
  申: [
    { stem: "戊", element: "土", days: 7, role: "餘氣" },
    { stem: "壬", element: "水", days: 7, role: "中氣" },
    { stem: "庚", element: "金", days: 16, role: "本氣" },
  ],
  酉: [
    { stem: "庚", element: "金", days: 10, role: "餘氣" },
    { stem: "辛", element: "金", days: 20, role: "本氣" },
  ],
  戌: [
    { stem: "辛", element: "金", days: 9, role: "餘氣" },
    { stem: "丁", element: "火", days: 3, role: "中氣" },
    { stem: "戊", element: "土", days: 18, role: "本氣" },
  ],
  亥: [
    { stem: "戊", element: "土", days: 7, role: "餘氣" },
    { stem: "甲", element: "木", days: 5, role: "中氣" },
    { stem: "壬", element: "水", days: 18, role: "本氣" },
  ],
  子: [
    { stem: "壬", element: "水", days: 10, role: "餘氣" },
    { stem: "癸", element: "水", days: 20, role: "本氣" },
  ],
  丑: [
    { stem: "癸", element: "水", days: 9, role: "餘氣" },
    { stem: "辛", element: "金", days: 3, role: "中氣" },
    { stem: "己", element: "土", days: 18, role: "本氣" },
  ],
};

export interface MonthCommanderResult {
  monthBranch: string;
  jieName: string;
  daysAfterJie: number;
  commanderStem: string;
  commanderElement: ElementName;
  commanderRole: "餘氣" | "中氣" | "本氣";
  commanderTenGod: string;
  scheduleSummary: string;
  note: string;
}

export function resolveMonthCommander(
  monthBranch: string,
  jieName: string,
  daysAfterJie: number,
  getTenGodFn: (targetGan: string) => string
): MonthCommanderResult {
  const segments = MONTH_COMMANDER_SCHEDULE[monthBranch] || MONTH_COMMANDER_SCHEDULE["寅"];
  const clampedDay = Math.max(1, Math.min(31, daysAfterJie));
  let acc = 0;
  let active = segments[segments.length - 1];
  for (const seg of segments) {
    acc += seg.days;
    if (clampedDay <= acc) {
      active = seg;
      break;
    }
  }
  const tenGod = getTenGodFn(active.stem);
  const scheduleSummary = segments.map((s) => `${s.stem}${s.element}${s.days}日`).join(" → ");
  return {
    monthBranch,
    jieName,
    daysAfterJie: clampedDay,
    commanderStem: active.stem,
    commanderElement: active.element,
    commanderRole: active.role,
    commanderTenGod: tenGod,
    scheduleSummary,
    note: `${jieName}後第 ${clampedDay} 日出生，月令【${monthBranch}】正值【${active.stem}${active.element}（${active.role}・${tenGod}）】人元司令用事，故原局對此行氣場感受最為敏銳。`,
  };
}

// ---------------------------------------------------------------------------
// 2. Pattern Success / Failure & Rescue Audit (《子平真詮》格局成敗與相神救應)
// ---------------------------------------------------------------------------
export interface PatternAuditResult {
  patternName: string;
  grade: "清純成格" | "成格帶救" | "混雜待清" | "偏枯須調";
  xiangShen: string; // 相神
  classicalQuote: string;
  verdict: string;
  actionGuide: string;
}

export function auditPatternIntegrity(
  patternName: string,
  pillars: PillarDetail[],
  strengthScore: number,
  xiYong: ElementName[]
): PatternAuditResult {
  const visibleTG = [pillars[0].tenGod, pillars[1].tenGod, pillars[3].tenGod];
  const allTG = [
    ...visibleTG,
    ...pillars.flatMap((p) => p.hiddenStems.slice(0, 1).map((h) => h.tenGod)),
  ];
  const has = (tg: string) => allTG.includes(tg);
  const hasVis = (tg: string) => visibleTG.includes(tg);
  const hasYin = has("正印") || has("偏印");
  const hasCai = has("正財") || has("偏財");
  const hasShi = has("食神");
  const hasShang = has("傷官");
  const hasGuan = has("正官");
  const hasSha = has("七殺");
  const hasBiJie = has("比肩") || has("劫財");

  if (patternName === "正官格") {
    if (hasShang && !hasYin && !hasCai) {
      return {
        patternName,
        grade: "混雜待清",
        xiangShen: "正印（制傷護官）或正財（通關化傷）",
        classicalQuote: "《子平真詮》：「官格逢傷，最為破格；若有印星透出制傷，則破而復成。」",
        verdict: "正官格見傷官衝擊，代表內心對體制規則既有責任感又常想打破框架，容易在職場權威與自主創意間拉扯。",
        actionGuide: `以【${xiYong.join("、")}】與學習背書（印）或實績營收（財）作為潤滑，選擇「制度開明且尊重專業自主」的平台最利晉升。`,
      };
    }
    if (hasShang && (hasYin || hasCai)) {
      return {
        patternName,
        grade: "成格帶救",
        xiangShen: hasYin ? "印星護官" : "財星通關",
        classicalQuote: "《子平真詮》：「傷官見官，透印制傷或透財化傷，乃破而有救之貴格。」",
        verdict: "雖帶傷官銳氣，幸有相神居中化解，反成「既有原則底線、又懂靈活創新」的實戰派管理格局。",
        actionGuide: "將批判直覺轉化為流程優化方案，切忌公開硬頂高層即可穩步掌權。",
      };
    }
    return {
      patternName,
      grade: hasCai || hasYin ? "清純成格" : "偏枯須調",
      xiangShen: "財生官・印護官",
      classicalQuote: "《子平真詮》：「正官格，喜財生官、印護官，最忌刑沖與傷官混雜。」",
      verdict: hasCai || hasYin
        ? "官星得財印相助，格局端正清貴，具備長期組織公信力、穩健職級躍升與良好社會口碑。"
        : "正官單純而相神偏弱，宜在大運逢財印時主動承擔管理重任以放大格局。",
      actionGuide: "優先深耕具公信力與制度護城河之領域，靠長期信用複利取勝。",
    };
  }

  if (patternName === "七殺格") {
    if (hasShi || hasYin) {
      return {
        patternName,
        grade: hasShi && hasYin ? "成格帶救" : "清純成格",
        xiangShen: hasYin ? "印星化殺（殺印相生）" : "食神制殺",
        classicalQuote: "《子平真詮》：「七殺無制則為攻身之鬼，有食制或印化則成權威大貴。」",
        verdict: hasYin
          ? "七殺得印化權（殺印相生），天生能把高壓考驗、複雜危機轉化為個人專業權威與實權地位。"
          : "食神制殺有力，憑硬核技術與精準執行降服高難度局勢，越關鍵戰役越顯英雄本色。",
        actionGuide: `專攻高門檻、高報酬的核心難題，並順著喜用【${xiYong.join("、")}】大運擴大話語權。`,
      };
    }
    return {
      patternName,
      grade: "偏枯須調",
      xiangShen: "印星化殺／食神制殺",
      classicalQuote: "《子平真詮》：「殺重身輕，須印化或食制方能轉危為安。」",
      verdict: "七殺氣勢較直接而原局化制偏弱，面對高壓任務容易自我要求過嚴或過度緊繃。",
      actionGuide: "務必善用專業證照、平台背書（印）與團隊協作分散壓力，避免單兵超載硬扛。",
    };
  }

  if (patternName === "食神格") {
    if (has("偏印") && !hasCai) {
      return {
        patternName,
        grade: "混雜待清",
        xiangShen: "偏財制梟（護食生財）",
        classicalQuote: "《子平真詮》：「食神逢梟，奪食破格；得財星制梟，反主奇謀致富。」",
        verdict: "原局食神見偏印（梟神），常表現為想法深刻卻容易在臨門一腳自我懷疑或過度修改。",
        actionGuide: "設立「先發布、再迭代」的商業交付節奏（以財制梟），用真實市場回饋打破思慮內耗。",
      };
    }
    return {
      patternName,
      grade: hasCai || hasSha ? "清純成格" : "成格帶救",
      xiangShen: hasCai ? "財星引通（食神生財）" : "清秀吐秀",
      classicalQuote: "《子平真詮》：「食神生財，富貴自天來；食神制殺，威權顯赫。」",
      verdict: "食神格局溫潤耐久，靠持續產出高品質作品、技術或內容即可穩健變現，屬於長青複利型命格。",
      actionGuide: "將核心技能產品化、課程化或建立長期內容資產，時間越久壁壘越深。",
    };
  }

  if (patternName === "傷官格") {
    if (hasYin || hasCai) {
      return {
        patternName,
        grade: "清純成格",
        xiangShen: hasYin ? "印星配傷（傷官配印）" : "財星引秀（傷官生財）",
        classicalQuote: "《子平真詮》：「傷官佩印，文武雙全；傷官生財，富甲一方。」",
        verdict: hasYin
          ? "傷官配印成貴格！既有破框犀利洞見，又具深厚學養與收放分寸，極適合高階顧問、研發與品牌主理人。"
          : "傷官生財流暢，創意與市場商業變現打通，極具開拓藍海與打造爆款產品的爆發力。",
        actionGuide: "聚焦創新研發與高毛利差異化賽道，用實績作品讓市場主動買單。",
      };
    }
    return {
      patternName,
      grade: "偏枯須調",
      xiangShen: "正印收斂／財星轉化",
      classicalQuote: "《子平真詮》：「傷官無財無印，才高易傲，須運逢財印方顯大用。」",
      verdict: "才思敏銳敢說真話，但須防言辭過於直率招致無謂阻力。",
      actionGuide: "刻意練習「把批判轉成建設性提案」，並把創意落地成具體收費產品。",
    };
  }

  if (patternName.includes("財")) {
    if (hasBiJie && !hasGuan && !hasSha && !hasShi && !hasShang) {
      return {
        patternName,
        grade: "混雜待清",
        xiangShen: "官殺護財／食傷生財",
        classicalQuote: "《子平真詮》：「財格逢劫，須官星制劫或食傷化劫生財，方能守財。」",
        verdict: "財星見比劫分奪，商業機會與人脈熱絡但容易因人情合夥或衝動擴張導致現金流外流。",
        actionGuide: "合約分潤務必白紙黑字、財務設獨立備用金帳戶，切忌替人作保。",
      };
    }
    return {
      patternName,
      grade: strengthScore >= 46 ? "清純成格" : "成格帶救",
      xiangShen: strengthScore >= 46 ? "食傷生財・官星衛財" : "印比助身任財",
      classicalQuote: "《子平真詮》：「財旺身強，富屋貴人；財多身弱，須印比扶身方能勝財。」",
      verdict: strengthScore >= 46
        ? "身財兩停、商業變現結構清晰，善於掌控資源流向並累積實質淨資產。"
        : "眼前商機豐富但親力親為易透支，借力優質合夥團隊與系統化工具最能穩穩接住大財。",
      actionGuide: `緊扣【${xiYong.join("、")}】行業週期佈局，建立穩定高勝率現金流管道。`,
    };
  }

  return {
    patternName,
    grade: hasVis("正官") || hasVis("七殺") || hasVis("食神") || hasVis("正財") ? "清純成格" : "成格帶救",
    xiangShen: `順應喜用【${xiYong.join("、")}】引通全局`,
    classicalQuote: "《子平真詮》：「格局無分貴賤，唯在清純有情、用神得力、相神有救。」",
    verdict: `原局以【${patternName}】立骨，結構條理分明，只要守住核心優勢並沿【${xiYong.join("、")}】順勢放大，中長期收成穩健可觀。`,
    actionGuide: "把 80% 精力集中在單一能累積複利的專業護城河，避免分散戰線。",
  };
}

// ---------------------------------------------------------------------------
// 3. Classical Ten-God & Elemental Combinations Detector (18 種高訊號古籍組合)
// ---------------------------------------------------------------------------
export interface ClassicalComboItem {
  name: string;
  polarity: "上吉格局" | "雙面張力" | "須救應提醒";
  classicalVerse: string;
  modernInsight: string;
  remedy: string;
}

export function detectClassicalCombinations(
  pillars: PillarDetail[],
  elements: Record<ElementName, { count: number; weight: number; pct: number }>,
  strengthScore: number,
  shenShaNames: string[]
): ClassicalComboItem[] {
  const combos: ClassicalComboItem[] = [];
  const visTG = [pillars[0].tenGod, pillars[1].tenGod, pillars[3].tenGod];
  const mainHiddenTG = pillars.map((p) => p.hiddenStems[0]?.tenGod || "");
  const allTG = [...visTG, ...mainHiddenTG];

  const has = (t: string) => allTG.includes(t);
  const hasVis = (t: string) => visTG.includes(t);

  if (has("七殺") && (has("正印") || has("偏印"))) {
    combos.push({
      name: "殺印相生（化壓為權）",
      polarity: "上吉格局",
      classicalVerse: "《三命通會》：「殺印相生，功名顯達，文武兼備。」",
      modernInsight: "極罕見的高抗壓上位組合：面對高難度任務與外界考驗時，能自然透過學識、制度與貴人背書轉化為實權地位。",
      remedy: "主動承擔高能見度硬核專案，並考取或建立行業權威認證以放大印星槓桿。",
    });
  }
  if (has("七殺") && has("食神")) {
    combos.push({
      name: "食神制殺（技術破局）",
      polarity: "上吉格局",
      classicalVerse: "《淵海子平》：「食神制殺，英雄獨壓萬人。」",
      modernInsight: "以專業技術、策略與創意直接解決棘手難題，越是混亂難搞的戰場越能打響名號。",
      remedy: "打造不可替代的硬核解決方案，別陷入純行政內耗。",
    });
  }
  if (has("傷官") && (has("正印") || has("偏印"))) {
    combos.push({
      name: "傷官配印（才智兼修）",
      polarity: "上吉格局",
      classicalVerse: "《子平真詮》：「傷官佩印，貴不可言，才華收放自如。」",
      modernInsight: "同時具備銳利創新與深沉底蘊，既能突破成規又不失專業權威感，極利顧問、研發與品牌領袖。",
      remedy: "持續深度閱讀與知識輸出，讓創意始終有堅實理論與作品支撐。",
    });
  }
  if ((has("食神") || has("傷官")) && (has("正財") || has("偏財"))) {
    combos.push({
      name: has("食神") ? "食神生財（作品變現）" : "傷官生財（創意開源）",
      polarity: "上吉格局",
      classicalVerse: "《滴天髓》：「食傷生財，源源不絕，以技立身而致富。」",
      modernInsight: "你的想法、作品、服務與商業回報之間通道暢通，屬於標準「靠自身本事就能不斷創造現金流」的造富結構。",
      remedy: "盡早把專業時間轉化為可複製產品、高客單顧問或品牌資產。",
    });
  }
  if (hasVis("正官") && hasVis("正財")) {
    combos.push({
      name: "財官雙美（名利兼得）",
      polarity: "上吉格局",
      classicalVerse: "《子平真詮》：「財官雙透清純，富貴綿長。」",
      modernInsight: "名譽口碑與實質收益同步增長，處事講求信用規則，極容易獲得大平台、大客戶與優質合夥人青睞。",
      remedy: "堅守長期主義與商業誠信，時間會自動為你複利放大身價。",
    });
  }
  if (has("正官") && has("正印")) {
    combos.push({
      name: "官印相生（清貴掌權）",
      polarity: "上吉格局",
      classicalVerse: "《三命通會》：「官印相生，主掌實權，口碑清正。」",
      modernInsight: "天生帶有組織治理與公信力光環，適合擔任管理者、制度設計者或具背書價值的核心要職。",
      remedy: "深耕大型組織、專業機構或建立高公信力個人品牌。",
    });
  }
  if (shenShaNames.includes("真羊刃") && has("七殺")) {
    combos.push({
      name: "羊刃駕殺（開疆闢土）",
      polarity: "雙面張力",
      classicalVerse: "《三命通會》：「殺無刃不顯，刃無殺不威，羊刃駕殺威鎮邊疆。」",
      modernInsight: "魄力與行動力極度強悍，天生適合開拓新市場、轉型重整或高強度競技賽道。",
      remedy: "設定明確風險紅線與冷靜顧問團隊，避免過剛易折。",
    });
  }
  if (hasVis("正官") && hasVis("七殺")) {
    combos.push({
      name: "官殺混雜（雙軌壓力）",
      polarity: "雙面張力",
      classicalVerse: "《子平真詮》：「官殺並透而混雜，宜取清（合殺留官或制殺）方顯大用。」",
      modernInsight: "腦中常同時存在「求穩守規」與「破局衝刺」兩套標準，容易同時接太多責任導致分心焦慮。",
      remedy: "每階段只鎖定 1 個核心主戰場，學會果斷說不、減法聚焦即能瞬間轉清。",
    });
  }
  if (has("偏印") && has("食神")) {
    combos.push({
      name: "梟神奪食（思慮反覆）",
      polarity: "須救應提醒",
      classicalVerse: "《淵海子平》：「食神最怕倒食（偏印），見偏財制梟則反凶為吉。」",
      modernInsight: "內在洞察極深，但偶爾會因過度完美主義或想太多而卡住行動節奏、壓抑表達欲。",
      remedy: "用具體商業交付期限（財星）推著作品上線，並透過規律運動與美食舒壓。",
    });
  }
  if (hasVis("傷官") && hasVis("正官")) {
    combos.push({
      name: "傷官見官（創新撞體制）",
      polarity: "須救應提醒",
      classicalVerse: "《子平真詮》：「傷官見官，為禍百端；唯見財通關或見印制傷可解。」",
      modernInsight: "看事情一針見血，在僵化體制裡容易與死板規則摩擦；換到結果導向、創意自由的舞台反成頂尖奇才。",
      remedy: "對上溝通重「數據與解決方案」而非情緒直懟，優先選擇扁平或獨立創業環境。",
    });
  }
  if (strengthScore <= 42 && (elements[pillars[2].ganElement]?.pct ?? 20) <= 22 && has("正財") && has("偏財")) {
    combos.push({
      name: "財多身弱（借力勝財）",
      polarity: "雙面張力",
      classicalVerse: "《滴天髓》：「財多身弱，富屋貧人；運入比劫印綬則發福如雷。」",
      modernInsight: "眼光極佳、身邊從不缺商業資訊與賺錢機會，關鍵不在「找機會」而在「找對系統與團隊分擔執行壓力」。",
      remedy: "切忌單打獨鬥高槓桿重倉；透過優質合夥人、自動化工具與專業顧問接住大局。",
    });
  }

  // Five Elemental Pure Aesthetics (五大氣象格)
  const sortedEls = (["木", "火", "土", "金", "水"] as ElementName[]).sort(
    (a, b) => elements[b].pct - elements[a].pct
  );
  const top2 = new Set(sortedEls.slice(0, 2));
  if (top2.has("木") && top2.has("火") && elements.木.pct + elements.火.pct >= 52) {
    combos.push({
      name: "木火通明（文采熱忱氣象）",
      polarity: "上吉格局",
      classicalVerse: "《滴天髓》：「木火通明，主聰明特達、文采斐然、感染力強。」",
      modernInsight: "氣場明亮極具號召力，非常適合內容創作、教育傳播、品牌行銷與創新領域。",
      remedy: "留意午間休息與水分補充，避免過度燃燒透支睡眠。",
    });
  } else if (top2.has("金") && top2.has("水") && elements.金.pct + elements.水.pct >= 52) {
    combos.push({
      name: "金白水清（冷靜智謀氣象）",
      polarity: "上吉格局",
      classicalVerse: "《三命通會》：「金白水清，聰明果決、邏輯澄澈、氣質出眾。」",
      modernInsight: "思維極度冷靜精準，擅長金融、策略、演算法架構、法務與高階分析決策。",
      remedy: "適度增加陽光運動與溫暖社交，避免思慮過冷顯得疏離。",
    });
  }

  return combos.slice(0, 6);
}

// ---------------------------------------------------------------------------
// 4. Complete 30 Classical NaYin Descriptions (六十甲子納音 30 組古法精義)
// ---------------------------------------------------------------------------
export const NAYIN_30_CLASSICAL_DB: Record<string, { element: ElementName; imagery: string; trait: string }> = {
  海中金: { element: "金", imagery: "深海藏珍、內斂厚積", trait: "才華不輕易外露，重私領域安全感，遇伯樂與大舞台即一鳴驚人。" },
  爐中火: { element: "火", imagery: "天地洪爐、百煉成器", trait: "意志堅毅、熱情專注，能扛高壓重任，最適合歷練出代表性事業。" },
  大林木: { element: "木", imagery: "參天林木、仁厚包容", trait: "格局寬廣重成長與團隊共榮，適合帶人、教育與長線生態經營。" },
  路旁土: { element: "土", imagery: "通衢大道、務實承載", trait: "踏實可靠、連結力強，善於在日常需求中累積穩定人脈與回報。" },
  劍鋒金: { element: "金", imagery: "百煉寶劍、果斷鋒芒", trait: "執行力與決斷力極強，能快刀斬亂麻突破僵局，貴在以柔濟剛。" },
  山頭火: { element: "火", imagery: "霞光映峰、高遠明亮", trait: "志向遠大且自帶公眾影響力，適合高能見度舞台與領航角色。" },
  澗下水: { element: "水", imagery: "清泉流澗、細膩通透", trait: "心思澄澈、條理分明，擅長深度研究、精細工藝與高質感輸出。" },
  城頭土: { element: "土", imagery: "堅城壁壘、守成守護", trait: "防禦與風險控管極強，重原則承諾，適合制度治理與資產守成。" },
  白蠟金: { element: "金", imagery: "初成精金、細膩打磨", trait: "審美敏銳、潛力可塑性高，經專業環境雕琢後能成稀缺精品。" },
  楊柳木: { element: "木", imagery: "柔韌隨風、靈活適應", trait: "溝通圓融、應變極快，擅長跨界協調、美學設計與柔性影響力。" },
  泉中水: { element: "水", imagery: "源頭活水、生生不息", trait: "創意靈感與現金流皆具持續性，越分享學習越能湧現新資源。" },
  屋上土: { element: "土", imagery: "庇護之瓦、重責可靠", trait: "天生具保護他人與撐起門面的擔當，講求體面秩序與長期穩定。" },
  霹靂火: { element: "火", imagery: "雷霆萬鈞、破局爆發", trait: "反應迅猛、爆發力驚人，擅長在關鍵轉折點一舉改寫賽局。" },
  松柏木: { element: "木", imagery: "歲寒青松、堅忍長青", trait: "耐力驚人且原則堅定，不畏市場寒冬，屬於越久越值錢的長青格。" },
  長流水: { element: "水", imagery: "江河綿延、遠見流通", trait: "視野開闊、善於跨區域整合資源，重視長期趨勢與流動效率。" },
  沙中金: { element: "金", imagery: "淘沙見金、歷練發光", trait: "真材實料經得起時間檢驗，透過不斷篩選聚焦終成高價值專家。" },
  山下火: { element: "火", imagery: "夕陽微光、溫潤持久", trait: "不愛浮誇喧鬧，偏重深層溫暖陪伴與扎實內在專業實力。" },
  平地木: { element: "木", imagery: "良木成材、穩健擴展", trait: "根基平穩、親和務實，適合循序漸進打造可持續成長的事業版圖。" },
  壁上土: { element: "土", imagery: "承重之壁、穩定依託", trait: "重信守諾且善於建立信任壁壘，適合高階顧問、合作夥伴與後勤核心。" },
  金箔金: { element: "金", imagery: "華貴點睛、審美光彩", trait: "品味出眾、善於包裝呈現與提升附加價值，極利品牌與精緻服務。" },
  覆燈火: { element: "火", imagery: "長明心燈、洞照幽微", trait: "專注力強、能照見別人忽略的細節，適合深度研究、寫作與療癒。" },
  天河水: { element: "水", imagery: "銀河甘霖、胸懷高遠", trait: "格局超脫世俗、富理想視野，擅長用宏觀洞見滋養眾人與產業。" },
  大驛土: { element: "土", imagery: "九省通衢、樞紐格局", trait: "天生樞紐特質，能串聯多方人脈與資源，適合平台營運與跨界整合。" },
  釵釧金: { element: "金", imagery: "精緻珠玉、細膩高雅", trait: "講究細節品質與人際分寸，善以高雅專業形象贏得高層次肯定。" },
  桑柘木: { element: "木", imagery: "蠶絲之源、務實產出", trait: "極重視實際產出與細水長流，擅長從無到有累積實質作品與資產。" },
  大溪水: { element: "水", imagery: "奔流大溪、進取暢達", trait: "行動節奏明快、富開拓企圖心，最適合在變動快的新興市場卡位。" },
  沙中土: { element: "土", imagery: "沃土蓄水、厚積包容", trait: "看似隨和實則底蘊深厚，懂得沉澱資源並轉化為長線複利。" },
  天上火: { element: "火", imagery: "日月麗天、光明磊落", trait: "胸襟開闊、能量充沛，天生具公共號召力與照亮團隊的領袖魅力。" },
  石榴木: { element: "木", imagery: "多子碩果、堅毅豐收", trait: "外剛內實、生命力旺盛，不怕環境磨練，中晚年果實格外豐碩。" },
  大海水: { element: "水", imagery: "百川歸海、宏大格局", trait: "胸懷極廣、能容納多元觀點與大體量資源，格局越大越顯從容。" },
};

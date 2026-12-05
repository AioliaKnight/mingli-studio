import type {
  ElementName,
  FengShuiAnnualPalace,
  FengShuiProfile,
  HellenisticProfection,
  NatalChartResult,
  NumerologyProfile,
  VedicNakshatraInfo,
} from "../types";

// =============================================================================
// 1. 玄空流年九宮飛星 × 個人本命八宅命卦 (Xuan Kong Flying Stars + BaZhai MingGua)
//    Inspired by Wolke/yijing-fengshui & classical《八宅明鏡》《沈氏玄空學》
// =============================================================================

const KUA_META: Record<
  number,
  {
    gua: string;
    element: ElementName;
    group: "東四命" | "西四命";
    trait: string;
    auspicious: Record<string, { label: string; desc: string }>;
    inauspicious: Record<string, { label: string; desc: string }>;
  }
> = {
  1: {
    gua: "坎卦",
    element: "水",
    group: "東四命",
    trait: "沉潛智慧、靈活應變，利水木生發之東方與北方氣場",
    auspicious: {
      東南: { label: "生氣（最旺事業財氣）", desc: "最利辦公桌朝向、提案談判與衝刺業績" },
      正東: { label: "天醫（貴人健康位）", desc: "利長輩貴人提攜、休養恢復與穩定正財" },
      正南: { label: "延年（人緣合作位）", desc: "利長期伴侶關係、合夥信任與人脈沉澱" },
      正北: { label: "伏位（安神定心位）", desc: "利深度專注、閱讀研究與睡眠安穩" },
    },
    inauspicious: {
      西南: { label: "絕命", desc: "易耗神破財，床頭與辦公主位宜避開" },
      東北: { label: "五鬼", desc: "防情緒焦躁與口舌，宜保持整潔明亮" },
      西北: { label: "六煞", desc: "防人際分心與瑣事牽絆" },
      正西: { label: "禍害", desc: "易有小阻礙，可作儲藏或走道" },
    },
  },
  2: {
    gua: "坤卦",
    element: "土",
    group: "西四命",
    trait: "厚德載物、穩健蓄財，利土金相生之西方與西南氣場",
    auspicious: {
      東北: { label: "生氣（最旺事業財氣）", desc: "最利事業擴張、資產配置與主位布局" },
      正西: { label: "天醫（貴人健康位）", desc: "利貴人解圍、正財入庫與身心調養" },
      西北: { label: "延年（人緣合作位）", desc: "利高階人脈、合夥信任與感情穩固" },
      西南: { label: "伏位（安神定心位）", desc: "利穩心定神、深耕本業與安眠" },
    },
    inauspicious: {
      正北: { label: "絕命", desc: "主位宜避開，減少長期久坐耗氣" },
      東南: { label: "五鬼", desc: "防計劃突變與情緒波動" },
      正南: { label: "六煞", desc: "防人際誤會與雜務干擾" },
      正東: { label: "禍害", desc: "宜保持簡潔通風，作次要功能區" },
    },
  },
  3: {
    gua: "震卦",
    element: "木",
    group: "東四命",
    trait: "開創果斷、行動力強，利水木相生之東方與南方氣場",
    auspicious: {
      正南: { label: "生氣（最旺事業財氣）", desc: "最利曝光影響力、開創業務與主位坐向" },
      正北: { label: "天醫（貴人健康位）", desc: "利思緒沉澱、貴人相助與財庫滋養" },
      東南: { label: "延年（人緣合作位）", desc: "利團隊協作、客戶口碑與感情和諧" },
      正東: { label: "伏位（安神定心位）", desc: "利恢復元氣、保持穩定執行節拍" },
    },
    inauspicious: {
      正西: { label: "絕命", desc: "金克木之位，重要辦公與床頭宜避" },
      西北: { label: "五鬼", desc: "防急躁口角與突發變動" },
      東北: { label: "六煞", desc: "防瑣事拖延與注意力分散" },
      西南: { label: "禍害", desc: "宜清爽收納，不作核心決策位" },
    },
  },
  4: {
    gua: "巽卦",
    element: "木",
    group: "東四命",
    trait: "溫潤通達、善溝通傳播，利水木相養之東南與北方氣場",
    auspicious: {
      正北: { label: "生氣（最旺事業財氣）", desc: "水生木旺！最利靈感變現與高勝率布局" },
      正南: { label: "天醫（貴人健康位）", desc: "利作品曝光、品牌聲望與貴人賞識" },
      正東: { label: "延年（人緣合作位）", desc: "利長期合作、人脈延伸與家庭和樂" },
      東南: { label: "伏位（安神定心位）", desc: "利專注創作、學習考證與平靜思考" },
    },
    inauspicious: {
      東北: { label: "絕命", desc: "主位宜避，減少壓力累積" },
      西南: { label: "五鬼", desc: "防思慮反覆與情緒內耗" },
      正西: { label: "六煞", desc: "防人情消耗與非必要開支" },
      西北: { label: "禍害", desc: "宜作次要空間，維持整潔即可" },
    },
  },
  6: {
    gua: "乾卦",
    element: "金",
    group: "西四命",
    trait: "剛毅領袖、重結構大局，利土金相生之西北與西方氣場",
    auspicious: {
      正西: { label: "生氣（最旺事業財氣）", desc: "最利掌握話語權、談判簽約與財富擴張" },
      東北: { label: "天醫（貴人健康位）", desc: "土生金旺！利長線貴人與穩定現金流" },
      西南: { label: "延年（人緣合作位）", desc: "利團隊凝聚、伴侶互信與口碑累積" },
      西北: { label: "伏位（安神定心位）", desc: "利戰略思考、冷靜決策與安穩作息" },
    },
    inauspicious: {
      正南: { label: "絕命", desc: "火克金之位，辦公主位與床頭宜避" },
      正東: { label: "五鬼", desc: "防過度強勢引發職場摩擦" },
      正北: { label: "六煞", desc: "防精力過度外洩與瑣碎奔波" },
      東南: { label: "禍害", desc: "保持清爽明亮，避免堆放雜物" },
    },
  },
  7: {
    gua: "兌卦",
    element: "金",
    group: "西四命",
    trait: "口才魅力、善談判連結，利土金相生之西北與西南氣場",
    auspicious: {
      西北: { label: "生氣（最旺事業財氣）", desc: "最利商務合作、高階人脈與業績突破" },
      西南: { label: "天醫（貴人健康位）", desc: "土生金助！利正財累積與健康回穩" },
      東北: { label: "延年（人緣合作位）", desc: "利深化信任、感情升溫與長期合約" },
      正西: { label: "伏位（安神定心位）", desc: "利專注打磨作品與穩定睡眠" },
    },
    inauspicious: {
      正東: { label: "絕命", desc: "主位宜避，減輕溝通衝突" },
      正南: { label: "五鬼", desc: "防情緒上火與口舌是非" },
      東南: { label: "六煞", desc: "防人情破費與分心" },
      正北: { label: "禍害", desc: "宜作輔助空間，保持通風乾燥" },
    },
  },
  8: {
    gua: "艮卦",
    element: "土",
    group: "西四命",
    trait: "穩重守信、深耕成大業，利火土金氣之西南與西北氣場",
    auspicious: {
      西南: { label: "生氣（最旺事業財氣）", desc: "最利主業深耕、不動產與資產滾雪球" },
      西北: { label: "天醫（貴人健康位）", desc: "利權威貴人賞識與健康元氣" },
      正西: { label: "延年（人緣合作位）", desc: "利團隊默契、感情穩定與變現順手" },
      東北: { label: "伏位（安神定心位）", desc: "利沉澱思考、學習升級與安神" },
    },
    inauspicious: {
      東南: { label: "絕命", desc: "木克土之位，主位與床頭宜避" },
      正北: { label: "五鬼", desc: "防財務決策猶豫與外耗" },
      正東: { label: "六煞", desc: "防過度勞累與人際壓力" },
      正南: { label: "禍害", desc: "保持清爽俐落，不堆疊雜物" },
    },
  },
  9: {
    gua: "離卦",
    element: "火",
    group: "東四命",
    trait: "聰慧耀眼、具文化品牌魅力，利木火通明之東方與南方氣場",
    auspicious: {
      正東: { label: "生氣（最旺事業財氣）", desc: "木生火明！最利名聲曝光、創作與業績起飛" },
      東南: { label: "天醫（貴人健康位）", desc: "利文昌貴人、靈感爆發與身心平衡" },
      正北: { label: "延年（人緣合作位）", desc: "水火既濟，利伴侶互補與合作長久" },
      正南: { label: "伏位（安神定心位）", desc: "利聚焦核心目標與穩定心神" },
    },
    inauspicious: {
      西北: { label: "絕命", desc: "主位宜避，減少高壓硬碰硬" },
      正西: { label: "五鬼", desc: "防口舌爭端與衝動破財" },
      西南: { label: "六煞", desc: "防情緒透支與瑣事纏身" },
      東北: { label: "禍害", desc: "維持整潔留白，避免雜亂" },
    },
  },
};

const FLYING_STAR_META: Record<
  number,
  {
    name: string;
    element: ElementName;
    nature: "大吉旺星" | "吉星" | "中性偏留意" | "凶煞須化";
    theme: string;
    remedy: string;
  }
> = {
  1: {
    name: "一白貪狼星",
    element: "水",
    nature: "大吉旺星",
    theme: "桃花人緣・貴人遠行・官祿名聲",
    remedy: "保持整潔明亮，可放金屬／白水晶飾品或常在此方位溝通洽談，催旺貴人與客戶緣。",
  },
  2: {
    name: "二黑巨門星",
    element: "土",
    nature: "凶煞須化",
    theme: "病符疲勞・情緒耗損（宜靜不宜動）",
    remedy: "切忌堆放雜物或大興土木；以銅器／金屬簡約擺件（土生金洩煞）保持安靜潔淨即可化解。",
  },
  3: {
    name: "三碧祿存星",
    element: "木",
    nature: "中性偏留意",
    theme: "口舌是非・競爭加速・防合約疏漏",
    remedy: "減少綠植或過多雜音，點綴暖紅／暖黃燈光（木生火洩木氣）可轉是非為執行力。",
  },
  4: {
    name: "四綠文曲星",
    element: "木",
    nature: "吉星",
    theme: "文昌智慧・考試創作・企劃靈感",
    remedy: "最利書桌、閱讀與內容創作！擺放常綠水培植物或整齊書架，大幅提升專注與文思。",
  },
  5: {
    name: "五黃廉貞星",
    element: "土",
    nature: "凶煞須化",
    theme: "年度最大煞方（主阻礙突變・宜靜守）",
    remedy: "今年最忌動土裝修與紅黃燥色；放置白／金色圓潤金屬物或銅鈴，保持極簡安靜即平順化解。",
  },
  6: {
    name: "六白武曲星",
    element: "金",
    nature: "吉星",
    theme: "偏財權威・執行升遷・跨界貴人",
    remedy: "適合擺放黃水晶、陶瓷或大地色物件（土生金旺財），利於洽談獎金、副業與實權晉升。",
  },
  7: {
    name: "七赤破軍星",
    element: "金",
    nature: "中性偏留意",
    theme: "破財口舌・但亦利演說口才變現",
    remedy: "重要財物與合約收妥，可置靜水或深藍／黑色系簡約擺設（金生水洩肅殺），化口舌為說服力。",
  },
  8: {
    name: "八白左輔星",
    element: "土",
    nature: "大吉旺星",
    theme: "正財財庫・穩健資產・不動產累積",
    remedy: "核心正財位！保持光線充足通風，放暖光燈或聚寶盆／天然玉石，利於本業營收穩定增長。",
  },
  9: {
    name: "九紫右弼星",
    element: "火",
    nature: "大吉旺星",
    theme: "九運當令第一大旺星・喜慶爆紅・姻緣升遷",
    remedy: "2024–2043 下元九運最旺之星！常在此方位辦公、會客或擺放綠植與暖色燈光（木生火旺），催旺全面好運。",
  },
};

// Lo Shu 3x3 grid display order (Traditional Feng Shui South-Top orientation -> SE, S, SW / E, C, W / NE, N, NW)
const LOSHU_GRID_DEF: { dir: FengShuiAnnualPalace["direction"]; palaceName: string; baseNum: number }[] = [
  { dir: "東南", palaceName: "巽四宮", baseNum: 4 },
  { dir: "正南", palaceName: "離九宮", baseNum: 9 },
  { dir: "西南", palaceName: "坤二宮", baseNum: 2 },
  { dir: "正東", palaceName: "震三宮", baseNum: 3 },
  { dir: "中宮", palaceName: "中五宮", baseNum: 5 },
  { dir: "正西", palaceName: "兌七宮", baseNum: 7 },
  { dir: "東北", palaceName: "艮八宮", baseNum: 8 },
  { dir: "正北", palaceName: "坎一宮", baseNum: 1 },
  { dir: "西北", palaceName: "乾六宮", baseNum: 6 },
];

function reduceToSingleDigit(n: number): number {
  let c = Math.abs(Math.floor(n));
  while (c >= 10) {
    c = String(c)
      .split("")
      .reduce((s, ch) => s + Number(ch), 0);
  }
  return c;
}

export function calculateFengShui(
  birthYear: number,
  birthMonth: number,
  birthDay: number,
  gender: "male" | "female",
  targetYear: number
): FengShuiProfile {
  // Traditional LiChun (approx Feb 4) year boundary for MingGua
  const effectiveYear = birthMonth < 2 || (birthMonth === 2 && birthDay < 4) ? birthYear - 1 : birthYear;
  const sumDigits = reduceToSingleDigit(
    String(effectiveYear)
      .split("")
      .reduce((s, ch) => s + Number(ch), 0)
  );
  let kua =
    gender === "male"
      ? ((11 - sumDigits - 1) % 9 + 9) % 9 + 1
      : ((sumDigits + 4 - 1) % 9 + 9) % 9 + 1;
  if (kua === 5) kua = gender === "male" ? 2 : 8;

  const meta = KUA_META[kua] || KUA_META[1];

  // Authentic Xuan Kong Annual Center Star: 1900=1, ..., 2024=3, 2025=2, 2026=1, 2027=9...
  const centerStar = ((10 - ((targetYear - 1900) % 9) - 1) % 9 + 9) % 9 + 1;

  // Forward Lo Shu flight: offset from center (5) -> palace star = ((centerStar + (baseNum - 5) - 1) % 9 + 9) % 9 + 1
  const palaces: FengShuiAnnualPalace[] = LOSHU_GRID_DEF.map((slot) => {
    const starNum = ((centerStar + (slot.baseNum - 5) - 1) % 9 + 9) % 9 + 1;
    const sm = FLYING_STAR_META[starNum];
    const personalGood = meta.auspicious[slot.dir];
    const personalBad = meta.inauspicious[slot.dir];

    let personalMatch: FengShuiAnnualPalace["personalMatch"] = "中宮總樞";
    let personalNote = "住宅與辦公空間中心點，宜保持開闊整潔、氣流順暢。";
    if (personalGood) {
      personalMatch = sm.nature === "凶煞須化" ? "個人吉方・流年須化煞" : "雙吉疊旺（年度首選）";
      personalNote = `本命${meta.gua}【${personalGood.label}】：${personalGood.desc}`;
    } else if (personalBad) {
      personalMatch = sm.nature === "大吉旺星" || sm.nature === "吉星" ? "流年吉星・可借勢活用" : "雙重留意（宜靜守化煞）";
      personalNote = `本命${meta.gua}【${personalBad.label}】：${personalBad.desc}`;
    }

    return {
      direction: slot.dir,
      palaceName: slot.palaceName,
      starNumber: starNum,
      starName: sm.name,
      starElement: sm.element,
      nature: sm.nature,
      theme: sm.theme,
      remedy: sm.remedy,
      personalMatch,
      personalNote,
    };
  });

  const bestWealthDir =
    palaces.find((p) => p.starNumber === 9)?.direction ||
    palaces.find((p) => p.starNumber === 8)?.direction ||
    "東南";
  const bestStudyDir = palaces.find((p) => p.starNumber === 4)?.direction || "正東";
  const cautionFiveDir = palaces.find((p) => p.starNumber === 5)?.direction || "正南";

  return {
    targetYear,
    kuaNumber: kua,
    kuaName: meta.gua,
    kuaElement: meta.element,
    lifeGroup: meta.group,
    kuaTrait: meta.trait,
    centerStar,
    centerStarName: FLYING_STAR_META[centerStar].name,
    bestDirections: Object.entries(meta.auspicious).map(([dir, info]) => ({
      direction: dir,
      label: info.label,
      desc: info.desc,
    })),
    annualHighlights: {
      topProsperityDir: `${bestWealthDir}（九紫當運大旺方）`,
      topWealthDir: `${palaces.find((p) => p.starNumber === 8)?.direction || "正東"}（八白正財方）`,
      topStudyDir: `${bestStudyDir}（四綠文昌智慧方）`,
      avoidFiveYellowDir: `${cautionFiveDir}（五黃煞方・宜靜忌動土）`,
    },
    palaces,
  };
}

// =============================================================================
// 2. 畢達哥拉斯生命靈數 × 流年數 (Pythagorean Numerology — Master 11/22/33)
// =============================================================================

const LIFE_PATH_DB: Record<number, { title: string; trait: string; advice: string }> = {
  1: { title: "開創領袖數", trait: "獨立果斷、天生具備從 0 到 1 開疆拓土的意志力", advice: "勇敢亮出個人主見與代表作，防過度孤軍奮戰。" },
  2: { title: "協作外交數", trait: "直覺細膩、極善傾聽調和與建立高信任夥伴關係", advice: "善用你的高情商整合資源，記得先立好自身底線。" },
  3: { title: "創意表達數", trait: "才華洋溢、善用語言文字與美學點燃群眾共鳴", advice: "把靈感收斂成固定輸出的作品，防三分鐘熱度。" },
  4: { title: "秩序建構數", trait: "務實可靠、擅長打造可長久運作的系統與資產底盤", advice: "堅持長期複利同時，為創新預留 15% 彈性空間。" },
  5: { title: "自由變革數", trait: "敏捷跨界、嗅覺敏銳，越在變動市場越能抓住風口", advice: "用「有紀律的自由」聚焦 1–2 條主線，避免過度分散。" },
  6: { title: "守護責任數", trait: "溫暖擔當、重美感品質與社群團隊凝聚力", advice: "照顧他人前先照顧好自身能量，建立健康邊界。" },
  7: { title: "真理探索數", trait: "洞察深刻、擅長拆解底層邏輯、研究分析與專業顧問", advice: "別把洞見只留在腦中，公開分享能讓你成為權威。" },
  8: { title: "財富掌權數", trait: "目標導向、具備商業格局、資本思維與資源調度魄力", advice: "兼顧數字成果與長期信用，格局越大財庫越穩。" },
  9: { title: "宏觀大愛數", trait: "視野寬廣、具理想抱負與跨界整合的文化影響力", advice: "把宏大願景落實為具體可驗證的小步行動。" },
  11: { title: "大師直覺數（11/2）", trait: "高頻靈感與前瞻洞察力極強，具啟發他人的天賦磁場", advice: "信任直覺同時落地日常紀律，防過度敏感內耗。" },
  22: { title: "大師建築師數（22/4）", trait: "兼具宏大願景與超強實作力，能把理想建成實體基業", advice: "分階段拆解大目標，找可靠團隊共築長期工程。" },
  33: { title: "大師導師數（33/6）", trait: "極具療癒、教育與群眾號召力，適合以價值觀引領眾人", advice: "量力而為、拒絕過度承擔他人課題，以作品傳遞影響。" },
};

const PERSONAL_YEAR_DB: Record<number, { theme: string; guide: string }> = {
  1: { theme: "播種開局年", guide: "全新九年週期起點！最適合啟動新專案、換跑道與立下個人定位。" },
  2: { theme: "結盟沉澱年", guide: "重合作、談判與細節打磨，切忌急躁硬衝，順勢借力貴人最省力。" },
  3: { theme: "表達綻放年", guide: "創作、社交、品牌曝光與口碑發酵高峰，大膽讓世界看見你的作品。" },
  4: { theme: "築基建制年", guide: "打地基、控現金流、優化流程與考證升級，今年辛苦將成未來三年護城河。" },
  5: { theme: "跨界變革年", guide: "突破舒適圈、嘗試新市場與彈性轉彎，保持敏銳度抓緊突發契機。" },
  6: { theme: "責任收穫年", guide: "聚焦家庭、重要關係、核心客戶與作品品質，以信任換取穩定回報。" },
  7: { theme: "深修覆盤年", guide: "向內進修、深度研究、優化策略與斷捨離雜訊，靜下心來反而看最清。" },
  8: { theme: "豐收掌權年", guide: "商業變現、升遷掌權與資產放大之年，果斷收割前幾年累積的籌碼。" },
  9: { theme: "圓滿斷捨年", guide: "九年週期總結！果斷清理不再合適的項目與消耗關係，為明年新局騰出空間。" },
};

function reduceMasterNumber(n: number): number {
  let c = Math.abs(Math.floor(n));
  while (c >= 10 && c !== 11 && c !== 22 && c !== 33) {
    c = String(c)
      .split("")
      .reduce((s, ch) => s + Number(ch), 0);
  }
  return c;
}

export function calculateNumerology(
  birthDate: string,
  targetYear: number
): NumerologyProfile {
  const [y, m, d] = birthDate.split("-").map(Number);
  const rawLife = `${y}${m}${d}`
    .split("")
    .reduce((s, ch) => s + (Number(ch) || 0), 0);
  const lifePathNumber = reduceMasterNumber(rawLife);
  const lpMeta = LIFE_PATH_DB[lifePathNumber] || LIFE_PATH_DB[reduceToSingleDigit(lifePathNumber)] || LIFE_PATH_DB[1];

  const rawPY = `${targetYear}${m}${d}`
    .split("")
    .reduce((s, ch) => s + (Number(ch) || 0), 0);
  const personalYearNumber = reduceToSingleDigit(rawPY) || 9;
  const pyMeta = PERSONAL_YEAR_DB[personalYearNumber] || PERSONAL_YEAR_DB[1];

  return {
    lifePathNumber,
    lifePathTitle: lpMeta.title,
    lifePathTrait: lpMeta.trait,
    lifePathAdvice: lpMeta.advice,
    personalYearNumber,
    personalYearTheme: pyMeta.theme,
    personalYearGuide: pyMeta.guide,
  };
}

// =============================================================================
// 3. 古典希臘占星歲運推進法 (Hellenistic Annual Profections)
//    & 印度占星 27 月宿 (Vedic Jyotish Nakshatra via Lahiri Ayanamsa)
// =============================================================================

const ZODIAC_ORDER = [
  "牡羊座", "金牛座", "雙子座", "巨蟹座", "獅子座", "處女座",
  "天秤座", "天蠍座", "射手座", "摩羯座", "水瓶座", "雙魚座",
];

const CLASSICAL_RULER: Record<string, string> = {
  牡羊座: "火星（行動開創）",
  金牛座: "金星（財富美感）",
  雙子座: "水星（溝通思維）",
  巨蟹座: "月亮（情感根基）",
  獅子座: "太陽（自我舞台）",
  處女座: "水星（精細執行）",
  天秤座: "金星（關係協商）",
  天蠍座: "火星（深度轉化）",
  射手座: "木星（遠景擴張）",
  摩羯座: "土星（結構擔當）",
  水瓶座: "土星（系統創新）",
  雙魚座: "木星（靈感慈悲）",
};

const HOUSE_PROFECTION_THEME: Record<number, { theme: string; plain: string }> = {
  1: { theme: "自我重塑與全新起點年", plain: "聚光燈完全回到你自己身上：適合更新個人定位、形象、體能與開展主導權。" },
  2: { theme: "正財變現與身價定價年", plain: "年度核心課題在「現金流、資產安全感與專業定價」，務實提升實質收入。" },
  3: { theme: "學習溝通、寫作與短程拓展年", plain: "利於自媒體輸出、考證、合約談判、社群連結與跨界資訊整合。" },
  4: { theme: "家庭根基、房產與內在安頓年", plain: "重點在居住環境、家族事務、不動產規劃與築牢情緒安全底盤。" },
  5: { theme: "創意作品、戀愛與才華綻放年", plain: "最適合發表原創作品、享受生活熱情、感情升溫與展現個人魅力。" },
  6: { theme: "專業精進、工作系統與身心調養年", plain: "把日常作息、SOP 流程與健康體能調校到最佳狀態，以專業細節取勝。" },
  7: { theme: "重要伴侶、合夥與一對一簽約年", plain: "年度關鍵成長來自「關鍵合作夥伴、重要客戶或親密伴侶」，善用雙贏聯盟。" },
  8: { theme: "資源重組、投資風控與深層蛻變年", plain: "聚焦共同財務、股權／稅務／保險規劃與心理深層升級，嚴控槓桿防盲點。" },
  9: { theme: "遠行跨國、高階進修與視野升級年", plain: "最適合跨區市場、進修取證、出版傳播或建立長遠人生哲學。" },
  10: { theme: "事業高峰、公眾聲望與掌權年", plain: "十二年一遇的事業主場年！適合升遷、創業發布、爭取關鍵頭銜與行業影響力。" },
  11: { theme: "人脈圈層、社群變現與願景實現年", plain: "貴人來自同溫層社群、團隊與產業人脈，把個人能力放大成群體複利。" },
  12: { theme: "沉潛充電、斷捨離與幕後籌備年", plain: "十二年週期收尾沉澱期：減少無效社交、保護睡眠與心理能量，為明年第一宮大年蓄力。" },
};

export function calculateAnnualProfection(
  birthYear: number,
  targetYear: number,
  ascendantSign: string
): HellenisticProfection {
  const age = Math.max(0, targetYear - birthYear);
  const activatedHouse = (age % 12) + 1;
  const ascIdx = Math.max(0, ZODIAC_ORDER.indexOf(ascendantSign));
  const profectedSign = ZODIAC_ORDER[(ascIdx + activatedHouse - 1) % 12];
  const timeLord = CLASSICAL_RULER[profectedSign] || "太陽";
  const info = HOUSE_PROFECTION_THEME[activatedHouse] || HOUSE_PROFECTION_THEME[1];

  return {
    age,
    activatedHouse,
    profectedSign,
    timeLord,
    theme: info.theme,
    plainGuide: info.plain,
  };
}

// Authentic 27 Vedic Lunar Mansions (Nakshatras — inspired by prisriorg/jyotish)
const NAKSHATRAS_27: { nameEn: string; nameZh: string; ruler: string; gift: string }[] = [
  { nameEn: "Ashwini", nameZh: "馬頭宿", ruler: "計都 Ketu", gift: "極速啟動、開拓療癒與危機救援先鋒" },
  { nameEn: "Bharani", nameZh: "大陵宿", ruler: "金星 Venus", gift: "強大承載力、創造轉化與價值守護" },
  { nameEn: "Krittika", nameZh: "昴宿", ruler: "太陽 Sun", gift: "犀利辨真、精準切割雜質與烈火執行力" },
  { nameEn: "Rohini", nameZh: "畢宿", ruler: "月亮 Moon", gift: "豐饒美感、磁場吸金與藝術品牌魅力" },
  { nameEn: "Mrigashira", nameZh: "觜宿", ruler: "火星 Mars", gift: "好奇探索、敏銳追蹤趨勢與跨界研究" },
  { nameEn: "Ardra", nameZh: "參宿", ruler: "羅睺 Rahu", gift: "風暴破局、深度思考與科技創新突破" },
  { nameEn: "Punarvasu", nameZh: "井宿", ruler: "木星 Jupiter", gift: "絕佳復原力、樂觀智慧與長期貴人運" },
  { nameEn: "Pushya", nameZh: "鬼宿", ruler: "土星 Saturn", gift: "最吉滋養宿！穩健積累、受人敬重與團隊庇蔭" },
  { nameEn: "Ashlesha", nameZh: "柳宿", ruler: "水星 Mercury", gift: "洞悉人性策略、高維直覺與精準博弈力" },
  { nameEn: "Magha", nameZh: "星宿", ruler: "計都 Ketu", gift: "尊貴領袖氣場、傳承權威與大局擔當" },
  { nameEn: "Purva Phalguni", nameZh: "張宿", ruler: "金星 Venus", gift: "優雅社交、享樂創意與人緣變現魅力" },
  { nameEn: "Uttara Phalguni", nameZh: "翼宿", ruler: "太陽 Sun", gift: "守信締約、長久合作與穩固社會聲望" },
  { nameEn: "Hasta", nameZh: "軫宿", ruler: "月亮 Moon", gift: "巧手實作、細節精準與把想法變現的工匠力" },
  { nameEn: "Chitra", nameZh: "角宿", ruler: "火星 Mars", gift: "建築師美學、結構設計與耀眼原創設計力" },
  { nameEn: "Swati", nameZh: "亢宿", ruler: "羅睺 Rahu", gift: "獨立自主、靈活商貿談判與跨界適應力" },
  { nameEn: "Vishakha", nameZh: "氐宿", ruler: "木星 Jupiter", gift: "鎖定目標不放、持久野心與階段性大突破" },
  { nameEn: "Anuradha", nameZh: "房宿", ruler: "土星 Saturn", gift: "深度忠誠、跨領域聯盟與逆境組織力" },
  { nameEn: "Jyeshtha", nameZh: "心宿", ruler: "水星 Mercury", gift: "核心掌控、保護團隊與高壓決策老練度" },
  { nameEn: "Mula", nameZh: "尾宿", ruler: "計都 Ketu", gift: "直探本質、打破舊框與底層邏輯重構力" },
  { nameEn: "Purva Ashadha", nameZh: "箕宿", ruler: "金星 Venus", gift: "必勝信念、說服感染力與舞台渲染力" },
  { nameEn: "Uttara Ashadha", nameZh: "斗宿", ruler: "太陽 Sun", gift: "持久完勝、原則剛正與長線公信力" },
  { nameEn: "Shravana", nameZh: "女宿", ruler: "月亮 Moon", gift: "極致傾聽學習、知識整合與精準傳播力" },
  { nameEn: "Dhanishta", nameZh: "虛宿", ruler: "火星 Mars", gift: "節奏掌控、財富資源調度與團體聲譽" },
  { nameEn: "Shatabhisha", nameZh: "危宿", ruler: "羅睺 Rahu", gift: "反共識獨立研究、系統修復與前瞻視野" },
  { nameEn: "Purva Bhadrapada", nameZh: "室宿", ruler: "木星 Jupiter", gift: "理想熱情、跨維思考與強烈轉型推動力" },
  { nameEn: "Uttara Bhadrapada", nameZh: "壁宿", ruler: "土星 Saturn", gift: "深沉定力、宏觀格局與大器晚成智慧" },
  { nameEn: "Revati", nameZh: "奎宿", ruler: "水星 Mercury", gift: "溫潤圓滿、跨文化視野與保護滋養力" },
];

export function calculateVedicNakshatra(
  natalChart: NatalChartResult,
  birthYear: number
): VedicNakshatraInfo {
  const moonPos = natalChart.planets.find((p) => p.key === "moon");
  const tropicalMoonLon = moonPos?.longitude ?? 0;
  // Authentic Lahiri (Chitrapaksha) Ayanamsa approximation (~23.85° at J2000 + 50.29"/yr)
  const ayanamsa = 23.853 + (birthYear - 2000) * 0.013969;
  const siderealLon = ((tropicalMoonLon - ayanamsa) % 360 + 360) % 360;

  const span = 360 / 27; // 13.333333°
  const idx = Math.floor(siderealLon / span) % 27;
  const offsetInNak = siderealLon - idx * span;
  const pada = (Math.floor(offsetInNak / (span / 4)) % 4) + 1;
  const meta = NAKSHATRAS_27[idx] || NAKSHATRAS_27[0];

  return {
    index: idx + 1,
    nameZh: meta.nameZh,
    nameEn: meta.nameEn,
    pada,
    siderealMoonDeg: Number(siderealLon.toFixed(1)),
    ruler: meta.ruler,
    gift: meta.gift,
  };
}

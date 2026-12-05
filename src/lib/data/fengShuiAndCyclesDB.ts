import type { ElementName, FengShuiAnnualPalace } from "../types";

// =============================================================================
// MingLi Studio — 風水羅盤・玄空飛星・八宅・印度27月宿・生命靈數・希臘歲運 權威資料庫
// Single Source of Truth powering fengShuiAndCyclesEngine, FengShuiLuopan,
// unifiedKnowledgeRegistry, and GlossaryModal.
// =============================================================================

export interface TwentyFourMountainEntry {
  name: string;
  deg: number;
  rangeLabel: string;
  dir: Exclude<FengShuiAnnualPalace["direction"], "中宮">;
  palace: string;
  element: ElementName;
  yuanLong: "地元龍" | "天元龍" | "人元龍";
  yinYang: "陽" | "陰";
  plainNote: string;
}

/**
 * 正統風水羅盤二十四山完整資料庫（每山 15°，含三元龍陰陽與坐向白話實戰註解）
 */
export const TWENTY_FOUR_MOUNTAINS_DB: TwentyFourMountainEntry[] = [
  { name: "子", deg: 0, rangeLabel: "352.5°–7.5°", dir: "正北", palace: "坎一宮", element: "水", yuanLong: "天元龍", yinYang: "陰", plainNote: "正北桃花與智慧中軸，坐子向午最講求正大光明與格局端正。" },
  { name: "癸", deg: 15, rangeLabel: "7.5°–22.5°", dir: "正北", palace: "坎一宮", element: "水", yuanLong: "人元龍", yinYang: "陰", plainNote: "北偏東陰水之氣，細膩靈動，利書房研究、靜心策劃與細水長流財源。" },
  { name: "丑", deg: 30, rangeLabel: "22.5°–37.5°", dir: "東北", palace: "艮八宮", element: "土", yuanLong: "地元龍", yinYang: "陰", plainNote: "金庫蓄藏之山，重穩健儲蓄與不動產長線積累，忌雜亂陰暗。" },
  { name: "艮", deg: 45, rangeLabel: "37.5°–52.5°", dir: "東北", palace: "艮八宮", element: "土", yuanLong: "天元龍", yinYang: "陽", plainNote: "鬼門轉化兼少男崛起位，主定力、靠山與階段轉折，保持明亮通風最佳。" },
  { name: "寅", deg: 60, rangeLabel: "52.5°–67.5°", dir: "東北", palace: "艮八宮", element: "木", yuanLong: "人元龍", yinYang: "陽", plainNote: "春木初生開拓山向，象徵破曉與新事業起點，極利創業與開疆闢土。" },
  { name: "甲", deg: 75, rangeLabel: "67.5°–82.5°", dir: "正東", palace: "震三宮", element: "木", yuanLong: "地元龍", yinYang: "陽", plainNote: "陽木棟樑之山，主生發、執行魄力與高成長動能，利辦公桌與業務起飛。" },
  { name: "卯", deg: 90, rangeLabel: "82.5°–97.5°", dir: "正東", palace: "震三宮", element: "木", yuanLong: "天元龍", yinYang: "陰", plainNote: "正東日出中軸，主文思人緣與創意流暢，忌金屬尖角直沖。" },
  { name: "乙", deg: 105, rangeLabel: "97.5°–112.5°", dir: "正東", palace: "震三宮", element: "木", yuanLong: "人元龍", yinYang: "陰", plainNote: "柔木生花之向，主柔性溝通、品牌口碑與優雅美學變現。" },
  { name: "辰", deg: 120, rangeLabel: "112.5°–127.5°", dir: "東南", palace: "巽四宮", element: "土", yuanLong: "地元龍", yinYang: "陰", plainNote: "水庫聚財之山，主大格局資源整合與庫藏沉澱，宜開闊無壓迫。" },
  { name: "巽", deg: 135, rangeLabel: "127.5°–142.5°", dir: "東南", palace: "巽四宮", element: "木", yuanLong: "天元龍", yinYang: "陽", plainNote: "文昌利市與人脈流暢中軸，常為名聲傳播與商業成交首選方位。" },
  { name: "巳", deg: 150, rangeLabel: "142.5°–157.5°", dir: "東南", palace: "巽四宮", element: "火", yuanLong: "人元龍", yinYang: "陽", plainNote: "驛馬靈動生火之山，利跨區商貿、曝光加速與靈活變現。" },
  { name: "丙", deg: 165, rangeLabel: "157.5°–172.5°", dir: "正南", palace: "離九宮", element: "火", yuanLong: "地元龍", yinYang: "陽", plainNote: "太陽輝煌之山，主光明聲望、公開影響力與九運核心火氣。" },
  { name: "午", deg: 180, rangeLabel: "172.5°–187.5°", dir: "正南", palace: "離九宮", element: "火", yuanLong: "天元龍", yinYang: "陰", plainNote: "正南離明中軸，下元九運（2024–2043）最具曝光與領導氣勢，須避流年五黃。" },
  { name: "丁", deg: 195, rangeLabel: "187.5°–202.5°", dir: "正南", palace: "離九宮", element: "火", yuanLong: "人元龍", yinYang: "陰", plainNote: "星火文雅之山，主壽元、長輩福澤與細緻專業聲譽，利精品顧問業。" },
  { name: "未", deg: 210, rangeLabel: "202.5°–217.5°", dir: "西南", palace: "坤二宮", element: "土", yuanLong: "地元龍", yinYang: "陰", plainNote: "木庫溫土之山，重團隊包容與生活品味，宜清爽整潔避燥熱。" },
  { name: "坤", deg: 225, rangeLabel: "217.5°–232.5°", dir: "西南", palace: "坤二宮", element: "土", yuanLong: "天元龍", yinYang: "陽", plainNote: "厚德載物與女主人／合夥根基位，主資產守成與長期信任關係。" },
  { name: "申", deg: 240, rangeLabel: "232.5°–247.5°", dir: "西南", palace: "坤二宮", element: "金", yuanLong: "人元龍", yinYang: "陽", plainNote: "傳送驛馬金氣，利跨境業務、金融科技與快速執行決策。" },
  { name: "庚", deg: 255, rangeLabel: "247.5°–262.5°", dir: "正西", palace: "兌七宮", element: "金", yuanLong: "地元龍", yinYang: "陽", plainNote: "剛金肅殺魄力之山，主果斷制度與法務金融權威，宜配圓潤佈置中和。" },
  { name: "酉", deg: 270, rangeLabel: "262.5°–277.5°", dir: "正西", palace: "兌七宮", element: "金", yuanLong: "天元龍", yinYang: "陰", plainNote: "正西兌澤中軸，主口才社交、藝術美感與業務談判成交力。" },
  { name: "辛", deg: 285, rangeLabel: "277.5°–292.5°", dir: "正西", palace: "兌七宮", element: "金", yuanLong: "人元龍", yinYang: "陰", plainNote: "珠玉精雕之山，主高附加價值專業、文昌細膩與精準定價。" },
  { name: "戌", deg: 300, rangeLabel: "292.5°–307.5°", dir: "西北", palace: "乾六宮", element: "土", yuanLong: "地元龍", yinYang: "陰", plainNote: "火庫忠信之山，主權威守護、企業根基與厚重信用累積。" },
  { name: "乾", deg: 315, rangeLabel: "307.5°–322.5°", dir: "西北", palace: "乾六宮", element: "金", yuanLong: "天元龍", yinYang: "陽", plainNote: "天門貴人與掌權核心中軸，主事業靠山、高層提攜與決策威望。" },
  { name: "亥", deg: 330, rangeLabel: "322.5°–337.5°", dir: "西北", palace: "乾六宮", element: "水", yuanLong: "人元龍", yinYang: "陽", plainNote: "天門生水之山，主大智慧、遠見思維與海外流動財富資源。" },
  { name: "壬", deg: 345, rangeLabel: "337.5°–352.5°", dir: "正北", palace: "坎一宮", element: "水", yuanLong: "地元龍", yinYang: "陽", plainNote: "江海奔流陽水，主宏觀人脈、跨界流量與深層策略運籌。" },
];

export interface FlyingStarEntry {
  num: number;
  name: string;
  element: ElementName;
  nature: "大吉旺星" | "吉星" | "中性偏留意" | "凶煞須化";
  period9Role: string;
  theme: string;
  remedy: string;
}

/**
 * 玄空九宮飛星完整資料庫（含下元九運 2024–2043 當令／失令判準）
 */
export const FLYING_STARS_9_DB: Record<number, FlyingStarEntry> = {
  1: {
    num: 1,
    name: "一白貪狼星",
    element: "水",
    nature: "大吉旺星",
    period9Role: "九運未來生氣星（大吉）",
    theme: "桃花人緣・貴人遠行・官祿名聲",
    remedy: "保持整潔明亮，可放金屬／白水晶飾品或常在此方位溝通洽談，催旺貴人與客戶緣。",
  },
  2: {
    num: 2,
    name: "二黑巨門星",
    element: "土",
    nature: "凶煞須化",
    period9Role: "九運轉進氣但仍具病符性（宜靜）",
    theme: "病符疲勞・情緒耗損（宜靜不宜動）",
    remedy: "切忌堆放雜物或大興土木；以銅器／金屬簡約擺件（土生金洩煞）保持安靜潔淨即可化解。",
  },
  3: {
    num: 3,
    name: "三碧祿存星",
    element: "木",
    nature: "中性偏留意",
    period9Role: "失令是非星（宜以火化木）",
    theme: "口舌是非・競爭加速・防合約疏漏",
    remedy: "減少綠植或過多雜音，點綴暖紅／暖黃燈光（木生火洩木氣）可轉是非為執行力。",
  },
  4: {
    num: 4,
    name: "四綠文曲星",
    element: "木",
    nature: "吉星",
    period9Role: "文昌智慧星（利學習創作）",
    theme: "文昌智慧・考試創作・企劃靈感",
    remedy: "最利書桌、閱讀與內容創作！擺放常綠水培植物或整齊書架，大幅提升專注與文思。",
  },
  5: {
    num: 5,
    name: "五黃廉貞星",
    element: "土",
    nature: "凶煞須化",
    period9Role: "年度第一大煞方（絕對宜靜忌動土）",
    theme: "年度最大煞方（主阻礙突變・宜靜守）",
    remedy: "今年最忌動土裝修與紅黃燥色；放置白／金色圓潤金屬物或銅鈴，保持極簡安靜即平順化解。",
  },
  6: {
    num: 6,
    name: "六白武曲星",
    element: "金",
    nature: "吉星",
    period9Role: "武職權威與偏財星（吉）",
    theme: "偏財權威・執行升遷・跨界貴人",
    remedy: "適合擺放黃水晶、陶瓷或大地色物件（土生金旺財），利於洽談獎金、副業與實權晉升。",
  },
  7: {
    num: 7,
    name: "七赤破軍星",
    element: "金",
    nature: "中性偏留意",
    period9Role: "退氣金星（防口舌破財、利演說變現）",
    theme: "破財口舌・但亦利演說口才變現",
    remedy: "重要財物與合約收妥，可置靜水或深藍／黑色系簡約擺設（金生水洩肅殺），化口舌為說服力。",
  },
  8: {
    num: 8,
    name: "八白左輔星",
    element: "土",
    nature: "大吉旺星",
    period9Role: "退氣但餘氣仍厚的正財庫星",
    theme: "正財財庫・穩健資產・不動產累積",
    remedy: "核心正財位！保持光線充足通風，放暖光燈或聚寶盆／天然玉石，利於本業營收穩定增長。",
  },
  9: {
    num: 9,
    name: "九紫右弼星",
    element: "火",
    nature: "大吉旺星",
    period9Role: "2024–2043 下元九運當令第一旺星",
    theme: "九運當令第一大旺星・喜慶爆紅・姻緣升遷",
    remedy: "2024–2043 下元九運最旺之星！常在此方位辦公、會客或擺放綠植與暖色燈光（木生火旺），催旺全面好運。",
  },
};

export interface BaZhaiKuaEntry {
  kua: number;
  gua: string;
  element: ElementName;
  group: "東四命" | "西四命";
  trait: string;
  auspicious: Record<string, { label: string; desc: string }>;
  inauspicious: Record<string, { label: string; desc: string }>;
}

/**
 * 《八宅明鏡》八命卦完整資料庫（東四命 1/3/4/9・西四命 2/6/7/8）
 */
export const BAZHAI_KUA_8_DB: Record<number, BaZhaiKuaEntry> = {
  1: {
    kua: 1,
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
    kua: 2,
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
    kua: 3,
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
    kua: 4,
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
    kua: 6,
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
    kua: 7,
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
    kua: 8,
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
    kua: 9,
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

export interface VedicNakshatraEntry {
  index: number;
  nameEn: string;
  nameZh: string;
  siderealRange: string;
  ruler: string;
  symbol: string;
  gift: string;
  shadow: string;
}

/**
 * 印度吠陀占星 27 月宿完整資料庫（Lahiri 恆星黃道，每宿 13°20'）
 */
export const VEDIC_NAKSHATRAS_27_DB: VedicNakshatraEntry[] = [
  { index: 1, nameEn: "Ashwini", nameZh: "馬頭宿", siderealRange: "牡羊 0°00'–13°20'", ruler: "計都 Ketu", symbol: "駿馬首", gift: "極速啟動、開拓療癒與危機救援先鋒", shadow: "急於求成而略過細節與善後" },
  { index: 2, nameEn: "Bharani", nameZh: "大陵宿", siderealRange: "牡羊 13°20'–26°40'", ruler: "金星 Venus", symbol: "生命之器", gift: "強大承載力、創造轉化與價值守護", shadow: "過度掌控或承擔過重情感壓力" },
  { index: 3, nameEn: "Krittika", nameZh: "昴宿", siderealRange: "牡羊 26°40'–金牛 10°00'", ruler: "太陽 Sun", symbol: "銳利火焰刃", gift: "犀利辨真、精準切割雜質與烈火執行力", shadow: "言詞過銳或對不夠標準者缺乏耐心" },
  { index: 4, nameEn: "Rohini", nameZh: "畢宿", siderealRange: "金牛 10°00'–23°20'", ruler: "月亮 Moon", symbol: "豐饒馬車", gift: "豐饒美感、磁場吸金與藝術品牌魅力", shadow: "容易過度留戀物質享受或佔有慾偏強" },
  { index: 5, nameEn: "Mrigashira", nameZh: "觜宿", siderealRange: "金牛 23°20'–雙子 6°40'", ruler: "火星 Mars", symbol: "靈鹿首", gift: "好奇探索、敏銳追蹤趨勢與跨界研究", shadow: "永遠在追下一個目標而難安於現狀" },
  { index: 6, nameEn: "Ardra", nameZh: "參宿", siderealRange: "雙子 6°40'–20°00'", ruler: "羅睺 Rahu", symbol: "淚滴／鑽石", gift: "風暴破局、深度思考與科技創新突破", shadow: "情緒風暴大時易陷入過度反芻或批評" },
  { index: 7, nameEn: "Punarvasu", nameZh: "井宿", siderealRange: "雙子 20°00'–巨蟹 3°20'", ruler: "木星 Jupiter", symbol: "箭袋與弓", gift: "絕佳復原力、樂觀智慧與長期貴人運", shadow: "過於理想化而低估現實執行門檻" },
  { index: 8, nameEn: "Pushya", nameZh: "鬼宿", siderealRange: "巨蟹 3°20'–16°40'", ruler: "土星 Saturn", symbol: "蓮花與乳源", gift: "最吉滋養宿！穩健積累、受人敬重與團隊庇蔭", shadow: "過度保守守舊或把別人責任扛上身" },
  { index: 9, nameEn: "Ashlesha", nameZh: "柳宿", siderealRange: "巨蟹 16°40'–30°00'", ruler: "水星 Mercury", symbol: "盤繞靈蛇", gift: "洞悉人性策略、高維直覺與精準博弈力", shadow: "防心機過深或因過度防衛疏遠盟友" },
  { index: 10, nameEn: "Magha", nameZh: "星宿", siderealRange: "獅子 0°00'–13°20'", ruler: "計都 Ketu", symbol: "帝王寶座", gift: "尊貴領袖氣場、傳承權威與大局擔當", shadow: "過度看重頭銜面子而難接受逆耳忠言" },
  { index: 11, nameEn: "Purva Phalguni", nameZh: "張宿", siderealRange: "獅子 13°20'–26°40'", ruler: "金星 Venus", symbol: "休憩吊床", gift: "優雅社交、享樂創意與人緣變現魅力", shadow: "偶爾貪圖安逸拖延枯燥的底層苦工" },
  { index: 12, nameEn: "Uttara Phalguni", nameZh: "翼宿", siderealRange: "獅子 26°40'–處女 10°00'", ruler: "太陽 Sun", symbol: "契約之榻", gift: "守信締約、長久合作與穩固社會聲望", shadow: "過度講求體面完美而給自己沉重包袱" },
  { index: 13, nameEn: "Hasta", nameZh: "軫宿", siderealRange: "處女 10°00'–23°20'", ruler: "月亮 Moon", symbol: "巧手掌心", gift: "巧手實作、細節精準與把想法變現的工匠力", shadow: "過度鑽牛角尖微控反而拉低全局效率" },
  { index: 14, nameEn: "Chitra", nameZh: "角宿", siderealRange: "處女 23°20'–天秤 6°40'", ruler: "火星 Mars", symbol: "璀璨明珠", gift: "建築師美學、結構設計與耀眼原創設計力", shadow: "太追求外在光彩或對他人審美過於苛刻" },
  { index: 15, nameEn: "Swati", nameZh: "亢宿", siderealRange: "天秤 6°40'–20°00'", ruler: "羅睺 Rahu", symbol: "迎風嫩芽", gift: "獨立自主、靈活商貿談判與跨界適應力", shadow: "過度嚮往自由而難被單一組織長期綁定" },
  { index: 16, nameEn: "Vishakha", nameZh: "氐宿", siderealRange: "天秤 20°00'–天蠍 3°20'", ruler: "木星 Jupiter", symbol: "凱旋拱門", gift: "鎖定目標不放、持久野心與階段性大突破", shadow: "勝負慾過強時易產生比較焦慮" },
  { index: 17, nameEn: "Anuradha", nameZh: "房宿", siderealRange: "天蠍 3°20'–16°40'", ruler: "土星 Saturn", symbol: "泥中蓮花", gift: "深度忠誠、跨領域聯盟與逆境組織力", shadow: "壓抑內心委屈過久容易突然轉冷抽離" },
  { index: 18, nameEn: "Jyeshtha", nameZh: "心宿", siderealRange: "天蠍 16°40'–30°00'", ruler: "水星 Mercury", symbol: "護身寶傘", gift: "核心掌控、保護團隊與高壓決策老練度", shadow: "習慣自己扛下一切而難放心授權" },
  { index: 19, nameEn: "Mula", nameZh: "尾宿", siderealRange: "射手 0°00'–13°20'", ruler: "計都 Ketu", symbol: "盤結樹根", gift: "直探本質、打破舊框與底層邏輯重構力", shadow: "破舊速度太快有時震傷身邊人的安全感" },
  { index: 20, nameEn: "Purva Ashadha", nameZh: "箕宿", siderealRange: "射手 13°20'–26°40'", ruler: "金星 Venus", symbol: "象牙羽扇", gift: "必勝信念、說服感染力與舞台渲染力", shadow: "自信滿載時切忌輕敵而忽略風險預案" },
  { index: 21, nameEn: "Uttara Ashadha", nameZh: "斗宿", siderealRange: "射手 26°40'–摩羯 10°00'", ruler: "太陽 Sun", symbol: "王者象牙", gift: "持久完勝、原則剛正與長線公信力", shadow: "對自己要求極嚴導致鮮少真正放鬆" },
  { index: 22, nameEn: "Shravana", nameZh: "女宿", siderealRange: "摩羯 10°00'–23°20'", ruler: "月亮 Moon", symbol: "傾聽之耳", gift: "極致傾聽學習、知識整合與精準傳播力", shadow: "過度吸收外界雜音或流言而動搖定見" },
  { index: 23, nameEn: "Dhanishta", nameZh: "虛宿", siderealRange: "摩羯 23°20'–水瓶 6°40'", ruler: "火星 Mars", symbol: "節奏戰鼓", gift: "節奏掌控、財富資源調度與團體聲譽", shadow: "重視效率成果而易顯得情感上較抽離" },
  { index: 24, nameEn: "Shatabhisha", nameZh: "危宿", siderealRange: "水瓶 6°40'–20°00'", ruler: "羅睺 Rahu", symbol: "百星圓環", gift: "反共識獨立研究、系統修復與前瞻視野", shadow: "孤高獨行、不輕易對外敞開心扉" },
  { index: 25, nameEn: "Purva Bhadrapada", nameZh: "室宿", siderealRange: "水瓶 20°00'–雙魚 3°20'", ruler: "木星 Jupiter", symbol: "雙面劍鋒", gift: "理想熱情、跨維思考與強烈轉型推動力", shadow: "情緒極端時容易走向非黑即白的偏執" },
  { index: 26, nameEn: "Uttara Bhadrapada", nameZh: "壁宿", siderealRange: "雙魚 3°20'–16°40'", ruler: "土星 Saturn", symbol: "深海靈龍", gift: "深沉定力、宏觀格局與大器晚成智慧", shadow: "過於沉靜被動導致錯失早期紅利窗口" },
  { index: 27, nameEn: "Revati", nameZh: "奎宿", siderealRange: "雙魚 16°40'–30°00'", ruler: "水星 Mercury", symbol: "雙魚戰鼓", gift: "溫潤圓滿、跨文化視野與保護滋養力", shadow: "心腸太軟、界線模糊容易替人買單" },
];

export interface LifePathEntry {
  num: number;
  title: string;
  isMaster?: boolean;
  trait: string;
  advice: string;
}

/**
 * 畢達哥拉斯生命靈數完整資料庫（1–9 基礎數 + 11/22/33 大師數）
 */
export const LIFE_PATH_12_DB: Record<number, LifePathEntry> = {
  1: { num: 1, title: "開創領袖數", trait: "獨立果斷、天生具備從 0 到 1 開疆拓土的意志力", advice: "勇敢亮出個人主見與代表作，防過度孤軍奮戰。" },
  2: { num: 2, title: "協作外交數", trait: "直覺細膩、極善傾聽調和與建立高信任夥伴關係", advice: "善用你的高情商整合資源，記得先立好自身底線。" },
  3: { num: 3, title: "創意表達數", trait: "才華洋溢、善用語言文字與美學點燃群眾共鳴", advice: "把靈感收斂成固定輸出的作品，防三分鐘熱度。" },
  4: { num: 4, title: "秩序建構數", trait: "務實可靠、擅長打造可長久運作的系統與資產底盤", advice: "堅持長期複利同時，為創新預留 15% 彈性空間。" },
  5: { num: 5, title: "自由變革數", trait: "敏捷跨界、嗅覺敏銳，越在變動市場越能抓住風口", advice: "用「有紀律的自由」聚焦 1–2 條主線，避免過度分散。" },
  6: { num: 6, title: "守護責任數", trait: "溫暖擔當、重美感品質與社群團隊凝聚力", advice: "照顧他人前先照顧好自身能量，建立健康邊界。" },
  7: { num: 7, title: "真理探索數", trait: "洞察深刻、擅長拆解底層邏輯、研究分析與專業顧問", advice: "別把洞見只留在腦中，公開分享能讓你成為權威。" },
  8: { num: 8, title: "財富掌權數", trait: "目標導向、具備商業格局、資本思維與資源調度魄力", advice: "兼顧數字成果與長期信用，格局越大財庫越穩。" },
  9: { num: 9, title: "宏觀大愛數", trait: "視野寬廣、具理想抱負與跨界整合的文化影響力", advice: "把宏大願景落實為具體可驗證的小步行動。" },
  11: { num: 11, title: "大師直覺數（11/2）", isMaster: true, trait: "高頻靈感與前瞻洞察力極強，具啟發他人的天賦磁場", advice: "信任直覺同時落地日常紀律，防過度敏感內耗。" },
  22: { num: 22, title: "大師建築師數（22/4）", isMaster: true, trait: "兼具宏大願景與超強實作力，能把理想建成實體基業", advice: "分階段拆解大目標，找可靠團隊共築長期工程。" },
  33: { num: 33, title: "大師導師數（33/6）", isMaster: true, trait: "極具療癒、教育與群眾號召力，適合以價值觀引領眾人", advice: "量力而為、拒絕過度承擔他人課題，以作品傳遞影響。" },
};

export interface PersonalYearEntry {
  yearNum: number;
  theme: string;
  guide: string;
}

export const PERSONAL_YEAR_9_DB: Record<number, PersonalYearEntry> = {
  1: { yearNum: 1, theme: "播種開局年", guide: "全新九年週期起點！最適合啟動新專案、換跑道與立下個人定位。" },
  2: { yearNum: 2, theme: "結盟沉澱年", guide: "重合作、談判與細節打磨，切忌急躁硬衝，順勢借力貴人最省力。" },
  3: { yearNum: 3, theme: "表達綻放年", guide: "創作、社交、品牌曝光與口碑發酵高峰，大膽讓世界看見你的作品。" },
  4: { yearNum: 4, theme: "築基建制年", guide: "打地基、控現金流、優化流程與考證升級，今年辛苦將成未來三年護城河。" },
  5: { yearNum: 5, theme: "跨界變革年", guide: "突破舒適圈、嘗試新市場與彈性轉彎，保持敏銳度抓緊突發契機。" },
  6: { yearNum: 6, theme: "責任收穫年", guide: "聚焦家庭、重要關係、核心客戶與作品品質，以信任換取穩定回報。" },
  7: { yearNum: 7, theme: "深修覆盤年", guide: "向內進修、深度研究、優化策略與斷捨離雜訊，靜下心來反而看最清。" },
  8: { yearNum: 8, theme: "豐收掌權年", guide: "商業變現、升遷掌權與資產放大之年，果斷收割前幾年累積的籌碼。" },
  9: { yearNum: 9, theme: "圓滿斷捨年", guide: "九年週期總結！果斷清理不再合適的項目與消耗關係，為明年新局騰出空間。" },
};

export interface HellenisticProfectionEntry {
  house: number;
  agesExample: string;
  theme: string;
  plain: string;
}

/**
 * 古典希臘占星 12 宮歲運推進法（Annual Profections）完整資料庫
 */
export const HELLENISTIC_PROFECTIONS_12_DB: Record<number, HellenisticProfectionEntry> = {
  1: { house: 1, agesExample: "12 / 24 / 36 / 48 歲", theme: "自我重塑與全新起點年", plain: "聚光燈完全回到你自己身上：適合更新個人定位、形象、體能與開展主導權。" },
  2: { house: 2, agesExample: "13 / 25 / 37 / 49 歲", theme: "正財變現與身價定價年", plain: "年度核心課題在「現金流、資產安全感與專業定價」，務實提升實質收入。" },
  3: { house: 3, agesExample: "14 / 26 / 38 / 50 歲", theme: "學習溝通、寫作與短程拓展年", plain: "利於自媒體輸出、考證、合約談判、社群連結與跨界資訊整合。" },
  4: { house: 4, agesExample: "15 / 27 / 39 / 51 歲", theme: "家庭根基、房產與內在安頓年", plain: "重點在居住環境、家族事務、不動產規劃與築牢情緒安全底盤。" },
  5: { house: 5, agesExample: "16 / 28 / 40 / 52 歲", theme: "創意作品、戀愛與才華綻放年", plain: "最適合發表原創作品、享受生活熱情、感情升溫與展現個人魅力。" },
  6: { house: 6, agesExample: "17 / 29 / 41 / 53 歲", theme: "專業精進、工作系統與身心調養年", plain: "把日常作息、SOP 流程與健康體能調校到最佳狀態，以專業細節取勝。" },
  7: { house: 7, agesExample: "18 / 30 / 42 / 54 歲", theme: "重要伴侶、合夥與一對一簽約年", plain: "年度關鍵成長來自「關鍵合作夥伴、重要客戶或親密伴侶」，善用雙贏聯盟。" },
  8: { house: 8, agesExample: "19 / 31 / 43 / 55 歲", theme: "資源重組、投資風控與深層蛻變年", plain: "聚焦共同財務、股權／稅務／保險規劃與心理深層升級，嚴控槓桿防盲點。" },
  9: { house: 9, agesExample: "20 / 32 / 44 / 56 歲", theme: "遠行跨國、高階進修與視野升級年", plain: "最適合跨區市場、進修取證、出版傳播或建立長遠人生哲學。" },
  10: { house: 10, agesExample: "21 / 33 / 45 / 57 歲", theme: "事業高峰、公眾聲望與掌權年", plain: "十二年一遇的事業主場年！適合升遷、創業發布、爭取關鍵頭銜與行業影響力。" },
  11: { house: 11, agesExample: "22 / 34 / 46 / 58 歲", theme: "人脈圈層、社群變現與願景實現年", plain: "貴人來自同溫層社群、團隊與產業人脈，把個人能力放大成群體複利。" },
  12: { house: 12, agesExample: "23 / 35 / 47 / 59 歲", theme: "沉潛充電、斷捨離與幕後籌備年", plain: "十二年週期收尾沉澱期：減少無效社交、保護睡眠與心理能量，為明年第一宮大年蓄力。" },
};

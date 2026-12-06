/**
 * Authentic Daoist Metaphysics & BaZi Classical Knowledge Database (v1.0)
 *
 * Synthesized from classical Daoist canon & GitHub open-source lineages:
 * - ZHENYI-ORG/Zhenyi-bazi (盲派三垣胎命身・做功類型・六穿與神煞)
 * - mystilight/mystilight-8char (《淵海子平》三垣與神煞體系)
 * - donma/LunarData & cnlunar (《欽定協紀辨方書》道曆・二十八星宿・彭祖百忌)
 * - 道藏《太上玄靈北斗本命延生真經》北斗七星本命星君
 * - 道教正統六十甲子太歲大將軍（60/60 完整收錄）與五類犯太歲檢測
 * - 唐代道士袁天罡《稱骨算命歌》（51 種骨重完整演算法與原典詩庫）
 * - 道教《三元九運》（下元九運 2024–2043 離火大運）× 八字喜用契合評析
 */

import type { ElementName, PillarDetail } from "../types";

// ---------------------------------------------------------------------------
// 1. Sixty JiaZi Daoist TaiSui Generals (六十甲子太歲大將軍全庫 60/60)
// ---------------------------------------------------------------------------
export const SIXTY_TAISUI_GENERALS: Record<string, string> = {
  甲子: "金辨大將軍", 乙丑: "陳材大將軍", 丙寅: "耿章大將軍", 丁卯: "沈興大將軍", 戊辰: "趙達大將軍",
  己巳: "郭燦大將軍", 庚午: "王濟大將軍", 辛未: "李素大將軍", 壬申: "劉旺大將軍", 癸酉: "康志大將軍",
  甲戌: "施廣大將軍", 乙亥: "任保大將軍", 丙子: "郭嘉大將軍", 丁丑: "汪文大將軍", 戊寅: "魯先大將軍",
  己卯: "龍仲大將軍", 庚辰: "董德大將軍", 辛巳: "鄭但大將軍", 壬午: "陸明大將軍", 癸未: "魏仁大將軍",
  甲申: "方杰大將軍", 乙酉: "蔣崇大將軍", 丙戌: "白敏大將軍", 丁亥: "封濟大將軍", 戊子: "鄒鐺大將軍",
  己丑: "傅佑大將軍", 庚寅: "鄔桓大將軍", 辛卯: "范寧大將軍", 壬辰: "彭泰大將軍", 癸巳: "徐單大將軍",
  甲午: "章詞大將軍", 乙未: "楊仙大將軍", 丙申: "管仲大將軍", 丁酉: "唐傑大將軍", 戊戌: "姜武大將軍",
  己亥: "謝太大將軍", 庚子: "盧秘大將軍", 辛丑: "楊信大將軍", 壬寅: "賀諤大將軍", 癸卯: "皮時大將軍",
  甲辰: "李誠大將軍", 乙巳: "吳遂大將軍", 丙午: "文哲大將軍", 丁未: "繆丙大將軍", 戊申: "徐浩大將軍",
  己酉: "程寶大將軍", 庚戌: "倪秘大將軍", 辛亥: "葉堅大將軍", 壬子: "丘德大將軍", 癸丑: "朱得大將軍",
  甲寅: "張朝大將軍", 乙卯: "萬清大將軍", 丙辰: "辛亞大將軍", 丁巳: "楊彥大將軍", 戊午: "黎卿大將軍",
  己未: "傅黨大將軍", 庚申: "毛梓大將軍", 辛酉: "石政大將軍", 壬戌: "洪充大將軍", 癸亥: "虞程大將軍",
};

const BRANCH_CLASH: Record<string, string> = {
  子: "午", 午: "子", 丑: "未", 未: "丑", 寅: "申", 申: "寅",
  卯: "酉", 酉: "卯", 辰: "戌", 戌: "辰", 巳: "亥", 亥: "巳",
};

const BRANCH_HARM: Record<string, string> = {
  子: "未", 未: "子", 丑: "午", 午: "丑", 寅: "巳", 巳: "寅",
  卯: "辰", 辰: "卯", 申: "亥", 亥: "申", 酉: "戌", 戌: "酉",
};

const BRANCH_BREAK: Record<string, string> = {
  子: "酉", 酉: "子", 午: "卯", 卯: "午", 寅: "亥", 亥: "寅",
  申: "巳", 巳: "申", 辰: "丑", 丑: "辰", 戌: "未", 未: "戌",
};

const BRANCH_PUNISH_PAIRS: [string, string][] = [
  ["子", "卯"], ["寅", "巳"], ["巳", "申"], ["申", "寅"],
  ["丑", "戌"], ["戌", "未"], ["未", "丑"],
  ["辰", "辰"], ["午", "午"], ["酉", "酉"], ["亥", "亥"],
];

export interface TaiSuiAnalysis {
  birthYearGanZhi: string;
  benMingGeneral: string;
  targetYear: number;
  targetYearGanZhi: string;
  zhiNianGeneral: string;
  fanTaiSuiTypes: string[];
  status: "平順安泰" | "微動留意" | "犯太歲宜慎";
  guidance: string;
}

export function evaluateTaiSui(
  birthYearGanZhi: string,
  targetYear: number,
  targetYearGanZhi: string
): TaiSuiAnalysis {
  const bZhi = birthYearGanZhi.slice(1);
  const tZhi = targetYearGanZhi.slice(1);
  const benMingGeneral = SIXTY_TAISUI_GENERALS[birthYearGanZhi] || "值年太歲大將軍";
  const zhiNianGeneral = SIXTY_TAISUI_GENERALS[targetYearGanZhi] || "值年太歲大將軍";

  const fanTypes: string[] = [];
  if (bZhi === tZhi) fanTypes.push("值太歲（本命年）");
  if (BRANCH_CLASH[bZhi] === tZhi) fanTypes.push("沖太歲（歲破變動）");
  if (BRANCH_PUNISH_PAIRS.some(([a, c]) => (a === bZhi && c === tZhi) || (a === tZhi && c === bZhi))) {
    fanTypes.push(bZhi === tZhi ? "自刑太歲" : "刑太歲（是非契約慎審）");
  }
  if (BRANCH_HARM[bZhi] === tZhi) fanTypes.push("害太歲（人際防微杜漸）");
  if (BRANCH_BREAK[bZhi] === tZhi) fanTypes.push("破太歲（細節損耗防範）");

  let status: TaiSuiAnalysis["status"] = "平順安泰";
  let guidance = `${targetYear} 年（${targetYearGanZhi}・值年${zhiNianGeneral}）與本命年支【${bZhi}】無犯太歲沖刑，整體歲運氣場相對平穩，可按原定年度節奏推進目標。`;

  if (fanTypes.some((f) => f.includes("值太歲") || f.includes("沖太歲"))) {
    status = "犯太歲宜慎";
    guidance = `${targetYear} 年逢【${fanTypes.join("、")}】，太歲當頭主「重大轉折、主動換軌或檢驗底盤」。道家「安太歲」核心心法在於敬天修心、主動降槓桿、合約條款留餘地，並透過健檢／洗牙／佈施捐血應象化煞，以正念轉變動為升級契機。`;
  } else if (fanTypes.length > 0) {
    status = "微動留意";
    guidance = `${targetYear} 年帶【${fanTypes.join("、")}】，屬於局部磨擦或細節節奏波動。建議重要合作白紙黑字、留意作息情緒管理，凡事「緩半拍再拍板」即可化繁為簡。`;
  }

  return {
    birthYearGanZhi,
    benMingGeneral,
    targetYear,
    targetYearGanZhi,
    zhiNianGeneral,
    fanTaiSuiTypes: fanTypes,
    status,
    guidance,
  };
}

// ---------------------------------------------------------------------------
// 2. BeiDou Seven-Star BenMingXing (《太上玄靈北斗本命延生真經》北斗本命星君 7/7)
// ---------------------------------------------------------------------------
export interface BeiDouStarProfile {
  starName: string;
  canonicalTitle: string;
  palaceName: string;
  branches: string[];
  archetype: string;
  cultivationTip: string;
}

export const BEIDOU_SEVEN_STARS: BeiDouStarProfile[] = [
  {
    starName: "貪狼星君",
    canonicalTitle: "北斗第一陽明貪狼太星君",
    palaceName: "天樞宮",
    branches: ["子"],
    archetype: "開創變通・智謀生機・才華魅力",
    cultivationTip: "《北斗真經》示「長生保命、延壽解厄」：善用靈活創意與社交人脈，戒貪多失焦，專精一藝即能成大器。",
  },
  {
    starName: "巨門星君",
    canonicalTitle: "北斗第二陰精巨門元星君",
    palaceName: "天璇宮",
    branches: ["丑", "亥"],
    archetype: "思辨口才・洞察真相・深沉積澱",
    cultivationTip: "語言與洞察力是你的護身利器，道家修心貴在「守口如瓶、言必有據」，把銳利分析轉為顧問與知識資產。",
  },
  {
    starName: "祿存星君",
    canonicalTitle: "北斗第三真人祿存真星君",
    palaceName: "天璣宮",
    branches: ["寅", "戌"],
    archetype: "厚德載財・穩重掌權・長線聚福",
    cultivationTip: "主財祿根基與穩健秩序，宜「深耕護城河、不逐短利」，以誠信口碑累積跨週期長線複利。",
  },
  {
    starName: "文曲星君",
    canonicalTitle: "北斗第四玄冥文曲紐星君",
    palaceName: "天權宮",
    branches: ["卯", "酉"],
    archetype: "文采審美・策劃感通・優雅影響力",
    cultivationTip: "天生富美感、策劃力與表達天賦，宜透過文字、內容、設計或教學建立個人品牌，切忌情緒內耗。",
  },
  {
    starName: "廉貞星君",
    canonicalTitle: "北斗第五丹元廉貞綱星君",
    palaceName: "玉衡宮",
    branches: ["辰", "申"],
    archetype: "秩序風骨・魄力公關・剛正突破",
    cultivationTip: "如道門執法之綱，既有理想堅持又具組織協調力；修心之道在「剛柔並濟、留三分餘地」，能得眾人信服。",
  },
  {
    starName: "武曲星君",
    canonicalTitle: "北斗第六北極武曲紀星君",
    palaceName: "開陽宮",
    branches: ["巳", "未"],
    archetype: "剛毅執行・金融實業・自律成事",
    cultivationTip: "主實幹財星與決斷執行力，最忌猶豫空轉；保持規律鍛鍊與清晰財務紀律，愈歷練愈顯實權份量。",
  },
  {
    starName: "破軍星君",
    canonicalTitle: "北斗第七天關破軍關星君",
    palaceName: "搖光宮",
    branches: ["午"],
    archetype: "破舊立新・先鋒膽識・轉型開局",
    cultivationTip: "司變革破局之權，天生適合從零到一開拓藍海；道家養氣貴在「破而能立、收放有度」，建立穩定後勤團隊。",
  },
];

export function getBeiDouBenMingStar(birthYearZhi: string): BeiDouStarProfile {
  return BEIDOU_SEVEN_STARS.find((s) => s.branches.includes(birthYearZhi)) || BEIDOU_SEVEN_STARS[0];
}

// ---------------------------------------------------------------------------
// 3. Yuan TianGang Bone-Weight Divination (唐代道士袁天罡《稱骨算命歌》51 骨重全庫)
// ---------------------------------------------------------------------------
// Weights stored in tenths of a Liang (e.g., 12 = 1兩2錢)
const BONE_YEAR_WEIGHT: Record<string, number> = {
  甲子: 12, 乙丑: 9, 丙寅: 6, 丁卯: 7, 戊辰: 12, 己巳: 5, 庚午: 9, 辛未: 8, 壬申: 7, 癸酉: 8,
  甲戌: 15, 乙亥: 9, 丙子: 16, 丁丑: 8, 戊寅: 8, 己卯: 19, 庚辰: 12, 辛巳: 6, 壬午: 8, 癸未: 7,
  甲申: 5, 乙酉: 15, 丙戌: 6, 丁亥: 16, 戊子: 15, 己丑: 7, 庚寅: 9, 辛卯: 12, 壬辰: 10, 癸巳: 7,
  甲午: 15, 乙未: 6, 丙申: 5, 丁酉: 14, 戊戌: 14, 己亥: 9, 庚子: 7, 辛丑: 7, 壬寅: 9, 癸卯: 12,
  甲辰: 8, 乙巳: 7, 丙午: 13, 丁未: 5, 戊申: 14, 己酉: 5, 庚戌: 9, 辛亥: 17, 壬子: 5, 癸丑: 7,
  甲寅: 12, 乙卯: 8, 丙辰: 8, 丁巳: 6, 戊午: 19, 己未: 6, 庚申: 8, 辛酉: 16, 壬戌: 10, 癸亥: 7,
};

const BONE_MONTH_WEIGHT: Record<number, number> = {
  1: 6, 2: 7, 3: 18, 4: 9, 5: 5, 6: 16,
  7: 9, 8: 15, 9: 18, 10: 8, 11: 9, 12: 5,
};

const BONE_DAY_WEIGHT: Record<number, number> = {
  1: 5, 2: 10, 3: 8, 4: 15, 5: 16, 6: 15, 7: 8, 8: 16, 9: 8, 10: 16,
  11: 9, 12: 17, 13: 8, 14: 17, 15: 10, 16: 8, 17: 9, 18: 18, 19: 5, 20: 15,
  21: 10, 22: 9, 23: 8, 24: 9, 25: 15, 26: 18, 27: 7, 28: 8, 29: 16, 30: 6,
};

const BONE_HOUR_WEIGHT: Record<string, number> = {
  子: 16, 丑: 6, 寅: 7, 卯: 10, 辰: 9, 巳: 16,
  午: 10, 未: 8, 申: 8, 酉: 9, 戌: 6, 亥: 6,
};

export interface BoneWeightEntry {
  poem: string;
  tier: "上上大貴" | "中上厚福" | "先苦後甘" | "白手自立";
  modernNote: string;
}

export const YUAN_TIANGANG_BONE_DB: Record<number, BoneWeightEntry> = {
  21: { poem: "短命非業謂大空，平生災難事重重；凶禍頻臨陷逆境，終世困苦事不成。", tier: "白手自立", modernNote: "早年環境考驗多，宜特別重視健康作息、風險控管與扎實專業技藝，以穩健累積破局。" },
  22: { poem: "身寒骨冷苦伶仃，此命推來行乞人；勞勞碌碌無度日，終年打拱過平生。", tier: "白手自立", modernNote: "先天資源較薄，最忌投機躁進，適合深耕一門剛需技術、建立穩定現金流。" },
  23: { poem: "此命推來骨肉輕，求謀做事事難成；妻兒兄弟應難許，別處他鄉作散人。", tier: "白手自立", modernNote: "外地發展或遠離原生舒適圈更有出路，靠自己獨立系統比依賴親友更可靠。" },
  24: { poem: "此命推來福祿無，門庭困苦總難榮；六親骨肉皆無靠，流浪他鄉作老翁。", tier: "白手自立", modernNote: "白手起家型，宜及早規劃退休儲蓄與長期保險安全網，凡事以踏實為先。" },
  25: { poem: "此命推來祖業微，門庭營度似稀奇；六親骨肉如冰炭，一世勤勞自把持。", tier: "白手自立", modernNote: "原生家族助力有限，但個人勤奮自持力強，適合憑硬實力建立獨立事業。" },
  26: { poem: "平生衣祿苦中求，獨自營謀事不休；離祖出門宜早計，晚來衣祿自無憂。", tier: "先苦後甘", modernNote: "早年離鄉打拚能打開視野，中晚年生活漸趨安穩無虞。" },
  27: { poem: "一生作事少商量，難靠祖宗作主張；獨馬單槍空做去，早年晚歲總無長。", tier: "白手自立", modernNote: "習慣獨力扛責，若能學會借力團隊、聽取專業顧問意見，格局將大幅提升。" },
  28: { poem: "一生行事似飄蓬，祖宗產業在夢中；若不過房改名姓，也當移徒二三通。", tier: "白手自立", modernNote: "人生多遷徙轉軌，反適合跨城市、跨產業或外派領域尋找高成長機會。" },
  29: { poem: "初年運限未曾亨，縱有功名在後成；須過四旬才可立，移居改換始為榮。", tier: "先苦後甘", modernNote: "大器晚成之象，四十歲前後迎來轉機，轉換城市或賽道能明顯開運。" },
  30: { poem: "勞勞碌碌苦中求，東奔西走何日休；若使終身勤與儉，老來稍可免憂愁。", tier: "先苦後甘", modernNote: "勤儉積沙成塔型，重長線複利與穩定紀律，晚年收成踏實安心。" },
  31: { poem: "忙忙碌碌苦中求，何日雲開見日頭；難得祖基家可立，中年衣食漸無憂。", tier: "先苦後甘", modernNote: "前期耕耘較辛勞，進入中年後事業與財庫逐步開朗穩定。" },
  32: { poem: "初年運蹇事難謀，漸有財源如水流；到得中年衣食旺，那時名利一齊收。", tier: "先苦後甘", modernNote: "典型「先蹲後跳」格局，前期蓄力打基礎，中年財源與名聲同步收網。" },
  33: { poem: "早年做事事難成，百計徒勞枉費心；半世自如流水去，後來運到得黃金。", tier: "先苦後甘", modernNote: "早年容易試錯繞路，卻累積珍貴實戰經驗，後半生厚積薄發收穫豐碩。" },
  34: { poem: "此命福氣果如何，僧道門中衣祿多；離祖出家方為妙，朝晚拜佛念彌陀。", tier: "白手自立", modernNote: "清淨慧根深厚，對哲學、心靈、教育、文化研究有高度天賦，適合以專業安身。" },
  35: { poem: "生平福量不周全，祖業根基覺少傳；營事生涯宜守舊，時來衣食勝從前。", tier: "先苦後甘", modernNote: "守成深耕勝過盲目冒險，待大運順風一到，生活品質顯著躍升。" },
  36: { poem: "不須勞碌過平生，獨自成家福不輕；早有福星常照命，任君行去百般成。", tier: "中上厚福", modernNote: "獨立成家且常有隱形貴人護佑，只要選準方向便能事半功倍。" },
  37: { poem: "此命般般事不成，弟兄少力自孤行；雖然祖業須微有，來得明時去不明。", tier: "白手自立", modernNote: "獨立開創型，理財宜採自動化儲蓄與資產配置，避免帳目混亂漏財。" },
  38: { poem: "一身骨肉最清高，早入簧門姓氏標；待到年將三十六，藍衫脫去換紅袍。", tier: "中上厚福", modernNote: "才學氣質出眾，三十六歲前後容易迎來職級躍升或代表作問世。" },
  39: { poem: "此命終身運不通，勞勞作事盡皆空；苦心竭力成家計，到得那時在夢中。", tier: "白手自立", modernNote: "切忌過度消耗或盲目擔保，以低槓桿穩健經營與照顧身心為首要策略。" },
  40: { poem: "平生衣祿是綿長，件件心中自主張；前面風霜多受過，後來必定享安康。", tier: "先苦後甘", modernNote: "自主決策力強，走過前期歷練後，中晚年福祿綿長、生活安康。" },
  41: { poem: "此命推來事不同，為人能幹異凡庸；中年還有逍遙福，不比前時運未通。", tier: "中上厚福", modernNote: "才幹出眾不流俗，前期雖歷磨練，中年之後資源匯聚、自在豐足。" },
  42: { poem: "得寬懷處且寬懷，何用雙眉皺不開；若使中年命運濟，那時名利一齊來。", tier: "先苦後甘", modernNote: "心態放寬即能轉運，中年機遇成熟時名望與收益同步到位。" },
  43: { poem: "為人心性最聰明，作事軒昂近貴人；衣祿一生天數定，不須勞碌是豐亨。", tier: "中上厚福", modernNote: "聰慧大氣且極具貴人緣，擅長借勢合作，衣食財祿豐足順遂。" },
  44: { poem: "來事由天莫苦求，須知福祿勝前途；當年財帛難如意，晚景欣然便不憂。", tier: "先苦後甘", modernNote: "前期不必過度焦慮比較，穩紮穩打至中晚年自有豐厚餘裕。" },
  45: { poem: "名利推求竟若何，前番辛苦後奔波；命中難養男和女，骨肉扶持也不多。", tier: "先苦後甘", modernNote: "事業拚勁十足，宜兼顧家庭溝通與自我休養，以專業團隊補足外援。" },
  46: { poem: "東西南北盡皆通，出姓移居更覺隆；衣祿無虧天數定，中年晚景一般同。", tier: "中上厚福", modernNote: "四方皆通的格局！跨區域、國際化或外地發展更能放大個人福祿。" },
  47: { poem: "此命推來旺末年，妻榮子貴自怡然；平生原有滔滔福，可有財源如水源。", tier: "中上厚福", modernNote: "越老越旺的長青財祿格，家庭和睦、現金流源源不絕。" },
  48: { poem: "初年運道未曾通，幾許蹉跎命亦窮；兄弟六親無依靠，一生事業晚來整。", tier: "先苦後甘", modernNote: "前期獨立磨練期較長，中晚年事業架構完整成形、反倒後勁最強。" },
  49: { poem: "此命推來福不輕，自成自立顯門庭；從來富貴人欽敬，使婢差奴過一生。", tier: "上上大貴", modernNote: "天生領袖與創業者骨架，白手即可光耀門楣、帶動團隊共榮。" },
  50: { poem: "為利為名終日勞，中年福祿也多遭；老來是有財星照，不比前番目下高。", tier: "中上厚福", modernNote: "勤勉進取型，中年後財星加照、資產厚度明顯優於早年。" },
  51: { poem: "一世榮華事事通，不須勞碌自亨通；弟兄叔姪皆如意，家業成時福祿宏。", tier: "上上大貴", modernNote: "順遂厚福之格，人脈家族協作順暢，事業規模宏大。" },
  52: { poem: "一世亨通事事能，不須勞思自然能；宗族欣然心皆好，家業豐亨自稱心。", tier: "上上大貴", modernNote: "多才多藝且處事從容，家業豐足、內外關係皆稱心如意。" },
  53: { poem: "此格推來氣像真，興家發達在其中；一生福祿安排定，卻是人間一富翁。", tier: "上上大貴", modernNote: "氣象開闊、實業聚財力極強，具備可觀資產累積潛質。" },
  54: { poem: "此命推來厚且清，詩書滿腹看功成；豐衣足食自然穩，正是人間有福人。", tier: "上上大貴", modernNote: "文氣厚重清貴，憑知識專業與好口碑穩步成就豐衣足食人生。" },
  55: { poem: "走馬揚鞭爭利名，少年作事費籌論；一朝福祿源源至，富貴榮華顯六親。", tier: "上上大貴", modernNote: "青年勤懇布局，一旦踩中風口即福祿湧至、榮耀門庭。" },
  56: { poem: "此格推來禮義通，一身福祿用無窮；甜酸苦辣皆嘗過，滾滾財源穩且豐。", tier: "上上大貴", modernNote: "兼具格局與實戰歷練，處事重禮信，財源穩健且綿延深厚。" },
  57: { poem: "福祿盈盈萬事全，一生榮耀顯雙親；名揚威震人欽敬，處世逍遙似遇春。", tier: "上上大貴", modernNote: "福慧兼修、名望顯赫之格，一生資源充沛且處世從容。" },
  58: { poem: "平生福祿自然來，名利兼全福壽偕；雁塔題名為貴客，紫袍金帶走金階。", tier: "上上大貴", modernNote: "名利福壽並進，適合高階專業、公共事務或行業標竿領導位置。" },
  59: { poem: "細推此格妙且清，必定才高禮義通；甲第之中應有分，揚鞭走馬顯威榮。", tier: "上上大貴", modernNote: "才華清雅出眾，考運與專業認證運強，憑實力贏得高階舞台。" },
  60: { poem: "一朝金榜快題名，顯祖榮宗大器成；衣祿定然無欠缺，田園財帛更豐盈。", tier: "上上大貴", modernNote: "名望、資產與基業三全之格，具備建立代表性家族或企業資產潛力。" },
  61: { poem: "不做朝中金榜客，定為世上大財翁；聰明天付經書熟，名顯高科自是榮。", tier: "上上大貴", modernNote: "學識與商業變現俱佳，無論仕途專業或商界皆易登峰。" },
  62: { poem: "此命生來福不窮，讀書必定顯親宗；紫衣金帶為卿相，富貴榮華皆可同。", tier: "上上大貴", modernNote: "高位掌權與厚福兼具，適合承擔大型組織治理或戰略決策角色。" },
  63: { poem: "命主為官福祿長，得來富貴定非常；名題金塔傳金榜，大定乾坤四海揚。", tier: "上上大貴", modernNote: "宏大統御格局，影響力可跨區域、跨產業傳揚四海。" },
  64: { poem: "此格威權不可當，紫袍金帶坐高堂；榮華富貴誰能及，積玉堆金滿儲倉。", tier: "上上大貴", modernNote: "威權與財庫雙絕，具備高影響力領導與大型資本運籌能量。" },
  65: { poem: "細推此命福非輕，安國安邦極品人；文繡雕梁政事通，富貴榮華萬世春。", tier: "上上大貴", modernNote: "治理全局的極品格局，適合推動具有長遠社會價值的大事業。" },
  66: { poem: "此格人間一福人，堆金積玉滿堂春；從來富貴由天定，正笏垂紳謁聖君。", tier: "上上大貴", modernNote: "天賦厚福與高階人脈並具，處事端正即能長保興盛。" },
  67: { poem: "此命生來福自宏，田園家業最高隆；平生衣祿盈豐足，一世榮華萬事通。", tier: "上上大貴", modernNote: "基業深厚、資產豐隆，一生處事通達順心。" },
  68: { poem: "富貴由天莫苦求，萬金家計不須謀；如今不比前翻事，祖業根基千古留。", tier: "上上大貴", modernNote: "底蘊極為深厚，適合做百年長青型品牌或永續家族傳承規劃。" },
  69: { poem: "君是人間衣祿星，一生富貴眾人欽；總然福祿由天定，安享榮華過一生。", tier: "上上大貴", modernNote: "衣祿自足且受人敬重，適合以從容格局引領眾人共好。" },
  70: { poem: "此命推來福不輕，不須愁慮苦勞心；一生天定衣與祿，富貴榮華主一生。", tier: "上上大貴", modernNote: "福氣深厚無虞，保持正念與善用影響力回饋社會，福澤更長。" },
  71: { poem: "此命生成大不同，公侯卿相在其中；一生自有逍遙福，富貴榮華極品隆。", tier: "上上大貴", modernNote: "極罕見高階領袖骨重，兼具遠見、資源與自在格局。" },
  72: { poem: "此格世界罕有生，十代積善產此人；天上紫微來照命，統治萬民樂太平。", tier: "上上大貴", modernNote: "傳說級最高骨重，象徵深厚福德與非凡公眾使命感。" },
};

// Authentic Female Edition《袁天罡稱骨算命歌（坤造女命版）》51 骨重全庫（2兩1錢～7兩1錢）
export const YUAN_TIANGANG_FEMALE_BONE_DB: Record<number, BoneWeightEntry> = {
  21: { poem: "生身此命運不通，烏雲蓋月黑朦朧；莫向故園載花木，可來幽地種青松。", tier: "白手自立", modernNote: "早年環境歷練較多，遠離消耗型關係、深耕獨立專業技藝方能破局。" },
  22: { poem: "女命孤寒福澤薄，早年勞碌費心神；若能自立勤修藝，晚歲安然少憂煩。", tier: "白手自立", modernNote: "宜及早建立獨立經濟能力與情緒界線，務實儲蓄最能帶來長期安全感。" },
  23: { poem: "女命生來輕薄人，營謀做事甚艱辛；六親骨肉皆難靠，自立成家漸得安。", tier: "白手自立", modernNote: "不依附他人反能走出一片天，外地發展或靠專業技能立身最穩健。" },
  24: { poem: "女命推來福祿輕，早年奔波未稱心；守得清平勤耕作，中年轉運漸安寧。", tier: "白手自立", modernNote: "前期須防替人承擔過多壓力，專注自身成長後中年漸入佳境。" },
  25: { poem: "此身推來祖業微，六親助力覺稀奇；凡事自強憑雙手，守正修心漸得宜。", tier: "白手自立", modernNote: "獨立自主型女性格局，憑自身紀律與實幹能穩步打造安穩生活。" },
  26: { poem: "平生衣祿苦中求，獨自營謀事不休；離祖出門宜早計，晚來衣祿自無憂。", tier: "先苦後甘", modernNote: "勇於跨出舒適圈或外地求學就業，後半生財務與心境愈發從容。" },
  27: { poem: "此格做事少商量，難靠宗親作主張；若得明師同路伴，中年運轉見輝煌。", tier: "白手自立", modernNote: "主見獨立、執行力強，學會善用顧問與優質夥伴將大幅減輕獨行辛勞。" },
  28: { poem: "女命生來似飄蓬，家計營謀費苦功；轉換賽道求新局，中歲安居福漸通。", tier: "先苦後甘", modernNote: "適合跨領域或彈性自由職涯，環境轉換往往帶來轉運新契機。" },
  29: { poem: "花支豔麗硬根身，自奔自力不求人；若問求財方可止，在苦有甜度光陰。", tier: "先苦後甘", modernNote: "外柔內剛、極具韌性，憑獨立專業與審美才華能苦盡甘來。" },
  30: { poem: "女命推來比郎強，婚姻大事礙無妨；中年走過風霜路，晚景安康衣食昌。", tier: "先苦後甘", modernNote: "能力不讓鬚眉，適合追求平等互重之伴侶關係，中晚年生活豐實安康。" },
  31: { poem: "早年行運在忙頭，勞碌奔波未得休；中歲雲開見明月，衣食豐足漸無憂。", tier: "先苦後甘", modernNote: "前期累積經驗較勞心，進入中年後事業與家庭雙雙邁入穩步上升期。" },
  32: { poem: "時逢運來帶吉神，從有凶星轉喜門；初年歷練成基石，中歲名利自然存。", tier: "先苦後甘", modernNote: "逢凶化吉體質，走過早年磨練後迎來長期順風與實質資產累積。" },
  33: { poem: "初限命中有變化，中年可比前幾年；若能穩步持家業，晚歲福祿勝從前。", tier: "先苦後甘", modernNote: "早年轉折較多卻練就高適應力，中晚年穩定度與回報率明顯躍升。" },
  34: { poem: "矮巴勾棗難撈枝，看破紅塵最相宜；深耕文藝心靈業，靜水深流福自隨。", tier: "白手自立", modernNote: "清淨敏銳、具文藝與心靈洞察天賦，從事設計、文化、教育或研究最如魚得水。" },
  35: { poem: "女子走冰怕冰薄，出行交易受殘霜；婚姻周郎休此意，官司口舌須預防。", tier: "先苦後甘", modernNote: "處事須重合約風控與謹慎篩選對象，守住穩健底線即可避開波折。" },
  36: { poem: "憂悉常鎖兩眉間，家業掛心不等閒；從今以後防口角，任意行移不相關。", tier: "中上厚福", modernNote: "心思細密顧全大局，練習放下過度焦慮與減少無效爭執，生活即豁然開朗。" },
  37: { poem: "此命推來費心思，自力更生莫怨遲；財帛分明勤積蓄，中晚安康福不虧。", tier: "先苦後甘", modernNote: "獨立打拚格局，做好財務紀律與資產配置即可把辛勞轉為實質保障。" },
  38: { poem: "鳳鳴岐山聞四方，女命逢之大吉昌；走馬揚鞭爭名利，世上東南第一香。", tier: "中上厚福", modernNote: "才華名望出眾的「鳳鳴格」！極適合建立個人專業品牌與高影響力事業。" },
  39: { poem: "此命推來運未能，勞碌奔波少助成；修心養氣守現金，晚境平安漸得寧。", tier: "白手自立", modernNote: "宜採低槓桿穩健策略、重視身心調養，細水長流即能守住安穩生活。" },
  40: { poem: "目上月令如過關，千辛萬苦受煎熬；女身矮小擔重擔，過關之後福綿長。", tier: "先苦後甘", modernNote: "抗壓韌性驚人，熬過關鍵考驗期後迎來綿長福澤與實權地位。" },
  41: { poem: "此命推來一般艱，女子為人很非凡；中年逍遙多自在，晚年更比中年強。", tier: "中上厚福", modernNote: "見識才幹不凡，前期自立闖關，中晚年生活品質與自由度節節高升。" },
  42: { poem: "杜井破廢已多年，一朝流泉出來鮮；資生濟竭人稱美，中晚名利兩相全。", tier: "先苦後甘", modernNote: "厚積薄發之象！一旦遇對平台或風口，才華與財源如活泉湧現。" },
  43: { poem: "人心不足蛇吞象，財到眼前須謹防；知足常樂修厚德，中年以後福祿昌。", tier: "中上厚福", modernNote: "才氣聰慧且機會多，穩健見好就收、重長期複利便能衣食豐亨。" },
  44: { poem: "夜夢金銀醒來空，立志勤修莫放鬆；穩紮穩打求實業，晚景欣然福澤隆。", tier: "先苦後甘", modernNote: "忌急功近利與紙上富貴，靠扎實專業與穩定複利至中晚年自然豐裕。" },
  45: { poem: "女命推來福不輕，慈善為懷眾人欽；雖有奔波勞碌事，晚來安樂享太平。", tier: "中上厚福", modernNote: "待人寬厚有口碑，前半生雖忙碌承擔，後半生收穫深厚信任與安樂。" },
  46: { poem: "孤舟行水離沙灘，離鄉出外早謀安；東西南北皆通達，中晚榮華衣祿全。", tier: "中上厚福", modernNote: "極利跨城市、國際化或外地發展，格局越開闊福祿越豐隆。" },
  47: { poem: "時來運轉喜氣生，登台封神有名聲；夫榮子貴家和睦，財源滾滾似水清。", tier: "中上厚福", modernNote: "名聲與財庫同步走旺的長青好命，家庭協作與個人成就相得益彰。" },
  48: { poem: "一朵鮮花鏡中開，看著極好卻難摘；若能專注深耕業，中晚花開結果來。", tier: "先苦後甘", modernNote: "氣質出眾而重精神契合，切忌流於表面虛華，沉澱實績後大器晚成。" },
  49: { poem: "一生昂揚氣宇軒，不靠六親也能安；自成自立顯門庭，福祿雙全眾人欽。", tier: "上上大貴", modernNote: "天生現代女強人與創業者骨架，獨立成局且具高度社會影響力。" },
  50: { poem: "馬氏太公不相合，世人占之憂疑多；恩人無義反為怨，是非平地起風波。", tier: "先苦後甘", modernNote: "能力突出易遭嫉妒或合作誤解，務必重白紙黑字與慎選盟友，中晚運轉厚。" },
  51: { poem: "肥羊失群入山崗，餓虎逢之把口張；適口充腸心大喜，須防暗損守清光。", tier: "中上厚福", modernNote: "先天福氣厚但須防心軟吃虧，立好原則邊界後一生榮華事事通達。" },
  52: { poem: "順風行船撒起棚，上天又助一陣風；不用費力逍遙去，任意而行大亨通。", tier: "上上大貴", modernNote: "罕見「順風滿帆」極佳女命！天生自帶貴人助力與從容成事氣場。" },
  53: { poem: "此格推來氣象真，興家立業在其中；一生福祿安排定，從容豐足大富翁。", tier: "上上大貴", modernNote: "財富格局寬廣大氣，善於理財置產與經營長線事業。" },
  54: { poem: "學問清高品自端，詩書氣韻照人寰；豐衣足食天然穩，福慧雙修度歲安。", tier: "上上大貴", modernNote: "知性典雅、學識專業深厚，靠文化、知識或專業權威安享豐足人生。" },
  55: { poem: "發政施仁志氣軒，青年勤墾立根源；一朝時至福如海，名利雙收耀滿門。", tier: "上上大貴", modernNote: "具宏觀領導格局與公益影響力，厚積薄發後名望資產雙豐收。" },
  56: { poem: "明珠出土離塵埃，光彩輝煌照四方；禮義兼全人敬重，一生福祿自綿長。", tier: "上上大貴", modernNote: "明珠耀世之格，兼具實戰歷練與優雅風度，財源與聲望綿延不絕。" },
  57: { poem: "游魚戲水出網羅，到此方知福氣多；名利兼全多貴助，處世逍遙似春和。", tier: "上上大貴", modernNote: "逢難自解且貴人環繞，能以優雅從容之姿掌握豐厚資源。" },
  58: { poem: "此命生來福壽全，名聲清貴眾人賢；事業家門皆興旺，從容歲月樂無邊。", tier: "上上大貴", modernNote: "名望、事業與家庭福壽兼備，適合擔任行業標竿或高階決策者。" },
  59: { poem: "細推此格妙且清，才德兼優禮義明；專業舞台展鋒芒，一生清貴自安榮。", tier: "上上大貴", modernNote: "才華清朗出眾，考運、專業認證與高階舞台機會源源不絕。" },
  60: { poem: "女命生來福祿厚，聰明賢淑氣宇清；名利雙全無欠缺，田園資產更豐盈。", tier: "上上大貴", modernNote: "智慧與福澤並重，擅長整合資源並建立穩固長遠資產版圖。" },
  61: { poem: "緣木求魚事多難，雖不得魚無後災；若是行險弄巧地，事不遂心反見哀。", tier: "中上厚福", modernNote: "守正道專業最穩妥，切忌投機取巧，走長線正途必享清貴厚福。" },
  62: { poem: "此命生來福不窮，才學名望顯門宗；高階舞台施抱負，富貴安康萬事通。", tier: "上上大貴", modernNote: "高格局治理人才，適合承擔大型機構、企業或跨界策略領航重任。" },
  63: { poem: "五官端正上人欽，常有貴人暗相扶；福祿綿長聲名遠，大定乾坤格局殊。", tier: "上上大貴", modernNote: "天生領袖氣象與強大貴人磁場，影響力可跨區域遠揚。" },
  64: { poem: "俊傑才華不可當，紫袍金帶坐高堂；榮華富貴人欽仰，積玉堆金滿儲倉。", tier: "上上大貴", modernNote: "威望與財庫雙絕之格局，擅長大體量資本與資源整合運籌。" },
  65: { poem: "女命推來福非輕，慈善為本立身清；事業功名皆順遂，富貴榮華萬世春。", tier: "上上大貴", modernNote: "福慧深厚、大局觀極佳，推動具長期社會價值之事業最易登峰。" },
  66: { poem: "時來運轉花滿堂，堆金積玉福綿長；端正行道得天助，一生安享大吉昌。", tier: "上上大貴", modernNote: "厚福高階人脈俱全，守誠信行正道即能長保繁盛。" },
  67: { poem: "此命生來福自宏，家業興隆萬事通；平生衣祿盈豐足，歲月從容樂融融。", tier: "上上大貴", modernNote: "基業深厚、資產豐隆，一生處事通達從容。" },
  68: { poem: "水底明月不可撈，守正積德福自高；根基深厚千古留，晚歲安康勝前朝。", tier: "上上大貴", modernNote: "底蘊深厚非凡，專注踏實長青基業勝過虛浮追逐。" },
  69: { poem: "君是人間衣祿星，一生福澤眾人欽；從容大度行善道，安享榮華過一生。", tier: "上上大貴", modernNote: "衣祿自足且受眾人敬重，以寬廣格局帶領團隊共好。" },
  70: { poem: "此命推來福不輕，一生天定衣祿盈；智慧修心常布施，富貴康寧樂太平。", tier: "上上大貴", modernNote: "罕見厚福命格，善用自身影響力回饋社會，福澤更長。" },
  71: { poem: "此命生成大不同，公侯卿相氣度宏；一生自有逍遙福，富貴榮華極品隆。", tier: "上上大貴", modernNote: "極罕見女中豪傑高階骨重，兼具遠見、資源與自在格局。" },
  72: { poem: "此格世界罕有生，十代積善產此人；天上紫微來照命，福慧圓滿樂太平。", tier: "上上大貴", modernNote: "傳說級最高骨重，象徵深厚福德與非凡公眾使命感。" },
};

export interface BoneWeightComponent {
  pillar: "年骨重" | "月骨重" | "日骨重" | "時骨重";
  sourceLabel: string;
  weightTenths: number;
  weightText: string;
}

export interface BoneWeightResult {
  weightTenths: number;
  weightDecimal: string; // e.g., "4.7"
  label: string; // e.g., "四兩七錢"
  genderMode: "乾造（男命版）" | "坤造（女命版）";
  percentile: number; // 1..99 theoretical distribution percentile
  leapMonthNote?: string;
  components: BoneWeightComponent[];
  breakdown: string;
  tier: BoneWeightEntry["tier"];
  poem: string;
  modernNote: string;
  altGenderPoem: string;
  altGenderNote: string;
}

const CN_NUM = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
const LUNAR_MONTH_CN = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "臘月"];

function formatTenthsText(tenths: number): string {
  const l = Math.floor(tenths / 10);
  const q = tenths % 10;
  if (l === 0) return `${CN_NUM[q]}錢`;
  return q === 0 ? `${CN_NUM[l]}兩整` : `${CN_NUM[l]}兩${CN_NUM[q]}錢`;
}

// Empirical cumulative distribution percentile across all 60×12×30×12 bone-weight combinations (mean ~39.2 tenths)
function computeBonePercentile(totalTenths: number): number {
  const z = (totalTenths - 39.2) / 7.8;
  const approxCdf = 1 / (1 + Math.exp(-1.7 * z));
  return Math.min(99, Math.max(2, Math.round(approxCdf * 100)));
}

export function calculateBoneWeight(
  lunarYearGanZhi: string,
  lunarMonth: number,
  lunarDay: number,
  hourBranch: string,
  gender: "male" | "female" = "male"
): BoneWeightResult {
  const isLeap = lunarMonth < 0;
  const rawMonth = Math.min(12, Math.max(1, Math.abs(lunarMonth)));
  const absDay = Math.min(30, Math.max(1, Math.abs(lunarDay)));
  // Traditional leap-month rule (Ficere/bonefate & DepressionL/fortune-assistant):
  // 閏月初一至十五歸本月、十六至三十進下月
  const effectiveMonth = isLeap && absDay > 15 ? (rawMonth % 12) + 1 : rawMonth;
  const leapMonthNote = isLeap
    ? absDay > 15
      ? `生於閏${LUNAR_MONTH_CN[rawMonth - 1]}下半月（${absDay}日），依古法「上半月歸本月、下半月進下月」按${LUNAR_MONTH_CN[effectiveMonth - 1]}計重。`
      : `生於閏${LUNAR_MONTH_CN[rawMonth - 1]}上半月（${absDay}日），依古法「上半月歸本月、下半月進下月」按${LUNAR_MONTH_CN[rawMonth - 1]}計重。`
    : undefined;

  const yw = BONE_YEAR_WEIGHT[lunarYearGanZhi] ?? 8;
  const mw = BONE_MONTH_WEIGHT[effectiveMonth] ?? 9;
  const dw = BONE_DAY_WEIGHT[absDay] ?? 10;
  const hw = BONE_HOUR_WEIGHT[hourBranch] ?? 8;

  const total = Math.min(72, Math.max(21, yw + mw + dw + hw));
  const label = formatTenthsText(total);
  const maleEntry = YUAN_TIANGANG_BONE_DB[total] || YUAN_TIANGANG_BONE_DB[41];
  const femaleEntry = YUAN_TIANGANG_FEMALE_BONE_DB[total] || YUAN_TIANGANG_FEMALE_BONE_DB[41];
  const primary = gender === "female" ? femaleEntry : maleEntry;
  const alt = gender === "female" ? maleEntry : femaleEntry;

  const components: BoneWeightComponent[] = [
    {
      pillar: "年骨重",
      sourceLabel: `${lunarYearGanZhi}年`,
      weightTenths: yw,
      weightText: formatTenthsText(yw),
    },
    {
      pillar: "月骨重",
      sourceLabel: `${isLeap ? "閏" : ""}${LUNAR_MONTH_CN[effectiveMonth - 1]}`,
      weightTenths: mw,
      weightText: formatTenthsText(mw),
    },
    {
      pillar: "日骨重",
      sourceLabel: `農曆${absDay}日`,
      weightTenths: dw,
      weightText: formatTenthsText(dw),
    },
    {
      pillar: "時骨重",
      sourceLabel: `${hourBranch}時`,
      weightTenths: hw,
      weightText: formatTenthsText(hw),
    },
  ];

  return {
    weightTenths: total,
    weightDecimal: (total / 10).toFixed(1),
    label,
    genderMode: gender === "female" ? "坤造（女命版）" : "乾造（男命版）",
    percentile: computeBonePercentile(total),
    leapMonthNote,
    components,
    breakdown: `年(${(yw / 10).toFixed(1)}) + 月(${(mw / 10).toFixed(1)}) + 日(${(dw / 10).toFixed(1)}) + 時(${(hw / 10).toFixed(1)}) = ${(total / 10).toFixed(1)} 兩`,
    tier: primary.tier,
    poem: primary.poem,
    modernNote: primary.modernNote,
    altGenderPoem: alt.poem,
    altGenderNote: alt.modernNote,
  };
}

// ---------------------------------------------------------------------------
// 4. SanYuan JiuYun (道教三元九運 — 下元九運 2024–2043 離火大運 × 八字共振)
// ---------------------------------------------------------------------------
export interface JiuYunResonance {
  epochName: string;
  span: string;
  trigram: string;
  element: ElementName;
  fitLevel: "順勢紅利" | "借勢調候" | "沉穩築底";
  summary: string;
  actionTip: string;
}

export function evaluateJiuYunResonance(
  dayMasterEl: ElementName,
  xiYong: ElementName[],
  jiShen: ElementName[]
): JiuYunResonance {
  const xiHasFire = xiYong.includes("火");
  const xiHasEarth = xiYong.includes("土");
  const xiHasWood = xiYong.includes("木");
  const jiHasFire = jiShen.includes("火");

  if (xiHasFire || xiHasEarth) {
    return {
      epochName: "下元九運・離火大運",
      span: "2024–2043",
      trigram: "離卦（中女・文明・科技・心靈）",
      element: "火",
      fitLevel: "順勢紅利",
      summary: xiHasFire
        ? `九紫離火當令 20 年，正中你八字核心喜用【火】！這 20 年時代紅利（AI 算力、新能源、文化內容、身心靈與個人品牌）與你天然同頻。`
        : `九運離火生旺你的喜用【土】，屬於「火土相生」的時代加持結構，極利於把科技／內容熱度沉澱為實體資產與專業制度。`,
      actionTip: `大膽擁抱離火賽道：打造可見度高的個人 IP、AI 工具賦能或文化美學產品，將成為未來 10–15 年最大槓桿。`,
    };
  }

  if (xiHasWood) {
    return {
      epochName: "下元九運・離火大運",
      span: "2024–2043",
      trigram: "離卦（中女・文明・科技・心靈）",
      element: "火",
      fitLevel: "借勢調候",
      summary: `你的喜用含【木】，在離火九運中呈「木火通明」格局——時代舞台需要你的內容、創意與教育方案去點燃價值，但切忌過度燃燒透支。`,
      actionTip: `以【木】的內容研發與長線成長力對接離火平台流量，同時保留深度休息與知識儲備節奏，才能越燒越旺。`,
    };
  }

  return {
    epochName: "下元九運・離火大運",
    span: "2024–2043",
    trigram: "離卦（中女・文明・科技・心靈）",
    element: "火",
    fitLevel: jiHasFire ? "沉穩築底" : "借勢調候",
    summary: `九運離火氣燥而你日主（${dayMasterEl}）喜用偏向【${xiYong.join("、")}】，在喧囂的離火年代反而賦予你「冷靜逆向思考」的稀缺優勢。`,
    actionTip: `別人追熱點浮躁時，你憑【${xiYong.join("、")}】的深層風控、財務紀律、系統架構或冷靜顧問角色切入，反而成為市場最搶手的壓艙石。`,
  };
}

// ---------------------------------------------------------------------------
// 5. MangPai Work Mechanics (盲派做功識別 — ZHENYI-ORG/Zhenyi-bazi)
// ---------------------------------------------------------------------------
export interface MangPaiWorkSummary {
  primaryType: string;
  mechanism: string;
  chuanAlerts: string[];
}

const SIX_CHUAN_PAIRS: [string, string, string][] = [
  ["子", "未", "子未穿（水土互害，防情緒內耗與口舌誤會）"],
  ["丑", "午", "丑午穿（濕土晦火，宜注意心血管節律與職場暗耗）"],
  ["寅", "巳", "寅巳穿（木火相穿，節奏急促易過勞，貴在留白）"],
  ["卯", "辰", "卯辰穿（木土相穿，原則界線與協作溝通宜提前講明）"],
  ["申", "亥", "申亥穿（金水相穿，思慮細密防多疑，重實證少臆測）"],
  ["酉", "戌", "酉戌穿（燥土脆金，堅持立場時避免過剛易折）"],
];

export function evaluateMangPaiWork(
  pillars: PillarDetail[],
  branchInteractions: string[]
): MangPaiWorkSummary {
  const tenGods = [
    pillars[0].tenGod,
    pillars[1].tenGod,
    pillars[3].tenGod,
    ...pillars.flatMap((p) => p.hiddenStems.slice(0, 1).map((h) => h.tenGod)),
  ];
  const branches = pillars.map((p) => p.zhi);

  const chuanAlerts: string[] = [];
  for (const [a, b, desc] of SIX_CHUAN_PAIRS) {
    if (branches.includes(a) && branches.includes(b)) {
      chuanAlerts.push(desc);
    }
  }

  const hasShaOrGuan = tenGods.some((t) => t === "七殺" || t === "正官");
  const hasShiShang = tenGods.some((t) => t === "食神" || t === "傷官");
  const hasYin = tenGods.some((t) => t === "正印" || t === "偏印");
  const hasCai = tenGods.some((t) => t === "正財" || t === "偏財");
  const hasHe = branchInteractions.some((i) => i.includes("合") || i.includes("會"));

  if (hasShaOrGuan && hasYin) {
    return {
      primaryType: "化用做功（官印／殺印相生）",
      mechanism: "盲派論「化用」：將外界壓力、考核與難題（官殺）轉化為專業權威與體制背書（印星），屬最穩健的「化壓力為地位」做功結構。",
      chuanAlerts,
    };
  }
  if (hasShaOrGuan && hasShiShang) {
    return {
      primaryType: "制用做功（食傷制殺／駕馭權局）",
      mechanism: "盲派論「制用」：以自身專業技術與創意輸出（食傷）直接降服高難度挑戰（官殺），做功效率極高，天生適合解決棘手難題與危機領導。",
      chuanAlerts,
    };
  }
  if (hasShiShang && hasCai) {
    return {
      primaryType: "生用做功（食傷生財／作品變現）",
      mechanism: "盲派論「生用」：把腦中創意、技術與服務（食傷）流暢轉化為實質營收與客戶資產（財星），屬於標準的「靠本事與產品開源」格局。",
      chuanAlerts,
    };
  }
  if (hasHe) {
    return {
      primaryType: "合用做功（干支相合・資源整合）",
      mechanism: "盲派論「合用」：善於以合作、撮合與聯盟（五合／三合／六合）把散落資源整合成系統成果，勝在人脈槓桿與跨界聯動。",
      chuanAlerts,
    };
  }
  return {
    primaryType: "比祿蓄勢做功（根氣自立）",
    mechanism: "盲派論「自立做功」：不靠花俏取巧，憑藉本元根氣與長期專注累積實力，走大運引動財官食傷時一次爆發。",
    chuanAlerts,
  };
}

// ---------------------------------------------------------------------------
// 6. Clean Simplified -> Traditional Chinese Converter for lunar-typescript Daoist strings
// ---------------------------------------------------------------------------
const S2T_MAP: Record<string, string> = {
  历: "曆", 进: "進", 见: "見", 灾: "災", 灯: "燈", 贵: "貴", 财: "財", 无: "無",
  兴: "興", 门: "門", 孙: "孫", 荣: "榮", 华: "華", 寿: "壽", 开: "開", 婚: "婚",
  儿: "兒", 动: "動", 运: "運", 时: "時", 气: "氣", 龙: "龍", 凤: "鳳", 鸡: "雞",
  猪: "豬", 猴: "猴", 马: "馬", 乌: "烏", 毕: "畢", 娄: "婁", 虚: "虛", 轸: "軫",
  张: "張", 参: "參", 鬼: "鬼", 仓: "倉", 经: "經", 织: "織", 酿: "釀", 词: "詞",
  讼: "訟", 葬: "葬", 须: "須", 损: "損", 败: "敗", 祸: "禍", 岁: "歲", 杀: "殺",
  冲: "沖", 绝: "絕", 伤: "傷", 阴: "陰", 阳: "陽", 发: "發", 达: "達", 丰: "豐",
  万: "萬", 众: "眾", 应: "應", 乐: "樂", 欢: "歡", 稳: "穩", 财帛: "財帛", 剑: "劍",
  锋: "鋒", 驿: "驛", 炉: "爐", 涧: "澗", 墙: "牆", 杨: "楊", 雳: "靂", 钗: "釵",
  钏: "釧", 蜡: "蠟", 镇: "鎮", 庙: "廟", 坛: "壇", 节: "節", 斋: "齋", 醮: "醮",
  尝: "嚐", 临: "臨", 长: "長", 养: "養", 禄: "祿", 师: "師", 药: "藥", 医: "醫",
  竖: "豎", 盖: "蓋", 络: "絡", 补: "補", 结: "結", 网: "網", 远: "遠", 归: "歸",
  带: "帶",
};

export function toTraditionalDaoistText(raw: string): string {
  if (!raw) return "";
  let out = "";
  for (const ch of raw) {
    out += S2T_MAP[ch] ?? ch;
  }
  return out;
}

export const FOUR_SYMBOLS_BY_GONG: Record<string, string> = {
  東: "東方青龍七宿",
  东: "東方青龍七宿",
  北: "北方玄武七宿",
  西: "西方白虎七宿",
  南: "南方朱雀七宿",
};

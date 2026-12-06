import { HD_GATES_DB } from "../data/astroAndHumanDesignDB";
import type {
  BirthInput,
  HDActivation,
  HDCenterKey,
  HDChannelInfo,
  HumanDesignResult,
} from "../types";
import { birthInputToUtcDate, getGeocentricLongitude, normalizeDeg } from "./natalChartEngine";

// Exact official 64-Gate Rave I-Ching Mandala order (Jovian Archive / Ra Uru Hu)
// Gate 41 Line 1 begins at EXACTLY 302° 15' 00" (2°15'00" Aquarius = 302.25° tropical longitude)
// Each gate spans 5.625° (360 / 64), each line 1..6 spans 0.9375° (56'15")
const RAVE_WHEEL_GATES: number[] = [
  41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3,
  27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56,
  31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50,
  28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60,
];

const RAVE_START_DEG = 302.25; // Official 2°15'00" Aquarius (corrected from 302.0°)

// Authentic 64 I-Ching Hexagram Names (King Wen Sequence 1..64)
const GATE_ICHING_NAME: Record<number, string> = {
  1: "乾為天・創意", 2: "坤為地・方向", 3: "水雷屯・秩序", 4: "山水蒙・公式",
  5: "水天需・韻律", 6: "天水訟・摩擦", 7: "地水師・角色", 8: "水地比・貢獻",
  9: "風天小畜・專注", 10: "天澤履・行為", 11: "地天泰・點子", 12: "天地否・謹慎",
  13: "天火同人・傾聽", 14: "火天大有・豐盛", 15: "地山謙・極端", 16: "雷地豫・技能",
  17: "澤雷隨・意見", 18: "山風蠱・修正", 19: "地澤臨・需求", 20: "風地觀・當下",
  21: "火雷噬嗑・掌控", 22: "山火賁・優雅", 23: "山地剝・同化", 24: "地雷復・回歸",
  25: "天雷無妄・天真", 26: "山天大畜・說服", 27: "山雷頤・滋養", 28: "澤風大過・玩家",
  29: "坎為水・承諾", 30: "離為火・感受", 31: "澤山咸・引領", 32: "雷風恆・延續",
  33: "天山遁・隱退", 34: "雷天大壯・力量", 35: "火地晉・進展", 36: "地火明夷・危機",
  37: "風火家人・友誼", 38: "火澤睽・戰士", 39: "水山蹇・挑釁", 40: "雷水解・孤獨",
  41: "山澤損・收縮", 42: "風雷益・增長", 43: "澤天夬・洞見", 44: "天風姤・警覺",
  45: "澤地萃・聚集", 46: "地風升・決心", 47: "澤水困・領悟", 48: "水風井・深度",
  49: "澤火革・原則", 50: "火風鼎・價值", 51: "震為雷・震驚", 52: "艮為山・靜止",
  53: "風山漸・開端", 54: "雷澤歸妹・野心", 55: "雷火豐・豐盈", 56: "火山旅・刺激",
  57: "巽為風・直覺", 58: "兌為澤・活力", 59: "風水渙・親密", 60: "水澤節・接受",
  61: "風澤中孚・神秘", 62: "雷山小過・細節", 63: "水火既濟・懷疑", 64: "火水未濟・困惑",
};

export function longitudeToGateLine(lon: number): { gate: number; line: number } {
  const offset = normalizeDeg(lon - RAVE_START_DEG);
  const gateIdx = Math.floor(offset / 5.625) % 64;
  const withinGate = offset - gateIdx * 5.625;
  const line = Math.min(6, Math.max(1, Math.floor(withinGate / 0.9375) + 1));
  return { gate: RAVE_WHEEL_GATES[gateIdx], line };
}

/**
 * Finds exact UTC timestamp when the Sun was 88.0000° of solar arc earlier than birth (Design / Red side).
 * Uses iterative Newton-secant refinement on Astronomy.SunPosition to < 0.00005° (~4 second precision).
 */
function findDesignDate(birthUtc: Date): Date {
  const birthSunLon = getGeocentricLongitude("Sun", birthUtc);
  const targetLon = normalizeDeg(birthSunLon - 88.0);
  let guessMs = birthUtc.getTime() - 88.5 * 86400 * 1000;
  for (let i = 0; i < 8; i++) {
    const curLon = getGeocentricLongitude("Sun", new Date(guessMs));
    let diff = targetLon - curLon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    if (Math.abs(diff) < 0.00005) break;
    // Instantaneous solar angular velocity (~0.95° to 1.02°/day)
    const lonPlus = getGeocentricLongitude("Sun", new Date(guessMs + 3600 * 1000));
    let dLonPerHr = lonPlus - curLon;
    if (dLonPerHr > 180) dLonPerHr -= 360;
    if (dLonPerHr < -180) dLonPerHr += 360;
    const ratePerDay = Math.max(0.92, Math.min(1.05, dLonPerHr * 24));
    guessMs += (diff / ratePerDay) * 86400 * 1000;
  }
  return new Date(guessMs);
}

// All 36 authentic Human Design Channels & connected Centers
export const ALL_CHANNELS: HDChannelInfo[] = [
  { id: "64-47", gates: [64, 47], centers: ["head", "ajna"], name: "抽象通道", theme: "從混亂靈感中提煉洞見與故事" },
  { id: "61-24", gates: [61, 24], centers: ["head", "ajna"], name: "察覺通道", theme: "獨立思考、反覆推敲深層真相" },
  { id: "63-4", gates: [63, 4], centers: ["head", "ajna"], name: "邏輯通道", theme: "質疑驗證、以系統公式找答案" },
  { id: "17-62", gates: [17, 62], centers: ["ajna", "throat"], name: "組織通道", theme: "把抽象架構轉化為精準細節與條理" },
  { id: "43-23", gates: [43, 23], centers: ["ajna", "throat"], name: "架構通道", theme: "獨特反共識洞見，一針見血的天才視角" },
  { id: "11-56", gates: [11, 56], centers: ["ajna", "throat"], name: "好奇通道", theme: "說故事高手、點子豐沛具啟發力" },
  { id: "16-48", gates: [16, 48], centers: ["throat", "spleen"], name: "波長通道", theme: "透過深度練習累積硬核專業才華" },
  { id: "20-57", gates: [20, 57], centers: ["throat", "spleen"], name: "腦波通道", theme: "當下直覺極快，憑本能趨吉避凶" },
  { id: "20-10", gates: [20, 10], centers: ["throat", "g"], name: "覺醒通道", theme: "活出真實自我、帶動周遭覺察" },
  { id: "20-34", gates: [20, 34], centers: ["throat", "sacral"], name: "魅力通道", theme: "超強行動力與磁場，邊做邊閃耀" },
  { id: "31-7", gates: [31, 7], centers: ["throat", "g"], name: "領袖通道", theme: "順應趨勢與民意引導方向的民主領袖" },
  { id: "8-1", gates: [8, 1], centers: ["throat", "g"], name: "靈感通道", theme: "原創個人風格、用創意引領潮流" },
  { id: "33-13", gates: [33, 13], centers: ["throat", "g"], name: "浪子通道", theme: "善於覆盤歷史經驗、提煉智慧傳承" },
  { id: "45-21", gates: [45, 21], centers: ["throat", "heart"], name: "金錢通道", theme: "天生掌控資源與商業主導權的財富線" },
  { id: "12-22", gates: [12, 22], centers: ["throat", "solarPlexus"], name: "開放通道", theme: "極具情緒感染力的表達與藝術魅力" },
  { id: "35-36", gates: [35, 36], centers: ["throat", "solarPlexus"], name: "無常通道", theme: "熱愛多元體驗、在變化中快速成長" },
  { id: "10-57", gates: [10, 57], centers: ["g", "spleen"], name: "完美形式通道", theme: "直覺導航生存與美感的高敏銳度" },
  { id: "10-34", gates: [10, 34], centers: ["g", "sacral"], name: "探索通道", theme: "堅定走自己的路、不受外界動搖" },
  { id: "25-51", gates: [25, 51], centers: ["g", "heart"], name: "發起通道", theme: "勇於躍入未知、激發自我與他人突破" },
  { id: "15-5", gates: [15, 5], centers: ["g", "sacral"], name: "韻律通道", theme: "順應自然週期與節奏的強大磁場" },
  { id: "2-14", gates: [2, 14], centers: ["g", "sacral"], name: "脈動通道", theme: "自帶資源與方向鑰匙的豐盛引擎" },
  { id: "46-29", gates: [46, 29], centers: ["g", "sacral"], name: "發現通道", theme: "全心投入所愛事務，在過程中遇見好運" },
  { id: "26-44", gates: [26, 44], centers: ["heart", "spleen"], name: "投降/傳遞通道", theme: "頂級商業談判、行銷說服與識人天賦" },
  { id: "40-37", gates: [40, 37], centers: ["heart", "solarPlexus"], name: "社群通道", theme: "重承諾與團隊歸屬感，建立忠誠圈層" },
  { id: "34-57", gates: [34, 57], centers: ["sacral", "spleen"], name: "力量通道", theme: "直覺與爆發力結合，關鍵時刻反應神速" },
  { id: "27-50", gates: [27, 50], centers: ["sacral", "spleen"], name: "保存通道", theme: "守護核心價值、照顧團隊與長期穩健" },
  { id: "59-6", gates: [59, 6], centers: ["sacral", "solarPlexus"], name: "親密通道", theme: "快速打破人際隔閡、創造深度合作與產出" },
  { id: "32-54", gates: [32, 54], centers: ["spleen", "root"], name: "蛻變通道", theme: "極具野心與敏銳商業嗅覺的攀升引擎" },
  { id: "28-38", gates: [28, 38], centers: ["spleen", "root"], name: "掙扎通道", theme: "為有意義的目標迎難而上、極具韌性" },
  { id: "18-58", gates: [18, 58], centers: ["spleen", "root"], name: "批判修正通道", theme: "一眼揪出系統漏洞並持續優化到極致" },
  { id: "42-53", gates: [42, 53], centers: ["sacral", "root"], name: "成熟通道", theme: "完整走完一個又一個階段週期累積大成" },
  { id: "3-60", gates: [3, 60], centers: ["sacral", "root"], name: "突變通道", theme: "在限制中醞釀跳躍式創新的變革節奏" },
  { id: "9-52", gates: [9, 52], centers: ["sacral", "root"], name: "專注通道", theme: "超強定力與細節專注，適合深度研究" },
  { id: "19-49", gates: [19, 49], centers: ["root", "solarPlexus"], name: "整合通道", theme: "敏銳感知群體需求與原則邊界" },
  { id: "39-55", gates: [39, 55], centers: ["root", "solarPlexus"], name: "情緒通道", theme: "強烈情感張力與創意爆發，在高低潮中產出靈感" },
  { id: "41-30", gates: [41, 30], centers: ["root", "solarPlexus"], name: "夢想通道", theme: "想像力豐富、追尋深刻生命體驗" },
];

const ALL_CENTERS: HDCenterKey[] = [
  "head", "ajna", "throat", "g", "heart", "spleen", "solarPlexus", "sacral", "root",
];

const MOTORS: HDCenterKey[] = ["sacral", "solarPlexus", "heart", "root"];

const PROFILE_DESC: Record<string, { name: string; angle: "右角度交叉" | "並列交叉" | "左角度交叉"; explain: string }> = {
  "1/3": { name: "探究者／烈士", angle: "右角度交叉", explain: "必須把底層原理研究透徹，並透過親自試錯迭代出最扎實的實戰心法。" },
  "1/4": { name: "探究者／機會主義者", angle: "右角度交叉", explain: "靠紮實專業建立安全感，並透過信任人脈圈把影響力與資源放大。" },
  "2/4": { name: "隱士／機會主義者", angle: "右角度交叉", explain: "需要獨處充電的天賦型玩家，好機會多半透過熟人引薦主動找上門。" },
  "2/5": { name: "隱士／異端者", angle: "右角度交叉", explain: "平日低調自成一格，關鍵時刻總被眾人寄予厚望出來解決棘手難題。" },
  "3/5": { name: "烈士／異端者", angle: "右角度交叉", explain: "實戰踩坑王＋解決方案專家！把親身試錯經驗轉化為能拯救眾人的實務方法論。" },
  "3/6": { name: "烈士／人生典範", angle: "右角度交叉", explain: "30 歲前大量實戰碰撞、30–50 歲拉高視角沉澱，50 歲後成為穩健典範。" },
  "4/6": { name: "機會主義者／人生典範", angle: "右角度交叉", explain: "重視核心人脈與長期信譽，隨年齡增長自然散發顧問與典範影響力。" },
  "4/1": { name: "機會主義者／探究者", angle: "並列交叉", explain: "極少見的固定命運軌跡：深耕單一專業底盤，並用穩固人際網路傳遞價值。" },
  "5/1": { name: "異端者／探究者", angle: "左角度交叉", explain: "天生帶解決問題的光環，必須以深厚研究為後盾，才能穩穩承接大眾期待。" },
  "5/2": { name: "異端者／隱士", angle: "左角度交叉", explain: "自帶公眾吸引力，但只該在真正符合自己天賦且準備好時才出面出手。" },
  "6/2": { name: "人生典範／隱士", angle: "左角度交叉", explain: "擁有高維客觀視野與獨特天賦，需要保留獨處空間，讓真正懂你的人召喚你。" },
  "6/3": { name: "人生典範／烈士", angle: "左角度交叉", explain: "一生都在真實世界裡實驗與進化，用最接地氣的真實故事成為別人的燈塔。" },
};

function computeActivations(date: Date): HDActivation[] {
  const sunLon = getGeocentricLongitude("Sun", date);
  const earthLon = normalizeDeg(sunLon + 180);
  const nnLon = getGeocentricLongitude("NorthNode", date);
  const snLon = normalizeDeg(nnLon + 180);

  const list: { planet: string; symbol: string; lon: number }[] = [
    { planet: "太陽", symbol: "☉", lon: sunLon },
    { planet: "地球", symbol: "⊕", lon: earthLon },
    { planet: "北交", symbol: "☊", lon: nnLon },
    { planet: "南交", symbol: "☋", lon: snLon },
    { planet: "月亮", symbol: "☽", lon: getGeocentricLongitude("Moon", date) },
    { planet: "水星", symbol: "☿", lon: getGeocentricLongitude("Mercury", date) },
    { planet: "金星", symbol: "♀︎", lon: getGeocentricLongitude("Venus", date) },
    { planet: "火星", symbol: "♂︎", lon: getGeocentricLongitude("Mars", date) },
    { planet: "木星", symbol: "♃", lon: getGeocentricLongitude("Jupiter", date) },
    { planet: "土星", symbol: "♄", lon: getGeocentricLongitude("Saturn", date) },
    { planet: "天王", symbol: "♅", lon: getGeocentricLongitude("Uranus", date) },
    { planet: "海王", symbol: "♆", lon: getGeocentricLongitude("Neptune", date) },
    { planet: "冥王", symbol: "♇", lon: getGeocentricLongitude("Pluto", date) },
  ];

  return list.map((item) => {
    const { gate, line } = longitudeToGateLine(item.lon);
    return {
      planet: item.planet,
      symbol: item.symbol,
      gate,
      line,
      longitude: Math.round(item.lon * 100) / 100,
    };
  });
}

function buildAdjacency(channels: HDChannelInfo[]): Map<HDCenterKey, Set<HDCenterKey>> {
  const adj = new Map<HDCenterKey, Set<HDCenterKey>>();
  for (const ch of channels) {
    if (!adj.has(ch.centers[0])) adj.set(ch.centers[0], new Set());
    if (!adj.has(ch.centers[1])) adj.set(ch.centers[1], new Set());
    adj.get(ch.centers[0])!.add(ch.centers[1]);
    adj.get(ch.centers[1])!.add(ch.centers[0]);
  }
  return adj;
}

function isConnected(adj: Map<HDCenterKey, Set<HDCenterKey>>, start: HDCenterKey, targets: HDCenterKey[]): boolean {
  if (!adj.has(start)) return false;
  const visited = new Set<HDCenterKey>([start]);
  const queue: HDCenterKey[] = [start];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur !== start && targets.includes(cur)) return true;
    for (const nxt of adj.get(cur) || []) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  return false;
}

function countConnectedComponents(definedCenters: HDCenterKey[], channels: HDChannelInfo[]): number {
  if (definedCenters.length === 0) return 0;
  const adj = new Map<HDCenterKey, Set<HDCenterKey>>();
  for (const c of definedCenters) adj.set(c, new Set());
  for (const ch of channels) {
    adj.get(ch.centers[0])?.add(ch.centers[1]);
    adj.get(ch.centers[1])?.add(ch.centers[0]);
  }
  const visited = new Set<HDCenterKey>();
  let comps = 0;
  for (const c of definedCenters) {
    if (!visited.has(c)) {
      comps += 1;
      const q: HDCenterKey[] = [c];
      visited.add(c);
      while (q.length > 0) {
        const cur = q.shift()!;
        for (const nxt of adj.get(cur) || []) {
          if (!visited.has(nxt)) {
            visited.add(nxt);
            q.push(nxt);
          }
        }
      }
    }
  }
  return comps;
}

export function calculateHumanDesign(input: BirthInput): HumanDesignResult {
  const birthUtc = birthInputToUtcDate(input);
  const designUtc = findDesignDate(birthUtc);

  const personality = computeActivations(birthUtc);
  const design = computeActivations(designUtc);

  const activeGates = new Set<number>([
    ...personality.map((a) => a.gate),
    ...design.map((a) => a.gate),
  ]);

  const channels = ALL_CHANNELS.filter(
    (ch) => activeGates.has(ch.gates[0]) && activeGates.has(ch.gates[1])
  );

  const definedSet = new Set<HDCenterKey>();
  for (const ch of channels) {
    definedSet.add(ch.centers[0]);
    definedSet.add(ch.centers[1]);
  }

  const definedCenters = ALL_CENTERS.filter((c) => definedSet.has(c));
  const undefinedCenters = ALL_CENTERS.filter((c) => !definedSet.has(c));

  const adj = buildAdjacency(channels);
  const hasSacral = definedSet.has("sacral");
  const motorToThroat = isConnected(adj, "throat", MOTORS);

  // Official Human Design Type determination
  let type: HumanDesignResult["type"] = "投射者";
  let typeEn = "Projector";
  let strategy = "等待被邀請";
  let signature = "成功感";
  let notSelf = "苦澀感";
  let typePlainGuide =
    "你是天生的策略導師與系統優化者，重點不是盲目拼工時，而是把洞察磨到極致，等真正欣賞你的人主動邀請你出手。";

  if (definedCenters.length === 0) {
    type = "反映者";
    typeEn = "Reflector";
    strategy = "等待完整月亮週期（28天）";
    signature = "驚喜感";
    notSelf = "失望感";
    typePlainGuide = "極稀有的環境晴雨表（約佔人口 1%），你對環境與團隊氣場極度敏銳，重大決定拉長觀察週期最穩。";
  } else if (hasSacral && motorToThroat) {
    type = "顯示生產者";
    typeEn = "Manifesting Generator";
    strategy = "等待回應後告知再高速行動";
    signature = "滿足感與平和";
    notSelf = "挫敗感與憤怒";
    typePlainGuide =
      "多線程高速執行者！你有充沛的薦骨動能又直通喉嚨表達，適合跨界斜槓、快速試錯與跳躍式推進，遇到讓身體有興奮回應的事就果斷上。";
  } else if (hasSacral) {
    type = "生產者";
    typeEn = "Generator";
    strategy = "等待外部訊號出現再傾聽內在回應";
    signature = "滿足感";
    notSelf = "挫敗感";
    typePlainGuide =
      "擁有最持久穩定的生命續航力，適合深耕真正讓你投入忘我的領域；忌硬逼自己做討厭的事，一感到長期挫敗就是該換方向的訊號。";
  } else if (motorToThroat) {
    type = "顯示者";
    typeEn = "Manifestor";
    strategy = "主動發起前先告知相關的人";
    signature = "平和感";
    notSelf = "憤怒感";
    typePlainGuide =
      "天生的破局發起者與開創者！你不需要等別人批准就能啟動新局，但行動前先「告知」關鍵夥伴能大幅減少阻力與誤解。";
  }

  // Official Inner Authority hierarchy (with exact Center-to-Throat / G connection verification!)
  const heartToThroat = isConnected(adj, "heart", ["throat"]);
  const gToThroat = isConnected(adj, "g", ["throat"]);

  let authority = "環境／無內在權威（Mental Projector）";
  let authorityExplain = "你的決定不宜靠頭腦獨自硬想，最適合在舒服的環境裡，找信任的對象把想法說出口聽聽自己的共鳴。";

  if (definedCenters.length === 0) {
    authority = "月亮週期權威（Lunar）";
    authorityExplain = "重大決定給自己一個完整 28 天月亮週期觀察不同情緒與環境面向，切忌當下倉促拍板。";
  } else if (definedSet.has("solarPlexus")) {
    authority = "情緒權威（Emotional）";
    authorityExplain = "切忌在情緒最興奮或最低落當下做決定！睡一覺、等情緒波浪走完呈現清明感再答覆，命中率最高。";
  } else if (definedSet.has("sacral")) {
    authority = "薦骨權威（Sacral）";
    authorityExplain = "聽從身體第一秒的直覺「嗯哼（想做）」或「嗯嗯（抗拒）」，身體薦骨反應比頭腦利弊分析更誠實。";
  } else if (definedSet.has("spleen")) {
    authority = "直覺權威（Splenic）";
    authorityExplain = "你的生存直覺只在當下低語一次，閃過「這裡怪怪的」或「就是現在」時務必立刻信任。";
  } else if (definedSet.has("heart") && heartToThroat) {
    authority = "意志力顯示權威（Ego Manifested）";
    authorityExplain = "誠實傾聽脫口而出的真實渴望，只承諾自己打從心底想完成且值得投入的事。";
  } else if (definedSet.has("heart") && definedSet.has("g")) {
    authority = "意志力投射權威（Ego Projected）";
    authorityExplain = "重大邀約只問自己「這件事能讓我真心想投入並獲得認可嗎？」，絕不為了迎合他人勉強答應。";
  } else if (definedSet.has("g") && gToThroat) {
    authority = "自我投射權威（Self-Projected）";
    authorityExplain = "把想法對信任的對象說出口，傾聽喉嚨說出的語氣是否讓你覺得「這就是我要去的方向」。";
  }

  // Profile (Personality Sun Line / Design Sun Line)
  const pSun = personality[0];
  const dSun = design[0];
  const profile = `${pSun.line}/${dSun.line}`;
  const profMeta = PROFILE_DESC[profile] || {
    name: `${pSun.line}爻／${dSun.line}爻`,
    angle: "右角度交叉" as const,
    explain: "結合意識面的外顯行為與潛意識面的天賦特質，形成獨特人生角色。",
  };

  // Definition (connected components)
  const comps = countConnectedComponents(definedCenters, channels);
  const definition: HumanDesignResult["definition"] =
    comps === 0 ? "無定義" : comps === 1 ? "單一定義" : comps === 2 ? "二分人" : comps === 3 ? "三分人" : "四分人";

  const pSunGateInfo = HD_GATES_DB[pSun.gate];
  const sunGateLabel = pSunGateInfo
    ? `${pSunGateInfo.iching}・${pSunGateInfo.theme}`
    : GATE_ICHING_NAME[pSun.gate] || `第${pSun.gate}閘門`;
  const incarnationCross = `${profMeta.angle}之【${pSun.gate}號・${sunGateLabel}】（${pSun.gate}/${personality[1].gate} ｜ ${dSun.gate}/${design[1].gate}）`;
  const enrichedTypeGuide = pSunGateInfo
    ? `${typePlainGuide} 本命個性太陽落第 ${pSun.gate} 閘門（${pSunGateInfo.iching}）：高頻天賦為「${pSunGateInfo.gift}」，低頻須防「${pSunGateInfo.shadow}」。`
    : typePlainGuide;

  return {
    type,
    typeEn,
    strategy,
    signature,
    notSelf,
    authority,
    authorityExplain,
    profile,
    profileName: profMeta.name,
    profileExplain: profMeta.explain,
    definition,
    incarnationCross,
    designDateUtc: designUtc.toISOString().slice(0, 16).replace("T", " ") + " UTC",
    definedCenters,
    undefinedCenters,
    channels,
    personality,
    design,
    typePlainGuide: enrichedTypeGuide,
  };
}

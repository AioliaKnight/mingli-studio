/**
 * MingLi Studio Classical & Modern Synthesis DB — 人類圖 × 基因天命（Gene Keys）全 64 閘門三階頻率光譜
 * Bridges 《周易》64 卦 × Ra Uru Hu《Rave I'Ching》64 Gates × Richard Rudd《Gene Keys》(Shadow → Gift → Siddhi).
 * Cross-referenced with verified live GitHub repository `schokee/Astrolo` (★16).
 */

export interface GeneKey64Entry {
  gate: number; // 1..64
  hexagramZh: string;
  shadowZh: string; // 低頻陰影
  giftZh: string; // 轉化天賦
  siddhiZh: string; // 最高悉地
  upgradePractice: string; // 實戰覺察升級法
}

type CompactGKRow = [number, string, string, string, string];

const RAW_GENE_KEYS_64: CompactGKRow[] = [
  [1, "乾", "熵減倦怠（Entropy）", "新鮮原創（Freshness）", "純粹之美（Beauty）"],
  [2, "坤", "迷失方向（Dislocation）", "順流定航（Orientation）", "萬物合一（Unity）"],
  [3, "屯", "混沌焦慮（Chaos）", "破格創新（Innovation）", "赤子純真（Innocence）"],
  [4, "蒙", "偏執苛求（Intolerance）", "系統理解（Understanding）", "寬恕釋懷（Forgiveness）"],
  [5, "需", "急躁失序（Impatience）", "耐心韻律（Patience）", "超越時間（Timelessness）"],
  [6, "訟", "衝突防禦（Conflict）", "優雅外交（Diplomacy）", "深層和平（Peace）"],
  [7, "師", "分裂控制（Division）", "公允引導（Guidance）", "德性典範（Virtue）"],
  [8, "比", "平庸從眾（Mediocrity）", "獨特風格（Style）", "非凡光華（Exquisiteness）"],
  [9, "小畜", "慣性停滯（Inertia）", "專注決心（Determination）", "無畏定力（Invincibility）"],
  [10, "履", "自我執著（Self-Obsession）", "自然本真（Naturalness）", "圓滿存在（Being）"],
  [11, "泰", "晦暗空想（Obscurity）", "遠大理想（Idealism）", "光明洞見（Light）"],
  [12, "否", "虛榮疏離（Vanity）", "敏銳辨識（Discrimination）", "純淨表達（Purity）"],
  [13, "同人", "隔閡不和（Discord）", "深度洞察（Discernment）", "萬物同理（Empathy）"],
  [14, "大有", "妥協將就（Compromise）", "核心勝任（Competence）", "豐盛恩賜（Bounteousness）"],
  [15, "謙", "沉悶單調（Dullness）", "磁場引力（Magnetism）", "繁花盛綻（Florescence）"],
  [16, "豫", "冷漠敷衍（Indifference）", "跨界多能（Versatility）", "大師精熟（Mastery）"],
  [17, "隨", "主觀執見（Opinion）", "遠見全局（Far-Sightedness）", "全知清明（Omniscience）"],
  [18, "蠱", "批判挑剔（Judgment）", "誠信修正（Integrity）", "臻於完美（Perfection）"],
  [19, "臨", "過度依附（Co-Dependence）", "細膩敏感（Sensitivity）", "無私奉獻（Sacrifice）"],
  [20, "觀", "膚淺分心（Superficiality）", "當下篤定（Self-Assurance）", "純粹臨在（Presence）"],
  [21, "噬嗑", "控制緊繃（Control）", "正當權威（Authority）", "無畏勇氣（Valour）"],
  [22, "賁", "失格情緒（Dishonour）", "溫潤優雅（Graciousness）", "天恩祝福（Grace）"],
  [23, "剝", "繁雜失焦（Complexity）", "化繁為簡（Simplicity）", "精純本質（Quintessence）"],
  [24, "復", "反覆成癮（Addiction）", "靈光發明（Invention）", "靜默悟道（Silence）"],
  [25, "無妄", "緊縮設限（Constriction）", "敞開接納（Acceptance）", "無條件大愛（Universal Love）"],
  [26, "大畜", "自大誇飾（Pride）", "巧妙說服（Artfulness）", "隱形大德（Invisibility）"],
  [27, "頤", "自私匱乏（Selfishness）", "利他滋養（Altruism）", "無我奉獻（Selflessness）"],
  [28, "大過", "無目標感（Purposelessness）", "全域視野（Totality）", "不朽精神（Immortality）"],
  [29, "坎", "半途而廢（Half-Heartedness）", "全心承諾（Commitment）", "虔誠奉行（Devotion）"],
  [30, "離", "渴望焦躁（Desire）", "輕盈熱情（Lightness）", "狂喜極樂（Rapture）"],
  [31, "咸", "傲慢發號（Arrogance）", "民主領袖（Leadership）", "謙卑引領（Humility）"],
  [32, "恆", "恐懼失敗（Failure）", "長線保存（Preservation）", "崇敬傳承（Veneration）"],
  [33, "遯", "遺忘逃避（Forgetting）", "正念沉澱（Mindfulness）", "智慧啟示（Revelation）"],
  [34, "大壯", "蠻力消耗（Force）", "沉穩實力（Strength）", "王者莊嚴（Majesty）"],
  [35, "晉", "饑渴求鮮（Hunger）", "冒險開拓（Adventure）", "無限可能（Boundlessness）"],
  [36, "明夷", "情緒風暴（Turbulence）", "人道同理（Humanity）", "慈悲昇華（Compassion）"],
  [37, "家人", "軟弱討好（Weakness）", "平等互信（Equality）", "溫柔力量（Tenderness）"],
  [38, "睽", "無謂掙扎（Struggle）", "堅毅貫徹（Perseverance）", "榮耀使命（Honour）"],
  [39, "蹇", "刻意挑釁（Provocation）", "動能激發（Dynamism）", "徹底解脫（Liberation）"],
  [40, "解", "過度透支（Exhaustion）", "堅定界線（Resolve）", "神聖意志（Divine Will）"],
  [41, "損", "沉溺幻想（Fantasy）", "精準預見（Anticipation）", "源頭流溢（Emanation）"],
  [42, "益", "執著期待（Expectation）", "從容抽離（Detachment）", "圓滿慶典（Celebration）"],
  [43, "夬", "固步不聽（Deafness）", "破框洞見（Insight）", "頓悟顯現（Epiphany）"],
  [44, "姤", "干預多疑（Interference）", "高效團隊（Teamwork）", "天作共鳴（Synarchy）"],
  [45, "萃", "霸道主導（Dominance）", "資源綜效（Synergy）", "眾生共融（Communion）"],
  [46, "升", "過度嚴肅（Seriousness）", "身心喜悅（Delight）", "極致綻放（Ecstasy）"],
  [47, "困", "思緒壓迫（Oppression）", "思維煉金（Transmutation）", "脫胎換骨（Transfiguration）"],
  [48, "井", "自覺不足（Inadequacy）", "足智多謀（Resourcefulness）", "深淵智慧（Wisdom）"],
  [49, "革", "衝動反叛（Reaction）", "結構革新（Revolution）", "浴火重生（Rebirth）"],
  [50, "鼎", "價值失衡（Corruption）", "和諧均衡（Equilibrium）", "宇宙秩序（Harmony）"],
  [51, "震", "躁動驚擾（Agitation）", "破冰啟動（Initiative）", "雷霆覺醒（Awakening）"],
  [52, "艮", "壓力緊繃（Stress）", "克制沉穩（Restraint）", "如山靜止（Stillness）"],
  [53, "漸", "青澀躁進（Immaturity）", "穩健擴張（Expansion）", "圓滿豐盈（Superabundance）"],
  [54, "歸妹", "貪婪攀爬（Greed）", "高遠志向（Aspiration）", "超越飛升（Ascension）"],
  [55, "豐", "受害心態（Victimisation）", "心靈自由（Freedom）", "無礙自在（Freedom/Awakening）"],
  [56, "旅", "分心漫遊（Distraction）", "豐厚滋養（Enrichment）", "神醉靈感（Intoxication）"],
  [57, "巽", "焦慮不安（Unease）", "直覺清明（Intuition）", "透徹明晰（Clarity）"],
  [58, "兌", "不滿抱怨（Dissatisfaction）", "生機活力（Vitality）", "法喜無憂（Bliss）"],
  [59, "渙", "虛偽偽裝（Dishonesty）", "真誠親密（Intimacy）", "清澈透明（Transparency）"],
  [60, "節", "受限僵化（Limitation）", "務實革新（Realism）", "公義法則（Justice）"],
  [61, "中孚", "鑽牛角尖（Psychosis）", "高維靈感（Inspiration）", "神聖真理（Sanctity）"],
  [62, "小過", "執著細節（Intellect）", "精準表述（Precision）", "無瑕精微（Impeccability）"],
  [63, "既濟", "過度懷疑（Doubt）", "深度探究（Inquiry）", "洞見真相（Truth）"],
  [64, "未濟", "混亂迷霧（Confusion）", "宏大想像（Imagination）", "光明啟迪（Illumination）"],
];

export const GENE_KEYS_64_DB: Record<number, GeneKey64Entry> = Object.fromEntries(
  RAW_GENE_KEYS_64.map(([gate, hexagramZh, shadowZh, giftZh, siddhiZh]) => [
    gate,
    {
      gate,
      hexagramZh,
      shadowZh,
      giftZh,
      siddhiZh,
      upgradePractice: `覺察自己陷入「${shadowZh.split("（")[0]}」時先停三秒深呼吸，把同一股能量轉導為「${giftZh.split("（")[0]}」，即可逐步逼近「${siddhiZh.split("（")[0]}」高維狀態。`,
    },
  ]),
);

export function lookupGeneKey(gateNumber: number): GeneKey64Entry | null {
  return GENE_KEYS_64_DB[Math.round(gateNumber)] || null;
}

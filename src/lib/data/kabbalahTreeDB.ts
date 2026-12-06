/**
 * Kabbalah Tree of Life × Lurianic Kabbalah × 78-Card Rider-Waite-Smith Tarot Database
 *
 * Synthesized from:
 * 1. mdnm/kaabalah (Hermetic / Golden Dawn Tree of Life topology: 10 Sephiroth + Hidden Da'at,
 *    22 Paths, 3 Pillars, 4 Worlds, Lightning Flash & Serpent of Wisdom routes)
 * 2. nazdridoy/world-religions-wiki/judaism/history/lurianic_kabbalah.md
 *    (16th-century Safed Lurianic Kabbalah — Rabbi Isaac Luria "The Ari" & Hayyim Vital's Etz Hayyim:
 *    Tzimtzum 收縮留白, Shevirat ha-Kelim 器皿碎裂, Tikkun Olam 宇宙修復, Partzufim 五重神聖面相,
 *    Kavanot 正念意圖, Gilgul Neshamot 靈魂循環課題)
 */

export type SephirahId =
  | "kether"
  | "chokhmah"
  | "binah"
  | "daath"
  | "chesed"
  | "geburah"
  | "tiphareth"
  | "netzach"
  | "hod"
  | "yesod"
  | "malkuth";

export type PillarKey = "severity" | "equilibrium" | "mercy";
export type WorldKey = "atziluth" | "briah" | "yetzirah" | "assiah";
export type LurianicPhaseKey = "tzimtzum" | "shevirah" | "tikkun";

export interface SephirahNode {
  id: SephirahId;
  number: number; // 1..10, 11 for hidden Da'at
  name: string;
  hebrew: string;
  zhName: string;
  pillar: PillarKey;
  pillarLabel: string;
  world: WorldKey;
  partzuf: string; // Lurianic Divine Countenance
  partzufMeaning: string;
  planetOrElement: string;
  divineName: string;
  archangel: string;
  tarotGroup: string;
  essence: string;
  lurianicNote: string;
  colorHex: string;
  // Proportional SVG coordinates (viewBox 0 0 360 520, based on mdnm/kaabalah Tree geometry)
  x: number;
  y: number;
  isHidden?: boolean;
}

export interface KabbalahPathDef {
  pathNumber: number; // Golden Dawn 11..32
  majorNumber: number; // Tarot Major Arcana 0..21
  tarotRoman: string;
  tarotZhName: string;
  cardId: string;
  hebrewLetter: string;
  letterName: string;
  letterMeaning: string;
  from: SephirahId;
  to: SephirahId;
  labelT: number; // Anti-collision position ratio along segment (0..1)
  keyPhrase: string;
  affirmation: string;
  lurianicTikkun: string;
}

export interface HermeticVeilDef {
  id: "abyss" | "paroketh" | "qesheth";
  nameEn: string;
  zhName: string;
  y: number;
  strokeColor: string;
  meaning: string;
}

export const HERMETIC_THREE_VEILS: HermeticVeilDef[] = [
  {
    id: "abyss",
    nameEn: "The Abyss",
    zhName: "第一層紗 · 深淵帷幕（含隱秘知識 Da'at）",
    y: 200,
    strokeColor: "#7c65a8",
    meaning: "劃分至高三元（王冠・智慧・理解）與下七質點的分水嶺，跨過此紗代表放下小我執念、進入高維洞見。",
  },
  {
    id: "paroketh",
    nameEn: "Veil of Paroketh",
    zhName: "第二層紗 · 帕羅凱特聖殿之紗",
    y: 400,
    strokeColor: "#a62c22",
    meaning: "劃分太陽心輪（美與平衡 Tiphareth）與星光情緒人格層（勝利・榮耀・基礎），是從情緒慣性覺醒至核心自我的門檻。",
  },
  {
    id: "qesheth",
    nameEn: "Veil of Qesheth",
    zhName: "第三層紗 · 凱謝特彩虹之紗",
    y: 573,
    strokeColor: "#1b664f",
    meaning: "劃分星光潛意識（基礎 Yesod）與物質現實界（王國 Malkuth），象徵內在顯化落地為實體成果的最後一層折光。",
  },
];

export interface FourWorldDef {
  key: WorldKey;
  name: string;
  hebrewLetter: string;
  zhName: string;
  suit: "wands" | "cups" | "swords" | "pentacles";
  suitLabel: string;
  element: "火" | "水" | "風" | "土";
  spheres: SephirahId[];
  essence: string;
  practicalLens: string;
}

export interface LurianicConcept {
  key: string;
  term: string;
  hebrew: string;
  zhTitle: string;
  summary: string;
  tarotApplication: string;
}

export const SEPHIROTH_NODES: SephirahNode[] = [
  {
    id: "kether",
    number: 1,
    name: "Kether",
    hebrew: "כתר",
    zhName: "王冠",
    pillar: "equilibrium",
    pillarLabel: "平衡中柱",
    world: "atziluth",
    partzuf: "Arich Anpin（遠古長容）",
    partzufMeaning: "無限耐性與最純粹的起心動念",
    planetOrElement: "原動天（Primum Mobile）",
    divineName: "Eheieh（自有永有）",
    archangel: "Metatron（梅塔特隆）",
    tarotGroup: "四組王牌（Aces）",
    essence: "一切顯化的原初起點與純粹意願，尚未分化前的種子火光。",
    lurianicNote: "對應 Ein Sof 經 Tzimtzum 收縮後透入空域的第一道原初光線（Kav）。",
    colorHex: "#f5ebd6",
    x: 230,
    y: 56,
  },
  {
    id: "chokhmah",
    number: 2,
    name: "Chokhmah",
    hebrew: "חכמה",
    zhName: "智慧",
    pillar: "mercy",
    pillarLabel: "慈悲右柱",
    world: "atziluth",
    partzuf: "Abba（聖父原型）",
    partzufMeaning: "開創直覺、陽性原動力與洞見閃光",
    planetOrElement: "黃道恆星天（Zodiac）",
    divineName: "Yah",
    archangel: "Raziel（拉結爾）",
    tarotGroup: "四組 2 號牌 × 國王（Kings）",
    essence: "動態破局的創造火花與宏觀靈感，推動能量向外擴展。",
    lurianicNote: "在盧里亞體系中與 Imma 永恆對望協作，為器皿修復提供源源不絕的靈感活水。",
    colorHex: "#a8b4c4",
    x: 372,
    y: 134,
  },
  {
    id: "binah",
    number: 3,
    name: "Binah",
    hebrew: "בינה",
    zhName: "理解",
    pillar: "severity",
    pillarLabel: "嚴厲左柱",
    world: "atziluth",
    partzuf: "Imma（聖母原型）",
    partzufMeaning: "承載結構、深度消化與邊界容器",
    planetOrElement: "土星（Saturn）",
    divineName: "YHVH Elohim",
    archangel: "Tzaphkiel（札夫結爾）",
    tarotGroup: "四組 3 號牌 × 皇后（Queens）",
    essence: "將奔騰靈感鍛造成清晰形體、法則與可持續承載的器皿。",
    lurianicNote: "對應盧里亞「智慧收縮（Tzimtzum）」後的子宮容器——沒有健康邊界，光便無處安放。",
    colorHex: "#555064",
    x: 88,
    y: 134,
  },
  {
    id: "daath",
    number: 11,
    name: "Da'at",
    hebrew: "דעת",
    zhName: "隱秘知識",
    pillar: "equilibrium",
    pillarLabel: "深淵之橋",
    world: "briah",
    partzuf: "深淵轉化門（Abyss Gate）",
    partzufMeaning: "智慧與理解合一時顯現的穿透洞察",
    planetOrElement: "深淵（The Abyss）",
    divineName: "隱藏顯化",
    archangel: "跨界守門者",
    tarotGroup: "僅於「三層帷幕（紗）」進階模式顯示",
    essence: "位於深淵之紗上的非質點門戶，連結至高三元與下七質點，須搭配帕羅凱特與凱謝特兩層紗完整觀照。",
    lurianicNote: "盧里亞指出器皿碎裂正始於深淵下方；跨越 Da'at 代表把破碎經驗轉為真實覺知。",
    colorHex: "#7c65a8",
    x: 230,
    y: 200,
    isHidden: true,
  },
  {
    id: "chesed",
    number: 4,
    name: "Chesed",
    hebrew: "חסד",
    zhName: "慈悲",
    pillar: "mercy",
    pillarLabel: "慈悲右柱",
    world: "briah",
    partzuf: "Ze'ir Anpin（小容・右臂）",
    partzufMeaning: "擴張、給予、豐盛流動與信任合作",
    planetOrElement: "木星（Jupiter）",
    divineName: "El",
    archangel: "Tzadkiel（札德結爾）",
    tarotGroup: "四組 4 號牌（穩定與秩序）",
    essence: "以慷慨格局建立穩固藍圖，擴大資源邊界與良性循環。",
    lurianicNote: "過度擴張若無 Geburah 節制將令器皿超載；慈悲須配紀律方能持久。",
    colorHex: "#3a6ea5",
    x: 372,
    y: 266,
  },
  {
    id: "geburah",
    number: 5,
    name: "Geburah",
    hebrew: "גבורה",
    zhName: "嚴厲",
    pillar: "severity",
    pillarLabel: "嚴厲左柱",
    world: "briah",
    partzuf: "Ze'ir Anpin（小容・左臂）",
    partzufMeaning: "決斷修剪、壓力測試與勇敢設限",
    planetOrElement: "火星（Mars）",
    divineName: "Elohim Gibor",
    archangel: "Khamael（卡麥爾）",
    tarotGroup: "四組 5 號牌（衝突與考驗）",
    essence: "透過鋒利試煉切除多餘消耗，逼出真實骨氣與核心優先級。",
    lurianicNote: "盧里亞卡巴拉中 5 號牌常觸發 Shevirat ha-Kelim（器皿碎裂），意在汰換脆弱舊殼。",
    colorHex: "#b03a2e",
    x: 88,
    y: 266,
  },
  {
    id: "tiphareth",
    number: 6,
    name: "Tiphareth",
    hebrew: "תפארת",
    zhName: "美與平衡",
    pillar: "equilibrium",
    pillarLabel: "平衡中柱",
    world: "yetzirah",
    partzuf: "Ze'ir Anpin（小容・心輪中樞）",
    partzufMeaning: "調和慈悲與嚴厲的真實自我核心",
    planetOrElement: "太陽（Sun）",
    divineName: "YHVH Eloah ve-Da'at",
    archangel: "Raphael（拉斐爾）",
    tarotGroup: "四組 6 號牌 × 騎士（Knights）",
    essence: "生命之樹的心臟樞紐，讓理想願景與現實約束在此達成和諧統一。",
    lurianicNote: "Tikkun（修復）的核心錨點——當內心歸中，散落於外在的星火便開始回聚。",
    colorHex: "#d49b27",
    x: 230,
    y: 344,
  },
  {
    id: "netzach",
    number: 7,
    name: "Netzach",
    hebrew: "נצח",
    zhName: "勝利",
    pillar: "mercy",
    pillarLabel: "慈悲右柱",
    world: "yetzirah",
    partzuf: "Ze'ir Anpin（小容・右腿）",
    partzufMeaning: "熱情驅力、情感直覺與持久耐力",
    planetOrElement: "金星（Venus）",
    divineName: "YHVH Tzabaoth",
    archangel: "Haniel（哈尼爾）",
    tarotGroup: "四組 7 號牌（考驗與策略）",
    essence: "由內在渴望、美感與意志驅動的長跑動能，測試初心是否經得起誘惑。",
    lurianicNote: "提醒在追逐渴望時保持 Kavanah（純正意圖），別讓熱情滑入盲目衝動。",
    colorHex: "#2d8659",
    x: 372,
    y: 456,
  },
  {
    id: "hod",
    number: 8,
    name: "Hod",
    hebrew: "הוד",
    zhName: "榮耀",
    pillar: "severity",
    pillarLabel: "嚴厲左柱",
    world: "yetzirah",
    partzuf: "Ze'ir Anpin（小容・左腿）",
    partzufMeaning: "理性分析、語言精準與實務技藝",
    planetOrElement: "水星（Mercury）",
    divineName: "Elohim Tzabaoth",
    archangel: "Michael（米迦勒）",
    tarotGroup: "四組 8 號牌（推進與專精）",
    essence: "以邏輯思辨、溝通與反覆打磨建立真實掌握感與專業壁壘。",
    lurianicNote: "把靈感拆解為可執行步驟；過度陷入分析時須借右柱 Netzach 找回直覺溫度。",
    colorHex: "#c96f28",
    x: 88,
    y: 456,
  },
  {
    id: "yesod",
    number: 9,
    name: "Yesod",
    hebrew: "יסוד",
    zhName: "基礎",
    pillar: "equilibrium",
    pillarLabel: "平衡中柱",
    world: "yetzirah",
    partzuf: "Ze'ir Anpin（小容・傳導根基）",
    partzufMeaning: "潛意識鏡像、夢境意象與落地前導",
    planetOrElement: "月亮（Moon）",
    divineName: "Shaddai El Chai",
    archangel: "Gabriel（加百列）",
    tarotGroup: "四組 9 號牌（收成前夕）",
    essence: "承接上方所有質點能量並過濾潛意識雜訊，是顯化入世前的最後一道透鏡。",
    lurianicNote: "盧里亞視為上界光流匯入現實界（Malkuth）的通道——覺察潛意識信念即能改變結局。",
    colorHex: "#6f4e9e",
    x: 230,
    y: 530,
  },
  {
    id: "malkuth",
    number: 10,
    name: "Malkuth",
    hebrew: "מלכות",
    zhName: "王國",
    pillar: "equilibrium",
    pillarLabel: "平衡中柱",
    world: "assiah",
    partzuf: "Nukva / Shekhinah（臨在皇后）",
    partzufMeaning: "物質顯化、日常實踐與落地結果",
    planetOrElement: "地球／四元素合一（Earth）",
    divineName: "Adonai ha-Aretz",
    archangel: "Sandalphon（聖德芬）",
    tarotGroup: "四組 10 號牌 × 侍者（Pages）",
    essence: "思想與靈感真正化為可見成果、健康作息、現金流與真實關係的物質舞台。",
    lurianicNote: "盧里亞 Tikkun Olam 的終極道場：所有神聖修復都在最平凡的日常選擇裡完成。",
    colorHex: "#7c6544",
    x: 230,
    y: 616,
  },
];

export const SEPHIROTH_10_NODES: SephirahNode[] = SEPHIROTH_NODES.filter((n) => !n.isHidden);

export const SEPHIROTH_MAP: Record<SephirahId, SephirahNode> = Object.fromEntries(
  SEPHIROTH_NODES.map((n) => [n.id, n])
) as Record<SephirahId, SephirahNode>;

/**
 * 22 Golden Dawn Tree of Life Paths (Paths 11–32 ↔ Major Arcana 0–21)
 * Enriched with mdnm/kaabalah path profiles + Lurianic Tikkun guidance
 */
export const KABBALAH_22_PATHS: KabbalahPathDef[] = [
  { pathNumber: 11, majorNumber: 0, tarotRoman: "0", tarotZhName: "愚者", cardId: "major-0", hebrewLetter: "א", letterName: "Aleph", letterMeaning: "公牛／原初之息", from: "kether", to: "chokhmah", labelT: 0.5, keyPhrase: "天地初交・純粹起念", affirmation: "在未知空域裡保持澄明與共創勇氣", lurianicTikkun: "以 Tzimtzum 的留白胸懷接納未知，不帶預設偏見踏出第一步。" },
  { pathNumber: 12, majorNumber: 1, tarotRoman: "I", tarotZhName: "魔術師", cardId: "major-1", hebrewLetter: "ב", letterName: "Beth", letterMeaning: "居所／容器", from: "kether", to: "binah", labelT: 0.5, keyPhrase: "意念成形・聚焦顯化", affirmation: "我把靈感化為真實可用的結構與作品", lurianicTikkun: "鍛造專一清晰的「器皿（Keli）」，不讓能量散失在分心裡。" },
  { pathNumber: 13, majorNumber: 2, tarotRoman: "II", tarotZhName: "女祭司", cardId: "major-2", hebrewLetter: "ג", letterName: "Gimel", letterMeaning: "駱駝／渡越深淵", from: "kether", to: "tiphareth", labelT: 0.5, keyPhrase: "帷幕靜觀・跨越深淵", affirmation: "我在安靜裡聽見最精準的內在指引", lurianicTikkun: "以沈默收縮（Tzimtzum）穿越雜訊深淵，讓真實直覺浮上水面。" },
  { pathNumber: 14, majorNumber: 3, tarotRoman: "III", tarotZhName: "皇后", cardId: "major-3", hebrewLetter: "ד", letterName: "Daleth", letterMeaning: "門戶／滋養", from: "chokhmah", to: "binah", labelT: 0.3, keyPhrase: "智慧入器・豐盛孕育", affirmation: "善待自己與滋養節奏，豐盛自然流動", lurianicTikkun: "調和聖父 Abba 與聖母 Imma 的節奏，讓創造力在穩健滋養中綻放。" },
  { pathNumber: 15, majorNumber: 4, tarotRoman: "IV", tarotZhName: "皇帝", cardId: "major-4", hebrewLetter: "ה", letterName: "Heh", letterMeaning: "窗戶／視野秩序", from: "chokhmah", to: "tiphareth", labelT: 0.34, keyPhrase: "清明秩序・立界護航", affirmation: "我以理性邊界保護最重要的長期目標", lurianicTikkun: "建立堅實而不僵化的秩序器皿，承載長期責任與主權。" },
  { pathNumber: 16, majorNumber: 5, tarotRoman: "V", tarotZhName: "教皇", cardId: "major-5", hebrewLetter: "ו", letterName: "Vav", letterMeaning: "鉚釘／連結傳承", from: "chokhmah", to: "chesed", labelT: 0.5, keyPhrase: "上下橋接・心法傳承", affirmation: "尊重有效原則，同時保有獨立清醒判斷", lurianicTikkun: "把古典智慧轉譯為現代實踐（Kavanot），不流於僵化教條。" },
  { pathNumber: 17, majorNumber: 6, tarotRoman: "VI", tarotZhName: "戀人", cardId: "major-6", hebrewLetter: "ז", letterName: "Zayin", letterMeaning: "寶劍／辨識抉擇", from: "binah", to: "tiphareth", labelT: 0.34, keyPhrase: "價值對齊・真心承諾", affirmation: "我只與真正契合核心價值的方向同行", lurianicTikkun: "辨別外在誘惑的空殼（Kelipot）與內在真實光點，做出一致選擇。" },
  { pathNumber: 18, majorNumber: 7, tarotRoman: "VII", tarotZhName: "戰車", cardId: "major-7", hebrewLetter: "ח", letterName: "Cheth", letterMeaning: "圍欄／戰車御駕", from: "binah", to: "geburah", labelT: 0.5, keyPhrase: "收束馬力・定向突圍", affirmation: "以清晰邊界駕馭對立張力，穩步推進", lurianicTikkun: "把衝突張力收攏進同一軌道，將衝動化為受控的推進力。" },
  { pathNumber: 19, majorNumber: 8, tarotRoman: "VIII", tarotZhName: "力量", cardId: "major-8", hebrewLetter: "ט", letterName: "Teth", letterMeaning: "靈蛇／柔韌定力", from: "chesed", to: "geburah", labelT: 0.7, keyPhrase: "慈嚴合一・以柔克剛", affirmation: "溫和與堅定並存，馴服內在焦躁野馬", lurianicTikkun: "以慈悲 Chesed 包覆嚴厲 Geburah，用穩定定力代替硬碰硬。" },
  { pathNumber: 20, majorNumber: 9, tarotRoman: "IX", tarotZhName: "隱者", cardId: "major-9", hebrewLetter: "י", letterName: "Yod", letterMeaning: "手／原初火種", from: "chesed", to: "tiphareth", labelT: 0.5, keyPhrase: "提燈獨行・向內聚光", affirmation: "暫時退場沉澱，只為看清真正北極星", lurianicTikkun: "主動施行「微縮收斂（Tzimtzum）」，在獨處中重新點亮內在提燈。" },
  { pathNumber: 21, majorNumber: 10, tarotRoman: "X", tarotZhName: "命運之輪", cardId: "major-10", hebrewLetter: "כ", letterName: "Kaph", letterMeaning: "掌心／週期輪轉", from: "chesed", to: "netzach", labelT: 0.5, keyPhrase: "順勢轉輪・破除循環", affirmation: "看懂週期節律，在轉折口主動掌舵", lurianicTikkun: "覺察 Gilgul（反覆課題）的觸發點，用新行動跳脫舊循環。" },
  { pathNumber: 22, majorNumber: 11, tarotRoman: "XI", tarotZhName: "正義", cardId: "major-11", hebrewLetter: "ל", letterName: "Lamed", letterMeaning: "鞭策／校準天平", from: "geburah", to: "tiphareth", labelT: 0.5, keyPhrase: "因果平衡・清明裁決", affirmation: "以事實與公允校準每一個重要承諾", lurianicTikkun: "在嚴格檢核中校正失衡，使權責與因果回歸清澈對等。" },
  { pathNumber: 23, majorNumber: 12, tarotRoman: "XII", tarotZhName: "倒吊人", cardId: "major-12", hebrewLetter: "מ", letterName: "Mem", letterMeaning: "深水／倒懸換視角", from: "geburah", to: "hod", labelT: 0.5, keyPhrase: "暫停反觀・思維翻轉", affirmation: "放下舊有執著角度，真相即刻逆轉顯現", lurianicTikkun: "把被迫停頓轉為主動 Tzimtzum，反轉視角看見隱藏解法。" },
  { pathNumber: 24, majorNumber: 13, tarotRoman: "XIII", tarotZhName: "死神", cardId: "major-13", hebrewLetter: "נ", letterName: "Nun", letterMeaning: "魚／蛻變再生", from: "tiphareth", to: "netzach", labelT: 0.5, keyPhrase: "舊殼退場・深層新生", affirmation: "優雅告別已耗盡的階段，迎來真正蛻變", lurianicTikkun: "允許過時器皿自然剝落，釋放被困其中的生命光點。" },
  { pathNumber: 25, majorNumber: 14, tarotRoman: "XIV", tarotZhName: "節制", cardId: "major-14", hebrewLetter: "ס", letterName: "Samekh", letterMeaning: "支柱／煉金調和", from: "tiphareth", to: "yesod", labelT: 0.36, keyPhrase: "中道調和・細水長流", affirmation: "冷熱相濟、不急不躁，讓複利自然發酵", lurianicTikkun: "沿中柱平衡線進行深層 Tikkun，調和理智與情感的溫差。" },
  { pathNumber: 26, majorNumber: 15, tarotRoman: "XV", tarotZhName: "惡魔", cardId: "major-15", hebrewLetter: "ע", letterName: "Ayin", letterMeaning: "眼睛／看穿執念", from: "tiphareth", to: "hod", labelT: 0.5, keyPhrase: "直視陰影・解開鎖鏈", affirmation: "看見執念背後的恐懼，鎖鏈便不再束縛我", lurianicTikkun: "剝開 Kelipot（執著外殼），把被焦慮與誘惑鎖住的熱情提煉回來。" },
  { pathNumber: 27, majorNumber: 16, tarotRoman: "XVI", tarotZhName: "高塔", cardId: "major-16", hebrewLetter: "פ", letterName: "Peh", letterMeaning: "口／雷霆破殼", from: "netzach", to: "hod", labelT: 0.3, keyPhrase: "震碎虛妄・重建真基", affirmation: "倒下的只是假象，留下的是最真實的根基", lurianicTikkun: "最具代表性的 Shevirat ha-Kelim（器皿碎裂）時刻——從廢墟中拾回最純粹的真相光點。" },
  { pathNumber: 28, majorNumber: 17, tarotRoman: "XVII", tarotZhName: "星星", cardId: "major-17", hebrewLetter: "צ", letterName: "Tzaddi", letterMeaning: "魚鉤／星光療癒", from: "netzach", to: "yesod", labelT: 0.5, keyPhrase: "廢墟星火・澄澈希望", affirmation: "風暴之後，我的內在星光比以往更清澈", lurianicTikkun: "碎裂後的深層 Tikkun 療癒：溫柔傾注活水，讓散落星火重新連線。" },
  { pathNumber: 29, majorNumber: 18, tarotRoman: "XVIII", tarotZhName: "月亮", cardId: "major-18", hebrewLetter: "ק", letterName: "Qoph", letterMeaning: "後腦／潛意識潮汐", from: "netzach", to: "malkuth", labelT: 0.58, keyPhrase: "穿越迷霧・校準幻象", affirmation: "不因未知想像自亂陣腳，一步步核實前行", lurianicTikkun: "在黑夜潮汐中保持覺察，區分恐懼投射（Kelipot）與真實路標。" },
  { pathNumber: 30, majorNumber: 19, tarotRoman: "XIX", tarotZhName: "太陽", cardId: "major-19", hebrewLetter: "ר", letterName: "Resh", letterMeaning: "頭顱／旭日昭明", from: "hod", to: "yesod", labelT: 0.5, keyPhrase: "坦蕩澄明・豐盛共耀", affirmation: "卸下防衛與過度算計，讓真實喜悅自然發光", lurianicTikkun: "光線毫無阻礙地照進新器皿，以敞開與共享擴大良善循環。" },
  { pathNumber: 31, majorNumber: 20, tarotRoman: "XX", tarotZhName: "審判", cardId: "major-20", hebrewLetter: "ש", letterName: "Shin", letterMeaning: "牙齒／原初覺醒之火", from: "hod", to: "malkuth", labelT: 0.58, keyPhrase: "號角喚醒・重啟使命", affirmation: "回應內在真實召喚，把過去歷練化為新起點", lurianicTikkun: "階段性的靈魂總結與自我寬恕，完成舊課題的 Tikkun 昇華。" },
  { pathNumber: 32, majorNumber: 21, tarotRoman: "XXI", tarotZhName: "世界", cardId: "major-21", hebrewLetter: "ת", letterName: "Tav", letterMeaning: "印記／圓滿歸一", from: "yesod", to: "malkuth", labelT: 0.5, keyPhrase: "四象圓融・落地完滿", affirmation: "完整走完最後一哩路，帶著圓融邁向新週期", lurianicTikkun: "將上方九質點之光穩穩落實於 Malkuth 現實界，完成一輪宇宙修復。" },
];

export const PATH_BY_CARD_ID: Record<string, KabbalahPathDef> = Object.fromEntries(
  KABBALAH_22_PATHS.map((p) => [p.cardId, p])
);

export const FOUR_WORLDS: FourWorldDef[] = [
  {
    key: "atziluth",
    name: "Atziluth",
    hebrewLetter: "י (Yod)",
    zhName: "原型流溢界",
    suit: "wands",
    suitLabel: "權杖（火）",
    element: "火",
    spheres: ["kether", "chokhmah", "binah"],
    essence: "最純粹的起心動念、願景藍圖與原初行動火花。",
    practicalLens: "對應核心志向、熱情動力與「為什麼要做」的初心。",
  },
  {
    key: "briah",
    name: "Briah",
    hebrewLetter: "ה (Heh)",
    zhName: "創造界",
    suit: "cups",
    suitLabel: "聖杯（水）",
    element: "水",
    spheres: ["chesed", "geburah", "tiphareth"],
    essence: "情感共鳴、價值認同與內心渴望被賦予形體的層次。",
    practicalLens: "對應人際連結、情緒流動、直覺與真實內在渴望。",
  },
  {
    key: "yetzirah",
    name: "Yetzirah",
    hebrewLetter: "ו (Vav)",
    zhName: "形塑界",
    suit: "swords",
    suitLabel: "寶劍（風）",
    element: "風",
    spheres: ["netzach", "hod", "yesod"],
    essence: "心智模型、語言溝通、策略推演與決策結構的形成層。",
    practicalLens: "對應思考盲點、談判界線、邏輯拆解與計畫設計。",
  },
  {
    key: "assiah",
    name: "Assiah",
    hebrewLetter: "ה (Heh Final)",
    zhName: "物質顯化界",
    suit: "pentacles",
    suitLabel: "星幣（土）",
    element: "土",
    spheres: ["malkuth"],
    essence: "能量最終落地為身體健康、財務資產、作品交付與日常習慣。",
    practicalLens: "對應實際執行力、資源配置、現金流與看得見的成果。",
  },
];

export const LURIANIC_CORE_CONCEPTS: LurianicConcept[] = [
  {
    key: "tzimtzum",
    term: "Tzimtzum",
    hebrew: "צמצום",
    zhTitle: "收縮留白（創造始於克制）",
    summary: "拉比伊薩克·盧里亞提出：無限之光（Ein Sof）先主動「自我收縮」騰出空域，有限世界才得以誕生。",
    tarotApplication: "對應牌陣中的隱者、吊人、節制與「逆位內化」牌——暫停與克制不是退縮，而是為新局騰出容器空間。",
  },
  {
    key: "shevirah",
    term: "Shevirat ha-Kelim",
    hebrew: "שבירת הכלים",
    zhTitle: "器皿碎裂（光點散落考驗）",
    summary: "當神聖光流強過既有器皿的承載力時，舊器皿會碎裂，光點（Nitzotzot）散落並被外殼（Kelipot）包覆。",
    tarotApplication: "對應高塔、各組 5 號／10 號高張力牌——崩裂並非厄運，而是舊結構裝不下你成長後的新能量。",
  },
  {
    key: "tikkun",
    term: "Tikkun Olam",
    hebrew: "תיקון עולם",
    zhTitle: "宇宙修復（拾起星火行動）",
    summary: "存在的核心任務是以清醒正念（Kavanot）與具體善行，在日常處境中拾起散落光點、重建更高階的和諧。",
    tarotApplication: "把每次抽牌從「被動預測吉凶」昇華為「主動修復計畫」：針對最痛的那張牌採取一個具體調整。",
  },
  {
    key: "partzufim",
    term: "Partzufim",
    hebrew: "פרצופים",
    zhTitle: "五重神聖面相（人格動態整合）",
    summary: "盧里亞將靜態十質點重組為五個互動生命面相（遠古長容、聖父、聖母、小容、顯化皇后），強調關係中的動態平衡。",
    tarotApplication: "對應宮廷牌與大牌的立體角色——觀察你此刻過度依賴哪一種角色面具、忽略了哪一個面向。",
  },
];

export interface CardKabbalahProfile {
  kind: "path" | "sephirah";
  title: string;
  subtitle: string;
  hebrewTag: string;
  world: FourWorldDef;
  pillarLabel: string;
  partzuf: string;
  spheresInvolved: SephirahId[];
  pathDef?: KabbalahPathDef;
  sephirahNode?: SephirahNode;
  lurianicTikkun: string;
}

const NUMBER_TO_SEPHIRAH: Record<number, SephirahId> = {
  1: "kether",
  2: "chokhmah",
  3: "binah",
  4: "chesed",
  5: "geburah",
  6: "tiphareth",
  7: "netzach",
  8: "hod",
  9: "yesod",
  10: "malkuth",
  // Court Cards (Golden Dawn / Lurianic Partzufim attribution)
  11: "malkuth",   // Page -> Nukva / Assiah
  12: "tiphareth", // Knight -> Ze'ir Anpin / Yetzirah
  13: "binah",     // Queen -> Imma / Briah
  14: "chokhmah",  // King -> Abba / Atziluth
};

const SUIT_TO_WORLD: Record<"wands" | "cups" | "swords" | "pentacles", FourWorldDef> = {
  wands: FOUR_WORLDS[0],
  cups: FOUR_WORLDS[1],
  swords: FOUR_WORLDS[2],
  pentacles: FOUR_WORLDS[3],
};

function parseCardIdMeta(
  cardId: string,
  suit?: "major" | "wands" | "cups" | "swords" | "pentacles",
  num?: number
): { suit: "major" | "wands" | "cups" | "swords" | "pentacles"; number: number } {
  if (suit && typeof num === "number") return { suit, number: num };
  const m = /^(major|wands|cups|swords|pentacles)-(\d+)$/.exec(cardId || "");
  if (m) {
    return {
      suit: m[1] as "major" | "wands" | "cups" | "swords" | "pentacles",
      number: parseInt(m[2], 10),
    };
  }
  return { suit: suit || "major", number: typeof num === "number" ? num : 0 };
}

export function getCardKabbalahProfile(card: {
  id?: string;
  cardId?: string;
  suit?: "major" | "wands" | "cups" | "swords" | "pentacles";
  number?: number;
  element?: "火" | "水" | "風" | "土";
  isReversed?: boolean;
}): CardKabbalahProfile {
  const cid = card.cardId || card.id || `major-${card.number ?? 0}`;
  const parsed = parseCardIdMeta(cid, card.suit, card.number);

  if (parsed.suit === "major") {
    const p = PATH_BY_CARD_ID[cid] || KABBALAH_22_PATHS[Math.max(0, Math.min(21, parsed.number))];
    const fromN = SEPHIROTH_MAP[p.from];
    const toN = SEPHIROTH_MAP[p.to];
    const worldKey = toN.world;
    const world = FOUR_WORLDS.find((w) => w.key === worldKey) || FOUR_WORLDS[0];
    const pillarLabel =
      fromN.pillar === toN.pillar
        ? fromN.pillarLabel
        : `${fromN.pillarLabel} → ${toN.pillarLabel}`;

    const fromP = fromN.partzuf.split("（")[0];
    const toP = toN.partzuf.split("（")[0];
    return {
      kind: "path",
      title: `路徑 ${p.pathNumber} · ${fromN.zhName}(${fromN.name}) ↔ ${toN.zhName}(${toN.name})`,
      subtitle: `${p.keyPhrase}｜${p.affirmation}`,
      hebrewTag: `${p.hebrewLetter} ${p.letterName}（${p.letterMeaning}）`,
      world,
      pillarLabel,
      partzuf: fromP === toP ? `${fromP}（同面相內在調和）` : `${fromP} → ${toP}`,
      spheresInvolved: [p.from, p.to],
      pathDef: p,
      lurianicTikkun: card.isReversed
        ? `逆位啟動「收縮反觀（Tzimtzum）」：${p.lurianicTikkun}`
        : p.lurianicTikkun,
    };
  }

  const sephId = NUMBER_TO_SEPHIRAH[parsed.number] || "tiphareth";
  const node = SEPHIROTH_MAP[sephId];
  const world = SUIT_TO_WORLD[parsed.suit] || FOUR_WORLDS[3];
  const isCourt = parsed.number >= 11;
  const courtRole =
    parsed.number === 14
      ? "聖父 Abba・開創主導"
      : parsed.number === 13
      ? "聖母 Imma・承載滋養"
      : parsed.number === 12
      ? "小容 Ze'ir Anpin・推進實踐"
      : "臨在皇后 Nukva・初學顯化";

  return {
    kind: "sephirah",
    title: `第 ${node.number} 質點 · ${node.zhName} ${node.name}（${world.zhName}）`,
    subtitle: isCourt ? `宮廷面相：${courtRole} × ${world.suitLabel}` : node.essence,
    hebrewTag: `${node.hebrew} · ${world.hebrewLetter}`,
    world,
    pillarLabel: node.pillarLabel,
    partzuf: node.partzuf,
    spheresInvolved: [node.id],
    sephirahNode: node,
    lurianicTikkun: card.isReversed
      ? `逆位提醒檢查器皿承載（${node.zhName}）：先做減法留白（Tzimtzum），再落實「${node.lurianicNote}」`
      : node.lurianicNote,
  };
}

export interface SpreadKabbalahReport {
  activeSphereIds: SephirahId[];
  sphereCardMap: Partial<Record<SephirahId, string[]>>;
  activePathNumbers: number[];
  pathCardMap: Record<number, { cardName: string; positionLabel: string; isReversed: boolean }>;
  worldCounts: { world: FourWorldDef; count: number; pct: number }[];
  pillarCounts: { key: PillarKey; label: string; count: number; pct: number }[];
  dominantPillarVerdict: string;
  flowRoute: {
    key: "lightning" | "serpent";
    label: string;
    summary: string;
  };
  lurianicDiagnosis: {
    phase: LurianicPhaseKey;
    phaseTitle: string;
    phaseHebrew: string;
    headline: string;
    explanation: string;
    kavanahAction: string;
    activePartzufim: string[];
  };
}

export function analyzeSpreadKabbalah(
  cards: {
    cardId: string;
    name: string;
    suit?: "major" | "wands" | "cups" | "swords" | "pentacles";
    number?: number;
    positionLabel: string;
    isReversed: boolean;
  }[]
): SpreadKabbalahReport {
  const sphereSet = new Set<SephirahId>();
  const sphereCardMap: Partial<Record<SephirahId, string[]>> = {};
  const activePathNumbers: number[] = [];
  const pathCardMap: Record<number, { cardName: string; positionLabel: string; isReversed: boolean }> = {};

  const worldTally: Record<WorldKey, number> = {
    atziluth: 0,
    briah: 0,
    yetzirah: 0,
    assiah: 0,
  };
  const pillarTally: Record<PillarKey, number> = {
    severity: 0,
    equilibrium: 0,
    mercy: 0,
  };
  const partzufSet = new Set<string>();

  let sphereNumSumFirstHalf = 0;
  let sphereNumSumSecondHalf = 0;
  let reversedCount = 0;
  let crisisCount = 0;
  let upperCount = 0;

  cards.forEach((c, idx) => {
    const parsed = parseCardIdMeta(c.cardId, c.suit, c.number);
    const prof = getCardKabbalahProfile(c);
    if (c.isReversed) reversedCount += 1;
    if (
      (parsed.suit === "major" && [13, 15, 16].includes(parsed.number)) ||
      (parsed.suit !== "major" && [5, 10].includes(parsed.number))
    ) {
      crisisCount += 1;
    }

    worldTally[prof.world.key] += 1;
    partzufSet.add(prof.partzuf);

    let avgNum = 6;
    if (prof.pathDef) {
      activePathNumbers.push(prof.pathDef.pathNumber);
      pathCardMap[prof.pathDef.pathNumber] = {
        cardName: c.name,
        positionLabel: c.positionLabel,
        isReversed: c.isReversed,
      };
      const f = SEPHIROTH_MAP[prof.pathDef.from];
      const t = SEPHIROTH_MAP[prof.pathDef.to];
      avgNum = (f.number + t.number) / 2;
      pillarTally[f.pillar] += 0.5;
      pillarTally[t.pillar] += 0.5;
    } else if (prof.sephirahNode) {
      avgNum = prof.sephirahNode.number;
      pillarTally[prof.sephirahNode.pillar] += 1;
    }

    if (avgNum <= 3.5) upperCount += 1;
    if (idx < Math.max(1, Math.ceil(cards.length / 2))) {
      sphereNumSumFirstHalf += avgNum;
    } else {
      sphereNumSumSecondHalf += avgNum;
    }

    for (const sid of prof.spheresInvolved) {
      sphereSet.add(sid);
      const list = sphereCardMap[sid] || [];
      list.push(`${c.positionLabel}：${c.name}${c.isReversed ? "(逆)" : ""}`);
      sphereCardMap[sid] = list;
    }
  });

  // Keep canonical 10-Sephiroth active list pure (Da'at belongs only to the optional 3-Veil Hermetic overlay)

  const total = Math.max(1, cards.length);
  const worldCounts = FOUR_WORLDS.map((w) => ({
    world: w,
    count: worldTally[w.key],
    pct: Math.round((worldTally[w.key] / total) * 100),
  }));

  const pillarTotal = Math.max(1, pillarTally.severity + pillarTally.equilibrium + pillarTally.mercy);
  const pillarCounts: { key: PillarKey; label: string; count: number; pct: number }[] = [
    { key: "severity", label: "嚴厲左柱（收斂・邊界）", count: Math.round(pillarTally.severity * 10) / 10, pct: Math.round((pillarTally.severity / pillarTotal) * 100) },
    { key: "equilibrium", label: "平衡中柱（定靜・整合）", count: Math.round(pillarTally.equilibrium * 10) / 10, pct: Math.round((pillarTally.equilibrium / pillarTotal) * 100) },
    { key: "mercy", label: "慈悲右柱（擴張・推進）", count: Math.round(pillarTally.mercy * 10) / 10, pct: Math.round((pillarTally.mercy / pillarTotal) * 100) },
  ];

  const sortedPillars = [...pillarCounts].sort((a, b) => b.count - a.count);
  const dominantPillarVerdict =
    sortedPillars[0].key === "mercy"
      ? "能量偏重「慈悲右柱（擴張推動）」：靈感與機會源源不絕，但務必補上左柱的紀律、預算與截止日，避免過度發散。"
      : sortedPillars[0].key === "severity"
      ? "能量偏重「嚴厲左柱（結構審視）」：警戒心與邊界意識極強，適合做減法與風控，同時要給自己留一點右柱的彈性與信任空間。"
      : "能量穩居「平衡中柱（自我校準）」：你正走在意識整合的主幹上，內在定力足以承接外在變局，順著中心軸穩健落地即可。";

  const firstAvg = sphereNumSumFirstHalf / Math.max(1, Math.ceil(cards.length / 2));
  const secondAvg =
    cards.length > 1
      ? sphereNumSumSecondHalf / Math.max(1, cards.length - Math.ceil(cards.length / 2))
      : firstAvg;
  const isDescending = secondAvg >= firstAvg;
  const flowRoute = isDescending
    ? {
        key: "lightning" as const,
        label: "閃電下降徑（Lightning Flash · 王冠 → 王國）",
        summary: "能量正從高層意念（Atziluth／上方質點）往現實層面（Malkuth）加速落地——現在最關鍵的不是再多想，而是交付看得見的實體行動。",
      }
    : {
        key: "serpent" as const,
        label: "智慧之蛇上升徑（Serpent of Wisdom · 王國 → 王冠）",
        summary: "能量正從日常現實困境向上反溯至高層覺察——此局重在「復盤昇華與換維思考」，先把底層信念與經驗提煉清楚再出發。",
      };

  // Lurianic Kabbalah 3-Phase cosmic drama diagnosis
  let phase: LurianicPhaseKey = "tikkun";
  let phaseTitle = "Tikkun Olam · 修復整合期";
  let phaseHebrew = "תיקון עולם";
  let headline = "散落星火正回聚成序，以清晰意圖落地修復";
  let explanation =
    "依盧里亞卡巴拉（Safed 學派《生命之樹 Etz Hayyim》）判讀，你目前的牌陣已走過混亂震盪，進入「拾回散落光點（Nitzotzot）」並重建和諧結構的修復窗口。";
  let kavanahAction =
    "選定眼前最想修復的一段關係、專案或作息，用單一純正意圖（Kavanah）在 48 小時內完成一個具體改善動作。";

  if (crisisCount >= 2 || (crisisCount >= 1 && reversedCount >= Math.ceil(total * 0.5))) {
    phase = "shevirah";
    phaseTitle = "Shevirat ha-Kelim · 器皿碎裂／破殼期";
    phaseHebrew = "שבירת הכלים";
    headline = "舊器皿已承載不了新能量，破殼是為了釋放光點";
    explanation =
      "牌陣出現高張力震盪或結構考驗，正對應盧里亞所言「器皿碎裂」：並非你做錯了什麼，而是原本的模式、規則或關係容器太窄，裝不下你此刻更強的內在光流。";
    kavanahAction =
      "停止修補已經失效的舊殼（Kelipot）！列出這次衝突中最真實、最有價值的 1 個洞察光點，立刻為它打造新的工作／合作框架。";
  } else if (reversedCount >= Math.ceil(total * 0.45) || upperCount >= Math.ceil(total * 0.5)) {
    phase = "tzimtzum";
    phaseTitle = "Tzimtzum · 收縮留白／孕育期";
    phaseHebrew = "צמצום";
    headline = "創造始於主動克制——先騰出空間，新局方能進場";
    explanation =
      "盧里亞指出宇宙創造並非始於盲目擴張，而是始於「自我收縮留白（Tzimtzum）」。本局多張牌呈現內化或高層種子訊號，意味著現在最有力量的動作反而是減法與留白。";
    kavanahAction =
      "主動砍掉 1 件正在消耗你的次要雜務或無效社交，給這個重要問題保留 24 小時不被打擾的思考空域。";
  }

  return {
    activeSphereIds: [...sphereSet],
    sphereCardMap,
    activePathNumbers: [...new Set(activePathNumbers)],
    pathCardMap,
    worldCounts,
    pillarCounts,
    dominantPillarVerdict,
    flowRoute,
    lurianicDiagnosis: {
      phase,
      phaseTitle,
      phaseHebrew,
      headline,
      explanation,
      kavanahAction,
      activePartzufim: [...partzufSet].slice(0, 4),
    },
  };
}

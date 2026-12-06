import { ICHING_64_DB } from "./iching64Hexagrams";

/**
 * MingLi Studio Classical Canon DB — 《周易・大象傳》64 卦全本原典 × 錯綜互卦圖譜 × 《增刪卜易》16 斷卦鐵律
 * Research lineage: 先秦《周易・十翼・象傳》、清・野鶴老人《增刪卜易》、明・王洪緒《卜筮正宗》,
 * cross-referenced with verified live GitHub repositories:
 * `muyen/decoding-iching` (★37), `jianxinss/iching-64-motion` (★188), & `Johnson-Jia/liuyao-divination` (★14).
 */

/** Authentic 《周易・大象傳》 (Great Image Commentary) indexed by King Wen number 1..64 */
export const ZHOUYI_DAXIANG_64_DB: Record<number, { name: string; daxiang: string; leadershipLesson: string }> = {
  1: { name: "乾為天", daxiang: "天行健，君子以自強不息。", leadershipLesson: "持續自我迭代、主動掌握主導權，以長期動能立身。" },
  2: { name: "坤為地", daxiang: "地勢坤，君子以厚德載物。", leadershipLesson: "先厚植承載力與團隊信任，順勢借力方能容納大財。" },
  3: { name: "水雷屯", daxiang: "雲雷屯，君子以經綸。", leadershipLesson: "初創混沌期重在理清秩序與建構制度，切忌急躁求成。" },
  4: { name: "山水蒙", daxiang: "山下出泉，蒙；君子以果行育德。", leadershipLesson: "未知領域首重虛心請益名師，並以小步實踐驗證認知。" },
  5: { name: "水天需", daxiang: "雲上於天，需；君子以飲食宴樂。", leadershipLesson: "時機未熟時保持從容與體力儲備，切忌焦慮亂出手。" },
  6: { name: "天水訟", daxiang: "天與水違行，訟；君子以作事謀始。", leadershipLesson: "所有合作把權責與退出條款寫在最前面，勝過事後打官司。" },
  7: { name: "地水師", daxiang: "地中有水，師；君子以容民畜眾。", leadershipLesson: "打硬仗前先凝聚核心團隊與糧草資源，紀律嚴明方克敵。" },
  8: { name: "水地比", daxiang: "地上有水，比；先王以建萬國，親諸侯。", leadershipLesson: "廣結善緣、主動對齊核心盟友，團結協作可成大局。" },
  9: { name: "風天小畜", daxiang: "風行天上，小畜；君子以懿文德。", leadershipLesson: "大勢尚在蓄力階段，先精雕作品品質與個人品牌口碑。" },
  10: { name: "天澤履", daxiang: "上天下澤，履；君子以辨上下，定民志。", leadershipLesson: "如履虎尾時最重分寸禮數與規則合規，守禮則化險為夷。" },
  11: { name: "地天泰", daxiang: "天地交，泰；后以財成天地之道，輔相天地之宜，以左右民。", leadershipLesson: "順風通泰期正宜擴大佈局、促進上下流通並居安思危。" },
  12: { name: "天地否", daxiang: "天地不交，否；君子以儉德辟難，不可榮以祿。", leadershipLesson: "環境閉塞時果斷收縮成本、低調練內功，忌為虛名冒險。" },
  13: { name: "天火同人", daxiang: "天與火，同人；君子以類族辨物。", leadershipLesson: "凝聚志同道合者同時清楚界定分工與標準，才能久合不亂。" },
  14: { name: "火天大有", daxiang: "火在天上，大有；君子以遏惡揚善，順天休命。", leadershipLesson: "豐盛高位時更須賞罰分明、守正防傲，方能長保大成。" },
  15: { name: "地山謙", daxiang: "地中有山，謙；君子以裒多益寡，稱物平施。", leadershipLesson: "六爻皆吉的最高智慧：能力越強越懂得謙遜讓利、平衡多方。" },
  16: { name: "雷地豫", daxiang: "雷出地奮，豫；先王以作樂崇德，殷薦之上帝。", leadershipLesson: "順勢激勵士氣、提前做好預案（凡事豫則立），忌沉溺享樂。" },
  17: { name: "澤雷隨", daxiang: "澤中有雷，隨；君子以嚮晦入宴息。", leadershipLesson: "懂趨勢、順時勢、該拼時全力以赴、該休時徹底充電。" },
  18: { name: "山風蠱", daxiang: "山下有風，蠱；君子以振民育德。", leadershipLesson: "舊弊積累已久正是徹底改革重整之機，敢於刮骨療毒即新生。" },
  19: { name: "地澤臨", daxiang: "澤上有地，臨；君子以教思無窮，容保民無疆。", leadershipLesson: "勢能上升期主動走進第一線指導與賦能團隊，提前防八月轉折。" },
  20: { name: "風地觀", daxiang: "風行地上，觀；先王以省方，觀民設教。", leadershipLesson: "抽離情緒、從高空全局觀察市場與人心，看透本質再決策。" },
  21: { name: "火雷噬嗑", daxiang: "雷電噬嗑；先王以明罰敕法。", leadershipLesson: "咬斷卡在中間的梗阻！該果斷清除障礙或依規執法絕不手軟。" },
  22: { name: "山火賁", daxiang: "山下有火，賁；君子以明庶政，無敢折獄。", leadershipLesson: "美學包裝能加分，但核心決策絕不能只看表面華麗而忽略實質。" },
  23: { name: "山地剝", daxiang: "山附於地，剝；上以厚下安宅。", leadershipLesson: "外部環境剝落期唯有把底盤、現金流與家人基本面守厚才安穩。" },
  24: { name: "地雷復", daxiang: "雷在地中，復；先王以至日閉關，商旅不行。", leadershipLesson: "一陽來復、谷底微光初現！細心呵護新芽，忌操之過急。" },
  25: { name: "天雷無妄", daxiang: "天下雷行，物與無妄；先王以茂對時育萬物。", leadershipLesson: "杜絕投機妄念、回歸真實價值與自然節律，反得意外順遂。" },
  26: { name: "山天大畜", daxiang: "天在山中，大畜；君子以多識前言往行，以畜其德。", leadershipLesson: "大量研讀典籍案例、厚積資本與實力，為下一輪大爆發蓄能。" },
  27: { name: "山雷頤", daxiang: "山下有雷，頤；君子以慎言語，節飲食。", leadershipLesson: "管好入口的食物與出口的言語，身心與口碑自然長健。" },
  28: { name: "澤風大過", daxiang: "澤滅木，大過；君子以獨立不懼，遯世無悶。", leadershipLesson: "非常時期須有過人之膽識與獨立判斷，同時防棟樑負重過度。" },
  29: { name: "坎為水", daxiang: "水洊至，習坎；君子以常德行，習教事。", leadershipLesson: "重重險境中唯有靠日常練就的硬核專業與定力，方能如水穿石。" },
  30: { name: "離為火", daxiang: "明兩作，離；大人以繼明照於四方。", leadershipLesson: "光輝須有所附麗——找到值得長期依附的平台、正道與核心專業。" },
  31: { name: "澤山咸", daxiang: "山上有澤，咸；君子以虛受人。", leadershipLesson: "保持空杯心態真誠感應他人需求，人脈與良緣自然同頻相吸。" },
  32: { name: "雷風恆", daxiang: "雷風，恆；君子以立不易方。", leadershipLesson: "認準正確方向後堅持長期複利，不因短期波動輕易改變初心。" },
  33: { name: "天山遯", daxiang: "天下有山，遯；君子以遠小人，不惡而嚴。", leadershipLesson: "適時戰略撤退是高級智慧，遠離消耗者時保持體面而堅定的界線。" },
  34: { name: "雷天大壯", daxiang: "雷在天上，大壯；君子以非禮弗履。", leadershipLesson: "氣勢如虹時最忌恃強凌弱或踩紅線，守住規矩方能長壯不折。" },
  35: { name: "火地晉", daxiang: "明出地上，晉；君子以自昭明德。", leadershipLesson: "如旭日晉升之勢，主動亮出專業成果與德行，自然獲貴人重用。" },
  36: { name: "地火明夷", daxiang: "明入地中，明夷；君子以蒞眾，用晦而明。", leadershipLesson: "逆境懷才時收斂鋒芒、內明外晦，保存火種靜待黎明重臨。" },
  37: { name: "風火家人", daxiang: "風自火出，家人；君子以言有物，而行有恆。", leadershipLesson: "治大業先安內部與家庭，說話有實料、做事有恆心即是最強風水。" },
  38: { name: "火澤睽", daxiang: "上火下澤，睽；君子以同而異。", leadershipLesson: "意見分歧時求大方向之同、存細節做法之異，小事可成大事緩議。" },
  39: { name: "水山蹇", daxiang: "山上有水，蹇；君子以反身修德。", leadershipLesson: "前路遇險阻時不硬衝，反求諸己修正策略並向西南貴人求助。" },
  40: { name: "雷水解", daxiang: "雷雨作，解；君子以赦過宥罪。", leadershipLesson: "危機解除後迅速寬容翻頁、輕裝上陣，莫糾纏舊帳錯失新機。" },
  41: { name: "山澤損", daxiang: "山下有澤，損；君子以懲忿窒欲。", leadershipLesson: "主動做減法、克制情緒與過度慾望，捨小利反能換取長遠大益。" },
  42: { name: "風雷益", daxiang: "風雷，益；君子以見善則遷，有過則改。", leadershipLesson: "紅利增長期迅速學習優點、立刻修正錯誤，讓正向複利滾雪球。" },
  43: { name: "澤天夬", daxiang: "澤上於天，夬；君子以施祿及下，居德則忌。", leadershipLesson: "果斷決裂舊問題時須兼顧利益分享，切忌獨斷專行自斷後路。" },
  44: { name: "天風姤", daxiang: "天下有風，姤；后以施命誥四方。", leadershipLesson: "突發邂逅或微弱新訊號不可輕忽，提早設防並清晰宣達原則。" },
  45: { name: "澤地萃", daxiang: "澤上於地，萃；君子以除戎器，戒不虞。", leadershipLesson: "人潮與資金高度聚集時，務必同步做好風控預案以防突發事件。" },
  46: { name: "地風升", daxiang: "地中生木，升；君子以順德，積小以高大。", leadershipLesson: "如大樹破土步步高升，靠每日微小的正確累積成就驚人高度。" },
  47: { name: "澤水困", daxiang: "澤無水，困；君子以致命遂志。", leadershipLesson: "資源枯竭考驗時少說多做、守住核心志向，撐過乾涸期必迎甘霖。" },
  48: { name: "水風井", daxiang: "木上有水，井；君子以勞民勸相。", leadershipLesson: "打造像古井一樣源源不絕的核心專業與服務系統，誰都離不開你。" },
  49: { name: "澤火革", daxiang: "澤中有火，革；君子以治曆明時。", leadershipLesson: "時代轉折點主動變革革新，算準節點與時機出手一舉定乾坤。" },
  50: { name: "火風鼎", daxiang: "木上有火，鼎；君子以正位凝命。", leadershipLesson: "去故取新、穩立核心定位與團隊制度，成就舉足輕重之重器。" },
  51: { name: "震為雷", daxiang: "洊雷，震；君子以恐懼修省。", leadershipLesson: "突發震撼正是警醒升級的契機，冷靜自省反而笑言啞啞化驚為喜。" },
  52: { name: "艮為山", daxiang: "兼山，艮；君子以思不出其位。", leadershipLesson: "該止則止、專注當下本位職責，不越界焦慮即得如山般定力。" },
  53: { name: "風山漸", daxiang: "山上有木，漸；君子以居賢德善俗。", leadershipLesson: "鴻雁漸進有序——按部就班紮根成長，比一夜暴紅更穩更長久。" },
  54: { name: "雷澤歸妹", daxiang: "澤上有雷，歸妹；君子以永終知敝。", leadershipLesson: "合作或關係啟動前先看清長遠終局與隱患，切忌一時衝動結盟。" },
  55: { name: "雷火豐", daxiang: "雷電皆至，豐；君子以折獄致刑。", leadershipLesson: "盛大豐收如日中天，宜果決明斷、同步佈局下一曲線防日中則昃。" },
  56: { name: "火山旅", daxiang: "山上有火，旅；君子以明慎用刑，而不留獄。", leadershipLesson: "處於客場或過渡階段宜靈活輕便、謹慎守禮，速戰速決莫久留。" },
  57: { name: "巽為風", daxiang: "隨風，巽；君子以申命行事。", leadershipLesson: "如春風般柔和反覆溝通滲透，細膩執行比強硬命令更有穿透力。" },
  58: { name: "兌為澤", daxiang: "麗澤，兌；君子以朋友講習。", leadershipLesson: "與高頻夥伴互相切磋交流、共創愉悅價值，自然眾望所歸。" },
  59: { name: "風水渙", daxiang: "風行水上，渙；先王以享於帝立廟。", leadershipLesson: "人心渙散或僵局凍住時，先打破私利壁壘、重新樹立共同願景。" },
  60: { name: "水澤節", daxiang: "澤上有水，節；君子以制數度，議德行。", leadershipLesson: "建立適度財務預算與時間節制，甘節則長通、苦節反難持久。" },
  61: { name: "風澤中孚", daxiang: "澤上有風，中孚；君子以議獄緩死。", leadershipLesson: "發自內心的誠信與透明溝通，能感通最難搞的夥伴與市場。" },
  62: { name: "雷山小過", daxiang: "山上有雷，小過；君子以行過乎恭，喪過乎哀，用過乎儉。", leadershipLesson: "宜做精細小專案、不宜豪賭大事；行事稍偏恭敬節儉最保平安。" },
  63: { name: "水火既濟", daxiang: "水在火上，既濟；君子以思患而豫防之。", leadershipLesson: "大事已成之際最易鬆懈生變，立刻建立維運與預防機制守成。" },
  64: { name: "火水未濟", daxiang: "火在水上，未濟；君子以慎辨物居方。", leadershipLesson: "萬物生生不息的新起點！謹慎分辨各方位置與資源，穩渡最後一哩。" },
};

export interface ZengshanRule {
  id: string;
  title: string;
  sourceBook: string;
  quote: string;
  plainGuide: string;
}

export const ZENGSHAN_BUYI_16_RULES: ZengshanRule[] = [
  { id: "zs-1", title: "用神旺相為本", sourceBook: "《增刪卜易》", quote: "用神旺相，不動亦吉；用神休囚，動而無益。", plainGuide: "先看代表你所問之事的核心「用神」（財問妻財、職問官鬼、學問父母），得月日生扶方有底氣。" },
  { id: "zs-2", title: "月破日沖辨實虛", sourceBook: "《增刪卜易》", quote: "旺相之爻逢日沖為暗動，休囚之爻逢日沖為日破。", plainGuide: "同樣被日辰相沖，強者反被激發暗中加速（暗動），弱者則易臨時破局（日破）。" },
  { id: "zs-3", title: "旬空出空應期法", sourceBook: "《增刪卜易》", quote: "旺空、動空、有生扶之空，待出空填實或沖實之日應驗。", plainGuide: "用神逢旬空未必不成，若是旺相動爻，往往等該地支「出空」或「沖實」那天消息就落地。" },
  { id: "zs-4", title: "動必有因・變為終局", sourceBook: "《卜筮正宗》", quote: "靜爻看本象，動爻看趨勢，變爻定終局。", plainGuide: "動爻代表當下正在發生的轉折力道，其化出的變爻才是這件事最終走向的關鍵答案。" },
  { id: "zs-5", title: "回頭生與回頭克", sourceBook: "《增刪卜易》", quote: "化回頭生如添翼，化回頭克如自傷。", plainGuide: "動爻變出五行生助自己代表越做越順；變出五行反克自己則代表方案執行後易反噬。" },
  { id: "zs-6", title: "進神與退神", sourceBook: "《增刪卜易》", quote: "亥化子、寅化卯、巳化午、申化酉為化進神，勢不可擋。", plainGuide: "化進神代表規模與趨勢持續放大；化退神則代表熱度逐漸遞減，宜見好就收。" },
  { id: "zs-7", title: "六沖卦主速散速決", sourceBook: "《卜筮正宗》", quote: "吉事逢沖恐難久，凶事逢沖反易解。", plainGuide: "求長久合作或感情忌見六沖卦；但若是想擺脫官司、病痛或拖延困境，六沖反而是速解吉象。" },
  { id: "zs-8", title: "六合卦主牽絆與長久", sourceBook: "《卜筮正宗》", quote: "合則綿長穩固，問婚問合大吉，問解脫反主遲滯。", plainGuide: "談長期合約、伴侶關係喜見六合；若問結束糾紛或離職，則須留意手續拖延。" },
  { id: "zs-9", title: "世應生克看主客關係", sourceBook: "《增刪卜易》", quote: "世為己方、應為對方；應生世彼來就我，世生應我須讓步。", plainGuide: "透過世爻與應爻的生克，立刻看清這場談判誰握有主動籌碼、誰更急著成交。" },
  { id: "zs-10", title: "忌神發動須尋通關", sourceBook: "《增刪卜易》", quote: "忌神動克用神，若有原神同動則連續相生、轉禍為福。", plainGuide: "遇阻力（忌神）時別硬碰硬，引入能化解阻力的中間橋樑（原神／第三方資源）即可化險。" },
  { id: "zs-11", title: "伏藏待引出", sourceBook: "《卜筮正宗》", quote: "用神不上卦而伏藏於飛神之下，須待飛神受沖或值日引拔。", plainGuide: "所求之事目前還在檯面下醞釀（伏藏），須等外部契機沖開障礙或關鍵人物引薦才浮現。" },
  { id: "zs-12", title: "獨發與獨靜斷機", sourceBook: "《增刪卜易》", quote: "五爻靜一爻動，成敗盡在獨發；五爻動一爻靜，關鍵繫於獨靜。", plainGuide: "卦中唯一變動或唯一不動的爻位，就是整個局勢最核心的槓桿破口。" },
  { id: "zs-13", title: "三合局凝聚大勢", sourceBook: "《增刪卜易》", quote: "申子辰、亥卯未、寅午戌、巳酉丑成局，力量倍增。", plainGuide: "當動爻與日月湊齊三合五行局，代表多方力量匯聚成不可逆的大趨勢。" },
  { id: "zs-14", title: "入墓待沖開", sourceBook: "《增刪卜易》", quote: "用神入墓如物藏庫，主暫時受困或猶豫，待沖墓之期方開。", plainGuide: "進度暫時被鎖在倉庫或卡在心結裡，逢對沖地支之日／月即會豁然解鎖。" },
  { id: "zs-15", title: "反吟反覆・伏吟呻吟", sourceBook: "《增刪卜易》", quote: "反吟主事多反覆折騰，伏吟主停滯憂慮難舒。", plainGuide: "遇反吟先做好來回修改的心理準備；遇伏吟則切忌硬衝，靜待換月節氣破局。" },
  { id: "zs-16", title: "六神輔象定細節", sourceBook: "《卜筮正宗》", quote: "青龍主喜正財，朱雀主口舌文書，勾陳主田土拖延，騰蛇主驚疑，白虎主剛急，玄武主暗昧。", plainGuide: "六神不單獨定吉凶，但結合用神能精準還原事件發生的風格與防範重點。" },
];

export interface HexagramDeepStructure {
  binary: string;
  number: number;
  name: string;
  daxiang: string;
  leadershipLesson: string;
  oppositeHex: { binary: string; name: string; relation: string } | null; // 錯卦
  inverseHex: { binary: string; name: string; relation: string } | null; // 綜卦
  nuclearHex: { binary: string; name: string; relation: string } | null; // 互卦
}

/** Bottom-to-top 3-bit trigram lookup (standard FuXi / King Wen binary) */
const TRIGRAM_3BIT: Record<string, string> = {
  "111": "乾",
  "000": "坤",
  "100": "震",
  "011": "巽",
  "010": "坎",
  "101": "離",
  "001": "艮",
  "110": "兌",
};

/** Upper(outer) × Lower(inner) trigram -> exact Chinese hexagram name in ICHING_64_DB */
const TRIGRAM_PAIR_TO_NAME: Record<string, string> = {
  乾乾: "乾為天", 坤坤: "坤為地", 坎震: "水雷屯", 艮坎: "山水蒙", 坎乾: "水天需", 乾坎: "天水訟", 坤坎: "地水師", 坎坤: "水地比",
  巽乾: "風天小畜", 乾兌: "天澤履", 坤乾: "地天泰", 乾坤: "天地否", 乾離: "天火同人", 離乾: "火天大有", 坤艮: "地山謙", 震坤: "雷地豫",
  兌震: "澤雷隨", 艮巽: "山風蠱", 坤兌: "地澤臨", 巽坤: "風地觀", 離震: "火雷噬嗑", 艮離: "山火賁", 艮坤: "山地剝", 坤震: "地雷復",
  乾震: "天雷無妄", 艮乾: "山天大畜", 艮震: "山雷頤", 兌巽: "澤風大過", 坎坎: "坎為水", 離離: "離為火", 兌艮: "澤山咸", 震巽: "雷風恆",
  乾艮: "天山遯", 震乾: "雷天大壯", 離坤: "火地晉", 坤離: "地火明夷", 巽離: "風火家人", 離兌: "火澤睽", 坎艮: "水山蹇", 震坎: "雷水解",
  艮兌: "山澤損", 巽震: "風雷益", 兌乾: "澤天夬", 乾巽: "天風姤", 兌坤: "澤地萃", 坤巽: "地風升", 兌坎: "澤水困", 坎巽: "水風井",
  兌離: "澤火革", 離巽: "火風鼎", 震震: "震為雷", 艮艮: "艮為山", 巽艮: "風山漸", 震兌: "雷澤歸妹", 震離: "雷火豐", 離艮: "火山旅",
  巽巽: "巽為風", 兌兌: "兌為澤", 巽坎: "風水渙", 坎兌: "水澤節", 巽兌: "風澤中孚", 震艮: "雷山小過", 坎離: "水火既濟", 離坎: "火水未濟",
};

function resolveHexByBinary(bin: string) {
  const lower = TRIGRAM_3BIT[bin.slice(0, 3)];
  const upper = TRIGRAM_3BIT[bin.slice(3, 6)];
  if (!lower || !upper) return null;
  const name = TRIGRAM_PAIR_TO_NAME[`${upper}${lower}`];
  return name ? ICHING_64_DB[name] || null : null;
}

/**
 * Compute authentic I-Ching structural transformations (錯卦 / 綜卦 / 互卦) & 《大象傳》
 * from a 6-bit bottom-to-top binary string (e.g. "111111" = 乾為天).
 */
export function analyzeHexagramStructure(binary: string): HexagramDeepStructure | null {
  const clean = (binary || "").trim();
  if (clean.length !== 6 || !/^[01]{6}$/.test(clean)) return null;

  const base = resolveHexByBinary(clean);
  if (!base) return null;

  // 錯卦 (Opposite / Pangtong): flip every line 0<->1
  const oppBin = clean
    .split("")
    .map((b) => (b === "1" ? "0" : "1"))
    .join("");
  // 綜卦 (Inverse / Fudui): reverse bottom-to-top order
  const invBin = clean.split("").reverse().join("");
  // 互卦 (Nuclear): lines 2,3,4 as lower trigram + lines 3,4,5 as upper trigram (0-indexed: 1,2,3 + 2,3,4)
  const nucBin = `${clean[1]}${clean[2]}${clean[3]}${clean[2]}${clean[3]}${clean[4]}`;

  const dx = ZHOUYI_DAXIANG_64_DB[base.kingWen];
  const opp = resolveHexByBinary(oppBin);
  const inv = resolveHexByBinary(invBin);
  const nuc = resolveHexByBinary(nucBin);

  return {
    binary: clean,
    number: base.kingWen,
    name: base.name,
    daxiang: dx?.daxiang || base.xiangZhuan,
    leadershipLesson: dx?.leadershipLesson || base.decisionAdvice,
    oppositeHex: opp
      ? { binary: oppBin, name: opp.name, relation: "錯卦（對立鏡像・反面盲點）" }
      : null,
    inverseHex: inv
      ? { binary: invBin, name: inv.name, relation: "綜卦（換位思考・對方視角）" }
      : null,
    nuclearHex: nuc
      ? { binary: nucBin, name: nuc.name, relation: "互卦（內核演化・中段過程）" }
      : null,
  };
}

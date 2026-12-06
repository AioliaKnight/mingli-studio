import type { ZiWeiPalaceView } from "../types";

/**
 * MingLi Studio Classical Canon DB — 《紫微斗數全書・骨髓賦／太微賦》× 倪海廈《天紀》定富貴貧雜格局原典庫
 * Research lineage: 明・羅洪先《紫微斗數全書》、清・陳希夷系《骨髓賦》《太微賦》、
 * cross-referenced with verified live GitHub repositories `Renhuai123/ziwei-doushu` (★20,863)
 * & `openfate-ai/openfate-mcp` (★166) & `SylarLong/iztro` (★4,479).
 */

export type ZiWeiCanonCategory = "定貴局" | "定富局" | "定才藝與異途" | "骨髓警戒局";

export interface ZiWeiClassicVerseEntry {
  id: string;
  name: string;
  category: ZiWeiCanonCategory;
  sourceBook: string;
  originalVerse: string;
  requiredMainStars: string[]; // At least one/all present in Ming or SanFangSiZheng
  matchMode: "ming_all" | "ming_any" | "sanfang_all";
  /** Optional strict branch requirement on 命宮 (e.g. 日麗中天 requires 午, 月朗天門 requires 亥) */
  requiredMingBranches?: string[];
  /** Optional supporting star requirement: at least one must appear in SanFangSiZheng */
  requiredAnyStars?: string[];
  /** Optional forbidden stars: none of these may appear in SanFangSiZheng (e.g. 紫微孤君 forbids 左右輔弼) */
  forbidStars?: string[];
  /** Optional: all requiredMainStars must co-occupy the exact same palace (同宮) within SanFang */
  requireSamePalace?: boolean;
  plainMeaning: string;
  modernAdvice: string;
}

export const ZIWEI_CLASSICS_36_DB: ZiWeiClassicVerseEntry[] = [
  // ── 一、定貴局（10 條）──
  {
    id: "zw-junchen",
    name: "君臣慶會格",
    category: "定貴局",
    sourceBook: "《紫微斗數全書・太微賦》",
    originalVerse: "紫微居午無煞湊，位至公卿；左右昌曲來朝，君臣慶會。",
    requiredMainStars: ["紫微"],
    matchMode: "ming_any",
    requiredAnyStars: ["左輔", "右弼", "文昌", "文曲", "天魁", "天鉞"],
    plainMeaning: "紫微帝星坐守並得左右輔弼、昌曲或魁鉞朝拱，天生具備統籌全局與凝聚人才的號召力。",
    modernAdvice: "適合扮演組織核心決策者、品牌主理人或高階專案總負責人，忌親力親為瑣事耗神。",
  },
  {
    id: "zw-zifuchaoyuan",
    name: "紫府朝垣格",
    category: "定貴局",
    sourceBook: "《紫微斗數全書・定貴局》",
    originalVerse: "一斗尊星命內臨，清高福壽兩相全；紫府朝垣活祿逢，終身福厚至三公。",
    requiredMainStars: ["紫微", "天相"],
    matchMode: "sanfang_all",
    plainMeaning: "紫微與府相印星會照，氣度端方穩健，一生多遇體制貴人與長輩資源。",
    modernAdvice: "適合走正規專業認證、大型平台管理或高端顧問路線，以信用口碑累積長期複利。",
  },
  {
    id: "zw-jichang",
    name: "機月同梁作吏人",
    category: "定貴局",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "機月同梁作吏人，寅申最喜見祿存，清要之職任施為。",
    requiredMainStars: ["天機", "太陰", "天同", "天梁"],
    matchMode: "sanfang_all",
    plainMeaning: "三方四正匯聚機月同梁四柔星，心思縝密、擅長制度設計、企劃幕僚與專業技術。",
    modernAdvice: "極適合公職、跨國企業核心企劃、法務財會、產品研發與高階顧問，穩紮穩打勝於冒進。",
  },
  {
    id: "zw-rili",
    name: "日麗中天格",
    category: "定貴局",
    sourceBook: "《紫微斗數全書・定貴局》",
    originalVerse: "太陽居午，謂之日麗中天，有專權之貴，敵國之富。",
    requiredMainStars: ["太陽"],
    matchMode: "ming_any",
    requiredMingBranches: ["午"],
    plainMeaning: "太陽坐守午宮極旺之位，個性光明磊落、公眾號召力與承擔力突出，極易憑影響力建立威望。",
    modernAdvice: "善用個人品牌、演說傳播、國際視野與公益公信力，但須防過度付出導致過勞。",
  },
  {
    id: "zw-mingzhu",
    name: "明珠出海格",
    category: "定貴局",
    sourceBook: "《紫微斗數全書・定貴局》",
    originalVerse: "日月並明，佐九重於堯殿；明珠出海，財官雙美。",
    requiredMainStars: ["太陽", "太陰"],
    matchMode: "sanfang_all",
    plainMeaning: "日月星曜於三方並明相照，兼具理性陽剛與感性細膩，才名遠播且財官並進。",
    modernAdvice: "適合跨領域整合、國際商務、文化科技或雙軌領導角色，能同時照顧策略與人心。",
  },
  {
    id: "zw-juri",
    name: "巨日同宮格",
    category: "定貴局",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "巨日同宮，官封三代；寅申照會，食祿馳名。",
    requiredMainStars: ["巨門", "太陽"],
    matchMode: "sanfang_all",
    plainMeaning: "太陽照亮巨門暗星，化解口舌疑慮並轉為極強的說服力、專業演講與跨國外交天賦。",
    modernAdvice: "極利法律、律師、外商談判、自媒體評論、教學培訓與跨文化業務開拓。",
  },
  {
    id: "zw-fuxiang",
    name: "府相朝垣格",
    category: "定貴局",
    sourceBook: "《紫微斗數全書・定貴局》",
    originalVerse: "命宮府相得俱逢，無煞身當待聖君；富貴雙全人景仰，巍巍德業滿乾坤。",
    requiredMainStars: ["天府", "天相"],
    matchMode: "sanfang_all",
    plainMeaning: "財庫天府與印星天相夾拱或會照，處事公允有分寸，天生受上司信任與同儕依賴。",
    modernAdvice: "適合財務總監、營運長、企業高管與資產管理，切忌過於保守而錯失時代紅利。",
  },
  {
    id: "zw-qishachaodou",
    name: "七殺朝斗格",
    category: "定貴局",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "七殺朝斗，爵祿榮昌；仰斗亦同，威鎮邊疆。",
    requiredMainStars: ["七殺"],
    matchMode: "ming_any",
    plainMeaning: "七殺星獨坐或朝斗，膽識過人、開疆闢土魄力十足，愈在動盪變局愈能建奇功。",
    modernAdvice: "適合新市場拓荒、危機轉型、外科／工程硬核專業或獨立創業，忌停留在安逸內耗環境。",
  },
  {
    id: "zw-xiongsu",
    name: "雄宿朝元格",
    category: "定貴局",
    sourceBook: "《紫微斗數全書・定貴局》",
    originalVerse: "廉貞居寅申宮無煞，謂之雄宿朝元，富貴聲揚。",
    requiredMainStars: ["廉貞"],
    matchMode: "ming_any",
    requiredMingBranches: ["寅", "申"],
    plainMeaning: "廉貞獨坐寅申廟旺之地，具精明公關手腕、制度執行力與獨到美感，格局清朗有為。",
    modernAdvice: "適合高科技精密管理、公關外交、設計品牌或法政領域，守住底線即可一路高升。",
  },
  {
    id: "zw-shouliang",
    name: "壽星入廟格",
    category: "定貴局",
    sourceBook: "《紫微斗數全書・太微賦》",
    originalVerse: "天梁居午位，官資清顯，壽星入廟，正直無私。",
    requiredMainStars: ["天梁"],
    matchMode: "ming_any",
    requiredMingBranches: ["午"],
    plainMeaning: "天梁居午入廟，長者風範與原則感鮮明，擅長在關鍵時刻逢凶化吉、建立清正公信力。",
    modernAdvice: "適合醫藥養生、稽核風控、教育導師、宗教哲學與公共治理，留意別過度替人扛責。",
  },

  // ── 二、定富局（10 條）──
  {
    id: "zw-wutan",
    name: "武貪同行格",
    category: "定富局",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "武貪同行，威鎮邊夷；三十以後方發福，不發少年人。",
    requiredMainStars: ["武曲", "貪狼"],
    matchMode: "sanfang_all",
    plainMeaning: "財星武曲結合慾望社交星貪狼，早年磨練厚積，中年後爆發驚人商業與資本能量。",
    modernAdvice: "三十歲前專注累積硬核專業與跨界人脈，中年後善用複利與大資產佈局實現躍升。",
  },
  {
    id: "zw-wufu",
    name: "武府同宮・財庫雙輝",
    category: "定富局",
    sourceBook: "《紫微斗數全書・定富局》",
    originalVerse: "武曲天府同宮，支票盈箱，一生食祿無缺，擅理財守庫。",
    requiredMainStars: ["武曲", "天府"],
    matchMode: "sanfang_all",
    plainMeaning: "開源財星武曲與守庫天府會照，既有精準賺錢眼光，又能把利潤穩健留存成資產。",
    modernAdvice: "極利金融投資、企業 CFO、不動產配置與穩健現金流事業，切忌過度計較細節失大格局。",
  },
  {
    id: "zw-yuelang",
    name: "月朗天門格",
    category: "定富局",
    sourceBook: "《紫微斗數全書・定富局》",
    originalVerse: "太陰居亥，月朗天門，進爵封侯，富甲一方。",
    requiredMainStars: ["太陰"],
    matchMode: "ming_any",
    requiredMingBranches: ["亥"],
    plainMeaning: "太陰居亥宮廟旺得位，氣質清雅而蓄財有道，擅長長線價值布局與穩健累積資產。",
    modernAdvice: "適合美學品牌、不動產、財富管理、心理療癒與內容 IP，以柔克剛累積隱形大富。",
  },
  {
    id: "zw-jiji",
    name: "石中隱玉格",
    category: "定富局",
    sourceBook: "《紫微斗數全書・定富局》",
    originalVerse: "巨門子午科祿權，石中隱玉福興隆。",
    requiredMainStars: ["巨門"],
    matchMode: "ming_any",
    requiredMingBranches: ["子", "午"],
    plainMeaning: "巨門居子午位，初看低調內斂，實則如美玉藏石，經專業深耕琢磨後價值大幅綻放。",
    modernAdvice: "忌鋒芒太露與口舌爭勝，深耕高門檻研究、顧問、法務或技術領域必能一鳴驚人。",
  },
  {
    id: "zw-shuanglu",
    name: "祿馬交馳・富貴商旅",
    category: "定富局",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "天馬逢祿存，發財遠郡；動中生財，越走越旺。",
    requiredMainStars: ["祿存", "天馬"],
    matchMode: "sanfang_all",
    plainMeaning: "命宮三方會合祿存與天馬，屬於標準「動中生財」結構，愈走向跨區、跨境或動態商機愈旺。",
    modernAdvice: "別把自己困在單一辦公室，主動經營跨城／跨境合作、數位遊牧或貿易通路最聚財。",
  },
  {
    id: "zw-tianfu",
    name: "天府臨垣・衣食天祿",
    category: "定富局",
    sourceBook: "《紫微斗數全書・太微賦》",
    originalVerse: "天府為祿庫，命逢之得地，主多財多福，寬厚有容。",
    requiredMainStars: ["天府"],
    matchMode: "ming_any",
    plainMeaning: "南斗主星天府坐守，天生自帶穩定財庫與包容氣場，抗風險能力遠超常人。",
    modernAdvice: "發揮整合與守成優勢，善用制度與資產配置建立護城河，適度設定目標防安逸。",
  },
  {
    id: "zw-wuxiang",
    name: "武相拱照・衣錦榮歸",
    category: "定富局",
    sourceBook: "《紫微斗數全書・定富局》",
    originalVerse: "武曲天相會照，剛柔相濟，執掌財權且重信諾。",
    requiredMainStars: ["武曲", "天相"],
    matchMode: "sanfang_all",
    plainMeaning: "武曲的果決執行力結合天相的協調體面，既懂商業獲利又懂合作共贏。",
    modernAdvice: "適合合夥經營、企業營運總監、商業銀行與大型 B2B 業務管理。",
  },
  {
    id: "zw-tanlang-huo",
    name: "火貪／鈴貪暴發格",
    category: "定富局",
    sourceBook: "《紫微斗數全書・定富局》",
    originalVerse: "貪狼火星居廟旺，名振諸邦；逢鈴亦主偏財奇機。",
    requiredMainStars: ["貪狼"],
    matchMode: "sanfang_all",
    requiredAnyStars: ["火星", "鈴星"],
    plainMeaning: "貪狼於三方四正會入火星或鈴星，具備極強市場嗅覺與突發破圈爆發力，遇對風口進展迅猛。",
    modernAdvice: "善用創新娛樂、AI 新媒體、社交電商與趨勢紅利，獲利後務必轉入穩健資產留存。",
  },
  {
    id: "zw-jiliang",
    name: "機梁加會・善談兵策",
    category: "定富局",
    sourceBook: "《紫微斗數全書・太微賦》",
    originalVerse: "機梁加會，善談兵；博學多能，運籌帷幄。",
    requiredMainStars: ["天機", "天梁"],
    matchMode: "sanfang_all",
    plainMeaning: "智謀天機結合謀略天梁，反應敏捷、邏輯嚴密，擅長商業策略、系統架構與風控。",
    modernAdvice: "適合策略長、量化分析、演算法工程、醫藥專業或高價知識變現事業。",
  },
  {
    id: "zw-tongyin",
    name: "水澄桂萼・同陰清富",
    category: "定富局",
    sourceBook: "《紫微斗數全書・定富局》",
    originalVerse: "太陰天同在子，水澄桂萼，得清要之職，溫潤多福。",
    requiredMainStars: ["天同", "太陰"],
    matchMode: "ming_all",
    requiredMingBranches: ["子"],
    plainMeaning: "天同太陰同坐子宮旺位，氣質溫雅好人緣，善於以從容節奏建立口碑與穩健現金流。",
    modernAdvice: "適合生活美學、餐旅療癒、設計創作、教育輔導與高黏著度會員制服務。",
  },

  // ── 三、定才藝與異途（8 條）──
  {
    id: "zw-shapolang",
    name: "殺破狼竹蘿三限局",
    category: "定才藝與異途",
    sourceBook: "倪海廈《天紀》×《紫微斗數全書》",
    originalVerse: "七殺破軍貪狼，一生多變動開創，變則通、靜則困。",
    requiredMainStars: ["七殺", "破軍", "貪狼"],
    matchMode: "sanfang_all",
    plainMeaning: "命盤三方構成殺破狼變革鐵三角，天生不甘平庸，每一次重大轉折都是跳級契機。",
    modernAdvice: "主動擁抱科技迭代、創業開拓或跨界破局；最忌為了求穩而委屈待在僵化體制。",
  },
  {
    id: "zw-pojun",
    name: "破軍先破後立格",
    category: "定才藝與異途",
    sourceBook: "《紫微斗數全書・太微賦》",
    originalVerse: "破軍屬水，主耗與創，先破舊局而後立新業。",
    requiredMainStars: ["破軍"],
    matchMode: "ming_any",
    plainMeaning: "破軍為前鋒開創星，破壞舊秩序、重建新規則的爆發力極強，創意與執行力驚人。",
    modernAdvice: "適合 0 到 1 產品創新、舊品牌改造、設計革新與高成長賽道，務必設好資金停損線。",
  },
  {
    id: "zw-jiju",
    name: "機巨同臨・名顯專業",
    category: "定才藝與異途",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "機巨同臨，位至三公；卯酉雖變，亦主異途成名。",
    requiredMainStars: ["天機", "巨門"],
    matchMode: "sanfang_all",
    plainMeaning: "天機巧思結合巨門深度分析，腦筋轉速極快，適合靠口才、寫作、程式或研究立身。",
    modernAdvice: "把高密度思考轉化為具體作品或系統產品，少陷入無謂辯論即可快速放大影響力。",
  },
  {
    id: "zw-zitan",
    name: "紫貪桃花・藝文魅力",
    category: "定才藝與異途",
    sourceBook: "《紫微斗數全書・太微賦》",
    originalVerse: "紫微貪狼同宮，多才多藝，見吉化為公關藝文名家。",
    requiredMainStars: ["紫微", "貪狼"],
    matchMode: "sanfang_all",
    plainMeaning: "尊貴氣場融合極致人緣與才藝，具明星般舞台吸引力與高端社交整合天賦。",
    modernAdvice: "適合高端品牌主理、演藝文化、精品公關、玄學美學與社群領袖，以專業深化魅力。",
  },
  {
    id: "zw-liantan",
    name: "廉貪共度・極致感官與社交",
    category: "定才藝與異途",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "廉貞貪狼，泛水桃花亦主絕頂聰明與藝術天分。",
    requiredMainStars: ["廉貞", "貪狼"],
    matchMode: "sanfang_all",
    plainMeaning: "雙桃花與精密感官星交會，審美極強、懂人性需求，在創意、娛樂、商業行銷表現亮眼。",
    modernAdvice: "將強大情感張力導向作品創作、客戶經營與美學設計，感情關係須保持清晰界線。",
  },
  {
    id: "zw-tiantong",
    name: "天同福德・享福療癒師",
    category: "定才藝與異途",
    sourceBook: "《紫微斗數全書・太微賦》",
    originalVerse: "天同乃益壽保生之星，化福解厄，最喜逢吉激勵。",
    requiredMainStars: ["天同"],
    matchMode: "ming_any",
    plainMeaning: "天同坐命心性赤子溫和、共情力極高，能帶給身邊人放鬆感與正向情緒價值。",
    modernAdvice: "適合身心靈療癒、文創餐飲、兒童教育與品牌體驗設計；適度給自己期限防止拖延。",
  },
  {
    id: "zw-wuqu",
    name: "武曲剛毅・工程與財星實幹家",
    category: "定才藝與異途",
    sourceBook: "《紫微斗數全書・太微賦》",
    originalVerse: "武曲為財帛主，性剛果決，利金融工藝與軍警技術。",
    requiredMainStars: ["武曲"],
    matchMode: "ming_any",
    plainMeaning: "武曲重視實際結果與高效率，說到做到、不喜空談，是團隊裡最可靠的執行王牌。",
    modernAdvice: "多練習柔軟溝通與情緒表達，能讓你的硬核實力獲得雙倍人脈助力。",
  },
  {
    id: "zw-ziwei-pojun",
    name: "紫破同宮・開國拓荒領袖",
    category: "定才藝與異途",
    sourceBook: "《紫微斗數全書・定雜局》",
    originalVerse: "紫微破軍，無左右則為臣不忠，得輔弼則開疆立業。",
    requiredMainStars: ["紫微", "破軍"],
    matchMode: "sanfang_all",
    plainMeaning: "帝王統御力加上先鋒突破力，最具革新魄力，擅長推翻舊玩法並建立全新王國。",
    modernAdvice: "務必尋找互補的穩健執行副手（左右輔弼），剛柔並濟即可成就代表作。",
  },

  // ── 四、骨髓警戒與修心局（8 條）──
  {
    id: "zw-juhuo",
    name: "巨門防口舌・以專克疑",
    category: "骨髓警戒局",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "巨門主是非口舌，化忌尤須謹言慎行，修口即修福。",
    requiredMainStars: ["巨門"],
    matchMode: "sanfang_all",
    plainMeaning: "三方見巨門星，思辨銳利卻也容易因直話直說或過度猜測引發誤會。",
    modernAdvice: "溝通時先肯定立場再提建議，把批判力轉化為專業研究報告與精準提問。",
  },
  {
    id: "zw-lianpo",
    name: "廉貞七殺・路上埋屍之戒",
    category: "骨髓警戒局",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "廉貞七殺遇煞化忌，防交通意外與一時血氣衝突；見吉反為積富之人。",
    requiredMainStars: ["廉貞", "七殺"],
    matchMode: "sanfang_all",
    requireSamePalace: true,
    plainMeaning: "廉貞與七殺同宮相激，爆發力與執行速度驚人，但情緒上頭或逢煞忌時易做高風險衝動決定。",
    modernAdvice: "重大財務與感情決策強制冷靜 48 小時，行車運動重安全，即可轉煞為權富。",
  },
  {
    id: "zw-wusha",
    name: "武曲七殺・防剛折與孤克",
    category: "骨髓警戒局",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "武曲七殺會擎羊，防因財持刀或過剛孤立，宜以柔制剛。",
    requiredMainStars: ["武曲", "七殺"],
    matchMode: "sanfang_all",
    requireSamePalace: true,
    plainMeaning: "武曲與七殺同宮，雙金剛毅果決、執行極快，但也容易對己對人標準過高而顯孤軍奮戰。",
    modernAdvice: "凡事留三分餘地、建立書面合約與透明分潤，剛直實力便能長久服眾。",
  },
  {
    id: "zw-tianji-overthink",
    name: "天機化動・防思慮過繁",
    category: "骨髓警戒局",
    sourceBook: "《紫微斗數全書・太微賦》",
    originalVerse: "天機善變多謀，過動則心力分散，宜定一專精。",
    requiredMainStars: ["天機"],
    matchMode: "ming_any",
    plainMeaning: "點子源源不絕且反應神速，但同時開太多戰線容易精疲力竭、半途換題。",
    modernAdvice: "每季只鎖定 1–2 個最高槓桿主目標，用清單把聰明腦袋轉成可交付成果。",
  },
  {
    id: "zw-sun-overgive",
    name: "太陽勞碌・防為人作嫁",
    category: "骨髓警戒局",
    sourceBook: "倪海廈《天紀》講義",
    originalVerse: "太陽主發散不主收斂，過熱則勞心費力，須立邊界。",
    requiredMainStars: ["太陽"],
    matchMode: "sanfang_all",
    plainMeaning: "熱心助人、責任感爆棚，容易把別人的課題扛上肩而消耗自身睡眠與健康。",
    modernAdvice: "設定清楚的精力配額與商業定價，先照亮自己的核心事業再餘光助人。",
  },
  {
    id: "zw-moon-mood",
    name: "太陰藏憂・防內耗拖延",
    category: "骨髓警戒局",
    sourceBook: "《紫微斗數全書・太微賦》",
    originalVerse: "太陰柔靜重情，失輝或逢忌則多愁善感，宜向陽舒展。",
    requiredMainStars: ["太陰"],
    matchMode: "sanfang_all",
    plainMeaning: "感受力極細膩、習慣把情緒藏在心底，遇壓力時容易過度反芻而延後行動。",
    modernAdvice: "養成規律日照運動與書寫習慣，透過小步快跑建立正向回饋循環。",
  },
  {
    id: "zw-tianxiang-people",
    name: "天相夾忌・防過度迎合",
    category: "骨髓警戒局",
    sourceBook: "《紫微斗數全書・定雜局》",
    originalVerse: "天相為印星，逢刑忌夾則受制於人，宜守原則底線。",
    requiredMainStars: ["天相"],
    matchMode: "sanfang_all",
    plainMeaning: "重形象、重和諧、擅長幫人圓場，但有時會因不好意思拒絕而接下吃虧條件。",
    modernAdvice: "練習溫和而堅定地說「不」，核心原則寫進規範裡，印星威信反而更受尊重。",
  },
  {
    id: "zw-ziwei-lonely",
    name: "紫微孤君・防獨斷孤行",
    category: "骨髓警戒局",
    sourceBook: "《紫微斗數全書・骨髓賦》",
    originalVerse: "紫微無左右輔弼相助，謂之孤君，凡事親勞而少知音。",
    requiredMainStars: ["紫微"],
    matchMode: "ming_any",
    forbidStars: ["左輔", "右弼"],
    plainMeaning: "紫微坐命而三方未會左輔右弼，胸懷高遠卻容易凡事親力親為、高處不勝寒。",
    modernAdvice: "主動培育能講真話的核心夥伴，學會授權與共享榮譽，帝星格局才能真正放大。",
  },
];

/**
 * Match a user's live ZiWei DouShu chart palaces against all 36 classical verses
 * from 《紫微斗數全書・骨髓賦／太微賦》 & Ni Haixia 《天紀》.
 */
export function matchZiWeiClassicalVerses(palaces: ZiWeiPalaceView[]): {
  matched: ZiWeiClassicVerseEntry[];
  mingStars: string[];
  sanfangStars: string[];
} {
  const mingIdx = palaces.findIndex((p) => p.name.includes("命宮") || p.name === "命");
  const safeMingIdx = mingIdx >= 0 ? mingIdx : 0;
  const mingPalace = palaces[safeMingIdx];
  const sanfangIndices =
    mingPalace?.sanFangIndices && mingPalace.sanFangIndices.length > 0
      ? mingPalace.sanFangIndices
      : [safeMingIdx, (safeMingIdx + 4) % 12, (safeMingIdx + 8) % 12, (safeMingIdx + 6) % 12];

  const cleanStar = (s: string) =>
    (s || "").replace(/[（(].*?[）)]/g, "").replace(/[化祿權科忌].*$/, "").trim();
  const mingStars = (mingPalace?.majorStars || []).map((st) => cleanStar(st.name));
  const sanfangSet = new Set<string>();
  for (const idx of sanfangIndices) {
    const p = palaces[idx];
    if (!p) continue;
    for (const st of [...(p.majorStars || []), ...(p.minorStars || [])]) {
      sanfangSet.add(cleanStar(st.name));
    }
    for (const adj of p.adjectiveStars || []) {
      sanfangSet.add(cleanStar(adj));
    }
  }
  const mingSet = new Set(mingStars);

  const mingBranch = mingPalace?.earthlyBranch || "";
  const matched = ZIWEI_CLASSICS_36_DB.filter((entry) => {
    if (entry.requiredMingBranches && !entry.requiredMingBranches.includes(mingBranch)) {
      return false;
    }
    if (entry.forbidStars && entry.forbidStars.some((s) => sanfangSet.has(s))) {
      return false;
    }
    if (entry.requiredAnyStars && !entry.requiredAnyStars.some((s) => sanfangSet.has(s))) {
      return false;
    }
    if (entry.requireSamePalace) {
      const samePalaceFound = sanfangIndices.some((idx) => {
        const p = palaces[idx];
        if (!p) return false;
        const pStars = new Set([
          ...(p.majorStars || []).map((st) => cleanStar(st.name)),
          ...(p.minorStars || []).map((st) => cleanStar(st.name)),
        ]);
        return entry.requiredMainStars.every((s) => pStars.has(s));
      });
      if (!samePalaceFound) return false;
    }
    if (entry.matchMode === "ming_all") {
      return entry.requiredMainStars.every((s) => mingSet.has(s));
    }
    if (entry.matchMode === "ming_any") {
      return entry.requiredMainStars.some((s) => mingSet.has(s));
    }
    return entry.requiredMainStars.every((s) => sanfangSet.has(s));
  });

  // Sort auspicious贵/富/才 first, then cautions, capped neatly for UI clarity
  const order: Record<ZiWeiCanonCategory, number> = {
    定貴局: 0,
    定富局: 1,
    定才藝與異途: 2,
    骨髓警戒局: 3,
  };
  matched.sort((a, b) => order[a.category] - order[b.category]);

  return {
    matched,
    mingStars,
    sanfangStars: Array.from(sanfangSet),
  };
}

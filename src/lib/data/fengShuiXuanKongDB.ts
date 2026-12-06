/**
 * 下元九運（2024–2043）玄空飛星・二十四山坐向・流月紫白雙星交會・陽宅六域佈局資料庫
 *
 * 典籍依據：
 * - 《沈氏玄空學》（沈竹礽）下元九運二十四山盤局與分金兼度（正線／兼向／空亡警戒）
 * - 《紫白訣》流年×流月雙星交會斷語（子午卯酉八白起、辰戌丑未五黃起、寅申巳亥二黑起，逐月逆飛）
 * - 《八宅明鏡》× 現代陽宅六域（大門、主臥、書房、財位、廚房、靜心角）實務化解
 */

export type Direction8 = "正北" | "東北" | "正東" | "東南" | "正南" | "西南" | "正西" | "西北";
export type Palace9Dir = Direction8 | "中宮";

export interface Period9MountainEntry {
  mountain: string;
  opposite: string;
  dir: Direction8;
  element: "木" | "火" | "土" | "金" | "水";
  yuanLong: "地元龍" | "天元龍" | "人元龍";
  period9Pattern: "雙星會向（財氣當令）" | "雙星會坐（丁氣當令）" | "父母三般／全局合十" | "收山出煞（動靜分明）";
  verdictTier: "旺局" | "中吉" | "須調";
  spatialFocus: string;
  wealthActivation: string;
  remedyNote: string;
  classicalQuote: string;
}

export interface MonthlyFlyingStarPalace {
  direction: Palace9Dir;
  starNum: number;
  starName: string;
  shortName: string;
  element: "水" | "土" | "木" | "金" | "火";
  nature: "當令旺星" | "吉星" | "退氣平星" | "凶煞須靜";
}

export interface MonthlyFlyingStarChart {
  year: number;
  solarMonthLabel: string; // e.g. "辰月（清明後）"
  centerStar: number;
  centerStarName: string;
  palaces: MonthlyFlyingStarPalace[];
  byDirection: Record<Palace9Dir, MonthlyFlyingStarPalace>;
}

export interface StarComboVerdict {
  pairKey: string;
  title: string;
  tier: "大吉疊旺" | "中吉順遂" | "平勢漸進" | "煞疊須化";
  classicalHint: string;
  plainAdvice: string;
  remedy: string;
}

export interface DegreePrecisionReadout {
  offsetFromCenter: number; // -7.5 ~ +7.5
  status: "正線下卦" | "兼向替卦" | "小空亡臨界" | "大空亡警戒";
  tone: "jade" | "gold" | "cinnabar";
  summary: string;
  actionTip: string;
}

export interface SixRoomAdvice {
  id: "door" | "bedroom" | "study" | "wealth" | "kitchen" | "sanctuary";
  roomName: string;
  focusTag: string;
  recommendedDir: Direction8;
  avoidDir: Direction8;
  status: "優先催旺" | "穩中求進" | "重點避煞";
  verdict: string;
  actionSteps: string;
  materialPalette: string;
}

const STAR_META: Record<
  number,
  { name: string; shortName: string; element: "水" | "土" | "木" | "金" | "火"; nature: MonthlyFlyingStarPalace["nature"] }
> = {
  1: { name: "一白貪狼（未來生氣・人緣桃花）", shortName: "一白", element: "水", nature: "當令旺星" },
  2: { name: "二黑巨門（病符土煞・宜靜養）", shortName: "二黑", element: "土", nature: "凶煞須靜" },
  3: { name: "三碧祿存（是非口舌・木氣躁）", shortName: "三碧", element: "木", nature: "凶煞須靜" },
  4: { name: "四綠文曲（文昌策劃・利學業）", shortName: "四綠", element: "木", nature: "吉星" },
  5: { name: "五黃廉貞（正關大煞・忌動土）", shortName: "五黃", element: "土", nature: "凶煞須靜" },
  6: { name: "六白武曲（偏財權威・貴人助）", shortName: "六白", element: "金", nature: "吉星" },
  7: { name: "七赤破軍（肅殺口舌・防破耗）", shortName: "七赤", element: "金", nature: "退氣平星" },
  8: { name: "八白左輔（正財置產・穩健財）", shortName: "八白", element: "土", nature: "吉星" },
  9: { name: "九紫右弼（九運當令・喜慶旺財）", shortName: "九紫", element: "火", nature: "當令旺星" },
};

/** 洛書九宮順飛順序（中→西北→正西→東北→正南→正北→西南→正東→東南） */
const LOSHU_FLIGHT_DIRS: Palace9Dir[] = [
  "中宮",
  "西北",
  "正西",
  "東北",
  "正南",
  "正北",
  "西南",
  "正東",
  "東南",
];

/** 下元九運（2024–2043）二十四山原典速查庫（面向／坐山皆可實查） */
export const PERIOD9_24_MOUNTAIN_DB: Record<string, Period9MountainEntry> = {
  壬: {
    mountain: "壬",
    opposite: "丙",
    dir: "正北",
    element: "水",
    yuanLong: "地元龍",
    period9Pattern: "雙星會向（財氣當令）",
    verdictTier: "旺局",
    spatialFocus: "九運坐丙向壬或向壬納水，向首聚九紫雙旺星，極利客廳明堂開闊與商業現金流。",
    wealthActivation: "正北明堂宜保持清朗流動，置溫潤循環水景或藍黑系地毯引氣入宅。",
    remedyNote: "後方（正南丙位）宜見實牆穩靠，避免開過大落地窗導致背後洩氣。",
    classicalQuote: "九運雙星會向，前面有水有明堂，發財最速。",
  },
  子: {
    mountain: "子",
    opposite: "午",
    dir: "正北",
    element: "水",
    yuanLong: "天元龍",
    period9Pattern: "雙星會坐（丁氣當令）",
    verdictTier: "旺局",
    spatialFocus: "子午天元正線，九運坐北朝南最得「離火正明」之勢，人丁健康與名望兼具。",
    wealthActivation: "子位宜穩重厚實，午向宜採光明亮，書房或會客區納正南暖光能顯著提升決策魄力。",
    remedyNote: "切忌子午騎線偏出 3° 以上入壬癸雜氣，正線最能保宅運長青。",
    classicalQuote: "子午卯酉天元龍，得當令正氣則聲名遠播。",
  },
  癸: {
    mountain: "癸",
    opposite: "丁",
    dir: "正北",
    element: "水",
    yuanLong: "人元龍",
    period9Pattern: "雙星會坐（丁氣當令）",
    verdictTier: "旺局",
    spatialFocus: "丁癸人元交會，利文化創意、教育諮詢、女性領導與家族人緣凝聚。",
    wealthActivation: "正北癸方置常綠圓葉植栽或木質收納櫃，水木相生穩固隱性貴人緣。",
    remedyNote: "室內燈光宜採暖白 3500K–4000K，平衡北方陰水寒氣。",
    classicalQuote: "丁癸相照，文雅生輝，靜中聚福。",
  },
  丑: {
    mountain: "丑",
    opposite: "未",
    dir: "東北",
    element: "土",
    yuanLong: "地元龍",
    period9Pattern: "父母三般／全局合十",
    verdictTier: "旺局",
    spatialFocus: "九運丑未局呈全局合十之象，人緣和合、跨界合作順暢，極利家庭和睦與團隊協作。",
    wealthActivation: "東北方保持整潔明亮，配暖黃陶藝或天然黃水晶穩固火生土之財庫。",
    remedyNote: "東北為艮土庫位，切忌堆積破損紙箱或潮濕雜物阻滯氣口。",
    classicalQuote: "滿盤合十，天人相應，商賈與家宅皆得人和。",
  },
  艮: {
    mountain: "艮",
    opposite: "坤",
    dir: "東北",
    element: "土",
    yuanLong: "天元龍",
    period9Pattern: "收山出煞（動靜分明）",
    verdictTier: "中吉",
    spatialFocus: "艮坤為天地鬼門正軸，九運氣場轉換劇烈，首重「動線清朗、採光均勻」。",
    wealthActivation: "艮位宜靜宜厚（書櫃、玄關實牆），西南坤位見水氣或開闊通道則生氣流通。",
    remedyNote: "若流年五黃或二黑飛臨此軸，務必以銅鈴／白玉靜鎮，避免敲牆動土。",
    classicalQuote: "艮為山止，靜則厚載；坤為地載，寬則納財。",
  },
  寅: {
    mountain: "寅",
    opposite: "申",
    dir: "東北",
    element: "木",
    yuanLong: "人元龍",
    period9Pattern: "雙星會向（財氣當令）",
    verdictTier: "旺局",
    spatialFocus: "寅申驛馬長生軸，九運極利外貿、科技創新、跨境顧問與動態增長型事業。",
    wealthActivation: "東北寅位設高潔綠植與暖光立燈，木火通明催動九紫當令生氣。",
    remedyNote: "忌在寅位堆放尖銳金屬利器，以免金木相沖引動奔波勞碌。",
    classicalQuote: "寅申生發，驛馬逢旺則開疆拓土。",
  },
  甲: {
    mountain: "甲",
    opposite: "庚",
    dir: "正東",
    element: "木",
    yuanLong: "地元龍",
    period9Pattern: "雙星會坐（丁氣當令）",
    verdictTier: "旺局",
    spatialFocus: "甲庚東西正震軸，陽木生九運離火，主開創力強、品牌曝光度與長男／創業者運勢旺。",
    wealthActivation: "正東方引晨光入室，搭配原木長桌或翡翠綠飾，能放大木生火之連環旺氣。",
    remedyNote: "東方忌見過多純白金屬冷光壓制木氣。",
    classicalQuote: "震木逢離火，木火通明，主文章名世與新業勃興。",
  },
  卯: {
    mountain: "卯",
    opposite: "酉",
    dir: "正東",
    element: "木",
    yuanLong: "天元龍",
    period9Pattern: "雙星會坐（丁氣當令）",
    verdictTier: "中吉",
    spatialFocus: "卯酉桃花門戶線，人際流量與藝術審美極強，利自媒體、設計、公關與精品商業。",
    wealthActivation: "正東保持通風舒暢，可置清雅花藝或木框畫作聚人氣。",
    remedyNote: "卯酉線易有桃花紛擾或情緒敏感，臥室避開大鏡正對床鋪。",
    classicalQuote: "卯酉為日月之門，得清氣則貴人雲集。",
  },
  乙: {
    mountain: "乙",
    opposite: "辛",
    dir: "正東",
    element: "木",
    yuanLong: "人元龍",
    period9Pattern: "雙星會向（財氣當令）",
    verdictTier: "旺局",
    spatialFocus: "乙辛柔木遇精金，經過雕琢而成大器，利精密技術、法務金融、醫美與高單價專業服務。",
    wealthActivation: "正東乙位可設閱讀角或水培綠植，水木相生柔和辛金肅氣。",
    remedyNote: "避免在正東與正西兩端擺放過於鋒利的金屬裝飾對沖。",
    classicalQuote: "乙辛相濟，柔以制剛，精藝成名。",
  },
  辰: {
    mountain: "辰",
    opposite: "戌",
    dir: "東南",
    element: "土",
    yuanLong: "地元龍",
    period9Pattern: "收山出煞（動靜分明）",
    verdictTier: "中吉",
    spatialFocus: "辰戌魁罡水火庫軸，九運氣勢雄渾，適合掌控大局、資產配置與長線經營。",
    wealthActivation: "東南辰方為水庫，宜見潔淨飲水機、靜水擺件或圓潤青瓷，助財庫封藏。",
    remedyNote: "辰戌對沖力道強，玄關與走道宜設柔和圓弧線條緩衝直沖氣流。",
    classicalQuote: "辰戌為天羅地網，佈局得宜反成大富大貴之庫。",
  },
  巽: {
    mountain: "巽",
    opposite: "乾",
    dir: "東南",
    element: "木",
    yuanLong: "天元龍",
    period9Pattern: "雙星會向（財氣當令）",
    verdictTier: "旺局",
    spatialFocus: "巽乾文昌天門軸，九運離火旺極而巽木相生，大旺知識變現、名聲口碑與高階人脈。",
    wealthActivation: "東南巽位設書架、文昌燈或富貴竹四枝，極利考試、升遷與簽約談判。",
    remedyNote: "東南切忌陰暗潮濕或堆放枯萎植物，以免損文昌清氣。",
    classicalQuote: "巽為風為文昌，清風入室則才思泉湧、利市三倍。",
  },
  巳: {
    mountain: "巳",
    opposite: "亥",
    dir: "東南",
    element: "火",
    yuanLong: "人元龍",
    period9Pattern: "雙星會向（財氣當令）",
    verdictTier: "旺局",
    spatialFocus: "巳亥驛馬變動軸，九運巳火得令，利數位轉型、AI 科技、能源與新媒體出海。",
    wealthActivation: "東南巳位照明宜柔和明亮，配紅木或暖金器物能引動九運火旺紅利。",
    remedyNote: "巳火偏燥，周圍宜配少量米白或水景微調，防決策過急。",
    classicalQuote: "巳火當運，光輝外揚，得水既濟則富貴綿長。",
  },
  丙: {
    mountain: "丙",
    opposite: "壬",
    dir: "正南",
    element: "火",
    yuanLong: "地元龍",
    period9Pattern: "雙星會坐（丁氣當令）",
    verdictTier: "旺局",
    spatialFocus: "丙火為太陽正陽，正值下元九運當令主氣！最利品牌聲望、舞台能見度與領導權威。",
    wealthActivation: "正南丙方宜開闊明亮，點亮長明暖燈或懸掛旭日書畫，可引九紫貴人與喜慶財。",
    remedyNote: "正南若火氣過盛易生心浮急躁，宜以原木或淺米色牆面溫潤化導。",
    classicalQuote: "九紫正南當令，火明而不燥，主聲譽大振、喜慶臨門。",
  },
  午: {
    mountain: "午",
    opposite: "子",
    dir: "正南",
    element: "火",
    yuanLong: "天元龍",
    period9Pattern: "雙星會向（財氣當令）",
    verdictTier: "旺局",
    spatialFocus: "下元九運「離宮帝旺」正軸！向午開明堂得最純正的九運財勢與時代紅利。",
    wealthActivation: "正南明堂（陽台或客廳南窗）切忌雜物遮光，常保明亮通透即是最強旺運法。",
    remedyNote: "流年五黃若飛入正南之年（如 2026 丙午年正南五黃／太歲同宮），正南改靜不改動，宜置銅器卸土煞！",
    classicalQuote: "離為麗為明，九運當權，向明而治則百業昌隆。",
  },
  丁: {
    mountain: "丁",
    opposite: "癸",
    dir: "正南",
    element: "火",
    yuanLong: "人元龍",
    period9Pattern: "雙星會向（財氣當令）",
    verdictTier: "旺局",
    spatialFocus: "丁火為星辰燭火，九運極利靈性美學、身心健康、精品品牌與高黏著度會員經濟。",
    wealthActivation: "正南丁位點香薰暖燈或擺設溫潤陶瓷器，聚攏細水長流的人緣與貴人財。",
    remedyNote: "避免冷白刺眼日光燈直射丁位，保持溫暖典雅質感為佳。",
    classicalQuote: "丁火柔和，九運最利文章雅藝與女主人掌財。",
  },
  未: {
    mountain: "未",
    opposite: "丑",
    dir: "西南",
    element: "土",
    yuanLong: "地元龍",
    period9Pattern: "父母三般／全局合十",
    verdictTier: "旺局",
    spatialFocus: "九運未丑全局合十，西南為九運「零神正水」大財方！見動態氣流或水景最易聚財。",
    wealthActivation: "西南方為九運二十年正零神財位，極宜作客廳動線、入口玄關或置潔淨流動水景。",
    remedyNote: "西南方切忌堆砌厚重封閉高櫃堵死氣口，留白舒朗財氣方能流轉。",
    classicalQuote: "九運正神在北、零神在西南，西南見動水則財源滾滾。",
  },
  坤: {
    mountain: "坤",
    opposite: "艮",
    dir: "西南",
    element: "土",
    yuanLong: "天元龍",
    period9Pattern: "收山出煞（動靜分明）",
    verdictTier: "旺局",
    spatialFocus: "坤卦主女主人、房地產與穩健資產，九運火生坤土，極利資產增值與長期置業。",
    wealthActivation: "西南坤位配暖金、琥珀黃、陶瓷或地毯，引動九紫離火生旺坤土大庫。",
    remedyNote: "若流年二黑或五黃同臨西南，暫停動水並加放六枚古銅錢卸土氣。",
    classicalQuote: "離火生坤土，九運母道興隆，置產豐厚。",
  },
  申: {
    mountain: "申",
    opposite: "寅",
    dir: "西南",
    element: "金",
    yuanLong: "人元龍",
    period9Pattern: "雙星會坐（丁氣當令）",
    verdictTier: "中吉",
    spatialFocus: "申金為傳送驛馬，利跨區拓展、金融風控、供應鏈管理與決斷型領導。",
    wealthActivation: "西南申位宜整潔俐落，擺設黃白雙色天然石器，土生金助偏財與執行效率。",
    remedyNote: "避免紅色過盛直接灼傷申金，以土色（米黃、赭金）作通關橋樑最妙。",
    classicalQuote: "申金逢土生則剛健有度，利遠行求財。",
  },
  庚: {
    mountain: "庚",
    opposite: "甲",
    dir: "正西",
    element: "金",
    yuanLong: "地元龍",
    period9Pattern: "雙星會向（財氣當令）",
    verdictTier: "中吉",
    spatialFocus: "庚金陽剛果決，九運離火鍛鍊庚金而成器，歷經制度重整後必能突破瓶頸。",
    wealthActivation: "正西方配圓形米黃陶瓶或暖白柔光，土金相生化解九運火剋金之急躁。",
    remedyNote: "正西若見夕陽西曬過烈，宜加裝柔光百葉窗調節暑氣，保護呼吸道與情緒穩定。",
    classicalQuote: "庚金帶煞，剛健為最，得火鍛鍊而後成大器。",
  },
  酉: {
    mountain: "酉",
    opposite: "卯",
    dir: "正西",
    element: "金",
    yuanLong: "天元龍",
    period9Pattern: "雙星會向（財氣當令）",
    verdictTier: "中吉",
    spatialFocus: "兌金主口才、演說、媒體傳播與現金回款，利銷售談判與顧問型事業。",
    wealthActivation: "正西兌位保持明亮俐落，設金屬框架或白玉擺件有助言辭服眾與回款順暢。",
    remedyNote: "兌宮若逢流年七赤或三碧，慎防口舌爭執，置一杯靜水（安忍水）即可柔和金氣。",
    classicalQuote: "兌為口舌亦為喜悅，清金得水則言出成章。",
  },
  辛: {
    mountain: "辛",
    opposite: "乙",
    dir: "正西",
    element: "金",
    yuanLong: "人元龍",
    period9Pattern: "雙星會坐（丁氣當令）",
    verdictTier: "中吉",
    spatialFocus: "辛金如珠玉，九運利精緻品牌、珠寶設計、專業證照與口碑轉介紹。",
    wealthActivation: "正西辛位宜置清澈水杯或透明水晶球，金水相生洗出珠玉光華。",
    remedyNote: "切忌正西方凌亂堆積電線與發熱電器，以免燥火燻損珠玉貴氣。",
    classicalQuote: "辛金溫潤，最喜壬水淘洗，清雅自生貴人。",
  },
  戌: {
    mountain: "戌",
    opposite: "辰",
    dir: "西北",
    element: "土",
    yuanLong: "地元龍",
    period9Pattern: "收山出煞（動靜分明）",
    verdictTier: "須調",
    spatialFocus: "戌為火庫，九運離火入庫須防內耗與血壓／睡眠過燥，重在「沉靜舒壓」。",
    wealthActivation: "西北戌位宜選素雅米白、淺灰與天然石材，沉降躁氣轉化為穩重資產力。",
    remedyNote: "西北為一家之主乾位，切忌作為雜物儲藏室或堆放紅色電暖器。",
    classicalQuote: "戌為火庫，得靜土涵養則威而不猛。",
  },
  乾: {
    mountain: "乾",
    opposite: "巽",
    dir: "西北",
    element: "金",
    yuanLong: "天元龍",
    period9Pattern: "雙星會坐（丁氣當令）",
    verdictTier: "中吉",
    spatialFocus: "乾位代表男主人、創辦人、決策核心與高階貴人，九運火剋乾金，最重「以土通關」護主。",
    wealthActivation: "西北乾位務必擺設高雅黃陶、玉石或大地色地毯（火→土→金通關），立刻化壓力為權柄。",
    remedyNote: "忌在西北方放置大型紅色物件或廚房爐火直沖，否則易致決策疲勞與頭痛。",
    classicalQuote: "乾為天為父，火運護乾金以黃土通關，方保權威永固。",
  },
  亥: {
    mountain: "亥",
    opposite: "巳",
    dir: "西北",
    element: "水",
    yuanLong: "人元龍",
    period9Pattern: "雙星會坐（丁氣當令）",
    verdictTier: "旺局",
    spatialFocus: "亥為天門雙魚水，九運水火既濟最得智慧與遠見，極利高階研發、策略投資與跨國事業。",
    wealthActivation: "西北亥方整潔靜謐，置青瓷花瓶或柔和藍灰色書櫃，助思路清明、逢凶化吉。",
    remedyNote: "亥位宜清不宜濁，浴室若落西北務必加強抽風除濕並常閉門戶。",
    classicalQuote: "乾亥天門開，得水潤火則智計無雙。",
  },
};

/** 依公曆日期估算節氣月序（寅月=1 起，與農曆節氣換月一致，免額外依賴） */
function getSolarTermMonthInfo(date: Date): { monthIdx: number; label: string } {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  // 約略節氣分界（立春 2/4、驚蟄 3/6、清明 4/5、立夏 5/6、芒種 6/6、小暑 7/7、立秋 8/8、白露 9/8、寒露 10/8、立冬 11/7、大雪 12/7、小寒 1/6）
  const boundaries: Array<{ m: number; d: number; idx: number; label: string }> = [
    { m: 1, d: 6, idx: 12, label: "丑月（小寒後）" },
    { m: 2, d: 4, idx: 1, label: "寅月（立春後）" },
    { m: 3, d: 6, idx: 2, label: "卯月（驚蟄後）" },
    { m: 4, d: 5, idx: 3, label: "辰月（清明後）" },
    { m: 5, d: 6, idx: 4, label: "巳月（立夏後）" },
    { m: 6, d: 6, idx: 5, label: "午月（芒種後）" },
    { m: 7, d: 7, idx: 6, label: "未月（小暑後）" },
    { m: 8, d: 8, idx: 7, label: "申月（立秋後）" },
    { m: 9, d: 8, idx: 8, label: "酉月（白露後）" },
    { m: 10, d: 8, idx: 9, label: "戌月（寒露後）" },
    { m: 11, d: 7, idx: 10, label: "亥月（立冬後）" },
    { m: 12, d: 7, idx: 11, label: "子月（大雪後）" },
  ];

  // 小寒之前屬上一年子月（11）
  let matched = { idx: 11, label: "子月（大雪後）" };
  for (const b of boundaries) {
    if (m > b.m || (m === b.m && d >= b.d)) {
      matched = { idx: b.idx, label: b.label };
    }
  }
  return { monthIdx: matched.idx, label: matched.label };
}

/**
 * 即時流月玄空飛星盤（正宗《紫白訣》月飛星逆飛公式）
 * - 子午卯酉年（year % 12 ∈ {4,10,7,1}）：正月起 8 白入中
 * - 辰戌丑未年（year % 12 ∈ {8,2,5,11}）：正月起 5 黃入中
 * - 寅申巳亥年（year % 12 ∈ {6,0,9,3}）：正月起 2 黑入中
 */
export function calculateMonthlyFlyingStar(date: Date = new Date()): MonthlyFlyingStarChart {
  const solarInfo = getSolarTermMonthInfo(date);
  // 若為立春前（1月或2/1-2/3），流年年支仍屬前一年
  const effectiveYear =
    date.getMonth() === 0 || (date.getMonth() === 1 && date.getDate() < 4)
      ? date.getFullYear() - 1
      : date.getFullYear();

  const branchIdx = ((effectiveYear - 4) % 12 + 12) % 12; // 0=子,1=丑,2=寅,3=卯,4=辰,5=巳,6=午,7=未,8=申,9=酉,10=戌,11=亥
  let firstMonthCenter = 2;
  if (branchIdx === 0 || branchIdx === 6 || branchIdx === 3 || branchIdx === 9) {
    firstMonthCenter = 8; // 子午卯酉起八白
  } else if (branchIdx === 4 || branchIdx === 10 || branchIdx === 1 || branchIdx === 7) {
    firstMonthCenter = 5; // 辰戌丑未起五黃
  } else {
    firstMonthCenter = 2; // 寅申巳亥起二黑
  }

  // 逐月逆飛：center = ((firstMonthCenter - (monthIdx - 1) - 1) mod 9 + 9) mod 9 + 1
  const centerStar = (((firstMonthCenter - (solarInfo.monthIdx - 1) - 1) % 9) + 9) % 9 + 1;

  const palaces: MonthlyFlyingStarPalace[] = LOSHU_FLIGHT_DIRS.map((dir, offset) => {
    const starNum = ((centerStar - 1 + offset) % 9) + 1;
    const meta = STAR_META[starNum];
    return {
      direction: dir,
      starNum,
      starName: meta.name,
      shortName: meta.shortName,
      element: meta.element,
      nature: meta.nature,
    };
  });

  const byDirection = palaces.reduce((acc, p) => {
    acc[p.direction] = p;
    return acc;
  }, {} as Record<Palace9Dir, MonthlyFlyingStarPalace>);

  return {
    year: effectiveYear,
    solarMonthLabel: solarInfo.label,
    centerStar,
    centerStarName: STAR_META[centerStar].name,
    palaces,
    byDirection,
  };
}

/** 《紫白訣》×《飛星賦》全 45 組雙星交會完整典籍庫（無序對 key = `${min}-${max}`，100% 覆蓋零套話） */
export const SPECIAL_STAR_COMBOS: Record<string, Omit<StarComboVerdict, "pairKey">> = {
  // === 1 白貪狼系列 (9 組) ===
  "1-1": {
    title: "一一雙白伏吟・名揚智謀兼防漂泊",
    tier: "大吉疊旺",
    classicalHint: "《飛星賦》：雙星伏吟水勢旺，主聰穎遠見、跨區人脈與流動財。",
    plainAdvice: "極利出差開拓、海外聯絡、人際破冰與靈感發想；唯一留意別因點子太多而分散主線。",
    remedy: "以木質桌面或常綠圓葉植栽承載旺水，讓才氣穩穩落地成業績。",
  },
  "1-2": {
    title: "一二土剋水・防腎胃疲勞與家務摩擦",
    tier: "煞疊須化",
    classicalHint: "《紫白訣》：二黑剋一白，土混水濁，須防腸胃泌尿疲累與溝通沉悶。",
    plainAdvice: "此方位本月容易因小事累積內耗或體力透支，不宜當作熬夜加班位，多留白通風。",
    remedy: "擺放銅鈴、白瓷杯或六枚古銅錢，以「土→金→水」通關化滯。",
  },
  "1-3": {
    title: "一三貪狼生震・名氣外顯兼防是非",
    tier: "平勢漸進",
    classicalHint: "水生木旺，衝勁與行動力大增，惟三碧帶躁易招競爭口舌。",
    plainAdvice: "利衝刺業績與跨出舒適圈，但公開發言與合約措辭務必柔和精準，防無心之言引爭議。",
    remedy: "點一盞柔和暖光小燈（木生火洩躁氣），讓行動力轉為正面聲望。",
  },
  "1-4": {
    title: "四一同宮・發科名文昌格",
    tier: "大吉疊旺",
    classicalHint: "《紫白訣》：四一同宮，準發科名之顯。",
    plainAdvice: "水木相生極旺思考、寫作、談判簡報與考證提案，把重要腦力與商務溝通安排在此方位最見奇效。",
    remedy: "保持桌面清淨，放一盞暖白檯燈或四枝水培綠植即可引動文昌。",
  },
  "1-5": {
    title: "一五土煞壓水・防耳腎過勞與突發破財",
    tier: "煞疊須化",
    classicalHint: "《紫白訣》：五黃剋一白，主奔波耗神與水險／財務漏洞。",
    plainAdvice: "五黃重土壓制生氣水，此方切忌動土修繕或存放重要財務憑證，保持安靜乾爽最穩妥。",
    remedy: "置霧面銅器、金屬風鈴或白玉石鎮靜洩土，並保持除濕清爽。",
  },
  "1-6": {
    title: "一六共宗・金水生輝貴人格",
    tier: "大吉疊旺",
    classicalHint: "《飛星賦》：金水多情，貪狼與武曲同行，主智謀與高階貴人。",
    plainAdvice: "理智與權威並進，極利跨部門協調、融資簽約與爭取長輩／主管實質資源。",
    remedy: "可置白瓷、金屬筆筒或簡約鐘錶放大金水清氣。",
  },
  "1-7": {
    title: "一七金水多情・旺人緣桃花防口舌",
    tier: "中吉順遂",
    classicalHint: "《飛星賦》：金水多情，貪狼與破軍同行，旺異性緣與公關魅力。",
    plainAdvice: "利社交拓展、直播帶貨與客戶維繫，但私生活與合作承諾須守界線，防曖昧誤會。",
    remedy: "放一盆清雅常綠水培植栽，引金水生木化桃花為實質人脈財。",
  },
  "1-8": {
    title: "一八相逢・中男得財穩步進",
    tier: "中吉順遂",
    classicalHint: "土水相制中有情，利專業技術變現與踏實積累。",
    plainAdvice: "偏重穩健現金流與專業口碑，宜先落實合約細節再放大投放，忌急功近利。",
    remedy: "以白金屬或圓形飾物作土金水通關，讓收益更順滑。",
  },
  "1-9": {
    title: "一九交會・水火既濟大旺財文",
    tier: "大吉疊旺",
    classicalHint: "下元九運「當令九紫 × 未來生氣一白」，既濟成象、名利雙收。",
    plainAdvice: "本月此方位為絕佳財喜與人脈引爆點！極利新品發表、直播曝光、客源開發與情感升溫。",
    remedy: "保持明亮通風，木質擺設作水木火通關，讓九運旺氣綿延不絕。",
  },

  // === 2 黑巨門系列 (8 組) ===
  "2-2": {
    title: "二二雙病符・重土滯氣宜靜養",
    tier: "煞疊須化",
    classicalHint: "雙二黑疊加，土氣過重易拖慢進度並影響睡眠腸胃。",
    plainAdvice: "此區絕不適合久坐熬夜或當作主臥床頭；若床位已在此處，務必加強通風與化煞。",
    remedy: "懸掛六帝錢或擺放銅葫蘆、白瓷圓罐以金洩土，忌紅紫發熱物。",
  },
  "2-3": {
    title: "二三鬥牛煞・防口舌摩擦",
    tier: "煞疊須化",
    classicalHint: "《飛星賦》：鬥牛煞起，木剋土而生家宅／團隊口角。",
    plainAdvice: "此區氣場偏急躁，容易為小事反覆爭執或溝通誤解，簽約與內部討論避開此方。",
    remedy: "置一盞溫和暖紅小夜燈或紅木小物，以「木→火→土」通關化戾氣。",
  },
  "2-4": {
    title: "二四木剋病土・防思緒內耗與家內溝通",
    tier: "煞疊須化",
    classicalHint: "《飛星賦》：風行地上，木入坤土，主思慮繁雜與長輩互動磨合。",
    plainAdvice: "容易想太多而行動遲緩，家庭或團隊分工宜白紙黑字說清，減少揣測內耗。",
    remedy: "以暖色檯燈或紅陶小物調和木土之爭，空間保持簡潔少堆書報。",
  },
  "2-5": {
    title: "二五交加・煞疊警戒宜靜守",
    tier: "煞疊須化",
    classicalHint: "《紫白訣》：二五交加，必損主；土煞重疊，忌動土喧嘩。",
    plainAdvice: "流年與流月雙土煞疊加，此方位切忌敲打鑽牆、裝修搬動重物，也別長時間久坐熬夜。",
    remedy: "放置銅鈴、銅葫蘆或六枚古銅錢以金洩土，並保持空間乾淨安靜。",
  },
  "2-6": {
    title: "二六土生金・富貴藏庫兼顧作息",
    tier: "中吉順遂",
    classicalHint: "《玄機賦》：巨入艮坤（土生乾金），田連阡陌，主穩健置產與主管緣。",
    plainAdvice: "六白金氣有效洩化二黑病土，反轉為實業與房產累積之利，惟長輩與自身仍須留意作息。",
    remedy: "擺放簡約白金屬鐘錶或白玉器皿，強化土生金之旺財循環。",
  },
  "2-7": {
    title: "二七先天火・防燥熱破耗與火電檢修",
    tier: "煞疊須化",
    classicalHint: "《紫白訣》：二七合化先天火，氣躁易引電器過熱與急躁消費。",
    plainAdvice: "檢查此方位插座與發熱電器安全，理財上忌衝動跟單或情緒消費。",
    remedy: "置一杯靜水（安忍水）或淺藍灰圓形地墊降燥收心。",
  },
  "2-8": {
    title: "二八雙土厚載・利置產守成防遲滯",
    tier: "中吉順遂",
    classicalHint: "八白正財土遇二黑陰土，利中長期儲蓄與不動產規劃，惟節奏偏慢。",
    plainAdvice: "適合處理既有資產盤點、保險與保守配置，避免在此方做高節奏短線決策。",
    remedy: "加一點霧金或白色圓形配件，讓厚土生金流動起來。",
  },
  "2-9": {
    title: "二九火生病土・高能易倦須節制",
    tier: "煞疊須化",
    classicalHint: "九紫旺火生旺二黑土煞，短期看似熱鬧，實則耗氣易發炎上火。",
    plainAdvice: "別被表面忙碌迷惑而忽略睡眠與血壓警訊，減少在此方進行高強度加班。",
    remedy: "改用素雅米白與圓形銅器洩土降火，移開過於刺眼的紅紫燈具。",
  },

  // === 3 碧祿存系列 (7 組) ===
  "3-3": {
    title: "三三雙震木躁・防硬碰硬與急躁失言",
    tier: "煞疊須化",
    classicalHint: "雙三碧伏吟，震雷疊動，氣勢衝動易惹是非官非與交通擦撞。",
    plainAdvice: "談判與社群發言宜先緩三秒，出行多留餘裕時間，避免與人意氣爭執。",
    remedy: "點亮柔和暖光燈或置紅木／赤陶擺件，以火洩木轉躁為明。",
  },
  "3-4": {
    title: "三四碧綠風魔・創意奔放防心猿意馬",
    tier: "平勢漸進",
    classicalHint: "《飛星賦》：碧綠風魔，木氣過旺主靈感跳躍卻易分心焦躁。",
    plainAdvice: "適合頭腦風暴與跨界發想，但收尾交付須靠明確待辦清單把關，防虎頭蛇尾。",
    remedy: "配暖黃色燈飾或溫暖木質檯燈，定神聚氣化浮躁為執行力。",
  },
  "3-5": {
    title: "三五木剋五黃・防突發阻礙與文件糾紛",
    tier: "煞疊須化",
    classicalHint: "震木激動五黃大煞，主突發變故、合約瑕疵或足部筋骨拉傷。",
    plainAdvice: "此方忌動土、忌堆放高大植物或音響震動，簽署重要協議務必請第二人複核。",
    remedy: "放置銅鈴或金屬鎮紙，並以靜置留白為主。",
  },
  "3-6": {
    title: "三六金木相剋・防權威衝突與筋骨痠痛",
    tier: "煞疊須化",
    classicalHint: "《玄空秘旨》：天門壓震，金剋木主與上司意見分歧或手足肩頸緊繃。",
    plainAdvice: "向上匯報以客觀數據取代情緒反駁，久坐辦公每小時起身伸展肩頸與腳踝。",
    remedy: "放一杯清水或藍黑色桌墊（金→水→木通關），立刻柔化對立感。",
  },
  "3-7": {
    title: "三七穿心煞・防爭執與金耗",
    tier: "煞疊須化",
    classicalHint: "金木交戰，七赤剋三碧，主突發爭執、文件疏失或小額破財。",
    plainAdvice: "重要合約與財務帳目務必雙重覆核，出行或操作器械多留一份專注。",
    remedy: "擺放一杯清澈靜水或藍黑色抱枕，以「金→水→木」柔化剛沖。",
  },
  "3-8": {
    title: "三八木剋財土・防小額漏財與年輕成員溝通",
    tier: "平勢漸進",
    classicalHint: "三碧剋八白正財土，有進帳也有計劃外支出，須控管預算。",
    plainAdvice: "對外報價留好緩衝空間，家中有小孩或年輕團隊成員時多聽少催促。",
    remedy: "點暖光立燈或放置赤陶飾品，以「木→火→土」化剋為生旺正財。",
  },
  "3-9": {
    title: "三九木火通明・敏捷成名與快節奏突破",
    tier: "大吉疊旺",
    classicalHint: "《紫白訣》：木見火而生聰明奇士，九運三碧生九紫，轉煞為奇兵！",
    plainAdvice: "原本躁動的三碧被九紫當令火轉化為超強執行與爆點創意，極利搶攻新市場與演說。",
    remedy: "維持明亮俐落，避免雜亂線材即可把衝勁轉化為高曝光成果。",
  },

  // === 4 綠文曲系列 (6 組) ===
  "4-4": {
    title: "四四雙文昌・才思泉湧利創作教學",
    tier: "大吉疊旺",
    classicalHint: "雙四綠巽風疊會，大旺寫作、研究、策展、進修與溫和人緣。",
    plainAdvice: "極適合設為閱讀寫作角、線上課程錄製位或考試衝刺書桌，靈感連綿不斷。",
    remedy: "保持空氣流通與書桌整潔，放四枝水培綠植或青瓷筆筒更佳。",
  },
  "4-5": {
    title: "四五廉貞入巽・防皮膚過敏與文書疏漏",
    tier: "煞疊須化",
    classicalHint: "木剋五黃土，主皮膚腸胃敏感、文書細節出錯或計劃延宕。",
    plainAdvice: "重要企劃與稅務文件放慢核對，此方位少擺鮮豔花草與大型盆栽。",
    remedy: "放置白色圓形瓷器或霧面銅件，卸除五黃土煞。",
  },
  "4-6": {
    title: "四六金剋文木・防職場高壓與完美主義內耗",
    tier: "平勢漸進",
    classicalHint: "六白乾金剋四綠巽木，利嚴謹法務與精準執行，但易感壓力過大。",
    plainAdvice: "處理精密流程效率高，但切忌對自己或夥伴過度吹毛求疵，適度留白減壓。",
    remedy: "置一杯清水或透明玻璃水瓶，以「金→水→木」轉壓力為文昌助力。",
  },
  "4-7": {
    title: "四七金木交鋒・防情感誤會與刀剪碰傷",
    tier: "煞疊須化",
    classicalHint: "七赤兌金剋四綠巽木，主言語尖銳誤傷感情或廚具文具小擦傷。",
    plainAdvice: "親密對話少說反話，工作桌上剪刀美工刀用完即收進抽屜。",
    remedy: "配深藍色桌墊或靜水擺件柔化金氣，言辭自然轉溫潤。",
  },
  "4-8": {
    title: "四八土木相制・防過度操勞與資金卡點",
    tier: "平勢漸進",
    classicalHint: "四綠木剋八白土，主為業績與學業親力親為，努力有成但偏辛苦。",
    plainAdvice: "把重複作業流程化或適度外包，別事事硬扛以免拖慢現金回收節奏。",
    remedy: "置一盞暖色檯燈（木→火→土），立刻打通文昌生正財的財路。",
  },
  "4-9": {
    title: "四九木火通明・爆紅文昌喜慶",
    tier: "大吉疊旺",
    classicalHint: "巽木生離火，才華得九運舞台放大，利名聲、創意與喜事。",
    plainAdvice: "超級利好內容創作、個人品牌、行銷企劃與喜慶聚會，主動曝光極易收穫好口碑。",
    remedy: "配常綠植栽與溫暖光線，讓靈感源源不絕。",
  },

  // === 5 黃廉貞系列 (5 組) ===
  "5-5": {
    title: "五五雙五黃・極重土煞務必靜鎮",
    tier: "煞疊須化",
    classicalHint: "雙五黃疊臨，為流年流月最須避開的紅區，嚴忌動土、敲牆與高音量。",
    plainAdvice: "此方位切勿裝修、釘釘子、久坐辦公或放置紅色電暖器，以清淨留白為最高原則。",
    remedy: "立即擺放銅鈴、銅葫蘆或六枚古銅錢靜鎮洩土，避開一切紅色刺激物。",
  },
  "5-6": {
    title: "五六土生乾金・化煞為權穩中求進",
    tier: "中吉順遂",
    classicalHint: "六白金星有力洩化五黃土氣，反主堅毅自律、在壓力中掌權突圍。",
    plainAdvice: "雖有考驗但完全可控，適合處理棘手制度改革與整頓專案，忌急躁硬撞。",
    remedy: "配金屬擺件或白瓷器皿強化金氣，徹底把五黃轉化為執行定力。",
  },
  "5-7": {
    title: "五七紫黃毒藥・防飲食腸胃與口舌破耗",
    tier: "煞疊須化",
    classicalHint: "《飛星賦》：紫黃毒藥，土生退氣七赤，須防飲食衛生與言語惹禍。",
    plainAdvice: "注意外食衛生與呼吸道保養，避免在此方談敏感金錢條件或酒後失言。",
    remedy: "擺放一杯安忍水或透明清淨水瓶，既洩土金又降口舌火氣。",
  },
  "5-8": {
    title: "五八雙土疊塞・防進度卡關與筋骨緊繃",
    tier: "煞疊須化",
    classicalHint: "八白土遇五黃土，土重無洩易使回款或流程停滯不前。",
    plainAdvice: "此方暫不宜啟動全新大型投資，宜先清倉整理舊案並保持動線暢通。",
    remedy: "置霧面金屬或白色圓形陶瓶以金洩土，讓卡住的氣流重新流動。",
  },
  "5-9": {
    title: "五九火炎土燥・防急躁過勞",
    tier: "煞疊須化",
    classicalHint: "九紫生助五黃土煞，旺火催土，需防血壓睡眠波動與情緒衝動。",
    plainAdvice: "雖有高能量衝勁，但易因心急出錯或過勞耗神；此方宜靜不宜折騰。",
    remedy: "移開紅色發熱電器，改置白色圓瓷或銅器以金洩土降溫。",
  },

  // === 6 白武曲系列 (4 組) ===
  "6-6": {
    title: "六六雙武曲・權柄貴人兼防剛愎",
    tier: "大吉疊旺",
    classicalHint: "雙六白金星重逢，利升遷、跨界談判、金融法務與高階管理。",
    plainAdvice: "決策魄力與專業威信極佳，很適合拿來簽大單或定年度目標，惟對下屬多留彈性。",
    remedy: "配米黃玉石或一杯清水，讓剛強金氣更具人情溫度。",
  },
  "6-7": {
    title: "六七交劍煞・防剛碰剛與金屬傷",
    tier: "煞疊須化",
    classicalHint: "《飛星賦》：交劍煞興，雙金相激，主言語鋒利與車關碰傷。",
    plainAdvice: "對外協商避免硬碰硬，少在此區放置尖銳剪刀工具，駕車與運動多加留意。",
    remedy: "以一杯清水或深藍色桌墊化金為水，剛強即轉靈動。",
  },
  "6-8": {
    title: "六八武曲輔星・富比陶朱格",
    tier: "大吉疊旺",
    classicalHint: "《紫白訣》：八逢紫白，財帛豐盈；土生金旺，正偏財齊聚。",
    plainAdvice: "本方位財氣紮實可靠，極利資產佈局、獎金談判、高價值客戶維護與長線儲蓄。",
    remedy: "置黃玉、陶瓷器皿或乾淨保險收納盒，穩穩鎖住財氣。",
  },
  "6-9": {
    title: "六九火燒天門・防上司壓力與頭痛血壓",
    tier: "煞疊須化",
    classicalHint: "《飛星賦》：火燒天門，九紫離火剋六白乾金，主高壓急躁與長輩健康提醒。",
    plainAdvice: "九運最經典的「火剋乾金」組合！高效率背後易有頭痛、失眠或與主管頂撞，以土通關即解。",
    remedy: "放置黃陶、玉石或大地米黃色地毯（火→土→金），立刻化高壓為權威財。",
  },

  // === 7 赤破軍系列 (3 組) ===
  "7-7": {
    title: "七七雙破軍・防口舌破耗與門窗安全",
    tier: "煞疊須化",
    classicalHint: "雙七赤退氣金疊加，主競爭加劇、小人耳語與非預期開銷。",
    plainAdvice: "留意網路帳號、門窗安全與帳單訂閱漏財，公開討論避開挑釁字眼。",
    remedy: "置透明清水或藍灰色軟裝化金生水，口舌自然轉為靈活公關力。",
  },
  "7-8": {
    title: "七八土生金・轉型得財利專業變現",
    tier: "中吉順遂",
    classicalHint: "八白厚土溫潤生七赤，化破耗為口才演說與實戰銷售回款。",
    plainAdvice: "適合靠演說、顧問、舊客回購與清庫存變現，踏實收斂即可見實利。",
    remedy: "保持檯面明亮潔淨，配米白陶瓷器皿穩住現金流。",
  },
  "7-9": {
    title: "七九回祿火煞・防情緒暴衝與桃花糾紛",
    tier: "煞疊須化",
    classicalHint: "九紫火剋七赤金，主情緒焦躁、口快傷人或電器過載。",
    plainAdvice: "感情與合作溝通切忌在氣頭上放狠話，順手檢查高功率延長線與廚房爐火。",
    remedy: "擺放米黃陶瓷或黃水晶以「火→土→金」通關降火。",
  },

  // === 8 白左輔系列 (2 組) ===
  "8-8": {
    title: "八八雙輔星・正財厚實利長線置產",
    tier: "大吉疊旺",
    classicalHint: "雙八白正財土疊會，主收入穩健、資產累積與家庭和樂。",
    plainAdvice: "極適合規劃儲蓄、房產評估、長期客戶續約與穩定現金流業務，一步一腳印最豐收。",
    remedy: "保持明亮通風，配暖光燈飾或天然黃水晶放大財庫磁場。",
  },
  "8-9": {
    title: "八九火土相生・置產喜慶雙旺",
    tier: "大吉疊旺",
    classicalHint: "九紫當令生八白正財，雙吉疊加，利房產、婚嫁、升職與業績達標。",
    plainAdvice: "本月最討喜的財喜複合方位！非常適合談單、佈置客廳聚會或規劃資產增值。",
    remedy: "常保燈火明亮與空間開闊，放一盆圓潤暖色花藝即可加乘喜氣。",
  },

  // === 9 紫右弼系列 (1 組) ===
  "9-9": {
    title: "九九雙離重明・極旺人氣防燥進",
    tier: "大吉疊旺",
    classicalHint: "雙九紫伏吟重明，時代紅利翻倍，惟須防盛極生燥。",
    plainAdvice: "能量極為熾熱吸睛，利大型發布、衝刺業績與情感破冰，但決策須留冷靜檢核期。",
    remedy: "以溫潤米黃陶瓷或淺木色配件承載火氣，既旺財又不焦躁。",
  },
};

export function evaluateAnnualMonthlyCombo(annualStar: number, monthlyStar: number): StarComboVerdict {
  const a = Math.min(Math.max(1, Math.min(9, annualStar)), Math.max(1, Math.min(9, monthlyStar)));
  const b = Math.max(Math.max(1, Math.min(9, annualStar)), Math.max(1, Math.min(9, monthlyStar)));
  const pairKey = `${a}-${b}`;
  const special = SPECIAL_STAR_COMBOS[pairKey];
  if (special) return { pairKey, ...special };

  // Defensive safety fallback (all 45 unordered pairs 1..9 are covered above)
  const aMeta = STAR_META[a] || STAR_META[9];
  const bMeta = STAR_META[b] || STAR_META[1];
  return {
    pairKey,
    title: `${aMeta.shortName}會${bMeta.shortName}・流轉漸進格`,
    tier: "平勢漸進",
    classicalHint: "飛星流轉中和，宜按部就班、穩中求精。",
    plainAdvice: "此方位氣場中性偏平，適合例行整理、收納與穩健執行既有計畫。",
    remedy: "維持整齊明亮，避開尖角與雜亂線材即可安穩順遂。",
  };
}

/** 羅盤全方位實戰總斷輸出（融合：流年×流月45雙星 + 九運24山 + 分金空亡精準度 + 本命八宅 + 即時奇門） */
export interface LuopanMasterVerdict {
  spatialScore: number;
  qimenScore: number;
  tone: "jade" | "gold" | "cinnabar";
  badgeLabel: string;
  headline: string;
  hudOneLiner: string;
  hudDoTag: string;
  hudAvoidTag: string;
  explanation: string;
  bestFor: string;
  avoidAction: string;
  decorTip: string;
  roomHint: string;
}

export function evaluateLuopanMasterVerdict(params: {
  facingDir: Direction8;
  facingMountainName: string;
  annualStarNum: number;
  annualStarName: string;
  annualNature: string;
  personalMatch: string;
  isPersonalBest: boolean;
  starCombo: StarComboVerdict;
  period9Mountain: Period9MountainEntry;
  degreePrecision: DegreePrecisionReadout;
  qimenScore: number;
  qimenDoor: string;
  qimenDeity: string;
  qimenRating: string;
  bestQimenDir: string;
  bestQimenDoor: string;
  shichenLabel: string;
  shichenRange: string;
}): LuopanMasterVerdict {
  const {
    facingDir,
    facingMountainName,
    annualStarNum,
    annualStarName,
    annualNature,
    personalMatch,
    isPersonalBest,
    starCombo,
    period9Mountain,
    degreePrecision,
    qimenScore,
    qimenDoor,
    qimenDeity,
    qimenRating,
    bestQimenDir,
    bestQimenDoor,
    shichenLabel,
    shichenRange,
  } = params;

  // 4-Factor Weighted Spatial Score (0..100)
  let spatial = 62;
  // 1) Annual Star (35%)
  if (annualStarNum === 9) spatial += 20;
  else if (annualStarNum === 8 || annualStarNum === 1) spatial += 16;
  else if (annualStarNum === 4 || annualStarNum === 6) spatial += 11;
  else if (annualStarNum === 5) spatial -= 28;
  else if (annualStarNum === 2) spatial -= 18;
  else if (annualStarNum === 3 || annualStarNum === 7) spatial -= 12;

  // 2) Annual×Monthly Dual Star Combo (20%)
  if (starCombo.tier === "大吉疊旺") spatial += 11;
  else if (starCombo.tier === "中吉順遂") spatial += 6;
  else if (starCombo.tier === "煞疊須化") spatial -= 11;

  // 3) Period-9 Mountain + Degree Precision (20%)
  if (period9Mountain.verdictTier === "旺局") spatial += 6;
  else if (period9Mountain.verdictTier === "須調") spatial -= 5;
  if (degreePrecision.status === "大空亡警戒") spatial -= 14;
  else if (degreePrecision.status === "小空亡臨界") spatial -= 8;
  else if (degreePrecision.status === "正線下卦") spatial += 3;

  // 4) Personal BaZhai Kua Match (25%)
  if (isPersonalBest) spatial += 9;
  else if (personalMatch.includes("避")) spatial -= 6;

  const spatialScore = Math.max(18, Math.min(98, Math.round(spatial)));
  const isEmptyLine =
    degreePrecision.status === "大空亡警戒" || degreePrecision.status === "小空亡臨界";
  const spaceGood = spatialScore >= 72 && !isEmptyLine;
  const spaceBad = spatialScore <= 52 || annualNature === "凶煞須化" || starCombo.tier === "煞疊須化";
  const timeGood = qimenScore >= 72 || qimenRating === "大吉奇門";
  const timeBad = qimenScore <= 52 || qimenRating === "凶門宜守";

  const shortAnnual = annualStarName.slice(0, 4);
  const roomHintMap: Record<number, string> = {
    9: "客廳主財位／辦公決策桌",
    8: "居家正財位／資產收納櫃",
    4: "書房書桌／創作與進修角",
    1: "玄關迎客／業務洽談與人緣角",
    6: "主管辦公桌／權威談判區",
    5: "僅作靜態儲物或過道（切忌久坐動土）",
    2: "避開主臥床頭，以通風留白為宜",
    3: "避開會議爭辯區，配暖燈柔化",
    7: "避開尖銳金屬擺設，收好帳目與工具",
  };
  const roomHint = roomHintMap[annualStarNum] || "日常彈性生活區";

  if (isEmptyLine) {
    return {
      spatialScore,
      qimenScore,
      tone: "cinnabar",
      badgeLabel: degreePrecision.status,
      headline: `${degreePrecision.status}・微調 3° 回到正山最穩`,
      hudOneLiner: `目前逼近山界線（${facingMountainName}山），家具或門向微調 3° 回正線即能定氣！`,
      hudDoTag: "微調 3° 歸正線",
      hudAvoidTag: "勿騎線安床設桌",
      explanation: `${degreePrecision.summary} 本宮雖見「${starCombo.title}」，但角度偏出山心容易氣場雜亂，把書桌或床位微轉 3°–5° 回到【${facingMountainName}山】正心內，就能完整吃到九運【${period9Mountain.period9Pattern.split("（")[0]}】紅利。`,
      bestFor: `先將方向微調 3°–5° 歸正，再作「${roomHint}」運用`,
      avoidAction: "避免讓大門、神位或主要書桌正好壓在八卦交界騎線上",
      decorTip: degreePrecision.actionTip,
      roomHint,
    };
  }

  if (spaceGood && timeGood) {
    return {
      spatialScore,
      qimenScore,
      tone: "jade",
      badgeLabel: "時空雙旺",
      headline: `時空雙旺・長期擺設與此刻行動皆上選`,
      hudOneLiner: `${facingDir}（${facingMountainName}山）長期大旺財氣，此刻${shichenLabel}${qimenDoor}亦利即刻出發！`,
      hudDoTag: `宜：${roomHint.split("／")[0]}與出發`,
      hudAvoidTag: "忌：雜物遮光擋氣",
      explanation: `【${facingDir}・${facingMountainName}山】逢「${starCombo.title}」配九運「${period9Mountain.period9Pattern.split("（")[0]}」（空間 ${spatialScore} 分），且此刻${shichenLabel}奇門正值「${qimenDoor}・${qimenDeity}」（${qimenScore} 分），無論設為長期主位或現在朝此出門簽約拜訪都是首選。`,
      bestFor: `設為「${roomHint}」，或把握${shichenLabel}（${shichenRange}）即刻出門談判`,
      avoidAction: "避免大型雜物堵塞採光與動線，浪費雙旺生氣",
      decorTip: starCombo.remedy,
      roomHint,
    };
  }

  if (spaceGood && timeBad) {
    return {
      spatialScore,
      qimenScore,
      tone: "jade",
      badgeLabel: "空間大吉",
      headline: `長期空間極佳・此刻出門建議改走${bestQimenDir}`,
      hudOneLiner: `長期極適合當「${roomHint.split("／")[0]}」；但此刻${shichenLabel}出門改走${bestQimenDir}${bestQimenDoor}更順！`,
      hudDoTag: `宜：長期作${roomHint.split("／")[0]}`,
      hudAvoidTag: `忌：此${shichenLabel}硬談急簽`,
      explanation: `把「長期空間」與「短時出門」分開看最準：論長期佈局，${facingDir}坐擁「${starCombo.title}」（空間 ${spatialScore} 分）非常適合固定辦公或催財；但論此刻${shichenLabel}，奇門逢「${qimenDoor}（${qimenScore} 分）」，若現在要出門洽公，改往【${bestQimenDir}・${bestQimenDoor}】順手得多。`,
      bestFor: `長期固定佈置為「${roomHint}」，搭配${period9Mountain.wealthActivation.slice(0, 22)}…`,
      avoidAction: `此${shichenLabel}先別朝${facingDir}急簽大單或與人硬碰硬爭執`,
      decorTip: starCombo.remedy,
      roomHint,
    };
  }

  if (spaceBad && timeGood) {
    return {
      spatialScore,
      qimenScore,
      tone: "gold",
      badgeLabel: "短時借力",
      headline: `此刻${qimenDoor}短時可用・長期居家宜靜守`,
      hudOneLiner: `現在（${shichenLabel}）往${facingDir}${qimenDoor}辦事順遂，但居家空間勿長期久坐或動土！`,
      hudDoTag: `宜：此${shichenLabel}短時出行`,
      hudAvoidTag: "忌：敲牆裝修與久臥",
      explanation: `【${facingDir}】流年流月值「${starCombo.title}」（空間 ${spatialScore} 分），居家長期佈置切忌敲打動土或作為主臥床頭；但此刻${shichenLabel}奇門有「${qimenDoor}・${qimenDeity}（${qimenScore} 分）」短時護持，臨時朝這方向跑客戶、寄送提案仍可借力。`,
      bestFor: `僅限於本${shichenLabel}（${shichenRange}）短時外出洽公與聯絡`,
      avoidAction: "全年忌在此方位動土鑽牆、放高熱電器或當作主要床位",
      decorTip: starCombo.remedy,
      roomHint,
    };
  }

  if (!spaceBad && timeGood) {
    return {
      spatialScore,
      qimenScore,
      tone: "jade",
      badgeLabel: `奇門${qimenDoor}`,
      headline: `此刻奇門大吉（${qimenDoor}）・把握當下順勢出擊`,
      hudOneLiner: `把握${shichenLabel}往${facingDir}${qimenDoor}洽談拜訪（${qimenScore}分），日常空間平穩好整理！`,
      hudDoTag: `宜：${shichenLabel}洽談啟動`,
      hudAvoidTag: "忌：拖延錯過吉時",
      explanation: `此刻（${shichenLabel}）正值【${facingDir}】奇門「${qimenDoor}・${qimenDeity}（${qimenScore} 分）」，非常利於當下外出談判、拜訪貴人、發表提案或重要通話；長期空間逢「${starCombo.title}」（${spatialScore} 分），保持整潔明亮即可穩健運作。`,
      bestFor: `把握本${shichenLabel}（${shichenRange}）外出洽談、簽約或啟動重要任務`,
      avoidAction: "勿猶豫拖延錯過此時辰紅利；長期空間避免堆放雜物",
      decorTip: starCombo.remedy,
      roomHint,
    };
  }

  if (spaceBad) {
    return {
      spatialScore,
      qimenScore,
      tone: "cinnabar",
      badgeLabel: "避煞宜靜",
      headline: `逢「${starCombo.title.split("・")[0]}」・以靜制動先化煞`,
      hudOneLiner: `${facingDir}值${shortAnnual}（${starCombo.title.split("・")[0]}），忌動土久坐，先擺化煞小物最安心！`,
      hudDoTag: "宜：靜置留白＋化煞",
      hudAvoidTag: "忌：動土／主臥／紅燈",
      explanation: `【${facingDir}】值「${starCombo.title}」（空間 ${spatialScore} 分）：${starCombo.plainAdvice} 日常請避開把重要書桌或床頭設在此處，改用上方「辦公／睡眠」場景卡挑旺方。`,
      bestFor: `作為靜態過道或整潔收納區（${roomHint}）`,
      avoidAction: "嚴忌敲牆動土、長期久坐熬夜或擺放發熱紅色電器",
      decorTip: starCombo.remedy,
      roomHint,
    };
  }

  return {
    spatialScore,
    qimenScore,
    tone: "gold",
    badgeLabel: "平穩可用",
    headline: `氣場平順（${starCombo.title.split("・")[0]}）・微調佈置即加分`,
    hudOneLiner: `${facingDir}（${facingMountainName}山）無明顯凶煞，適合日常起居與例行整理！`,
    hudDoTag: `宜：${roomHint.split("／")[0]}`,
    hudAvoidTag: "忌：昏暗雜亂線材",
    explanation: `【${facingDir}・${facingMountainName}山】值「${starCombo.title}」（空間 ${spatialScore} 分）配此刻奇門「${qimenDoor}（${qimenScore} 分）」，整體平和穩定，日常使用無礙；若要找全年最強財位或睡位，可直接點上方場景卡片一鍵定位。`,
    bestFor: `日常起居與彈性運用（${roomHint}）`,
    avoidAction: "避免長期陰暗積灰或擺放尖銳枯萎植栽",
    decorTip: starCombo.remedy,
    roomHint,
  };
}

/** 檢驗目前羅盤度數是否位於正線、兼向、小空亡或大空亡警戒 */
export function evaluateFengShuiDegree(deg: number): DegreePrecisionReadout {
  const norm = ((deg % 360) + 360) % 360;
  // 24山中心為 0, 15, 30, ... 345
  const nearestCenter = Math.round(norm / 15) * 15;
  const offset = Number((norm - nearestCenter).toFixed(1));
  const absOffset = Math.abs(offset);

  // 八卦大空亡線：22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5
  const guaBoundaries = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
  const minDistToGua = Math.min(
    ...guaBoundaries.map((b) => {
      const diff = Math.abs(norm - b);
      return Math.min(diff, 360 - diff);
    })
  );

  if (minDistToGua <= 1.5) {
    return {
      offsetFromCenter: offset,
      status: "大空亡警戒",
      tone: "cinnabar",
      summary: `逼近八卦出卦界線（距界線僅 ${minDistToGua.toFixed(1)}°），氣場雜亂易致主見搖擺。`,
      actionTip: "實務擺設大門、書桌或床位時，建議微調角度 3°–5° 回到山心正線。",
    };
  }
  if (absOffset >= 6.0) {
    return {
      offsetFromCenter: offset,
      status: "小空亡臨界",
      tone: "cinnabar",
      summary: `偏離山心 ${absOffset.toFixed(1)}°（接近 7.5° 山界騎線），氣勢容易分散。`,
      actionTip: "建議將辦公桌或主要家具微調 2°–3°，定氣於正山之內。",
    };
  }
  if (absOffset > 3.0) {
    return {
      offsetFromCenter: offset,
      status: "兼向替卦",
      tone: "gold",
      summary: `偏離山心 ${offset > 0 ? `+${offset}` : offset}° 屬兼鄰山格局，能量具雙山融合特性。`,
      actionTip: "若相兼兩山屬同陰陽元龍則利跨界變通；否則以微調向山心為穩妥。",
    };
  }
  return {
    offsetFromCenter: offset,
    status: "正線下卦",
    tone: "jade",
    summary: `精準落於山心 ±3° 內（偏差 ${offset > 0 ? `+${offset}` : offset}°），氣脈純粹專一。`,
    actionTip: "此角度清純不雜，可直接以當山九運飛星與奇門吉門進行空間定局。",
  };
}

/** 依據本命八宅 + 流年飛星 + 流月飛星 + 八字喜用五行，輸出陽宅六域即時佈局指南（嚴格排除五黃／二黑誤推） */
export function buildSixRoomFengShuiGuide(params: {
  facingDir: Direction8;
  sittingDir: Direction8;
  kuaName: string;
  bestDirections: Array<{ direction: string; label: string }>;
  annualPalaces: Array<{ direction: string; starNumber: number; starName: string; nature: string }>;
  monthlyChart: MonthlyFlyingStarChart;
  xiYongElement?: string;
}): SixRoomAdvice[] {
  const { facingDir, kuaName, bestDirections, annualPalaces, monthlyChart, xiYongElement } = params;

  const findDirByStar = (stars: number[], fallback: Direction8): Direction8 => {
    for (const s of stars) {
      const hit = annualPalaces.find((p) => p.starNumber === s && p.direction !== "中宮");
      if (hit) return hit.direction as Direction8;
    }
    return fallback;
  };

  const wuHuangDir = findDirByStar([5], "正南");
  const erHeiDir = findDirByStar([2], "西北");
  const jiuZiDir = findDirByStar([9], "東南");
  const baBaiDir = findDirByStar([8], "正東");
  const siLvDir = findDirByStar([4], "東北");
  const yiBaiDir = findDirByStar([1], "中宮" as unknown as Direction8);

  // Strictly filter out 5-Yellow & 2-Black when selecting safe personal directions!
  const safePersonalDirs = bestDirections
    .map((b) => b.direction as Direction8)
    .filter((d) => d !== wuHuangDir && d !== erHeiDir);
  const safeFallback: Direction8 = jiuZiDir !== wuHuangDir && jiuZiDir !== erHeiDir ? jiuZiDir : baBaiDir;

  const topPersonalDir = safePersonalDirs[0] || safeFallback;
  const secondPersonalDir = safePersonalDirs[1] || topPersonalDir;
  const thirdPersonalDir = safePersonalDirs[2] || secondPersonalDir;

  const facingAnnual = annualPalaces.find((p) => p.direction === facingDir);
  const facingMonthly = monthlyChart.byDirection[facingDir];
  const facingCombo = evaluateAnnualMonthlyCombo(facingAnnual?.starNumber || 9, facingMonthly?.starNum || 1);

  const elementPaletteMap: Record<string, string> = {
    木: "翡翠綠、原木溫潤質地、常綠圓葉植栽",
    火: "暖金、赤陶、3500K 柔和暖光燈飾",
    土: "米黃、赭砂、天然陶瓷與黃水晶石材",
    金: "月白、霧金、圓潤白瓷與簡約金屬框架",
    水: "黛藍、琉璃黑、清淨流動水景與弧形線條",
  };
  const personalPalette =
    (xiYongElement && elementPaletteMap[xiYongElement.slice(0, 1)]) ||
    "溫潤宣紙米白、霧面泥金與天然原木材質";

  const sanctuaryDir =
    yiBaiDir !== ("中宮" as unknown as Direction8) && yiBaiDir !== wuHuangDir && yiBaiDir !== erHeiDir
      ? yiBaiDir
      : topPersonalDir;

  return [
    {
      id: "door",
      roomName: "大門玄關",
      focusTag: `目前朝向 ${facingDir}`,
      recommendedDir: facingDir,
      avoidDir: wuHuangDir,
      status: facingCombo.tier === "煞疊須化" ? "重點避煞" : "優先催旺",
      verdict: `朝向 ${facingDir} 值【${facingCombo.title}】`,
      actionSteps: `玄關是全宅納氣首口。${facingCombo.plainAdvice} 地墊宜常保潔淨，鞋櫃門片常關以免濁氣外洩。`,
      materialPalette: facingCombo.remedy,
    },
    {
      id: "bedroom",
      roomName: "主臥床頭",
      focusTag: `本命 ${kuaName} 避煞養氣`,
      recommendedDir: secondPersonalDir,
      avoidDir: erHeiDir,
      status: "穩中求進",
      verdict: `床頭靠實牆、首選安全吉方【${secondPersonalDir}】${secondPersonalDir !== topPersonalDir ? `或【${topPersonalDir}】` : ""}`,
      actionSteps: `已自動排除流年二黑病符（${erHeiDir}）與五黃位（${wuHuangDir}）；床頭雙側設暖光夜燈，忌冷氣直吹或樑壓頂。`,
      materialPalette: `寢具色系優先採用八字喜用：${personalPalette}。`,
    },
    {
      id: "study",
      roomName: "書房書桌",
      focusTag: "文昌 × 決策位",
      recommendedDir: siLvDir,
      avoidDir: wuHuangDir,
      status: "優先催旺",
      verdict: `流年四綠文昌落【${siLvDir}】，可與本命【${topPersonalDir}】連動設桌`,
      actionSteps: `座椅背後務必有實牆靠山，面向開闊明堂（勿背門而坐）；桌上左青龍方放檯燈或書籍，右白虎方留白降壓。`,
      materialPalette: "原木書桌、青瓷筆筒、四枝水培富貴竹或溫潤暖白護眼檯燈。",
    },
    {
      id: "wealth",
      roomName: "居家財位",
      focusTag: "九運雙旺財庫",
      recommendedDir: jiuZiDir,
      avoidDir: erHeiDir,
      status: "優先催旺",
      verdict: `九紫當令喜財在【${jiuZiDir}】、八白正財在【${baBaiDir}】`,
      actionSteps: `此兩方宜保持明亮、整潔且經常走動生氣，極適合佈置客廳主燈、聚寶盆或健康闊葉植栽，忌空置積灰。`,
      materialPalette: "暖光立燈、黃水晶／聚寶陶罐、紅木或溫潤金銅飾件。",
    },
    {
      id: "kitchen",
      roomName: "廚房爐灶",
      focusTag: "壓凶向吉化煞",
      recommendedDir: thirdPersonalDir,
      avoidDir: wuHuangDir,
      status: "重點避煞",
      verdict: `灶火避開五黃（${wuHuangDir}），爐灶操作面朝安全吉方【${thirdPersonalDir}】`,
      actionSteps: `水火不相沖（水槽與爐灶保持至少 45 公分距離或以原木砧板過渡），抽油煙機常清保食祿清淨。`,
      materialPalette: "潔淨米白石材檯面、原木餐具收納、暖色系柔和照明。",
    },
    {
      id: "sanctuary",
      roomName: "靜心角／神位",
      focusTag: "一白／天醫定神",
      recommendedDir: sanctuaryDir,
      avoidDir: wuHuangDir,
      status: "穩中求進",
      verdict: `以【${sanctuaryDir}】搭配柔和自然光建立日常定心場域`,
      actionSteps: `空間宜高潔莊重、背後有實牆依托，避開正對廁所門或走道直沖，每日開窗換氣 10 分鐘即能聚福定神。`,
      materialPalette: `專屬喜用材質建議：${personalPalette}。`,
    },
  ];
}

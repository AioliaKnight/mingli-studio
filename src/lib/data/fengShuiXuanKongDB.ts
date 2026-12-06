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

/** 《紫白訣》核心雙星交會典籍庫（無序對 key = `${min}-${max}`） */
const SPECIAL_STAR_COMBOS: Record<string, Omit<StarComboVerdict, "pairKey">> = {
  "1-4": {
    title: "四一同宮・發科名文昌格",
    tier: "大吉疊旺",
    classicalHint: "《紫白訣》：四一同宮，準發科名之顯。",
    plainAdvice: "水木相生極旺思考、寫作、談判簡報與考證提案，把重要腦力與商務溝通安排在此方位最見奇效。",
    remedy: "保持桌面清淨，放一盞暖白檯燈或四枝水培綠植即可引動文昌。",
  },
  "1-6": {
    title: "一六共宗・金水生輝貴人格",
    tier: "大吉疊旺",
    classicalHint: "《飛星賦》：金水多情，貪狼與武曲同行，主智謀與高階貴人。",
    plainAdvice: "理智與權威並進，極利跨部門協調、融資簽約與爭取長輩／主管實質資源。",
    remedy: "可置白瓷、金屬筆筒或簡約鐘錶放大金水清氣。",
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
  "2-5": {
    title: "二五交加・煞疊警戒宜靜守",
    tier: "煞疊須化",
    classicalHint: "《紫白訣》：二五交加，必損主；土煞重疊，忌動土喧嘩。",
    plainAdvice: "流年與流月雙土煞疊加，此方位切忌敲打鑽牆、裝修搬動重物，也別長時間久坐熬夜。",
    remedy: "放置銅鈴、銅葫蘆或六枚古銅錢以金洩土，並保持空間乾淨安靜。",
  },
  "2-3": {
    title: "二三鬥牛煞・防口舌摩擦",
    tier: "煞疊須化",
    classicalHint: "《飛星賦》：鬥牛煞起，木剋土而生家宅／團隊口角。",
    plainAdvice: "此區氣場偏急躁，容易為小事反覆爭執或溝通誤解，簽約與內部討論避開此方。",
    remedy: "置一盞溫和暖紅小夜燈或紅木小物，以「木→火→土」通關化戾氣。",
  },
  "3-7": {
    title: "三七穿心煞・防爭執與金耗",
    tier: "煞疊須化",
    classicalHint: "金木交戰，七赤剋三碧，主突發爭執、文件疏失或小額破財。",
    plainAdvice: "重要合約與財務帳目務必雙重覆核，出行或操作器械多留一份專注。",
    remedy: "擺放一杯清澈靜水或藍黑色抱枕，以「金→水→木」柔化剛沖。",
  },
  "4-9": {
    title: "四九木火通明・爆紅文昌喜慶",
    tier: "大吉疊旺",
    classicalHint: "巽木生離火，才華得九運舞台放大，利名聲、創意與喜事。",
    plainAdvice: "超級利好內容創作、個人品牌、行銷企劃與喜慶聚會，主動曝光極易收穫好口碑。",
    remedy: "配常綠植栽與溫暖光線，讓靈感源源不絕。",
  },
  "5-9": {
    title: "五九火炎土燥・防急躁過勞",
    tier: "煞疊須化",
    classicalHint: "九紫生助五黃土煞，旺火催土，需防血壓睡眠波動與情緒衝動。",
    plainAdvice: "雖有高能量衝勁，但易因心急出錯或過勞耗神；此方宜靜不宜折騰。",
    remedy: "移開紅色發熱電器，改置白色圓瓷或銅器以金洩土降溫。",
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
  "8-9": {
    title: "八九火土相生・置產喜慶雙旺",
    tier: "大吉疊旺",
    classicalHint: "九紫當令生八白正財，雙吉疊加，利房產、婚嫁、升職與業績達標。",
    plainAdvice: "本月最討喜的財喜複合方位！非常適合談單、佈置客廳聚會或規劃資產增值。",
    remedy: "常保燈火明亮與空間開闊，放一盆圓潤暖色花藝即可加乘喜氣。",
  },
  "9-9": {
    title: "九九雙離重明・極旺人氣防燥進",
    tier: "大吉疊旺",
    classicalHint: "雙九紫伏吟重明，時代紅利翻倍，惟須防盛極生燥。",
    plainAdvice: "能量極為熾熱吸睛，利大型發布、衝刺業績與情感破冰，但決策須留冷靜檢核期。",
    remedy: "以溫潤米黃陶瓷或淺木色配件承載火氣，既旺財又不焦躁。",
  },
};

export function evaluateAnnualMonthlyCombo(annualStar: number, monthlyStar: number): StarComboVerdict {
  const a = Math.min(annualStar, monthlyStar);
  const b = Math.max(annualStar, monthlyStar);
  const pairKey = `${a}-${b}`;
  const special = SPECIAL_STAR_COMBOS[pairKey];
  if (special) return { pairKey, ...special };

  const aMeta = STAR_META[annualStar] || STAR_META[9];
  const bMeta = STAR_META[monthlyStar] || STAR_META[1];
  const hasBad = [2, 5].includes(annualStar) || [2, 5].includes(monthlyStar);
  const hasTop = [9, 1, 8, 4, 6].includes(annualStar) && [9, 1, 8, 4, 6].includes(monthlyStar);

  if (hasBad) {
    return {
      pairKey,
      title: `${aMeta.shortName}會${bMeta.shortName}・帶煞宜靜調`,
      tier: "煞疊須化",
      classicalHint: "流年與流月見病符／五黃之氣，先求平穩無礙，再論進取。",
      plainAdvice: "此方位本月不宜大幅變動或動土施工，保持整潔、通風、少堆雜物即是上策。",
      remedy: "可置霧面銅器、白玉或素色圓形器皿柔化土煞。",
    };
  }
  if (hasTop) {
    return {
      pairKey,
      title: `${aMeta.shortName}會${bMeta.shortName}・雙吉順遂格`,
      tier: "中吉順遂",
      classicalHint: "吉星疊會，氣場清朗流通，順勢推進可得實質回報。",
      plainAdvice: "適合安排會客、專注辦公、學習進修與日常高頻活動，維持光線柔和即可引吉。",
      remedy: "保持地面清爽與適當留白，讓旺氣自然循環。",
    };
  }
  return {
    pairKey,
    title: `${aMeta.shortName}會${bMeta.shortName}・平和漸進格`,
    tier: "平勢漸進",
    classicalHint: "吉凶互見而氣勢中和，宜按部就班、穩中求精。",
    plainAdvice: "此方位氣場中性偏平，適合例行整理、收納與穩健執行既有計畫。",
    remedy: "維持整齊明亮，避開尖角與雜亂線材即可安穩順遂。",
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

/** 依據本命八宅 + 流年飛星 + 流月飛星 + 八字喜用五行，輸出陽宅六域即時佈局指南 */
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
  const topPersonalDir = (bestDirections[0]?.direction as Direction8) || "正東";
  const secondPersonalDir = (bestDirections[1]?.direction as Direction8) || "正南";
  const thirdPersonalDir = (bestDirections[2]?.direction as Direction8) || "正北";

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
      focusTag: `本命 ${kuaName} 養氣`,
      recommendedDir: secondPersonalDir,
      avoidDir: erHeiDir,
      status: "穩中求進",
      verdict: `床頭靠實牆、首選朝向本命【${secondPersonalDir}】或【${topPersonalDir}】`,
      actionSteps: `避開流年二黑病符（${erHeiDir}）與五黃位（${wuHuangDir}）作床頭直靠；床頭雙側設暖光夜燈，忌冷氣直吹或樑壓頂。`,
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
      verdict: `灶火宜避開五黃（${wuHuangDir}），爐灶開關／操作面朝本命【${thirdPersonalDir}】`,
      actionSteps: `水火不相沖（水槽與爐灶保持至少 45 公分距離或以原木砧板過渡），抽油煙機常清保食祿清淨。`,
      materialPalette: "潔淨米白石材檯面、原木餐具收納、暖色系柔和照明。",
    },
    {
      id: "sanctuary",
      roomName: "靜心角／神位",
      focusTag: "一白／天醫定神",
      recommendedDir: yiBaiDir === ("中宮" as unknown as Direction8) ? topPersonalDir : yiBaiDir,
      avoidDir: wuHuangDir,
      status: "穩中求進",
      verdict: `以本命【${topPersonalDir}】搭配柔和自然光建立日常定心場域`,
      actionSteps: `空間宜高潔莊重、背後有實牆依托，避開正對廁所門或走道直沖，每日開窗換氣 10 分鐘即能聚福定神。`,
      materialPalette: `專屬喜用材質建議：${personalPalette}。`,
    },
  ];
}

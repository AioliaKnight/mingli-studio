import type { NatalPlanetPosition } from "../types";

/**
 * MingLi Studio Classical Western Astrology Canon DB:
 * 1. Complete 36 Hellenistic / Chaldean Zodiac Decans (360° coverage, 10° each)
 *    bridging Ptolemy's Tetrabiblos, Medieval Picatrix imagery, and Golden Dawn Minor Arcana (2-10).
 * 2. 15 Medieval Behenian Fixed Stars (《Picatrix》 / Hermes Trismegistus / Vivian Robson)
 *    calibrated to J2025 tropical ecliptic precession longitudes!
 * Research lineage: `openfate-ai/openfate-mcp` (★166), `vedika-io/xalen-ephemeris` (★833),
 * `adamblvck/open_777` (★47), & classical Picatrix / Tetrabiblos canon.
 */

export interface ZodiacDecanCanon {
  index: number; // 1..36
  signEn: string;
  signZh: string;
  decanNum: 1 | 2 | 3; // 0-10°, 10-20°, 20-30°
  startLon: number; // 0..350
  endLon: number; // 10..360
  chaldeanRulerZh: string;
  tarotCardZh: string;
  titleZh: string;
  classicalImagery: string;
  modernTrait: string;
}

const DECAN_RAW: Array<
  [string, string, 1 | 2 | 3, string, string, string, string, string]
> = [
  // Aries 0°-30°
  ["Aries", "牡羊座", 1, "火星", "權杖二（統御）", "先驅之矛", "雙斧開路、立於高崖眺望疆域之象", "膽識與原創開創力極強，擅長從零啟動全新賽道。"],
  ["Aries", "牡羊座", 2, "太陽", "權杖三（美德）", "耀日冠冕", "身披紅袍手執權杖之貴人象", "自帶領袖光環與高昂自信，利於公眾舞台與宏大願景。"],
  ["Aries", "牡羊座", 3, "金星", "權杖四（圓滿）", "熱情藝術家", "手捧金杯與長笛、兼修武勇與美感之象", "將衝勁轉化為優雅品味與人脈魅力，動靜皆宜。"],
  // Taurus 30°-60°
  ["Taurus", "金牛座", 1, "水星", "星幣五（考驗與韌性）", "築基匠人", "耕耘沃土、精算穀倉之象", "極具務實商業頭腦與資產檢核眼光，靠真功夫站穩根基。"],
  ["Taurus", "金牛座", 2, "月亮", "星幣六（圓滿分享）", "豐饒守庫", "手執鑰匙與天秤、掌管糧倉之象", "天生懂得資源分配與長期複利，溫潤而聚財。"],
  ["Taurus", "金牛座", 3, "土星", "星幣七（長線耕耘）", "大地巨柱", "古樹盤根、靜待大收之象", "耐力與抗壓性驚人，適合深耕高門檻長線事業。"],
  // Gemini 60°-90°
  ["Gemini", "雙子座", 1, "木星", "寶劍八（破框思考）", "雙翼信使", "執羽筆飛越群山、傳遞遠訊之象", "語言天賦與跨界視野出眾，善把複雜知識化繁為簡。"],
  ["Gemini", "雙子座", 2, "火星", "寶劍九（犀利洞察）", "利刃辯才", "鷹眼俯瞰全局、一語中的之象", "思維銳利、反應敏捷，適合策略談判、媒體與演算法研究。"],
  ["Gemini", "雙子座", 3, "太陽", "寶劍十（破曉重生）", "星圖編織者", "以光線連綴星宿、化舊為新之象", "擅長在資訊洪流中歸納新典範，思維具備前瞻顛覆力。"],
  // Cancer 90°-120°
  ["Cancer", "巨蟹座", 1, "金星", "聖杯二（心靈共鳴）", "潮汐守護者", "銀月映照靜港、庇護舟楫之象", "共情力與審美直覺敏銳，極擅長打造有溫度的社群與品牌。"],
  ["Cancer", "巨蟹座", 2, "水星", "聖杯三（豐盈共享）", "記憶書記官", "珍珠貝殼藏納歷史秘卷之象", "兼具情感深度與細膩邏輯，擅長內容策展、心理洞察與教育。"],
  ["Cancer", "巨蟹座", 3, "月亮", "聖杯四（內在澄澈）", "深海月輪", "潮起潮落仍守心燈之象", "直覺預感力極強，能在市場情緒轉折前提前感知風向。"],
  // Leo 120°-150°
  ["Leo", "獅子座", 1, "土星", "權杖五（競技鍛造）", "王者試煉", "雄獅立於石階、以紀律鑄王冠之象", "兼備帝王雄心與高度自律，越經大型舞台挑戰越耀眼。"],
  ["Leo", "獅子座", 2, "木星", "權杖六（凱旋榮耀）", "桂冠統帥", "高舉金盾接受眾人喝采之象", "格局宏大、慷慨大度，極易在領導、創業與公眾領域贏得聲望。"],
  ["Leo", "獅子座", 3, "火星", "權杖七（守城勇者）", "烈焰戰旗", "孤峰擎炬、百折不撓之象", "核心信念無可動搖，面對競爭壓力時爆發力與保護欲驚人。"],
  // Virgo 150°-180°
  ["Virgo", "處女座", 1, "太陽", "星幣八（匠心精工）", "麥穗工藝師", "以黃金刻刀雕琢穀穗之象", "對品質與細節有極致追求，能將專業技藝打磨至大師級水準。"],
  ["Virgo", "處女座", 2, "金星", "星幣九（優雅獨立）", "秩序花園", "繁花與星盤井然並置之象", "把理性系統與精緻美學結合，擅長精品設計、醫養與高階顧問。"],
  ["Virgo", "處女座", 3, "水星", "星幣十（傳承基業）", "典籍守護者", "手握卷軸與算尺、建立百年制度之象", "結構思維與知識管理能力頂尖，善於建構可傳承的標準化體系。"],
  // Libra 180°-210°
  ["Libra", "天秤座", 1, "月亮", "寶劍二（平靜決斷）", "銀秤仲裁者", "雙盤靜衡星月、不偏不倚之象", "優雅圓融又具高度美感敏銳度，是高階公關與談判的天然橋樑。"],
  ["Libra", "天秤座", 2, "土星", "寶劍三（清醒洞察）", "法則建築師", "以幾何直尺丈量秩序之象", "重契約精神與長遠結構，適合法律、金融架構、設計與策略聯盟。"],
  ["Libra", "天秤座", 3, "木星", "寶劍四（從容運籌）", "外交大使", "坐於廊柱之間、淡定化解千軍之象", "氣度寬廣、懂得以退為進，擅長跨國協作與高端資源媒合。"],
  // Scorpio 210°-240°
  ["Scorpio", "天蠍座", 1, "火星", "聖杯五（浴火淬鍊）", "深淵戰士", "黑鐵淬火、破執見真之象", "意志力極度強悍，能承受常人難以忍受的高壓並在危機中翻盤。"],
  ["Scorpio", "天蠍座", 2, "太陽", "聖杯六（靈魂深情）", "秘境煉金師", "暗室點亮金爐、提煉真金之象", "洞察人性底層動機，擅長深度資本運作、心理療癒與核心技術攻關。"],
  ["Scorpio", "天蠍座", 3, "金星", "聖杯七（魅惑願景）", "魅影美學家", "夜蓮綻放於深池、神秘而迷人之象", "磁場神祕迷人，適合藝術影視、品牌魅力塑造、金融博弈與玄學研究。"],
  // Sagittarius 240°-270°
  ["Sagittarius", "射手座", 1, "水星", "權杖八（迅捷飛箭）", "疾風射手", "長弓離弦、直指千里之外之象", "學習力與行動速度極快，擅長跨領域知識變現與全球化佈局。"],
  ["Sagittarius", "射手座", 2, "月亮", "權杖九（遠行智者）", "星海領航員", "夜航觀星、歷經風浪仍守航線之象", "兼具直覺同理與大局哲思，適合教育導師、出版傳媒與長線投資。"],
  ["Sagittarius", "射手座", 3, "土星", "權杖十（重任大器）", "哲學巨塔", "肩扛火炬登頂雪峰之象", "能把宏大理想落地為扎實成果，具備開宗立派的厚重影響力。"],
  // Capricorn 270°-300°
  ["Capricorn", "摩羯座", 1, "木星", "星幣二（大局調度）", "山巔統籌者", "立於高峰調度商隊之象", "極具商業野心與宏觀佈局力，能在動盪市場中靈活平衡多方資源。"],
  ["Capricorn", "摩羯座", 2, "火星", "星幣三（精銳築城）", "鋼鐵執行官", "鑿山築城、令出必行之象", "目標感如雷射般精準，執行力與危機攻堅能力居黃道之冠。"],
  ["Capricorn", "摩羯座", 3, "太陽", "星幣四（王座守成）", "金印掌權者", "手握玉璽坐鎮宮闕之象", "天生具權威氣場與長期資產掌控力，越到中晚年聲望越隆。"],
  // Aquarius 300°-330°
  ["Aquarius", "水瓶座", 1, "金星", "寶劍五（破局奇策）", "未來美學家", "以星光編織新潮器物之象", "審美前衛、不隨波逐流，擅長引領新科技與亞文化潮流。"],
  ["Aquarius", "水瓶座", 2, "水星", "寶劍六（渡河革新）", "星際架構師", "御風渡海、設計未來藍圖之象", "抽象思維與系統發明能力極強，是 AI、軟體與前沿研究的天才區間。"],
  ["Aquarius", "水瓶座", 3, "月亮", "寶劍七（靈機妙計）", "群眾靈魂橋", "銀瓶傾注甘露予眾生之象", "理性中帶著深厚人道關懷，善於號召同頻社群推動時代變革。"],
  // Pisces 330°-360°
  ["Pisces", "雙魚座", 1, "土星", "聖杯八（出塵尋道）", "深海行者", "靜水深流、離塵求真之象", "將夢幻靈感轉化為具體作品的罕見實踐派雙魚，極具藝術厚度。"],
  ["Pisces", "雙魚座", 2, "木星", "聖杯九（福澤圓滿）", "祝福海洋", "滿潮映星、慈悲豐盛之象", "自帶極強貴人運與心想事成磁場，利於影視藝術、身心靈與慈善品牌。"],
  ["Pisces", "雙魚座", 3, "火星", "聖杯十（終極融合）", "覺醒夢想家", "巨浪化虹、勇於為愛與理想赴湯蹈火之象", "擁有罕見的精神行動力與感染力，能把靈感化為感動眾人的代表作。"],
];

export const ZODIAC_DECANS_36_DB: ZodiacDecanCanon[] = DECAN_RAW.map(
  ([signEn, signZh, decanNum, chaldeanRulerZh, tarotCardZh, titleZh, classicalImagery, modernTrait], idx) => ({
    index: idx + 1,
    signEn,
    signZh,
    decanNum,
    startLon: idx * 10,
    endLon: (idx + 1) * 10,
    chaldeanRulerZh,
    tarotCardZh,
    titleZh,
    classicalImagery,
    modernTrait,
  }),
);

export interface BehenianFixedStar {
  id: string;
  nameEn: string;
  nameZh: string;
  constellationZh: string;
  longitudeDeg: number; // J2025 tropical longitude (0..360)
  nature: string; // Ptolemaic planetary nature
  picatrixStone: string;
  picatrixHerb: string;
  classicalBlessing: string;
  modernGuidance: string;
}

/**
 * The 15 Medieval Behenian Fixed Stars (《Picatrix》 & Hermes Trismegistus),
 * tropical longitudes precessed accurately to epoch ~2025.
 */
export const BEHENIAN_FIXED_STARS_15_DB: BehenianFixedStar[] = [
  { id: "algol", nameEn: "Algol", nameZh: "大陵五（英仙惡魔星）", constellationZh: "英仙座", longitudeDeg: 56.3, nature: "土星・木星", picatrixStone: "鑽石", picatrixHerb: "黑藜蘆", classicalBlessing: "極致專注與破除恐懼的守護煞星", modernGuidance: "具極強危機爆發力與保護欲，切忌衝動極端，將強度轉化為核心專業即大成。" },
  { id: "pleiades", nameEn: "Alcyone (Pleiades)", nameZh: "昴宿六（七姊妹星團）", constellationZh: "金牛座", longitudeDeg: 60.2, nature: "月亮・火星", picatrixStone: "白水晶", picatrixHerb: "茴香", classicalBlessing: "藝術敏銳、跨國人脈與深層直覺", modernGuidance: "感受力與群眾共鳴力極高，適合影視美學、社群影響力與身心靈事業。" },
  { id: "aldebaran", nameEn: "Aldebaran", nameZh: "畢宿五（波斯四大王星・東）", constellationZh: "金牛座", longitudeDeg: 70.0, nature: "火星", picatrixStone: "紅寶石・石榴石", picatrixHerb: "乳薊", classicalBlessing: "誠信立業、榮耀統御與商業大富", modernGuidance: "四大王星之首！只要堅守商業誠信與原則底線，名聲與財富可達行業頂峰。" },
  { id: "capella", nameEn: "Capella", nameZh: "五車二（御夫主星）", constellationZh: "御夫座", longitudeDeg: 82.1, nature: "火星・水星", picatrixStone: "藍寶石", picatrixHerb: "百里香", classicalBlessing: "好奇求知、貴人提攜與自由聲望", modernGuidance: "思維活躍、善於跨界學習與連結高端人脈，利科技研究與國際公關。" },
  { id: "sirius", nameEn: "Sirius", nameZh: "天狼星（夜空最亮恆星）", constellationZh: "大犬座", longitudeDeg: 104.3, nature: "木星・火星", picatrixStone: "海藍寶・綠柱石", picatrixHerb: "杜松", classicalBlessing: "名揚天下、大志必成與權威守護", modernGuidance: "極具傳奇光環與放大效應，做對大方向可一舉成名，但須戒驕戒躁防過熱。" },
  { id: "procyon", nameEn: "Procyon", nameZh: "南河三（小犬主星）", constellationZh: "小犬座", longitudeDeg: 116.0, nature: "水星・火星", picatrixStone: "瑪瑙", picatrixHerb: "金盞花", classicalBlessing: "迅速崛起、機智應變與短線突破", modernGuidance: "反應快、搶佔先機能力驚人，成功後務必補足長線制度防得而復失。" },
  { id: "regulus", nameEn: "Regulus", nameZh: "軒轅十四（波斯四大王星・北）", constellationZh: "獅子座", longitudeDeg: 150.1, nature: "火星・木星", picatrixStone: "花崗岩・紅寶石", picatrixHerb: "艾草", classicalBlessing: "王者加冕、高位權柄與開創名譽", modernGuidance: "四大王星之王心！天生具領袖格局，唯忌報復心與傲慢，寬宏大度必登高峰。" },
  { id: "algorab", nameEn: "Algorab", nameZh: "軫宿三（烏鴉座星）", constellationZh: "烏鴉座", longitudeDeg: 193.7, nature: "火星・土星", picatrixStone: "黑瑪瑙", picatrixHerb: "牛蒡", classicalBlessing: "冷靜拆解、危機診斷與戰略防禦", modernGuidance: "具極強風控與看穿破綻的能力，適合稽核、資安、談判與重整工作。" },
  { id: "spica", nameEn: "Spica", nameZh: "角宿一（室女麥穗吉星）", constellationZh: "處女座", longitudeDeg: 204.1, nature: "金星・火星", picatrixStone: "祖母綠", picatrixHerb: "鼠尾草", classicalBlessing: "公認最吉恆星：才華洋溢、名利雙收、逢凶化吉", modernGuidance: "藝術、科學、商業與人緣皆受天恩加持，極利個人品牌、創作與高階專業成名。" },
  { id: "arcturus", nameEn: "Arcturus", nameZh: "大角星（牧夫開拓王星）", constellationZh: "牧夫座", longitudeDeg: 204.5, nature: "木星・火星", picatrixStone: "碧玉", picatrixHerb: "車前草", classicalBlessing: "開拓新路、遠行致富與正義領袖", modernGuidance: "天生開路先鋒，不走舊套路反而能以獨創方法贏得高聲望與豐厚回報。" },
  { id: "alphecca", nameEn: "Alphecca", nameZh: "貫索四（北冕明珠）", constellationZh: "北冕座", longitudeDeg: 222.5, nature: "金星・水星", picatrixStone: "黃玉", picatrixHerb: "迷迭香", classicalBlessing: "藝術品味、優雅社交與榮譽加身", modernGuidance: "氣質出眾、具美學與文字天分，適合精品、文創、設計與優雅外交。" },
  { id: "antares", nameEn: "Antares", nameZh: "心宿二（波斯四大王星・西）", constellationZh: "天蠍座", longitudeDeg: 250.0, nature: "火星・木星", picatrixStone: "紅瑪瑙", picatrixHerb: "馬兜鈴", classicalBlessing: "戰略膽識、浴火重生與大破大立", modernGuidance: "四大王星之火星之心！深沉果敢、能打硬仗，戒除執念極端即可成就大業。" },
  { id: "vega", nameEn: "Vega", nameZh: "織女星（天琴藝術之星）", constellationZh: "天琴座", longitudeDeg: 285.5, nature: "金星・水星", picatrixStone: "橄欖石", picatrixHerb: "冬青", classicalBlessing: "音樂藝術、溫雅磁場與靈感豐沛", modernGuidance: "自帶迷人藝術氣場與文化影響力，極利音樂、設計、品牌故事與跨界創作。" },
  { id: "deneb_algedi", nameEn: "Deneb Algedi", nameZh: "壘壁陣四（摩羯法度之星）", constellationZh: "摩羯座", longitudeDeg: 323.8, nature: "土星・木星", picatrixStone: "玉髓", picatrixHerb: "馬鬱蘭", classicalBlessing: "公正威望、制度建立與長者智慧", modernGuidance: "擅長訂立規則與承擔重任，適合法政、企業治理、金融合規與顧問導師。" },
  { id: "fomalhaut", nameEn: "Fomalhaut", nameZh: "北落師門（波斯四大王星・南）", constellationZh: "南魚座", longitudeDeg: 334.1, nature: "金星・水星", picatrixStone: "青金石", picatrixHerb: "薰衣草", classicalBlessing: "高遠理想、靈性藝術與傳奇聲望", modernGuidance: "四大王星之南星！以純粹理想與美學創作立身必能留名，忌為短期投機偏離初心。" },
];

export interface FixedStarHit {
  planetName: string;
  planetLon: number;
  star: BehenianFixedStar;
  orbDeg: number;
}

export interface AstroClassicsSummary {
  sunDecan: ZodiacDecanCanon | null;
  moonDecan: ZodiacDecanCanon | null;
  ascDecan: ZodiacDecanCanon | null;
  fixedStarHits: FixedStarHit[];
}

export function lookupDecanByLongitude(lon: number): ZodiacDecanCanon {
  const norm = ((lon % 360) + 360) % 360;
  const idx = Math.min(35, Math.max(0, Math.floor(norm / 10)));
  return ZODIAC_DECANS_36_DB[idx];
}

function angularDist(a: number, b: number): number {
  const diff = Math.abs((((a - b) % 360) + 360) % 360);
  return diff > 180 ? 360 - diff : diff;
}

const SIGN_BASE_LON_ZH: Record<string, number> = {
  牡羊座: 0, 金牛座: 30, 雙子座: 60, 巨蟹座: 90,
  獅子座: 120, 處女座: 150, 天秤座: 180, 天蠍座: 210,
  射手座: 240, 摩羯座: 270, 水瓶座: 300, 雙魚座: 330,
};

/**
 * Cross-reference a user's real NASA VSOP87 natal chart planets & Ascendant
 * with all 36 Hellenistic/Chaldean Decans & 15 Medieval Behenian Fixed Stars.
 */
export function analyzeAstroClassics(params: {
  planets: NatalPlanetPosition[];
  ascendantSign?: string;
  ascendantDegree?: number;
  ascendantLon?: number;
}): AstroClassicsSummary {
  const computedAscLon =
    typeof params.ascendantLon === "number"
      ? params.ascendantLon
      : typeof params.ascendantDegree === "number"
      ? params.ascendantDegree >= 30
        ? params.ascendantDegree % 360
        : (SIGN_BASE_LON_ZH[params.ascendantSign || ""] ?? 0) + params.ascendantDegree
      : undefined;

  const findLon = (match: string): number | undefined => {
    const p = params.planets.find(
      (pl) => pl.name === match || pl.name.includes(match) || (pl.symbol && pl.symbol === match),
    );
    return p?.longitude;
  };

  const sunLon = findLon("太陽") ?? findLon("Sun");
  const moonLon = findLon("月亮") ?? findLon("Moon");

  const sunDecan = typeof sunLon === "number" ? lookupDecanByLongitude(sunLon) : null;
  const moonDecan = typeof moonLon === "number" ? lookupDecanByLongitude(moonLon) : null;
  const ascDecan =
    typeof computedAscLon === "number"
      ? lookupDecanByLongitude(computedAscLon)
      : null;

  const checkPoints: Array<{ name: string; lon: number }> = params.planets
    .filter((p) => typeof p.longitude === "number")
    .map((p) => ({ name: p.name, lon: p.longitude }));
  if (typeof computedAscLon === "number") {
    checkPoints.push({ name: "上升點 ASC", lon: computedAscLon });
  }

  const fixedStarHits: FixedStarHit[] = [];
  for (const pt of checkPoints) {
    for (const star of BEHENIAN_FIXED_STARS_15_DB) {
      const orb = angularDist(pt.lon, star.longitudeDeg);
      if (orb <= 2.2) {
        fixedStarHits.push({
          planetName: pt.name,
          planetLon: pt.lon,
          star,
          orbDeg: Number(orb.toFixed(2)),
        });
      }
    }
  }
  fixedStarHits.sort((a, b) => a.orbDeg - b.orbDeg);

  return {
    sunDecan,
    moonDecan,
    ascDecan,
    fixedStarHits,
  };
}

import type {
  DrawnTarotCard,
  TarotPictorialCardMeta,
  TarotPictorialGaze,
  TarotPictorialInteractionReport,
  TarotPictorialItemSide,
  TarotPictorialPairLink,
} from "../types";

/**
 * 78/78 Visually Audited Rider-Waite-Smith (1909 Pamela Colman Smith) Pictorial Interaction DB (v2.0)
 * Every single card's gaze direction, body movement direction, item/object placement & extension side,
 * key items, atmosphere tone, figure density, and visual motifs have been directly verified against
 * the exact artwork plates in /public/tarot/*.jpg!
 */

interface RawPictorialSpec {
  gaze: TarotPictorialGaze;
  bodyFacing: "right" | "left" | "front" | "away" | "still";
  itemSide: TarotPictorialItemSide;
  keyItems: string[];
  actionVector: string;
  sceneTone: TarotPictorialCardMeta["sceneTone"];
  figureCount: TarotPictorialCardMeta["figureCount"];
  visualTags: string[];
}

export const RWS_PICTORIAL_78_DB: Record<string, RawPictorialSpec> = {
  // === 22 MAJOR ARCANA (Visually Verified on sheet_1_major.png) ===
  "major-0": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "both",
    keyItems: ["行囊手杖（左端握持、紅袋垂於右上）", "白玫瑰（右側伸出）", "白犬（右下朝左躍起）", "懸崖邊緣（左下）"],
    actionVector: "雙足朝左側懸崖邊緣無畏邁步、仰首望向左上方晴空，右手持杖、左手向右伸出白玫瑰",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["太陽", "山巒", "白狗", "玫瑰百合", "金色光環"],
  },
  "major-1": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["高舉法杖（左上指天）", "四元素祭壇（左下）", "無限符號（頭頂）", "左手食指（右下指地）"],
    actionVector: "正面直視觀者，右手舉杖接引天上能量、左手指向大地落實顯化",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["金色光環", "玫瑰百合", "法器祭壇", "無限符號"],
  },
  "major-2": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "center",
    keyItems: ["TORA 密卷（懷中）", "黑白雙柱 B/J（左右）", "新月（足下）", "石榴帷幔（身後）"],
    actionVector: "端坐黑白雙柱中央靜持密卷，目光沉靜穿透直視觀者",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["雙柱", "星月", "水域", "帷幔", "皇冠"],
  },
  "major-3": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "left",
    keyItems: ["金星權杖（左上）", "金星愛心盾牌（左下）", "十二星冠（頭頂）", "豐饒麥田瀑布（背景）"],
    actionVector: "悠然斜倚軟墊正面端坐，右手高執權杖、背後豐收麥田與流水源源不絕",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["皇冠", "水域", "麥田花園", "金色光環"],
  },
  "major-4": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["生命十字權杖（左側）", "黃金權球（右側）", "公羊頭石座（中央）", "赤紅荒山（背景）"],
    actionVector: "身披鐵甲端坐石座正面凝視，左右分執生命十字與金球建立不可動搖秩序",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["皇冠", "山巒", "王座", "紅袍"],
  },
  "major-5": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["祝福手印（左上）", "三重教宗十字杖（右側）", "交叉雙鑰匙（足前）", "雙柱（背景）"],
    actionVector: "端坐雙柱聖座面向前方，右手舉起祝福、左手執教杖向兩位門徒授法",
    sceneTone: "stone_throne",
    figureCount: "crowd",
    visualTags: ["雙柱", "皇冠", "王座", "鑰匙"],
  },
  "major-6": {
    gaze: "dual",
    bodyFacing: "front",
    itemSide: "up",
    keyItems: ["大天使拉斐爾（上方居中）", "生命善惡樹（左右兩側）", "烈日（正上）", "紫山（中下）"],
    actionVector: "右側男性凝望左側女性，女性仰望上方天使與太陽，構成三層覺察連結",
    sceneTone: "golden_dawn",
    figureCount: "duo",
    visualTags: ["太陽", "山巒", "天使雲端", "生命之樹"],
  },
  "major-7": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "center",
    keyItems: ["黑白雙獅身人面獸（左下／右下）", "星辰華蓋（上方）", "短杖（右手右側）", "城邦（身後）"],
    actionVector: "披甲戰士正面駕馭黑白雙獸衝出城牆，以強大意志統御對立拉扯",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["城堡", "皇冠", "星月", "戰車獅獸"],
  },
  "major-8": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["赤紅雄獅（偏左側）", "頭頂無限符號（上方）", "花環腰帶（身側）", "藍山（遠左）"],
    actionVector: "白衣女子身體與視線溫柔傾身向左，雙手輕柔撫合左側雄獅巨口",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["無限符號", "山巒", "雄獅", "金色光環"],
  },
  "major-9": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["六芒星明燈（高提左側）", "長木杖（手中）", "雪峰（足下）"],
    actionVector: "灰袍隱者立於雪峰面向左方，右手高提明燈向左照亮過往與深層真相",
    sceneTone: "storm_night",
    figureCount: "solo",
    visualTags: ["山巒", "明燈星芒", "手杖"],
  },
  "major-10": {
    gaze: "front",
    bodyFacing: "still",
    itemSide: "center",
    keyItems: ["命運巨輪（中央）", "四角雲端聖獸（四角）", "執劍獅身人面（頂端）", "蛇與阿努比斯（左右）"],
    actionVector: "命運巨輪在中央自轉，四角聖獸各自展卷，週期流轉超乎個人微觀掌控",
    sceneTone: "golden_dawn",
    figureCount: "hand_emblem",
    visualTags: ["雲端聖獸", "命運輪盤", "金色光環"],
  },
  "major-11": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["直立寶劍（左側舉起）", "黃金天秤（右側平持）", "紫紅帷幔與雙柱（背景）"],
    actionVector: "端坐正中直視觀者，左手高舉利劍於畫面左側、右手平持天秤於右側裁決公平",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["雙柱", "天秤寶劍", "皇冠", "帷幔"],
  },
  "major-12": {
    gaze: "front",
    bodyFacing: "still",
    itemSide: "down",
    keyItems: ["發芽倒吊木架（上方）", "頭頂金色光環（下方）"],
    actionVector: "單足倒懸於生機木架之上、神情安然直視前方，以逆向視野沉澱頓悟",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["金色光環", "懸掛木架"],
  },
  "major-13": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["白馬與黑甲騎士（由左向右）", "白玫瑰黑旗（右上高舉）", "雙塔間黎明太陽（遠右）"],
    actionVector: "黑甲騎士策白馬由左向右不可阻擋地前進，迎向遠方右側雙塔間升起的曙光",
    sceneTone: "storm_night",
    figureCount: "crowd",
    visualTags: ["駿馬", "太陽", "雙柱", "水域", "白玫瑰旗"],
  },
  "major-14": {
    gaze: "down",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["傾注雙聖杯（右高杯向左低杯調和）", "小徑與日出（遠左）", "鳶尾花（右下）", "水池（足下）"],
    actionVector: "紅翼天使正面佇立一足踏水一足踩地，低眸專注看著雙杯間流轉的水流精準調和",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["水域", "太陽", "山巒", "天使雲端", "聖杯"],
  },
  "major-15": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["向下火把（右側點燃尾焰）", "寬鬆頸鍊（中央下方）", "倒五芒星（額頭）"],
    actionVector: "惡魔高坐黑台正面俯視，火把與鎖鏈將男女困於慾望契約與執念循環",
    sceneTone: "storm_night",
    figureCount: "crowd",
    visualTags: ["鎖鏈束縛", "火把火焰", "暗夜黑幕"],
  },
  "major-16": {
    gaze: "down",
    bodyFacing: "away",
    itemSide: "down",
    keyItems: ["天雷閃電（右上劈落）", "震飛皇冠（左上）", "急墜雙人（左右兩側）"],
    actionVector: "閃電自右上方直劈高塔震落皇冠，兩人頭下腳上急墜打破虛假高牆",
    sceneTone: "storm_night",
    figureCount: "duo",
    visualTags: ["高塔雷電", "皇冠", "暗夜黑幕", "火焰火花"],
  },
  "major-17": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["雙水壺清泉（傾注左水右地）", "大八芒金星與七小星（上方）", "黑鳥大樹（遠右）"],
    actionVector: "女子跪於池畔面向左側，右手將清泉倒入水池、左手滋養大地，頭頂星光朗照",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["水域", "星月", "山巒", "飛鳥"],
  },
  "major-18": {
    gaze: "up",
    bodyFacing: "still",
    itemSide: "up",
    keyItems: ["滿月側臉（高懸正上）", "螯蝦水池（底中）", "狼與犬（中左／中右）", "灰白雙塔（左右）"],
    actionVector: "螯蝦自深水爬出沿曲徑穿越狼犬雙塔，仰望上方月輪步入未知潛意識",
    sceneTone: "storm_night",
    figureCount: "hand_emblem",
    visualTags: ["星月", "雙柱", "水域", "山巒", "白狗"],
  },
  "major-19": {
    gaze: "front",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["赤子騎白馬（朝右奔行）", "飄揚橘紅旗幟（揮向右側）", "向日葵花牆（背後）", "耀眼太陽（正上）"],
    actionVector: "赤子張臂騎白馬朝右迎面奔來、紅旗向右飛揚，陽光普照毫無遮蔽",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["太陽", "駿馬", "紅旗", "花園石牆"],
  },
  "major-20": {
    gaze: "up",
    bodyFacing: "front",
    itemSide: "up",
    keyItems: ["天使號角十字旗（正上）", "海面石棺群像（下方仰望）", "遠方雪山（背景）"],
    actionVector: "雲端大天使吹響號角，水面眾人雙臂張開仰望天際回應覺醒召喚",
    sceneTone: "water_mist",
    figureCount: "crowd",
    visualTags: ["天使雲端", "水域", "山巒", "號角十字"],
  },
  "major-21": {
    gaze: "left",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["雙短杖（左右手分持）", "橢圓月桂花環（環繞）", "四角四聖獸（四角）"],
    actionVector: "舞者手持雙杖於月桂花環中輕盈旋轉，頭微向左回望過往旅程圓滿收官",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["雲端聖獸", "月桂花環", "無限符號"],
  },

  // === WANDS (14 — Visually Verified on sheet_2_wands.png) ===
  "wands-1": {
    gaze: "left",
    bodyFacing: "still",
    itemSide: "left",
    keyItems: ["雲中神手（自右側伸向左握杖）", "發芽權杖（直立中央）", "山丘城堡河流（底部）"],
    actionVector: "雲中神手自右側雲團伸出握緊發芽權杖直指天際，點燃行動火種",
    sceneTone: "golden_dawn",
    figureCount: "hand_emblem",
    visualTags: ["權杖花葉", "城堡", "山巒", "水域"],
  },
  "wands-2": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["地球儀（右手托於左側）", "兩根權杖（前左／背後右）", "城垛遠海群山（左側視野）"],
    actionVector: "紅袍領主立於城牆面向左側，手托地球儀望向左方海面與山嶺籌謀遠圖",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["城堡", "水域", "山巒", "地球權杖"],
  },
  "wands-3": {
    gaze: "away",
    bodyFacing: "away",
    itemSide: "right",
    keyItems: ["右手緊扶右側長杖", "金黃海面三艘商船（遠方）", "左後一根守勢權杖"],
    actionVector: "背對觀者立於高崖手扶右側權杖，極目遠眺金黃海面上已啟航的商船隊",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["水域", "舟船", "山巒", "金色光環"],
  },
  "wands-4": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "center",
    keyItems: ["四杖花環凱旋門（前景）", "雙人高舉花束（中央）", "尖頂城堡（中後）"],
    actionVector: "四根權杖搭起花環慶典門，雙人在城堡前舉花歡呼迎接階段性圓滿",
    sceneTone: "golden_dawn",
    figureCount: "crowd",
    visualTags: ["城堡", "花環慶典", "權杖花葉"],
  },
  "wands-5": {
    gaze: "dual",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["五根交叉長杖（中央碰撞）", "五位不同服色青年"],
    actionVector: "五名青年舉杖相互交錯角力，彼此視線對峙、各不相讓的激烈切磋",
    sceneTone: "golden_dawn",
    figureCount: "crowd",
    visualTags: ["權杖花葉", "混戰競爭"],
  },
  "wands-6": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["白馬（朝右昂首前進）", "掛月桂花環長杖（右側高舉）", "群眾權杖（身後左側簇擁）"],
    actionVector: "桂冠勝者騎乘白馬由左向右凱旋行進，高舉掛冠權杖受眾人擁戴",
    sceneTone: "golden_dawn",
    figureCount: "crowd",
    visualTags: ["駿馬", "月桂花環", "權杖花葉"],
  },
  "wands-7": {
    gaze: "front",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["高地防衛長杖（斜揮向右下方）", "六根進逼權杖（下方圍逼）", "高崖地勢（腳下）"],
    actionVector: "綠衣勇士佔據高坡正面迎視下方敵手，身體微向右傾雙手揮杖斜擋六根進逼長杖",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["山巒", "權杖花葉"],
  },
  "wands-8": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["八根齊飛權杖（左上斜射右下）", "翠綠河谷小丘（底部）"],
    actionVector: "八根發芽權杖排成平行陣列，由左上方高速斜射向右下方即將落地",
    sceneTone: "golden_dawn",
    figureCount: "hand_emblem",
    visualTags: ["權杖花葉", "水域", "山巒"],
  },
  "wands-9": {
    gaze: "left",
    bodyFacing: "front",
    itemSide: "left",
    keyItems: ["手中防禦長杖（緊握）", "身後八根木柵欄（左側整齊排列）", "額頭繃帶（舊傷警覺）"],
    actionVector: "頭裹繃帶的守衛正面抱杖立於木柵前，眼神卻警覺斜睨左側提防舊敵再犯",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["權杖花葉", "山巒", "防禦圍籬"],
  },
  "wands-10": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["十根沉重權杖（抱於身前遮擋視線）", "遠方紅頂城鎮（右下目標）"],
    actionVector: "男子雙臂硬抱十根長杖彎腰向右走往城鎮，重擔幾乎完全擋住前方視野",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["城堡", "權杖花葉"],
  },
  "wands-11": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["高大發芽權杖（握於右側）", "沙漠金字塔（背景底部）", "火蜥蜴外衣"],
    actionVector: "侍者立於沙漠面向右側，雙手握杖仰望右上方新芽充滿好奇與啟程衝動",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["權杖花葉", "山巒", "金色光環"],
  },
  "wands-12": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["騰躍駿馬（朝左猛衝）", "高舉權杖（左前方）", "火羽頭盔與披風", "三座金字塔（左下）"],
    actionVector: "火紅披風騎士策動揚蹄駿馬由右向左疾馳衝鋒，高舉權杖氣勢如虹",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["駿馬", "權杖花葉", "山巒", "火焰披風"],
  },
  "wands-13": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["權杖（左側握持）", "向日葵（右側高舉）", "黑貓（足前正中）", "雙獅王座"],
    actionVector: "權杖皇后端坐獅座正面直視觀者，左手持向日葵展現魅力、右手握杖自信掌局",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "權杖花葉", "雄獅"],
  },
  "wands-14": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["發芽權杖（握於左側）", "火蜥蜴披風與小蜥蜴（右下）", "獅紋王座"],
    actionVector: "火之國王側坐獅紋王座面向左側，右手穩握長杖隨時準備起身主導全局",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "權杖花葉", "雄獅"],
  },

  // === CUPS (14 — Visually Verified on sheet_3_cups.png) ===
  "cups-1": {
    gaze: "left",
    bodyFacing: "still",
    itemSide: "left",
    keyItems: ["雲中神手（自右側伸向左捧杯）", "湧泉五流金杯（中央）", "銜餅白鴿（頂端）", "蓮池（底）"],
    actionVector: "神手自右側雲中伸出向左托起滿溢聖杯，白鴿降臨注入純淨情感祝福",
    sceneTone: "water_mist",
    figureCount: "hand_emblem",
    visualTags: ["水域", "聖杯", "飛鳥", "金色光環"],
  },
  "cups-2": {
    gaze: "dual",
    bodyFacing: "front",
    itemSide: "center",
    keyItems: ["雙人對舉金杯（正中交會）", "翼獅雙蛇杖（上方）", "遠山小屋（背景）"],
    actionVector: "左右男女正面相向對視、舉杯交換承諾，能量在畫面正中央形成完美共鳴",
    sceneTone: "golden_dawn",
    figureCount: "duo",
    visualTags: ["聖杯", "雄獅", "城堡", "金色光環"],
  },
  "cups-3": {
    gaze: "dual",
    bodyFacing: "front",
    itemSide: "up",
    keyItems: ["三杯高舉相碰（上方居中）", "豐收瓜果花籃（腳畔）"],
    actionVector: "三位女子圍成圓舞高舉聖杯碰杯慶賀，洋溢共享喜悅與同盟情誼",
    sceneTone: "golden_dawn",
    figureCount: "crowd",
    visualTags: ["聖杯", "麥田花園"],
  },
  "cups-4": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["雲中遞來第四杯（自左側伸入）", "三只靜止聖杯（左下）", "雙臂環胸坐姿（右側樹下）"],
    actionVector: "男子背靠右側大樹面向左側低頭盯著三杯，對左側雲中遞來的新杯視而不見",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["聖杯", "大樹"],
  },
  "cups-5": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "right",
    keyItems: ["三只打翻聖杯（左下哀悼）", "兩只直立完好聖杯（身後右側）", "過河小橋與遠城（右後）"],
    actionVector: "黑袍人垂首面向左側沉溺於三只翻覆酒杯，完全背對身後右側尚存的兩只完好聖杯與小橋",
    sceneTone: "storm_night",
    figureCount: "solo",
    visualTags: ["聖杯", "水域", "城堡"],
  },
  "cups-6": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["盛白花聖杯（向左遞向右方女孩）", "五只花杯（周圍）", "古樸城牆（左上）"],
    actionVector: "左側男童俯身向右遞出插滿白花的金杯，右側女孩欣喜接過，充滿念舊善意",
    sceneTone: "golden_dawn",
    figureCount: "duo",
    visualTags: ["聖杯", "城堡", "玫瑰百合"],
  },
  "cups-7": {
    gaze: "away",
    bodyFacing: "away",
    itemSide: "up",
    keyItems: ["七個雲中幻象杯（上方扇開：珠寶、桂冠、城堡、毒蛇等）", "黑影背身舉手（左下）"],
    actionVector: "黑影人背對觀者立於左下角，舉起右手望向雲霧裡七個真假難辨的誘惑聖杯",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["聖杯", "城堡", "皇冠", "雲端幻象"],
  },
  "cups-8": {
    gaze: "away",
    bodyFacing: "away",
    itemSide: "right",
    keyItems: ["八只整齊聖杯（前景左下留置）", "紅袍行者拄杖（向右上方群山走去）", "日月蝕月輪（左上）"],
    actionVector: "紅袍行者背對前景八個聖杯，拄杖堅決走向右上方夜色群山開啟追尋新程",
    sceneTone: "storm_night",
    figureCount: "solo",
    visualTags: ["星月", "水域", "山巒", "聖杯"],
  },
  "cups-9": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "center",
    keyItems: ["九隻金杯圓弧陣（身後高台）", "雙臂環胸滿足微笑（正中）"],
    actionVector: "紅帽富商雙臂抱胸直視觀者露齒微笑，背後九隻金杯一字排開盡顯滿足",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["聖杯", "金色光環"],
  },
  "cups-10": {
    gaze: "away",
    bodyFacing: "away",
    itemSide: "up",
    keyItems: ["十杯彩虹拱門（高懸正上）", "相擁伴侶舉臂（左下）", "嬉戲雙童與小屋（右下）"],
    actionVector: "伴侶並肩背身面向遠方家園張開雙臂，仰望上方十杯彩虹祝福",
    sceneTone: "golden_dawn",
    figureCount: "crowd",
    visualTags: ["聖杯", "水域", "彩虹祝福", "麥田花園"],
  },
  "cups-11": {
    gaze: "left",
    bodyFacing: "front",
    itemSide: "left",
    keyItems: ["托舉金杯與躍出藍魚（左側）", "起伏藍浪（身後）"],
    actionVector: "侍者立於水濱頭向左轉，驚喜注視左手邊金杯裡探頭而出的靈感之魚",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["水域", "聖杯"],
  },
  "cups-12": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["平舉金杯（穩穩遞向右側）", "溫馴白馬（緩步向右）", "溪流紅崖（下方背景）"],
    actionVector: "帶翼頭盔騎士乘白馬由左向右優雅前行，右手平舉金杯如信使般誠摯遞出邀約",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["駿馬", "水域", "山巒", "聖杯"],
  },
  "cups-13": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["天使耳華麗蓋杯（雙手捧於左側）", "貝殼寶座與彩石水岸"],
    actionVector: "聖杯皇后側坐海濱石座面向左側，全神貫注凝視左側雙手捧著的神秘蓋杯",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["水域", "王座", "皇冠", "聖杯"],
  },
  "cups-14": {
    gaze: "right",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["大金杯（左側右手握持）", "短權杖（右側左手執）", "躍水藍魚（遠左）", "紅帆船（遠右）"],
    actionVector: "聖杯國王端坐狂濤中央石座、眼神從容望向右側遠方，胸前佩魚墜在巨浪中保持定靜",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["水域", "舟船", "王座", "皇冠", "聖杯"],
  },

  // === SWORDS (14 — Visually Verified on sheet_4_swords.png) ===
  "swords-1": {
    gaze: "up",
    bodyFacing: "still",
    itemSide: "up",
    keyItems: ["雲中神手（自左側伸向右握劍）", "貫穿皇冠利劍（直指正上）", "橄欖枝與棕櫚葉（頂端）"],
    actionVector: "神手自左側雲中伸出緊握寶劍直刺天際，穿破皇冠宣告清醒決斷與真相",
    sceneTone: "stone_throne",
    figureCount: "hand_emblem",
    visualTags: ["天秤寶劍", "皇冠", "山巒"],
  },
  "swords-2": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["蒙眼白布（眼部）", "雙劍交叉封鎖胸前（左右展開）", "新月與暗礁海面（背後）"],
    actionVector: "蒙眼白衣女子端坐海前正面朝外，雙劍交叉擋在胸口呈現進退兩難與拒絕看見",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["蒙眼", "天秤寶劍", "水域", "星月"],
  },
  "swords-3": {
    gaze: "front",
    bodyFacing: "still",
    itemSide: "center",
    keyItems: ["三柄斜穿利劍（直刺中央）", "赤紅之心", "烏雲驟雨"],
    actionVector: "三把冷鋒利劍交叉貫穿紅心，風雨背景直白攤開心痛、失落或殘酷真相",
    sceneTone: "storm_night",
    figureCount: "hand_emblem",
    visualTags: ["天秤寶劍", "暗夜黑幕"],
  },
  "swords-4": {
    gaze: "up",
    bodyFacing: "still",
    itemSide: "center",
    keyItems: ["三柄倒懸壁劍（上方）", "一柄橫劍（棺側下方）", "彩繪聖窗（左上）"],
    actionVector: "騎士雙手合十平躺石棺朝上靜默休養，暫時撤出戰場修復心智與體力",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["天秤寶劍", "彩繪聖窗"],
  },
  "swords-5": {
    gaze: "left",
    bodyFacing: "front",
    itemSide: "left",
    keyItems: ["懷抱三柄寶劍（右側站立）", "地上棄置兩劍（左下）", "兩位敗退背影（遠左）"],
    actionVector: "勝者懷抱長劍立於右方，嘴角微揚回眸斜視左側落寞離去的對手，贏了爭論卻輸了和氣",
    sceneTone: "storm_night",
    figureCount: "crowd",
    visualTags: ["天秤寶劍", "水域", "山巒"],
  },
  "swords-6": {
    gaze: "away",
    bodyFacing: "away",
    itemSide: "right",
    keyItems: ["六柄直立船首劍（右側船頭）", "撐篙船夫與披風母子（背身）", "右波濤／左靜水"],
    actionVector: "船夫背身撐篙載著母子渡水前行，帶著傷痛記憶緩緩駛離動盪海岸",
    sceneTone: "water_mist",
    figureCount: "crowd",
    visualTags: ["水域", "舟船", "天秤寶劍"],
  },
  "swords-7": {
    gaze: "right",
    bodyFacing: "left",
    itemSide: "right",
    keyItems: ["懷抱五柄寶劍（急抱胸前）", "留置兩劍與軍營帳篷（右側身後）"],
    actionVector: "【身眼分離】雙腳躡手朝左側溜走，雙眼卻不斷向右回頭偷瞄身後營地與剩餘兩劍",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["天秤寶劍", "軍營帳篷"],
  },
  "swords-8": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "right",
    keyItems: ["蒙眼與綁繩（未縛雙足）", "八柄插地寶劍（左右圍繞偏右）", "高崖城堡（遠右）"],
    actionVector: "紅衣女子蒙眼受縛正面立於水窪，被八劍包圍卻其實只要鬆開思維束縛即可脫困",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["蒙眼", "鎖鏈束縛", "天秤寶劍", "城堡", "水域"],
  },
  "swords-9": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "left",
    keyItems: ["九柄橫懸利劍（背後左側密排）", "雙手掩面（右側床榻）", "星象拼布被"],
    actionVector: "深夜在床榻面向右側雙手掩面崩潰，背後左側九把橫劍如揮之不去的焦慮念頭",
    sceneTone: "storm_night",
    figureCount: "solo",
    visualTags: ["暗夜黑幕", "天秤寶劍"],
  },
  "swords-10": {
    gaze: "down",
    bodyFacing: "right",
    itemSide: "up",
    keyItems: ["十柄插背寶劍（全幅直貫）", "金黃破曉曙光（遠方海平面）", "純黑夜空（上方）"],
    actionVector: "男子伏地受十劍貫背至徹底終結，但遠方海天交界已透出無法逆轉的黎明金光",
    sceneTone: "storm_night",
    figureCount: "solo",
    visualTags: ["暗夜黑幕", "天秤寶劍", "水域", "太陽"],
  },
  "swords-11": {
    gaze: "left",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["雙手斜舉長劍（指向右上方）", "亂雲與群鳥（上方高風）"],
    actionVector: "【身眼分離】身體與寶劍擺出向右進攻架勢，雙眼卻警覺回瞄左側風吹草動",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["天秤寶劍", "飛鳥", "山巒"],
  },
  "swords-12": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["前揮長劍（直劈左前方）", "疾馳白馬（高速向左）", "狂風飛鳥與歪樹"],
    actionVector: "鎧甲騎士策白馬逆風由右向左全速衝鋒，長劍直劈左前方毫不猶豫",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["駿馬", "天秤寶劍", "飛鳥"],
  },
  "swords-13": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["直立寶劍（右手居中高舉）", "伸出左手（向右示意邊界與對話）", "雲端飛鳥"],
    actionVector: "寶劍皇后側坐石座面向右側，右手筆直舉劍、左手向右伸出劃清界線並邀約直談",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "天秤寶劍", "飛鳥", "水域"],
  },
  "swords-14": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "left",
    keyItems: ["微傾寶劍（左側右手握持）", "蝶紋石座（正中）", "成雙飛鳥"],
    actionVector: "寶劍國王端坐石座正面凝視觀者，以冷靜無私的邏輯與客觀規則定奪是非",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "天秤寶劍", "飛鳥"],
  },

  // === PENTACLES (14 — Visually Verified on sheet_5_pentacles.png) ===
  "pentacles-1": {
    gaze: "right",
    bodyFacing: "still",
    itemSide: "right",
    keyItems: ["雲中神手（自左側伸向右托幣）", "純金五芒星幣（居中偏右）", "玫瑰花園拱門與遠山（底）"],
    actionVector: "神手自左側雲端伸出向右捧獻純金星幣，下方花拱小徑通往實質豐收起點",
    sceneTone: "earth_garden",
    figureCount: "hand_emblem",
    visualTags: ["金色光環", "麥田花園", "山巒", "玫瑰百合"],
  },
  "pentacles-2": {
    gaze: "right",
    bodyFacing: "front",
    itemSide: "both",
    keyItems: ["無限緞帶與雙金幣（左右拋接）", "驚濤駭浪中雙船（背後）"],
    actionVector: "紅帽舞者正面起舞、頭與眼神偏向右側注視拋接中的金幣，在背後風浪裡精準控節奏",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["無限符號", "水域", "舟船"],
  },
  "pentacles-3": {
    gaze: "dual",
    bodyFacing: "front",
    itemSide: "center",
    keyItems: ["三幣雕花石拱（正上）", "工匠鑿刀（左側）", "建築師設計圖（右側）"],
    actionVector: "左側工匠面向右側與修士、建築師圍圖討論，三方專業對焦共築高品質成果",
    sceneTone: "stone_throne",
    figureCount: "crowd",
    visualTags: ["彩繪聖窗", "合作建造"],
  },
  "pentacles-4": {
    gaze: "front",
    bodyFacing: "front",
    itemSide: "center",
    keyItems: ["胸前懷抱金幣", "頭頂金幣皇冠", "雙足緊踩兩幣", "繁華城鎮（身後）"],
    actionVector: "守財者正面坐穩緊抱四枚金幣不鬆手，背對身後繁華城市防禦心極強",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["皇冠", "城堡"],
  },
  "pentacles-5": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "up",
    keyItems: ["發光五幣彩繪聖窗（上方身後）", "拐杖與風雪（下方左側）"],
    actionVector: "風雪暗夜裡兩位困頓者低頭向左艱行，卻沒抬頭看見近在咫尺的溫暖彩窗援助",
    sceneTone: "storm_night",
    figureCount: "duo",
    visualTags: ["暗夜黑幕", "彩繪聖窗"],
  },
  "pentacles-6": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["傾倒金幣右手（向左施予）", "公平天秤（右側左手平持）", "左右兩位跪者"],
    actionVector: "紅袍商賈俯首向左側跪者施予金幣，同時在右側高舉天秤衡量互惠與資源流向",
    sceneTone: "earth_garden",
    figureCount: "crowd",
    visualTags: ["天秤寶劍", "城堡"],
  },
  "pentacles-7": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["七枚結實金幣灌木（左側）", "長柄農鋤（雙手倚靠）"],
    actionVector: "農夫雙手倚鋤停工，面向左側低頭審視七枚尚未全熟的金幣評估投報比",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["麥田花園", "山巒"],
  },
  "pentacles-8": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["鑿錘與工作台（朝右精雕）", "六枚完工金幣木柱（右側整排）", "遠城（遠左）"],
    actionVector: "工匠背對遠城面向右側低頭專注雕琢第八枚金幣，旁若無人打磨硬核手藝",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["城堡", "合作建造"],
  },
  "pentacles-9": {
    gaze: "right",
    bodyFacing: "front",
    itemSide: "right",
    keyItems: ["停棲獵鷹（右側左手托起）", "六枚金幣葡萄藤（左下）", "三枚金幣（右下）", "遠方莊園（背景）"],
    actionVector: "盛裝女子漫步自家葡萄園，頭轉向右側從容凝視左手戴帽獵鷹，獨立富足",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["麥田花園", "城堡", "飛鳥", "金色光環"],
  },
  "pentacles-10": {
    gaze: "dual",
    bodyFacing: "right",
    itemSide: "center",
    keyItems: ["生命之樹十幣陣（全幅）", "白袍長者與雙白犬（左下）", "石拱下家族夫妻孩童（右側）"],
    actionVector: "左下長者面向右側安詳注視石拱內三代家族團聚，象徵家業傳承與厚實根基",
    sceneTone: "earth_garden",
    figureCount: "crowd",
    visualTags: ["城堡", "白狗", "生命之樹"],
  },
  "pentacles-11": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["雙手托舉懸浮星幣（右上方）", "綠野山丘與遠林"],
    actionVector: "紅帽學徒立於綠原面向右側，雙手慎重托起右上方星幣專心研習生財技能",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["麥田花園", "山巒", "金色光環"],
  },
  "pentacles-12": {
    gaze: "right",
    bodyFacing: "right",
    itemSide: "right",
    keyItems: ["雙手穩捧金幣（延伸向右側）", "沉穩黑馬（靜立朝右）", "已耕農田（下方）"],
    actionVector: "星幣騎士跨坐沉穩黑馬面向右側耕地，穩穩捧出金幣一步一腳印兌現承諾",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["駿馬", "麥田花園", "金色光環"],
  },
  "pentacles-13": {
    gaze: "left",
    bodyFacing: "left",
    itemSide: "left",
    keyItems: ["懷抱大金幣（左側膝上）", "玫瑰花拱王座", "奔躍野兔（右下）"],
    actionVector: "星幣皇后坐於花拱寶座面向左側低頭溫柔捧看金幣，兼顧務實豐盛與生活質感",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "麥田花園", "玫瑰百合"],
  },
  "pentacles-14": {
    gaze: "down",
    bodyFacing: "front",
    itemSide: "right",
    keyItems: ["大腿穩置星幣（右側）", "黃金權杖（左側）", "葡萄錦袍與牛首石座", "城堡（遠右）"],
    actionVector: "星幣國王身披葡萄錦袍端坐牛首石座，低眸穩守手中權杖與星幣坐擁實體版圖",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "城堡", "麥田花園"],
  },
};

const GAZE_LABELS: Record<TarotPictorialGaze, string> = {
  right: "面向右方（推進未來）",
  left: "面向左方（回望內省）",
  front: "直視前方（對觀者發聲）",
  away: "背身轉離（退場割捨）",
  up: "仰望上方（高維感召）",
  down: "低頭聚焦（落地深耕）",
  dual: "雙向互望（多方張力）",
};

const BODY_LABELS: Record<RawPictorialSpec["bodyFacing"], string> = {
  right: "身體朝右推進",
  left: "身體朝左回行",
  front: "正面端坐／直立",
  away: "背對鏡頭遠行",
  still: "靜態象徵構圖",
};

const ITEM_SIDE_LABELS: Record<TarotPictorialItemSide, string> = {
  right: "物品延伸向右側 ➔",
  left: "⟵ 物品延伸向左側",
  both: "左右雙側並陳",
  up: "物品直指上方 ↑",
  down: "物品向下落實 ↓",
  center: "物品凝聚於中央",
};

const TONE_LABELS: Record<TarotPictorialCardMeta["sceneTone"], string> = {
  golden_dawn: "金黃朗照（明朗顯化）",
  storm_night: "暗夜風暴（危機張力）",
  water_mist: "水域藍霧（感性流動）",
  earth_garden: "大地花園（務實豐收）",
  stone_throne: "聖殿石座（秩序權威）",
};

const FIGURE_LABELS: Record<TarotPictorialCardMeta["figureCount"], string> = {
  solo: "獨處／單兵主場",
  duo: "雙人互動／對峙",
  crowd: "群體協作／競爭",
  hand_emblem: "天啟神手／純粹象徵",
};

const MOTIF_INSIGHT: Record<string, string> = {
  水域: "多張牌重複浮現「水域／河流」，說明這件事表面談條件，底下真正左右勝負的其實是情緒流動與潛意識信任感。",
  山巒: "多張牌皆見「遠方山巒」，代表目標具明顯門檻與考驗，絕非一步登天，須預留階段性爬坡體力。",
  太陽: "多張牌映現「太陽曙光」，象徵資訊終將攤在陽光下、透明度拉高，光明正大推進最有利。",
  星月: "多張牌出現「星月夜色」，暗示水面下仍有未明朗變數與直覺線索，夜晚靜思比白天硬衝更有靈感。",
  城堡: "多張牌背景帶「城堡／家園」，核心焦點直指安全感、體制平台、不動產或長期歸屬感。",
  皇冠: "多張牌出現「皇冠」，意味主導權、頭銜地位與誰說了算才是此局真正博弈核心。",
  雙柱: "多張牌出現「雙柱門檻」，正處於二元對立與跨越新階段的關卡，必須在兩端間找出中道平衡。",
  駿馬: "多張牌皆有「駿馬奔馳」，事件節奏被明顯加速，執行力與移動速度決定你能不能搶先卡位。",
  蒙眼: "多張牌浮現「蒙眼／遮蔽」，直指當局者迷——你正在刻意迴避某個早已知曉卻不願面對的現實。",
  天秤寶劍: "多張牌見「寶劍與天秤」，切忌憑感覺妥協，合約條款、客觀數據與清楚邊界才是保護你的關鍵。",
  聖杯: "多張牌見「聖杯」，情感期待、人際默契與內心滿足感遠比冰冷利益更能左右最後決定。",
  權杖花葉: "多張牌見「發芽權杖」，點子、熱情與開創動能非常充沛，重點是避免過度發散、要集中點火。",
  王座: "多張牌見「穩固王座」，局勢重視主權與穩定坐鎮，別輕易被對方牽著鼻子跑。",
  暗夜黑幕: "多張牌籠罩「暗夜黑幕」，短期焦慮與資訊盲區確實偏重，切忌在恐慌或深夜情緒低谷做重大拍板。",
  麥田花園: "多張牌見「麥田與花園」，屬於耕耘必有實質產出的豐收訊號，穩紮穩打就能收成。",
  舟船: "多張牌見「舟船渡水」，預示環境轉換、跨城／跨部門移動或告別舊場域的過渡期。",
  白狗: "多張牌出現「忠犬／狼犬」，提醒辨別身邊是真心護主的朋友，還是受本能驅動的競爭警訊。",
  金色光環: "多張牌閃耀「金色光芒」，具備高度專注與天賦顯化契機，只要不自我設限即能綻放。",
};

export function flipGazeForReversal(gaze: TarotPictorialGaze, isReversed: boolean): TarotPictorialGaze {
  if (!isReversed) return gaze;
  if (gaze === "right") return "left";
  if (gaze === "left") return "right";
  if (gaze === "up") return "down";
  if (gaze === "down") return "up";
  return gaze;
}

function flipBodyForReversal(
  body: RawPictorialSpec["bodyFacing"],
  isReversed: boolean
): RawPictorialSpec["bodyFacing"] {
  if (!isReversed) return body;
  if (body === "right") return "left";
  if (body === "left") return "right";
  return body;
}

function flipItemSideForReversal(
  side: TarotPictorialItemSide,
  isReversed: boolean
): TarotPictorialItemSide {
  if (!isReversed) return side;
  if (side === "right") return "left";
  if (side === "left") return "right";
  if (side === "up") return "down";
  if (side === "down") return "up";
  return side;
}

function mirrorItemTextForReversal(text: string, isReversed: boolean): string {
  if (!isReversed) return text;
  const swapped = text
    .replace(/左/g, "__R__")
    .replace(/右/g, "左")
    .replace(/__R__/g, "右")
    .replace(/上/g, "__D__")
    .replace(/下/g, "上")
    .replace(/__D__/g, "下");
  return swapped !== text ? `${swapped}・逆位鏡像` : text;
}

export function getCardPictorialMeta(cardId: string, isReversed: boolean): TarotPictorialCardMeta {
  const raw = RWS_PICTORIAL_78_DB[cardId] || {
    gaze: "front" as TarotPictorialGaze,
    bodyFacing: "front" as const,
    itemSide: "center" as const,
    keyItems: ["核心牌面象徵"],
    actionVector: "居中佇立，直接呈現該牌核心象徵能量",
    sceneTone: "golden_dawn" as const,
    figureCount: "solo" as const,
    visualTags: ["金色光環"],
  };

  const effectiveGaze = flipGazeForReversal(raw.gaze, isReversed);
  const effectiveBodyFacing = flipBodyForReversal(raw.bodyFacing, isReversed);
  const effectiveItemSide = flipItemSideForReversal(raw.itemSide, isReversed);
  const isSplitVector =
    (effectiveBodyFacing === "left" && effectiveGaze === "right") ||
    (effectiveBodyFacing === "right" && effectiveGaze === "left");

  return {
    gaze: raw.gaze,
    effectiveGaze,
    gazeLabel:
      isReversed && raw.gaze !== effectiveGaze
        ? `${GAZE_LABELS[effectiveGaze]}（逆位轉向）`
        : GAZE_LABELS[effectiveGaze],
    bodyFacing: raw.bodyFacing,
    effectiveBodyFacing,
    bodyFacingLabel:
      isReversed && raw.bodyFacing !== effectiveBodyFacing
        ? `${BODY_LABELS[effectiveBodyFacing]}（逆轉）`
        : BODY_LABELS[effectiveBodyFacing],
    isSplitVector,
    itemSide: raw.itemSide,
    effectiveItemSide,
    itemSideLabel:
      isReversed && raw.itemSide !== effectiveItemSide
        ? `${ITEM_SIDE_LABELS[effectiveItemSide]}（逆轉）`
        : ITEM_SIDE_LABELS[effectiveItemSide],
    keyItems: raw.keyItems.map((item) => mirrorItemTextForReversal(item, isReversed)),
    actionVector: isReversed
      ? `【逆位 180° 翻轉】原本「${raw.actionVector}」的視線與道具指向全面反轉，能量由外顯轉為內縮、受阻或反向回流`
      : raw.actionVector,
    sceneTone: raw.sceneTone,
    sceneToneLabel: TONE_LABELS[raw.sceneTone],
    figureCount: raw.figureCount,
    figureCountLabel: FIGURE_LABELS[raw.figureCount],
    visualTags: raw.visualTags,
  };
}

function classifyPairInteraction(
  a: DrawnTarotCard,
  b: DrawnTarotCard,
  metaA: TarotPictorialCardMeta,
  metaB: TarotPictorialCardMeta
): TarotPictorialPairLink {
  const gA = metaA.effectiveGaze;
  const gB = metaB.effectiveGaze;
  const itemA = metaA.effectiveItemSide;
  const itemB = metaB.effectiveItemSide;

  let interactionType: TarotPictorialPairLink["interactionType"] = "energy_handoff";
  let badge = "焦點接力";
  let arrowGlyph = "⟶";
  let tone: TarotPictorialPairLink["tone"] = "neutral";
  let headline = "";
  let narrative = "";
  let practicalTakeaway = "";

  if (gA === "right" && gB === "left") {
    interactionType = "mutual_gaze";
    badge = "雙目對視・直接交鋒";
    arrowGlyph = "⟶ ⟵";
    tone = "synergy";
    headline = `【${a.name}】與【${b.name}】正面對視，形成全陣最強「眼神鎖定」焦點`;
    narrative = `實圖構圖中【${a.positionLabel}：${a.name}】視線朝右，正好對上【${b.positionLabel}：${b.name}】朝左回望的眼神——兩股力量正面對話、強烈吸引或直接交鋒，無法迴避。`;
    practicalTakeaway = `這兩張牌是整組牌局最核心的決勝點：別再旁敲側擊，直接圍繞「${a.keywords[0]} × ${b.keywords[0]}」把條件攤開談透。`;
  } else if (gA === "left" && gB === "right") {
    interactionType = "back_to_back";
    badge = "背道而馳・離心分歧";
    arrowGlyph = "⟵ ⟶";
    tone = "tension";
    headline = `【${a.name}】與【${b.name}】背對背各看各的，呈現明確分歧與疏離`;
    narrative = `【${a.positionLabel}：${a.name}】視線往左拉回舊局，【${b.positionLabel}：${b.name}】卻已轉身朝右奔向他處——畫面形成背道而馳，代表「舊念與新局脫鉤」或雙方根本不在同一頻道。`;
    practicalTakeaway = `切忌強行捆綁兩套互相排斥的期待；先明確割捨【${a.name}】的舊慣性，才能真正接住【${b.name}】的新動向。`;
  } else if (gA === "right" && gB === "right") {
    interactionType = "forward_flow";
    badge = "同向推進・動能串流";
    arrowGlyph = "⟶ ⟶";
    tone = "synergy";
    headline = `【${a.name}】與【${b.name}】齊步朝右推進，動能無縫銜接`;
    narrative = `兩張牌的視線與動向一致朝右延伸：【${a.name}】的行動自然把動能推送給【${b.name}】，就像漫畫分鏡順流加速，前因直接催生後果、推進最省力。`;
    practicalTakeaway = `順勢而為勝率極高！先把【${a.name}（${a.keywords[0]}）】落實，緊接著就能把【${b.name}（${b.keywords[0]}）】的成果推開。`;
  } else if (gA === "left" && gB === "left") {
    interactionType = "backward_look";
    badge = "集體回望・舊題未解";
    arrowGlyph = "⟵ ⟵";
    tone = "tension";
    headline = `【${a.name}】與【${b.name}】雙雙朝左回望，注意力被過去牽絆`;
    narrative = `相鄰兩張牌的人物視線全都往左回看，顯示事件雖已走到【${b.positionLabel}】，內心仍停在舊帳、過往經驗或未解心結裡打轉，導致向前推進受阻。`;
    practicalTakeaway = `先花 1 天把懸而未決的舊課題做個明確結案，否則後面再好的機會你也難以全速投入。`;
  } else if (gA === "away" || gB === "away") {
    interactionType = "exit_turn";
    badge = "轉身離場・斷捨抽離";
    arrowGlyph = "↺ ⟶";
    tone = "tension";
    const awayCard = gA === "away" ? a : b;
    headline = `【${awayCard.name}】呈背身轉離姿態，暗示主動退場或情緒抽離`;
    narrative = `在【${a.name}】➔【${b.name}】的切換中，【${awayCard.name}】把背影留給原本場景，呈現「不再留戀、準備換場」的動向；優點是轉身果斷、不再消耗，風險則是逃避必要溝通。`;
    practicalTakeaway = `誠實校準：此刻轉身是「看透現實後的清醒抽身」，還是「害怕面對衝突的逃避」？`;
  } else if (gA === "front" || gB === "front") {
    interactionType = "direct_confront";
    badge = "直視觀者・點名警醒";
    arrowGlyph = "◉ ⟶";
    tone = "neutral";
    const frontCard = gB === "front" ? b : a;
    headline = `【${frontCard.name}】打破第四面牆直視問卜者，主導權全在你手`;
    narrative = `從【${a.name}】過渡到【${b.name}】時，【${frontCard.name}】沒有望向鄰牌，而是正面盯著你——直白提醒關鍵決定權與責任在你自己身上，別再等外界替你做決定。`;
    practicalTakeaway = `把焦點收斂回自己：針對【${frontCard.positionLabel}（${frontCard.keywords[0]}）】主動給出明確表態。`;
  } else {
    interactionType = "energy_handoff";
    badge = "高度轉換・跨牌引導";
    arrowGlyph = "⇢";
    tone = "neutral";
    headline = `【${a.name}】透過視線高低落差將焦點導入【${b.name}】`;
    narrative = `【${a.name}（${metaA.gazeLabel.split("（")[0]}）】把節奏過渡到【${b.name}（${metaB.gazeLabel.split("（")[0]}）】，背景氛圍由「${metaA.sceneToneLabel.split("（")[0]}」轉入「${metaB.sceneToneLabel.split("（")[0]}」。`;
    practicalTakeaway = `順應換檔節奏：先完成【${a.keywords[0]}】定調，隨即切換策略聚焦【${b.keywords[0]}】。`;
  }

  // === ITEM & PROP CROSS-CARD INTERACTION (物品跨牌遞送／指向／碰撞!) ===
  let itemInteractionBadge: string | undefined;
  let itemInteractionNote: string | undefined;
  const itemAName = metaA.keyItems[0] || "牌面關鍵物品";
  const itemBName = metaB.keyItems[0] || "牌面關鍵物品";

  if ((itemA === "right" || itemA === "both") && (itemB === "left" || itemB === "both")) {
    itemInteractionBadge = "⚔ 雙邊物品正面交會";
    itemInteractionNote = `【${a.name}】的「${itemAName}」向右延伸，正好與【${b.name}】向左伸出的「${itemBName}」正面交接——代表實質資源交換、關鍵工具對接，或雙方籌碼直接碰撞！`;
  } else if (itemA === "right") {
    itemInteractionBadge = "🎁 前牌物品遞入後牌 ➔";
    itemInteractionNote = `【${a.name}】畫面中的「${itemAName}」直接朝右側延伸送入【${b.name}】——意味前牌的行動、資源或情緒遺緒會直接注入下一個階段。`;
  } else if (itemB === "left") {
    itemInteractionBadge = "🔦 後牌物品回照前牌 ⟵";
    itemInteractionNote = `【${b.name}】畫面中的「${itemBName}」向左延伸指向【${a.name}】——代表後階段的真相、工具或突發力量正回頭檢驗並改寫前牌局面。`;
  } else if (a.cardId === "cups-5" && !a.isReversed) {
    itemInteractionBadge = "🌉 身後隱藏希望接壤後牌";
    itemInteractionNote = `【聖杯五】主角盯著左側翻倒三杯，但背後右側完好的兩只聖杯與小橋正緊鄰【${b.name}】——只要肯轉身，解方就在下一張牌裡！`;
  }

  // === SPLIT-VECTOR ALERT (身眼分離：身體往一邊走、眼睛卻看反方向!) ===
  let splitVectorAlert: string | undefined;
  if (metaA.isSplitVector || metaB.isSplitVector) {
    const splitCard = metaA.isSplitVector ? a : b;
    const splitMeta = metaA.isSplitVector ? metaA : metaB;
    splitVectorAlert = `⚡【${splitCard.name}】呈現罕見的「身眼分離」構圖（${splitMeta.bodyFacingLabel}，雙眼卻${splitMeta.gazeLabel.split("（")[0]}）——直指當事人『嘴上／行動往一邊走，心裡卻忍不住回頭提防或牽掛另一邊』的矛盾張力！`;
  }

  // Tone transition check
  let atmosphereShift: string | undefined;
  if (metaA.sceneTone === "storm_night" && (metaB.sceneTone === "golden_dawn" || metaB.sceneTone === "earth_garden")) {
    atmosphereShift = "撥雲見日（暗夜風暴 ➔ 金黃朗照／豐收）";
  } else if ((metaA.sceneTone === "golden_dawn" || metaA.sceneTone === "earth_garden") && metaB.sceneTone === "storm_night") {
    atmosphereShift = "盛極生變（晴空順流 ➔ 暗夜壓力，提前控險）";
  } else if (metaA.sceneTone === "water_mist" && metaB.sceneTone === "earth_garden") {
    atmosphereShift = "感性落地（水域流動 ➔ 大地收實）";
  } else if (metaA.sceneTone === "stone_throne" && metaB.sceneTone === "golden_dawn") {
    atmosphereShift = "破框釋放（嚴謹秩序 ➔ 活力展開）";
  }

  return {
    fromIndex: a.positionIndex,
    toIndex: b.positionIndex,
    fromCardName: `${a.name}${a.isReversed ? "逆" : "正"}`,
    toCardName: `${b.name}${b.isReversed ? "逆" : "正"}`,
    fromGaze: gA,
    toGaze: gB,
    interactionType,
    badge,
    arrowGlyph,
    tone,
    headline,
    narrative,
    itemInteractionBadge,
    itemInteractionNote,
    splitVectorAlert,
    atmosphereShift,
    practicalTakeaway,
  };
}

export function analyzePictorialInteractions(cards: DrawnTarotCard[]): TarotPictorialInteractionReport {
  const metas = cards.map((c) => getCardPictorialMeta(c.cardId, c.isReversed));

  const pairLinks: TarotPictorialPairLink[] = [];
  for (let i = 0; i < cards.length - 1; i++) {
    pairLinks.push(classifyPairInteraction(cards[i], cards[i + 1], metas[i], metas[i + 1]));
  }

  // Count repeating RWS visual tags across the spread
  const tagMap = new Map<string, string[]>();
  cards.forEach((c, idx) => {
    metas[idx].visualTags.forEach((tag) => {
      const list = tagMap.get(tag) || [];
      if (!list.includes(c.name)) list.push(c.name);
      tagMap.set(tag, list);
    });
  });

  const sharedMotifBridges = [...tagMap.entries()]
    .filter(([, names]) => names.length >= 2)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 4)
    .map(([motif, cardNames]) => ({
      motif,
      cards: cardNames,
      meaning:
        MOTIF_INSIGHT[motif] ||
        `多張牌同時出現「${motif}」意象，顯示此主題在整組牌局中反覆強化，不可忽視。`,
    }));

  const firstTone = metas[0]?.sceneTone;
  const lastTone = metas[metas.length - 1]?.sceneTone;
  const stormCount = metas.filter((m) => m.sceneTone === "storm_night").length;
  const dawnCount = metas.filter((m) => m.sceneTone === "golden_dawn" || m.sceneTone === "earth_garden").length;

  let atmosphereArc = `全陣色調以「${metas[0]?.sceneToneLabel.split("（")[0] || "平穩"}」揭幕、收束於「${metas[metas.length - 1]?.sceneToneLabel.split("（")[0] || "平穩"}」。`;
  if (cards.length >= 2 && firstTone === "storm_night" && (lastTone === "golden_dawn" || lastTone === "earth_garden")) {
    atmosphereArc = "【由暗轉明・撥雲見日】牌面背景從前半段的暗夜風暴一路走向後半段的晴空豐收，代表最艱難的壓力期正在收尾。";
  } else if (cards.length >= 2 && (firstTone === "golden_dawn" || firstTone === "earth_garden") && lastTone === "storm_night") {
    atmosphereArc = "【由明轉暗・居安思危】開局看似順風明朗，但畫面收尾轉入暗夜風暴，誠實預警中後期容易遇上隱性變數或心理反彈，務必提早預留緩衝。";
  } else if (stormCount >= Math.ceil(cards.length * 0.5)) {
    atmosphereArc = "【高壓暗夜主調】全陣半數以上畫面落在暗夜或張力氛圍，此刻不是強求完美樂觀的時候，而是優先排雷與保護核心底線的關鍵期。";
  } else if (dawnCount >= Math.ceil(cards.length * 0.6)) {
    atmosphereArc = "【金黃豐收主調】整體畫面明亮開闊、生機充沛，代表大方向站對順風位置，只要別過度自滿就能收穫實質成果。";
  }

  const firstFig = metas[0]?.figureCount;
  const lastFig = metas[metas.length - 1]?.figureCount;
  let populationRhythm = `人物密度呈「${metas.map((m) => m.figureCountLabel.split("／")[0]).join(" ➔ ")}」節奏。`;
  if (cards.length >= 2 && firstFig === "solo" && (lastFig === "duo" || lastFig === "crowd")) {
    populationRhythm = "【由獨處走向結盟】畫面從單人內省過渡到雙人或群體互動，代表這件事不能只靠自己悶頭做，後段必須打開溝通與找對戰友。";
  } else if (cards.length >= 2 && (firstFig === "duo" || firstFig === "crowd") && lastFig === "solo") {
    populationRhythm = "【從嘈雜回歸獨斷】畫面由多人拉扯收斂成單人主場，提醒你減少聽信旁人雜音，最後拍板必須由你自己收權定案。";
  } else if (metas.every((m) => m.figureCount === "solo")) {
    populationRhythm = "【全程個人修煉主場】全陣幾乎皆為單人畫面，說明外在環境只是配角，真正的突破點與卡關點全在你自己的心態與紀律。";
  }

  const itemHandoffLinks = pairLinks.filter((l) => Boolean(l.itemInteractionBadge));
  const splitCards = cards.filter((_, idx) => metas[idx].isSplitVector);

  const storyboardNarrative =
    cards.length === 1
      ? `單牌定格聚焦於【${cards[0].name}（${cards[0].isReversed ? "逆位" : "正位"}）】：視線呈「${metas[0].gazeLabel}」、核心物件為「${metas[0].keyItems.slice(0, 2).join("、")}（${metas[0].itemSideLabel}）」，${metas[0].actionVector}。`
      : `若依 1909 偉特原畫把整組牌當成連環分鏡來讀：開場由【${cards[0].name}】以「${metas[0].gazeLabel.split("（")[0]}・${metas[0].keyItems[0]}」起勢，經由${pairLinks
          .slice(0, 2)
          .map((l) => `「${l.fromCardName} ${l.arrowGlyph} ${l.toCardName}（${l.badge.split("・")[0]}）」`)
          .join("、")}串接推進${
          itemHandoffLinks.length > 0 ? `，並出現「${itemHandoffLinks[0].itemInteractionBadge}」跨牌物品聯動` : ""
        }，最終定格於【${cards[cards.length - 1].name}（${metas[cards.length - 1].gazeLabel.split("（")[0]}）】。`;

  const synergyLinks = pairLinks.filter((l) => l.tone === "synergy");
  const tensionLinks = pairLinks.filter((l) => l.tone === "tension");

  const honestGood =
    synergyLinks.length > 0
      ? `實圖視線偵測到 ${synergyLinks.length} 組順流／對視強連結（${synergyLinks.map((l) => `${l.fromCardName}↔${l.toCardName}`).join("、")}）${
          itemHandoffLinks.length > 0 ? `，且具備「${itemHandoffLinks[0].itemInteractionBadge}」跨牌實質資源／工具銜接` : ""
        }，能量方向明確不散亂。`
      : dawnCount > 0
      ? `盤面仍保有 ${dawnCount} 張明朗／豐收色調牌，代表局勢存在明確可借力的突破口與實質落點。`
      : `即使畫面張力偏重，視線與物品指向仍清晰點出核心病灶，讓你提早看見問題而非盲目踩坑。`;

  const honestBad =
    tensionLinks.length > 0 || splitCards.length > 0
      ? `${
          tensionLinks.length > 0
            ? `畫面暴露 ${tensionLinks.length} 處「背道而馳／集體回望／轉身離場」拉扯（${tensionLinks.map((l) => `${l.fromCardName}↔${l.toCardName}`).join("、")}），顯示過去執念或雙方不同調真實存在。`
            : ""
        }${
          splitCards.length > 0
            ? `特別留意【${splitCards.map((c) => c.name).join("、")}】出現『身眼分離』構圖——行動與心念並不同步，易生口是心非或猶豫反覆。`
            : ""
        }`
      : stormCount > 0
      ? `畫面帶有 ${stormCount} 張暗夜高壓氛圍牌，過程勢必伴隨心理摩擦、資訊落差或短期代價，不可掉以輕心。`
      : `畫面整體偏平順時，最大反面風險反而是「太安逸而拖延出手」，錯過最佳時效。`;

  const decisiveConclusion =
    cards.length === 1
      ? `盯緊【${cards[0].name}】的「${metas[0].gazeLabel.split("（")[0]}」與關鍵物品「${metas[0].keyItems[0]}」，別被腦內小劇場帶偏，今天就對核心問題表態。`
      : tensionLinks.length > synergyLinks.length
      ? `實圖互動顯示『拉扯大於順流』——先拆解【${tensionLinks[0].fromCardName}與${tensionLinks[0].toCardName}】之間的視線分歧或舊帳，再談全面推進，否則只會越推越累。`
      : synergyLinks.length > 0
      ? `牌面人物視線與物品動能形成正向共振，重點放大【${synergyLinks[0].fromCardName} ➔ ${synergyLinks[0].toCardName}】的順流主軸，勝率最高。`
      : `整組畫面以「自我主導與節奏校準」為主旋律，收斂外界雜音、依終局牌【${cards[cards.length - 1].name}】果斷定案。`;

  return {
    pairLinks,
    sharedMotifBridges,
    atmosphereArc,
    populationRhythm,
    storyboardNarrative,
    honestGood,
    honestBad,
    decisiveConclusion,
  };
}

import type {
  DrawnTarotCard,
  TarotPictorialCardMeta,
  TarotPictorialGaze,
  TarotPictorialInteractionReport,
  TarotPictorialPairLink,
} from "../types";

/**
 * 78/78 Authentic Rider-Waite-Smith (1909 Pamela Colman Smith) Pictorial Interaction Database
 * Encodes visual gaze direction ("The Regard"), hand/tool action vector, scene atmosphere tone,
 * figure density, and cross-card RWS visual motifs for "牌面互動解法".
 */

interface RawPictorialSpec {
  gaze: TarotPictorialGaze;
  actionVector: string;
  sceneTone: TarotPictorialCardMeta["sceneTone"];
  figureCount: TarotPictorialCardMeta["figureCount"];
  visualTags: string[];
}

export const RWS_PICTORIAL_78_DB: Record<string, RawPictorialSpec> = {
  // === 22 MAJOR ARCANA ===
  "major-0": {
    gaze: "left",
    actionVector: "昂首朝左上方踏向懸崖邊緣，右手持白玫瑰、肩扛行囊",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["太陽", "山巒", "白狗", "玫瑰百合", "金色光環"],
  },
  "major-1": {
    gaze: "front",
    actionVector: "右手高舉法杖指天、左手指向大地，引導四元素顯化",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["金色光環", "玫瑰百合", "法器祭壇", "無限符號"],
  },
  "major-2": {
    gaze: "front",
    actionVector: "端坐黑白雙柱之間、雙手靜持密卷，冷靜直視觀者",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["雙柱", "星月", "水域", "帷幔", "皇冠"],
  },
  "major-3": {
    gaze: "front",
    actionVector: "悠然倚坐金星軟墊、右手持權杖，背後麥田瀑布豐饒流動",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["皇冠", "水域", "麥田花園", "金色光環"],
  },
  "major-4": {
    gaze: "front",
    actionVector: "手執生命十字與金球端坐石座，以權威凝視掌控全場",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["皇冠", "山巒", "王座", "紅袍"],
  },
  "major-5": {
    gaze: "front",
    actionVector: "右手比出祝福手印向兩位門徒授法，雙柱築起正統秩序",
    sceneTone: "stone_throne",
    figureCount: "crowd",
    visualTags: ["雙柱", "皇冠", "王座", "鑰匙"],
  },
  "major-6": {
    gaze: "dual",
    actionVector: "男性凝望女性、女性仰望上方紅翼天使，形成三層能量連結",
    sceneTone: "golden_dawn",
    figureCount: "duo",
    visualTags: ["太陽", "山巒", "天使雲端", "生命之樹"],
  },
  "major-7": {
    gaze: "front",
    actionVector: "駕馭黑白雙獅身人面獸正面衝出城牆，以意志統御對立",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["城堡", "皇冠", "星月", "戰車獅獸"],
  },
  "major-8": {
    gaze: "right",
    actionVector: "雙手溫柔向右撫合雄獅巨口，以柔克剛馴服本能野性",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["無限符號", "山巒", "雄獅", "金色光環"],
  },
  "major-9": {
    gaze: "left",
    actionVector: "身披灰袍佇立雪峰，右手高提六芒星明燈照向左方過去軌跡",
    sceneTone: "storm_night",
    figureCount: "solo",
    visualTags: ["山巒", "明燈星芒", "手杖"],
  },
  "major-10": {
    gaze: "front",
    actionVector: "命運巨輪居中轉動，四角聖獸各自展卷推動週期流轉",
    sceneTone: "golden_dawn",
    figureCount: "hand_emblem",
    visualTags: ["雲端聖獸", "命運輪盤", "金色光環"],
  },
  "major-11": {
    gaze: "front",
    actionVector: "端坐雙柱之間，右手高舉直立寶劍、左手平持黃金天秤",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["雙柱", "天秤寶劍", "皇冠", "帷幔"],
  },
  "major-12": {
    gaze: "front",
    actionVector: "單足倒懸於生機木架之上、頭頂發光，以逆向視角靜觀全局",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["金色光環", "懸掛木架"],
  },
  "major-13": {
    gaze: "right",
    actionVector: "身披黑甲騎乘白馬由左向右穩步推進，遠方雙塔升起黎明太陽",
    sceneTone: "storm_night",
    figureCount: "crowd",
    visualTags: ["駿馬", "太陽", "雙柱", "水域", "白玫瑰旗"],
  },
  "major-14": {
    gaze: "left",
    actionVector: "紅翼天使一足踩地一足踏水，將雙杯之水自右向左緩緩調和",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["水域", "太陽", "山巒", "天使雲端", "聖杯"],
  },
  "major-15": {
    gaze: "front",
    actionVector: "火把向下點燃鎖鏈，兩位受縛男女正面立於黑台之前",
    sceneTone: "storm_night",
    figureCount: "crowd",
    visualTags: ["鎖鏈束縛", "火把火焰", "暗夜黑幕"],
  },
  "major-16": {
    gaze: "down",
    actionVector: "天雷自右上方劈落震飛皇冠，兩人自高塔急墜破除舊結構",
    sceneTone: "storm_night",
    figureCount: "duo",
    visualTags: ["高塔雷電", "皇冠", "暗夜黑幕", "火焰火花"],
  },
  "major-17": {
    gaze: "left",
    actionVector: "單膝跪於池畔，雙手持瓶將清泉傾注水域與土地、頭頂八星輝映",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["水域", "星月", "山巒", "飛鳥"],
  },
  "major-18": {
    gaze: "up",
    actionVector: "螯蝦自水池浮出沿曲徑穿越狼犬與雙塔，仰望高懸月輪",
    sceneTone: "storm_night",
    figureCount: "hand_emblem",
    visualTags: ["星月", "雙柱", "水域", "山巒", "白狗"],
  },
  "major-19": {
    gaze: "front",
    actionVector: "赤子張開雙臂騎白馬迎面奔來，背後耀眼烈日與向日葵盛開",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["太陽", "駿馬", "紅旗", "花園石牆"],
  },
  "major-20": {
    gaze: "up",
    actionVector: "大天使吹響號角，水面棺木眾人張臂仰望雲端回應覺醒召喚",
    sceneTone: "water_mist",
    figureCount: "crowd",
    visualTags: ["天使雲端", "水域", "山巒", "號角十字"],
  },
  "major-21": {
    gaze: "left",
    actionVector: "舞者手持雙杖於月桂花環內輕盈旋轉回望，象徵週期圓滿",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["雲端聖獸", "月桂花環", "無限符號"],
  },

  // === WANDS (14) ===
  "wands-1": {
    gaze: "right",
    actionVector: "雲中神手自左側伸出高擎發芽權杖，點燃行動火種",
    sceneTone: "golden_dawn",
    figureCount: "hand_emblem",
    visualTags: ["權杖花葉", "城堡", "山巒", "水域"],
  },
  "wands-2": {
    gaze: "right",
    actionVector: "立於城垛手持地球儀遠眺右側大海與群山，籌謀跨界藍圖",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["城堡", "水域", "山巒", "地球權杖"],
  },
  "wands-3": {
    gaze: "away",
    actionVector: "背身佇立高崖手扶權杖，遠望金黃海面上啟航的商船",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["水域", "舟船", "山巒", "金色光環"],
  },
  "wands-4": {
    gaze: "front",
    actionVector: "雙人於花環凱旋門下高舉花束迎面歡慶，遠方城堡燈火溫暖",
    sceneTone: "golden_dawn",
    figureCount: "crowd",
    visualTags: ["城堡", "花環慶典", "權杖花葉"],
  },
  "wands-5": {
    gaze: "dual",
    actionVector: "五名青年高舉權杖彼此交叉角力，呈現多方意見激烈碰撞",
    sceneTone: "golden_dawn",
    figureCount: "crowd",
    visualTags: ["權杖花葉", "混戰競爭"],
  },
  "wands-6": {
    gaze: "left",
    actionVector: "頭戴桂冠騎乘白馬由右向左凱旋前行，眾人高舉權杖隨行歡呼",
    sceneTone: "golden_dawn",
    figureCount: "crowd",
    visualTags: ["駿馬", "月桂花環", "權杖花葉"],
  },
  "wands-7": {
    gaze: "right",
    actionVector: "站立高地雙手揮杖向右下方迎擊六根進逼長杖，佔優守勢",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["山巒", "權杖花葉"],
  },
  "wands-8": {
    gaze: "right",
    actionVector: "八根發芽權杖自左上方斜射向右下方急降落地，事件高速推進",
    sceneTone: "golden_dawn",
    figureCount: "hand_emblem",
    visualTags: ["權杖花葉", "水域", "山巒"],
  },
  "wands-9": {
    gaze: "left",
    actionVector: "頭裹繃帶緊握長杖，警戒地朝左方斜睨防備舊傷再襲",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["權杖花葉", "山巒", "防禦圍籬"],
  },
  "wands-10": {
    gaze: "right",
    actionVector: "雙臂硬抱十根沉重權杖低頭向右方城鎮蹣跚前行，視線受阻",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["城堡", "權杖花葉"],
  },
  "wands-11": {
    gaze: "left",
    actionVector: "立於沙漠雙手捧杖，目光專注凝視左上方新芽充滿探索熱忱",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["權杖花葉", "山巒", "金色光環"],
  },
  "wands-12": {
    gaze: "right",
    actionVector: "策駿馬昂首高舉權杖由左向右躍騰衝刺，野心與熱度拉滿",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["駿馬", "權杖花葉", "山巒", "火焰披風"],
  },
  "wands-13": {
    gaze: "front",
    actionVector: "端坐獅座一手持向日葵一手執杖、黑貓伏足，自信直視前方",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "權杖花葉", "雄獅"],
  },
  "wands-14": {
    gaze: "right",
    actionVector: "身披火蜥蜴長袍端坐王座，眼神銳利望向右方遠景準備出手",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "權杖花葉", "雄獅"],
  },

  // === CUPS (14) ===
  "cups-1": {
    gaze: "front",
    actionVector: "雲中神手托起湧泉金杯、白鴿俯衝降下五道祝福清流",
    sceneTone: "water_mist",
    figureCount: "hand_emblem",
    visualTags: ["水域", "聖杯", "飛鳥", "金色光環"],
  },
  "cups-2": {
    gaze: "dual",
    actionVector: "男女面對面雙目對視、舉杯交換誓約，上方雙蛇權杖見證結盟",
    sceneTone: "golden_dawn",
    figureCount: "duo",
    visualTags: ["聖杯", "雄獅", "城堡", "金色光環"],
  },
  "cups-3": {
    gaze: "dual",
    actionVector: "三位女子圍成圓圈高舉聖杯彼此碰杯共舞，瓜果滿地豐收",
    sceneTone: "golden_dawn",
    figureCount: "crowd",
    visualTags: ["聖杯", "麥田花園"],
  },
  "cups-4": {
    gaze: "down",
    actionVector: "雙臂環胸低頭盯著腳前三杯，完全忽視右側雲中遞來的新杯",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["聖杯", "大樹"],
  },
  "cups-5": {
    gaze: "left",
    actionVector: "身披黑斗篷低頭盯著左側傾倒的三杯，背對右側完好雙杯與小橋",
    sceneTone: "storm_night",
    figureCount: "solo",
    visualTags: ["聖杯", "水域", "城堡"],
  },
  "cups-6": {
    gaze: "right",
    actionVector: "男童向右俯身將盛滿白花的聖杯遞給女孩，充滿懷舊溫情",
    sceneTone: "golden_dawn",
    figureCount: "duo",
    visualTags: ["聖杯", "城堡", "玫瑰百合"],
  },
  "cups-7": {
    gaze: "away",
    actionVector: "背影剪影面對雲霧中七個幻象聖杯舉起右手，陷入選擇迷障",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["聖杯", "城堡", "皇冠", "雲端幻象"],
  },
  "cups-8": {
    gaze: "away",
    actionVector: "夜月之下拄杖背身向右上方群山走去，果斷揮別身後八個聖杯",
    sceneTone: "storm_night",
    figureCount: "solo",
    visualTags: ["星月", "水域", "山巒", "聖杯"],
  },
  "cups-9": {
    gaze: "front",
    actionVector: "雙臂抱胸面帶滿足微笑端坐於九隻金杯拱陣前，直視觀者",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["聖杯", "金色光環"],
  },
  "cups-10": {
    gaze: "away",
    actionVector: "伴侶並肩張開雙臂仰望十杯彩虹與遠方家園，孩童在旁歡舞",
    sceneTone: "golden_dawn",
    figureCount: "crowd",
    visualTags: ["聖杯", "水域", "彩虹祝福", "麥田花園"],
  },
  "cups-11": {
    gaze: "right",
    actionVector: "面朝右方雙手托起金杯，驚喜凝視杯中躍出的靈感之魚",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["水域", "聖杯"],
  },
  "cups-12": {
    gaze: "right",
    actionVector: "騎乘白馬由左向右平緩前行，右手穩穩平舉聖杯如使者赴約",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["駿馬", "水域", "山巒", "聖杯"],
  },
  "cups-13": {
    gaze: "left",
    actionVector: "端坐水濱石座，身體微向左側雙手專注捧看華麗蓋杯",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["水域", "王座", "皇冠", "聖杯"],
  },
  "cups-14": {
    gaze: "right",
    actionVector: "坐鎮驚濤駭浪中央石座，目光轉向右方、手持杯杖鎮定自若",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["水域", "舟船", "王座", "皇冠", "聖杯"],
  },

  // === SWORDS (14) ===
  "swords-1": {
    gaze: "up",
    actionVector: "雲中神手緊握利劍直刺天際，劍尖穿過皇冠與橄欖棕櫚枝",
    sceneTone: "stone_throne",
    figureCount: "hand_emblem",
    visualTags: ["天秤寶劍", "皇冠", "山巒"],
  },
  "swords-2": {
    gaze: "front",
    actionVector: "蒙眼白衣人雙劍交叉封鎖胸前，背對起伏海面與新月僵持不動",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["蒙眼", "天秤寶劍", "水域", "星月"],
  },
  "swords-3": {
    gaze: "front",
    actionVector: "三柄利劍斜穿赤紅之心，背景烏雲驟雨直指痛楚真相",
    sceneTone: "storm_night",
    figureCount: "hand_emblem",
    visualTags: ["天秤寶劍", "暗夜黑幕"],
  },
  "swords-4": {
    gaze: "down",
    actionVector: "騎士雙手合十平躺石棺靜修，三劍懸牆一劍置底暫停征戰",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["天秤寶劍", "彩繪聖窗"],
  },
  "swords-5": {
    gaze: "left",
    actionVector: "前景者抱劍回眸斜視左後方敗退背影，海風凌亂氣氛冷峻",
    sceneTone: "storm_night",
    figureCount: "crowd",
    visualTags: ["天秤寶劍", "水域", "山巒"],
  },
  "swords-6": {
    gaze: "away",
    actionVector: "船夫撐篙載著披風母子背身由波濤水域划向平靜對岸",
    sceneTone: "water_mist",
    figureCount: "crowd",
    visualTags: ["水域", "舟船", "天秤寶劍"],
  },
  "swords-7": {
    gaze: "left",
    actionVector: "懷抱五柄寶劍躡手向右逃離營地，頭卻不斷回望左方身後動靜",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["天秤寶劍", "軍營帳篷"],
  },
  "swords-8": {
    gaze: "front",
    actionVector: "蒙眼受縛佇立泥濘八劍包圍圈中，其實雙足未綁背後仍有城堡",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["蒙眼", "鎖鏈束縛", "天秤寶劍", "城堡", "水域"],
  },
  "swords-9": {
    gaze: "front",
    actionVector: "深夜自床榻驚坐雙手掩面，九柄橫劍懸於純黑背景放大焦慮",
    sceneTone: "storm_night",
    figureCount: "solo",
    visualTags: ["暗夜黑幕", "天秤寶劍"],
  },
  "swords-10": {
    gaze: "right",
    actionVector: "伏地受十劍貫背至暗時刻，遠方右側海面已透出金黃黎明曙光",
    sceneTone: "storm_night",
    figureCount: "solo",
    visualTags: ["暗夜黑幕", "天秤寶劍", "水域", "太陽"],
  },
  "swords-11": {
    gaze: "left",
    actionVector: "身立風口高地雙手持劍向右擺姿，眼神卻警覺回瞄左方來風",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["天秤寶劍", "飛鳥", "山巒"],
  },
  "swords-12": {
    gaze: "left",
    actionVector: "疾馳白馬高舉長劍由右向左逆風猛衝，全速切開迷霧毫不留情",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["駿馬", "天秤寶劍", "飛鳥"],
  },
  "swords-13": {
    gaze: "right",
    actionVector: "端坐石座面向右方，右手筆直舉劍、左手伸出示意劃清邊界",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "天秤寶劍", "飛鳥", "水域"],
  },
  "swords-14": {
    gaze: "front",
    actionVector: "正坐王座直視觀者，右手持劍略傾，以冷靜銳利邏輯裁決全局",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "天秤寶劍", "飛鳥"],
  },

  // === PENTACLES (14) ===
  "pentacles-1": {
    gaze: "right",
    actionVector: "雲中神手自左側捧出純金星幣，下方百合花園拱門通往遠山",
    sceneTone: "earth_garden",
    figureCount: "hand_emblem",
    visualTags: ["金色光環", "麥田花園", "山巒", "玫瑰百合"],
  },
  "pentacles-2": {
    gaze: "front",
    actionVector: "雜耍者雙手在無限緞帶間拋接兩枚星幣，背後雙船於巨浪起伏",
    sceneTone: "water_mist",
    figureCount: "solo",
    visualTags: ["無限符號", "水域", "舟船"],
  },
  "pentacles-3": {
    gaze: "dual",
    actionVector: "工匠立於長凳與修士、建築師圍看設計圖，三方對焦共築聖殿",
    sceneTone: "stone_throne",
    figureCount: "crowd",
    visualTags: ["彩繪聖窗", "合作建造"],
  },
  "pentacles-4": {
    gaze: "front",
    actionVector: "頭頂、懷抱與雙足死死壓住四枚金幣正面防備，背對繁華城鎮",
    sceneTone: "stone_throne",
    figureCount: "solo",
    visualTags: ["皇冠", "城堡"],
  },
  "pentacles-5": {
    gaze: "left",
    actionVector: "風雪暗夜中兩人一瘸一拐向左艱行，卻未抬頭看見身後明亮彩窗",
    sceneTone: "storm_night",
    figureCount: "duo",
    visualTags: ["暗夜黑幕", "彩繪聖窗"],
  },
  "pentacles-6": {
    gaze: "down",
    actionVector: "紅袍商賈左手持天秤、右手低頭向跪者公平施予金幣資源",
    sceneTone: "earth_garden",
    figureCount: "crowd",
    visualTags: ["天秤寶劍", "城堡"],
  },
  "pentacles-7": {
    gaze: "down",
    actionVector: "農夫雙手拄鋤低頭審視藤上七枚金幣，靜心盤點投入產出比",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["麥田花園", "山巒"],
  },
  "pentacles-8": {
    gaze: "down",
    actionVector: "匠人坐於木凳低頭專注雕琢第八枚星幣，背對遠城隔絕外界雜音",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["城堡", "合作建造"],
  },
  "pentacles-9": {
    gaze: "left",
    actionVector: "盛裝女子漫步葡萄莊園，左手停棲獵鷹並向左側從容回眸",
    sceneTone: "golden_dawn",
    figureCount: "solo",
    visualTags: ["麥田花園", "城堡", "飛鳥", "金色光環"],
  },
  "pentacles-10": {
    gaze: "dual",
    actionVector: "長者坐觀拱門內三代家族與雙犬齊聚，十枚星幣排成生命之樹陣",
    sceneTone: "earth_garden",
    figureCount: "crowd",
    visualTags: ["城堡", "白狗", "生命之樹"],
  },
  "pentacles-11": {
    gaze: "left",
    actionVector: "立於青綠原野雙手小心托舉金幣向左細看，如學徒鑽研專業",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["麥田花園", "山巒", "金色光環"],
  },
  "pentacles-12": {
    gaze: "right",
    actionVector: "跨坐沉穩黑馬面朝右方耕田，右手穩捧星幣按部就班緩行",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["駿馬", "麥田花園", "金色光環"],
  },
  "pentacles-13": {
    gaze: "down",
    actionVector: "坐於玫瑰花拱寶座低頭溫柔懷抱星幣，腳畔綠野白兔生機盎然",
    sceneTone: "earth_garden",
    figureCount: "solo",
    visualTags: ["王座", "皇冠", "麥田花園", "玫瑰百合"],
  },
  "pentacles-14": {
    gaze: "down",
    actionVector: "身披葡萄錦袍端坐牛首石座，俯視手中星幣與穩固城堡版圖",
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

export function getCardPictorialMeta(cardId: string, isReversed: boolean): TarotPictorialCardMeta {
  const raw = RWS_PICTORIAL_78_DB[cardId] || {
    gaze: "front" as TarotPictorialGaze,
    actionVector: "居中佇立，直接呈現該牌核心象徵能量",
    sceneTone: "golden_dawn" as const,
    figureCount: "solo" as const,
    visualTags: ["金色光環"],
  };
  const effectiveGaze = flipGazeForReversal(raw.gaze, isReversed);
  return {
    gaze: raw.gaze,
    effectiveGaze,
    gazeLabel: isReversed && raw.gaze !== effectiveGaze
      ? `${GAZE_LABELS[effectiveGaze]}（逆位轉向）`
      : GAZE_LABELS[effectiveGaze],
    actionVector: isReversed
      ? `【逆位翻轉】原本「${raw.actionVector}」的動能轉為內縮、受阻或反向回流`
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
    narrative = `畫面中【${a.positionLabel}：${a.name}】朝右延伸，正好撞上【${b.positionLabel}：${b.name}】朝左回望的視線——兩股能量直接面對面展開對話、強烈吸引或正面交鋒，誰也繞不過去。`;
    practicalTakeaway = `這兩張牌是整組牌局的核心卡點／高光區：與其旁敲側擊，不如直接針對「${a.keywords[0]} × ${b.keywords[0]}」把話攤開談透。`;
  } else if (gA === "left" && gB === "right") {
    interactionType = "back_to_back";
    badge = "背道而馳・離心分歧";
    arrowGlyph = "⟵ ⟶";
    tone = "tension";
    headline = `【${a.name}】與【${b.name}】背對背各看各的，呈現明確分歧與疏離`;
    narrative = `【${a.positionLabel}：${a.name}】眼神往左拉回過去，【${b.positionLabel}：${b.name}】卻已轉身朝右奔向新局——兩張牌背道而馳，代表「舊念與新局脫鉤」或雙方根本不在同一個頻道上。`;
    practicalTakeaway = `切忌強行捆綁兩套互相排斥的期待；先確認要割捨【${a.name}】的舊慣性，還是調整【${b.name}】的步伐。`;
  } else if (gA === "right" && gB === "right") {
    interactionType = "forward_flow";
    badge = "同向推進・動能串流";
    arrowGlyph = "⟶ ⟶";
    tone = "synergy";
    headline = `【${a.name}】與【${b.name}】齊步朝右推進，動能無縫銜接`;
    narrative = `兩張牌的視覺方向一致向右延伸：【${a.name}】的動作直接把動能輸送給【${b.name}】，就像連環漫畫順流推進，代表前因直接催生後果、事件節奏連貫不卡頓。`;
    practicalTakeaway = `順勢而為勝率極高！把【${a.name}（${a.keywords[0]}）】落實到位，自然就會把【${b.name}（${b.keywords[0]}）】的紅利推開。`;
  } else if (gA === "left" && gB === "left") {
    interactionType = "backward_look";
    badge = "集體回望・舊題未解";
    arrowGlyph = "⟵ ⟵";
    tone = "tension";
    headline = `【${a.name}】與【${b.name}】雙雙朝左回望，注意力被過去牽絆`;
    narrative = `相鄰兩張牌的視線都往左邊回頭看，顯示當下雖已進入【${b.positionLabel}】，心思卻還停在舊創、未完成的檢討或過去的標準裡打轉，導致前進腳步沉重。`;
    practicalTakeaway = `先花 1 天把懸而未決的舊帳／心結做個明確了斷，否則後面再好的機會你都沒辦法全速接住。`;
  } else if (gA === "away" || gB === "away") {
    interactionType = "exit_turn";
    badge = "轉身離場・斷捨抽離";
    arrowGlyph = "↺ ⟶";
    tone = "tension";
    const awayCard = gA === "away" ? a : b;
    headline = `【${awayCard.name}】出現背身轉離姿態，暗示主動退場或情緒抽離`;
    narrative = `在【${a.name}】➔【${b.name}】的畫面切換中，【${awayCard.name}】將背影留給原本場景，呈現「不再留戀、準備換場」的心理動向；好處是止損乾脆，風險則是逃避必要溝通。`;
    practicalTakeaway = `誠實問自己：現在想離開是「已經仁至義盡的清醒轉身」，還是「害怕衝突的逃避」？`;
  } else if (gA === "front" || gB === "front") {
    interactionType = "direct_confront";
    badge = "直視觀者・點名警醒";
    arrowGlyph = "◉ ⟶";
    tone = "neutral";
    const frontCard = gB === "front" ? b : a;
    headline = `【${frontCard.name}】打破第四面牆直視問卜者，成為此段核心主導`;
    narrative = `從【${a.name}】過渡到【${b.name}】時，【${frontCard.name}】沒有把目光轉給旁人，而是正面直盯著你——意味著關鍵決定權與責任完全在你自己手上，別再等別人替你表態。`;
    practicalTakeaway = `把注意力拉回自己身上：針對【${frontCard.positionLabel}（${frontCard.keywords[0]}）】直接做出明確表態。`;
  } else {
    interactionType = "energy_handoff";
    badge = "焦點接力・跨牌轉化";
    arrowGlyph = "⇢";
    tone = "neutral";
    headline = `【${a.name}】透過姿態高度差與【${b.name}】形成能量轉折`;
    narrative = `【${a.name}（${metaA.gazeLabel.split("（")[0]}）】將焦點過渡到【${b.name}（${metaB.gazeLabel.split("（")[0]}）】，畫面重心由「${metaA.sceneToneLabel.split("（")[0]}」轉入「${metaB.sceneToneLabel.split("（")[0]}」，節奏出現明顯換檔。`;
    practicalTakeaway = `順應換檔節奏：前段先完成【${a.keywords[0]}】，後段立刻切換策略聚焦【${b.keywords[0]}】。`;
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
    atmosphereShift,
    practicalTakeaway,
  };
}

export function analyzePictorialInteractions(cards: DrawnTarotCard[]): TarotPictorialInteractionReport {
  const metas = cards.map((c) => getCardPictorialMeta(c.cardId, c.isReversed));

  // Build adjacent visual interaction pairs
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

  // Atmosphere Arc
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

  // Population / Figure Density Arc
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

  // Comic-strip continuous narrative
  const storyboardNarrative =
    cards.length === 1
      ? `單牌定格聚焦於【${cards[0].name}（${cards[0].isReversed ? "逆位" : "正位"}）】：畫面中呈現「${metas[0].actionVector}」，視線指向「${metas[0].gazeLabel}」，直白傳達此刻最需要你正視的現實訊號。`
      : `若把整組牌當成連環分鏡來讀：開場由【${cards[0].name}】以「${metas[0].gazeLabel.split("（")[0]}」拉開序幕，中段經由${
          pairLinks.slice(0, 2).map((l) => `「${l.fromCardName} ${l.arrowGlyph} ${l.toCardName}（${l.badge.split("・")[0]}）」`).join("、")
        }串接推進，最終定格在【${cards[cards.length - 1].name}（${metas[metas.length - 1].gazeLabel.split("（")[0]}）】。`;

  const synergyLinks = pairLinks.filter((l) => l.tone === "synergy");
  const tensionLinks = pairLinks.filter((l) => l.tone === "tension");

  const honestGood =
    synergyLinks.length > 0
      ? `牌面視覺出現 ${synergyLinks.length} 組順流／對視強連結（${synergyLinks.map((l) => `${l.fromCardName}↔${l.toCardName}`).join("、")}），代表能量彼此呼應、推進方向清晰不散亂。`
      : dawnCount > 0
      ? `盤面仍保有 ${dawnCount} 張明朗／豐收色調牌，代表局勢存在明確可借力的突破口與實質落點。`
      : `即使畫面張力重，仍有明確的直視與警示焦點，讓你提早看見問題而非盲目踩坑。`;

  const honestBad =
    tensionLinks.length > 0
      ? `畫面明確暴露 ${tensionLinks.length} 處「背道而馳／集體回望／轉身離場」拉扯（${tensionLinks.map((l) => `${l.fromCardName}↔${l.toCardName}`).join("、")}），顯示心口不一、過去執念或雙方不同調的風險真實存在。`
      : stormCount > 0
      ? `畫面帶有 ${stormCount} 張暗夜高壓氛圍牌，過程勢必伴隨心理摩擦、資訊落差或短期代價，不可掉以輕心。`
      : `畫面整體偏平順時，最大反面風險反而是「太安逸而拖延出手」，錯過最佳時效。`;

  const decisiveConclusion =
    cards.length === 1
      ? `牌面直斷：盯緊【${cards[0].name}】的「${metas[0].gazeLabel.split("（")[0]}」訊號，別被腦內小劇場帶偏，今天就對最核心的那件事表態。`
      : tensionLinks.length > synergyLinks.length
      ? `牌面直斷：視覺互動顯示『拉扯大於順流』——先解決【${tensionLinks[0].fromCardName}與${tensionLinks[0].toCardName}】之間的卡點或分歧，再談全面推進，否則只會越推越累。`
      : synergyLinks.length > 0
      ? `牌面直斷：牌面人物視線與動能形成正向共振，重點放大【${synergyLinks[0].fromCardName} ➔ ${synergyLinks[0].toCardName}】的順流主軸，勝率最高。`
      : `牌面直斷：整組畫面以「自我主導與節奏校準」為主旋律，收斂外界雜音、依終局牌【${cards[cards.length - 1].name}】果斷定案。`;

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

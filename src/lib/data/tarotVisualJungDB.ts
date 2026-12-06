/**
 * Complete 78-Card 1910 Rider-Waite-Smith (Pamela Colman Smith) Visual Iconography
 * & Carl Jung Psychological Archetypes Database (v6.0)
 *
 * Synthesizes visual semiotics from SemantikosLab/semantikoslab-tarot, henryperkins/tarot,
 * Rachel Pollack's "78 Degrees of Wisdom", and Carl Jung's structural archetypes
 * (Self, Persona, Shadow, Anima/Animus, Wise Old Man, Great Mother, Divine Child, Hero, Trickster).
 */

export type VisualColorTemp = "warm" | "cool" | "neutral" | "shadow";

export type JungianFamily =
  | "自性整合 (Self)"
  | "赤子初心 (Divine Child)"
  | "英雄推進 (Hero)"
  | "智者導師 (Wise Old Man)"
  | "大母神滋養 (Great Mother)"
  | "靈魂伴侶 (Anima / Animus)"
  | "人格面具 (Persona)"
  | "陰影鏡像 (Shadow)"
  | "轉化門檻 (Threshold / Trickster)";

export type VisualMotifTag =
  | "太陽與曙光"
  | "水域與流動"
  | "山巒與遠景"
  | "城邦與高牆"
  | "玫瑰與花草"
  | "王冠與桂冠"
  | "雲中之手"
  | "動物與神獸"
  | "蒙眼與暗夜"
  | "雙柱與門檻";

export interface VisualSymbolItem {
  symbol: string;
  meaning: string;
}

export interface TarotVisualJungRecord {
  palette: string;
  colorTemp: VisualColorTemp;
  gazeAndPosture: string;
  symbolicElements: VisualSymbolItem[];
  motifTags: VisualMotifTag[];
  jungianFamily: JungianFamily;
  jungianArchetype: string;
  lightExpression: string;
  shadowExpression: string;
  journalPrompt: string;
}

export const TAROT_78_VISUAL_JUNG_DB: Record<string, TarotVisualJungRecord> = {
  // ======================== 22 MAJOR ARCANA ========================
  "major-0": {
    palette: "澄黃晴空 × 潔白玫瑰",
    colorTemp: "warm",
    gazeAndPosture: "面向左上方仰望晴空、左腳已臨懸崖邊緣，身體全然舒展無防備。",
    symbolicElements: [
      { symbol: "白玫瑰", meaning: "未受成見汙染的純淨初心與熱情" },
      { symbol: "輕便行囊", meaning: "只帶必需經驗輕裝上陣，不背負沉沒成本" },
      { symbol: "躍動白犬", meaning: "忠誠的本能直覺與危機警覺心" },
    ],
    motifTags: ["太陽與曙光", "山巒與遠景", "玫瑰與花草", "動物與神獸"],
    jungianFamily: "赤子初心 (Divine Child)",
    jungianArchetype: "永恆赤子（The Innocent Explorer）",
    lightExpression: "以空杯好奇心踏入未知，將恐懼轉化為低成本實驗的冒險動能。",
    shadowExpression: "忽略基本安全邊界的魯莽盲衝，或逃避成熟責任的永遠長不大。",
    journalPrompt: "如果放下「必須一次就做到完美」的包袱，哪個輕量第一步最讓你眼睛發亮？",
  },
  "major-1": {
    palette: "明黃天幕 × 紅袍白衣",
    colorTemp: "warm",
    gazeAndPosture: "正面直視前方，右手高舉權杖指天、左手指向大地（如其在上、如其在下）。",
    symbolicElements: [
      { symbol: "頭頂無限符號 ∞", meaning: "取之不竭的意識創造力與資源循環" },
      { symbol: "桌案四聖器", meaning: "火水風土四要素已全數齊備於手邊" },
      { symbol: "紅玫瑰與白百合", meaning: "熾熱行動意志與清澈純粹心智的完美平衡" },
    ],
    motifTags: ["玫瑰與花草", "太陽與曙光"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "顯化創造者（The Sovereign Creator）",
    lightExpression: "將抽象靈感精準轉譯為可執行方案，主動整合手邊工具開創局面。",
    shadowExpression: "流於華而不實的操弄與空口承諾，或手握資源卻因懷疑自己而遲遲不開工。",
    journalPrompt: "盤點你手上現有的技能、人脈與工具，哪兩項組合起來就能立刻產生實質價值？",
  },
  "major-2": {
    palette: "深藍帷幔 × 銀白新月",
    colorTemp: "cool",
    gazeAndPosture: "正面靜坐於雙柱正中，雙手輕護胸前律法卷軸，神情沉靜不語。",
    symbolicElements: [
      { symbol: "黑白雙柱（B/J）", meaning: "理性與直覺、外顯與隱藏的二元平衡門檻" },
      { symbol: "石榴帷幔", meaning: "遮蔽表層喧囂、通往深層潛意識與豐饒智慧的入口" },
      { symbol: "足下彎月與卷軸", meaning: "已掌握核心秘密，等待最佳時機才掀開真相" },
    ],
    motifTags: ["雙柱與門檻", "水域與流動", "王冠與桂冠"],
    jungianFamily: "靈魂伴侶 (Anima / Animus)",
    jungianArchetype: "內在先知（The Intuitive Oracle）",
    lightExpression: "抽離外部雜訊，憑深度直覺與靜觀洞察未說出口的真實動向。",
    shadowExpression: "過度退縮神秘、拒絕面對現實溝通，或因猶豫不決而錯失表態時機。",
    journalPrompt: "關掉所有人的意見 24 小時，你心底最早浮現卻還沒說出口的真實答案是什麼？",
  },
  "major-3": {
    palette: "金黃麥田 × 翠綠森林",
    colorTemp: "warm",
    gazeAndPosture: "舒展倚坐於豐厚靠墊與金星盾牌旁，姿態從容、溫柔面向生活豐盛。",
    symbolicElements: [
      { symbol: "十二星冠", meaning: "順應自然節律與四季循環的成熟創造力" },
      { symbol: "成熟金麥與瀑布", meaning: "情感滋養與豐沛生機源源不絕的豐收場域" },
      { symbol: "金星盾牌", meaning: "美感品味、愛與自我價值的天然磁場" },
    ],
    motifTags: ["太陽與曙光", "水域與流動", "玫瑰與花草", "王冠與桂冠"],
    jungianFamily: "大母神滋養 (Great Mother)",
    jungianArchetype: "豐盛大地之母（The Nurturing Creator）",
    lightExpression: "以品味、溫度與長期滋養自然吸引資源，不必靠焦慮硬拚也能豐收。",
    shadowExpression: "過度保護掌控他人、放縱逸樂，或忽略照顧自己導致創造力乾涸。",
    journalPrompt: "最近有哪些能真正滋養你身心與靈感的美好小事，被忙碌的行程排擠掉了？",
  },
  "major-4": {
    palette: "熾紅權袍 × 灰岩群山",
    colorTemp: "warm",
    gazeAndPosture: "端坐方正石座、右手握安卡權杖、左手握金球，目光沉穩直視遠方。",
    symbolicElements: [
      { symbol: "牡羊石座", meaning: "果斷開創、不動如山的秩序與疆界承擔" },
      { symbol: "安卡生命權杖", meaning: "掌握關鍵規則與資源分配的實權" },
      { symbol: "背後險峻荒山", meaning: "堅實靠山，但也提醒不可因過度剛硬而隔絕溫情" },
    ],
    motifTags: ["山巒與遠景", "王冠與桂冠", "動物與神獸"],
    jungianFamily: "人格面具 (Persona)",
    jungianArchetype: "秩序建築師（The Architect Ruler）",
    lightExpression: "建立清晰 SOP、守住原則邊界並扛起最終責任，為團隊與自己撐出安全感。",
    shadowExpression: "控制欲過強、剛愎自用，或用冰冷權威掩飾內心對失控的深層恐懼。",
    journalPrompt: "在這件事裡，你最需要立下哪一條清晰不可退讓的邊界或執行規則？",
  },
  "major-5": {
    palette: "暖灰聖殿 × 朱紅法衣",
    colorTemp: "neutral",
    gazeAndPosture: "正面居高坐於聖殿雙柱間，舉右手祝福，面向眼前兩位虛心求道者。",
    symbolicElements: [
      { symbol: "交叉金銀鑰匙", meaning: "開啟表層知識與深層體制共識的雙重門徑" },
      { symbol: "三重皇冠", meaning: "思想、情感與實務三界貫通的權威傳承" },
      { symbol: "聖殿雙柱與門徒", meaning: "向可靠前輩、專業制度或共享價值觀取經" },
    ],
    motifTags: ["雙柱與門檻", "王冠與桂冠"],
    jungianFamily: "智者導師 (Wise Old Man)",
    jungianArchetype: "傳承導師（The Tradition Keeper）",
    lightExpression: "善用成熟方法論、契約共識與良師益友的經驗，少走無謂冤枉路。",
    shadowExpression: "盲從僵化教條、過度在意世俗評價，或為了反叛而拒絕有效規律。",
    journalPrompt: "這領域有哪些歷經驗證的成熟做法值得借鏡，又有哪些過時規矩該由你更新？",
  },
  "major-6": {
    palette: "燦金陽光 × 蔚藍天幕",
    colorTemp: "warm",
    gazeAndPosture: "一男一女敞開身心立於陽光下，男性注視女性、女性仰望上方祝禱天使。",
    symbolicElements: [
      { symbol: "知識之樹與生命之樹", meaning: "理性辨識與熱情生命的互補結合" },
      { symbol: "大天使祝福", meaning: "當選擇對齊內在核心價值，外部阻力自然讓路" },
      { symbol: "中央遠山", meaning: "做出真誠承諾後必須共同攀登的成長高峰" },
    ],
    motifTags: ["太陽與曙光", "山巒與遠景", "玫瑰與花草"],
    jungianFamily: "靈魂伴侶 (Anima / Animus)",
    jungianArchetype: "靈魂誓約（The Sacred Union & Choice）",
    lightExpression: "真誠對齊內在核心價值，在關係或關鍵選項上做出全心投入的清醒承諾。",
    shadowExpression: "兩邊都想討好導致遲遲不表態，或為了填補空虛而妥協自身底線。",
    journalPrompt: "拿掉外界期待與短期面子，哪一個選擇才真正貼近你最珍視的價值觀？",
  },
  "major-7": {
    palette: "星辰華蓋 × 黑白雙獅身人面",
    colorTemp: "warm",
    gazeAndPosture: "身披新月星辰鎧甲直立戰車內，不靠實體韁繩、純以意志駕馭雙向動力。",
    symbolicElements: [
      { symbol: "黑白雙斯芬克斯", meaning: "理性與衝動、保守與進取兩股相反拉力的統合" },
      { symbol: "背後城邦", meaning: "果斷離開舒適圈，將野心推向更開闊戰場" },
      { symbol: "星辰華蓋與雙翼日輪", meaning: "高度自律帶來的精準推進與階段必勝氣勢" },
    ],
    motifTags: ["城邦與高牆", "動物與神獸", "王冠與桂冠"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "破陣征服者（The Focused Driver）",
    lightExpression: "將分散的目標收束成單一戰略座標，以強大意志力整合矛盾、破局前進。",
    shadowExpression: "為了證明自己而盲目硬衝、忽略協作節奏，導致方向失焦或半途熄火。",
    journalPrompt: "若接下來 30 天只能集中火力攻下一座山頭，你願意把重心鎖定在哪個目標？",
  },
  "major-8": {
    palette: "金黃暖陽 × 潔白長袍",
    colorTemp: "warm",
    gazeAndPosture: "微俯身溫柔輕撫紅獅下顎，姿態優雅從容、毫無緊繃對抗之感。",
    symbolicElements: [
      { symbol: "溫順赤獅", meaning: "已被理解與馴化的本能慾望、焦慮與野心" },
      { symbol: "頭頂無限符號 ∞", meaning: "以柔克剛、綿長不斷的內在心理韌性" },
      { symbol: "花環腰帶與遠山", meaning: "以同理心與耐力陪伴高難度目標自然成熟" },
    ],
    motifTags: ["太陽與曙光", "動物與神獸", "玫瑰與花草", "山巒與遠景"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "柔韌馴心者（The Compassionate Force）",
    lightExpression: "不靠嘶吼與壓抑，而是用穩定情緒定力與耐心將困難轉化為忠誠助力。",
    shadowExpression: "自我懷疑導致氣場退縮，或壓抑真實怒氣最終反彈失控。",
    journalPrompt: "如果不急著用強硬手段逼出結果，你會怎麼用溫和而堅定的耐力處理這件事？",
  },
  "major-9": {
    palette: "冷灰雪峰 × 孤星明燈",
    colorTemp: "cool",
    gazeAndPosture: "側身面向左側（回顧過往沉澱），微低頭靜看手中提燈照亮腳前一步。",
    symbolicElements: [
      { symbol: "六芒星提燈", meaning: "向內點亮的清明智慧，只照亮當下最真實的一步" },
      { symbol: "灰袍與長杖", meaning: "暫時謝絕浮華與從眾噪音，穩健獨行複盤" },
      { symbol: "冰雪山巔", meaning: "高度抽離後的客觀全景視角" },
    ],
    motifTags: ["山巒與遠景", "太陽與曙光"],
    jungianFamily: "智者導師 (Wise Old Man)",
    jungianArchetype: "獨行智者（The Solitary Sage）",
    lightExpression: "主動留白獨處、獨立查證事實，在安靜中提煉出屬於自己的清晰判斷。",
    shadowExpression: "因害怕受傷或清高孤傲而過度封閉，拒絕必要協助與人際連結。",
    journalPrompt: "給自己一段不被打擾的安靜時間，把這件事已驗證的客觀事實寫下來，你看見了什麼？",
  },
  "major-10": {
    palette: "晴藍雲海 × 黃金轉輪",
    colorTemp: "neutral",
    gazeAndPosture: "畫面無單一凡人主角，四角神獸專注讀經，巨輪於天空中央持續旋轉。",
    symbolicElements: [
      { symbol: "TARO 煉金巨輪", meaning: "盛衰交替的宏觀週期，沒有永遠不變的順逆" },
      { symbol: "四角固定星座神獸", meaning: "外部變動時，唯有內在核心穩健者能借勢翻身" },
      { symbol: "輪頂持劍斯芬克斯", meaning: "在動盪中心保持冷靜觀察與果斷切入的平衡點" },
    ],
    motifTags: ["動物與神獸", "太陽與曙光"],
    jungianFamily: "轉化門檻 (Threshold / Trickster)",
    jungianArchetype: "週期契機（The Turning Cycle）",
    lightExpression: "敏銳辨識大勢換季訊號，順勢接住突如其來的關鍵轉折與新窗口。",
    shadowExpression: "把一切推給運氣好壞而放棄準備，或在低谷時誤以為困境永不結束。",
    journalPrompt: "在這波非你單方面能控制的環境變動中，哪個空檔恰好是你可以順勢切入的契機？",
  },
  "major-11": {
    palette: "朱紅法袍 × 鐵灰石柱",
    colorTemp: "neutral",
    gazeAndPosture: "正面筆直端坐、目光如炬直視觀者，右手垂直高舉雙刃劍、左手平持天平。",
    symbolicElements: [
      { symbol: "垂直雙刃劍", meaning: "不偏不倚切開情緒藉口、還原清晰因果的明斷" },
      { symbol: "黃金天平", meaning: "投入與回報、權利與義務的精準對等" },
      { symbol: "紫色帷幕與雙柱", meaning: "公允制度與長期信用的守護場域" },
    ],
    motifTags: ["雙柱與門檻", "王冠與桂冠"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "清明裁決者（The Fair Arbiter）",
    lightExpression: "對自己與他人一視同仁，根據客觀事實、合約條件與誠信做出站得住腳的決定。",
    shadowExpression: "流於苛刻批判或自我合理化逃避責任，只看他人過錯卻不檢視自身承諾。",
    journalPrompt: "把情緒偏好先放一旁、只看白紙黑字的證據與長期公平性，最合理的結論是什麼？",
  },
  "major-12": {
    palette: "淺灰天空 × 頭頂金光",
    colorTemp: "cool",
    gazeAndPosture: "右腳輕懸於 T 形活木、左腳優雅交疊成 4 字形，雙手背於身後神態安然。",
    symbolicElements: [
      { symbol: "頭頂金光光環", meaning: "主動暫停換來的反直覺靈感與高維頓悟" },
      { symbol: "發芽 T 形活木", meaning: "表面停滯不前，實則在靜默中默默生根轉化" },
      { symbol: "倒置視角", meaning: "換個角度看待僵局，答案往往藏在原本的反面" },
    ],
    motifTags: ["太陽與曙光", "玫瑰與花草"],
    jungianFamily: "轉化門檻 (Threshold / Trickster)",
    jungianArchetype: "逆向悟道者（The Perspective Shifter）",
    lightExpression: "策略性暫停硬拚，主動放下過時執念以換取截然不同的破框洞察。",
    shadowExpression: "陷入無意義的自我犧牲、受害者心態，或明明該行動卻只顧拖延觀望。",
    journalPrompt: "如果刻意把你原本執著的解法擱置三天，從對手或旁觀者視角反看會發現哪條新路？",
  },
  "major-13": {
    palette: "黑甲白馬 × 遠方朝陽",
    colorTemp: "shadow",
    gazeAndPosture: "身披黑甲騎乘純白駿馬從左向右穩步前行，眾生皆須直面不可逆的換章。",
    symbolicElements: [
      { symbol: "五瓣白玫瑰黑旗", meaning: "舊殼褪去後的純淨新生與生命延續" },
      { symbol: "地平線金色朝陽", meaning: "黑夜走到盡頭，雙塔間正升起嶄新階段的曙光" },
      { symbol: "墜落王冠", meaning: "不再有效的舊身分、舊面子與執念必須體面卸下" },
    ],
    motifTags: ["太陽與曙光", "動物與神獸", "雙柱與門檻", "玫瑰與花草", "水域與流動"],
    jungianFamily: "轉化門檻 (Threshold / Trickster)",
    jungianArchetype: "蛻變斷捨離（The Transformer）",
    lightExpression: "果斷替已失去活力的舊模式畫上句點，空出時間與心力迎接下一章重生。",
    shadowExpression: "緊抓沉沒成本死撐不放，因恐懼改變而讓自己長期困在過期結構裡內耗。",
    journalPrompt: "哪一個早已不再滋養你的舊習慣、專案或角色，其實正在等你體面收官？",
  },
  "major-14": {
    palette: "晴空遠山 × 金杯活水",
    colorTemp: "cool",
    gazeAndPosture: "長翼天使一足浸水、一足踏地，專注將水流在雙杯間精準斜向對倒不灑一滴。",
    symbolicElements: [
      { symbol: "雙杯交融活水", meaning: "將兩種對立需求調和出恰到好處的黃金配比" },
      { symbol: "一足踏岸一足入水", meaning: "兼顧現實落地與內心感受的雙腳平衡術" },
      { symbol: "通往曙光山巔小徑", meaning: "不求一步登天，靠細水長流穩健通向高處" },
    ],
    motifTags: ["太陽與曙光", "水域與流動", "山巒與遠景", "玫瑰與花草"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "煉金調和者（The Alchemist）",
    lightExpression: "避開非黑即白的極端擺盪，透過耐心校準與節奏融合讓複雜局面化險為夷。",
    shadowExpression: "失去耐性急於求成，或為了維持表面和平而過度稀釋自身核心立場。",
    journalPrompt: "如何把你此刻兩種看似衝突的需求（例如穩健與突破）調和成 60/40 的可行方案？",
  },
  "major-15": {
    palette: "墨黑洞穴 × 熾紅火炬",
    colorTemp: "shadow",
    gazeAndPosture: "雙角惡魔高踞石台正面逼視，台下兩人頸上掛著寬鬆鐵鍊卻未伸手取下。",
    symbolicElements: [
      { symbol: "寬鬆套頸鐵鍊", meaning: "多數束縛並非不可破的牢籠，而是出於慣性與恐懼的自我綁定" },
      { symbol: "倒五芒星與下指火炬", meaning: "對短期快感、面子、執念或物質焦慮的過度執迷" },
      { symbol: "暗夜洞穴", meaning: "直面內在慾望與真實動機，才能奪回自主權" },
    ],
    motifTags: ["蒙眼與暗夜"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "陰影鏡像（The Shadow Mirror）",
    lightExpression: "誠實承認自己的野心、慾望與依賴點，把原本耗損能量的執念轉為清醒動力。",
    shadowExpression: "沉溺於明知不健康的關係、焦慮或短期甜頭，卻假裝自己「別無選擇」。",
    journalPrompt: "讓你遲遲無法抽身的究竟是實質不可替代的利益，還是不甘心、面子或恐懼？",
  },
  "major-16": {
    palette: "暗夜閃電 × 金色火花",
    colorTemp: "shadow",
    gazeAndPosture: "高聳石塔遭天際閃電直擊傾覆，塔中人物破窗而出，不再被狹窄石牆封鎖。",
    symbolicElements: [
      { symbol: "雷擊墜落王冠", meaning: "建立在虛假假設上的舊面子與僵化架構瞬間瓦解" },
      { symbol: "22 道金色火花", meaning: "劇震之中迸發的珍貴真相與徹底解放契機" },
      { symbol: "堅硬山岩地基", meaning: "把錯的樓拆掉後，真實穩固的底盤反而露了出來" },
    ],
    motifTags: ["城邦與高牆", "王冠與桂冠", "蒙眼與暗夜", "山巒與遠景"],
    jungianFamily: "轉化門檻 (Threshold / Trickster)",
    jungianArchetype: "破局覺醒者（The Awakening Bolt）",
    lightExpression: "把突如其來的打斷或真相曝光視為提前排雷，果斷拆舊重建更堅實的系統。",
    shadowExpression: "粉飾太平逃避早已裂開的結構問題，等到被迫崩盤才倉皇應對。",
    journalPrompt: "這場震盪或意外插曲，替你提前暴露了哪一個早就該修正的脆弱假設？",
  },
  "major-17": {
    palette: "深藍星夜 × 澄澈清泉",
    colorTemp: "cool",
    gazeAndPosture: "單膝跪於水岸邊毫無遮掩，雙手各持水壺同時傾注於池水與乾爽大地。",
    symbolicElements: [
      { symbol: "一大七小八芒星", meaning: "黑夜裡最純粹穩定的長遠願景與希望座標" },
      { symbol: "雙壺滋養水陸", meaning: "內在情感療癒與現實行動輸出同步良性循環" },
      { symbol: "枝頭朱鷺", meaning: "經過風暴洗禮後的清醒靈感與心靈歸零" },
    ],
    motifTags: ["水域與流動", "太陽與曙光", "山巒與遠景", "動物與神獸"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "希望引路星（The Guiding Star）",
    lightExpression: "在經歷消耗後找回單純信念與真實自我，以清澈透明的姿態長期深耕。",
    shadowExpression: "因曾受挫而對未來過度犬儒悲觀，或只顧仰望理想卻忘記澆灌腳下土地。",
    journalPrompt: "走過這段起伏之後，哪一個單純而真實的長期願景依然讓你感到安靜與篤定？",
  },
  "major-18": {
    palette: "幽藍月光 × 蜿蜒小徑",
    colorTemp: "shadow",
    gazeAndPosture: "無人物主體，視線沿岸邊小徑穿過犬狼與雙塔一路延伸至遠方朦朧山嶺。",
    symbolicElements: [
      { symbol: "岸邊爬出巨蟹", meaning: "深層潛意識裡尚未明朗的直覺、記憶或隱憂正浮上水面" },
      { symbol: "家犬與野狼", meaning: "文明理智與原始不安本能同時在門檻前警覺張望" },
      { symbol: "遠方雙塔與幽徑", meaning: "迷霧中不急著下定論，先一步步求證穿越未知" },
    ],
    motifTags: ["水域與流動", "雙柱與門檻", "動物與神獸", "蒙眼與暗夜", "山巒與遠景"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "潛意識深海（The Dream Navigator）",
    lightExpression: "尊重敏銳直覺與夢境訊號，在資訊不透明時沉住氣核實，不被幻象牽走。",
    shadowExpression: "把腦補恐懼當成既定事實，在焦慮迷霧裡做出倉促猜忌或錯誤防禦。",
    journalPrompt: "把你現在擔心的事拆成「已有證據的事實」與「還沒查證的想像」，各佔幾成？",
  },
  "major-19": {
    palette: "耀眼金陽 × 向日葵牆",
    colorTemp: "warm",
    gazeAndPosture: "赤子張開雙臂乘白馬迎面而來，毫無掩飾、全然擁抱坦蕩陽光。",
    symbolicElements: [
      { symbol: "笑臉金陽", meaning: "真相全面明朗、誤會冰釋與高能量正向顯化" },
      { symbol: "灰牆上四朵向日葵", meaning: "跨越過往防線後綻放的生命力與豐碩成果" },
      { symbol: "白馬與飄揚紅旗", meaning: "純粹自信、坦誠溝通與值得大方慶祝的階段勝利" },
    ],
    motifTags: ["太陽與曙光", "玫瑰與花草", "動物與神獸", "城邦與高牆"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "明朗赤子（The Radiant Self）",
    lightExpression: "大方展現真實實力與善意，把複雜問題化繁為簡，用明朗透明度贏得信任。",
    shadowExpression: "過度謙虛隱藏自己，或因短暫順風而流於自滿、忽略細節維繫。",
    journalPrompt: "這件事其實比你想的更單純明朗——你準備好大方站上檯面展現哪項真實亮點？",
  },
  "major-20": {
    palette: "冰藍雲端 × 金色號角",
    colorTemp: "cool",
    gazeAndPosture: "水面眾人同時起身張開雙臂仰望雲端號角，徹底告別舊日沉睡狀態。",
    symbolicElements: [
      { symbol: "天使與十字旗號角", meaning: "無法再裝作沒聽見的人生升級召喚與關鍵覆盤" },
      { symbol: "敞開石棺與水域", meaning: "放下過往標籤與舊評價，從根本更新自我定位" },
      { symbol: "遠方雪山", meaning: "看清長遠志業與人生格局的清晰界線" },
    ],
    motifTags: ["水域與流動", "山巒與遠景"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "覺醒召喚（The Higher Calling）",
    lightExpression: "誠實總結過往功課、原諒舊版自己的局限，果斷回應更高層次的舞台呼喚。",
    shadowExpression: "不斷用過去的錯誤嚴厲審判自己，或害怕改變而刻意按掉升級鬧鐘。",
    journalPrompt: "站在一年後回頭看今天，你希望自己此刻回應哪一個不會後悔的升級召喚？",
  },
  "major-21": {
    palette: "天藍光環 × 月桂花圈",
    colorTemp: "warm",
    gazeAndPosture: "舞者輕盈凌空於月桂環中，回首致意過往同時邁步走向全新篇章。",
    symbolicElements: [
      { symbol: "雙絲帶月桂花環", meaning: "完整收官、修成正果與資源閉環的圓滿門戶" },
      { symbol: "雙手持短杖", meaning: "內在直覺與外在執行徹底合一的熟練掌控" },
      { symbol: "四角四元素神獸", meaning: "火水風土各面向皆已歸位整合，準備跨入更大格局" },
    ],
    motifTags: ["王冠與桂冠", "動物與神獸", "玫瑰與花草"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "圓滿整合者（The Integrated Whole）",
    lightExpression: "漂亮結案交付成果、肯定自身成長，並帶著完整經驗優雅開啟下一輪高階旅程。",
    shadowExpression: "最後一哩拖延收尾，或因完美主義遲遲不敢宣布完成並跨出既有舞台。",
    journalPrompt: "這個階段你已經修成哪些具體成果？準備好如何漂亮收官並迎向下一章？",
  },

  // ======================== 14 WANDS (FIRE) ========================
  "wands-1": {
    palette: "晴灰雲空 × 翠綠嫩芽",
    colorTemp: "warm",
    gazeAndPosture: "雲端伸出耀眼右手筆直擎住發芽權杖，象徵純粹行動火花由上而降。",
    symbolicElements: [
      { symbol: "雲中之手", meaning: "突如其來的天賜點子與開創動能" },
      { symbol: "紛飛綠葉與嫩芽", meaning: "生機勃發、只要點火就會迅速擴散的潛力" },
      { symbol: "遠方城堡與河谷", meaning: "遠大藍圖已在地平線上清晰成形" },
    ],
    motifTags: ["雲中之手", "玫瑰與花草", "城邦與高牆", "水域與流動"],
    jungianFamily: "赤子初心 (Divine Child)",
    jungianArchetype: "初火點燃者（The Primal Spark）",
    lightExpression: "果斷抓住第一道熱血靈感，立刻以行動原型把想法落地驗證。",
    shadowExpression: "三分鐘熱度或想得太多反把難得的起點火花澆熄。",
    journalPrompt: "近期哪個念頭讓你一想起來就充滿熱血？今天能做哪個 15 分鐘啟動動作？",
  },
  "wands-2": {
    palette: "金黃遠海 × 灰岩城垛",
    colorTemp: "warm",
    gazeAndPosture: "背身立於城牆高台眺望右側遼闊大海，右手捧地球儀、左手扶已固定權杖。",
    symbolicElements: [
      { symbol: "掌中地球儀", meaning: "眼光已越過眼前小池塘，正在規劃跨界或長遠版圖" },
      { symbol: "城牆固定權杖", meaning: "既有舒適基地穩固，但也須決定是否踏出城門" },
      { symbol: "紅玫瑰與白百合浮雕", meaning: "野心與審慎佈局正在心中拉鋸平衡" },
    ],
    motifTags: ["城邦與高牆", "水域與流動", "山巒與遠景", "玫瑰與花草"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "版圖規劃者（The Horizon Strategist）",
    lightExpression: "站在高處看清全局，把遠景拆解為第一步路線圖並勇敢走出舒適城牆。",
    shadowExpression: "永遠停留在沙盤推演與觀望大局，因害怕離開既有安全感而裹足不前。",
    journalPrompt: "你手上已握有籌碼，是時候從「規劃觀望」跨向哪一個實質走出去的決定？",
  },
  "wands-3": {
    palette: "暖金海天 × 紅綠長袍",
    colorTemp: "warm",
    gazeAndPosture: "立於高崖背向觀者望向遠方金色海面，三根權杖穩立身側，等待船隊滿載而歸。",
    symbolicElements: [
      { symbol: "金色海面三艘商船", meaning: "前期播下的合作、提案或跨區佈局正開始回傳成果" },
      { symbol: "立足高崖", meaning: "視野領先他人半步，具備前瞻趨勢判斷力" },
      { symbol: "三根落地權杖", meaning: "初步架構已穩固，可準備擴大規模與外部結盟" },
    ],
    motifTags: ["水域與流動", "太陽與曙光", "山巒與遠景"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "遠航拓荒者（The Expanding Pioneer）",
    lightExpression: "保持遠見與耐心，主動對接跨界合作並迎接早期佈局的擴張回報。",
    shadowExpression: "因成果還沒立刻到岸就焦躁改道，或只顧往外擴張卻沒顧好後方補給。",
    journalPrompt: "你先前送出的哪些努力正在路上？接下來該如何為即將到來的擴張做好承接？",
  },
  "wands-4": {
    palette: "明黃晴空 × 翠綠花環",
    colorTemp: "warm",
    gazeAndPosture: "雙人高舉花束喜悅迎向四根花環權杖門廊，後方城邦洋溢歸屬與慶典氛圍。",
    symbolicElements: [
      { symbol: "四杖花環拱門", meaning: "階段性里程碑落成，值得安心慶祝的穩固港灣" },
      { symbol: "高舉花束人群", meaning: "志同道合的夥伴支持、家庭和諧與共享喜悅" },
      { symbol: "遠方明亮城堡", meaning: "扎實打好根據地，為下一程積蓄底氣" },
    ],
    motifTags: ["太陽與曙光", "玫瑰與花草", "城邦與高牆"],
    jungianFamily: "大母神滋養 (Great Mother)",
    jungianArchetype: "慶典歸屬者（The Hearth Celebrant）",
    lightExpression: "停下來肯定階段成果、凝聚團隊與家人情感，讓努力化為踏實歸屬感。",
    shadowExpression: "急著奔向下一個目標而忘了享受當下成果，或害怕打破安逸而不願再成長。",
    journalPrompt: "近期哪一個已經達成的小里程碑，值得你好好慶祝並感謝身邊的支持者？",
  },
  "wands-5": {
    palette: "淺藍晴空 × 紛雜五杖",
    colorTemp: "warm",
    gazeAndPosture: "五位衣色各異青年高舉權杖互相交錯比劃，動感激烈但更似切磋演練而非死鬥。",
    symbolicElements: [
      { symbol: "交錯碰撞五杖", meaning: "意見多元、市場競爭與不同立場的正面磨合" },
      { symbol: "各異服色", meaning: "背景與訴求不同的參與者尚未對齊共同規則" },
      { symbol: "起伏草坡", meaning: "在真實摩擦中練兵升級，激發出更強方案" },
    ],
    motifTags: ["太陽與曙光"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "競技磨合者（The Spirited Challenger）",
    lightExpression: "把良性競爭與觀點碰撞當成打磨實力的道場，迅速收斂出共同遊戲規則。",
    shadowExpression: "陷入各說各話的無效內耗與意氣之爭，耗光團隊動能卻沒產出共識。",
    journalPrompt: "眼前的雜音與分歧裡，哪一條清晰規則一訂下來就能把內耗轉成合作火力？",
  },
  "wands-6": {
    palette: "晴朗天幕 × 月桂紅袍",
    colorTemp: "warm",
    gazeAndPosture: "頭戴月桂冠騎白馬向右凱旋前行，高舉懸掛桂冠的權杖，身旁群眾舉杖喝采。",
    symbolicElements: [
      { symbol: "雙重月桂花環", meaning: "公開認可、階段勝出與個人聲譽上揚" },
      { symbol: "披綠布白馬", meaning: "純粹自信與眾人托舉之下的順風氣勢" },
      { symbol: "簇擁步兵群眾", meaning: "成果被看見，但也須善待支持你走到高處的夥伴" },
    ],
    motifTags: ["王冠與桂冠", "動物與神獸", "太陽與曙光"],
    jungianFamily: "人格面具 (Persona)",
    jungianArchetype: "凱旋領航者（The Triumphant Victor）",
    lightExpression: "大方承接肯定與舞台聚光燈，同時分享榮耀、把階段勝果轉化為長期口碑。",
    shadowExpression: "過度渴求掌聲而活在他人眼光裡，或一時得意忘形忽略後續實力維繫。",
    journalPrompt: "面對即將被看見的成果，你如何兼顧大方自信與對團隊夥伴的真誠回饋？",
  },
  "wands-7": {
    palette: "淡藍天色 × 險峻高坡",
    colorTemp: "warm",
    gazeAndPosture: "立於高處雙腳分跨（一鞋異色顯匆忙應戰），雙手緊握長杖俯身抵禦下方六根來杖。",
    symbolicElements: [
      { symbol: "制高點山坡", meaning: "雖然四面受壓，但你握有先天優勢與正義立場" },
      { symbol: "一藍一棕異色靴", meaning: "考驗來得措手不及，必須臨場快速站穩核心立場" },
      { symbol: "下方六杖挑戰", meaning: "外界質疑或競爭者試探，守住原則即可反客為主" },
    ],
    motifTags: ["山巒與遠景"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "高地堅守者（The Steadfast Defender）",
    lightExpression: "在壓力測試下不輕易退讓核心價值，憑藉清晰立場與制高點優勢化險為夷。",
    shadowExpression: "草木皆兵把所有回饋都當成攻擊，或事必躬親孤軍奮戰到精疲力竭。",
    journalPrompt: "眼前的阻力裡，哪一塊陣地是絕對要寸步不讓的，哪些枝節其實可以放手？",
  },
  "wands-8": {
    palette: "晴空曠野 × 疾飛八杖",
    colorTemp: "warm",
    gazeAndPosture: "畫面不見人影，八根萌芽權杖整齊平行自左上朝右下高速疾飛落地。",
    symbolicElements: [
      { symbol: "平行疾飛八杖", meaning: "訊息、審批、靈感或行程以極快節奏同步推進" },
      { symbol: "澄淨無雲晴空", meaning: "原本卡關的外部障礙已清除，通道豁然暢通" },
      { symbol: "遠處河谷村落", meaning: "快速落地見效，適合趁熱打鐵即刻交付" },
    ],
    motifTags: ["太陽與曙光", "水域與流動", "城邦與高牆"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "疾風傳訊者（The Swift Momentum）",
    lightExpression: "順應高速窗口果斷拍板與回應，讓醞釀已久的計畫在短時間內落地成形。",
    shadowExpression: "節奏太快導致疏漏細節、急躁失誤，或因猶豫錯失稍縱即逝的快車。",
    journalPrompt: "如果接下來一週事情突然加速推進，你現在最該提前備妥哪一項關鍵資料？",
  },
  "wands-9": {
    palette: "淺黃微風 × 密集杖柵",
    colorTemp: "neutral",
    gazeAndPosture: "頭纏白繃帶微側身緊握長杖，目光警覺斜睨左側，身後整齊豎立八根木柵防線。",
    symbolicElements: [
      { symbol: "額頭白繃帶", meaning: "身經百戰留下的舊傷經驗，讓你更懂風控但也易緊繃" },
      { symbol: "八杖防禦木柵", meaning: "多年累積的護城河已近完工，絕非毫無籌碼" },
      { symbol: "微屈卻未倒的雙腿", meaning: "雖顯疲憊，距離最終收官其實只差最後這口氣" },
    ],
    motifTags: ["山巒與遠景"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "百戰守關者（The Resilient Sentinel）",
    lightExpression: "善用過往教訓守好最後防線，以沉穩耐力挺過臨門一哩的疲勞考驗。",
    shadowExpression: "因舊傷陰影而過度多疑防備，把善意夥伴也擋在心牆之外導致過度消耗。",
    journalPrompt: "這份緊繃感是來自眼前真實風險，還是過往受挫經驗留下的條件反射？",
  },
  "wands-10": {
    palette: "淡藍天光 × 沉重十杖",
    colorTemp: "neutral",
    gazeAndPosture: "深深彎腰雙臂死抱十根長杖遮住前方視線，仍咬牙朝右側不遠處的城鎮緩步前行。",
    symbolicElements: [
      { symbol: "遮眼十杖重擔", meaning: "攬下過多責任與雜務，忙到看不見前方大方向" },
      { symbol: "近在咫尺的紅頂城鎮", meaning: "終點其實很近，只要卸下非必要包袱就能輕鬆抵達" },
      { symbol: "前傾背影", meaning: "過度靠一人硬扛，忽略了授權與減法的智慧" },
    ],
    motifTags: ["城邦與高牆"],
    jungianFamily: "人格面具 (Persona)",
    jungianArchetype: "負重承擔者（The Overloaded Carrier）",
    lightExpression: "具備極高責任感與扛壓底氣，一旦學會拆解分工與斷捨離便能漂亮抵達終點。",
    shadowExpression: "把「全部自己扛」當成自我價值證明，最終忙到失焦與身心過勞。",
    journalPrompt: "你懷裡抱著的十件事裡，哪三件其實可以立刻委派、延後或直接放下？",
  },
  "wands-11": {
    palette: "明亮荒漠 × 金袍蠑螈",
    colorTemp: "warm",
    gazeAndPosture: "側身佇立沙丘，雙手輕扶權杖專注仰望頂端嫩芽，神情充滿純粹好奇與躍躍欲試。",
    symbolicElements: [
      { symbol: "蠑螈圖騰外袍", meaning: "火中重生的創意直覺與熱切探索欲" },
      { symbol: "羽飾紅帽", meaning: "自由輕盈、不設框限的新手視角與好消息" },
      { symbol: "遠方金字塔沙丘", meaning: "宏大冒險才剛揭幕，重在試水溫與吸收新知" },
    ],
    motifTags: ["山巒與遠景", "動物與神獸", "太陽與曙光"],
    jungianFamily: "赤子初心 (Divine Child)",
    jungianArchetype: "火象訊使（The Curious Messenger）",
    lightExpression: "以謙遜熱情接住新消息與新領域，邊做邊學快速點燃創意火花。",
    shadowExpression: "只說不做、耐心不足，或還沒搞懂基本功就急著夸夸其談。",
    journalPrompt: "最近傳來哪個讓你產生好奇的新訊號，值得你用新手心態先做一次小嘗試？",
  },
  "wands-12": {
    palette: "熾黃沙漠 × 躍起栗馬",
    colorTemp: "warm",
    gazeAndPosture: "全身披甲策駿馬昂首躍起向右急馳，羽飾飄飛、神情專注熾熱直奔目標。",
    symbolicElements: [
      { symbol: "昂揚躍起駿馬", meaning: "說幹就幹的爆發行動力與熱血推進節奏" },
      { symbol: "火焰紅羽頭盔", meaning: "無畏冒險的先鋒勇氣，但也須留意過衝風險" },
      { symbol: "三座金字塔背景", meaning: "企圖心遠大，須配對路線校準以免偏離航道" },
    ],
    motifTags: ["動物與神獸", "山巒與遠景", "太陽與曙光"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "先鋒衝刺者（The Passionate Crusader）",
    lightExpression: "以極強執行爆發力打破沉悶僵局，主動出擊替團隊搶下關鍵先機。",
    shadowExpression: "衝動魯莽、缺乏續航耐心，還沒確認煞車與細節就全速衝出去。",
    journalPrompt: "這股想立刻衝刺的動能很珍貴——你如何替自己加裝一道不失控的校準安全閥？",
  },
  "wands-13": {
    palette: "燦金王座 × 盛放向日葵",
    colorTemp: "warm",
    gazeAndPosture: "端坐雙獅寶座正面微偏右，左手持向日葵、右手握芽杖，足前安坐一隻獨立黑貓。",
    symbolicElements: [
      { symbol: "手中向日葵", meaning: "由內而外散發的溫暖自信與天然個人魅力" },
      { symbol: "座前黑貓", meaning: "獨立敏銳的直覺界線，溫暖卻絕不盲目討好" },
      { symbol: "雙獅寶座", meaning: "成熟掌控火象熱情，以磁場凝聚資源而非焦躁強求" },
    ],
    motifTags: ["玫瑰與花草", "動物與神獸", "王冠與桂冠", "太陽與曙光"],
    jungianFamily: "大母神滋養 (Great Mother)",
    jungianArchetype: "磁場女王（The Magnetic Sovereign）",
    lightExpression: "自在展現專業自信與真誠感染力，以優雅從容的氣場吸引理想合作與信任。",
    shadowExpression: "過度在意主導權而顯得強勢妒忌，或把所有能量都拿去照亮別人卻耗乾自己。",
    journalPrompt: "此刻若不再刻意迎合或焦慮證明，你最自然迷人的核心優勢是什麼？",
  },
  "wands-14": {
    palette: "熾紅披風 × 蠑螈寶座",
    colorTemp: "warm",
    gazeAndPosture: "身披火焰披風坐於寶座卻已微微前傾欲起，目光堅定投向右方遠景。",
    symbolicElements: [
      { symbol: "銜尾蠑螈披風", meaning: "貫徹願景到底的領袖遠見與轉化魄力" },
      { symbol: "火焰王冠", meaning: "制定方向、拍板大局並激勵眾人的實戰影響力" },
      { symbol: "腳邊活蠑螈", meaning: "危機中依然保有旺盛開創力與戰略定力" },
    ],
    motifTags: ["王冠與桂冠", "動物與神獸", "太陽與曙光"],
    jungianFamily: "人格面具 (Persona)",
    jungianArchetype: "願景統帥（The Visionary Leader）",
    lightExpression: "拉高格局清晰定義目標，用果斷決策與個人膽識帶領局勢破浪前行。",
    shadowExpression: "獨斷霸道、缺乏傾聽細節的耐心，對慢半拍的夥伴過於苛求。",
    journalPrompt: "如果你用「全域掌舵者」的高度來看這件事，第一個該拍板定調的方向是什麼？",
  },

  // ======================== 14 CUPS (WATER) ========================
  "cups-1": {
    palette: "柔和淡藍 × 澄金聖杯",
    colorTemp: "cool",
    gazeAndPosture: "雲端伸出右手平托金杯，五道活水傾瀉入盛開蓮花的水池，白鴿俯衝而入。",
    symbolicElements: [
      { symbol: "溢流五道清泉", meaning: "五感與內心同時被真誠情感、靈感與善意滋養" },
      { symbol: "銜餅白鴿", meaning: "純淨無私的祝福、療癒與心靈共鳴訊號" },
      { symbol: "池中盛開蓮花", meaning: "情感在純淨清澈的土壤裡自然萌芽" },
    ],
    motifTags: ["雲中之手", "水域與流動", "動物與神獸", "玫瑰與花草"],
    jungianFamily: "大母神滋養 (Great Mother)",
    jungianArchetype: "心靈清泉（The Wellspring of Grace）",
    lightExpression: "敞開心扉接住真誠情感、靈感湧現與善意連結，讓內在重新流動起來。",
    shadowExpression: "因害怕受傷而緊閉心門，或情緒過度氾濫難以辨識真實邊界。",
    journalPrompt: "最近有哪份真誠的好意、靈感或心動敲了你的門，值得你溫柔打開心去接住？",
  },
  "cups-2": {
    palette: "晴藍微風 × 雙杯相對",
    colorTemp: "warm",
    gazeAndPosture: "男女面對面平等凝視並舉杯相敬，氣氛和諧對等，頭頂懸浮雙蛇杖與翼獅。",
    symbolicElements: [
      { symbol: "雙蛇杖（赫密士）", meaning: "平等互惠、雙向溝通順暢與身心療癒契約" },
      { symbol: "赤紅翼獅", meaning: "理性信任之上的熱情默契與長久承諾潛力" },
      { symbol: "平舉雙杯", meaning: "不卑不亢的真誠合作、伴侶共鳴或重要合夥契合" },
    ],
    motifTags: ["動物與神獸", "玫瑰與花草", "城邦與高牆"],
    jungianFamily: "靈魂伴侶 (Anima / Animus)",
    jungianArchetype: "對等共鳴（The Sacred Partnership）",
    lightExpression: "建立真誠對等的雙向信任，在情感或合作上實現 1+1>2 的默契加乘。",
    shadowExpression: "過度理想化對方而忽略溝通磨合，或因小誤會陷入冷戰拉遠距離。",
    journalPrompt: "在這段重要關係或合作裡，哪一句坦誠溫和的表達能讓彼此立刻更靠近一步？",
  },
  "cups-3": {
    palette: "金黃果園 × 歡聚三杯",
    colorTemp: "warm",
    gazeAndPosture: "三位頭戴花冠的女子圍成圓環高舉金杯共舞，腳邊滿是豐收瓜果。",
    symbolicElements: [
      { symbol: "高舉交會三金杯", meaning: "團隊慶功、摯友相聚與正向社群支持網" },
      { symbol: "滿地豐收蔬果", meaning: "分享喜悅反而讓資源與好運加倍流動" },
      { symbol: "圓環舞步", meaning: "人際氛圍輕鬆真誠，極利人脈交流與跨界相聚" },
    ],
    motifTags: ["玫瑰與花草", "太陽與曙光"],
    jungianFamily: "大母神滋養 (Great Mother)",
    jungianArchetype: "同頻社群（The Joyful Circle）",
    lightExpression: "走進同頻夥伴與溫暖社群中互相打氣，在輕鬆交流裡收穫意想不到的貴人線索。",
    shadowExpression: "沉迷無意義社交應酬消耗心力，或在群體中過度比較、捲入是非八卦。",
    journalPrompt: "近期有哪幾位讓你相處起來特別自在充電的朋友或夥伴，值得主動約聚聊聊？",
  },
  "cups-4": {
    palette: "淡藍樹蔭 × 雲端金杯",
    colorTemp: "cool",
    gazeAndPosture: "雙臂抱胸盤坐樹下低頭盯著面前三杯，完全沒抬頭看右側雲端遞來的第四個金杯。",
    symbolicElements: [
      { symbol: "雙臂交叉姿態", meaning: "心理防備、倦怠飽和或對現狀提不起勁的停頓期" },
      { symbol: "雲端遞出第四杯", meaning: "其實身邊已有新機會在敲門，只差抬起頭重新看見" },
      { symbol: "靜坐樹下", meaning: "需要短暫內省沉澱，但不宜長久困在無聊與挑剔裡" },
    ],
    motifTags: ["雲中之手", "玫瑰與花草"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "沉思倦怠者（The Withdrawn Contemplator）",
    lightExpression: "誠實承認內心疲乏、謝絕不對頻的雜訊，待內在充電完畢再挑真正心動的機會。",
    shadowExpression: "沉溺在「什麼都沒意思」的倦怠濾鏡中，白白錯過眼前誠意滿滿的新轉機。",
    journalPrompt: "你現在提不起勁，是因為真的不需要新機會，還是因為累到還沒抬頭看清它？",
  },
  "cups-5": {
    palette: "鉛灰陰空 × 黑袍背影",
    colorTemp: "shadow",
    gazeAndPosture: "身披黑袍垂首凝望左側倒翻流盡的三只金杯，背對右側仍完好直立的兩只金杯。",
    symbolicElements: [
      { symbol: "倒翻三杯與完好兩杯", meaning: "雖有遺憾損失，但手中仍留有超過四成的珍貴資源與希望" },
      { symbol: "後方石橋與城堡", meaning: "跨過河流回到安全港的路一直都在，只待你轉過身來" },
      { symbol: "黑色長袍", meaning: "允許自己正視失落情緒，但不要把遺憾變成永久身分" },
    ],
    motifTags: ["水域與流動", "城邦與高牆", "蒙眼與暗夜"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "失落轉身者（The Mourning Alchemist）",
    lightExpression: "溫柔接納已發生的遺憾，隨即轉身盤點仍留在身邊的兩只完好金杯重新出發。",
    shadowExpression: "反覆咀嚼過去的錯過與損失，眼裡只剩失去的部分而看不見身邊仍在的支持。",
    journalPrompt: "承認這份遺憾之後，轉身看看你身後「依然完好無缺的那兩只金杯」究竟是什麼？",
  },
  "cups-6": {
    palette: "暖金庭院 × 盛花六杯",
    colorTemp: "warm",
    gazeAndPosture: "庭院中較年長孩子彎身將盛開白花的金杯遞給小女孩，氣氛純真安心。",
    symbolicElements: [
      { symbol: "盛開白花六金杯", meaning: "純粹善意、舊友重逢與重拾初心時的單純快樂" },
      { symbol: "靜謐老屋庭院", meaning: "安全感、童年養分或過去累積的人情善緣回流" },
      { symbol: "背景遠去守衛", meaning: "暫時卸下防備鎧甲，回到真誠無算計的相處狀態" },
    ],
    motifTags: ["玫瑰與花草", "城邦與高牆", "太陽與曙光"],
    jungianFamily: "赤子初心 (Divine Child)",
    jungianArchetype: "初心拾穗者（The Nostalgic Inner Child）",
    lightExpression: "從過往美好經驗與真誠舊緣裡汲取力量，把單純熱愛重新帶回此刻生活。",
    shadowExpression: "過度美化過去而逃避眼前的成長課題，或在舊記憶裡裹足不前。",
    journalPrompt: "回想你最初投入這件事或這段關係時最純粹的初心，哪份感受值得現在找回來？",
  },
  "cups-7": {
    palette: "迷離雲霧 × 浮空七杯",
    colorTemp: "cool",
    gazeAndPosture: "黑影人物背身微舉右手，仰望漂浮在雲端各自裝著城堡、珠寶、桂冠、毒蛇與惡龍的七個杯子。",
    symbolicElements: [
      { symbol: "雲端七種幻象物件", meaning: "選項琳瑯滿目，真機會與華麗泡沫同時並存" },
      { symbol: "背影剪影", meaning: "若只停在想像裡挑來挑去，現實不會自動改變" },
      { symbol: "遮布微光人影", meaning: "唯有透過實地查證，才能辨別哪一只杯子藏著真金" },
    ],
    motifTags: ["動物與神獸", "王冠與桂冠", "城邦與高牆", "蒙眼與暗夜"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "幻境辨識者（The Dream Discernment）",
    lightExpression: "享受豐富想像力之餘，用客觀標準篩掉華而不實的誘惑，精準選定唯一落地目標。",
    shadowExpression: "陷入白日夢、選擇癱瘓或被包裝華麗卻毫無地基的承諾所迷惑。",
    journalPrompt: "眼前看似誘人的眾多選項裡，哪一個經得起實際成本、時間與可行性的檢驗？",
  },
  "cups-8": {
    palette: "深藍夜色 × 蝕月山徑",
    colorTemp: "shadow",
    gazeAndPosture: "紅袍行者拄杖背身告別岸邊整齊排開的八只金杯，毅然朝幽暗群山高處獨行。",
    symbolicElements: [
      { symbol: "留有一缺口的八杯", meaning: "外在條件看似不錯，但內心深知少了最關鍵的一塊靈魂拼圖" },
      { symbol: "日蝕滿月夜空", meaning: "清醒而克制的轉身，不再用表面的圓滿敷衍自己" },
      { symbol: "蜿蜒上山路", meaning: "主動離開不再合身的舒適圈，去追尋更高層次意義" },
    ],
    motifTags: ["水域與流動", "山巒與遠景", "蒙眼與暗夜"],
    jungianFamily: "轉化門檻 (Threshold / Trickster)",
    jungianArchetype: "追尋離岸者（The Soul Seeker）",
    lightExpression: "鼓起勇氣告別已無成長空間的現狀，忠於內心真實渴望踏上進階探索之旅。",
    shadowExpression: "一遇到需要深入磨合的關卡就想逃跑換場，始終無法真正扎根。",
    journalPrompt: "有哪些看似「還過得去」的現狀，其實已不再回應你內心真正渴望的方向？",
  },
  "cups-9": {
    palette: "明黃高台 × 弧形九杯",
    colorTemp: "warm",
    gazeAndPosture: "身著白袍紅帽正面端坐木凳，雙臂抱胸露出滿足微笑，身後藍布長桌整齊陳列九只閃亮金杯。",
    symbolicElements: [
      { symbol: "身後弧形九金杯", meaning: "心願實現、階段收穫豐碩與深厚的自我滿足感" },
      { symbol: "藍布長桌與紅帽", meaning: "情感豐盈與物質舒適並存的「許願成真牌」" },
      { symbol: "自信抱胸坐姿", meaning: "先懂得由衷欣賞自己的努力成果，但勿流於自大封閉" },
    ],
    motifTags: ["太陽與曙光"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "心願滿足者（The Content Fulfiller）",
    lightExpression: "坦然享受辛苦換來的甜美果實與好運眷顧，同時保有分享善意的從容格局。",
    shadowExpression: "陷入短暫享樂主義或過度自滿，把外在掌聲當成衡量幸福的唯一尺標。",
    journalPrompt: "如果今天就能許下一個最貼近你心底渴望的具體畫面，你最想先感謝與實現什麼？",
  },
  "cups-10": {
    palette: "澄藍晴空 × 彩虹十杯",
    colorTemp: "warm",
    gazeAndPosture: "伴侶相擁高舉雙臂仰望橫跨天際的十杯彩虹，身旁孩童歡喜起舞、遠方河畔小屋安寧。",
    symbolicElements: [
      { symbol: "橫跨天幕的十杯彩虹", meaning: "風雨過後的情感圓滿、長久安定與深度歸屬感" },
      { symbol: "河畔溫馨小屋", meaning: "把理想化作日常平靜幸福的落地生活感" },
      { symbol: "相擁雙人與起舞孩童", meaning: "家人、團隊與重要關係達成深層和諧共鳴" },
    ],
    motifTags: ["太陽與曙光", "水域與流動", "城邦與高牆"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "情感圓滿家園（The Harmonious Home）",
    lightExpression: "珍惜並經營長久穩定的人際與家庭幸福，將成就感落實為真實溫暖的生活品質。",
    shadowExpression: "執著於童話般零瑕疵的完美關係想像，而忽略真實生活裡的日常溝通維護。",
    journalPrompt: "對你而言，真正讓人感到安心圓滿的生活畫面裡，最不可或缺的是哪份陪伴與平靜？",
  },
  "cups-11": {
    palette: "柔和藍海 × 躍魚金杯",
    colorTemp: "cool",
    gazeAndPosture: "側立微浪海灘邊，溫柔凝視手中金杯裡好奇探頭的小魚，姿態優雅富詩意。",
    symbolicElements: [
      { symbol: "杯中探頭小魚", meaning: "意想不到的靈感火花、浪漫邀約或柔和直覺訊息" },
      { symbol: "蓮花藍色外衣", meaning: "細膩同理心、美感天賦與開放溫柔的傾聽姿態" },
      { symbol: "輕湧海浪", meaning: "情感正溫和流動，適合以真誠好奇心展開交流" },
    ],
    motifTags: ["水域與流動", "動物與神獸", "玫瑰與花草"],
    jungianFamily: "赤子初心 (Divine Child)",
    jungianArchetype: "靈感詩人（The Gentle Dreamer）",
    lightExpression: "敏銳捕捉細膩直覺與美感創意，以溫柔不設防的好意拉近彼此距離。",
    shadowExpression: "過度敏感玻璃心、容易多想，或沉溺情緒幻想而逃避務實承諾。",
    journalPrompt: "近期心裡冒出哪個柔和卻不斷浮現的靈感或善意念頭，值得你今天先溫柔回應？",
  },
  "cups-12": {
    palette: "晴朗淺藍 × 緩步白馬",
    colorTemp: "cool",
    gazeAndPosture: "頭盔與靴子飾以雙翼，騎純白駿馬從容向右渡河，右手穩健平托閃亮金杯前行。",
    symbolicElements: [
      { symbol: "翼飾銀甲與白馬", meaning: "優雅真誠的提案者、浪漫追求或帶著美感前來的邀請" },
      { symbol: "平穩高舉金杯", meaning: "用誠意、品味與同理心打動對方，而非硬碰硬強求" },
      { symbol: "蜿蜒清溪", meaning: "溫柔而堅定地跨越彼此隔閡，展開深度合作" },
    ],
    motifTags: ["水域與流動", "動物與神獸", "山巒與遠景"],
    jungianFamily: "靈魂伴侶 (Anima / Animus)",
    jungianArchetype: "真誠追夢騎士（The Romantic Envoy）",
    lightExpression: "帶著真誠善意與高美感標準主動出擊，把理想藍圖溫柔地轉化為動人邀請。",
    shadowExpression: "情緒起伏大、承諾過於理想化，遇到枯燥現實考驗時容易意興闌珊。",
    journalPrompt: "若要主動向重要對象或合作方遞出誠意邀請，怎麼表達最能打動對方真心？",
  },
  "cups-13": {
    palette: "湛藍海濱 × 貝殼寶座",
    colorTemp: "cool",
    gazeAndPosture: "安坐水岸貝殼石座微向右傾，雙手細膩捧著封蓋精緻的聖杯低首凝視。",
    symbolicElements: [
      { symbol: "封蓋精雕聖杯", meaning: "深藏不露的同理智慧與成熟穩定的情感涵容力" },
      { symbol: "足尖輕觸海水", meaning: "深刻感受情緒卻不被情緒淹沒的高情商界線" },
      { symbol: "海豚與天使雕座", meaning: "療癒他人的同時也懂得保護自己內心安寧" },
    ],
    motifTags: ["水域與流動", "王冠與桂冠", "動物與神獸"],
    jungianFamily: "大母神滋養 (Great Mother)",
    jungianArchetype: "靜海共情者（The Empathic Vessel）",
    lightExpression: "以深厚傾聽力、直覺洞察與柔軟定力安頓人心，在信任關係中展現高度智慧。",
    shadowExpression: "過度吸收他人負面情緒導致內耗，或委屈討好卻壓抑自身真實需要。",
    journalPrompt: "在體諒別人的同時，你今天需要替自己的情緒守住哪一道溫柔而清晰的界線？",
  },
  "cups-14": {
    palette: "蔚藍波濤 × 浮水石座",
    colorTemp: "cool",
    gazeAndPosture: "於波濤海面上的沉穩石座正面端坐，手持金杯與短權杖，神情慈悲寬厚而不為風浪所動。",
    symbolicElements: [
      { symbol: "波濤中的穩固石座", meaning: "外在環境再動盪，依然能保持情緒穩定與成熟決斷" },
      { symbol: "魚形項鍊與海面躍魚", meaning: "潛意識直覺與高階領導智慧完美融合" },
      { symbol: "遠航紅帆船", meaning: "以高情商外交手腕與長遠信任帶領大局前行" },
    ],
    motifTags: ["水域與流動", "王冠與桂冠", "動物與神獸"],
    jungianFamily: "智者導師 (Wise Old Man)",
    jungianArchetype: "定海智者（The Emotionally Sovereign）",
    lightExpression: "兼具溫厚同理心與冷靜掌舵力，在複雜人際或危機中成為最讓人信賴的定心丸。",
    shadowExpression: "習慣用表面冷靜壓抑脆弱、逃避深層衝突，或流於情緒操弄。",
    journalPrompt: "面對眼前的波動，你如何同時做到「理解所有人感受」又不失「冷靜拍板定力」？",
  },

  // ======================== 14 SWORDS (AIR) ========================
  "swords-1": {
    palette: "清冽藍灰 × 銳利銀刃",
    colorTemp: "cool",
    gazeAndPosture: "雲端伸出左手筆直高舉雙刃長劍穿過金冠，劍尖直指晴朗天際、毫無遲疑。",
    symbolicElements: [
      { symbol: "劍穿金冠", meaning: "憑清晰邏輯與客觀真相贏得突破與主導權" },
      { symbol: "橄欖枝與棕櫚葉", meaning: "理性明斷同時兼具和平誠意與勝利底氣" },
      { symbol: "遠方崎嶇雪峰", meaning: "真相未必輕鬆，但看清事實是跨過險山的起點" },
    ],
    motifTags: ["雲中之手", "王冠與桂冠", "山巒與遠景", "玫瑰與花草"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "破霧明斷者（The Blade of Clarity）",
    lightExpression: "一刀切斷模糊藉口與資訊雜訊，用清澈邏輯與坦白溝通敲定關鍵突破。",
    shadowExpression: "言辭過於尖銳傷人，或思緒混亂、掌握不全真相就倉促下結論。",
    journalPrompt: "如果把這件事最核心的真相濃縮成一句不拐彎抹角的話，那句話是什麼？",
  },
  "swords-2": {
    palette: "幽冷月藍 × 雙劍交叉",
    colorTemp: "cool",
    gazeAndPosture: "蒙眼白衣女子正面靜坐水岸石凳，雙手於胸前平穩交叉高舉兩把長劍陷入僵持。",
    symbolicElements: [
      { symbol: "白色眼罩", meaning: "暫時不願面對某項關鍵事實，靠僵持維持表面平衡" },
      { symbol: "背後暗礁海面與新月", meaning: "潛在情緒與真實暗流其實就在身後，無法永遠迴避" },
      { symbol: "對稱交叉雙劍", meaning: "兩個選項或立場旗鼓相當，拖延越久心理越耗神" },
    ],
    motifTags: ["蒙眼與暗夜", "水域與流動"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "僵局權衡者（The Blindfolded Arbiter）",
    lightExpression: "在資訊不足時先保持中立冷靜不貿然選邊，隨即主動摘下眼罩查明關鍵事實。",
    shadowExpression: "明知該做決定卻逃避表態，用「再等等看」掩飾內心對承擔後果的恐懼。",
    journalPrompt: "你現在暫時不想摘下眼罩面對的那個核心事實，究竟是什麼？",
  },
  "swords-3": {
    palette: "烏雲暴雨 × 鮮紅刺心",
    colorTemp: "shadow",
    gazeAndPosture: "無人物主體，三把銀劍對稱貫穿懸浮雨雲中的鮮紅心臟，直白呈現痛感與清醒。",
    symbolicElements: [
      { symbol: "三劍穿心", meaning: "失落、直白真相或言語摩擦帶來的清晰刺痛" },
      { symbol: "傾盆灰雨", meaning: "讓壓抑的情緒痛快流出來，反而是洗淨療癒的開始" },
      { symbol: "明晰對稱構圖", meaning: "痛過之後看清事實，不再為錯誤期待繼續消耗" },
    ],
    motifTags: ["蒙眼與暗夜", "水域與流動"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "清醒療癒者（The Pierced Truth）",
    lightExpression: "勇敢直面令人不舒服的真相並釋放壓抑悲傷，從痛點中提煉出更堅韌的邊界。",
    shadowExpression: "反覆揭開舊傷口沉溺自憐，或因怕痛而關閉理性繼續自欺。",
    journalPrompt: "把這份刺痛背後「教會你更看清什麼」的真實功課寫下來，它如何幫你放下錯付？",
  },
  "swords-4": {
    palette: "暖金彩窗 × 靜臥石室",
    colorTemp: "cool",
    gazeAndPosture: "騎士雙手合十靜臥石棺之上，三劍懸掛身旁牆面、一劍水平置於棺側，全場靜謐休養。",
    symbolicElements: [
      { symbol: "彩繪教堂花窗", meaning: "暫時退回精神聖所充電，在安靜中恢復清晰判斷力" },
      { symbol: "水平靜置一劍", meaning: "不是放棄戰鬥，而是戰略性休兵養精蓄銳" },
      { symbol: "合十靜臥姿態", meaning: "讓過熱的大腦與神經系統真正關機重啟" },
    ],
    motifTags: ["城邦與高牆"],
    jungianFamily: "智者導師 (Wise Old Man)",
    jungianArchetype: "靜修蓄能者（The Sanctuary Restorer）",
    lightExpression: "懂得在過勞前主動按下暫停鍵，透過優質睡眠、留白與覆盤找回最佳戰力。",
    shadowExpression: "過度逃避現實躲在舒適繭裡不願重返戰場，或明明累透卻仍逼自己硬撐。",
    journalPrompt: "接下來 24 小時內，你能替過載的大腦排出一小段「徹底不處理雜務」的休養時間嗎？",
  },
  "swords-5": {
    palette: "破碎雲層 × 凌亂五劍",
    colorTemp: "shadow",
    gazeAndPosture: "前景男子嘴角微揚懷抱三劍、腳邊遺落兩劍，遠方兩人低頭黯然離場，氣氛緊繃。",
    symbolicElements: [
      { symbol: "鋸齒烏雲與翻騰水面", meaning: "充滿火藥味與零和算計的爭執餘波" },
      { symbol: "贏了劍卻失了人心", meaning: "提醒辨別「贏了口舌爭辯」還是「贏了長遠大局」" },
      { symbol: "轉身離去背影", meaning: "不值得消耗的戰場，懂得適時抽身離開才是真清醒" },
    ],
    motifTags: ["水域與流動", "蒙眼與暗夜"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "零和警鐘（The Hollow Victory Mirror）",
    lightExpression: "看穿無意義的面子之爭與不對等消耗，果斷選擇真正值得投入的高價值戰場。",
    shadowExpression: "逞口舌之快、不擇手段搶短期上風，卻賠上長遠信任與口碑。",
    journalPrompt: "這場拉扯裡，你是真的要解決問題，還是只是不甘心想證明自己沒輸？",
  },
  "swords-6": {
    palette: "清冷灰藍 × 渡水輕舟",
    colorTemp: "cool",
    gazeAndPosture: "船夫撐篙護送低首披巾的母子渡河，船頭右側波濤漸平、後方左側仍泛餘波。",
    symbolicElements: [
      { symbol: "從波濤駛向平靜水岸", meaning: "離開混亂耗損的舊階段，逐步過渡至較明朗安穩的新水域" },
      { symbol: "船頭直插六劍", meaning: "雖還帶著些許過往思緒包袱，但方向已明確向前" },
      { symbol: "靜默撐篙船夫", meaning: "藉助專業方法、環境轉換或貴人引路穩步轉場" },
    ],
    motifTags: ["水域與流動", "山巒與遠景"],
    jungianFamily: "轉化門檻 (Threshold / Trickster)",
    jungianArchetype: "渡河轉場者（The Quiet Passage）",
    lightExpression: "理性接受過渡期難免帶著微酸不捨，但依然堅定划向更清爽健康的新階段。",
    shadowExpression: "心裡抗拒改變、一直回頭張望舊泥沼，讓原本能順利渡河的行程反覆擱淺。",
    journalPrompt: "為了順利跨過這段過渡期，有哪些舊思緒其實不需要一起搬上船？",
  },
  "swords-7": {
    palette: "明黃天光 × 營帳七劍",
    colorTemp: "neutral",
    gazeAndPosture: "人物踮腳向右疾步溜走、回頭瞥視後方軍營，懷抱五劍同時原地遺留兩劍。",
    symbolicElements: [
      { symbol: "踮腳快步與回望眼神", meaning: "避開正面硬碰硬的巧取策略，或須防檯面下資訊不對稱" },
      { symbol: "帶走五劍遺留兩劍", meaning: "取巧捷徑往往難以滴水不漏，遲早會留下線索" },
      { symbol: "遠處彩帳人群", meaning: "獨立靈活思考是優勢，但重要合作務必保留白紙黑字紀錄" },
    ],
    motifTags: ["太陽與曙光", "城邦與高牆"],
    jungianFamily: "轉化門檻 (Threshold / Trickster)",
    jungianArchetype: "靈巧策士（The Clever Trickster）",
    lightExpression: "不跟僵化規則硬撞，用高明策略、彈性繞道與資訊優勢低成本破局。",
    shadowExpression: "投機取巧、隱瞞關鍵事實或缺乏信任感，反讓自己陷入提心吊膽。",
    journalPrompt: "這件事裡哪裡該用「更聰明的策略」省力，又有哪些關鍵資訊必須透明核實防踩坑？",
  },
  "swords-8": {
    palette: "陰沉灰空 × 泥濘八劍",
    colorTemp: "shadow",
    gazeAndPosture: "紅衣女子雙眼蒙布、身纏鬆綁繩索佇立泥水灘中，四周插立八劍但前方其實留有出口。",
    symbolicElements: [
      { symbol: "八劍圍籬的前方空隙", meaning: "困境多半來自思維設限與恐懼想像，實際出路一直敞開" },
      { symbol: "鬆散繩索與雙足未縛", meaning: "只要願意動念邁出第一步，限制立刻瓦解過半" },
      { symbol: "遠方山巔城堡", meaning: "跳脫當下焦慮小框，高處視野與援助都在不遠處" },
    ],
    motifTags: ["蒙眼與暗夜", "水域與流動", "城邦與高牆", "山巒與遠景"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "破繭自解者（The Self-Bound Mind）",
    lightExpression: "識破「我無能為力」的內在限制信念，一步步查證事實、親手鬆開思維繩索。",
    shadowExpression: "用各種「萬一失敗怎麼辦」的假設把自己嚇在原地，放棄明明握在手中的選擇權。",
    journalPrompt: "在你覺得卡死的地方，哪一條限制其實只是自己腦補出來的「預設不能」？",
  },
  "swords-9": {
    palette: "漆黑長夜 × 牆列九劍",
    colorTemp: "shadow",
    gazeAndPosture: "深夜於床榻驚坐起，雙手緊掩雙臉，九把長劍水平橫列於漆黑牆面之上。",
    symbolicElements: [
      { symbol: "懸空九劍未觸身體", meaning: "焦慮與災難化想像比現實本身痛苦十倍" },
      { symbol: "十二星座花紋暖被", meaning: "外在環境其實安全，真正折磨人的是深夜失控的內耗循環" },
      { symbol: "掩面坐姿", meaning: "把擔憂寫到紙上見光拆解，恐懼立刻縮小一半" },
    ],
    motifTags: ["蒙眼與暗夜", "玫瑰與花草"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "暗夜焦慮鏡（The Midnight Worry）",
    lightExpression: "察覺過度內耗與完美主義自責，天亮後用具體小行動取代徹夜空想。",
    shadowExpression: "陷入反覆災難化推演、失眠自責，把尚未發生的最壞劇本當成眼前事實。",
    journalPrompt: "把腦中反覆打轉的擔憂寫下最壞情況與對應預案後，你會發現哪部分其實沒那麼可怕？",
  },
  "swords-10": {
    palette: "黑夜破曉 × 金紅天際",
    colorTemp: "shadow",
    gazeAndPosture: "人物伏地承接十把長劍動彈不得，但遠方漆黑烏雲之下正綻放清澈金黃的黎明曙光。",
    symbolicElements: [
      { symbol: "黑雲下方的金色破曉", meaning: "最壞谷底已然觸及，不可能再更糟——黎明就在正前方" },
      { symbol: "紅披風與平靜海面", meaning: "徹底結束早已無救的舊執念，放手即是重生起點" },
      { symbol: "十劍落地", meaning: "心智焦慮走到極限後徹底釋放，迎來全新空白畫布" },
    ],
    motifTags: ["太陽與曙光", "蒙眼與暗夜", "水域與流動", "山巒與遠景"],
    jungianFamily: "轉化門檻 (Threshold / Trickster)",
    jungianArchetype: "谷底破曉者（The Final Dawn）",
    lightExpression: "果斷放下無效硬撐與舊痛執念，在舊章節徹底歸零後清爽迎向黎明新生。",
    shadowExpression: "戲劇化放大受挫感，或在已經該翻篇的舊痛苦裡反覆徘徊不肯起身。",
    journalPrompt: "既然最耗神的階段已經走到盡頭，你準備好帶著哪份清醒輕裝走向天亮？",
  },
  "swords-11": {
    palette: "疾風雲天 × 飛鳥高丘",
    colorTemp: "cool",
    gazeAndPosture: "雙腳穩跨綠丘、雙手高舉長劍向右上方警覺揮動，同時機敏回眸觀察左側風吹草動。",
    symbolicElements: [
      { symbol: "高空盤旋飛鳥與翻湧雲層", meaning: "敏銳資訊雷達、快速學習力與隨時蒐集情報的警覺" },
      { symbol: "迎風飄揚紅衣", meaning: "腦筋動得極快、敢於直白發問與查核真相" },
      { symbol: "立於高丘", meaning: "先觀察核實再出手，避免輕信片面傳聞" },
    ],
    motifTags: ["動物與神獸", "山巒與遠景"],
    jungianFamily: "赤子初心 (Divine Child)",
    jungianArchetype: "風象偵察兵（The Sharp Observer）",
    lightExpression: "以高度好奇心與嚴謹求證精神研究新情報，提出切中要害的犀利問題。",
    shadowExpression: "過度戒備挑刺、愛打聽八卦，或話說得太快太直而忽略溝通溫度。",
    journalPrompt: "這件事還有哪一個關鍵細節尚未核實？問出哪一句好問題就能讓全局瞬間清晰？",
  },
  "swords-12": {
    palette: "狂風疾雲 × 奔馳白馬",
    colorTemp: "cool",
    gazeAndPosture: "身披紅披風策白馬全力向左疾馳、高舉長劍直衝雲陣，樹木在疾風中劇烈彎折。",
    symbolicElements: [
      { symbol: "逆風全速奔馬", meaning: "極度果斷的理性攻勢、說破真相與火速解決問題" },
      { symbol: "飄揚紅披風與蝴蝶裝飾", meaning: "思維轉速極快、不拖泥帶水，直奔核心靶心" },
      { symbol: "狂風彎折樹影", meaning: "攻堅破局力極強，但須防速度太快撞傷周邊關係" },
    ],
    motifTags: ["動物與神獸", "太陽與曙光"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "破風先鋒（The Razor Strategist）",
    lightExpression: "拿出雷厲風行的決策速度與犀利論證，一口氣突破長期膠著的溝通僵局。",
    shadowExpression: "急躁武斷、言詞如刀傷及無辜，衝太快卻沒確認團隊是否跟上節奏。",
    journalPrompt: "這股直切核心的犀利勁頭很有效——如何在快刀斬亂麻時同時留住對方的體面？",
  },
  "swords-13": {
    palette: "澄澈高空 × 雲端石座",
    colorTemp: "cool",
    gazeAndPosture: "側坐高聳石座面向右側，右手筆直擎劍、左手微抬邀請坦誠對話，神情清明堅毅。",
    symbolicElements: [
      { symbol: "孤飛高鳥與晴朗藍天", meaning: "經歷過歷練後的獨立清醒、看透本質不受糊弄" },
      { symbol: "抬起示意的左手", meaning: "歡迎坦誠有邏輯的溝通，拒絕情緒勒索與模糊敷衍" },
      { symbol: "雲紋藍白長袍", meaning: "客觀公正、條理分明與高專業度的理性邊界" },
    ],
    motifTags: ["動物與神獸", "王冠與桂冠", "山巒與遠景"],
    jungianFamily: "智者導師 (Wise Old Man)",
    jungianArchetype: "清明洞察女王（The Lucid Truth-Teller）",
    lightExpression: "一語道破問題本質、畫清公私邊界，以高度專業與真誠直接贏得尊重。",
    shadowExpression: "因曾受過傷而筑起冰冷高牆，顯得過度嚴苛、諷刺或抗拒柔情互動。",
    journalPrompt: "如果用最客觀、不帶情緒濾鏡的專業視角審視現況，哪個界線現在就該說清楚？",
  },
  "swords-14": {
    palette: "高遠晴藍 × 蝶雕寶座",
    colorTemp: "cool",
    gazeAndPosture: "正面穩坐高背石座，右手緊握微傾長劍、目光冷靜穿透表象，展現頂級戰略威信。",
    symbolicElements: [
      { symbol: "寶座蝴蝶與新月浮雕", meaning: "高階理性架構、法律條款與精準系統化思維" },
      { symbol: "背後成對飛鳥", meaning: "兼顧宏觀戰略與嚴謹細節的客觀決斷力" },
      { symbol: "直視前方坐姿", meaning: "極利談判拍板、制度設計、專業諮詢與危機止血" },
    ],
    motifTags: ["動物與神獸", "王冠與桂冠"],
    jungianFamily: "人格面具 (Persona)",
    jungianArchetype: "理性權威（The Strategic Arbiter）",
    lightExpression: "以客觀數據、明確條款與高階戰略視野定案，做出經得起長期檢驗的權威決策。",
    shadowExpression: "過度冷酷講理忽略人性溫度，或用聰明才智打壓異見、流於控制。",
    journalPrompt: "站上最高決策者的角度，拿出哪一套清晰標準與條款就能立刻讓這件事塵埃落定？",
  },

  // ======================== 14 PENTACLES (EARTH) ========================
  "pentacles-1": {
    palette: "翠綠花園 × 燦亮金幣",
    colorTemp: "warm",
    gazeAndPosture: "雲端伸出右手平穩托住碩大金星幣，下方是百花齊放的拱門花園與遠方高山。",
    symbolicElements: [
      { symbol: "雲中碩大金幣", meaning: "實質的新開始、可靠工作契機或可長遠扎根的現實機遇" },
      { symbol: "玫瑰拱門與白百合花園", meaning: "務實打好地基後能長久開花結果的豐盛路徑" },
      { symbol: "門外遠山", meaning: "機遇真實可靠，但須一步一腳印耕耘方能登高" },
    ],
    motifTags: ["雲中之手", "玫瑰與花草", "山巒與遠景"],
    jungianFamily: "大母神滋養 (Great Mother)",
    jungianArchetype: "實務金種（The Golden Seed）",
    lightExpression: "牢牢接住眼前的務實機會，從時間、基本功與日常細節著手把好點子種出真實成果。",
    shadowExpression: "因嫌起步見效不夠快而錯失良機，或未評估自身精力便倉促承擔。",
    journalPrompt: "眼前這個具體的實務或生活機會，如何安排第一步才能讓它穩健生根發芽？",
  },
  "pentacles-2": {
    palette: "柔藍海浪 × 無限雙幣",
    colorTemp: "neutral",
    gazeAndPosture: "紅衣青年單腳輕抬保持動態平衡，雙手於無限綠帶間流暢拋接兩枚金幣，身後海浪起伏。",
    symbolicElements: [
      { symbol: "綠色無限絲帶 ∞", meaning: "在多工任務、精力調度與生活節奏間靈活切換平衡" },
      { symbol: "身後波浪中的雙船", meaning: "外在環境或行程雖有起伏，靠彈性身段就能穩穩過關" },
      { symbol: "輕快舞步", meaning: "保持從容幽默與彈性緩衝，不必把每件事都繃太緊" },
    ],
    motifTags: ["水域與流動"],
    jungianFamily: "轉化門檻 (Threshold / Trickster)",
    jungianArchetype: "動態平衡師（The Agile Juggler）",
    lightExpression: "以高彈性優排輕重緩急，在多線並行與環境波動中維持游刃有餘的節奏。",
    shadowExpression: "同時接太多雜事導致分身乏術、顧此失彼，時間與心力被分散透支。",
    journalPrompt: "目前同時在拋接的幾項任務裡，哪兩項最值得定出清楚的先後順序？",
  },
  "pentacles-3": {
    palette: "暖石教堂 × 雕琢三幣",
    colorTemp: "warm",
    gazeAndPosture: "年輕工匠站在長凳上專注雕鑿拱門三枚星幣，身旁建築師攤開設計圖、修士仔細商討細節。",
    symbolicElements: [
      { symbol: "建築藍圖與工匠刻刀", meaning: "專業技藝遇上清晰規劃，跨職能協作產出高品質作品" },
      { symbol: "拱門三枚星幣", meaning: "早期實力已獲業內行家肯定，口碑正穩步成形" },
      { symbol: "三人分工站位", meaning: "各司其職、互相補位，比單打獨鬥更快做出代表作" },
    ],
    motifTags: ["城邦與高牆"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "專業協作匠師（The Master Collaborator）",
    lightExpression: "把專業做到看得見質感，主動與可靠夥伴對齊藍圖，用紮實口碑贏得長期合作。",
    shadowExpression: "溝通標準沒對齊導致返工，或自視甚高不願聽取專業分工意見。",
    journalPrompt: "這件事如何透過「對齊標準藍圖＋找對互補夥伴」，把成品品質再往上推一階？",
  },
  "pentacles-4": {
    palette: "淺灰城景 × 緊抱四幣",
    colorTemp: "neutral",
    gazeAndPosture: "背對繁華城鎮端坐石塊，頭頂一枚、胸前緊抱一枚、雙腳各踩一枚金幣，姿態緊繃封閉。",
    symbolicElements: [
      { symbol: "全身鎖緊四枚金幣", meaning: "重視秩序、安全感與守成底線，但也暗藏過度抓緊的匱乏焦慮" },
      { symbol: "背對身後繁華城鎮", meaning: "為了保住既有安全區，可能不小心切斷了新的交流與機會" },
      { symbol: "方正石座", meaning: "先穩住基本盤無可厚非，但資源與心門敞開流通才能生出活水" },
    ],
    motifTags: ["城邦與高牆", "王冠與桂冠"],
    jungianFamily: "人格面具 (Persona)",
    jungianArchetype: "守成持守者（The Guarded Keeper）",
    lightExpression: "具備穩健自律與界線意識，懂得守住重要根基與生活底氣不亂消耗。",
    shadowExpression: "出於恐懼失去而過度吝嗇、僵化守舊，緊抱現狀反讓好機會與關係無法流入。",
    journalPrompt: "你緊抓不放的這份控制感，究竟是在保護真正重要的底線，還是讓你錯失成長空間？",
  },
  "pentacles-5": {
    palette: "紛飛大雪 × 彩繪教堂窗",
    colorTemp: "shadow",
    gazeAndPosture: "兩位衣衫單薄的行人在風雪夜裡低頭蹣跚前行，渾然未覺頭頂正上方就是溫暖發光的教堂彩窗。",
    symbolicElements: [
      { symbol: "亮燈彩繪教堂窗", meaning: "其實援助、資源與轉機就在一步之遙，只差抬頭敲門求助" },
      { symbol: "漫天寒雪與拐杖", meaning: "短期的資源緊縮、孤立無援感或健康警訊須正面調養" },
      { symbol: "並肩同行兩人", meaning: "低谷期絕不必一人硬撐，同舟共濟與主動求援能迅速破冰" },
    ],
    motifTags: ["城邦與高牆", "蒙眼與暗夜"],
    jungianFamily: "陰影鏡像 (Shadow)",
    jungianArchetype: "風雪尋援者（The Winter Threshold）",
    lightExpression: "誠實面對短期資源缺口，放下孤傲面子主動連結支援系統，迅速走出寒冬。",
    shadowExpression: "陷入匱乏自憐心態、悶頭硬撐不肯求助，忽視眼前明明敞開的暖燈與幫手。",
    journalPrompt: "此刻若願意放下「不能麻煩別人」的顧慮，你可以先向哪個可靠管道或前輩敲門求助？",
  },
  "pentacles-6": {
    palette: "淡灰晴空 × 天平施予",
    colorTemp: "warm",
    gazeAndPosture: "紅袍商賈左手持精準天平、右手將金幣遞予腳邊兩位求援者，呈現資源平衡流通。",
    symbolicElements: [
      { symbol: "精準黃金天平", meaning: "付出與回報對等、資源合理配置與良性互惠循環" },
      { symbol: "紅袍施予之手", meaning: "資金撥款、貴人資助、加薪回饋或分享餘裕的正向流動" },
      { symbol: "雙向姿態", meaning: "檢視自己在關係中是健康互惠，還是過度討好或單向依賴" },
    ],
    motifTags: ["城邦與高牆"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "互惠平衡者（The Fair Benefactor）",
    lightExpression: "建立雙贏互惠的價值交換，有餘裕時大方分享、需要資源時坦然談妥條件。",
    shadowExpression: "帶著控制欲的施捨，或在付出與索取長期失衡的關係裡默默委屈。",
    journalPrompt: "在這件事或關係裡，雙方的付出與回報是否對等？如何調整讓天平更健康持久？",
  },
  "pentacles-7": {
    palette: "淡灰晨空 × 繁茂七幣樹",
    colorTemp: "neutral",
    gazeAndPosture: "農夫雙手交疊倚在鋤頭柄上，微微低頭凝視眼前長滿七枚金幣的茂盛灌木，神情沉思盤點。",
    symbolicElements: [
      { symbol: "結滿七幣的綠葉叢", meaning: "長期耕耘已初見收成，但還未到最終大豐收的耐心關卡" },
      { symbol: "暫停倚鋤姿態", meaning: "中場盤點耕耘進度：確認方向正確後繼續耐心澆灌，或微調方式" },
      { symbol: "遠方微丘", meaning: "真正的熟成需要時間發酵，切忌半途拔苗助長" },
    ],
    motifTags: ["玫瑰與花草", "山巒與遠景"],
    jungianFamily: "智者導師 (Wise Old Man)",
    jungianArchetype: "耐心耕耘者（The Patient Cultivator）",
    lightExpression: "跳脫急躁短視，客觀檢視過往投入與方向，以長期耐心微調節奏並靜候熟果。",
    shadowExpression: "還沒等到結果成熟就懷疑自己、急著推翻重來，或明知方式低效卻懶得調整。",
    journalPrompt: "盤點你過去幾個月的投入，哪些做法已開始長出成果，哪個環節最該微調精進？",
  },
  "pentacles-8": {
    palette: "明黃工坊 × 精雕八幣",
    colorTemp: "warm",
    gazeAndPosture: "工匠專心致志坐於木凳上，手持鑿刀與木槌一絲不苟雕刻第八枚星幣，六枚成品整齊懸掛。",
    symbolicElements: [
      { symbol: "整齊懸掛的六枚成品", meaning: "靠日復一日的刻意練習與高標準交付累積出硬實力" },
      { symbol: "鑿刀與木槌", meaning: "拒絕浮誇捷徑，把單一核心技能打磨成無可取代的招牌" },
      { symbol: "遠離塵囂城鎮", meaning: "心流專注、隔絕干擾，用作品品質替自己說話" },
    ],
    motifTags: ["城邦與高牆", "太陽與曙光"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "心流匠人（The Dedicated Craftsperson）",
    lightExpression: "進入深度心流狀態精進核心手藝，靠穩定高品質產出建立長遠專業護城河。",
    shadowExpression: "陷入無止盡枝微末節的完美主義拖延，或流於機械重複卻忘了抬頭升級方法。",
    journalPrompt: "哪一項最核心的專業技能，值得你接下來 30 天每天投入專注時間把它打磨到極致？",
  },
  "pentacles-9": {
    palette: "金黃莊園 × 葡萄園九幣",
    colorTemp: "warm",
    gazeAndPosture: "身著華麗花紋金袍的女子從容漫步自家豐盛葡萄園，左手棲息戴帽獵鷹、右手輕撫星幣。",
    symbolicElements: [
      { symbol: "戴帽馴鷹", meaning: "高度自律與精準掌控能力，靠自己就能創造優雅富足" },
      { symbol: "腳邊緩行蝸牛", meaning: "不急不徐的紮實累積，終換來身心從容與生活品味" },
      { symbol: "結實纍纍葡萄園與莊園", meaning: "獨立自主、資源充裕且不必委屈迎合他人的底氣" },
    ],
    motifTags: ["玫瑰與花草", "動物與神獸", "城邦與高牆", "太陽與曙光"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "豐盛自主者（The Sovereign Artisan）",
    lightExpression: "憑自身實力與自律贏得生活與精神獨立，從容享受高質感日常與個人自由。",
    shadowExpression: "過度重視外在體面或獨來獨往，築起優雅距離感反而不易讓他人走進心裡。",
    journalPrompt: "為了更接近你理想的獨立自主生活，哪一項能長久滋養你的核心本事最值得深耕？",
  },
  "pentacles-10": {
    palette: "暖金莊園 × 生命之樹十幣",
    colorTemp: "warm",
    gazeAndPosture: "石拱門內三代同堂安居樂業，銀髮長者身披華袍撫犬安坐，十枚金幣依卡巴拉生命之樹排列。",
    symbolicElements: [
      { symbol: "生命之樹排列的十枚星幣", meaning: "從個人努力升級為長期系統、家族傳承與穩固生活根基" },
      { symbol: "三代人物與忠犬", meaning: "跨世代支持、長遠信任基礎與厚實家底安全網" },
      { symbol: "刻紋石拱門與城邦", meaning: "將過往努力沉澱為經得起時間考驗的安穩家園與口碑" },
    ],
    motifTags: ["城邦與高牆", "動物與神獸", "雙柱與門檻"],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "基業傳承者（The Legacy Builder）",
    lightExpression: "用長遠格局經營家庭和諧、專業口碑與穩固制度，打造能長期滋養自己與身邊人的歸屬。",
    shadowExpression: "過度受限於家族期待或傳統包袱，或因執著形式與分配忽略了根本的情感連結。",
    journalPrompt: "如果把視野拉長到五年後，現在做哪一個穩健決定最能替你的生活與家人打下長久根基？",
  },
  "pentacles-11": {
    palette: "金黃天幕 × 豐饒綠野",
    colorTemp: "warm",
    gazeAndPosture: "雙足穩踏開滿野花的草地，雙手小心翼翼捧起閃亮星幣全神貫注細看，展現踏實好學心態。",
    symbolicElements: [
      { symbol: "雙手專注托幣", meaning: "珍惜每一個實戰學習機會，把基礎功做細做實" },
      { symbol: "後方已耕作的農田", meaning: "好收成來自按部就班的規劃、進修練習或穩健起步" },
      { symbol: "遠方藍山與綠樹", meaning: "潛力雄厚，適合開始建立系統化筆記、好習慣或新專業" },
    ],
    motifTags: ["太陽與曙光", "玫瑰與花草", "山巒與遠景"],
    jungianFamily: "赤子初心 (Divine Child)",
    jungianArchetype: "務實學徒（The Diligent Apprentice）",
    lightExpression: "保持謙遜務實的學習節奏，把新知識或生活計畫化為每日可執行的具體清單。",
    shadowExpression: "眼高手低、缺乏執行耐心，或只顧研究理論卻遲遲不動手實操。",
    journalPrompt: "針對你想扎根的新領域或生活目標，哪一個踏實的入門基本功今天就能開始練？",
  },
  "pentacles-12": {
    palette: "金黃原野 × 沉穩黑馬",
    colorTemp: "neutral",
    gazeAndPosture: "全副鎧甲跨坐靜止沉穩的重型黑馬，目光專注凝視手中金幣，面前是已整齊翻耕的沃土。",
    symbolicElements: [
      { symbol: "靜定重型黑馬", meaning: "四騎士中最穩健可靠的一位，重質不重速、說到做到" },
      { symbol: "翻耕完畢的廣闊沃土", meaning: "前期準備功夫紮實，長跑耐力將勝過短期衝刺者" },
      { symbol: "頭盔綠葉裝飾", meaning: "穩定執行紀律之中蘊藏長久豐收生機" },
    ],
    motifTags: ["動物與神獸", "玫瑰與花草", "太陽與曙光"],
    jungianFamily: "英雄推進 (Hero)",
    jungianArchetype: "穩健長跑騎士（The Methodical Builder）",
    lightExpression: "用無可挑剔的可靠性、精細進度管理與持久耐力，把承諾一步步兌現成真金。",
    shadowExpression: "過度固執變通不足，陷入單調慣性而忽略外部趨勢已經換檔。",
    journalPrompt: "在這場長跑裡，哪一項每天固定落實的穩健節奏能讓你在三個月後拉開差距？",
  },
  "pentacles-13": {
    palette: "豐盛花拱 × 綠野金座",
    colorTemp: "warm",
    gazeAndPosture: "坐於玫瑰花拱與繁茂草地環繞的雕花石座，雙手溫柔呵護懷中金幣，腳邊奔跑著靈活野兔。",
    symbolicElements: [
      { symbol: "玫瑰花拱與豐饒田園", meaning: "兼具審美品味、務實經營與溫暖照料的生活大智慧" },
      { symbol: "腳邊躍動野兔", meaning: "資源豐盈、生機勃勃與踏實可信的滋養力" },
      { symbol: "垂眸護幣姿態", meaning: "務實把關細節與品質，同時讓身邊的人都感到被妥善照顧" },
    ],
    motifTags: ["玫瑰與花草", "動物與神獸", "太陽與曙光"],
    jungianFamily: "大母神滋養 (Great Mother)",
    jungianArchetype: "豐盛管家（The Abundant Steward）",
    lightExpression: "把生活與事業打理得井井有條又充滿溫度，兼顧現實穩健與身心舒適品質。",
    shadowExpression: "過度操勞照顧所有人卻忘了滋養自己，或把物質安全感當成唯一焦慮來源。",
    journalPrompt: "如何在把關務實成果的同時，也替自己的日常生活增添一份舒服踏實的照顧？",
  },
  "pentacles-14": {
    palette: "繁盛藤蔓 × 公牛寶座",
    colorTemp: "warm",
    gazeAndPosture: "身披葡萄藤錦袍穩坐雕有公牛頭像的石座，右手握權杖、左手穩托星幣，腳邊高築城邦。",
    symbolicElements: [
      { symbol: "葡萄藤錦袍與公牛石座", meaning: "深厚務實判斷力、長期累積定力與不動如山的信用基石" },
      { symbol: "腳旁堅實城堡", meaning: "穩紮穩打的建構力，能把願景一步步落實為長久成果" },
      { symbol: "沉穩俯視神態", meaning: "不追逐浮躁捷徑，靠耐心經營與厚道信用穩健致遠" },
    ],
    motifTags: ["玫瑰與花草", "動物與神獸", "城邦與高牆", "王冠與桂冠"],
    jungianFamily: "人格面具 (Persona)",
    jungianArchetype: "穩健掌舵者（The Prosperity Architect）",
    lightExpression: "以沉穩紀律、務實遠見與厚道信用，建立經得起時間考驗的生活與專業版圖。",
    shadowExpression: "過度保守頑固、凡事過度計較得失，或過度投入工作而忽略了生活樂趣與彈性。",
    journalPrompt: "若站在長遠穩健的高度來看，你現在最該聚焦打磨哪一項最可靠的立身之本？",
  },
};

export interface SpreadVisualArchetypeSynthesis {
  dominantColorAtmosphere: string;
  colorAtmosphereNote: string;
  recurringMotifs: { motif: VisualMotifTag; count: number; cards: string[]; insight: string }[];
  archetypeDialogue: string;
  activeJungianFamilies: { family: JungianFamily; count: number; cards: string[] }[];
}

const MOTIF_SYNTHESIS_MEANING: Record<VisualMotifTag, string> = {
  太陽與曙光: "多張牌重複出現晴空、金陽或破曉意象，顯示整體局勢正走向透明化、誤會釐清與正向顯化。",
  水域與流動: "畫面反覆見水岸、溪流或海面，意味著情緒感受、直覺溝通與人際流動是撬動此局的真正開關。",
  山巒與遠景: "群山與高遠地平線重複浮現，代表此題具備一定高度與格局考驗，須以長線耐力而非短線投機應對。",
  城邦與高牆: "建築、城鎮與石牆反覆現身，核心焦點落在制度結構、安全邊界、團隊分工或是否踏出既有舒適圈。",
  玫瑰與花草: "花草、玫瑰或麥田意象連袂登場，象徵生命力、美感滋養與耕耘收成正在牌局中溫和發酵。",
  王冠與桂冠: "王冠或月桂環多次出現，直指主導權、專業聲望、規則制定與承擔更高責任的關鍵節點。",
  雲中之手: "雲端之手反覆出現，代表有一股超出日常慣性的新契機或外來禮物正在敲門，重在果斷接住。",
  動物與神獸: "動物、駿馬或神獸意象頻繁現身，提醒整合本能直覺、行動速度與內在野心，順勢駕馭而非壓抑。",
  蒙眼與暗夜: "暗夜、陰影或蒙眼畫面重複出現，提醒先核實資訊、拆穿腦補恐懼，別在迷霧裡做倉促決定。",
  雙柱與門檻: "雙柱或門檻結構反覆出現，顯示你正站在兩種模式切換的臨界點，須兼顧平衡並做出清醒選擇。",
};

const FAMILY_PAIR_DIALOGUE: Record<string, string> = {
  "陰影鏡像 (Shadow)": "盤面出現「陰影鏡像」原型，提醒你直面潛在恐懼、執念或尚未承認的真實動機——看見陰影本身就是鬆綁的開始。",
  "自性整合 (Self)": "「自性整合」原型坐鎮牌局，代表此題最終指向高度成熟、表裡如一與長遠圓滿的整合答案。",
  "英雄推進 (Hero)": "「英雄推進」能量突出，此時坐等外力不如主動設定清晰座標、以行動驗證來打開突破口。",
  "智者導師 (Wise Old Man)": "「智者導師」原型現身，顯示冷靜複盤、專業知識與向可靠前輩請益，比盲目加速更有成效。",
  "大母神滋養 (Great Mother)": "「大母神滋養」能量流貫其中，以耐心耕耘、美感品質與真誠照顧建立信任，最能自然吸引豐盛回報。",
  "轉化門檻 (Threshold / Trickster)": "「轉化門檻」原型啟動，意味舊規則正在換檔，帶著彈性幽默與破框思維反而能把意外轉成好牌。",
  "靈魂伴侶 (Anima / Animus)": "「靈魂伴侶／內在對照」原型活躍，他人的反應正像一面鏡子，映照出你內心最真實的價值渴望與界線。",
  "人格面具 (Persona)": "「人格面具」原型顯著，提醒檢視外在身分責任與內心真實需求是否對齊，守原則而不流於僵硬。",
  "赤子初心 (Divine Child)": "「赤子初心」能量鮮明，保留新手好奇心與輕裝實驗精神，會替眼前局勢注入意想不到的活水。",
};

export function analyzeSpreadVisualAndArchetypes(
  cards: { cardId: string; name: string; isReversed: boolean }[]
): SpreadVisualArchetypeSynthesis {
  const tempCounts: Record<VisualColorTemp, number> = { warm: 0, cool: 0, neutral: 0, shadow: 0 };
  const motifMap = new Map<VisualMotifTag, string[]>();
  const familyMap = new Map<JungianFamily, string[]>();

  for (const c of cards) {
    const rec = TAROT_78_VISUAL_JUNG_DB[c.cardId];
    if (!rec) continue;
    tempCounts[rec.colorTemp] += 1;
    for (const m of rec.motifTags) {
      const list = motifMap.get(m) || [];
      list.push(c.name);
      motifMap.set(m, list);
    }
    const famList = familyMap.get(rec.jungianFamily) || [];
    famList.push(`${c.name}${c.isReversed ? "（逆）" : ""}`);
    familyMap.set(rec.jungianFamily, famList);
  }

  const topTemp = (Object.entries(tempCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "warm") as VisualColorTemp;
  const tempMeta: Record<VisualColorTemp, { label: string; note: string }> = {
    warm: {
      label: "暖金熾光・顯化推進氣場",
      note: "全陣畫面以晴黃、暖金與熾紅為主色調，象徵意識清明、外顯動能充足，適合積極落實與對外展開連結。",
    },
    cool: {
      label: "澄藍靜水・內觀校準氣場",
      note: "全陣畫面以深藍、柔藍與靜謐天空為主色調，象徵深度直覺、理性思辨與情緒沉澱，宜先看清內在紋理再出手。",
    },
    shadow: {
      label: "暗夜破曉・深度轉化氣場",
      note: "全陣畫面出現多組暗夜、風雪或高張力色調，意味此局正觸及深層盲點與結構排雷——穿過這層考驗即迎向清晰破曉。",
    },
    neutral: {
      label: "灰岩平衡・穩健務實氣場",
      note: "全陣色調沉穩內斂、冷暖均衡，顯示局勢沒有過度躁動，重在按部就班守住紀律與客觀條件。",
    },
  };

  const recurringMotifs = Array.from(motifMap.entries())
    .filter(([, list]) => list.length >= 2)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 4)
    .map(([motif, list]) => ({
      motif,
      count: list.length,
      cards: list,
      insight: MOTIF_SYNTHESIS_MEANING[motif],
    }));

  const activeJungianFamilies = Array.from(familyMap.entries())
    .sort((a, b) => b[1].length - a[1].length)
    .map(([family, list]) => ({ family, count: list.length, cards: list }));

  const leadFamily = activeJungianFamilies[0]?.family;
  const secondFamily = activeJungianFamilies[1]?.family;
  const archetypeDialogue =
    leadFamily && secondFamily
      ? `本局由【${leadFamily}】主導心理主軸，並與【${secondFamily}】形成對話。${FAMILY_PAIR_DIALOGUE[leadFamily]} 同時留意${FAMILY_PAIR_DIALOGUE[secondFamily]}`
      : leadFamily
      ? `本局心理主軸高度聚焦於【${leadFamily}】。${FAMILY_PAIR_DIALOGUE[leadFamily]}`
      : "各張牌展現多元心理原型，建議細讀每張牌的光明與陰影雙面鏡。";

  return {
    dominantColorAtmosphere: tempMeta[topTemp].label,
    colorAtmosphereNote: tempMeta[topTemp].note,
    recurringMotifs,
    archetypeDialogue,
    activeJungianFamilies,
  };
}

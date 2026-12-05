export type TarotSuit = "major" | "wands" | "cups" | "swords" | "pentacles";
export type TarotElement = "火" | "水" | "風" | "土";

export interface TarotCardDef {
  id: string;
  number: number; // 0-21 for major, 1-14 for minor
  roman: string;
  name: string;
  nameEn: string;
  suit: TarotSuit;
  suitLabel: string;
  element: TarotElement;
  astro: string; // Golden Dawn / Rider-Waite correspondence
  symbol: string;
  uprightKeywords: string[];
  reversedKeywords: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  loveAdvice: string;
  careerWealthAdvice: string;
}

/**
 * 22 張大阿爾克那（Major Arcana）正宗偉特體系與黃金黎明占星對應
 */
export const MAJOR_ARCANA: TarotCardDef[] = [
  {
    id: "major-0", number: 0, roman: "0", name: "愚者", nameEn: "The Fool",
    suit: "major", suitLabel: "大阿爾克那", element: "風", astro: "天王星", symbol: "☀",
    uprightKeywords: ["全新起點", "信任直覺", "無畏躍入", "自由探索"],
    reversedKeywords: ["輕率冒進", "忽視風險", "猶豫不前", "準備不足"],
    uprightMeaning: "一段不受過去包袱束縛的嶄新旅程正要開啟，保持空杯心態與好奇心，勇敢邁出第一步。",
    reversedMeaning: "過度天真或忽略了基本安全邊際，建議先補足基礎功課與現金緩衝，再決定是否全情投入。",
    loveAdvice: "適合自然輕鬆地認識新對象或為關係注入新鮮感，切忌過早用舊傷框架對方。",
    careerWealthAdvice: "適合開啟新賽道、跨界嘗試或 0→1 實驗專案；投資則須設好停損防盲目樂觀。",
  },
  {
    id: "major-1", number: 1, roman: "I", name: "魔術師", nameEn: "The Magician",
    suit: "major", suitLabel: "大阿爾克那", element: "風", astro: "水星", symbol: "∞",
    uprightKeywords: ["顯化創造", "資源齊備", "主動掌控", "專業說服"],
    reversedKeywords: ["空有口才", "精力分散", "自我懷疑", "操弄失信"],
    uprightMeaning: "火水風土四元素工具已全部擺在你的桌上！你具備把想法化為現實的一切條件，現在就該主動出擊。",
    reversedMeaning: "點子多卻缺乏聚焦落地，或溝通包裝過度而實質不足；收斂目標、用真本事說話。",
    loveAdvice: "主動展現魅力與清晰心意能迅速破冰，但須以真誠為底、避免玩弄心理遊戲。",
    careerWealthAdvice: "極利談判、提案、品牌發表與專業變現，主動整合現有資源即可開出漂亮成績。",
  },
  {
    id: "major-2", number: 2, roman: "II", name: "女祭司", nameEn: "The High Priestess",
    suit: "major", suitLabel: "大阿爾克那", element: "水", astro: "月亮", symbol: "☽",
    uprightKeywords: ["深層直覺", "靜觀其變", "隱藏真相", "內在智慧"],
    reversedKeywords: ["忽略直覺", "秘密曝光", "表層焦慮", "過度封閉"],
    uprightMeaning: "表面資訊尚未完全浮現，此刻不宜急於表態或硬衝，安靜觀察並信任你內在第一秒的直覺。",
    reversedMeaning: "心神受外界雜訊干擾，忽略了內心早已知曉的警訊；暫時退後一步傾聽真實感受。",
    loveAdvice: "關係尚在曖昧沉澱期，多觀察對方言行細節，不必急著逼對方表態。",
    careerWealthAdvice: "適合幕後調研、掌握未公開細節與深度研究，簽約前務必查清隱藏條款。",
  },
  {
    id: "major-3", number: 3, roman: "III", name: "皇后", nameEn: "The Empress",
    suit: "major", suitLabel: "大阿爾克那", element: "土", astro: "金星", symbol: "♀",
    uprightKeywords: ["豐盛滋養", "美感創造", "自然成長", "人緣富足"],
    reversedKeywords: ["過度付出", "創意卡頓", "揮霍享樂", "依賴失衡"],
    uprightMeaning: "豐收與創造力正值高峰，無論是作品、事業還是關係，只要用心澆灌都能迎來豐碩回報。",
    reversedMeaning: "過度照顧他人卻耗竭自己，或在享受安逸中放慢了節奏；先滋養好自己再談付出。",
    loveAdvice: "感情溫潤甜蜜、極具吸引力，非常適合升溫、談婚論嫁或營造高品質生活儀式感。",
    careerWealthAdvice: "利美學品牌、內容創作、女性與生活消費市場；財運溫厚，重長期複利滋養。",
  },
  {
    id: "major-4", number: 4, roman: "IV", name: "皇帝", nameEn: "The Emperor",
    suit: "major", suitLabel: "大阿爾克那", element: "火", astro: "牡羊座", symbol: "♈",
    uprightKeywords: ["權威架構", "紀律掌控", "穩固疆土", "理性決斷"],
    reversedKeywords: ["過度控制", "固執僵化", "缺乏紀律", "權力摩擦"],
    uprightMeaning: "是時候建立明確制度、邊界與執行紀律了！用理性架構與果斷領導力穩住局勢，便能奠定長期根基。",
    reversedMeaning: "過度強勢控制引發反彈，或相反地缺乏執行紀律導致進度失序；學會剛柔並濟。",
    loveAdvice: "需要安全感與清楚承諾，適合成熟穩重的對象；但切忌把職場控制慾帶進感情。",
    careerWealthAdvice: "極利升遷管理、建立公司 SOP、長期重資產布局與與高層／官方規則打交道。",
  },
  {
    id: "major-5", number: 5, roman: "V", name: "教皇", nameEn: "The Hierophant",
    suit: "major", suitLabel: "大阿爾克那", element: "土", astro: "金牛座", symbol: "♉",
    uprightKeywords: ["正統傳承", "專業導師", "制度共識", "長期承諾"],
    reversedKeywords: ["打破教條", "另闢蹊徑", "墨守成規", "意見分歧"],
    uprightMeaning: "依循經過時間驗證的正統方法、向資深前輩導師請益，或納入正規體系與認證，是最穩妥的捷徑。",
    reversedMeaning: "舊規則已不再適用，必須勇敢跳脫傳統框架走自己的路，切忌盲從權威。",
    loveAdvice: "重視三觀契合、家庭認同與正式承諾，利於穩定長跑與婚姻規劃。",
    careerWealthAdvice: "利教育培訓、專業執照、大企業體系合作與正統穩健型長期資產配置。",
  },
  {
    id: "major-6", number: 6, roman: "VI", name: "戀人", nameEn: "The Lovers",
    suit: "major", suitLabel: "大阿爾克那", element: "風", astro: "雙子座", symbol: "♊",
    uprightKeywords: ["深度共鳴", "關鍵抉擇", "價值對齊", "和諧結盟"],
    reversedKeywords: ["價值衝突", "猶豫搖擺", "錯位選擇", "溝通失衡"],
    uprightMeaning: "面前出現極具吸引力的合作、關係或人生十字路口，請選擇真正符合你核心價值觀的方向。",
    reversedMeaning: "內心標準搖擺不定或雙方期待落差明顯，先釐清自己真正要什麼，別為取悅他人妥協。",
    loveAdvice: "強烈吸引力與心靈共振，正緣與深層合拍訊號鮮明，關鍵在於坦誠承諾。",
    careerWealthAdvice: "利高默契合夥、品牌聯名與熱愛導向的職涯抉擇；面臨二選一時追隨長期熱情。",
  },
  {
    id: "major-7", number: 7, roman: "VII", name: "戰車", nameEn: "The Chariot",
    suit: "major", suitLabel: "大阿爾克那", element: "水", astro: "巨蟹座", symbol: "♋",
    uprightKeywords: ["強勢突破", "目標鎖定", "駕馭對立", "凱旋推進"],
    reversedKeywords: ["方向失控", "急躁冒進", "內在拉扯", "動力耗損"],
    uprightMeaning: "握緊韁繩、鎖定唯一目標全速推進！只要整合內在矛盾並保持高度自律，必能突破重圍拿下勝利。",
    reversedMeaning: "想同時往兩個相反方向衝導致原地空轉，先煞車校準方向再重新加速。",
    loveAdvice: "關係進展快速，利主動表態與共同克服距離或外界考驗，忌情緒硬碰硬。",
    careerWealthAdvice: "極利商戰競標、跨區開拓、專案衝刺與高執行力變現，切忌半途分心。",
  },
  {
    id: "major-8", number: 8, roman: "VIII", name: "力量", nameEn: "Strength",
    suit: "major", suitLabel: "大阿爾克那", element: "火", astro: "獅子座", symbol: "♌",
    uprightKeywords: ["以柔克剛", "內在定力", "溫柔馴服", "長效韌性"],
    reversedKeywords: ["自我懷疑", "情緒失控", "過度硬扛", "能量透支"],
    uprightMeaning: "真正的強大不是硬碰硬，而是沉著的內在定力與耐心；以柔和堅定的節奏化解阻力，勝算極高。",
    reversedMeaning: "近期消耗過大導致信心動搖或容易動怒，先修復睡眠與內在底氣再處理硬仗。",
    loveAdvice: "以包容、穩定與高情商引導關係深化，能成功融化對方心防。",
    careerWealthAdvice: "適合處理棘手客戶、長期難題攻堅與高波動市場中的情緒控管，耐力即勝率。",
  },
  {
    id: "major-9", number: 9, roman: "IX", name: "隱者", nameEn: "The Hermit",
    suit: "major", suitLabel: "大阿爾克那", element: "土", astro: "處女座", symbol: "♍",
    uprightKeywords: ["深度沉澱", "獨立思考", "尋找明燈", "專家修煉"],
    reversedKeywords: ["過度孤立", "逃避現實", "拒絕求助", "鑽牛角尖"],
    uprightMeaning: "暫時遠離外界喧囂與盲目跟風，給自己安靜覆盤與深度研究空間，答案就在你點亮的內在燈火裡。",
    reversedMeaning: "閉門造車太久反而失去市場感，適時走出來與信任的專家交流能迅速破局。",
    loveAdvice: "需要保留獨處空間釐清真實需求，寧缺勿濫，比倉促進入錯誤關係更明智。",
    careerWealthAdvice: "極利技術深耕、寫作研究、打磨底層產品與獨立顧問路線，忌隨波逐流追熱點。",
  },
  {
    id: "major-10", number: 10, roman: "X", name: "命運之輪", nameEn: "Wheel of Fortune",
    suit: "major", suitLabel: "大阿爾克那", element: "火", astro: "木星", symbol: "♃",
    uprightKeywords: ["關鍵轉折", "時來運轉", "順應週期", "意外機遇"],
    reversedKeywords: ["逆風遇阻", "抗拒變化", "週期回檔", "抓錯時點"],
    uprightMeaning: "大週期齒輪正在轉動，意想不到的轉折與順風機遇即將出現！保持靈活順勢而上，將迎來躍升。",
    reversedMeaning: "大環境短線進入回檔或延遲期，切忌逆勢硬拗，守好中心軸靜待下一個上升浪。",
    loveAdvice: "容易出現命定般的巧遇或關係進入新階段，順應自然節奏別強行控制。",
    careerWealthAdvice: "大趨勢換檔窗口，適合抓住時代紅利與週期波段，同時謹記「盛極必調」留安全墊。",
  },
  {
    id: "major-11", number: 11, roman: "XI", name: "正義", nameEn: "Justice",
    suit: "major", suitLabel: "大阿爾克那", element: "風", astro: "天秤座", symbol: "♎",
    uprightKeywords: ["公平契約", "因果清算", "客觀權衡", "合規落地"],
    reversedKeywords: ["失衡偏頗", "逃避責任", "合約漏洞", "決斷失準"],
    uprightMeaning: "一切將回到客觀數據、白紙黑字與公平交換的軌道上——過去種下的專業與信用，現在迎來公正回報。",
    reversedMeaning: "須防不對等條款、情感偏見或逃避該負的責任；重大協議務必逐條審閱。",
    loveAdvice: "健康關係建立在對等付出與坦誠溝通之上，該說清楚的界線別再模糊帶過。",
    careerWealthAdvice: "極利合約簽署、法務合規、績效核定與數據化決策；投資務求客觀風控不賭運氣。",
  },
  {
    id: "major-12", number: 12, roman: "XII", name: "倒吊人", nameEn: "The Hanged Man",
    suit: "major", suitLabel: "大阿爾克那", element: "水", astro: "海王星", symbol: "♆",
    uprightKeywords: ["換位思考", "戰略暫停", "以退為進", "反共識洞見"],
    reversedKeywords: ["無效拖延", "白白犧牲", "僵局內耗", "拒絕放手"],
    uprightMeaning: "看似卡關停滯，實則是宇宙按下的「視角翻轉鍵」——跳出慣性思維、主動小捨換大得，反而看見絕妙解法。",
    reversedMeaning: "已過了該等待的時機卻仍在拖延或單方面委屈付出，現在該果斷落地改變現狀。",
    loveAdvice: "先放下急於改變對方的執念，換個角度理解彼此立場，僵局便能鬆動。",
    careerWealthAdvice: "短期不宜強攻，適合戰略性觀望、優化商業模式並思考市場反共識機會。",
  },
  {
    id: "major-13", number: 13, roman: "XIII", name: "死神", nameEn: "Death",
    suit: "major", suitLabel: "大阿爾克那", element: "水", astro: "天蠍座", symbol: "♏",
    uprightKeywords: ["徹底蛻變", "舊局落幕", "斷捨離重生", "破繭新生"],
    reversedKeywords: ["抗拒改變", "拖泥帶水", "停滯腐化", "害怕告別"],
    uprightMeaning: "這不是災難，而是最強大的「更新重啟牌」！果斷告別已經沒有生命力的舊模式，騰出空間迎接真正的新生。",
    reversedMeaning: "明知該結束卻緊抓不放，只會拉長無謂的消耗期；勇敢斬斷沉沒成本即可解脫。",
    loveAdvice: "關係面臨深度轉型或告別不合適的互動模式，徹底誠實溝通才能浴火重生。",
    careerWealthAdvice: "極利砍掉虧損業務、徹底轉型換賽道或清倉舊包袱，舊的不去新的不來。",
  },
  {
    id: "major-14", number: 14, roman: "XIV", name: "節制", nameEn: "Temperance",
    suit: "major", suitLabel: "大阿爾克那", element: "火", astro: "射手座", symbol: "♐",
    uprightKeywords: ["黃金平衡", "跨界融合", "耐心調和", "身心修復"],
    reversedKeywords: ["極端失衡", "急躁失度", "過度消耗", "配合失調"],
    uprightMeaning: "把兩股不同資源、技能或節奏耐心調和，會誕生意想不到的化學反應；此刻慢就是快、穩就是贏。",
    reversedMeaning: "生活、情緒或投資倉位過於極端，立刻回歸中道節律、降低波動。",
    loveAdvice: "細水長流、互相體諒的療癒好牌，適合化解誤會與磨合長遠步調。",
    careerWealthAdvice: "利跨界整合、多元資產平衡配置與穩健長線複利，切忌孤注一擲。",
  },
  {
    id: "major-15", number: 15, roman: "XV", name: "惡魔", nameEn: "The Devil",
    suit: "major", suitLabel: "大阿爾克那", element: "土", astro: "摩羯座", symbol: "♑",
    uprightKeywords: ["強大慾望", "世俗野心", "執念束縛", "高風險誘惑"],
    reversedKeywords: ["覺醒掙脫", "打破枷鎖", "重掌主權", "戒除成癮"],
    uprightMeaning: "強烈的物質企圖心與吸引力就在眼前，但須看清背後的代價與隱形枷鎖——善用野心驅動成長，別反被貪念控制。",
    reversedMeaning: "你正在看穿幻象並掙脫消耗你的有毒關係、壞習慣或高壓陷阱，重獲自由。",
    loveAdvice: "強烈化學反應與佔有慾並存，切忌陷入情緒勒索或不清不楚的糾纏。",
    careerWealthAdvice: "商業企圖與變現慾望強，但高報酬伴隨高陷阱，嚴防高槓桿與不對等合約綁架。",
  },
  {
    id: "major-16", number: 16, roman: "XVI", name: "高塔", nameEn: "The Tower",
    suit: "major", suitLabel: "大阿爾克那", element: "火", astro: "火星", symbol: "♂",
    uprightKeywords: ["閃電破局", "真相震撼", "舊殼崩解", "被迫覺醒"],
    reversedKeywords: ["延後引爆", "內部震盪", "危機減輕", "逃避真相"],
    uprightMeaning: "原本建立在脆弱地基上的假象將迎來突發重整——看似震撼，實則幫你一次清掉隱患，重建更堅固的未來。",
    reversedMeaning: "已察覺系統裂痕卻試圖粉飾太平；趁傷害可控時主動改革，遠勝被動引爆。",
    loveAdvice: "隱藏已久的矛盾容易攤牌，真誠面對真相反而能讓你從虛耗中徹底解套。",
    careerWealthAdvice: "嚴防市場黑天鵝與突發變動！先確保現金流安全、不滿倉硬扛，危中自有抄底新局。",
  },
  {
    id: "major-17", number: 17, roman: "XVII", name: "星星", nameEn: "The Star",
    suit: "major", suitLabel: "大阿爾克那", element: "風", astro: "水瓶座", symbol: "♒",
    uprightKeywords: ["希望指引", "療癒清澈", "靈感湧現", "長線願景"],
    reversedKeywords: ["信心低落", "迷失願景", "過度悲觀", "忘記初心"],
    uprightMeaning: "風雨過後的澄澈星空！方向正確、靈感充沛且具遠方貴人助力，堅定朝著長遠願景穩步前行。",
    reversedMeaning: "因短期波折而懷疑自己原本正確的方向，重新對齊初心與長線目標即可回溫。",
    loveAdvice: "真誠、純粹且具療癒感的能量，單身者易遇同頻理想對象，有伴者信任深化。",
    careerWealthAdvice: "極利個人品牌影響力、創新科技、自媒體與長線優質標的布局，未來潛力可期。",
  },
  {
    id: "major-18", number: 18, roman: "XVIII", name: "月亮", nameEn: "The Moon",
    suit: "major", suitLabel: "大阿爾克那", element: "水", astro: "雙魚座", symbol: "♓",
    uprightKeywords: ["迷霧未知", "潛意識訊號", "直覺敏感", "防範假象"],
    reversedKeywords: ["迷霧散去", "真相大白", "走出焦慮", "看清盲點"],
    uprightMeaning: "局勢尚在夜色迷霧中，許多恐懼只是內心投射，但也確實存在未明朗資訊；切忌在看不清路時加速狂奔。",
    reversedMeaning: "誤會與猜忌正在消散，隱藏的細節即將浮出水面，內心重回清明。",
    loveAdvice: "切忌胡思亂想與情緒猜測，有疑問直接溫和求證，避開不透明的曖昧關係。",
    careerWealthAdvice: "防資訊不對稱、市場假消息與模糊口頭承諾；一切以實證數據與合約為準。",
  },
  {
    id: "major-19", number: 19, roman: "XIX", name: "太陽", nameEn: "The Sun",
    suit: "major", suitLabel: "大阿爾克那", element: "火", astro: "太陽", symbol: "☉",
    uprightKeywords: ["光明成功", "活力喜悅", "公開榮耀", "清晰勝局"],
    reversedKeywords: ["短暫陰雲", "過度樂觀", "延遲成功", "急於證明"],
    uprightMeaning: "全副塔羅中最明亮的吉牌之一！迷霧盡散、實力被公開看見，事業、財運與人際皆迎來坦蕩順風與喜悅收成。",
    reversedMeaning: "大方向依然向好，只是成功稍微延遲或須收斂鋒芒、注意執行細節，切忌掉以輕心。",
    loveAdvice: "陽光坦率、快樂升溫，非常利於告白、公開關係、約會旅行與家庭和樂。",
    careerWealthAdvice: "極利發表作品、公開演說、業績衝刺與放大品牌聲量，大膽站上主舞台。",
  },
  {
    id: "major-20", number: 20, roman: "XX", name: "審判", nameEn: "Judgement",
    suit: "major", suitLabel: "大阿爾克那", element: "火", astro: "冥王星", symbol: "♇",
    uprightKeywords: ["覺醒召喚", "總結升級", "關鍵定案", "二次契機"],
    reversedKeywords: ["自我批判", "錯失召喚", "猶豫不決", "害怕評價"],
    uprightMeaning: "階段性總結與進階躍升的號角響起！過去累積的經驗迎來重要驗收，果斷回應內心的使命召喚就能翻開新篇章。",
    reversedMeaning: "過度在意他人眼光或自我苛責而遲遲不敢按下升級鍵，放下過去包袱才能往前。",
    loveAdvice: "關係迎來關鍵定性時刻（復合、升級或徹底放下），傾聽內心最誠實的答案。",
    careerWealthAdvice: "極利面試錄取、專案驗收、職涯大轉型與把過往累積一次變現的關鍵節點。",
  },
  {
    id: "major-21", number: 21, roman: "XXI", name: "世界", nameEn: "The World",
    suit: "major", suitLabel: "大阿爾克那", element: "土", astro: "土星", symbol: "♄",
    uprightKeywords: ["圓滿收官", "跨界整合", "階段大成", "全球視野"],
    reversedKeywords: ["差最後一哩", "收尾未完", "局限框架", "遲疑跨步"],
    uprightMeaning: "一個完整生命週期的輝煌收官！所有拼圖各就各位，準備邁向更大、更具國際視野的新舞台。",
    reversedMeaning: "距離圓滿只差最後一塊拼圖，別在終點線前鬆懈，把收尾細節徹底完成。",
    loveAdvice: "成熟圓滿的長期伴侶能量，彼此既獨立又高度契合，利於邁入人生下一階段。",
    careerWealthAdvice: "極利專案完美交付、跨境海外市場拓展、建立完整商業閉環與收割豐厚成果。",
  },
];

// === 56 張小阿爾克那（4 花色 × 14 張，逐張獨立正宗偉特關鍵字、黃金黎明旬星占星與實戰建議） ===
const SUIT_META: Record<Exclude<TarotSuit, "major">, { label: string; element: TarotElement; symbol: string; domain: string; loveBias: string; careerBias: string }> = {
  wands: { label: "權杖", element: "火", symbol: "🜂", domain: "行動、企圖心、創意與開拓", loveBias: "熱情主動、快速升溫", careerBias: "開創業務、專案推進與個人表現" },
  cups: { label: "聖杯", element: "水", symbol: "🜄", domain: "情感、人際、直覺與靈感", loveBias: "深層共鳴、溫柔互動", careerBias: "人脈合作、品牌好感與創意共鳴" },
  swords: { label: "寶劍", element: "風", symbol: "🜁", domain: "思維、決策、溝通與風險辨析", loveBias: "理性溝通、釐清邊界", careerBias: "策略規劃、合約談判與危機處理" },
  pentacles: { label: "星幣", element: "土", symbol: "🜃", domain: "財富、實業、技能與長期累積", loveBias: "務實承諾、穩定生活", careerBias: "現金流、資產配置與專業打磨" },
};

const MINOR_ASTRO_MAP: Record<Exclude<TarotSuit, "major">, Record<number, string>> = {
  wands: {
    1: "火之根源", 2: "火星・牡羊", 3: "太陽・牡羊", 4: "金星・牡羊",
    5: "土星・獅子", 6: "木星・獅子", 7: "火星・獅子", 8: "水星・射手",
    9: "月亮・射手", 10: "土星・射手", 11: "火中之土", 12: "火中之火", 13: "火中之水", 14: "火中之風",
  },
  cups: {
    1: "水之根源", 2: "金星・巨蟹", 3: "水星・巨蟹", 4: "月亮・巨蟹",
    5: "火星・天蠍", 6: "太陽・天蠍", 7: "金星・天蠍", 8: "土星・雙魚",
    9: "木星・雙魚", 10: "火星・雙魚", 11: "水中之土", 12: "水中之火", 13: "水中之水", 14: "水中之風",
  },
  swords: {
    1: "風之根源", 2: "月亮・天秤", 3: "土星・天秤", 4: "木星・天秤",
    5: "金星・水瓶", 6: "水星・水瓶", 7: "月亮・水瓶", 8: "木星・雙子",
    9: "火星・雙子", 10: "太陽・雙子", 11: "風中之土", 12: "風中之火", 13: "風中之水", 14: "風中之風",
  },
  pentacles: {
    1: "土之根源", 2: "木星・摩羯", 3: "火星・摩羯", 4: "太陽・摩羯",
    5: "水星・金牛", 6: "月亮・金牛", 7: "土星・金牛", 8: "太陽・處女",
    9: "金星・處女", 10: "水星・處女", 11: "土中之土", 12: "土中之火", 13: "土中之水", 14: "土中之風",
  },
};

const PIP_TEMPLATES: {
  num: number;
  roman: string;
  zh: string;
  en: string;
  upKwBySuit: Record<Exclude<TarotSuit, "major">, [string, string]>;
  revKwBySuit: Record<Exclude<TarotSuit, "major">, [string, string]>;
  upCore: Record<Exclude<TarotSuit, "major">, string>;
  revCore: Record<Exclude<TarotSuit, "major">, string>;
}[] = [
  {
    num: 1, roman: "A", zh: "王牌", en: "Ace",
    upKwBySuit: {
      wands: ["靈感點火", "開創衝勁"],
      cups: ["心動湧現", "情感滋養"],
      swords: ["真相破霧", "果斷決策"],
      pentacles: ["財富種子", "務實機遇"],
    },
    revKwBySuit: {
      wands: ["動能延遲", "點火受阻"],
      cups: ["情緒壓抑", "保留真心"],
      swords: ["思緒混亂", "資訊失真"],
      pentacles: ["成本暗藏", "落地延宕"],
    },
    upCore: {
      wands: "一股嶄新的行動火花與絕佳創意點子降臨，現在就是啟動新專案的最佳點火時機。",
      cups: "全新的情感滋養、貴人緣分或豐沛靈感湧入，敞開心扉迎接這份純粹好意。",
      swords: "思緒無比清澈銳利，一刀切中問題核心，迎來極具突破性的真相或正確決策。",
      pentacles: "實質的財務機會、加薪、優質合作案或長線資產種子就在手邊，務實接住並落地。",
    },
    revCore: {
      wands: "想法充滿熱情但時機或資源尚未齊備，切忌倉促開火白耗精力。",
      cups: "情緒有所保留或壓抑內在感受，先自我療癒別強撐微笑。",
      swords: "資訊雜訊多、思考混亂易下錯判斷，暫緩倉促簽約或硬辯。",
      pentacles: "眼前的賺錢機會回報不如預期或暗藏成本，先精算細節再掏錢。",
    },
  },
  {
    num: 2, roman: "II", zh: "二", en: "Two",
    upKwBySuit: {
      wands: ["全局藍圖", "跨步抉擇"],
      cups: ["雙向契合", "對等結盟"],
      swords: ["兩難僵局", "暫停觀望"],
      pentacles: ["靈活周轉", "動態平衡"],
    },
    revKwBySuit: {
      wands: ["固守原地", "畏懼未知"],
      cups: ["溝通失衡", "期待落差"],
      swords: ["資訊過載", "拖延難決"],
      pentacles: ["分身乏術", "資金吃緊"],
    },
    upCore: {
      wands: "手握地球展望全局，正評估跨出舒適圈的下一步戰略藍圖，大膽規劃長遠版圖。",
      cups: "雙方對等互信、心意相通的雙贏結盟，極利感情升溫與一對一深度合作。",
      swords: "陷入兩難僵局暫時蒙眼觀望，別逃避抉擇，蒐集完關鍵數據就該果斷拍板。",
      pentacles: "在多項任務或資金流之間靈活周轉平衡，保持彈性節奏就能穩穩過關。",
    },
    revCore: {
      wands: "害怕踏出未知一步而過度保守，格局容易被自己鎖在原地。",
      cups: "溝通出現隔閡或付出失衡，及早把期待攤開說清。",
      swords: "資訊過載導致分析癱瘓，拖延反而讓選項越來越少。",
      pentacles: "同時接太多事導致時間或現金流吃緊，立刻做減法砍掉低效雜務。",
    },
  },
  {
    num: 3, roman: "III", zh: "三", en: "Three",
    upKwBySuit: {
      wands: ["揚帆擴張", "遠景回報"],
      cups: ["同頻歡慶", "人脈擴散"],
      swords: ["刺痛真相", "心碎覺醒"],
      pentacles: ["專業協作", "品質認可"],
    },
    revKwBySuit: {
      wands: ["時程延誤", "推進遇阻"],
      cups: ["社交耗神", "八卦干擾"],
      swords: ["傷痛癒合", "逐步釋懷"],
      pentacles: ["分工不明", "品質打折"],
    },
    upCore: {
      wands: "船隻已揚帆遠航，前期布局開始顯現跨區擴張與長線回報的清晰訊號。",
      cups: "慶祝豐收、同頻團隊歡聚與社群口碑擴散，善用人脈圈放大好運。",
      swords: "面對刺痛卻必要的真相或短期挫折，正視傷口並從中抽離，能迅速長出更強免疫力。",
      pentacles: "專業實力獲得團隊與客戶高度認可，靠高標準細節與跨職能協作打造代表作。",
    },
    revCore: {
      wands: "海外或長線計畫遇行政／時程延誤，耐心調整預期並檢查供應鏈。",
      cups: "慎防無效社交消耗精力或團隊內的小圈子八卦。",
      swords: "傷痛正在癒合、誤會逐步釋懷，別再反覆咀嚼過去的遺憾。",
      pentacles: "團隊分工不明或品質打折，重新對齊標準與驗收責任。",
    },
  },
  {
    num: 4, roman: "IV", zh: "四", en: "Four",
    upKwBySuit: {
      wands: ["階段慶成", "安穩喜悅"],
      cups: ["倦怠觀望", "忽略新機"],
      swords: ["戰略休整", "靜心修復"],
      pentacles: ["穩健守財", "防護意識"],
    },
    revKwBySuit: {
      wands: ["內部微調", "臨門一腳"],
      cups: ["走出低潮", "重拾熱情"],
      swords: ["重返戰場", "過勞警訊"],
      pentacles: ["過度緊抓", "預算鬆動"],
    },
    upCore: {
      wands: "階段性里程碑達成，氛圍歡慶穩定，適合鞏固核心團隊與享受努力成果。",
      cups: "對現狀略感倦怠而忽略了眼前遞來的新機會，抬頭看看周圍別錯過貴人。",
      swords: "高強度衝刺後的必要戰略休整期，好好睡覺覆盤比盲目加班更有價值。",
      pentacles: "資產防護意識強、守財穩健，但也須適度流通投入成長，忌因過度保守錯失良機。",
    },
    revCore: {
      wands: "內部安定感尚有小變數或進度差臨門一腳，先穩內部再慶功。",
      cups: "走出低潮重新找回對生活的熱情，主動出擊擁抱新可能。",
      swords: "休息夠久了該重返戰場，或反之因過度緊繃拒絕休息而接近臨界點。",
      pentacles: "留意衝動開銷或過度抓緊不該守的沉沒成本，重新檢視預算表。",
    },
  },
  {
    num: 5, roman: "V", zh: "五", en: "Five",
    upKwBySuit: {
      wands: ["良性競爭", "多方角力"],
      cups: ["聚焦失落", "轉身見機"],
      swords: ["防範慘勝", "口舌博弈"],
      pentacles: ["資源吃緊", "孤立考驗"],
    },
    revKwBySuit: {
      wands: ["雜音整合", "避免內耗"],
      cups: ["接納復原", "重燃希望"],
      swords: ["止血和解", "抽離戰場"],
      pentacles: ["困境回溫", "援助浮現"],
    },
    upCore: {
      wands: "進入多方角力與激烈競爭環境，把它當成磨練實戰肌肉的良性切磋，莫陷入意氣之爭。",
      cups: "過度聚焦在已經打翻的損失，忘了身後還有兩只完好資產！轉身看見仍握在手中的籌碼。",
      swords: "須防贏了嘴硬卻輸了關係與大局的「慘勝」，選擇值得打的仗、遠離無謂口水戰。",
      pentacles: "短期面臨資金緊縮或孤立無援感，別硬撐面子，身邊其實已有援助資源可主動求助。",
    },
    revCore: {
      wands: "競爭趨緩、內部雜音整合完畢，避免內耗專心對外。",
      cups: "開始接納遺憾並從低谷復原，重拾希望向前看。",
      swords: "願意放下勝負執念尋求和解，止血離開消耗你的戰場。",
      pentacles: "財務或資源困境出現轉機回溫，逐步重建安全現金墊。",
    },
  },
  {
    num: 6, roman: "VI", zh: "六", en: "Six",
    upKwBySuit: {
      wands: ["公開凱旋", "口碑榮耀"],
      cups: ["溫馨初心", "舊緣回流"],
      swords: ["平靜渡河", "告別風浪"],
      pentacles: ["資源互惠", "良性循環"],
    },
    revKwBySuit: {
      wands: ["掌聲延遲", "回歸實力"],
      cups: ["沉溺過去", "停滯不前"],
      swords: ["猶豫啟程", "拖離舊局"],
      pentacles: ["付出失衡", "防借貸坑"],
    },
    upCore: {
      wands: "眾望所歸的公開勝利與口碑榮耀！大膽接受讚美與上位資源，乘勝追擊。",
      cups: "溫馨懷舊、老友重逢或舊資源回流帶來溫暖助力，初心是此刻最強力量。",
      swords: "告別風浪水域、平靜過渡到更安穩的新環境，雖帶些微不捨但方向完全正確。",
      pentacles: "資源、金錢與人情的良性互惠流動，利融資、獎金、貴人資助與雙贏分潤。",
    },
    revCore: {
      wands: "短期名聲或成果低於預期，放下過度在意掌聲，回歸扎實交付。",
      cups: "別過度沉溺過去美好回憶而停滯不前，把重心放回當下與未來。",
      swords: "明知該離開舊問題卻猶豫不決，勇敢啟程才能擺脫風浪。",
      pentacles: "留意借貸、分潤或付出不對等風險，切忌盲目做爛好人。",
    },
  },
  {
    num: 7, roman: "VII", zh: "七", en: "Seven",
    upKwBySuit: {
      wands: ["高地堅守", "護城河戰"],
      cups: ["選項繁多", "去蕪存菁"],
      swords: ["奇謀策略", "保留底牌"],
      pentacles: ["中場覆盤", "靜待複利"],
    },
    revKwBySuit: {
      wands: ["防衛疲憊", "適度放手"],
      cups: ["看清務實", "聚焦單一"],
      swords: ["回歸透明", "忌走捷徑"],
      pentacles: ["檢討投報", "果斷修正"],
    },
    upCore: {
      wands: "你已站在高地優勢位置，面對後來者挑戰只要堅守核心壁壘與原則必能守成。",
      cups: "眼前充斥眾多誘人選項與幻想，務必去除濾鏡、聚焦唯一最能落地的現實目標。",
      swords: "需要聰明策略與保護核心底牌，切忌過早亮出全盤計畫，亦須防他人暗度陳倉。",
      pentacles: "長期耕耘已初具雛形，現在正值耐心覆盤與靜待複利開花的中場檢視期。",
    },
    revCore: {
      wands: "長期防衛感到疲憊，評估哪些戰場值得守、哪些該果斷放手。",
      cups: "迷霧散去不再眼花撩亂，終於看清唯一務實的優先選項。",
      swords: "與其走捷徑投機，不如回歸光明正大的正道與透明溝通。",
      pentacles: "投入產出比不如預期，果斷檢討方法別盲目空等。",
    },
  },
  {
    num: 8, roman: "VIII", zh: "八", en: "Eight",
    upKwBySuit: {
      wands: ["神速推進", "順風快訊"],
      cups: ["追尋高階", "果斷轉身"],
      swords: ["思維設限", "摘下眼罩"],
      pentacles: ["職人匠心", "專精變現"],
    },
    revKwBySuit: {
      wands: ["節奏撞期", "排序溝通"],
      cups: ["畏懼離開", "原地糾結"],
      swords: ["破除心牢", "重拾自由"],
      pentacles: ["瑣碎失焦", "放大格局"],
    },
    upCore: {
      wands: "訊息、機會與執行進度如箭飛馳，一切進入快車道，立刻抓住順風窗口高效推進。",
      cups: "雖然現有成果不差，內心卻渴望更高層次意義，果斷轉身踏上進階探索之路。",
      swords: "看似四面受困，實則大多是頭腦恐懼畫地自牢；摘下眼罩就能發現現成出路。",
      pentacles: "標準「職人匠心牌」！持續刻意練習、打磨產品細節，專業壁壘將轉化為穩定高收入。",
    },
    revCore: {
      wands: "溝通延誤或同時太多事撞期，先排優先序避免手忙腳亂。",
      cups: "明知不適合卻害怕改變而留在原地，給自己一個離開的時間表。",
      swords: "終於看穿自我設限的焦慮念頭，重拾行動自由與主動權。",
      pentacles: "防過度陷入枯燥瑣碎細節卻忽略大局商業價值。",
    },
  },
  {
    num: 9, roman: "IX", zh: "九", en: "Nine",
    upKwBySuit: {
      wands: ["最後一關", "堅毅防線"],
      cups: ["願望成真", "內心豐盈"],
      swords: ["夜間焦慮", "過度腦補"],
      pentacles: ["獨立豐收", "優雅自主"],
    },
    revKwBySuit: {
      wands: ["過度緊繃", "學會借力"],
      cups: ["表豐內空", "校準初心"],
      swords: ["走出焦慮", "務實止憂"],
      pentacles: ["防奢華耗", "兼顧生活"],
    },
    upCore: {
      wands: "歷經考驗仍屹立不倒，距離終點僅差最後一關！保持警覺與韌性撐過即勝。",
      cups: "標準「願望成真牌」！內心滿足、生活豐盈且階段目標順利實現，盡情享受當下。",
      swords: "夜間焦慮與過度擔憂放大了實際風險；把擔心的事寫在紙上逐條拆解，遠沒想的可怕。",
      pentacles: "憑自身硬實力實現財務獨立、品味優雅與高度自主，極佳的個人成果豐收牌。",
    },
    revCore: {
      wands: "過度防備消耗過甚，學會適度信任盟友分擔壓力。",
      cups: "外在看似豐足但內在略感空虛，找回真正有意義的長期目標。",
      swords: "走出失眠與過度焦慮，開始以務實行動取代空想恐懼。",
      pentacles: "防過度追求表面奢華開銷或過度工作忽略生活品質。",
    },
  },
  {
    num: 10, roman: "X", zh: "十", en: "Ten",
    upKwBySuit: {
      wands: ["重擔超載", "學會授權"],
      cups: ["情感圓滿", "歸屬幸福"],
      swords: ["觸底翻篇", "破曉重生"],
      pentacles: ["基業長青", "資產傳承"],
    },
    revKwBySuit: {
      wands: ["卸下包袱", "壓力釋放"],
      cups: ["修補期待", "坦誠對話"],
      swords: ["谷底復原", "化傷為甲"],
      pentacles: ["釐清股權", "防分配爭"],
    },
    upCore: {
      wands: "一人扛起所有重擔雖已近終點卻明顯超載，學會授權分工與砍掉不必要責任。",
      cups: "情感圓滿、團隊和諧與家庭幸福的極致吉牌，長期關係充滿深厚歸屬感。",
      swords: "最壞的情況已經觸底結束，黎明就在地平線升起——徹底翻篇、絕不再走回頭路。",
      pentacles: "家族底蘊、長期資產傳承與穩固財富基業成形，代表極高安全邊際的豐盛格局。",
    },
    revCore: {
      wands: "開始懂得放下不屬於自己的包袱，壓力大幅釋放。",
      cups: "留意家庭或團隊表面和諧底下的未說出口期待，坦誠修補即好。",
      swords: "走出谷底逐步復原重振，過往慘痛教訓已轉化為珍貴防身鎧甲。",
      pentacles: "防家族或長期合作資產分配爭議，財務與股權結構務必提早釐清。",
    },
  },
  {
    num: 11, roman: "P", zh: "侍者", en: "Page",
    upKwBySuit: {
      wands: ["新訊靈感", "好奇試水"],
      cups: ["溫柔好感", "創意萌芽"],
      swords: ["情報洞察", "犀利學習"],
      pentacles: ["踏實學藝", "打底起步"],
    },
    revKwBySuit: {
      wands: ["三分鐘熱", "缺耐力收"],
      cups: ["過度敏感", "情緒起伏"],
      swords: ["未查先言", "防失真訊"],
      pentacles: ["紙上談兵", "缺乏排程"],
    },
    upCore: {
      wands: "帶來令人興奮的新提案、跨界靈感或好消息，以年輕好奇心大膽試水溫。",
      cups: "溫柔真誠的訊息、創意靈感或新鮮好感萌芽，保持感性敏銳度。",
      swords: "思維機敏、熱愛研究情報與提出犀利觀察，極利學習新工具與市場調研。",
      pentacles: "踏實學習一項能長久變現的硬技能，為未來資產打下紮實地基。",
    },
    revCore: {
      wands: "想法跳躍但缺乏執行耐性，先把一個小目標做完再換下一個。",
      cups: "情緒過度敏感易受外界小波動影響，保持內在穩定。",
      swords: "防道聽塗說、未經查證就急著發言或過度挑剔。",
      pentacles: "計畫停留在紙上談兵，立刻排出具體每週執行清單。",
    },
  },
  {
    num: 12, roman: "Kn", zh: "騎士", en: "Knight",
    upKwBySuit: {
      wands: ["熱血先鋒", "搶佔先機"],
      cups: ["真誠邀約", "高情商推"],
      swords: ["雷厲風行", "果斷破局"],
      pentacles: ["穩健長跑", "紀律交付"],
    },
    revKwBySuit: {
      wands: ["衝動撞牆", "半途改道"],
      cups: ["過度濾鏡", "承諾反覆"],
      swords: ["語急傷盟", "盲目激進"],
      pentacles: ["頑固僵化", "缺新工具"],
    },
    upCore: {
      wands: "滿腔熱血、行動力爆棚的先鋒能量，敢衝敢闖搶佔先機，但記得順手顧好收尾。",
      cups: "浪漫真誠的主動邀約、優雅提案或藝術靈感推進，以高情商贏得人心。",
      swords: "果決犀利、雷厲風行解決棘手問題，效率極高但須防語氣過快傷及盟友。",
      pentacles: "最可靠的長跑實幹家！不追求一夜暴富，靠嚴格紀律與穩定交付贏得最終大獎。",
    },
    revCore: {
      wands: "衝動行事易撞牆或半途換方向，行動前先確認核心目標。",
      cups: "防過度理想化濾鏡或情緒反覆承諾不實。",
      swords: "防急躁爭辯與盲目激進，慢三秒再回訊息與下單。",
      pentacles: "陷入枯燥慣性或過於頑固不知變通，適度引入新工具提效。",
    },
  },
  {
    num: 13, roman: "Q", zh: "皇后", en: "Queen",
    upKwBySuit: {
      wands: ["耀眼自信", "魅力號召"],
      cups: ["深度共情", "溫柔療癒"],
      swords: ["清醒邊界", "直指本質"],
      pentacles: ["務實豐盛", "細緻打理"],
    },
    revKwBySuit: {
      wands: ["過度比較", "光芒收斂"],
      cups: ["吸收負能", "情緒過載"],
      swords: ["過冷過銳", "拉開距離"],
      pentacles: ["操心過勞", "忽略自己"],
    },
    upCore: {
      wands: "自信耀眼、極具商業感染力與號召力的領袖魅力，大膽做自己就能吸引龐大資源。",
      cups: "極高同理心、深層直覺與溫柔療癒力，善於讀懂人心並建立深厚信任。",
      swords: "頭腦冷靜清晰、一眼看穿本質與獨立設下清楚邊界，是極佳的策略把關者。",
      pentacles: "兼具溫暖與高度務實理財力，擅長把事業、家庭與資產同時打理得豐盛井然。",
    },
    revCore: {
      wands: "防過度好勝或因外界比較而暫時失去自信光采。",
      cups: "吸收了太多他人情緒垃圾，立刻為自己建立情緒防護罩。",
      swords: "語氣過冷過銳容易讓人卻步，理性之中留一份溫度。",
      pentacles: "防過度操心瑣事或過度工作忘了留時間照顧自己。",
    },
  },
  {
    num: 14, roman: "K", zh: "國王", en: "King",
    upKwBySuit: {
      wands: ["遠見統帥", "開創大局"],
      cups: ["情緒宗師", "外交穩舵"],
      swords: ["理性權威", "精準拍板"],
      pentacles: ["財富掌舵", "複利基業"],
    },
    revKwBySuit: {
      wands: ["強勢壓迫", "急於求成"],
      cups: ["情緒壓抑", "冷處理避"],
      swords: ["冷酷嚴苛", "打壓異見"],
      pentacles: ["過度守舊", "錯失升級"],
    },
    upCore: {
      wands: "具遠見與強大格局的企業家／開創領袖能量，善於激勵團隊並主導大型版圖。",
      cups: "情緒極度成熟穩重、深諳人性與高階外交手腕，能在風暴中安撫人心掌穩舵盤。",
      swords: "頂級邏輯分析、制度判斷與絕對客觀權威，極利高階談判、法律與戰略拍板。",
      pentacles: "財富與實業的終極穩健掌舵者！重視複利、信用與長期安全邊際，步步皆成基業。",
    },
    revCore: {
      wands: "防急於求成、過度強勢壓迫團隊而忽略基層真實反饋。",
      cups: "防壓抑真實情緒或以冷暴力迴避溝通問題。",
      swords: "防過於冷酷吹毛求疵或濫用邏輯打壓不同意見。",
      pentacles: "防過度頑固守財、只看眼前利益而錯失長期升級投資。",
    },
  },
];

const CHALLENGING_MINOR_IDS = new Set([
  "swords-3", "swords-5", "swords-8", "swords-9", "swords-10",
  "cups-5", "cups-7", "pentacles-5", "wands-10",
]);

export const MINOR_ARCANA: TarotCardDef[] = (
  ["wands", "cups", "swords", "pentacles"] as const
).flatMap((suit) => {
  const sm = SUIT_META[suit];
  return PIP_TEMPLATES.map((tpl) => {
    const cardId = `${suit}-${tpl.num}`;
    const upKw = tpl.upKwBySuit[suit];
    const revKw = tpl.revKwBySuit[suit];
    const isChallenging = CHALLENGING_MINOR_IDS.has(cardId);
    return {
      id: cardId,
      number: tpl.num,
      roman: tpl.roman,
      name: `${sm.label}${tpl.zh}`,
      nameEn: `${tpl.en} of ${suit[0].toUpperCase() + suit.slice(1)}`,
      suit,
      suitLabel: `${sm.label}組（${sm.element}）`,
      element: sm.element,
      astro: MINOR_ASTRO_MAP[suit][tpl.num] || sm.domain.split("、")[0],
      symbol: sm.symbol,
      uprightKeywords: [upKw[0], upKw[1], `${sm.label}・${sm.element}`],
      reversedKeywords: [revKw[0], revKw[1], isChallenging ? "解脫轉機" : `${sm.element}象待調`],
      uprightMeaning: tpl.upCore[suit],
      reversedMeaning: tpl.revCore[suit],
      loveAdvice: isChallenging
        ? `情感面遇到【${sm.label}${tpl.zh}（${upKw[0]}）】：切忌情緒硬扛或逃避問題，先設好界線並溫和說出真實感受，逆位則多屬走出低谷的療癒訊號。`
        : `情感面結合【${sm.label}・${sm.loveBias}】：把握「${upKw[0]}」的良性互動，逆位時先留意「${revKw[0]}」盲點並穩住節奏。`,
      careerWealthAdvice: isChallenging
        ? `事業財富提醒【${upKw[0]}】：現階段以「止損、拆解壓力源與保護現金流」為第一優先，避免在焦慮或超載狀態下倉促簽約下單。`
        : `事業財富聚焦【${sm.careerBias}】：善用「${upKw[0]}、${upKw[1]}」優勢推進，同時留意「${revKw[0]}」風險邊界。`,
    };
  });
});

export const TAROT_78_DECK: TarotCardDef[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];

/**
 * Maps every one of the 78 Tarot cards to its cohesive classical gold-foil artwork plate.
 */
export const TAROT_CARD_BACK_IMG = "/tarot/card-back.jpg";

export function getTarotArtworkPath(cardId: string): string {
  if (cardId.startsWith("wands-")) return "/tarot/suit-wands.jpg";
  if (cardId.startsWith("cups-")) return "/tarot/suit-cups.jpg";
  if (cardId.startsWith("swords-")) return "/tarot/suit-swords.jpg";
  if (cardId.startsWith("pentacles-")) return "/tarot/suit-pentacles.jpg";

  const num = Number(cardId.replace("major-", ""));
  // Exact 1-to-1 dedicated Major Arcana masterworks
  const exactMap: Record<number, string> = {
    4: "/tarot/major-4.jpg",   // IV 皇帝 (The Emperor)
    8: "/tarot/major-8.jpg",   // VIII 力量 (Strength)
    9: "/tarot/major-9.jpg",   // IX 隱者 (The Hermit)
    11: "/tarot/major-sovereign.jpg", // XI 正義 (Golden Scales & Jade Scepter)
    12: "/tarot/major-12.jpg", // XII 倒吊人 (The Hanged Man)
    19: "/tarot/major-19.jpg", // XIX 太陽 (The Sun)
  };
  if (exactMap[num]) return exactMap[num];

  // Thematic bespoke plates for remaining arcana until next quota wave
  if ([0, 1, 17, 21].includes(num)) return "/tarot/major-celestial.jpg";
  if ([2, 18].includes(num)) return "/tarot/major-lunar.jpg";
  if ([3, 5].includes(num)) return "/tarot/major-sovereign.jpg";
  return "/tarot/major-destiny.jpg";
}

export interface TarotEsotericMeta {
  kabbalahOrDecan: string;     // e.g. "希伯來字母 א Aleph · 王冠(Kether)→智慧(Chokmah)" or "火星落牡羊初旬（3/21–3/30）"
  goldenDawnTitle: string;     // e.g. "愚者・原初之靈" or "統治之主（Lord of Dominion）"
  reversalLens: "解脫翻轉" | "能量內化" | "時機延遲" | "過載失衡";
  reversalDecode: string;      // Specific psychological/hermetic reversal decoding (anti-fatalistic)
  remediationKey: string;      // Concrete way to integrate or turn the card upright
}

/**
 * 黃金黎明 22 大阿爾克那「卡巴拉生命之樹路徑」＋ 希伯來字母 ＋ 心理逆位四維解碼
 */
export const MAJOR_KABBALAH_DB: Record<number, TarotEsotericMeta> = {
  0: {
    kabbalahOrDecan: "希伯來字母 א (Aleph) · 路徑 11：王冠(Kether) → 智慧(Chokmah)",
    goldenDawnTitle: "以太原初之靈（Spirit of Æther）",
    reversalLens: "過載失衡",
    reversalDecode: "不是不能出發，而是少了最基本的安全繩索或過度猶豫不敢邁出第一步。",
    remediationKey: "設定可承受的最小試錯預算，先小步實測再全面投入。",
  },
  1: {
    kabbalahOrDecan: "希伯來字母 ב (Beth) · 路徑 12：王冠(Kether) → 理解(Binah)",
    goldenDawnTitle: "力量之魔術師（Magus of Power）",
    reversalLens: "能量內化",
    reversalDecode: "工具與天賦其實都在你手上，只是信心分散或尚未聚焦到單一目標。",
    remediationKey: "砍掉次要念頭，選出本週唯一優先專案並交付第一個原型。",
  },
  2: {
    kabbalahOrDecan: "希伯來字母 ג (Gimel) · 路徑 13：王冠(Kether) → 美(Tiphareth)",
    goldenDawnTitle: "銀星女祭司（Priestess of the Silver Star）",
    reversalLens: "能量內化",
    reversalDecode: "外在雜訊太吵讓你忽略了早已浮現的直覺訊號，或過度壓抑真實感受。",
    remediationKey: "遠離社群與他人意見 24 小時，把第一直覺的疑慮白紙黑字寫下來。",
  },
  3: {
    kabbalahOrDecan: "希伯來字母 ד (Daleth) · 路徑 14：智慧(Chokmah) → 理解(Binah)",
    goldenDawnTitle: "偉大者之女（Daughter of the Mighty Ones）",
    reversalLens: "能量內化",
    reversalDecode: "過度向外討愛或過度照顧他人，反而掏空了自身原創力與豐盛感。",
    remediationKey: "先把自己照顧好、補回睡眠與創作空間，豐盛磁場自然回流。",
  },
  4: {
    kabbalahOrDecan: "希伯來字母 ה (Heh) · 路徑 15：智慧(Chokmah) → 美(Tiphareth)",
    goldenDawnTitle: "晨曦之子（Son of the Morning）",
    reversalLens: "過載失衡",
    reversalDecode: "控制欲過強導致僵化，或反之主權界線模糊、過度迎合他人期待。",
    remediationKey: "用清晰規則取代情緒控管，明確說出你的底線與不可妥協條件。",
  },
  5: {
    kabbalahOrDecan: "希伯來字母 ו (Vav) · 路徑 16：智慧(Chokmah) → 慈悲(Chesed)",
    goldenDawnTitle: "永恆之術士（Magus of the Eternal）",
    reversalLens: "解脫翻轉",
    reversalDecode: "逆位常是覺醒解脫訊號！代表你不再盲從僵化體制或長輩劇本，開始走出獨立道路。",
    remediationKey: "保留真正有效的核心原則，勇敢汰換不合時宜的舊標準。",
  },
  6: {
    kabbalahOrDecan: "希伯來字母 ז (Zayin) · 路徑 17：理解(Binah) → 美(Tiphareth)",
    goldenDawnTitle: "神諭之子（Children of the Voice）",
    reversalLens: "時機延遲",
    reversalDecode: "關係或選項尚未達成價值觀對等，內心仍在兩邊拉扯尚未真正承諾。",
    remediationKey: "列出你最在乎的三條核心價值，只選能與之對齊的人或方案。",
  },
  7: {
    kabbalahOrDecan: "希伯來字母 ח (Cheth) · 路徑 18：理解(Binah) → 嚴厲(Geburah)",
    goldenDawnTitle: "水域力量之子（Child of the Powers of the Waters）",
    reversalLens: "過載失衡",
    reversalDecode: "衝得太快導致方向失準，或忘記當初踏上戰車真正想守護的初心。",
    remediationKey: "暫踩煞車重新校準北極星，把分散的馬力拉回同一條軌道。",
  },
  8: {
    kabbalahOrDecan: "希伯來字母 ט (Teth) · 路徑 19：慈悲(Chesed) → 嚴厲(Geburah)",
    goldenDawnTitle: "烈焰之劍之女（Daughter of the Flaming Sword）",
    reversalLens: "能量內化",
    reversalDecode: "短期疲憊引發自我懷疑，忘了自己其實擁有以柔克剛的強大定力。",
    remediationKey: "別用硬碰硬消耗自己，先恢復體力再以溫和堅定拿回主導權。",
  },
  9: {
    kabbalahOrDecan: "希伯來字母 י (Yod) · 路徑 20：慈悲(Chesed) → 美(Tiphareth)",
    goldenDawnTitle: "永恆先知（Prophet of the Eternal）",
    reversalLens: "解脫翻轉",
    reversalDecode: "閉關沉澱期即將結束，準備重返人群分享智慧；亦防過度孤立拒絕援助。",
    remediationKey: "主動與 1 位值得信賴的同行者交流，把獨處洞察轉化為行動。",
  },
  10: {
    kabbalahOrDecan: "希伯來字母 כ (Kaph) · 路徑 21：慈悲(Chesed) → 勝利(Netzach)",
    goldenDawnTitle: "生命之輪主宰（Lord of the Forces of Life）",
    reversalLens: "時機延遲",
    reversalDecode: "週期轉換遇到慣性阻力，或某個舊課題尚未收尾導致相似情境重演。",
    remediationKey: "找出反覆出現的舊習慣並改變其中一個反應動作，輪盤隨即重啟。",
  },
  11: {
    kabbalahOrDecan: "希伯來字母 ל (Lamed) · 路徑 22：嚴厲(Geburah) → 美(Tiphareth)",
    goldenDawnTitle: "真理之王之女（Daughter of the Lords of Truth）",
    reversalLens: "過載失衡",
    reversalDecode: "資訊不對稱或情緒偏頗影響了客觀判斷，合約與權責條款須重審。",
    remediationKey: "回到事實與白紙黑字數據，聽取反方視角後再拍板。",
  },
  12: {
    kabbalahOrDecan: "希伯來字母 מ (Mem) · 路徑 23：嚴厲(Geburah) → 榮耀(Hod)",
    goldenDawnTitle: "深水之靈（Spirit of the Mighty Waters）",
    reversalLens: "解脫翻轉",
    reversalDecode: "停滯觀望期結束！不再無謂自我犧牲或拖延，準備落地行動打破僵局。",
    remediationKey: "停止無止境觀望，為這件事訂出明確截止日與行動決斷。",
  },
  13: {
    kabbalahOrDecan: "希伯來字母 נ (Nun) · 路徑 24：美(Tiphareth) → 勝利(Netzach)",
    goldenDawnTitle: "偉大轉化之子（Child of the Great Transformers）",
    reversalLens: "時機延遲",
    reversalDecode: "明知該結束的舊階段卻因恐懼或沉沒成本緊抓不放，延緩了新生到來。",
    remediationKey: "主動斷捨離一項已耗盡價值的舊任務，為新局騰出空間。",
  },
  14: {
    kabbalahOrDecan: "希伯來字母 ס (Samekh) · 路徑 25：美(Tiphareth) → 基礎(Yesod)",
    goldenDawnTitle: "調和者之女（Daughter of the Reconcilers）",
    reversalLens: "過載失衡",
    reversalDecode: "急於求成或冷熱極端，破壞了原本最有利的長期複利節奏。",
    remediationKey: "放慢 20% 步調，重新調整作息、資金或團隊分工比例。",
  },
  15: {
    kabbalahOrDecan: "希伯來字母 ע (Ayin) · 路徑 26：美(Tiphareth) → 榮耀(Hod)",
    goldenDawnTitle: "物質之門主宰（Lord of the Gates of Matter）",
    reversalLens: "解脫翻轉",
    reversalDecode: "極佳的解脫吉訊！你正看清原本困住自己的執念、誘惑或不對等枷鎖並開始掙脫。",
    remediationKey: "趁清醒時刻立刻切斷不健康的消耗源或立下清晰紀律。",
  },
  16: {
    kabbalahOrDecan: "希伯來字母 פ (Peh) · 路徑 27：勝利(Netzach) → 榮耀(Hod)",
    goldenDawnTitle: "天軍之主（Lord of the Hosts of the Mighty）",
    reversalLens: "解脫翻轉",
    reversalDecode: "衝擊波最劇烈的階段已經熬過，或你正透過主動拆舊避開了被動崩塌。",
    remediationKey: "接受舊殼退場，立刻用更紮實的底層結構重建核心根基。",
  },
  17: {
    kabbalahOrDecan: "希伯來字母 צ (Tzaddi) · 路徑 28：勝利(Netzach) → 基礎(Yesod)",
    goldenDawnTitle: "蒼穹之女（Daughter of the Firmament）",
    reversalLens: "能量內化",
    reversalDecode: "短暫挫敗讓你看不見星光，但希望並未消失，只是需要重新拾起自我信任。",
    remediationKey: "回顧過去三次成功渡過低谷的經驗，重新鎖定一個長遠願景。",
  },
  18: {
    kabbalahOrDecan: "希伯來字母 ק (Qoph) · 路徑 29：勝利(Netzach) → 王國(Malkuth)",
    goldenDawnTitle: "潮汐統治者（Ruler of Flux and Reflux）",
    reversalLens: "解脫翻轉",
    reversalDecode: "正向轉折訊號！迷霧散去、焦慮降溫，隱藏的盲點與真相正逐漸變得清晰可控。",
    remediationKey: "把原本害怕的假設逐一查證，你會發現現實遠比想像更容易處理。",
  },
  19: {
    kabbalahOrDecan: "希伯來字母 ר (Resh) · 路徑 30：榮耀(Hod) → 基礎(Yesod)",
    goldenDawnTitle: "世界之火主宰（Lord of the Fire of the World）",
    reversalLens: "時機延遲",
    reversalDecode: "成果仍在路上但暫時被雲遮蔽，或過度追求完美掌聲而忘了享受過程。",
    remediationKey: "降低外界眼光干擾，專注把眼前關鍵交付做到位，陽光自然再現。",
  },
  20: {
    kabbalahOrDecan: "希伯來字母 ש (Shin) · 路徑 31：榮耀(Hod) → 王國(Malkuth)",
    goldenDawnTitle: "原初之火靈（Spirit of the Primal Fire）",
    reversalLens: "能量內化",
    reversalDecode: "內在召喚已經響起，但自我批判或逃避決定讓你停在十字路口前。",
    remediationKey: "停止反覆懊悔過去，寫下「我現在正式選擇的新方向」並開始執行。",
  },
  21: {
    kabbalahOrDecan: "希伯來字母 ת (Tav) · 路徑 32：基礎(Yesod) → 王國(Malkuth)",
    goldenDawnTitle: "時間之夜的偉大者（Great One of the Night of Time）",
    reversalLens: "時機延遲",
    reversalDecode: "距離圓滿只差最後一哩路或一塊關鍵拼圖，切忌在 90% 處提早放棄。",
    remediationKey: "盤點尚未收尾的最後細節，完整結案後再開啟下一段旅程。",
  },
};

/**
 * 黃金黎明 36 占星旬星（Decans，每組小牌 2–10 對應精準 10° 黃道區間與行星主宰）
 */
const DECAN_LOOKUP: Record<string, { decan: string; title: string }> = {
  // Wands (Fire: Aries / Leo / Sagittarius)
  "wands-2": { decan: "火星落牡羊初旬 (0°–10°)", title: "統治之主（Dominion）" },
  "wands-3": { decan: "太陽落牡羊中旬 (10°–20°)", title: "美德確立之主（Virtue）" },
  "wands-4": { decan: "金星落牡羊末旬 (20°–30°)", title: "圓滿完成之主（Completion）" },
  "wands-5": { decan: "土星落獅子初旬 (0°–10°)", title: "競爭搏鬥之主（Strife）" },
  "wands-6": { decan: "木星落獅子中旬 (10°–20°)", title: "凱旋勝利之主（Victory）" },
  "wands-7": { decan: "火星落獅子末旬 (20°–30°)", title: "勇氣堅守之主（Valour）" },
  "wands-8": { decan: "水星落射手初旬 (0°–10°)", title: "神速推進之主（Swiftness）" },
  "wands-9": { decan: "月亮落射手中旬 (10°–20°)", title: "堅韌力量之主（Great Strength）" },
  "wands-10": { decan: "土星落射手末旬 (20°–30°)", title: "重擔壓迫之主（Oppression）" },
  // Cups (Water: Cancer / Scorpio / Pisces)
  "cups-2": { decan: "金星落巨蟹初旬 (0°–10°)", title: "摯愛共鳴之主（Love）" },
  "cups-3": { decan: "水星落巨蟹中旬 (10°–20°)", title: "豐盛歡慶之主（Abundance）" },
  "cups-4": { decan: "月亮落巨蟹末旬 (20°–30°)", title: "奢逸倦怠之主（Blended Pleasure）" },
  "cups-5": { decan: "火星落天蠍初旬 (0°–10°)", title: "失落沉澱之主（Loss in Pleasure）" },
  "cups-6": { decan: "太陽落天蠍中旬 (10°–20°)", title: "純真喜悅之主（Pleasure）" },
  "cups-7": { decan: "金星落天蠍末旬 (20°–30°)", title: "幻象迷醉之主（Illusionary Success）" },
  "cups-8": { decan: "土星落雙魚初旬 (0°–10°)", title: "離棄追尋之主（Abandoned Success）" },
  "cups-9": { decan: "木星落雙魚中旬 (10°–20°)", title: "物質滿足之主（Material Happiness）" },
  "cups-10": { decan: "火星落雙魚末旬 (20°–30°)", title: "圓滿恆久之主（Perfected Success）" },
  // Swords (Air: Libra / Aquarius / Gemini)
  "swords-2": { decan: "月亮落天秤初旬 (0°–10°)", title: "休戰平靜之主（Peace Restored）" },
  "swords-3": { decan: "土星落天秤中旬 (10°–20°)", title: "清醒痛悟之主（Sorrow）" },
  "swords-4": { decan: "木星落天秤末旬 (20°–30°)", title: "戰後休養之主（Rest from Strife）" },
  "swords-5": { decan: "金星落水瓶初旬 (0°–10°)", title: "虛勝挫敗之主（Defeat）" },
  "swords-6": { decan: "水星落水瓶中旬 (10°–20°)", title: "理性渡越之主（Earned Success）" },
  "swords-7": { decan: "月亮落水瓶末旬 (20°–30°)", title: "奇謀策略之主（Unstable Effort）" },
  "swords-8": { decan: "木星落雙子初旬 (0°–10°)", title: "自我設限之主（Shortened Force）" },
  "swords-9": { decan: "火星落雙子中旬 (10°–20°)", title: "焦慮驚醒之主（Despair & Cruelty）" },
  "swords-10": { decan: "太陽落雙子末旬 (20°–30°)", title: "舊局終結之主（Ruin）" },
  // Pentacles (Earth: Capricorn / Taurus / Virgo)
  "pentacles-2": { decan: "木星落摩羯初旬 (0°–10°)", title: "動態平衡之主（Harmonious Change）" },
  "pentacles-3": { decan: "火星落摩羯中旬 (10°–20°)", title: "匠藝協作之主（Material Works）" },
  "pentacles-4": { decan: "太陽落摩羯末旬 (20°–30°)", title: "守成聚力之主（Earthly Power）" },
  "pentacles-5": { decan: "水星落金牛初旬 (0°–10°)", title: "匱乏考驗之主（Material Trouble）" },
  "pentacles-6": { decan: "月亮落金牛中旬 (10°–20°)", title: "資源互惠之主（Material Success）" },
  "pentacles-7": { decan: "土星落金牛末旬 (20°–30°)", title: "耐心評估之主（Success Unfulfilled）" },
  "pentacles-8": { decan: "太陽落處女初旬 (0°–10°)", title: "精益打磨之主（Prudence）" },
  "pentacles-9": { decan: "金星落處女中旬 (10°–20°)", title: "獨立豐收之主（Material Gain）" },
  "pentacles-10": { decan: "水星落處女末旬 (20°–30°)", title: "基業長青之主（Wealth）" },
};

const COURT_SUB_ELEMENT: Record<number, { sub: string; archetype: string }> = {
  11: { sub: "土象副能量（萌芽學徒）", archetype: "新鮮訊號、學習啟動與初探未知的好奇心（性別無關）" },
  12: { sub: "火象副能量（行動騎士）", archetype: "高速推進、任務衝刺與突破慣性的行動能量（性別無關）" },
  13: { sub: "水象副能量（內在掌控）", archetype: "成熟同理、由內而外的穩定滋養與品味魅力（性別無關）" },
  14: { sub: "風／火象副能量（外在統御）", archetype: "專業權威、全局決策與結構化落地的領導力（性別無關）" },
};

const POSITIVE_REVERSAL_MINOR_IDS = new Set([
  "swords-3",
  "swords-8",
  "swords-9",
  "swords-10",
  "wands-10",
  "pentacles-5",
  "cups-5",
]);

export function getTarotEsotericMeta(
  cardId: string,
  suit: "major" | "wands" | "cups" | "swords" | "pentacles",
  number: number,
  element: "火" | "水" | "風" | "土"
): TarotEsotericMeta {
  if (suit === "major" && MAJOR_KABBALAH_DB[number]) {
    return MAJOR_KABBALAH_DB[number];
  }

  if (number === 1) {
    return {
      kabbalahOrDecan: `生命之樹王冠(Kether) · 純粹${element}象原點`,
      goldenDawnTitle: `${element}元素根源（Root of the Powers）`,
      reversalLens: "時機延遲",
      reversalDecode: `這股純粹的${element}象新機遇已在蘊釀，只是臨門一腳條件尚未齊備或內在還在猶豫。`,
      remediationKey: "先清除眼前阻礙並做好準備，時機成熟立即搶佔先機。",
    };
  }

  if (number >= 11 && COURT_SUB_ELEMENT[number]) {
    const court = COURT_SUB_ELEMENT[number];
    return {
      kabbalahOrDecan: `${element}中之${court.sub}`,
      goldenDawnTitle: court.archetype,
      reversalLens: "能量內化",
      reversalDecode: "代表此角色特質目前過度內收或走向極端（可能指向你自己，也可能反映身邊關鍵人物）。",
      remediationKey: "刻意練習以成熟中庸的姿態與對方對話，不卑不亢即可破冰。",
    };
  }

  const dec = DECAN_LOOKUP[cardId];
  const isLiberation = POSITIVE_REVERSAL_MINOR_IDS.has(cardId);
  return {
    kabbalahOrDecan: dec ? `黃金黎明旬星：${dec.decan}` : `小阿爾克那 · ${element}元素第 ${number} 階`,
    goldenDawnTitle: dec ? dec.title : `${element}元素第 ${number} 階段能量`,
    reversalLens: isLiberation ? "解脫翻轉" : number % 2 === 0 ? "過載失衡" : "能量內化",
    reversalDecode: isLiberation
      ? "逆位反而是走出低谷與止痛解脫的正面訊號！壓力峰值已過，正逐步拿回清醒主導權。"
      : "代表此牌原本的日常能量出現延遲、內耗或過猶不及，提醒調整節奏即可回歸順流。",
    remediationKey: isLiberation
      ? "放下過去消耗，把注意力全面轉回眼前可掌控的新步驟。"
      : `針對【${element}象】面向做減法校正，拆成一個今日就能落實的小動作。`,
  };
}

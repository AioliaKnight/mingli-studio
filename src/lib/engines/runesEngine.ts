import type {
  BirthRuneProfile,
  DrawnRuneItem,
  ElementName,
  RuneAett,
  RuneChoiceComparison,
  RuneDefinition,
  RunePairSynergy,
  RuneSpreadId,
  RuneSpreadResult,
} from "../types";

/**
 * 北歐古弗薩克 24 盧恩符文神諭引擎 (Authentic 24 Elder Futhark Engine)
 * Synthesizes GitHub open-source standards:
 * - dajiaohuang/divination-skills (read-runes-elder-futhark: strictly 24 runes, no ahistorical blank rune, sharp geometry)
 * - sapuyou45-bit/oraclebone (CSPRNG seeded reproducible extraction)
 * - evoluteur/rune-reading (3 Aettir & multi-spread synthesis)
 * - stscoundrel/elder-futhark (authentic Old Norse names & solar half-month Birth Runes)
 */

export const ELDER_FUTHARK_24: RuneDefinition[] = [
  // ==================== 第一組：弗雷亞之組 (Freyja's Aett · 物質、財富、啟動與根基) ====================
  {
    index: 1,
    id: "fehu",
    glyph: "ᚠ",
    svgPaths: ["M22 14 L22 76", "M22 44 L44 20", "M22 28 L42 10"],
    nameEn: "Fehu",
    nameZh: "菲胡（財富之符）",
    oldNorseMeaning: "流動資產・牲畜・豐盛起點",
    aett: "弗雷亞之組",
    element: "火",
    reversible: true,
    solarRange: "06/29–07/13",
    startMD: [6, 29],
    runePoem: "財富是親族的慰藉，然人人皆當慷慨流通，方能在主神前得享榮光。",
    uprightKeywords: ["正財流動", "資源啟動", "商業變現", "豐盛顯化"],
    uprightPlain: "能量正處於最旺的「啟動與變現窗口」！努力已開始轉化為看得見的現金流、資源或實質紅利，越懂得流通分享、滾動複利越大。",
    merkstaveKeywords: ["資金卡關", "急功近利", "過度守財", "成本超支"],
    merkstavePlain: "逆位提醒留意現金流漏口、短視焦躁或付出與收成暫時錯位；先止住非必要消耗、重算投入產出比再加碼。",
    actionAdvice: "把最成熟的產品或技能立刻推向變現流程，並為收益設定清楚的再投資比例。",
  },
  {
    index: 2,
    id: "uruz",
    glyph: "ᚢ",
    svgPaths: ["M18 76 L18 16 L40 34 L44 76"],
    nameEn: "Uruz",
    nameZh: "烏魯茲（野牛之力）",
    oldNorseMeaning: "原始生命力・強健體魄・破局意志",
    aett: "弗雷亞之組",
    element: "土",
    reversible: true,
    solarRange: "07/14–07/28",
    startMD: [7, 14],
    runePoem: "原牛無畏且雙角雄健，踏遍荒原展現不可阻擋的原始力量。",
    uprightKeywords: ["突破瓶頸", "強大執行", "體能回升", "野性魄力"],
    uprightPlain: "你體內正湧現強勁的實戰衝勁與抗壓底氣！現在適合正面迎戰高難度挑戰、鍛造核心硬實力，別被溫室思維綁住。",
    merkstaveKeywords: ["精力透支", "蠻幹硬撞", "意志鬆懈", "錯失節拍"],
    merkstavePlain: "逆位顯示體力或專注力被分散，或陷入只靠蠻力卻不看方向的硬拼；先補足睡眠與基礎結構再推進。",
    actionAdvice: "鎖定一件最需要硬實力的關鍵任務，用連續 90 分鐘高專注衝刺一次攻克。",
  },
  {
    index: 3,
    id: "thurisaz",
    glyph: "ᚦ",
    svgPaths: ["M22 14 L22 76", "M22 30 L44 45 L22 60"],
    nameEn: "Thurisaz",
    nameZh: "蘇里薩茲（雷神之棘）",
    oldNorseMeaning: "荊棘防禦・索爾之錘・關鍵門檻",
    aett: "弗雷亞之組",
    element: "火",
    reversible: true,
    solarRange: "07/29–08/12",
    startMD: [7, 29],
    runePoem: "荊棘銳利無比，凡輕率伸手觸碰者必受其傷；唯審慎者能以之護城。",
    uprightKeywords: ["精準防禦", "門檻測試", "果斷清理", "靜觀破口"],
    uprightPlain: "眼前正站在一個「關鍵門檻」前——這不是盲衝的時刻，而是冷靜校驗條款、設立防禦邊界、以精準一擊清除障礙的時刻。",
    merkstaveKeywords: ["衝動決策", "誤判風險", "過度防衛", "舊傷反撲"],
    merkstavePlain: "逆位警告切忌意氣用事或忽略顯而易見的警訊；任何倉促簽約、情緒化反擊都可能讓小麻煩擴大。",
    actionAdvice: "做決定前強制冷靜 24 小時，把最壞情況的停損底線寫成白紙黑字。",
  },
  {
    index: 4,
    id: "ansuz",
    glyph: "ᚨ",
    svgPaths: ["M22 14 L22 76", "M22 18 L44 34", "M22 38 L44 54"],
    nameEn: "Ansuz",
    nameZh: "安蘇茲（奧丁神諭）",
    oldNorseMeaning: "智慧啟迪・語言溝通・關鍵訊息",
    aett: "弗雷亞之組",
    element: "風",
    reversible: true,
    solarRange: "08/13–08/28",
    startMD: [8, 13],
    runePoem: "言語乃一切智慧之源、歌者之支柱與旅人之明燈。",
    uprightKeywords: ["貴人指點", "談判順暢", "靈感湧現", "合約佳音"],
    uprightPlain: "極佳的溝通與智慧訊號！近期特別利於演講、寫作、提案、面試與請教高階導師，關鍵突破點藏在一場深度對話或重要通知裡。",
    merkstaveKeywords: ["資訊誤讀", "溝通失真", "話術陷阱", "忽略真言"],
    merkstavePlain: "逆位提醒防範口頭承諾落空、資訊不透明或誤會對方的真實意圖；重要事項一律留下書面紀錄並二次核實。",
    actionAdvice: "主動約談一位你信任的前輩或關鍵決策者，直接把核心假設攤開核對。",
  },
  {
    index: 5,
    id: "raidho",
    glyph: "ᚱ",
    svgPaths: ["M20 14 L20 76", "M20 16 L42 32 L20 48", "M26 44 L44 76"],
    nameEn: "Raidho",
    nameZh: "萊多（馭車之途）",
    oldNorseMeaning: "正軌前行・旅程節奏・秩序掌控",
    aett: "弗雷亞之組",
    element: "風",
    reversible: true,
    solarRange: "08/29–09/12",
    startMD: [8, 29],
    runePoem: "騎行於廳堂內看似輕鬆，然真正踏上長途大道者，方知馭馬之技的珍貴。",
    uprightKeywords: ["重回正軌", "跨區拓展", "節奏流暢", "策略推進"],
    uprightPlain: "齒輪已經咬合、道路正在展開！非常適合推進計畫、遠行、跨界合作或重整流程，只要握緊方向盤並按節拍前進，進展會比預期順暢。",
    merkstaveKeywords: ["行程延誤", "方向偏航", "強求提速", "節奏失序"],
    merkstavePlain: "逆位顯示目前路線出現卡點或計畫表過於理想化；切忌為了趕進度而走捷徑，先校準目標與里程碑再上路。",
    actionAdvice: "把當前目標拆成 3 個可量化的小里程碑，每週檢核一次是否偏離主線。",
  },
  {
    index: 6,
    id: "kenaz",
    glyph: "ᚲ",
    svgPaths: ["M42 20 L18 45 L42 70"],
    nameEn: "Kenaz",
    nameZh: "肯納茲（啟蒙火炬）",
    oldNorseMeaning: "洞察火光・工匠技藝・看清本質",
    aett: "弗雷亞之組",
    element: "火",
    reversible: true,
    solarRange: "09/13–09/27",
    startMD: [9, 13],
    runePoem: "火炬以明亮火焰聞名於世，常於貴族聚首之處照亮幽暗角落。",
    uprightKeywords: ["洞見真相", "專業精進", "創意點燃", "魅力升溫"],
    uprightPlain: "迷霧散去、火炬點亮！你將看清事情的底層邏輯或找到極具巧思的技術解法；這也是展現個人專長、品牌美學與熱情吸引力的旺期。",
    merkstaveKeywords: ["視野受阻", "靈感枯竭", "自我懷疑", "刻意迴避"],
    merkstavePlain: "逆位代表目前陷入資訊盲區或對舊方案產生執念；別閉門造車，先承認哪裡還沒看懂，重燃好奇心才能解套。",
    actionAdvice: "重新檢視最容易被忽略的細節數據，答案就藏在你尚未點亮的那一塊。",
  },
  {
    index: 7,
    id: "gebo",
    glyph: "ᚷ",
    svgPaths: ["M16 16 L44 74", "M44 16 L16 74"],
    nameEn: "Gebo",
    nameZh: "蓋博（對等贈禮）",
    oldNorseMeaning: "互惠聯盟・合作雙贏・價值交換",
    aett: "弗雷亞之組",
    element: "風",
    reversible: false,
    solarRange: "09/28–10/12",
    startMD: [9, 28],
    runePoem: "慷慨贈禮是尊者的榮耀與美德，亦是無助者得以自立的橋樑。",
    uprightKeywords: ["雙贏合夥", "資源互換", "關係對等", "貴人結盟"],
    uprightPlain: "對稱不可逆的「雙贏結盟之符」！核心密碼在於「對等交換」——只要雙方各取所需、權責透明，無論感情或商業合夥都能產生 1+1>2 的共振。",
    merkstaveKeywords: ["能量失衡", "單方付出", "條件模糊"],
    merkstavePlain: "本符為對稱不可逆符，無真正逆位；若感阻力，代表合作中出現「付出與回報不對等」，重新把利益分配談清楚即可恢復流暢。",
    actionAdvice: "檢視你最重要的合作或關係，確保雙方都清楚自己能給予與應得的價值。",
  },
  {
    index: 8,
    id: "wunjo",
    glyph: "ᚹ",
    svgPaths: ["M22 14 L22 76", "M22 16 L44 31 L22 46"],
    nameEn: "Wunjo",
    nameZh: "烏喬（圓滿喜悅）",
    oldNorseMeaning: "心願達成・團隊和諧・榮耀豐收",
    aett: "弗雷亞之組",
    element: "土",
    reversible: true,
    solarRange: "10/13–10/27",
    startMD: [10, 13],
    runePoem: "遠離憂患與匱乏、身享繁榮與和諧者，方能領略真正的喜悅。",
    uprightKeywords: ["順心如意", "共識達成", "成果慶祝", "好運加持"],
    uprightPlain: "第一組（弗雷亞之組）的圓滿高峰！代表你的努力與定位高度對頻，容易迎來令人欣慰的好消息、融洽合作與階段性豐收。",
    merkstaveKeywords: ["期待落差", "短暫失落", "表象和諧", "急於求成"],
    merkstavePlain: "逆位提醒別為了迎合他人而壓抑真實想法，也別因短期延遲而否定長期方向；把焦點拉回真正讓你發自內心認同的核心目標。",
    actionAdvice: "大方肯定已達成的階段成果，同時與核心夥伴對齊下一階段的共同願景。",
  },

  // ==================== 第二組：海姆達爾之組 (Heimdall's Aett · 考驗、節律與深層蛻變) ====================
  {
    index: 9,
    id: "hagalaz",
    glyph: "ᚺ",
    svgPaths: ["M18 14 L18 76", "M42 14 L42 76", "M18 32 L42 58"],
    nameEn: "Hagalaz",
    nameZh: "哈格拉茲（破局冰雹）",
    oldNorseMeaning: "突發洗牌・打破舊框・淨化重組",
    aett: "海姆達爾之組",
    element: "水",
    reversible: false,
    solarRange: "10/28–11/11",
    startMD: [10, 28],
    runePoem: "冰雹乃最潔白之粒，自天穹驟降、隨風翻湧，化雪後終成滋養大地的清水。",
    uprightKeywords: ["結構洗牌", "意外轉機", "清場重生", "順應變局"],
    uprightPlain: "對稱不可逆的「大自然洗牌符」！環境可能出現計畫外的變動或規則重寫；看似打亂原陣腳，實則是幫你清除早已老化的結構，化雪後反迎新生機。",
    merkstaveKeywords: ["抗拒改變", "硬扛風暴", "延遲止損"],
    merkstavePlain: "本符對稱不可逆；真正造成損失的不是變化本身，而是緊抓舊方案不放。快速適應新局勢、保留現金彈性即是上策。",
    actionAdvice: "立刻盤點哪個舊做法早已低效，主動順勢升級而非被動等待外力逼迫。",
  },
  {
    index: 10,
    id: "nauthiz",
    glyph: "ᚾ",
    svgPaths: ["M30 14 L30 76", "M16 32 L44 58"],
    nameEn: "Nauthiz",
    nameZh: "諾蒂茲（淬鍊之需）",
    oldNorseMeaning: "核心需求・壓力淬鍊・自律破困",
    aett: "海姆達爾之組",
    element: "火",
    reversible: false,
    solarRange: "11/12–11/26",
    startMD: [11, 12],
    runePoem: "困頓雖壓迫胸口，然對及時覺察並迎頭直面者，往往反成救贖契機。",
    uprightKeywords: ["聚焦剛需", "逆境鍛造", "精簡資源", "極致自律"],
    uprightPlain: "對稱不可逆的「剛需聚焦符」！資源或時間目前偏緊，但這正逼出你最精準的創造力——砍掉所有可有可無的雜念，把 100% 火力押在唯一最關鍵的解方上。",
    merkstaveKeywords: ["匱乏焦慮", "分散戰線", "逃避壓力"],
    merkstavePlain: "本符對稱不可逆；若感焦慮壓迫，代表你想同時滿足太多欲望。先解決最核心的一件事，壓力立刻減半。",
    actionAdvice: "今天直接從待辦清單刪掉 3 件不重要的事，專攻最痛也最有價值的瓶頸。",
  },
  {
    index: 11,
    id: "isa",
    glyph: "ᛁ",
    svgPaths: ["M30 14 L30 76"],
    nameEn: "Isa",
    nameZh: "伊薩（靜止之冰）",
    oldNorseMeaning: "暫停沉澱・冷靜保鮮・等待解凍",
    aett: "海姆達爾之組",
    element: "水",
    reversible: false,
    solarRange: "11/27–12/11",
    startMD: [11, 27],
    runePoem: "玄冰冷冽而極滑，澄澈如寶石般閃耀，凝結成橋亦暗藏險滑。",
    uprightKeywords: ["冷靜暫停", "按兵不動", "保存實力", "清澈聚焦"],
    uprightPlain: "對稱不可逆的「戰略凍結符」！現在不是硬催進度或強求表態的時機——局勢需要時間沉澱與顯影，保持冷靜觀察、守住核心籌碼，比急著出手勝率高得多。",
    merkstaveKeywords: ["情緒僵局", "進度停滯", "急躁破冰"],
    merkstavePlain: "本符對稱不可逆；越急著在冰面上猛踩油門越容易打滑。善用這段空窗期覆盤數據與打磨底層準備。",
    actionAdvice: "對不確定的決定先按下暫停鍵 3–7 天，等待關鍵新資訊浮現再動。",
  },
  {
    index: 12,
    id: "jera",
    glyph: "ᛃ",
    svgPaths: ["M28 16 L16 32 L28 48", "M32 42 L44 58 L32 74"],
    nameEn: "Jera",
    nameZh: "耶拉（豐年循環）",
    oldNorseMeaning: "四季收成・因果複利・順時而得",
    aett: "海姆達爾之組",
    element: "土",
    reversible: false,
    solarRange: "12/12–12/26",
    startMD: [12, 12],
    runePoem: "豐年乃眾人之盼，當神明使大地按時吐露潔淨與閃耀的果實。",
    uprightKeywords: ["瓜熟蒂落", "複利回報", "週期順轉", "長期收割"],
    uprightPlain: "對稱不可逆的「豐收週期符」！過去默默耕耘的種子正進入成熟收割期——一切講求自然節律與複利，不用拔苗助長，按部就班即能迎來紮實回報。",
    merkstaveKeywords: ["時機未滿", "急欲收割", "忽略週期"],
    merkstavePlain: "本符對稱不可逆；若尚未看到結果，只因「熟成時間還沒到」而非方向錯誤，持續維持穩定輸出即可。",
    actionAdvice: "盤點過去半年持續投入的項目，為即將成熟的成果設計好收割與放大流程。",
  },
  {
    index: 13,
    id: "eihwaz",
    glyph: "ᛇ",
    svgPaths: ["M30 18 L30 72", "M30 18 L44 30", "M30 72 L16 60"],
    nameEn: "Eihwaz",
    nameZh: "艾瓦茲（紫杉之軸）",
    oldNorseMeaning: "堅韌耐力・世界之樹・長線護盾",
    aett: "海姆達爾之組",
    element: "土",
    reversible: false,
    solarRange: "12/27–01/11",
    startMD: [12, 27],
    runePoem: "紫杉外皮粗獷而內質堅硬，深根穩立於大地，為弓矢與火爐之棟樑。",
    uprightKeywords: ["超強韌性", "長線佈局", "轉化阻力", "堅守初心"],
    uprightPlain: "對稱不可逆的「長青耐力符」！你正處於以耐力與格局取勝的階段——短期雜音動搖不了你的根基，堅持長期正確的戰略終會把對手熬出局。",
    merkstaveKeywords: ["心志動搖", "過度僵化", "害怕轉型"],
    merkstavePlain: "本符對稱不可逆；提醒像紫杉木一樣「堅韌而具彈性」，守住原則但別拒絕升級工具與方法。",
    actionAdvice: "拉長到 1–3 年視角重新評估眼前的困擾，你會瞬間看清該堅持什麼、該放掉什麼。",
  },
  {
    index: 14,
    id: "perthro",
    glyph: "ᛈ",
    svgPaths: ["M42 18 L20 18 L20 72 L42 72", "M42 18 L32 30", "M42 72 L32 60"],
    nameEn: "Perthro",
    nameZh: "佩索（命運骰盅）",
    oldNorseMeaning: "隱藏變數・意外驚喜・機率博弈",
    aett: "海姆達爾之組",
    element: "水",
    reversible: true,
    solarRange: "01/12–01/26",
    startMD: [1, 12],
    runePoem: "命運之盅常為宴席上勇士帶來驚奇與歡笑，無人能盡窺其中玄機。",
    uprightKeywords: ["隱藏利好", "意外契機", "資訊揭曉", "精算機率"],
    uprightPlain: "檯面下藏著關鍵變數與意外驚喜！近期很可能有原本沒算到的隱藏資源、內部訊息或黑馬機會浮出水面，保持開放與敏捷即可接住紅利。",
    merkstaveKeywords: ["資訊黑箱", "押注過重", "秘密曝光", "誤信運氣"],
    merkstavePlain: "逆位警告眼前仍有未公開的隱藏條款或盲區，切忌把命運交給純賭博；沒看清底牌前，倉位與承諾務必保守。",
    actionAdvice: "用「小額試錯、可控損失」的結構參與不確定機會，嚴禁孤注一擲。",
  },
  {
    index: 15,
    id: "algiz",
    glyph: "ᛉ",
    svgPaths: ["M30 14 L30 76", "M30 42 L14 20", "M30 42 L46 20"],
    nameEn: "Algiz",
    nameZh: "阿爾吉茲（麋鹿護盾）",
    oldNorseMeaning: "高階守護・敏銳直覺・風險預警",
    aett: "海姆達爾之組",
    element: "風",
    reversible: true,
    solarRange: "01/27–02/10",
    startMD: [1, 27],
    runePoem: "麋鹿蘆葦長於沼澤水畔，凡試圖徒手掠奪者皆為其鋒芒所阻。",
    uprightKeywords: ["強大庇護", "直覺精準", "避險成功", "安全邊界"],
    uprightPlain: "北歐最強守護之符！代表你正受到清晰的直覺雷達與外在防禦機制保護；只要信任內在的細微警覺並守住合規界線，就能化險為夷、穩中求勝。",
    merkstaveKeywords: ["防線鬆懈", "忽視警訊", "過度消耗", "誤信他人"],
    merkstavePlain: "逆位提醒你的防禦邊界目前過於敞開，容易承擔不該背的責任或輕信未經查證的承諾；立刻收回界線、優先保護自身核心利益。",
    actionAdvice: "相信你第一個覺得「哪裡怪怪的」直覺訊號，把風控檢查做足再放行。",
  },
  {
    index: 16,
    id: "sowilo",
    glyph: "ᛊ",
    svgPaths: ["M38 14 L20 44 L40 46 L22 76"],
    nameEn: "Sowilo",
    nameZh: "索維羅（勝利烈陽）",
    oldNorseMeaning: "陽光榮耀・清晰完勝・高頻顯化",
    aett: "海姆達爾之組",
    element: "火",
    reversible: false,
    solarRange: "02/11–02/25",
    startMD: [2, 11],
    runePoem: "太陽永為航海者的希望，引領眾人安渡魚群翻湧的汪洋。",
    uprightKeywords: ["大放異彩", "勝利在望", "真相大白", "活力充沛"],
    uprightPlain: "對稱不可逆的「太陽完勝之符」！全 24 符中能量最明朗向上的核心吉符之一——迷霧盡散、信心與曝光度全面拉滿，極利於上線發表、爭取主導權與收下關鍵勝利。",
    merkstaveKeywords: ["過度透支", "鋒芒太露", "忘記休息"],
    merkstavePlain: "本符對稱不可逆，永遠指向光明與突破；唯一須留意的是別因衝刺太猛而忘記補水休息，保持從容王者風範。",
    actionAdvice: "大方站上舞台展示你的核心成果與主張，此刻的氣場完全站在你這邊。",
  },

  // ==================== 第三組：提爾之組 (Tyr's Aett · 領袖、策略、連結與終局傳承) ====================
  {
    index: 17,
    id: "tiwaz",
    glyph: "ᛏ",
    svgPaths: ["M30 16 L30 76", "M16 32 L30 16 L44 32"],
    nameEn: "Tiwaz",
    nameZh: "提瓦茲（戰神之矛）",
    oldNorseMeaning: "正義決斷・目標鎖定・榮譽取勝",
    aett: "提爾之組",
    element: "風",
    reversible: true,
    solarRange: "02/26–03/12",
    startMD: [2, 26],
    runePoem: "提爾星辰始終高懸北天指引航向，即使漫漫長夜亦永不背信。",
    uprightKeywords: ["鎖定靶心", "果斷進攻", "公平取勝", "領袖擔當"],
    uprightPlain: "如戰神長矛直指目標！這代表「原則明確、策略俐落、以實力正面取勝」的高勝率格局；談判、競標、考試或重要決策皆宜拿出果決魄力。",
    merkstaveKeywords: ["猶豫不決", "戰略失焦", "過度犧牲", "意氣之爭"],
    merkstavePlain: "逆位顯示行動力被過度內耗或陷入不必要的面子之爭；重新確認哪個目標才值得你全力投入，果斷放棄無效戰場。",
    actionAdvice: "收斂所有次要分支，把本週資源像箭頭一樣單點突破在最關鍵的指標上。",
  },
  {
    index: 18,
    id: "berkano",
    glyph: "ᛒ",
    svgPaths: ["M20 14 L20 76", "M20 16 L40 31 L20 45 L42 60 L20 74"],
    nameEn: "Berkano",
    nameZh: "伯卡諾（白樺新生）",
    oldNorseMeaning: "孕育萌芽・溫柔滋養・長遠成長",
    aett: "提爾之組",
    element: "土",
    reversible: true,
    solarRange: "03/13–03/27",
    startMD: [3, 13],
    runePoem: "白樺無需結實卻枝繁葉茂，亭亭立於林間展現生生不息的新芽。",
    uprightKeywords: ["新局萌芽", "細心孵化", "療癒修復", "家庭和暖"],
    uprightPlain: "象徵新專案、新關係或新能力的健康萌芽！此刻不需要急著向外大肆張揚，而是像呵護新苗一樣穩定澆水、打磨品質，後續成長曲線極具潛力。",
    merkstaveKeywords: ["成長受阻", "操之過急", "內耗疲憊", "忽略根基"],
    merkstavePlain: "逆位顯示新想法尚未成熟就急著曝光，或自身身心能量尚未回血；先放慢節拍做好內部修補與基礎養分。",
    actionAdvice: "先用低調小範圍打磨出高滿意度的原型，再逐步擴大對外推廣。",
  },
  {
    index: 19,
    id: "ehwaz",
    glyph: "ᛖ",
    svgPaths: ["M16 76 L16 18 L30 34 L44 18 L44 76"],
    nameEn: "Ehwaz",
    nameZh: "艾瓦茲（雙駿同行）",
    oldNorseMeaning: "忠誠夥伴・協同加速・信任共進",
    aett: "提爾之組",
    element: "土",
    reversible: true,
    solarRange: "03/28–04/11",
    startMD: [3, 28],
    runePoem: "良駒乃勇士的驕傲，並肩奔馳讓漫長征途化為輕快前進。",
    uprightKeywords: ["高效協作", "默契搭檔", "順勢遷躍", "雙向信任"],
    uprightPlain: "「騎手與良駒合而為一」的絕佳協作符！單打獨鬥不如找對互補夥伴並肩推進；亦常代表工作跑道、居所或專案階段迎來順暢躍升。",
    merkstaveKeywords: ["步調不一", "信任裂痕", "躁動不安", "溝通斷檔"],
    merkstavePlain: "逆位顯示團隊或關係裡彼此節奏不同步、甚至各自盤算；切忌硬拉著走，先坐下來重新對齊共同目標與分工。",
    actionAdvice: "主動找最互補的核心夥伴做一次 15 分鐘同步，確認彼此節奏完全一致。",
  },
  {
    index: 20,
    id: "mannaz",
    glyph: "ᛗ",
    svgPaths: ["M16 76 L16 16 L44 46", "M44 76 L44 16 L16 46"],
    nameEn: "Mannaz",
    nameZh: "曼納茲（人本共識）",
    oldNorseMeaning: "自我覺察・社群人脈・集體智慧",
    aett: "提爾之組",
    element: "風",
    reversible: true,
    solarRange: "04/12–04/26",
    startMD: [4, 12],
    runePoem: "人與人彼此映照為樂，在互助與共識中成就非凡格局。",
    uprightKeywords: ["人脈紅利", "理性客觀", "團隊支撐", "自我升級"],
    uprightPlain: "破局關鍵在於「人」與「客觀視角」！多傾聽用戶、團隊與專業同儕的反饋，放下主觀執念，你將從社群與人脈網絡獲得出乎意料的助力。",
    merkstaveKeywords: ["孤立自困", "盲點偏見", "人際內耗", "過度在意評價"],
    merkstavePlain: "逆位提醒防範陷入自我設限的同溫層，或因過度在意他人眼光而猶豫；抽離情緒、用第三方顧問視角重新審視全局。",
    actionAdvice: "別一個人悶著頭想，向 2 位立場客觀的專業朋友徵詢真實反饋。",
  },
  {
    index: 21,
    id: "laguz",
    glyph: "ᛚ",
    svgPaths: ["M22 76 L22 14 L42 34"],
    nameEn: "Laguz",
    nameZh: "拉古茲（深水直覺）",
    oldNorseMeaning: "靈活順流・潛意識洞察・情感流動",
    aett: "提爾之組",
    element: "水",
    reversible: true,
    solarRange: "04/27–05/11",
    startMD: [4, 27],
    runePoem: "江海浩瀚看似無涯，然懂得順應潮汐與風向之舟，終能橫渡大洋。",
    uprightKeywords: ["順勢借流", "直覺靈光", "創意豐沛", "情緒療癒"],
    uprightPlain: "以柔克剛、順水推舟的最佳狀態！別用僵硬死板的方式硬卡，尊重你敏銳的直覺與市場真實水溫，靈活微調反而能走出一條最省力的藍海航道。",
    merkstaveKeywords: ["情緒迷霧", "逃避現實", "判斷失真", "隨波逐流"],
    merkstavePlain: "逆位警告容易被情緒、焦慮或他人雜音帶偏節奏；先停下來讓心緒沉澱，用客觀事實把想像與真相分開。",
    actionAdvice: "順應大趨勢做微調，但任何重大決定仍需搭配至少一項硬數據交叉驗證。",
  },
  {
    index: 22,
    id: "ingwaz",
    glyph: "ᛜ",
    svgPaths: ["M30 22 L46 45 L30 68 L14 45 Z"],
    nameEn: "Ingwaz",
    nameZh: "英格瓦茲（聚能種子）",
    oldNorseMeaning: "能量完熟・階段收官・蘊育大躍升",
    aett: "提爾之組",
    element: "土",
    reversible: false,
    solarRange: "05/12–05/26",
    startMD: [5, 12],
    runePoem: "豐饒之神英格曾行經東境，留下滿載生機的種子，靜待時機破土綻放。",
    uprightKeywords: ["圓滿收官", "蓄勢爆發", "安心落袋", "新章預備"],
    uprightPlain: "對稱不可逆的「完熟破繭符」！代表前一階段的累積已經內化成形，你可以安心把舊章節漂亮收尾，釋放出高度凝練的能量邁入下一個大層級。",
    merkstaveKeywords: ["能量積壓", "遲未收尾", "害怕跨步"],
    merkstavePlain: "本符對稱不可逆；若覺得能量卡在體內出不來，只需先把懸而未決的舊項目正式結案，新動能立刻暢通。",
    actionAdvice: "把手上最接近完工的那一件事徹底收尾交付，別讓 90% 的半成品消耗心神。",
  },
  {
    index: 23,
    id: "dagaz",
    glyph: "ᛞ",
    svgPaths: ["M16 18 L16 72 L44 18 L44 72 Z"],
    nameEn: "Dagaz",
    nameZh: "達格茲（破曉覺醒）",
    oldNorseMeaning: "黎明轉折・質變突破・雙面平衡",
    aett: "提爾之組",
    element: "火",
    reversible: false,
    solarRange: "05/27–06/13",
    startMD: [5, 27],
    runePoem: "白晝乃神明之光使，為貴賤眾生同樣帶來希望與豁然開朗的喜悅。",
    uprightKeywords: ["破曉轉折", "認知躍遷", "否極泰來", "大局翻新"],
    uprightPlain: "對稱不可逆的「黎明大轉折符」！黑夜與白晝交替的關鍵瞬間已經到來——過去困擾許久的難題將迎來豁然開朗的視角切換，適合果斷開啟人生或事業新篇。",
    merkstaveKeywords: ["黎明前猶豫", "畏懼跨越"],
    merkstavePlain: "本符對稱不可逆，永遠代表正向質變與突破；跨出舒適圈那一刻，新局視野即刻展開。",
    actionAdvice: "大膽採用全新視角重構方案，過去卡住的地方正是現在最容易突破的缺口。",
  },
  {
    index: 24,
    id: "othala",
    glyph: "ᛟ",
    svgPaths: ["M18 76 L44 38 L30 16 L16 38 L42 76"],
    nameEn: "Othala",
    nameZh: "奧斯拉（祖傳基業）",
    oldNorseMeaning: "長遠護城河・核心資產・傳承歸屬",
    aett: "提爾之組",
    element: "土",
    reversible: true,
    solarRange: "06/14–06/28",
    startMD: [6, 14],
    runePoem: "家園基業為人人所珍愛，唯有在安穩秩序之中，方能代代共享豐饒。",
    uprightKeywords: ["穩固資產", "長期護城河", "貴人傳承", "核心歸屬"],
    uprightPlain: "古弗薩克最終壓軸之符！象徵「可累積、可傳承的長期資產與核心護城河」——非常利於不動產、品牌資產、家族根基、核心圈層與長期價值複利。",
    merkstaveKeywords: ["陳規束縛", "過度戀舊", "家務牽絆", "護城河老化"],
    merkstavePlain: "逆位提醒檢視是否被過時的舊習慣、面子包袱或家族／組織陳規綁住；保留真正有價值的底蘊，果斷淘汰不再適用的包袱。",
    actionAdvice: "優先投資在能隨時間增值的長期資產（核心技能、信用口碑、實體或數位護城河）。",
  },
];

// Deterministic xmur3 + mulberry32 CSPRNG (auditable & reproducible like oraclebone)
function xmur3(str: string) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateEntropySeed(): string {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    const arr = new Uint32Array(2);
    globalThis.crypto.getRandomValues(arr);
    return `rune-${arr[0].toString(36)}${arr[1].toString(36)}`;
  }
  return `rune-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e8).toString(36)}`;
}

// =============================================================================
// 1. Personal Half-Month Solar Birth Rune (本命盧恩符文)
// =============================================================================
export function calculateBirthRune(birthDate: string): BirthRuneProfile {
  const parts = birthDate.split("-").map(Number);
  const m = parts[1] || 1;
  const d = parts[2] || 1;
  const md = m * 100 + d;

  // Ordered around the solar year starting June 29 (629)
  const ordered = ELDER_FUTHARK_24.map((r) => ({
    rune: r,
    key: r.startMD[0] * 100 + r.startMD[1],
  }));

  // Find last rune whose startMD <= md (with wraparound across Dec 31 -> Jan 1)
  let matched = ELDER_FUTHARK_24[12]; // fallback Eihwaz (Dec 27 - Jan 11)
  if (md >= 629) {
    const afterJun = ordered.filter((x) => x.key >= 629 && x.key <= md);
    if (afterJun.length > 0) matched = afterJun[afterJun.length - 1].rune;
  } else {
    const beforeJun = ordered.filter((x) => x.key < 629 && x.key <= md);
    if (beforeJun.length > 0) matched = beforeJun[beforeJun.length - 1].rune;
    else matched = ELDER_FUTHARK_24[12]; // Jan 1 - Jan 11 -> Eihwaz
  }

  return {
    rune: matched,
    solarWindow: matched.solarRange,
    lifeTheme: `${matched.aett} · ${matched.oldNorseMeaning}`,
    plainSummary: `你出生於北歐古弗薩克【${matched.nameZh}（${matched.nameEn} ${matched.glyph}）】當令半月（${matched.solarRange}），天生帶著【${matched.element}象】的「${matched.uprightKeywords.slice(0, 2).join("、")}」底色。${matched.uprightPlain}`,
  };
}

// =============================================================================
// 2. Elder Futhark 24 Spreads Casting Engine
// =============================================================================
export const RUNE_SPREAD_META: Record<
  RuneSpreadId,
  { name: string; count: number; subtitle: string; slots: { label: string; desc: string }[] }
> = {
  single: {
    name: "奧丁單符神諭（1 符）",
    count: 1,
    subtitle: "聚焦當下核心破局關鍵字，最快獲得北歐神諭提點",
    slots: [{ label: "核心神諭", desc: "此刻最需要看清的本質與行動關鍵" }],
  },
  norns: {
    name: "諾恩三女神陣（3 符）",
    count: 3,
    subtitle: "北歐最經典時間軸陣：烏爾德（過去）→ 薇兒丹蒂（現在）→ 詩蔻蒂（未來）",
    slots: [
      { label: "烏爾德 · 過去因由", desc: "造成現狀的根源與已累積籌碼" },
      { label: "薇兒丹蒂 · 當下核心", desc: "此刻正在運作的主能量與課題" },
      { label: "詩蔻蒂 · 未來顯化", desc: "照目前軌跡推進的最可能結果" },
    ],
  },
  cross: {
    name: "盧恩五符十字陣（5 符）",
    count: 5,
    subtitle: "全面掃描事件現狀、阻力、助力、底層因果與最終落點",
    slots: [
      { label: "① 現狀核心", desc: "目前局勢的真實樣貌" },
      { label: "② 外在阻力", desc: "眼前最大瓶頸或須防盲點" },
      { label: "③ 內在助力", desc: "你手上最強的底牌與支援" },
      { label: "④ 底層因果", desc: "尚未完全顯露的根基因素" },
      { label: "⑤ 最終走向", desc: "綜合演變後的最終結果" },
    ],
  },
  choice_two: {
    name: "二選一岔路陣（5 符）",
    count: 5,
    subtitle: "專屬 A / B 兩難決策對照，自動精算兩條路線勝率與能量傾向",
    slots: [
      { label: "① 決策核心現狀", desc: "你此刻做決定的底層狀態" },
      { label: "② 選項 A · 過程狀態", desc: "選擇 A 後將面對的實戰過程" },
      { label: "③ 選項 A · 最終走向", desc: "選擇 A 的中長期結果" },
      { label: "④ 選項 B · 過程狀態", desc: "選擇 B 後將面對的實戰過程" },
      { label: "⑤ 選項 B · 最終走向", desc: "選擇 B 的中長期結果" },
    ],
  },
};

function scoreRune(item: DrawnRuneItem): number {
  const highPos = ["fehu", "wunjo", "sowilo", "jera", "gebo", "ansuz", "dagaz", "tiwaz", "othala", "algiz"];
  const tense = ["hagalaz", "nauthiz", "isa", "thurisaz"];
  let s = 68;
  if (highPos.includes(item.rune.id)) s += 16;
  else if (tense.includes(item.rune.id)) s -= 10;
  if (item.orientation === "逆位") s -= 24;
  return Math.max(25, Math.min(96, s));
}

function evaluateRuneChoice(drawn: DrawnRuneItem[]): RuneChoiceComparison | undefined {
  if (drawn.length < 5) return undefined;
  const aState = drawn[1];
  const aEnd = drawn[2];
  const bState = drawn[3];
  const bEnd = drawn[4];

  const aScore = Math.round(scoreRune(aState) * 0.4 + scoreRune(aEnd) * 0.6);
  const bScore = Math.round(scoreRune(bState) * 0.4 + scoreRune(bEnd) * 0.6);
  const margin = Math.abs(aScore - bScore);

  const verdict: RuneChoiceComparison["verdict"] =
    margin < 6
      ? "勢均力敵・依內在價值定奪"
      : aScore > bScore
      ? "能量偏向選項 A"
      : "能量偏向選項 B";

  return {
    optionAScore: aScore,
    optionBScore: bScore,
    margin,
    verdict,
    optionASummary: `過程【${aState.rune.glyph} ${aState.rune.nameZh}·${aState.orientation}】→ 終局【${aEnd.rune.glyph} ${aEnd.rune.nameZh}·${aEnd.orientation}】：${aEnd.activePlain}`,
    optionBSummary: `過程【${bState.rune.glyph} ${bState.rune.nameZh}·${bState.orientation}】→ 終局【${bEnd.rune.glyph} ${bEnd.rune.nameZh}·${bEnd.orientation}】：${bEnd.activePlain}`,
    tieBreakAdvice:
      verdict === "勢均力敵・依內在價值定奪"
        ? "A、B 兩路盧恩能量分差小於 6 分，代表兩者皆有可為；優先選擇更貼近你「底層核心現狀符」且成本更可控的一方。"
        : verdict === "能量偏向選項 A"
        ? `選項 A 領先 ${margin} 分，終局符能量更順勢顯化；若採行 A，仍請留意過程符提示的細節控管。`
        : `選項 B 領先 ${margin} 分，終局符能量更穩健有利；推進 B 時順著其元素特質佈局最省力。`,
  };
}

const CLASSIC_RUNE_PAIRS: {
  ids: [string, string];
  title: string;
  insight: string;
}[] = [
  { ids: ["fehu", "jera"], title: "財富豐年雙倍複利", insight: "現金流啟動（菲胡）遇上週期收割（耶拉），代表長期耕耘正進入紮實變現期。" },
  { ids: ["fehu", "othala"], title: "流財入庫築護城河", insight: "短期財富（菲胡）正轉化為長期不動產或品牌資產（奧斯拉），宜將盈餘沉澱為核心基業。" },
  { ids: ["ansuz", "kenaz"], title: "神諭火炬洞見破局", insight: "關鍵對話與資訊（安蘇茲）點燃專業洞察（肯納茲），一場高質討論將直接解開核心難題。" },
  { ids: ["tiwaz", "sowilo"], title: "戰神烈陽必勝格局", insight: "鎖定目標的行動力（提瓦茲）加上烈陽榮耀（索維羅），屬北歐極強正面破局與完勝組合。" },
  { ids: ["algiz", "eihwaz"], title: "雙重長線防禦護盾", insight: "直覺避險（阿爾吉茲）與紫杉長青韌性（艾瓦茲）同場，守住風控底線即立於不敗之地。" },
  { ids: ["hagalaz", "dagaz"], title: "破局冰雹後迎黎明", insight: "舊結構洗牌（哈格拉茲）緊接破曉覺醒（達格茲），短暫震盪正是翻開全新高階篇章的門票。" },
  { ids: ["gebo", "wunjo"], title: "雙贏結盟圓滿共識", insight: "對等交換（蓋博）帶來高度和諧成果（烏喬），極利合夥簽約、跨界聯名與情感升溫。" },
  { ids: ["raidho", "ehwaz"], title: "雙駿合軌高速推進", insight: "正軌方向（萊多）搭配默契夥伴（艾瓦茲），團隊協作速度與跨區拓展效率將顯著倍增。" },
  { ids: ["isa", "nauthiz"], title: "靜極生智聚焦剛需", insight: "戰略暫停（伊薩）結合聚焦核心（諾蒂茲），先砍掉雜訊、按兵不動反而能省下最大試錯成本。" },
  { ids: ["berkano", "ingwaz"], title: "新芽孵化完熟破繭", insight: "溫柔孕育（伯卡諾）遇上聚能收官（英格瓦茲），手上的新專案已具破土爆發的成熟條件。" },
];

const RUNE_TO_BAZI_EL: Record<"火" | "水" | "風" | "土", ElementName[]> = {
  火: ["火"],
  水: ["水"],
  風: ["木", "金"],
  土: ["土"],
};

function detectRuneSynergies(drawn: DrawnRuneItem[]): RunePairSynergy[] {
  const out: RunePairSynergy[] = [];
  const idSet = new Set(drawn.map((d) => d.rune.id));
  for (const combo of CLASSIC_RUNE_PAIRS) {
    if (idSet.has(combo.ids[0]) && idSet.has(combo.ids[1])) {
      const a = drawn.find((d) => d.rune.id === combo.ids[0])!;
      const b = drawn.find((d) => d.rune.id === combo.ids[1])!;
      out.push({
        pairLabel: `${a.rune.glyph} ${a.rune.nameEn} × ${b.rune.glyph} ${b.rune.nameEn}`,
        title: combo.title,
        insight: combo.insight,
      });
    }
  }
  // If no named classical pair matched and >=2 runes drawn, synthesize adjacent elemental transition
  if (out.length === 0 && drawn.length >= 2) {
    const first = drawn[0];
    const last = drawn[drawn.length - 1];
    const sameEl = first.rune.element === last.rune.element;
    out.push({
      pairLabel: `${first.rune.glyph} ${first.rune.nameEn} → ${last.rune.glyph} ${last.rune.nameEn}`,
      title: sameEl
        ? `雙【${first.rune.element}】同頻強化鏈`
        : `【${first.rune.element}】轉【${last.rune.element}】能量演進`,
      insight: sameEl
        ? `起手符與終局符同屬【${first.rune.element}象】，主題貫徹到底、能量聚焦度高。`
        : `局勢從起手【${first.rune.element}象（${first.rune.uprightKeywords[0]}）】平滑轉進至終局【${last.rune.element}象（${last.rune.uprightKeywords[0]}）】，順著此轉折調整策略最省力。`,
    });
  }
  return out.slice(0, 3);
}

export function castRunes(input: {
  spreadId: RuneSpreadId;
  question: string;
  seed?: string;
  allowMerkstave?: boolean;
  baziXiYong?: ElementName[];
  birthRuneId?: string;
}): RuneSpreadResult {
  const spread = RUNE_SPREAD_META[input.spreadId] || RUNE_SPREAD_META.norns;
  const cleanQ = input.question.trim() || "此刻最需要洞察的局勢走向與行動策略？";
  const allowMerkstave = input.allowMerkstave !== false;
  const seed = input.seed?.trim() || generateEntropySeed();
  const rng = mulberry32(xmur3(`${seed}|${input.spreadId}|${cleanQ}`)());

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const castTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  // Fisher-Yates shuffle on authentic 24 Elder Futhark pool
  const pool = [...ELDER_FUTHARK_24];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const drawn: DrawnRuneItem[] = spread.slots.map((slot, idx) => {
    const rune = pool[idx];
    let orientation: DrawnRuneItem["orientation"] = "正位";
    if (!rune.reversible) {
      orientation = "對稱不可逆";
    } else if (allowMerkstave && rng() < 0.32) {
      orientation = "逆位";
    }

    const isRev = orientation === "逆位";
    return {
      positionIndex: idx + 1,
      positionLabel: slot.label,
      positionDesc: slot.desc,
      rune,
      orientation,
      activeKeywords: isRev ? rune.merkstaveKeywords : rune.uprightKeywords,
      activePlain: isRev ? rune.merkstavePlain : rune.uprightPlain,
    };
  });

  // Aettir & Element counts
  const aettCounts: Record<RuneAett, number> = {
    弗雷亞之組: 0,
    海姆達爾之組: 0,
    提爾之組: 0,
  };
  const elementCounts: Record<"火" | "水" | "風" | "土", number> = {
    火: 0,
    水: 0,
    風: 0,
    土: 0,
  };
  let merkstaveCount = 0;
  let avgScore = 0;

  for (const item of drawn) {
    aettCounts[item.rune.aett] += 1;
    elementCounts[item.rune.element] += 1;
    if (item.orientation === "逆位") merkstaveCount += 1;
    avgScore += scoreRune(item);
  }
  avgScore = Math.round(avgScore / drawn.length);

  const dominantAett = (Object.entries(aettCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    "弗雷亞之組") as RuneAett;
  const dominantEl = (Object.entries(elementCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    "火") as "火" | "水" | "風" | "土";

  const aettThemeMap: Record<RuneAett, string> = {
    弗雷亞之組: "【弗雷亞之組】主導——焦點在現實資源、財富變現、行動啟動與價值交換。",
    海姆達爾之組: "【海姆達爾之組】主導——焦點在外部變局洗牌、耐力淬鍊、防禦保護與深層轉化。",
    提爾之組: "【提爾之組】主導——焦點在策略決斷、夥伴協作、人脈共識與長期資產佈局。",
  };

  const tendency: RuneSpreadResult["tendency"] =
    avgScore >= 76
      ? "順風顯化"
      : avgScore >= 62
      ? "主動破局"
      : avgScore >= 50
      ? "沉澱轉化"
      : "謹慎防禦";

  const choiceComparison =
    input.spreadId === "choice_two" ? evaluateRuneChoice(drawn) : undefined;
  const pairSynergies = detectRuneSynergies(drawn);

  // East-West Cross-Link with BaZi XiYongShen & Personal Birth Rune
  const linkParts: string[] = [];
  if (input.birthRuneId && drawn.some((d) => d.rune.id === input.birthRuneId)) {
    const hit = drawn.find((d) => d.rune.id === input.birthRuneId)!;
    linkParts.push(`✦ 高度呼應！你的個人本命盧恩【${hit.rune.glyph} ${hit.rune.nameZh}】親自現身於「${hit.positionLabel}」，代表此事與你的核心天賦高度相關，請相信自身直覺主導權。`);
  }
  if (input.baziXiYong && input.baziXiYong.length > 0) {
    const mapped = RUNE_TO_BAZI_EL[dominantEl];
    const xiMatch = mapped.some((el) => input.baziXiYong!.includes(el));
    linkParts.push(
      xiMatch
        ? `東西五行共振：本陣主導元素【${dominantEl}象】與你的八字喜用神（${input.baziXiYong.join("、")}）同頻相助，順勢執行勝率加乘！`
        : `東西平衡提醒：本陣偏重【${dominantEl}象】，可搭配補益你八字喜用神（${input.baziXiYong.join("、")}）的節奏與環境來平衡落地。`
    );
  }

  const lead = drawn[0];
  const finalRune = drawn[drawn.length - 1];
  const synthesisVerdict =
    input.spreadId === "single"
      ? `單符抽得【${lead.rune.glyph} ${lead.rune.nameZh}（${lead.orientation}）】。${aettThemeMap[dominantAett]} ${lead.activePlain}`
      : `本陣由${aettThemeMap[dominantAett]} 起手為【${lead.rune.glyph} ${lead.rune.nameZh}（${lead.orientation}）】，終局收束於【${finalRune.rune.glyph} ${finalRune.rune.nameZh}（${finalRune.orientation}）】${merkstaveCount > 0 ? `（含 ${merkstaveCount} 枚 Merkstave 逆位提醒先補齊細節風控）` : "（全陣無逆位阻滯，氣流清澈順暢）"}。`;

  const actionChecklist = Array.from(
    new Set(drawn.map((d) => `${d.rune.glyph} ${d.rune.nameEn}：${d.rune.actionAdvice}`))
  ).slice(0, 3);

  return {
    spreadId: input.spreadId,
    spreadName: spread.name,
    question: cleanQ,
    seed,
    castTime,
    allowMerkstave,
    drawn,
    aettCounts,
    dominantAett,
    elementCounts,
    merkstaveCount,
    overallScore: avgScore,
    tendency,
    choiceComparison,
    pairSynergies,
    eastWestLinkNote: linkParts.join(" "),
    synthesisVerdict,
    actionChecklist,
  };
}

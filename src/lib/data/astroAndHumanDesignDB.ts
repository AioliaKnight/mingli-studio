export interface AstroHouseClassic {
  house: number;
  name: string;
  axis: string;
  domain: string;
  practicalNote: string;
}

export interface HDGateClassic {
  gate: number;
  center: "head" | "ajna" | "throat" | "g" | "heart" | "spleen" | "solarPlexus" | "sacral" | "root";
  iching: string;
  theme: string;
  gift: string;
  shadow: string;
}

/**
 * 西洋占星十二宮位完整實戰資料庫（古典整宮制 Whole Sign Houses）
 */
export const ASTRO_HOUSES_DB: Record<number, AstroHouseClassic> = {
  1: { house: 1, name: "第一宮（命宮 / 上升）", axis: "自我—關係軸", domain: "外在氣場、第一印象、人生啟動方式與體質活力", practicalNote: "行星落一宮代表該能量會直接顯化在你的個人品牌與行動風格上。" },
  2: { house: 2, name: "第二宮（財帛宮）", axis: "個人資源—共享資源軸", domain: "正財收入、自我價值定價、資產累積與安全感", practicalNote: "決定你靠什麼核心技能定價變現，以及對金錢與物質的防守態度。" },
  3: { house: 3, name: "第三宮（兄弟溝通宮）", axis: "資訊—遠見軸", domain: "思維邏輯、學習寫作、短途移動、社群表達與平輩交流", practicalNote: "內容創作者、研究分析與高頻溝通能力的重要指標宮位。" },
  4: { house: 4, name: "第四宮（田宅家庭宮 / 天底）", axis: "根基—事業軸", domain: "原生家庭、內在安全感底盤、房產與私領域根基", practicalNote: "地基越穩、外在事業（十宮天頂）才飛得越高。" },
  5: { house: 5, name: "第五宮（子女創意宮）", axis: "個人創造—群體願景軸", domain: "創意才華、個人作品、戀愛熱情、風險投資與舞台魅力", practicalNote: "展現原創風格、吸引粉絲與享受創造樂趣的核心能量場。" },
  6: { house: 6, name: "第六宮（奴僕健康宮）", axis: "日常秩序—心靈沉澱軸", domain: "日常紀律、工作流程SOP、專業打磨、身體作息與團隊協作", practicalNote: "把靈感變成可重複執行的日常系統，成敗藏在細節與健康習慣中。" },
  7: { house: 7, name: "第七宮（夫妻合夥宮 / 下降）", axis: "自我—關係軸", domain: "親密伴侶、一對一商業合夥、核心客戶與公開對手", practicalNote: "透過重要他人映照自我，適合尋找互補型夥伴放大事業版圖。" },
  8: { house: 8, name: "第八宮（疾厄偏財宮）", axis: "個人資源—共享資源軸", domain: "共同資源、資本槓桿、投資分潤、心理深度與危機轉化", practicalNote: "管理他人資金、深度合作分潤與逆勢浴火重生的關鍵宮位。" },
  9: { house: 9, name: "第九宮（遷移哲學宮）", axis: "資訊—遠見軸", domain: "宏觀視野、跨境海外發展、高等教育、出版傳播與信念體系", practicalNote: "適合放眼國際市場、建立系統化方法論與高維度價值觀輸出。" },
  10: { house: 10, name: "第十宮（官祿事業宮 / 天頂）", axis: "根基—事業軸", domain: "社會地位、職涯最高成就、公眾名聲與人生志業定位", practicalNote: "你最容易被世界看見並獲得長期社會權威的核心主戰場。" },
  11: { house: 11, name: "第十一宮（福德社群宮）", axis: "個人創造—群體願景軸", domain: "社群網路、同頻圈層、長期願景、流量變現與貴人盟友", practicalNote: "代表規模化影響力與「眾人拾柴火焰高」的網絡效應紅利。" },
  12: { house: 12, name: "第十二宮（玄秘潛意識宮）", axis: "日常秩序—心靈沉澱軸", domain: "潛意識直覺、幕後運籌、獨處充電、玄學洞察與隱性盲點", practicalNote: "適合幕後策略、深度研究與定期獨處靜心，切忌忽視隱性疲勞。" },
};

/**
 * 人類圖 64 閘門完整資料庫（1–64 號，對應易經 64 卦、所屬能量中心與高頻／低頻表現）
 */
export const HD_GATES_DB: Record<number, HDGateClassic> = {
  1: { gate: 1, center: "g", iching: "乾為天", theme: "自我表達與原創創意", gift: "獨一無二的個人風格與原創美感", shadow: "過度在意他人掌聲而迷失創意初衷" },
  2: { gate: 2, center: "g", iching: "坤為地", theme: "更高方向與資源導航", gift: "天生知道資源與人生該往哪走", shadow: "迷失方向感或強行控制未來路徑" },
  3: { gate: 3, center: "sacral", iching: "水雷屯", theme: "創新秩序與開端突破", gift: "在混亂中建立新秩序與突變創新", shadow: "對初期混亂過度焦慮而半途而廢" },
  4: { gate: 4, center: "ajna", iching: "山水蒙", theme: "邏輯公式與問題解答", gift: "快速提出清晰假設與系統化解答", shadow: "過度用頭腦替無法控制的未來焦慮" },
  5: { gate: 5, center: "sacral", iching: "水天需", theme: "固定韻律與自然節奏", gift: "穩定日常節奏帶來強大磁場與順流", shadow: "節奏被打亂時產生極度不安與僵化" },
  6: { gate: 6, center: "solarPlexus", iching: "天水訟", theme: "親密摩擦與情緒邊界", gift: "精準拿捏合作與親密關係的界線", shadow: "因害怕衝突而壓抑或突然情緒爆發" },
  7: { gate: 7, center: "g", iching: "地水師", theme: "民主領袖與未來方向", gift: "靠公信力與前瞻眼光自然被推舉領導", shadow: "硬搶控制權反而失去團隊信任" },
  8: { gate: 8, center: "throat", iching: "水地比", theme: "獨特貢獻與風格引領", gift: "發掘並推廣真正有價值的創意與人才", shadow: "為了合群而壓抑自己的獨特品味" },
  9: { gate: 9, center: "sacral", iching: "風天小畜", theme: "細節專注與聚焦執行", gift: "鎖定關鍵細節持續打磨出驚人成果", shadow: "陷入瑣碎細節卻忘了真正重要的主線" },
  10: { gate: 10, center: "g", iching: "天澤履", theme: "自我行為與真實活出", gift: "高度自愛且活出表裡如一的典範", shadow: "討好外界標準而委屈真實自我" },
  11: { gate: 11, center: "ajna", iching: "地天泰", theme: "豐沛點子與視覺敘事", gift: "源源不絕的靈感與啟發人心的故事力", shadow: "強迫每個點子都要立刻落地而內耗" },
  12: { gate: 12, center: "throat", iching: "天地否", theme: "謹慎表達與情緒詩意", gift: "在對的時機說出打動人心的金句", shadow: "情緒未到位卻強行社交而顯得疏離" },
  13: { gate: 13, center: "g", iching: "天火同人", theme: "深度傾聽與歷史洞察", gift: "讓人卸下心防、從過往經驗提煉智慧", shadow: "吸收過多他人秘密而背負無謂情緒" },
  14: { gate: 14, center: "sacral", iching: "火天大有", theme: "豐盛資源與財富燃料", gift: "投入熱愛之事時自然撬動龐大資源", shadow: "為錢做討厭的事而迅速枯竭能量" },
  15: { gate: 15, center: "g", iching: "地山謙", theme: "極端節奏與包容磁場", gift: "包容多元人性、自帶強大群體吸引力", shadow: "強迫自己過刻板生活或強求他人配合" },
  16: { gate: 16, center: "throat", iching: "雷地豫", theme: "技能熱忱與精進才華", gift: "透過反覆精練把熱愛磨成頂尖專業", shadow: "缺乏實戰累積卻急著炫耀半桶水" },
  17: { gate: 17, center: "ajna", iching: "澤雷隨", theme: "系統觀點與架構意見", gift: "一眼看穿未來架構與邏輯演變", shadow: "未受邀請就強行推銷意見惹來反彈" },
  18: { gate: 18, center: "spleen", iching: "山風蠱", theme: "精準除錯與系統修正", gift: "一眼揪出流程漏洞並升級到極致", shadow: "過度批判挑剔自己與身邊親近的人" },
  19: { gate: 19, center: "root", iching: "地澤臨", theme: "敏銳需求與群體感知", gift: "洞悉市場與團隊尚未說出口的真實需求", shadow: "過度敏感而把他人情緒全攬在身上" },
  20: { gate: 20, center: "throat", iching: "風地觀", theme: "當下覺察與即時表達", gift: "活在當下、精準說出此刻最關鍵真相", shadow: "未經思考衝動發言造成誤解" },
  21: { gate: 21, center: "heart", iching: "火雷噬嗑", theme: "資源掌控與商業主權", gift: "掌控預算、環境與專案主導權極具魄力", shadow: "試圖微觀控制無法掌控的人事而焦躁" },
  22: { gate: 22, center: "solarPlexus", iching: "山火賁", theme: "優雅魅力與情緒感染", gift: "在情緒清明時展現迷人的公眾魅力", shadow: "情緒低潮時強撐社交導致突發翻臉" },
  23: { gate: 23, center: "throat", iching: "山地剝", theme: "化繁為簡與天才洞見", gift: "用極精煉語言講透別人想不到的真相", shadow: "時機未對就急著講出前衛觀點遭誤解" },
  24: { gate: 24, center: "ajna", iching: "地雷復", theme: "反覆沉思與邏輯回歸", gift: "在安靜反芻中頓悟底層規律", shadow: "陷入無休止的焦慮反芻與自我懷疑" },
  25: { gate: 25, center: "g", iching: "天雷無妄", theme: "赤子本心與無條件之愛", gift: "純粹真誠、面對逆境仍保有清澈格局", shadow: "因受傷而變得冷漠防衛或過度天真" },
  26: { gate: 26, center: "heart", iching: "山天大畜", theme: "商業說服與高槓桿傳遞", gift: "用最少力氣說服關鍵人物、頂級行銷力", shadow: "為了贏得交易而誇大承諾損及信譽" },
  27: { gate: 27, center: "sacral", iching: "山雷頤", theme: "滋養照顧與價值守護", gift: "細心照顧團隊與客戶建立極高忠誠度", shadow: "過度付出照顧別人卻透支自己" },
  28: { gate: 28, center: "spleen", iching: "澤風大過", theme: "生命玩家與迎難而上", gift: "敢為真正有意義的目標承擔風險破局", shadow: "為了證明自己而陷入無意義的硬拼" },
  29: { gate: 29, center: "sacral", iching: "坎為水", theme: "全心承諾與堅持到底", gift: "答應真正對的事就能發揮驚人續航力", shadow: "過度輕易說好導致被爛專案綁死" },
  30: { gate: 30, center: "solarPlexus", iching: "離為火", theme: "渴望體驗與情緒烈火", gift: "對生命充滿熱情與強烈故事感染力", shadow: "過度執著特定結果而對落差感到焦灼" },
  31: { gate: 31, center: "throat", iching: "澤山咸", theme: "趨勢發聲與影響力引領", gift: "精準道出群體心聲並引導未來方向", shadow: "未獲授權就發號施令引起反感" },
  32: { gate: 32, center: "spleen", iching: "雷風恆", theme: "商業嗅覺與延續評估", gift: "直覺判斷哪些人才與專案能長久成功", shadow: "因害怕失敗而過度保守錯失良機" },
  33: { gate: 33, center: "throat", iching: "天山遁", theme: "沉澱覆盤與智慧傳承", gift: "透過獨處回顧將經歷化為珍貴方法論", shadow: "執著過去遺憾或尚未整理好就急著分享" },
  34: { gate: 34, center: "sacral", iching: "雷天大壯", theme: "純粹力量與高速推進", gift: "專注自己熱愛目標時爆發力無人能擋", shadow: "盲目亂衝耗力在無關緊要的雜務上" },
  35: { gate: 35, center: "throat", iching: "火地晉", theme: "多元體驗與快速進展", gift: "熱愛嘗試新事物、跨領域適應力極強", shadow: "因無聊而頻繁跳槽無法累積複利" },
  36: { gate: 36, center: "solarPlexus", iching: "地火明夷", theme: "危機淬鍊與情緒轉化", gift: "在風暴與危機中快速成長並展現同理心", shadow: "在情緒衝動下主動製造混亂與危機" },
  37: { gate: 37, center: "solarPlexus", iching: "風火家人", theme: "社群契約與忠誠歸屬", gift: "建立互信互惠的長期核心圈與團隊文化", shadow: "期待未說出口卻暗中怨懟對方違約" },
  38: { gate: 38, center: "root", iching: "火澤睽", theme: "戰士精神與獨立抗壓", gift: "在質疑聲中依然堅守值得奮戰的使命", shadow: "為反對而反對、陷入無謂對抗內耗" },
  39: { gate: 39, center: "root", iching: "水山蹇", theme: "破冰挑釁與激發靈感", gift: "用反共識提問戳破僵局、喚醒他人熱情", shadow: "無意識刺痛他人引發不必要衝突" },
  40: { gate: 40, center: "heart", iching: "雷水解", theme: "獨處修復與實質交付", gift: "高效工作同時懂得以獨處恢復意志力", shadow: "過度燃燒自己換取認同而疲憊不堪" },
  41: { gate: 41, center: "root", iching: "山澤損", theme: "願景收縮與想像開端", gift: "在萬千幻想中收斂出最具潛力的起點", shadow: "同時追逐太多夢想導致一事無成" },
  42: { gate: 42, center: "sacral", iching: "風雷益", theme: "週期收尾與成長複利", gift: "把對的專案完整走完收割最大成長紅利", shadow: "明知該結束的錯誤關係或專案卻死撐" },
  43: { gate: 43, center: "ajna", iching: "澤天夬", theme: "反共識洞見與突破思維", gift: "獨具慧眼看穿市場盲區提出驚艷解法", shadow: "因擔心不被理解而懷疑自己的獨到判斷" },
  44: { gate: 44, center: "spleen", iching: "天風姤", theme: "模式辨識與識人警覺", gift: "一眼識別歷史規律與高潛力合作人才", shadow: "被過去創傷陰影嚇退而錯失新盟友" },
  45: { gate: 45, center: "throat", iching: "澤地萃", theme: "資源聚合與商業統籌", gift: "天然具備聚集資本、人才與市場的話語權", shadow: "掌控慾過強或不願與團隊共享紅利" },
  46: { gate: 46, center: "g", iching: "地風升", theme: "身心投入與幸運同步", gift: "全心活在當下、常在對的時間遇見好運", shadow: "忽略身體警訊或因挫敗否定自己" },
  47: { gate: 47, center: "ajna", iching: "澤水困", theme: "抽象領悟與化混亂為明", gift: "等待靈感自動拼圖完成後的深度洞見", shadow: "強逼大腦立刻給答案而陷入精神內耗" },
  48: { gate: 48, center: "spleen", iching: "水風井", theme: "專業深度與解決底氣", gift: "持續深挖核心技能成為不可替代的專家", shadow: "永遠覺得自己準備不夠而不敢出手" },
  49: { gate: 49, center: "solarPlexus", iching: "澤火革", theme: "原則底線與價值革新", gift: "堅守核心原則、果斷淘汰不公與低效結構", shadow: "情緒化一刀切或過度苛責身邊的人" },
  50: { gate: 50, center: "spleen", iching: "火風鼎", theme: "價值守護與責任倫理", gift: "建立穩固制度與照顧群體的長期公信力", shadow: "扛起不屬於自己的責任而感到委屈沉重" },
  51: { gate: 51, center: "heart", iching: "震為雷", theme: "震盪破局與競爭膽識", gift: "敢做第一個吃螃蟹的人、激發他人覺醒", shadow: "盲目比較輸贏而做出過激決定" },
  52: { gate: 52, center: "root", iching: "艮為山", theme: "靜定蓄力與深度專注", gift: "在浮躁環境中穩如泰山、積蓄深厚定力", shadow: "陷入拖延停滯卻焦慮自己動不起來" },
  53: { gate: 53, center: "root", iching: "風山漸", theme: "啟動新局與點火推力", gift: "擅長開啟新專案與推動團隊跨出第一步", shadow: "不斷開新坑卻沒有收尾機制" },
  54: { gate: 54, center: "root", iching: "雷澤歸妹", theme: "攀升野心與轉化動能", gift: "強烈向上企圖心並懂得對接高階貴人", shadow: "過度追逐名利地位而忽略生活與品格" },
  55: { gate: 55, center: "solarPlexus", iching: "雷火豐", theme: "情緒豐盛與靈感高峰", gift: "在情緒起伏中轉化出極具感染力的作品", shadow: "情緒低谷時陷入無來由的匱乏與悲觀" },
  56: { gate: 56, center: "throat", iching: "火山旅", theme: "故事傳播與體驗啟發", gift: "將親身歷練轉化為引人入勝的內容影響力", shadow: "為了吸引目光而誇張故事失真" },
  57: { gate: 57, center: "spleen", iching: "巽為風", theme: "當下直覺與風險雷達", gift: "對危險與機會的瞬間直覺準確得驚人", shadow: "過度恐懼未來而蓋過當下清澈的直覺" },
  58: { gate: 58, center: "root", iching: "兌為澤", theme: "熱忱活力與持續優化", gift: "滿滿正能量推動產品與生活越改越好", shadow: "對不完美過度焦躁而失去享受當下" },
  59: { gate: 59, center: "sacral", iching: "風水渙", theme: "破冰親密與深度共創", gift: "迅速拉近距離、催生高價值合作與產出", shadow: "缺乏合適邊界導致人際關係過度糾纏" },
  60: { gate: 60, center: "root", iching: "水澤節", theme: "接受限制與醞釀突變", gift: "在既有規則限制中耐心孕育顛覆式創新", shadow: "在靜默醞釀期陷入極度鬱悶與急躁" },
  61: { gate: 61, center: "head", iching: "風澤中孚", theme: "內在真理與神秘探索", gift: "對宇宙規律與本質真相有極強啟發力", shadow: "強行解開無解謎題導致思緒過度緊繃" },
  62: { gate: 62, center: "throat", iching: "雷山小過", theme: "精準細節與邏輯命名", gift: "把抽象構想整理成條理分明的實操文件", shadow: "過度拘泥細節文字而失去全局彈性" },
  63: { gate: 63, center: "head", iching: "水火既濟", theme: "科學懷疑與邏輯驗證", gift: "透過嚴謹提問揪出假象、提升系統勝率", shadow: "把懷疑轉向自我否定而裹足不前" },
  64: { gate: 64, center: "head", iching: "火水未濟", theme: "抽象靈感與歷史拼圖", gift: "擅長從海量記憶與畫面中提煉創意故事", shadow: "在思緒混亂未沉澱前就焦慮逼自己結論" },
};

export interface AstroSignClassic {
  sign: string;
  symbol: string;
  element: "火" | "土" | "風" | "水";
  modality: "開創" | "固定" | "變動";
  ruler: string;
  strength: string;
  blindSpot: string;
}

/**
 * 西洋占星十二星座古典守護星、元素、模式與優盲點完整資料庫
 */
export const ASTRO_SIGNS_DB: Record<string, AstroSignClassic> = {
  牡羊座: { sign: "牡羊座", symbol: "♈︎", element: "火", modality: "開創", ruler: "火星", strength: "果敢啟動、直率開荒與無畏破局力", blindSpot: "三分鐘熱度與情緒衝動欠缺收尾" },
  金牛座: { sign: "金牛座", symbol: "♉︎", element: "土", modality: "固定", ruler: "金星", strength: "穩健累積、極致感官品味與長期財富耐力", blindSpot: "過度固守舒適圈導致錯失變革浪潮" },
  雙子座: { sign: "雙子座", symbol: "♊︎", element: "風", modality: "變動", ruler: "水星", strength: "資訊整合、敏捷溝通與跨界學習天賦", blindSpot: "注意力過度分散而難以深度沉澱" },
  巨蟹座: { sign: "巨蟹座", symbol: "♋︎", element: "水", modality: "開創", ruler: "月亮", strength: "深層共情、保護圈層與建構安全根基力", blindSpot: "防禦心過重與情緒化記憶反芻" },
  獅子座: { sign: "獅子座", symbol: "♌︎", element: "火", modality: "固定", ruler: "太陽", strength: "舞台魅力、慷慨領導與強大個人品牌氣場", blindSpot: "過度在意面子掌聲而抗拒逆耳忠言" },
  處女座: { sign: "處女座", symbol: "♍︎", element: "土", modality: "變動", ruler: "水星", strength: "精密優化、系統分析與追求極致交付品質", blindSpot: "完美主義焦慮與過度苛責細節" },
  天秤座: { sign: "天秤座", symbol: "♎︎", element: "風", modality: "開創", ruler: "金星", strength: "美學品味、高階協調與雙贏合夥談判力", blindSpot: "過度顧慮他人感受導致決策猶豫不決" },
  天蠍座: { sign: "天蠍座", symbol: "♏︎", element: "水", modality: "固定", ruler: "冥王星／火星", strength: "直指本質的洞察、危機轉化與深度資源掌控", blindSpot: "猜忌控制欲過強或暗自緊抓舊怨" },
  射手座: { sign: "射手座", symbol: "♐︎", element: "火", modality: "變動", ruler: "木星", strength: "宏觀視野、樂觀遠行與跨文化傳播格局", blindSpot: "承諾過大卻忽略落地執行的繁瑣細節" },
  摩羯座: { sign: "摩羯座", symbol: "♑︎", element: "土", modality: "開創", ruler: "土星", strength: "長線戰略、結構紀律與登頂社會成就的韌性", blindSpot: "工作過度緊繃、壓抑情感與忘記享受成果" },
  水瓶座: { sign: "水瓶座", symbol: "♒︎", element: "風", modality: "固定", ruler: "天王星／土星", strength: "前衛革新、反共識洞察與社群系統思維", blindSpot: "過度理性抽離而顯得疏離叛逆" },
  雙魚座: { sign: "雙魚座", symbol: "♓︎", element: "水", modality: "變動", ruler: "海王星／木星", strength: "藝術靈性、無界同理與直覺顯化感染力", blindSpot: "人際邊界模糊與逃避現實繁務" },
};

export interface HDChannelClassic {
  id: string;
  name: string;
  circuit: "個體迴路" | "社會邏輯" | "社會抽象" | "家族部落" | "整合通道";
  centers: string;
  theme: string;
}

/**
 * 人類圖 36 條完整通道速查資料庫
 */
export const HD_CHANNELS_DB: HDChannelClassic[] = [
  { id: "1-8", name: "靈感通道", circuit: "個體迴路", centers: "G 中心 ↔ 喉嚨", theme: "以獨一無二的創意風格成為人群典範。" },
  { id: "2-14", name: "脈動通道", circuit: "個體迴路", centers: "G 中心 ↔ 薦骨", theme: "擁有充沛財富燃料與天生資源導航力。" },
  { id: "3-60", name: "突變通道", circuit: "個體迴路", centers: "薦骨 ↔ 根部", theme: "在限制中醞釀出顛覆規則的突破創新。" },
  { id: "4-63", name: "邏輯通道", circuit: "社會邏輯", centers: "頭腦 ↔ 邏輯", theme: "透過科學懷疑與邏輯模型驗證未來趨勢。" },
  { id: "5-15", name: "韻律通道", circuit: "社會邏輯", centers: "薦骨 ↔ G 中心", theme: "與自然流動同頻，穩定節奏能帶動群體氣場。" },
  { id: "6-59", name: "親密通道", circuit: "家族部落", centers: "情緒 ↔ 薦骨", theme: "天然破冰磁場，催生深度關係與共創產出。" },
  { id: "7-31", name: "領袖通道", circuit: "社會邏輯", centers: "G 中心 ↔ 喉嚨", theme: "憑前瞻願景與公信力獲推舉的民主領袖。" },
  { id: "9-52", name: "專注通道", circuit: "社會邏輯", centers: "薦骨 ↔ 根部", theme: "高度定力與細節深耕，能把單點磨到極致。" },
  { id: "10-20", name: "覺醒通道", circuit: "整合通道", centers: "G 中心 ↔ 喉嚨", theme: "活在當下、真實活出自我的強大感染力。" },
  { id: "10-34", name: "探索通道", circuit: "整合通道", centers: "G 中心 ↔ 薦骨", theme: "全心投入熱愛之事便自帶無敵生命動能。" },
  { id: "10-57", name: "完美形式通道", circuit: "整合通道", centers: "G 中心 ↔ 直覺", theme: "憑當下生存美學直覺走出安全又優雅的路。" },
  { id: "11-56", name: "好奇通道", circuit: "社會抽象", centers: "邏輯 ↔ 喉嚨", theme: "頂級說書人與視覺敘事者，擅長啟發大眾。" },
  { id: "12-22", name: "開放通道", circuit: "個體迴路", centers: "喉嚨 ↔ 情緒", theme: "情緒清明時散發無人可擋的優雅公眾魅力。" },
  { id: "13-33", name: "浪子通道", circuit: "社會抽象", centers: "G 中心 ↔ 喉嚨", theme: "傾聽歷史經驗、覆盤沉澱出珍貴人生智慧。" },
  { id: "16-48", name: "才華通道", circuit: "社會邏輯", centers: "喉嚨 ↔ 直覺", theme: "透過反覆精練把天賦打磨成頂尖專家實力。" },
  { id: "17-62", name: "組織通道", circuit: "社會邏輯", centers: "邏輯 ↔ 喉嚨", theme: "把抽象藍圖落實為嚴密細節與 SOP 文件。" },
  { id: "18-58", name: "批判優化通道", circuit: "社會邏輯", centers: "直覺 ↔ 根部", theme: "天生產品與制度除錯師，推動系統越改越好。" },
  { id: "19-49", name: "整合敏感通道", circuit: "家族部落", centers: "根部 ↔ 情緒", theme: "敏銳察覺群體需求並守護公平合作原則。" },
  { id: "20-34", name: "魅力忙碌通道", circuit: "整合通道", centers: "喉嚨 ↔ 薦骨", theme: "最純粹的顯示生產者引擎，說幹就幹高速顯化。" },
  { id: "20-57", name: "腦波直覺通道", circuit: "整合通道", centers: "喉嚨 ↔ 直覺", theme: "瞬間直覺直通口語，一眼道破當下關鍵真相。" },
  { id: "21-45", name: "金錢主權通道", circuit: "家族部落", centers: "意志力 ↔ 喉嚨", theme: "天生的資源主理人與商業帝國統籌格局。" },
  { id: "23-43", name: "架構天才通道", circuit: "個體迴路", centers: "喉嚨 ↔ 邏輯", theme: "化繁為簡的反共識思想家，靜待時機一鳴驚人。" },
  { id: "24-61", name: "察覺真理通道", circuit: "個體迴路", centers: "頭腦 ↔ 邏輯", theme: "深度沉思宇宙與底層規律的原創哲思者。" },
  { id: "25-51", name: "發起震盪通道", circuit: "個體迴路", centers: "G 中心 ↔ 意志力", theme: "敢當先行者的競爭膽識與喚醒他人的勇氣。" },
  { id: "26-44", name: "投降行銷通道", circuit: "家族部落", centers: "意志力 ↔ 直覺", theme: "頂級商業說服與識人天賦，極擅長高槓桿成交。" },
  { id: "27-50", name: "保存守護通道", circuit: "家族部落", centers: "薦骨 ↔ 直覺", theme: "守護團隊價值與滋養核心圈的溫暖基石。" },
  { id: "28-38", name: "掙扎戰士通道", circuit: "個體迴路", centers: "直覺 ↔ 根部", theme: "為真正值得的使命迎難而上、絕不屈服。" },
  { id: "29-46", name: "發現投入通道", circuit: "社會抽象", centers: "薦骨 ↔ G 中心", theme: "全情投入對的體驗，常在對的時機收穫奇蹟好運。" },
  { id: "30-41", name: "夢想顯化通道", circuit: "社會抽象", centers: "情緒 ↔ 根部", theme: "點燃群體渴望的夢想建築師與情感編劇。" },
  { id: "32-54", name: "蛻變野心通道", circuit: "家族部落", centers: "直覺 ↔ 根部", theme: "敏銳商業嗅覺結合向上攀升野心的實力派。" },
  { id: "34-57", name: "力量直覺通道", circuit: "整合通道", centers: "薦骨 ↔ 直覺", theme: "結合爆發力與瞬間避險直覺的強大行動者。" },
  { id: "35-36", name: "無常體驗通道", circuit: "社會抽象", centers: "喉嚨 ↔ 情緒", theme: "見多識廣的多元探索家，在風暴中淬鍊閱歷。" },
  { id: "37-40", name: "社群契約通道", circuit: "家族部落", centers: "情緒 ↔ 意志力", theme: "重視承諾與公平互惠的頂級核心社群凝聚者。" },
  { id: "39-55", name: "情緒豐盛通道", circuit: "個體迴路", centers: "根部 ↔ 情緒", theme: "在高低起伏的情緒波峰中誕生最具靈魂的創作。" },
  { id: "42-53", name: "成熟週期通道", circuit: "社會抽象", centers: "薦骨 ↔ 根部", theme: "啟動並完整走完人生與專案週期以收割複利。" },
  { id: "47-64", name: "抽象頓悟通道", circuit: "社會抽象", centers: "頭腦 ↔ 邏輯", theme: "從混亂記憶與符號中等待靈光乍現的深度洞見。" },
];

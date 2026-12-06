/**
 * Zi Wei Dou Shu Complete 12-Palace Pure-Topic Database & Synthesizer
 * (紫微斗數十四主星落十二宮完整 168 組純主題白話庫 × 其餘六宮專屬判讀演算法)
 *
 * Complements `ziweiSixDomainsDB.ts` (官祿/財帛/夫妻/遷移/福德/田宅 = 84 profiles)
 * with the remaining 6 dedicated palaces (命宮/兄弟/子女/疾厄/僕役/父母 = 84 profiles),
 * completing the full canonical 14 Major Stars × 12 Palaces = 168 zero-bleed interpretations!
 *
 * Also provides palace-aware auxiliary/malefic notes (e.g., 地空 in 疾厄 vs 財帛,
 * 文昌 in 父母 vs 夫妻) and dedicated strength/watchout synthesis for all 12 palaces.
 */

import type { ZiWeiPalaceView, ZiWeiResult } from "../types";
import { ZIWEI_STAR_SIX_ARENAS_DB, buildZiWeiSixDomainsV2, type SixDomainId } from "./ziweiSixDomainsDB";
import { formatZiWeiPalaceName, matchDualStarCombo } from "./ziweiSynthesisDB";

export type OtherSixPalaceId = "ming" | "brother" | "children" | "health" | "friends" | "parents";
export type AllTwelvePalaceId = SixDomainId | OtherSixPalaceId;

interface StarOtherSixEntry {
  ming: string; // 命宮：核心性格與做決定習慣
  brother: string; // 兄弟宮：手足、平輩夥伴與手邊流動現金池
  children: string; // 子女宮：晚輩教養、帶徒弟、創意作品與合夥投資
  health: string; // 疾厄宮：體質保養、臟腑負荷與抗壓訊號（純身心健康）
  friends: string; // 僕役宮：朋友、客戶受眾、團隊部屬與社群口碑
  parents: string; // 父母宮：父母長輩互動、主管上司緣與合約文書
}

/** 14 Major Stars × Remaining 6 Palaces = 84 Pure-Topic Commentaries (Completing 168/168!) */
export const ZIWEI_STAR_OTHER_SIX_DB: Record<string, StarOtherSixEntry> = {
  紫微: {
    ming: "天生有主見、重體面與全局高度，做事習慣自己拍板定調；有好團隊陪襯時器局極大，獨自硬扛時則容易對自己標準過高。",
    brother: "身邊手足或核心平輩夥伴多半能力強、有主見，手邊現金流講究體面充裕；平輩合夥最重「尊重彼此舞台與權責對等」。",
    children: "晚輩或你帶出來的徒弟、核心作品都講求高標準與品質感；教導上偏威嚴期許高，多給一點鼓勵與自主空間會更親近。",
    health: "體質底盤偏厚實，屬脾土系統主導；日常保養重在腸胃消化、三高代謝與長期自我要求緊繃造成的肩頸與睡眠壓力。",
    friends: "交友圈層與客戶群傾向高水準、有社會地位或專業份量的人物；經營團隊與客戶時以「價值高度與信任感」最能服眾。",
    parents: "成長環境多半重規矩與門面，遇到的長輩或主管偏權威有要求；凡涉正式機構、法規審核或高層匯報，準備周全即易受敬重。",
  },
  天機: {
    ming: "頭腦轉速極快、舉一反三能力強，很擅長把一團亂麻拆解成清楚步驟；唯一小課題是想法太多時容易反覆猶豫，定好期限就出手最順。",
    brother: "手足與平輩夥伴多屬聰明靈活型，彼此常在資訊、點子或新機會上互相交流；手邊流動資金周轉靈活，設好固定儲蓄能防小額零散流出。",
    children: "晚輩聰穎好奇心強，你的創意輸出與教學指導偏向啟發式與多元探索；合夥投資重在看懂商業邏輯，忌同時開太多小專案分散精力。",
    health: "屬乙木肝膽與神經系統，最常見的疲勞來自「用腦過度、熬夜滑資訊」導致的睡眠淺、偏頭痛、眼疲勞或自律神經緊繃。",
    friends: "朋友圈與客戶群多元跨界、流動性偏高，容易結識科技、企劃、顧問或創意人才；定期深度維繫核心名單，比廣撒名片更有價值。",
    parents: "長輩或主管思維靈活但想法偶有變動，溝通時用「條列重點＋備案選項」最對胃口；處理合約文書時多核對版本細節就能零失誤。",
  },
  太陽: {
    ming: "性格坦率熱心、藏不住話也願意為大家扛責任，自帶讓人信任的光明氣場；廟旺時大方灑脫，落陷時則容易替別人操心太多而默默累壞。",
    brother: "對待手足與平輩夥伴講義氣、樂於分享資源，身邊朋友有難你常第一個出面；現金流留意別因太熱心借貸或替人買單而縮水。",
    children: "與晚輩互動陽光開朗、樂於給予支持與舞台，創意作品帶有鮮明公眾號召力；外部合作專案講究公開透明、帳目攤在陽光下最長久。",
    health: "屬丙火心血管與眼目系統，平常保養重點在於「減少長期過勞與熬夜」：留意用眼過度、血壓循環、火氣上衝或偏頭痛訊號。",
    friends: "人脈廣闊、社交場合容易成為核心發光點，客戶與團隊看重你的熱忱與擔當；學會篩選懂得雙向回饋的夥伴，別一味單向輸出。",
    parents: "與父執輩或強勢主管互動最直接，若太陽廟旺易得長輩公開提攜，落陷時則容易覺得長上期待重、須靠自己早早獨立撐起一片天。",
  },
  武曲: {
    ming: "作風務實果斷、講信用重效率，寧願直接把事情做完也不愛空談畫大餅；缺點是遇到委屈習慣硬扛，偶爾顯得語氣太直不夠圓融。",
    brother: "手足與平輩合作偏向公事公辦、重實質數字與承諾兌現；現金流底氣來自紀律存量，適合跟同樣講原則、不拖泥帶水的夥伴共事。",
    children: "對晚輩、下屬或合作案講求明確標準與落地成果，不喜歡敷衍了事；教導與帶隊時多加一點口頭肯定，團隊向心力會明顯翻倍。",
    health: "屬辛金肺呼吸與筋骨系統，身體訊號多集中在呼吸道過敏、牙齒骨骼、肌肉僵硬與長期硬撐造成的慢性疲勞，規律伸展很關鍵。",
    friends: "朋友圈偏精簡務實，客戶與合作夥伴多是講求實力與回報的實幹派；用穩定交付品質說話，自然能累積一群高度忠誠的老主顧。",
    parents: "長輩或主管風格偏嚴謹務實、重結果勝過漂亮話，互動少客套多實際；簽署財務合約、銀行授信或官方文件時條款越明確越有利。",
  },
  天同: {
    ming: "個性溫和好相處、很有赤子之心與同理心，天生懂得營造輕鬆舒服的氛圍；只要給自己適度目標推力，就能從「隨遇而安」升級成後勁驚人的實力派。",
    brother: "手足與平輩相處融洽少計較，身邊常有能一起吃飯聊天、互相照應的好夥伴；現金留存靠穩定細水長流，避免因一時心情好過度享樂花費。",
    children: "對晚輩與下屬寬容有耐心，像朋友般容易打成一片，極利教學陪伴與療癒系作品產出；合作投資宜找執行力強的夥伴互補盯進度。",
    health: "屬壬水腎泌尿與代謝系統，平常體質算溫和，主要留意「嗜甜熬夜、久坐少動」引起的水腫、血糖血脂或腸胃濕氣偏重。",
    friends: "人緣極佳、客戶與部屬都喜歡你的親和力與沒架子，很容易靠口碑自然介紹新客；管理團隊時溫和之餘仍須立好清楚規則。",
    parents: "與父母長輩緣分溫厚，容易遇到態度和善、願意照顧你的主管或貴人前輩；處理體制與文書事務保持不拖延節奏就會一路順暢。",
  },
  廉貞: {
    ming: "眼光精明銳利、重視美感品味與內在原則，對人心眉角與遊戲規則看得非常透徹；情緒平穩時極具領袖魅力，一旦執著上頭則容易跟自己較勁。",
    brother: "與手足或平輩夥伴互動講究界線與互相尊重，適合跟專業度高、懂規矩的人合作；手邊流動資金進出敏銳，絕不碰帳目不清的模糊往來。",
    children: "晚輩個性有主見且具美感才華，你的創意產出與合作案偏向精品高門檻路線；合夥出資務必先擬好權責與退場條款，合規就能賺大錢。",
    health: "屬丁火心血與免疫系統，壓力過大時容易出現火氣旺、皮膚過敏發炎、嘴破失眠或情緒悶結，保持運動排汗與規律降火最重要。",
    friends: "客戶群與社交圈辨識度高、公關張力強，很擅長經營高端圈層與品牌鐵粉；切忌因小誤會起戒心或陷入人際派系拉扯。",
    parents: "長輩或主管通常標準嚴格、重視原則與細節呈現；面對官方審查、法務條款或重要合約時格外要留意字句精準，守法合規即無後顧之憂。",
  },
  天府: {
    ming: "氣度沉穩大器、重信用與安全感，做決定前習慣把最壞情況和備用方案都算清楚，是身邊人眼中最可靠的定心丸；適度跨出一步更能放大格局。",
    brother: "手足與平輩多半穩重可靠、彼此能提供實質互助，兄弟宮見天府代表你手邊的現金儲備與應急週轉能力天生底氣厚實。",
    children: "對晚輩與團隊照顧周全、重視長期教養與穩定傳承，外部合作偏向穩健低波動案源，不輕易拿辛苦累積的資源去賭高風險項目。",
    health: "屬戊土脾胃消化系統，整體抗壓底盤不錯，保養重點在於「控制應酬油膩與過飽」，顧好腸胃代謝與體態管理就少有大問題。",
    friends: "交友圈層穩重成熟，客戶與團隊多屬於長期信任型老關係；管理下屬時給予明確制度與安全感，團隊流動率低、忠誠度高。",
    parents: "原生家庭與長輩支撐力較厚實，職場上容易遇到老派穩重、肯授權的主管前輩；合約與文書往來重視白紙黑字與長期信用累積。",
  },
  太陰: {
    ming: "內心細膩溫柔、觀察力極敏銳且重視生活質感，做事習慣默默布局、靠時間複利見真章；廟旺時從容優雅，落陷時須防想太多而壓抑情緒。",
    brother: "與女性手足或細膩溫和的平輩夥伴特別投緣，現金管理偏謹慎蓄水型，不愛張揚卻常默默存下可觀的流動預備金。",
    children: "教導晚輩與打磨作品偏向溫柔細緻、重視美學與內涵沉澱；合夥投資適合長線穩健型標的或女性／生活消費賽道，忌聽信耳語短線進出。",
    health: "屬癸水內分泌、腎水與睡眠系統，身心高度連動——情緒鬱悶或長期熬夜最容易反映在荷爾蒙節律、眼乾疲勞、淺眠或手腳冰冷。",
    friends: "容易結識溫文有禮、重視質感的朋友與高黏著度女性客群；在團隊與人脈經營上以細膩體貼取勝，但遇到不公時要溫和表達立場。",
    parents: "與母系長輩或細心型主管緣分深厚，互動重感受與體諒；處理正式文件、資產憑證或體制流程時細心度高，很少犯粗心錯誤。",
  },
  貪狼: {
    ming: "多才多藝、好奇心與野心兼具，學新東西特別快且天生懂得如何吸引目光；最大成功密碼在於「收斂多線興趣、聚焦打透一項王牌專業」。",
    brother: "身邊平輩朋友多半活潑多才、人脈廣闊，常帶來跨界新奇資訊與合作靈感；現金流進出節奏快，宜設獨立儲蓄帳戶防應酬超支。",
    children: "晚輩活潑聰明、才藝豐富，你的創意內容與副業合作極具市場吸睛度；外部合夥切忌因為一時興奮就答應太多案子，挑最能變現的做。",
    health: "屬甲木兼癸水（肝膽與腎氣系統），活力充沛但最怕「熬夜應酬、作息過度消耗」引起肝火疲勞、代謝失衡或精力透支。",
    friends: "人脈版圖寬廣、三教九流都能聊得來，非常適合經營流量社群、娛樂文創或商務拓展；定期篩選價值觀契合的核心摯友最能聚福。",
    parents: "長輩或主管個性多才開明、重視靈活表現，在公開場合展現自信創意很容易贏得青睞；正式合約與承諾務必落地確認，別只停在口頭熱絡。",
  },
  巨門: {
    ming: "觀察力與邏輯剖析力極強，習慣追根究柢、不輕信表面包裝，靠專業深度與表達說服力就能建立權威；修練「語氣柔和、先同理再指正」運勢立刻大開。",
    brother: "與手足或平輩夥伴溝通直接、重邏輯是非，彼此容易因為意見不同而辯論；合夥與金錢往來提前講清規則，就能把爭執變成高效率協作。",
    children: "對晚輩與作品細節要求嚴謹、善於深度研究與教學解析；外部合作案談判能力強，務必確認雙方對交付標準的理解完全一致。",
    health: "屬癸水呼吸喉嚨與消化系統，保養重點在「少過度思慮耗神」：留意咽喉聲帶疲勞、胃食道逆流、腸胃脹氣或情緒性緊繃。",
    friends: "客戶與朋友看重你的真知灼見與專業解析力，但也容易因太直率引發無謂誤解；在公開社群與團隊中多用事實數據說話最能服眾。",
    parents: "與長輩或主管溝通較容易出現觀念代溝，討論大事時避開情緒性頂撞、改用具體證據與書面提案溝通；合約條款審查眼光特別精準。",
  },
  天相: {
    ming: "重視公平體面、待人有禮且極具協調分寸，天生是朋友圈與團隊裡最值得信賴的溝通橋樑；記得顧全大局之餘也要守住自己的核心底線。",
    brother: "手足與平輩夥伴多屬斯文講理型，彼此互助重承諾；手邊資金運用講究體面與穩健平衡，切忌礙於人情替平輩作保背書。",
    children: "對晚輩與下屬態度溫和公正、重視品格禮儀與合作和諧，創意輸出偏向精緻實用路線；合夥專案重信用對等，能長久雙贏。",
    health: "屬壬水泌尿代謝與皮膚系統，體質相對平和，日常留意皮膚敏感、腎水代謝與長期替別人分憂解勞累積的身心疲倦。",
    friends: "客戶與人脈質感佳、口碑傳播穩健，極適合服務重視信任與專業形象的客群；與團隊共事公正不偏私，很容易獲得下屬真心擁護。",
    parents: "與父母長輩及主管關係多半和諧有禮，容易獲得正式體制與資深前輩的正面評價；處理公文、合約與官方申請條理分明、順遂度高。",
  },
  天梁: {
    ming: "自帶成熟穩重的長者風範，重道義、講原則且很會替人收拾殘局，逢凶化吉的韌性極強；適度收起愛說教的語氣，大家會更親近信任你。",
    brother: "在手足或平輩圈裡常扮演照顧者與軍師角色，遇到難題大家第一個找你商量；流動資金重視安全防禦，借貸與合夥守住原則不勉強。",
    children: "對晚輩重品德引導與長遠規劃，極適合教育傳承、顧問帶徒或知識產品創作；外部投資偏向保守穩健，能避開多數高風險陷阱。",
    health: "屬戊土脾胃與整體修復系統，天生帶「壽星解厄」體質，遇小病痛常能找到對症解法；留意別因替身邊人操心過多導致慢性疲憊與腸胃不適。",
    friends: "容易結交年長資深、有閱歷的朋友與高信任度客戶，你在團隊中屬於定海神針般的存在，靠專業公信力就能贏得長期尊重。",
    parents: "長輩庇蔭與師承緣分深厚，職場上常遇願意傳授真功夫的資深主管或前輩導師；凡涉法規、稽核與正式文書皆能穩妥把關。",
  },
  七殺: {
    ming: "獨立剛毅、行動果決，愈遇到高難度挑戰愈能激發你的鬥志，屬於不怕從零開拓的戰將型人格；學會為自己安排緩衝休整，格局會走得更遠。",
    brother: "手足或平輩夥伴個性多半獨立要強、各闖一片天，平時不必黏膩卻能在關鍵時刻義氣相挺；現金流進出節奏俐落，宜保留獨立應急池。",
    children: "晚輩獨立性高、不愛被過度管束，你的創意作品與合作專案極具開創鋒芒；外部合夥重在目標一致、快刀斬亂麻，忌拖泥帶水。",
    health: "屬庚金兼丁火（呼吸、筋骨與外傷系統），體力爆發強但也最容易超負荷硬撐；留意運動拉傷、交通出行安全、呼吸道與急躁上火。",
    friends: "交友愛憎分明、不搞虛偽客套，團隊與客戶群多是欣賞你俐落效率的行動派；帶隊時留一點傾聽緩衝，避免因節奏太急造成部屬壓力大。",
    parents: "長輩或主管作風偏嚴格直接，早年多靠自己磨練獨立成長；面對威權體制或硬性規章時，以硬核實績溝通比正面硬碰更有效率。",
  },
  破軍: {
    ming: "天生具備革新者的膽識，不甘於停在老套框架裡，人生常透過大破大立迎來跳級成長；記得每次大轉彎前先留好備用金與退路，勝率倍增。",
    brother: "手足或平輩各有強烈個性，相聚時常能碰撞出顛覆性點子；現金流容易隨階段專案大進大出，分帳管理與強制留存特別重要。",
    children: "晚輩想法前衛有創意，你的作品與副業開拓擅長打破常規、搶佔藍海先機；外部合夥投資忌一時衝動重壓，分階段驗證最能穩贏。",
    health: "屬癸水生殖泌尿與體能消耗系統，精力充沛時像開渦輪，但疲勞反撲也很突然；保養核心在於「戒掉報復性熬夜、固定節律充電」。",
    friends: "朋友圈與客戶群更新換代較快，常隨著你的階段跳級而換一批新戰友；經營團隊適合用共同願景凝聚，並預留人員異動的備援機制。",
    parents: "與長輩或傳統主管的觀念落差較大，你天生不愛被舊規矩束縛；面對體制審查或重要合約時按部就班完成合規流程，就能把阻力降到最低。",
  },
};

const PALACE_NAME_TO_ID: Record<string, AllTwelvePalaceId> = {
  命宮: "ming",
  兄弟宮: "brother",
  夫妻宮: "love",
  子女宮: "children",
  財帛宮: "wealth",
  疾厄宮: "health",
  遷移宮: "migration",
  僕役宮: "friends",
  交友宮: "friends",
  奴僕宮: "friends",
  官祿宮: "career",
  田宅宮: "assets",
  福德宮: "mind",
  父母宮: "parents",
};

/**
 * Complete 168-Cell Pure Star-in-Palace Lookup (14 Major Stars × All 12 Palaces)
 * Guarantees ZERO cross-palace topic bleeding anywhere in the app!
 */
export function getPureStarInPalaceReading(starName: string, palaceName: string): string | null {
  const norm = formatZiWeiPalaceName(palaceName);
  const id = PALACE_NAME_TO_ID[norm];
  if (!id) return null;
  if (id === "career" || id === "wealth" || id === "love" || id === "migration" || id === "mind" || id === "assets") {
    return ZIWEI_STAR_SIX_ARENAS_DB[starName]?.[id] || null;
  }
  return ZIWEI_STAR_OTHER_SIX_DB[starName]?.[id] || null;
}

/**
 * Palace-Aware Auxiliary & Malefic Plain Note (So 地空 in 疾厄 talks health, in 財帛 talks cashflow, in 夫妻 talks boundaries!)
 */
export function describeAuxStarInPalace(
  starName: string,
  palaceName: string,
  brightness?: string
): string {
  const norm = formatZiWeiPalaceName(palaceName);
  const isBright = brightness === "廟" || brightness === "旺";

  // High-impact palace-contextual overrides for key aux/malefic stars
  if (norm === "疾厄宮") {
    if (starName === "擎羊" || starName === "火星")
      return `${starName}${brightness ? `(${brightness})` : ""}入疾厄：留意急躁上火、運動筋骨外傷或突發急性疲勞，切忌熬夜硬扛`;
    if (starName === "陀羅" || starName === "鈴星")
      return `${starName}${brightness ? `(${brightness})` : ""}入疾厄：壓力容易悶在心底變成慢性緊繃或肩頸酸痛，定期健檢與舒壓最有效`;
    if (starName === "地空" || starName === "地劫")
      return `${starName}入疾厄：體感易受作息紊亂與情緒起伏影響，規律睡眠與飲食定時比吃補品更重要`;
    if (starName === "左輔" || starName === "右弼" || starName === "天魁" || starName === "天鉞")
      return `${starName}入疾厄：體質調養貴人運佳，遇不適容易找到對症良醫與有效調理方法`;
    if (starName === "文昌" || starName === "文曲")
      return `${starName}${brightness ? `(${brightness})` : ""}入疾厄：大腦神經敏銳，用腦過度時特別需要閉眼放空與高品質睡眠`;
  }
  if (norm === "夫妻宮") {
    if (starName === "左輔" || starName === "右弼")
      return `${starName}單入夫妻：關係裡較容易受外界朋友或工作人際干擾，重大決定以兩人共識為先`;
    if (starName === "文昌" || starName === "文曲")
      return `${starName}${brightness ? `(${brightness})` : ""}入夫妻：重視伴侶氣質、品味與深度對話，浪漫與精神共鳴是感情保鮮關鍵`;
    if (starName === "擎羊" || starName === "火星")
      return `${starName}${brightness ? `(${brightness})` : ""}入夫妻：情緒上來容易說重話或起急性爭執，約定先冷靜再討論能省下大半摩擦`;
    if (starName === "陀羅" || starName === "鈴星")
      return `${starName}${brightness ? `(${brightness})` : ""}入夫妻：有委屈容易憋著冷戰或反覆翻舊帳，溫和直白說出需求感情更順`;
    if (starName === "地空" || starName === "地劫")
      return `${starName}入夫妻：對感情有獨特理想藍圖、重精神空間，別拿過度完美想像要求另一半`;
  }
  if (norm === "父母宮") {
    if (starName === "文昌" || starName === "文曲")
      return `${starName}${brightness ? `(${brightness})` : ""}入父母：極利考試認證、公文合約與體制表現（若逢化忌務必逐條複核簽約文件）`;
    if (starName === "天魁" || starName === "天鉞")
      return `${starName}入父母：長輩與直屬主管貴人運極強，容易獲得高層賞識與正式提拔`;
    if (starName === "擎羊" || starName === "陀羅" || starName === "火星" || starName === "鈴星")
      return `${starName}${brightness ? `(${brightness})` : ""}入父母：與長輩或主管觀念易有火花，對上溝通重事實方案、避開情緒硬碰`;
  }
  if (norm === "財帛宮" || norm === "田宅宮") {
    if (starName === "地空" || starName === "地劫")
      return `${starName}入${norm}：提醒錢財容易因突發開銷或波動投資流出，先存下安全備用金最安心`;
    if (starName === "祿存")
      return `祿存入${norm}：天然財庫安全墊，天生重守成與風險控管，能穩穩把資源留住`;
  }

  // Clean general fallback with brightness nuance
  switch (starName) {
    case "左輔":
      return "平輩助力星：容易遇到務實好隊友一起把事扛起來";
    case "右弼":
      return "協調助力星：擅長人脈牽線、幕後溝通與關鍵解圍";
    case "文昌":
      return isBright
        ? "文昌入廟旺：邏輯條理與文書合約加分極明顯，利考證專業"
        : "邏輯文書星：思維條理清晰，留意合約細節即可發揮所長";
    case "文曲":
      return isBright
        ? "文曲入廟旺：口才感染力、審美與創意表達非常出彩"
        : "才藝口才星：具溝通與藝術感，遇化忌時須防口頭承諾生變";
    case "天魁":
      return "明貴人星：容易得到主管、長輩或大平台公開提攜";
    case "天鉞":
      return "暗貴人星：常在卡關時有私下引薦或關鍵提醒幫你解套";
    case "祿存":
      return "天然財庫星：天生重安全感與守財，能緩衝風險（左右必夾羊陀宜留彈性）";
    case "天馬":
      return "驛馬動能星：越外拓、跨界或動態推進越容易撞見好機會";
    case "擎羊":
      return isBright
        ? "擎羊入廟：化衝動為果決狠勁，擅長攻堅突破難題（仍忌口角）"
        : "剛猛突擊煞：行動快但性子急，切忌一時衝動硬碰硬";
    case "陀羅":
      return isBright
        ? "陀羅入廟：把拖延轉化為深度耐力，適合啃下高門檻硬功夫"
        : "暗滯磨煉煞：容易反覆猶豫或卡關內耗，設好截止日果斷推進最有效";
    case "火星":
      return isBright
        ? "火星廟旺：爆發力與執行速度驚人，遇對風口能迅速打開局面"
        : "瞬發急躁煞：做事快但火氣來得急，重大決定先冷靜一晚更穩妥";
    case "鈴星":
      return isBright
        ? "鈴星廟旺：韌性與沉著爆發力強，懂得忍耐等待最佳出手機會"
        : "深沉悶火煞：容易把壓力與委屈往心裡吞，找到固定舒壓出口很關鍵";
    case "地空":
      return "創意空曜：想法獨特跳脫框架，落實成具體步驟最能變現";
    case "地劫":
      return "波動革新曜：抗壓轉型力強，事前控好風險上限最省心";
    default:
      return "";
  }
}

export interface PalacePureStrengthWatchout {
  strength: string;
  watchout: string;
}

const SIX_BEN = new Set(["左輔", "右弼", "文昌", "文曲", "天魁", "天鉞"]);
const SIX_MAL = new Set(["擎羊", "陀羅", "火星", "鈴星", "地空", "地劫"]);

/**
 * Dedicated Palace-Pure Strength & Watchout for ALL 12 Palaces
 * Ensures the Right-Side Palace Inspector NEVER outputs generic or off-topic bullets!
 */
export function getPalacePureStrengthWatchout(
  ziwei: ZiWeiResult,
  palaceIndex: number
): PalacePureStrengthWatchout {
  const p = ziwei.palaces[palaceIndex] || ziwei.palaces[0];
  const norm = formatZiWeiPalaceName(p.name);
  const id = PALACE_NAME_TO_ID[norm] || "ming";

  // Reuse the battle-tested topic-pure engine for the 6 core arenas!
  if (id === "career" || id === "wealth" || id === "love" || id === "migration" || id === "mind" || id === "assets") {
    const six = buildZiWeiSixDomainsV2(ziwei);
    const hit = six.find((d) => d.id === id);
    if (hit) return { strength: hit.strength, watchout: hit.watchout };
  }

  const allMajor = p.majorStars;
  const brightMajor = allMajor.filter((s) => s.brightness === "廟" || s.brightness === "旺");
  const dimMajor = allMajor.filter((s) => s.brightness === "不" || s.brightness === "陷");
  const dualStar = matchDualStarCombo(allMajor.map((s) => s.name));
  const nativeBen = p.minorStars.filter((s) => SIX_BEN.has(s.name));
  const nativeMal = p.minorStars.filter((s) => SIX_MAL.has(s.name));
  const nativeLu = [...allMajor.filter((s) => !s.borrowed), ...p.minorStars].find((s) => s.mutagen === "祿");
  const nativeQuan = [...allMajor.filter((s) => !s.borrowed), ...p.minorStars].find((s) => s.mutagen === "權");
  const nativeKe = [...allMajor.filter((s) => !s.borrowed), ...p.minorStars].find((s) => s.mutagen === "科");
  const nativeJi = [...allMajor.filter((s) => !s.borrowed), ...p.minorStars].find((s) => s.mutagen === "忌");
  const sfNames = new Set<string>();
  for (const idx of p.sanFangIndices) {
    const sp = ziwei.palaces[idx];
    if (!sp) continue;
    sp.minorStars.forEach((s) => sfNames.add(s.name));
    sp.adjectiveStars.forEach((a) => sfNames.add(a));
  }
  const sfBen = [...sfNames].filter((n) => SIX_BEN.has(n));
  const sfMal = [...sfNames].filter((n) => SIX_MAL.has(n));

  if (id === "ming") {
    const strength =
      dualStar && !p.isEmptyPalace
        ? `命宮雙星【${dualStar.title}】坐鎮：${dualStar.synergy}${nativeLu ? ` 並帶生年${nativeLu.name}化祿加持，個人魅力與資源聚攏力強。` : ""}`
        : brightMajor.length > 0 && !p.isEmptyPalace
        ? `命宮主星【${brightMajor.map((s) => `${s.name}(${s.brightness})`).join("、")}】居廟旺高位，自我定位清晰、做重大選擇時有主見與抗壓底氣。`
        : sfBen.length > 0
        ? `命宮三方會入【${sfBen.slice(0, 3).join("、")}】，一生關鍵轉折常有貴人提點、好方法或可靠夥伴助陣。`
        : `先天性格彈性大且務實耐跑，只要選對長期目標就能一步步建立屬於自己的核心舞台。`;

    const watchout =
      nativeJi
        ? `命宮直坐生年【${nativeJi.name}化忌】，對自己要求極高且容易為沒達標的事反覆自責，學會適度授權與放鬆標準會順很多。`
        : p.isEmptyPalace
        ? `命無正曜（借遷移宮【${allMajor.map((s) => s.name).join("、")}】七成特質），特別吃所處環境與身邊朋友圈，選對舞台就是最大關鍵。`
        : nativeMal.length > 0
        ? `命宮同見【${nativeMal.map((m) => `${m.name}${m.brightness ? `(${m.brightness})` : ""}`).join("、")}】，遇高壓時個性較容易急躁、倔強或把壓力往心裡吞，先穩呼吸再拍板最能避坑。`
        : dualStar
        ? `性格平衡提醒：${dualStar.watchout}`
        : `先天骨架平穩，提醒別因凡事太追求穩妥而錯過值得嘗試的新賽道。`;
    return { strength, watchout };
  }

  if (id === "brother") {
    const hasCashStar = allMajor.some((s) => ["武曲", "天府", "太陰", "紫微"].includes(s.name)) || p.minorStars.some((s) => s.name === "祿存");
    const strength =
      hasCashStar && !nativeJi
        ? `兄弟宮（手邊流動現金庫）坐【${allMajor.map((s) => s.name).join("、")}】，流動儲備意識強且平輩夥伴多屬實力派，能形成實質互助。`
        : nativeBen.length > 0 || sfBen.length > 0
        ? `兄友線得【${(nativeBen.length > 0 ? nativeBen.map((b) => b.name) : sfBen.slice(0, 2)).join("、")}】照會，平輩同儕與手足間常能互相引薦資源、交流實戰情報。`
        : `與手足和平輩相處重實質尊重，保持各自獨立又能適度互挺的節奏最舒服。`;

    const watchout =
      nativeJi
        ? `兄弟宮見生年【${nativeJi.name}化忌】，在親友借貸、平輩合夥分帳或流動資金週轉上最容易起牽扯，帳目透明且絕不打腫臉充胖子。`
        : nativeMal.length > 0
        ? `兄弟宮見【${nativeMal.map((m) => m.name).join("、")}】，平輩合作容易有意見摩擦或臨時資金分流，合夥前先簽清楚權責分工最安心。`
        : p.isEmptyPalace
        ? `兄弟空宮借對宮【僕役宮】星性，流動資金與平輩默契受外部合作圈影響大，務必留好個人獨立緊急預備金。`
        : `平輩關係平順，留意人情歸人情、財務歸財務，重要合作留書面紀錄能讓友誼走得更長久。`;
    return { strength, watchout };
  }

  if (id === "children") {
    const strength =
      nativeLu || nativeKe || brightMajor.length > 0
        ? `子女宮能量飽滿（${allMajor.map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}`).join("、")}），極利於帶團隊、教學傳承、打造代表作或輕資產創意合作。`
        : nativeBen.length > 0
        ? `子女宮坐【${nativeBen.map((b) => b.name).join("、")}】，晚輩與部屬聰慧得力，你的經驗分享與作品產出很容易獲得口碑肯定。`
        : `在創意延伸、培養晚輩與小規模合作上具彈性，循序漸進打磨能看見穩定收成。`;

    const watchout =
      nativeJi || nativeMal.length > 0
        ? `子女宮見【${nativeJi ? `${nativeJi.name}化忌` : nativeMal.map((m) => m.name).join("、")}】，外部合夥投資或帶隊磨合容易有預期落差，出資案務必小步試單、設好停損線。`
        : p.isEmptyPalace
        ? `子女空宮借對宮【田宅宮】星性，合作投資與家庭資源高度連動，任何外部出資前先確認不會影響家庭核心安全墊。`
        : `合夥與帶人最忌只憑口頭默契，把分工、分潤與驗收標準先說清楚，合作愉快度翻倍。`;
    return { strength, watchout };
  }

  if (id === "health") {
    const hasHealthGuard =
      p.adjectiveStars.some((a) => ["解神", "年解", "天壽", "天福", "天德", "月德"].includes(a)) ||
      nativeBen.length > 0;
    const brightMal = nativeMal.filter((m) => m.brightness === "廟" || m.brightness === "旺");
    const strength =
      hasHealthGuard
        ? `疾厄宮得【${[...nativeBen.map((b) => b.name), ...p.adjectiveStars.filter((a) => ["解神", "年解", "天壽", "天福", "天德", "月德"].includes(a))].slice(0, 3).join("、")}】護持，身體修復韌性與良醫緣不錯，早點調整作息很快就能回血。`
        : brightMajor.length > 0 && !p.isEmptyPalace
        ? `疾厄主星【${brightMajor.map((s) => `${s.name}(${s.brightness})`).join("、")}】廟旺，先天體質底氣不弱，只要作息規律就能維持良好續航力。`
        : `體質結構偏溫和，平常多留意飲食均衡、適度運動與穩定睡眠，就能守住高水準元氣。`;

    const watchout =
      nativeJi
        ? `疾厄宮見生年【${nativeJi.name}化忌】，最容易把工作與情緒壓力往身體裡吞，留意過勞積鬱、睡眠品質與主星對應系統的定期健檢。`
        : nativeMal.length > 0
        ? brightMal.length > 0
          ? `疾厄宮見【${nativeMal.map((m) => `${m.name}${m.brightness ? `(${m.brightness})` : ""}`).join("、")}】（入廟受控），平時耐操但一忙起來容易忽略痠痛或慢性緊繃，記得主動安排伸展與休假。`
          : `疾厄宮見【${nativeMal.map((m) => `${m.name}${m.brightness ? `(${m.brightness})` : ""}`).join("、")}】，留意突發疲勞、外傷、發炎或情緒緊繃引發的不適，切忌硬扛熬夜。`
        : p.adjectiveStars.includes("天月") || p.adjectiveStars.includes("天使")
        ? `本宮見【${p.adjectiveStars.filter((a) => a === "天月" || a === "天使").join("、")}】健康提醒星，換季或加班週特別容易出現小過敏或過載訊號，早睡補水最有效。`
        : `身體平時無大礙，最大盲點是仗著體力好而長期晚睡透支，年度健檢當作固定習慣最保本。`;
    return { strength, watchout };
  }

  if (id === "friends") {
    const friendsMainNames = allMajor.map((s) => s.name).join("・") || "借對宮主星";
    const strength =
      nativeLu || nativeKe || nativeBen.length > 0
        ? `僕役宮（${friendsMainNames}）見【${nativeLu ? `${nativeLu.name}化祿` : nativeKe ? `${nativeKe.name}化科` : nativeBen.map((b) => b.name).join("、")}】，客戶受眾與朋友圈層品質佳，口碑轉介紹與貴人引薦力強。`
        : brightMajor.length > 0 && !p.isEmptyPalace
        ? `僕役主星【${brightMajor.map((s) => `${s.name}(${s.brightness})`).join("、")}】旺亮，容易吸引能力強、有資源的同業友人與高價值客戶群。`
        : `僕役宮以【${friendsMainNames}】為核心互動氣場，朋友圈與團隊關係重實質默契，靠長期穩定交付最能累積一批死忠支持者。`;

    const watchout =
      nativeJi || nativeMal.length > 0
        ? `僕役宮見【${nativeJi ? `${nativeJi.name}化忌` : nativeMal.map((m) => m.name).join("、")}】，社群往來與外包合作須防付出不對等或人情耗損，重要合作一律留書面協議。`
        : p.adjectiveStars.includes("天傷")
        ? `本宮帶【天傷】人際界線提醒，提醒交友與服務客戶都要「量力而為、留好邊界」，別替他人承擔超出範圍的責任。`
        : sfMal.length >= 2
        ? `兄友線見煞星牽動，朋友圈與團隊宜採「重質不重量」策略，深交少數講信用的核心盟友最省心。`
        : `人際網路平順，定期維護老客戶與關鍵夥伴的聯繫溫度，長尾紅利會比開發陌生人高出許多。`;
    return { strength, watchout };
  }

  // parents (父母宮)
  const officialStars = [
    ...nativeBen.map((b) => b.name),
    ...p.adjectiveStars.filter((a) => ["天官", "恩光", "天貴", "台輔", "封誥"].includes(a)),
  ];
  const strength =
    officialStars.length > 0
      ? `父母宮見【${officialStars.slice(0, 3).join("、")}】，長輩、直屬主管與正式體制貴人運佳，極利於考證升學、公關背書與高層提攜。`
      : brightMajor.length > 0 && !p.isEmptyPalace
      ? `父母主星【${brightMajor.map((s) => `${s.name}(${s.brightness})`).join("、")}】旺亮，原生家庭與師長資源有份量，面對正式制度與大平台能站得住腳。`
      : nativeLu || nativeQuan || nativeKe
      ? `父母宮帶生年四化加持，與前輩導師互動順暢，善用前人經驗與正式流程能省下多年摸索成本。`
      : `與長輩和主管互動平實，只要做好本分交付、講清進度，就能贏得穩定的信任支持。`;

  const watchout =
    nativeJi
      ? `父母宮見生年【${nativeJi.name}化忌】，與長輩或主管溝通偶有觀念代溝，且凡涉正式合約、稅務申報與法律文件務必逐字複核防疏漏。`
      : nativeMal.length > 0
      ? `父母宮見【${nativeMal.map((m) => `${m.name}${m.brightness ? `(${m.brightness})` : ""}`).join("、")}】，與權威長輩或嚴格上司較易因脾氣或立場起摩擦，匯報重事實數據不帶情緒最能化干戈。`
      : p.isEmptyPalace
      ? `父母空宮借對宮【疾厄宮】星性，對長輩與主管的壓力感受特別敏銳，把正式規範看懂按章辦事就能大幅減少心理負擔。`
      : `文書與體制互動平順，記得定期向曾提攜過你的前輩問候致謝，長輩貴人緣會越來越厚。`;

  return { strength, watchout };
}

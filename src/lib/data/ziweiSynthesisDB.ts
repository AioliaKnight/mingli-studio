/**
 * Zi Wei Dou Shu Contextual Commentary, Dual-Star Synergy & Evidence-Weighted Palace Synthesizer
 * (紫微斗數分宮語境 × 24組雙星化學反應 × 三方夾宮平衡綜論引擎)
 *
 * Synthesizes classical Zi Wei literature (《紫微斗數全書》、中州派星系論、倪海廈《天紀》)
 * and GitHub open-source SOTA patterns:
 * - Renhuai123/ziwei-doushu (★20,892 — 倪海廈天紀 + 格局與運限語境)
 * - SylarLong/iztro (★4,479 — 精準排盤與三代疊宮)
 * - strawberrynine/ZiWeiDouShu-Master (★148 — 同宮/三方/夾宮/四化四層權重與支持/破格雙向舉證)
 * - ziweiknows/ziwei-chart (★518 — 現代化命盤可視化與分宮解讀)
 *
 * Solves single-blurb repetition by generating domain-specific star readings across 5 life arenas
 * (14 major stars × 5 domains = 70 contextual readings + 24 canonical dual-star combinations).
 */

import type { ZiWeiPalaceView, ZiWeiResult } from "../types";
import { computeZiWeiFlyingSiHua } from "./ziweiSiHuaFeiXingDB";

export type ZiWeiDomainKey = "self" | "career" | "wealth" | "relation" | "moveHealth";

export interface StarDomainProfile {
  self: string; // 命宮 / 福德宮
  career: string; // 官祿宮 / 父母宮
  wealth: string; // 財帛宮 / 田宅宮
  relation: string; // 夫妻宮 / 兄弟宮 / 僕役宮 / 子女宮
  moveHealth: string; // 遷移宮 / 疾厄宮
}

/** 14 Major Stars × 5 Distinct Palace-Domain Commentaries (70 tailored interpretations) */
export const ZIWEI_STAR_DOMAIN_DB: Record<string, StarDomainProfile> = {
  紫微: {
    self: "內在自尊與主見極強，習慣從全局高度看事情，重視格調與被尊重感；有輔弼相助時器局寬宏，獨坐無輔則易陷入高處不勝寒的自我要求。",
    career: "天生具備統籌全局與品牌定調氣場，適合擔任決策者、顧問或核心負責人，在需要判斷力與話語權的位置表現遠勝純執行崗位。",
    wealth: "偏向透過位階、口碑、高端資源整合或優質資產累積財富，重視體面與長遠價值，忌因愛面子而做超出承受度的高調開支。",
    relation: "對關係與夥伴的品質門檻高，習慣扮演照顧與引領角色；互動中要留出對等傾聽的空間，避免無意間流露命令式語氣。",
    moveHealth: "在外形象穩重有威望、容易結交層級較高的貴人；身心上留意長期繃緊與自我要求過高帶來的腸胃、血壓或睡眠緊繃。",
  },
  天機: {
    self: "腦筋轉速極快、善於拆解複雜問題與切換視角，好奇心與學習力強；需防思緒過度發散、在多選項間反覆推演而錯失出手時機。",
    career: "極適合策略企劃、軟體研發、數據分析、顧問與跨界整合，靠聰明方法與系統優化取勝，在變化快或講求創意的領域如魚得水。",
    wealth: "生財靠腦力、資訊差與靈活週轉，擅長捕捉趨勢與副業機會；理財宜設紀律化資產配置，防頻繁進出或想太多反而買高賣低。",
    relation: "重視心智交流與話題共鳴，喜歡聰明好溝通的對象或夥伴；壓力大時容易過度解讀對方微表情，直接核對事實比猜測更省心。",
    moveHealth: "愈常跨界移動、進修或切換環境愈容易激發靈感；體質上偏向神經系統與肝膽負荷，熬夜過度思考時最需要靜心放空。",
  },
  太陽: {
    self: "性格坦率熱忱、自帶發光與照顧他人的責任感；廟旺時格局大方、樂觀有號召力，落陷時則容易替他人操心過多、內耗卻不輕易喊累。",
    career: "利於公眾曝光、教學傳播、國際業務、管理領導與開創型專案，口碑與影響力往往先於金錢進帳，屬於「名立而利隨」的職涯曲線。",
    wealth: "財氣與名望、能見度高度正相關，賺錢講究光明正大與大方分享；留意因重義氣或替親友兜底造成現金流流失，宜先守底線再助人。",
    relation: "在關係中願意主動付出與承擔責任，互動直接明快；須防過度替對方安排一切，或因工作過忙而忽略日常細膩的情感回應。",
    moveHealth: "天生帶「出外得機」氣息，適合跨區發展、海外市場或站上公開舞台；健康面留意用眼過度、心血管循環與作息日夜顛倒。",
  },
  武曲: {
    self: "作風務實果斷、執行紀律極強，講求具體結果與承諾兌現；缺點是面對人情灰色地帶較為剛硬，容易把壓力全扛在自己肩上。",
    career: "金融財務、工程技術、實業營運、營運管理與高強度專案的頂級戰將，靠實打實的專業壁壘與交付品質站穩腳跟。",
    wealth: "正統第一財星，對數字、成本與投資報酬率極為敏銳，擅長白手打拚與長期資本複利；忌在衝動下孤注一擲或缺乏流動性備案。",
    relation: "表達愛意與義氣偏向「實際行動與物質保障」而非甜言蜜語；伴侶或合夥互動切忌太像開業務檢討會，多一點柔和緩衝更長久。",
    moveHealth: "在外予人幹練可靠、說一不二的印象，利憑實力打天下；體質上留意呼吸系統、筋骨疲勞與長期緊繃造成的肩頸硬結。",
  },
  天同: {
    self: "性情溫潤有親和力、重視內心舒坦與生活美感，具備極佳的緩衝與療癒氣場；須適度設定目標與外部推力，避免過度隨遇而安。",
    career: "適合服務體驗、餐飲美學、文化內容、人資協調、心理助人與白手慢熱累積型事業，靠好人緣與細膩體驗贏得長期回頭客。",
    wealth: "偏向平穩細水長流與享受中生財，不愛過度廝殺的紅海競爭；只要建立自動化儲蓄與穩定收款節奏，中後期福祿往往愈積愈厚。",
    relation: "情感細膩重陪伴與情緒安全感，相處氛圍溫暖不壓迫；遇到分歧時避免為了怕衝突而委屈隱忍，溫和但清楚說出底線最健康。",
    moveHealth: "外出與社交場合容易遇到友善貴人，人緣加分明顯；養生重點在於防止因安逸嗜甜、久坐或水腫代謝緩慢影響體能。",
  },
  廉貞: {
    self: "敏銳精明、標準高且帶有獨特美感與骨氣，對規則與人際脈絡洞察透徹；情緒波動時好勝心與執念偏強，學會抽離客觀判斷是關鍵。",
    career: "極適合精密系統、法務合規、精品公關、高端商務開發與複雜組織協調，擅長在規矩與靈活之間拿捏火候，處理高難度局面。",
    wealth: "憑專業門檻、公關人脈與高單價專案獲利，對機會嗅覺銳利；凡涉及合約條款、合夥股權與灰色地帶務必嚴守合規防糾紛。",
    relation: "情感濃烈且具獨特吸引力，既重精神默契又在乎細節尊重；切忌因試探對方或過度佔有欲製造張力，坦誠信任最能放大魅力。",
    moveHealth: "在外氣場鮮明、辨識度高，善於經營人脈圈層；身心上留意火氣偏旺、過敏發炎或情緒鬱結帶來的睡眠品質下降。",
  },
  天府: {
    self: "氣度穩重包容、講求信用與安全邊際，做事習慣先盤點籌碼再出手，具天然的定心丸特質；須防過於求穩而錯失關鍵轉型窗口。",
    career: "擅長企業經營、資源統籌、中大型團隊維穩、風險控管與產品長期營運，能把混亂局面收斂成可持續運轉的體系。",
    wealth: "天生財庫與存量守成之星，特別利於資產配置、不動產與穩健現金流累積；最喜見祿存／化祿充實財庫，最忌空露無備用金。",
    relation: "對家人與伴侶重責任與生活保障，相處踏實可靠；偶爾會流於過度務實或想掌控家中大小事務，適度放手會讓關係更輕鬆。",
    moveHealth: "出外易得體面資源與老派穩重貴人相助，給人值得託付的信任感；體質留意脾胃消化與應酬飲食偏重造成的體態負擔。",
  },
  太陰: {
    self: "內心細膩敏銳、審美與共情力極強，擅長靜靜觀察局勢並耐心布局長遠；廟旺時溫潤清雅、氣定神閒，落陷時須防想太多而自我消耗。",
    career: "適合設計美學、內容出版、財務規劃、研究分析、房產資產與女性／生活消費賽道，憑細膩度與長期累積建立難以複製的護城河。",
    wealth: "柔中帶剛的「積富星」，重視複利沉澱、儲蓄與長線優質資產，不喜躁進短線；情緒低落時避免報復性消費或聽信耳語投資。",
    relation: "在親密關係中溫柔體貼、重家庭氛圍與情緒細膩度；遇到委屈容易藏在心裡暗自扣分，主動溫和溝通比冷處理更能維繫親密。",
    moveHealth: "在外給人溫文有禮、質感出眾的印象，適合夜間靜心創作或跨國遠距協作；體質上留意內分泌節律、視力疲勞與情緒性失眠。",
  },
  貪狼: {
    self: "才藝多元、企圖心與生命張力十足，學習上手極快且天生懂得如何吸引目光；最大課題是聚焦主航道，避免因同時開太多戰線而分散戰果。",
    career: "頂級商業開拓、流量內容、品牌行銷、文創娛樂、顧問銷售與新興趨勢賽道的爆發型選手，越需要創意與人際破冰的場域越能發光。",
    wealth: "偏財、商機與跨界變現嗅覺極強，常能從人脈與趨勢中嗅出別人沒看見的紅利；切忌在貪快心態下追高高風險標的，見好能收才是真贏家。",
    relation: "個人魅力與社交磁場極強，互動有趣不沉悶、重視生活情調；建立清楚的情感邊界與長期承諾感，能把桃花人緣轉化為長久助力。",
    moveHealth: "在外人氣旺、適應新環境能力一流，很適合靠社交與舞台打開局面；養生需節制熬夜應酬與過度消耗腎氣與肝膽元氣。",
  },
  巨門: {
    self: "洞察力銳利、不輕信表面說辭，習慣追根究柢把邏輯查到水落石出；修鍊重點在於「看透不說破」，把批判力轉化為建設性洞見。",
    career: "天生「以口與研究立業」：顧問、講師、律師、研究員、評論媒體、談判專家與深耕型技術架構師，越需要深度剖析的專業越吃香。",
    wealth: "財源來自專業詮釋、知識產品、顧問諮詢與資訊差套利，屬於愈專業愈值錢的曲線；合約與報價宜條文清楚，避開口頭承諾惹是非。",
    relation: "對伴侶與夥伴要求坦誠一致，對敷衍與雙標極度敏感；爭執時放慢語速、就事論事而不翻舊帳，關係信任度會大幅躍升。",
    moveHealth: "在外憑專業觀點與表達力容易一鳴驚人，也易招忌議，守住事實證據即無懼流言；健康面留意喉嚨呼吸、腸胃與多慮耗神。",
  },
  天相: {
    self: "講求公平體面、重承諾與禮節，天生具備極佳的協調力與同理分寸，是團隊與朋友圈最信任的公道伯與左右手。",
    career: "適合高階幕僚、營運總監、法務審核、品牌公關、跨部門協調與專業服務業，能把不同立場的資源整合到同一張藍圖上。",
    wealth: "收入重視穩定透明與長期信用背書，善於幫人也幫自己守住體面生活；切忌替人作保或礙於人情接下條件不對等的合作。",
    relation: "重視儀態質感與互相尊重，喜歡斯文得體、價值觀契合的對象；避免因過度顧全大局而壓抑自己真正的需求。",
    moveHealth: "在外形象端莊親切、極具親和力與信任感，容易成為組織門面；體質留意皮膚過敏、泌尿代謝與長期替人分憂的身心疲勞。",
  },
  天梁: {
    self: "自帶長者風範與原則感，重道義、喜照顧弱勢並擅長在危機中冷靜收尾，逢凶化吉的韌性極強；留意別因愛說教而拉開距離。",
    career: "極利醫療健康、教育傳承、稽核風控、法政公職、資深顧問與家族／機構治理，愈到中後期經驗越值錢，口碑護城河深厚。",
    wealth: "不走偏門暴衝路線，而是靠專業威信、資歷累積與長輩／體系庇蔭穩健聚財；理財重視防禦安全墊，忌貪高息誘惑。",
    relation: "在關係中習慣扮演守護者與問題解決者，給人濃厚安全感；適度展現柔軟與被照顧的需求，會讓伴侶更有參與感。",
    moveHealth: "外出與跨界易遇資深前輩提攜，也常在關鍵關頭轉危為安；體質留意脾胃保養與過度操心他人事務導致的慢性疲憊。",
  },
  七殺: {
    self: "獨立剛毅、魄力十足且不怕直面逆境，屬於「遇強則強、說幹就幹」的開疆闢土型人格；學會為衝刺預留緩衝與策略耐心，格局更上層樓。",
    career: "非常適合創業破局、業務攻堅、危機重整、前線技術開拓與高競爭賽道，在沒有現成劇本的戰場反而最能殺出重圍。",
    wealth: "賺錢講求效率與階段突破，敢於為高成長機會承擔合理波動；務必建立分批止盈與強制留存機制，避免大起大落。",
    relation: "感情愛憎分明、講求忠誠與獨立空間，不喜歡黏膩與拐彎抹角；高壓時期記得把職場銳氣留在門外，關係會更溫潤。",
    moveHealth: "天生帶強烈外拓動能，常因遠行、跳槽或跨界迎來轉捩點；健康與出行留意筋骨外傷、操勞透支與急躁上火。",
  },
  破軍: {
    self: "天生革新者，不滿現狀、勇於推翻舊規則開創新局，生命軌跡往往以「先破後立」完成跳級成長；切忌為變而變，先留退路再大改。",
    career: "最適合從 0 到 1 打造新產品、組織轉型、跨界顛覆、創意設計與前沿科技，在僵化體制裡會憋屈，在革新舞台則是王牌。",
    wealth: "財運呈現明顯波段跳躍，敢投資未來也花錢爽快；理財核心在於「先鎖定核心儲蓄、再用可控比例博成長」，避免週轉吃緊。",
    relation: "對關係追求真實鮮活與共同成長，討厭一成不變的敷衍相處；遇摩擦時別一時衝動說決絕話，冷靜一晚再談常能化險為夷。",
    moveHealth: "愈願意走出舊環境、擁抱新市場愈容易遇到重大翻身機遇；身心留意作息不規律、消耗過快與突發性疲勞反撲。",
  },
};

export interface DualStarComboCanon {
  stars: [string, string];
  title: string;
  synergy: string;
  watchout: string;
}

/** 24 Canonical ZiWei Same-Palace Dual-Star Combinations (中州派六十星系核心雙星組合) */
export const ZIWEI_DUAL_STAR_COMBOS: DualStarComboCanon[] = [
  { stars: ["紫微", "天府"], title: "紫府同宮・帝庫相承", synergy: "統御格局與穩健守成兼具，資源調度能力強，既能定方向也能守住基本盤。", watchout: "雙土偏穩重，須防過於保守或自視過高；見輔弼祿馬則格局大開。" },
  { stars: ["紫微", "貪狼"], title: "紫貪同宮・權魅雙棲", synergy: "威望氣場融合社交魅力與多元才藝，跨界整合與商業破冰能力極強。", watchout: "桃花與物慾張力並存，須聚焦核心專業防精力分散（古稱桃花犯主，見空曜反成清貴才藝）。" },
  { stars: ["紫微", "天相"], title: "紫相同宮・君臣得體", synergy: "領導威信結合協調分寸與公信力，極擅長組織治理與建立高信任品牌。", watchout: "較在意旁人評價與面子，遇煞星時防優柔或替人扛下不屬於自己的責任。" },
  { stars: ["紫微", "七殺"], title: "紫殺同宮・化殺為權", synergy: "帝座收服將星銳氣，化衝動為精準開創魄力，逆境扛壓與開疆拓土力一流。", watchout: "企圖心極高、對團隊要求嚴格，須注意軟性溝通與節奏休整。" },
  { stars: ["紫微", "破軍"], title: "紫破同宮・破舊立新", synergy: "以全局視野主導結構革新，敢於在關鍵時刻推翻低效舊制、建立新秩序。", watchout: "決策波動幅度大，推動大變革前務必備妥資金與團隊承接方案。" },
  { stars: ["天機", "太陰"], title: "機陰同宮・智美兼修", synergy: "敏捷策略思維結合細膩美感與長期耐性，極適合企劃、設計、資產分析與幕僚。", watchout: "內心戲與思慮偏多，面對關鍵抉擇宜設定截止時間果斷落地。" },
  { stars: ["天機", "巨門"], title: "機巨同宮・謀略論辯", synergy: "邏輯拆解力與犀利語言說服力加乘，在顧問、法務、研究與媒體領域戰力驚人。", watchout: "防過於辯才無礙而顯鋒芒畢露，先建立共識再提出尖銳修正建議。" },
  { stars: ["天機", "天梁"], title: "機梁同宮・善蔭善謀", synergy: "精密企劃結合原則風控與長遠眼光，是頂級策略顧問、醫療教育與治理人才。", watchout: "有時思考過度審慎或帶說教味，適度擁抱小步快跑試錯會更靈活。" },
  { stars: ["太陽", "太陰"], title: "日月同宮・陰陽並照", synergy: "同時兼具外向開拓的號召力與內斂細膩的洞察力，動靜皆宜、跨文化適應強。", watchout: "內在常有「想衝鋒又想求穩」的拉扯感，先定階段主軸可大幅減少內耗。" },
  { stars: ["太陽", "巨門"], title: "巨日同宮・光解暗星", synergy: "陽光照散巨門疑慮，轉化為公開影響力、跨國談判與權威發聲的強大格局。", watchout: "名氣大易受放大鏡檢視，務必言行一致並守住專業證據鏈。" },
  { stars: ["太陽", "天梁"], title: "陽梁同宮・清貴名望", synergy: "博愛承擔結合原則公信力，極利學術研究、專業證照、公眾聲望與顧問權威。", watchout: "偏向先名後利、重原則勝過短期小利，善用專業口碑變現最穩。" },
  { stars: ["武曲", "天府"], title: "武府同宮・財庫雙全", synergy: "賺錢執行力與資產守成力完美閉環，是最具長期複利與企業家底盤的財富組合。", watchout: "作風偏務實謹慎，偶爾需在關係與生活中多留柔軟與彈性。" },
  { stars: ["武曲", "貪狼"], title: "武貪同宮・大器晚成", synergy: "硬核執行力加上靈活商機與社交手腕，中後期常能迎來爆發式事業與財富躍升。", watchout: "早年宜沉潛打底練真功夫，忌急功近利追求一夜暴富。" },
  { stars: ["武曲", "天相"], title: "武相同宮・實務信譽", synergy: "果斷執行配合條理制度與信用口碑，在金融合規、營運管理與專業服務極受重用。", watchout: "切忌過於硬邦邦照章辦事，保留適度人情溫度能讓合作更順。" },
  { stars: ["武曲", "七殺"], title: "武殺同宮・鋼鐵執行", synergy: "極致效率與抗壓膽識，敢於接下最棘手的攻堅任務並用結果說話。", watchout: "剛性過強易與人正面硬碰或過度操勞，務必做好身體與風險緩衝。" },
  { stars: ["武曲", "破軍"], title: "武破同宮・實戰破局", synergy: "以務實技術與硬實力打破舊市場格局，擅長從無到有殺出新商業模式。", watchout: "現金流與合作節奏易大進大出，任何重資產投入前先控好槓桿。" },
  { stars: ["天同", "太陰"], title: "同陰同宮・溫潤清福", synergy: "極佳美感品味、親和力與細膩共情力，人緣佳且適合美學、內容、療癒與慢積富。", watchout: "遇安逸環境易放慢腳步，給自己安排明確作品里程碑能激發驚人潛力。" },
  { stars: ["天同", "巨門"], title: "同巨同宮・柔言解結", synergy: "溫和親和力中和巨門銳氣，擅長用有溫度的方式把複雜道理講透，極利溝通與教學。", watchout: "內心容易因他人評價產生隱形委屈，學會區分「事的意見」與「人的否定」。" },
  { stars: ["天同", "天梁"], title: "同梁同宮・福蔭安穩", synergy: "圓融福氣結合原則庇蔭，遇變故常能逢凶化吉，適合長青體系、教育顧問與助人專業。", watchout: "處事偏溫和保守，面對重大機會時要敢於替自己爭取應得位置。" },
  { stars: ["廉貞", "天府"], title: "廉府同宮・精明穩健", synergy: "高階博弈洞察力配上厚實財庫底氣，既懂得精明籌劃又能把風險鎖在安全線內。", watchout: "對自我與合作夥伴標準偏高，授權時給足信任空間可讓團隊發揮更大戰力。" },
  { stars: ["廉貞", "貪狼"], title: "廉貪同宮・雙星魅力", synergy: "極具藝術美感、跨界創造力與高階公關張力，在品牌、娛樂、設計與頂級業務極具鋒芒。", watchout: "情緒與慾望驅動力強，守住合約邊界與情感自律就能化桃花為大貴人。" },
  { stars: ["廉貞", "天相"], title: "廉相同宮・法度分明", synergy: "精準細節控管結合公允協調力，擅長法務、品牌治理、高端客戶關係與制度建設。", watchout: "對原則與面子較敏感，遇到溝通誤會宜即時攤開說清楚。" },
  { stars: ["廉貞", "七殺"], title: "廉殺同宮・積富戰將", synergy: "精明策略搭配雷霆執行力，古稱「路上埋屍／雄宿乾元」，廟旺得輔能成就極高專業戰績。", watchout: "鋒芒與壓力指數高，出行安全、情緒煞車與合約風控是必守三道防線。" },
  { stars: ["廉貞", "破軍"], title: "廉破同宮・銳意革新", synergy: "強烈突破慾望結合對趨勢細節的敏感度，善於在動盪期重組資源、另闢蹊徑。", watchout: "容易因不耐煩而提前掀桌，做重大異動前先確認替代方案已落袋。" },
];

const BENEFIC_STARS = new Set(["左輔", "右弼", "文昌", "文曲", "天魁", "天鉞", "祿存", "天馬"]);
const MALEFIC_STARS = new Set(["擎羊", "陀羅", "火星", "鈴星", "地空", "地劫"]);

export function formatZiWeiPalaceName(name: string): string {
  const clean = (name || "").trim();
  if (!clean) return "命宮";
  return clean.endsWith("宮") ? clean : `${clean}宮`;
}

/**
 * Reliable palace lookup matching both iztro short names ("官祿", "僕役") and full names ("官祿宮", "交友宮").
 */
export function findZiWeiPalace(
  palaces: ZiWeiPalaceView[],
  targetName: string
): ZiWeiPalaceView {
  const targetShort = targetName.replace(/宮$/, "");
  const aliases =
    targetShort === "僕役" || targetShort === "交友" || targetShort === "奴僕"
      ? ["僕役", "交友", "奴僕"]
      : [targetShort];
  return (
    palaces.find((p) => aliases.includes(p.name.replace(/宮$/, ""))) ||
    palaces[0]
  );
}

export function palaceToDomain(palaceName: string): ZiWeiDomainKey {
  const norm = palaceName.endsWith("宮") ? palaceName : `${palaceName}宮`;
  if (norm === "命宮" || norm === "福德宮") return "self";
  if (norm === "官祿宮" || norm === "父母宮") return "career";
  if (norm === "財帛宮" || norm === "田宅宮") return "wealth";
  if (norm === "遷移宮" || norm === "疾厄宮") return "moveHealth";
  return "relation";
}

export function getStarContextualReading(starName: string, palaceName: string): string | null {
  const prof = ZIWEI_STAR_DOMAIN_DB[starName];
  if (!prof) return null;
  return prof[palaceToDomain(palaceName)];
}

export function matchDualStarCombo(majorStarNames: string[]): DualStarComboCanon | null {
  if (majorStarNames.length < 2) return null;
  const set = new Set(majorStarNames);
  for (const combo of ZIWEI_DUAL_STAR_COMBOS) {
    if (set.has(combo.stars[0]) && set.has(combo.stars[1])) {
      return combo;
    }
  }
  return null;
}

export interface BrightnessPlainInfo {
  short: string;
  plain: string;
  tone: "jade" | "gold" | "cinnabar";
}

/** 7-tier ZiWei Star Brightness Plain Translator (廟旺得利平不陷白話對照) */
export function explainBrightnessPlain(brightness?: string): BrightnessPlainInfo | null {
  switch (brightness) {
    case "廟":
      return { short: "最強主場", plain: "處於能量最飽滿的「廟」位，優點自然發揮、貴人與舞台感最強", tone: "jade" };
    case "旺":
      return { short: "順風發揮", plain: "處於「旺」位，表現亮眼順手，推進大事容易見成效", tone: "jade" };
    case "得":
      return { short: "穩健適得", plain: "處於「得」位，實力紮實穩健、細水長流不浮誇", tone: "gold" };
    case "利":
      return { short: "平實耐用", plain: "處於「利」位，正常發揮具實用價值，靠累積越磨越亮", tone: "gold" };
    case "平":
      return { short: "中性待發", plain: "處於「平」位，表現看三方輔星與大運引動，可塑性高", tone: "gold" };
    case "不":
      return { short: "先磨後亮", plain: "處於「不得地」位，前期較需要花心力摸索，靠經驗累積後照樣能做出成績", tone: "cinnabar" };
    case "陷":
      return { short: "修煉轉化", plain: "處於「落陷」位，不是不好而是考驗較多——切忌硬拚，用制度、方法與借力最容易反敗為勝", tone: "cinnabar" };
    default:
      return null;
  }
}

const PALACE_PLAIN_LEAD: Record<string, string> = {
  命宮: "講到你天生的底層個性與處事風格：",
  兄弟宮: "看你手邊的現金安全墊，以及和手足、平輩核心夥伴的合作默契：",
  夫妻宮: "在親密關係、伴侶相處與深度合作模式上：",
  子女宮: "面對晚輩、帶團隊、創意輸出與外部合夥投資：",
  財帛宮: "說到你的賺錢打法、理財習慣與現金流節奏：",
  疾厄宮: "從你的身體訊號、抗壓體質與隱性疲勞點來看：",
  遷移宮: "你給外界的第一印象、出外發展與跨界遇貴人的機緣：",
  僕役宮: "在朋友圈層、客戶受眾與人脈社群互動上：",
  官祿宮: "放到職場定位、事業賽道與工作發揮方式來看：",
  田宅宮: "看你的資產存量（守財庫）、居住環境與家庭根基：",
  福德宮: "走進你的內心世界、情緒恢復力與精神幸福感：",
  父母宮: "在面對主管長輩、官方規則與重要文書合約時：",
};

const PALACE_ACTION_MATRIX: Record<string, { steady: string; caution: string }> = {
  命宮: {
    steady: "善用本命核心主星的鮮明辨識度，鎖定一條能長期複利的賽道累積代表作，不必迎合所有人的期待。",
    caution: "先把作息與情緒邊界顧穩，遇壓力把大問題拆成小步驟驗證，別拿別人的時區逼迫自己。",
  },
  兄弟宮: {
    steady: "多經營實力相當的平輩盟友與同業圈，這批人脈未來很容易幫你串起實質資金與專案資源。",
    caution: "與親友或同輩涉及金錢週轉、合夥分帳時務必白紙黑字，留好個人獨立備用金最安心。",
  },
  夫妻宮: {
    steady: "把重心放在「日常高品質對話與彼此欣賞」，穩定的伴侶或核心合夥人會直接幫你拉高事業專注度。",
    caution: "意見不合時先安撫情緒再談對錯，避免把工作壓力或急躁語氣帶進親密互動裡。",
  },
  子女宮: {
    steady: "適合投入創意作品、教學傳承、帶小團隊或輕資產副業合作，把你的經驗轉化成會自己成長的成果。",
    caution: "凡涉及合夥出資或外部專案，先採小額試水溫並設好退出機制，別一次投入過高比例資金。",
  },
  財帛宮: {
    steady: "把最擅長的賺錢方式「產品化與固定流程化」，讓專業口碑替你帶來穩定現金流與複利。",
    caution: "採「先存下安全墊、再配成長資金」雙帳戶紀律，避開一時衝動加碼或資訊不透明的高波動標的。",
  },
  疾厄宮: {
    steady: "維持規律運動與穩定睡眠節奏，把好體力當作長期專注力與決策清晰度的底盤投資。",
    caution: "這宮已亮起疲勞提醒——把健檢、減法日程與真正放空的休息排進行事曆，別硬撐到身體抗議。",
  },
  遷移宮: {
    steady: "別悶在熟悉小圈子裡！多參與外部交流、跨區合作或公開分享作品，你的大貴人常藏在外面。",
    caution: "出差、換環境或公開發表前多做一次細節備案，低調準備充足、臨場就能穩穩得分。",
  },
  僕役宮: {
    steady: "用心深耕對你有高度信任的核心客戶與優質人脈名單，長期轉介紹與口碑紅利會越滾越大。",
    caution: "交友與商業合作採取「寧缺勿濫」原則，重要承諾一律留書面紀錄，別單靠人情口頭拍胸脯。",
  },
  官祿宮: {
    steady: "主動爭取能展現核心優勢的主導型專案，結合三方資源把階段成果放大成業界看得見的實績。",
    caution: "職場推進重在留存交付證據、講清權責與階段驗收，用硬實力化解競爭與流言干擾。",
  },
  田宅宮: {
    steady: "重視居家空間質感與長期存量累積，把階段盈餘逐步轉成穩健資產與讓家人安心的生活根基。",
    caution: "涉及房產、裝修、大額固定支出或家庭財務安排時，先拉高安全邊際並多與家人充分溝通。",
  },
  福德宮: {
    steady: "保留固定的閱讀、旅行或獨處充電時間，你的好靈感與關鍵財富直覺往往在心境放鬆時冒出來。",
    caution: "發現腦袋開始反覆內耗時，把擔憂寫下來挑一件 10 分鐘能做完的小事立刻行動，切斷空轉焦慮。",
  },
  父母宮: {
    steady: "善用正式管道、前輩經驗與專業證照背書，定期向關鍵導師或主管請益能幫你少走幾年彎路。",
    caution: "處理合約條款、法規申報或對上匯報時務必逐條複核，溝通只講事實與方案不帶情緒。",
  },
};

export interface PalaceAuxStarItem {
  name: string;
  brightness?: string;
  mutagen?: string;
  group: "benefic" | "malefic" | "adjective";
  plainNote: string;
}

export interface PalaceSynthesisReport {
  headline: string;
  tone: "jade" | "gold" | "cinnabar" | "indigo";
  plainSummary: string;
  dualStar: DualStarComboCanon | null;
  clamps: { label: string; isPositive: boolean }[];
  beneficList: string[];
  maleficList: string[];
  nativeBenefics: PalaceAuxStarItem[];
  nativeMalefics: PalaceAuxStarItem[];
  nativeAdjectives: PalaceAuxStarItem[];
  strengths: string[];
  watchouts: string[];
  actionCue: string;
}

function describeAuxStarPlain(name: string, brightness?: string): string {
  const isBright = brightness === "廟" || brightness === "旺";
  switch (name) {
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
        : "剛猛突擊煞：行動快但性子急，切忌一時衝動硬碰硬或操勞外傷";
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
      return "創意空曜：想法獨特跳脫框架，理財與合作記得保留安全備用金";
    case "地劫":
      return "波動革新曜：抗壓轉型力強但易有突發花費，事前控好風險上限最省心";
    default:
      return "";
  }
}

/**
 * Evidence-Weighted Palace Synthesizer (同宮 × 亮度 × 三方四正吉煞 × 前後夾宮 × 四化 × 12宮白話直譯)
 */
export function synthesizePalaceReading(
  palaces: ZiWeiPalaceView[],
  palaceIndex: number
): PalaceSynthesisReport {
  const p = palaces[palaceIndex] || palaces[0];
  const prevP = palaces[(p.index + 11) % 12];
  const nextP = palaces[(p.index + 1) % 12];
  const palFull = formatZiWeiPalaceName(p.name);

  const majorNames = p.majorStars.map((s) => s.name);
  const dualStar = matchDualStarCombo(majorNames);

  // Classify THIS palace's native auxiliary, malefic & adjective stars accurately
  const nativeBenefics: PalaceAuxStarItem[] = [];
  const nativeMalefics: PalaceAuxStarItem[] = [];
  const nativeAdjectives: PalaceAuxStarItem[] = [];

  for (const ms of p.minorStars) {
    if (BENEFIC_STARS.has(ms.name)) {
      nativeBenefics.push({
        name: ms.name,
        brightness: ms.brightness,
        mutagen: ms.mutagen,
        group: "benefic",
        plainNote: describeAuxStarPlain(ms.name, ms.brightness),
      });
    } else if (MALEFIC_STARS.has(ms.name)) {
      nativeMalefics.push({
        name: ms.name,
        brightness: ms.brightness,
        mutagen: ms.mutagen,
        group: "malefic",
        plainNote: describeAuxStarPlain(ms.name, ms.brightness),
      });
    }
  }
  const seenAdj = new Set<string>();
  for (const adj of p.adjectiveStars) {
    if (seenAdj.has(adj)) continue;
    seenAdj.add(adj);
    nativeAdjectives.push({
      name: adj,
      group: "adjective",
      plainNote: describeAuxStarPlain(adj),
    });
  }

  // Collect 三方四正吉煞與四化
  const beneficSet = new Set<string>();
  const maleficSet = new Set<string>();
  for (const idx of p.sanFangIndices) {
    const sp = palaces[idx];
    if (!sp) continue;
    for (const s of [...sp.majorStars.filter((m) => !m.borrowed), ...sp.minorStars]) {
      if (BENEFIC_STARS.has(s.name)) beneficSet.add(s.name);
      if (MALEFIC_STARS.has(s.name)) maleficSet.add(s.name);
    }
    for (const adj of sp.adjectiveStars) {
      if (BENEFIC_STARS.has(adj)) beneficSet.add(adj);
      if (MALEFIC_STARS.has(adj)) maleficSet.add(adj);
    }
  }

  // Detect Neighboring Clamps (夾宮結構: 前一宮與後一宮分持成對星曜)
  const prevStars = new Set([
    ...prevP.majorStars.filter((s) => !s.borrowed).map((s) => s.name),
    ...prevP.minorStars.map((s) => s.name),
    ...prevP.adjectiveStars,
  ]);
  const nextStars = new Set([
    ...nextP.majorStars.filter((s) => !s.borrowed).map((s) => s.name),
    ...nextP.minorStars.map((s) => s.name),
    ...nextP.adjectiveStars,
  ]);
  const hasPairClamp = (a: string, b: string) =>
    (prevStars.has(a) && nextStars.has(b)) || (prevStars.has(b) && nextStars.has(a));

  const clamps: { label: string; isPositive: boolean }[] = [];
  if (hasPairClamp("左輔", "右弼")) clamps.push({ label: "左右夾宮（得助力）", isPositive: true });
  if (hasPairClamp("文昌", "文曲")) clamps.push({ label: "昌曲夾宮（才名助）", isPositive: true });
  if (hasPairClamp("天魁", "天鉞")) clamps.push({ label: "魁鉞夾宮（貴人扶）", isPositive: true });
  if (hasPairClamp("擎羊", "陀羅")) clamps.push({ label: "羊陀夾宮（進退受掣）", isPositive: false });
  if (hasPairClamp("火星", "鈴星")) clamps.push({ label: "火鈴夾宮（急躁波動）", isPositive: false });
  if (hasPairClamp("地空", "地劫")) clamps.push({ label: "空劫夾宮（資源漏耗）", isPositive: false });

  const brightStars = p.majorStars.filter((s) => s.brightness === "廟" || s.brightness === "旺");
  const dimStars = p.majorStars.filter((s) => s.brightness === "不" || s.brightness === "陷");
  const brightMalefics = nativeMalefics.filter((s) => s.brightness === "廟" || s.brightness === "旺");
  const harshMalefics = nativeMalefics.filter((s) => s.brightness !== "廟" && s.brightness !== "旺");
  const nativeJi = [...p.majorStars.filter((s) => !s.borrowed), ...p.minorStars].find(
    (s) => s.mutagen === "忌"
  );
  const nativeLu = [...p.majorStars.filter((s) => !s.borrowed), ...p.minorStars].find(
    (s) => s.mutagen === "祿"
  );

  // Build Warm Plain-Language One-Paragraph Takeaway (12-palace tailored!)
  const lead = PALACE_PLAIN_LEAD[palFull] || `就${palFull}的整體表現來看：`;
  const starPlainClause = p.isEmptyPalace
    ? `這宮沒有原生主星（俗稱空宮），會借對宮【${formatZiWeiPalaceName(p.borrowedFrom || "對宮")}】的「${majorNames.join("、")}」約七成特質來運作，最大特色是彈性極大、非常吃環境與同行夥伴。`
    : brightStars.length > 0
    ? `由【${majorNames.join("＋")}】坐鎮且主星落在廟旺好位置，代表你在這塊天生順手、底氣足。`
    : dimStars.length > 0
    ? `由【${majorNames.join("＋")}】坐鎮，主星亮度偏柔，屬於「前期多磨練、越熟練越能倒吃甘蔗」的成長型結構。`
    : `由【${majorNames.join("＋")}】穩定坐鎮，整體表現紮實耐跑，只要方向對就能穩穩累積成果。`;

  const auxClauses: string[] = [];
  if (nativeBenefics.length > 0) {
    auxClauses.push(
      `本宮自帶【${nativeBenefics.map((b) => b.name).join("、")}】加分，關鍵時刻特別容易有貴人、好方法或資源幫襯`
    );
  }
  if (brightMalefics.length > 0) {
    auxClauses.push(
      `雖然見【${brightMalefics.map((m) => `${m.name}(${m.brightness})`).join("、")}】，但落在廟旺位反而能化阻力為魄力與抗壓狠勁`
    );
  } else if (harshMalefics.length > 0) {
    auxClauses.push(
      `本宮同見【${harshMalefics.map((m) => m.name).join("、")}】，白話提醒就是「這裡節奏容易起伏或暗耗，慢半拍確認細節比硬衝省事」`
    );
  }
  if (nativeLu) {
    auxClauses.push(`加上生年【${nativeLu.name}化祿】坐守，投入努力較容易看到正向回報`);
  }
  if (nativeJi) {
    auxClauses.push(`加上生年【${nativeJi.name}化忌】落在這宮，代表你對這件事特別上心放不下，學會適度鬆手反而更順`);
  }

  const plainSummary = `${lead}${starPlainClause}${auxClauses.length > 0 ? auxClauses.join("；") + "。" : ""}`;

  // Build balanced Strengths & Watchouts (never generic boilerplate!)
  const strengths: string[] = [];
  const watchouts: string[] = [];

  if (dualStar && !p.isEmptyPalace) {
    strengths.push(`同宮雙星【${dualStar.title}】：${dualStar.synergy}`);
    watchouts.push(`雙星平衡提醒：${dualStar.watchout}`);
  }
  if (brightStars.length > 0 && !p.isEmptyPalace) {
    strengths.push(
      `${brightStars.map((s) => `${s.name}(${s.brightness})`).join("、")} 處於廟旺高位，本宮星力展現充分、主導性與成事底氣足。`
    );
  }
  if (beneficSet.size > 0) {
    strengths.push(
      `三方四正會入吉輔【${[...beneficSet].join("、")}】，在關鍵時刻較易獲得貴人、工具方法或制度資源支撐。`
    );
  }
  if (dualStar && p.isEmptyPalace) {
    strengths.push(`借入對宮【${dualStar.title}】七成特質：${dualStar.synergy}`);
  }
  if (brightMalefics.length > 0) {
    strengths.push(
      `本宮煞曜【${brightMalefics.map((m) => `${m.name}(${m.brightness})`).join("、")}】處於廟旺受控狀態，在競爭與高壓環境反能激發攻堅韌性。`
    );
  }
  if (nativeLu) {
    strengths.push(`本宮直坐生年【${nativeLu.name}化祿】，自帶資源磁場與正向回報循環。`);
  }
  for (const cl of clamps.filter((c) => c.isPositive)) {
    strengths.push(`前後鄰宮形成【${cl.label}】，周邊環境結構對此宮提供隱性加分。`);
  }

  if (p.isEmptyPalace) {
    watchouts.push(
      `本宮無正曜（借對宮【${formatZiWeiPalaceName(p.borrowedFrom || "對宮")}】星群 70% 能量），受環境、同行者與運限流年牽動幅度大，宜慎選圈層。`
    );
  }
  if (dimStars.length > 0 && !p.isEmptyPalace) {
    watchouts.push(
      `${dimStars.map((s) => `${s.name}(${s.brightness})`).join("、")} 亮度偏弱，前期較需要花心力打底，用對方法與耐心就能倒吃甘蔗。`
    );
  }
  if (maleficSet.size > 0) {
    watchouts.push(
      `三方四正見煞曜【${[...maleficSet].join("、")}】，推動過程較易有突發插曲、競爭摩擦或情緒起伏，切忌一時衝動硬碰硬。`
    );
  }
  if (nativeJi) {
    watchouts.push(
      `本宮見生年【${nativeJi.name}化忌】，對此領域極為在意執著，愈怕失去愈容易用力過猛，宜設停損線並學會適度放手。`
    );
  }
  for (const cl of clamps.filter((c) => !c.isPositive)) {
    watchouts.push(`前後鄰宮構成【${cl.label}】，外界條件易形成擠壓感，重大決策需預留安全緩衝。`);
  }

  if (strengths.length === 0) {
    strengths.push("本宮結構平實無過多躁動，只要按部就班深耕核心節奏，反而能避開無謂波動。");
  }
  if (watchouts.length === 0) {
    watchouts.push("本宮三方煞忌牽制較輕，留意在大限或流年煞忌疊入時再同步提高風控標準即可。");
  }

  // Tone & Headline (counting bright malefics more gently than harsh malefics!)
  const posScore =
    brightStars.length * 2 +
    beneficSet.size +
    (nativeLu ? 2 : 0) +
    (brightMalefics.length > 0 ? 1 : 0) +
    clamps.filter((c) => c.isPositive).length * 2;
  const negScore =
    dimStars.length * 2 +
    harshMalefics.length * 1.5 +
    Math.max(0, maleficSet.size - brightMalefics.length) +
    (nativeJi ? 2 : 0) +
    (p.isEmptyPalace ? 1 : 0) +
    clamps.filter((c) => !c.isPositive).length * 2;

  let headline = "星性平衡・穩健深耕";
  let tone: "jade" | "gold" | "cinnabar" | "indigo" = "gold";
  if (posScore >= negScore + 3) {
    headline = dualStar && !p.isEmptyPalace ? `${dualStar.title}・吉輔相拱` : "星旺會吉・順勢放大";
    tone = "jade";
  } else if (negScore >= posScore + 3) {
    headline = nativeJi || harshMalefics.length >= 1 || maleficSet.size >= 2 ? "煞忌考驗・先守後攻" : "借力修煉・穩步轉化";
    tone = "cinnabar";
  } else if (p.isEmptyPalace) {
    headline = "空宮借星・以境造局";
    tone = "indigo";
  } else if (maleficSet.size > 0 && beneficSet.size > 0) {
    headline = "吉煞並見・磨礪成器";
    tone = "gold";
  }

  const palActions = PALACE_ACTION_MATRIX[palFull] || PALACE_ACTION_MATRIX["命宮"];
  const actionCue = negScore > posScore || nativeJi || harshMalefics.length > 0 ? palActions.caution : palActions.steady;

  return {
    headline,
    tone,
    plainSummary,
    dualStar,
    clamps,
    beneficList: [...beneficSet],
    maleficList: [...maleficSet],
    nativeBenefics,
    nativeMalefics,
    nativeAdjectives,
    strengths: strengths.slice(0, 3),
    watchouts: watchouts.slice(0, 3),
    actionCue,
  };
}

export interface ZiWeiLifeArenaDossier {
  id: string;
  label: string;
  palaceName: string;
  palaceIndex: number;
  starsLabel: string;
  headline: string;
  tone: "jade" | "gold" | "cinnabar" | "indigo";
  summary: string;
  strength: string;
  watchout: string;
  action: string;
}

/**
 * 6-Domain Life Synthesis Dossier (Inspired by strawberrynine/ZiWeiDouShu-Master 6 Frameworks)
 */
export function buildZiWeiSixDomains(ziwei: ZiWeiResult): ZiWeiLifeArenaDossier[] {
  const specs = [
    { id: "career", label: "事業職涯", target: "官祿宮" },
    { id: "wealth", label: "財富現金流", target: "財帛宮" },
    { id: "love", label: "感情伴侶", target: "夫妻宮" },
    { id: "migration", label: "外拓貴人", target: "遷移宮" },
    { id: "mind", label: "福德身心", target: "福德宮" },
    { id: "assets", label: "田宅根基", target: "田宅宮" },
  ];

  return specs.map((sp) => {
    const p =
      ziwei.palaces.find((x) => (x.name.endsWith("宮") ? x.name : `${x.name}宮`) === sp.target) ||
      ziwei.palaces[0];
    const syn = synthesizePalaceReading(ziwei.palaces, p.index);
    const primaryStar = p.majorStars[0];
    const contextual = primaryStar ? getStarContextualReading(primaryStar.name, p.name) : null;
    const fly = computeZiWeiFlyingSiHua(ziwei.palaces, sp.target, p.name, p.heavenlyStem);
    const luTrace = fly?.traces.find((t) => t.sihua === "化祿");
    const jiTrace = fly?.traces.find((t) => t.sihua === "化忌");

    const flySuffix =
      luTrace && jiTrace
        ? `宮干【${p.heavenlyStem}】化祿飛入${luTrace.targetPalaceShort}、化忌飛入${jiTrace.targetPalaceShort}${
            jiTrace.clashPalace ? `（沖${jiTrace.clashPalace}）` : ""
          }。`
        : "";

    return {
      id: sp.id,
      label: sp.label,
      palaceName: sp.target,
      palaceIndex: p.index,
      starsLabel:
        p.majorStars.map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}${s.borrowed ? "借" : ""}`).join("・") ||
        "空宮借星",
      headline: syn.headline,
      tone: syn.tone,
      summary: `${contextual || "本宮能量以三方會照為主。"}${flySuffix ? ` ${flySuffix}` : ""}`,
      strength: syn.strengths[0],
      watchout: syn.watchouts[0],
      action: syn.actionCue,
    };
  });
}

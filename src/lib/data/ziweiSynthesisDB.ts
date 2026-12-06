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

export interface PalaceSynthesisReport {
  headline: string;
  tone: "jade" | "gold" | "cinnabar" | "indigo";
  dualStar: DualStarComboCanon | null;
  clamps: { label: string; isPositive: boolean }[];
  beneficList: string[];
  maleficList: string[];
  strengths: string[];
  watchouts: string[];
  actionCue: string;
}

/**
 * Evidence-Weighted Palace Synthesizer (同宮 × 亮度 × 三方四正吉煞 × 前後夾宮 × 四化)
 */
export function synthesizePalaceReading(
  palaces: ZiWeiPalaceView[],
  palaceIndex: number
): PalaceSynthesisReport {
  const p = palaces[palaceIndex] || palaces[0];
  const prevP = palaces[(p.index + 11) % 12];
  const nextP = palaces[(p.index + 1) % 12];
  const domain = palaceToDomain(p.name);

  const majorNames = p.majorStars.map((s) => s.name);
  const dualStar = matchDualStarCombo(majorNames);

  // Collect 三方四正吉煞與四化
  const beneficSet = new Set<string>();
  const maleficSet = new Set<string>();
  const sfMutagens: string[] = [];
  for (const idx of p.sanFangIndices) {
    const sp = palaces[idx];
    if (!sp) continue;
    for (const s of [...sp.majorStars.filter((m) => !m.borrowed), ...sp.minorStars]) {
      if (BENEFIC_STARS.has(s.name)) beneficSet.add(s.name);
      if (MALEFIC_STARS.has(s.name)) maleficSet.add(s.name);
      if (s.mutagen) sfMutagens.push(`${s.name}化${s.mutagen}`);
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
  const nativeJi = [...p.majorStars.filter((s) => !s.borrowed), ...p.minorStars].find(
    (s) => s.mutagen === "忌"
  );
  const nativeLu = [...p.majorStars.filter((s) => !s.borrowed), ...p.minorStars].find(
    (s) => s.mutagen === "祿"
  );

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
  if (nativeLu) {
    strengths.push(`本宮直坐生年【${nativeLu.name}化祿】，自帶資源磁場與正向回報循環。`);
  }
  for (const cl of clamps.filter((c) => c.isPositive)) {
    strengths.push(`前後鄰宮形成【${cl.label}】，周邊環境結構對此宮提供隱性加分。`);
  }

  if (p.isEmptyPalace) {
    watchouts.push(
      `本宮無正曜（借對宮【${p.borrowedFrom}】星群 70% 能量），受環境、同行者與運限流年牽動幅度大，宜慎選圈層。`
    );
  }
  if (dimStars.length > 0 && !p.isEmptyPalace) {
    watchouts.push(
      `${dimStars.map((s) => `${s.name}(${s.brightness})`).join("、")} 亮度偏弱，本領域前期容易事倍功半，需靠後天方法與耐心累積轉化。`
    );
  }
  if (maleficSet.size > 0) {
    watchouts.push(
      `三方四正見煞曜【${[...maleficSet].join("、")}】，推動過程較易有突發阻滯、競爭摩擦或情緒起伏，切忌硬碰硬。`
    );
  }
  if (nativeJi) {
    watchouts.push(
      `本宮見生年【${nativeJi.name}化忌】，對此領域極為執著在意，愈怕失去愈容易用力過猛，宜設停損線並學會適度放手。`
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

  // Tone & Headline
  const posScore =
    brightStars.length * 2 +
    beneficSet.size +
    (nativeLu ? 2 : 0) +
    clamps.filter((c) => c.isPositive).length * 2;
  const negScore =
    dimStars.length * 2 +
    maleficSet.size +
    (nativeJi ? 2 : 0) +
    (p.isEmptyPalace ? 1 : 0) +
    clamps.filter((c) => !c.isPositive).length * 2;

  let headline = "星性平衡・穩健深耕";
  let tone: "jade" | "gold" | "cinnabar" | "indigo" = "gold";
  if (posScore >= negScore + 3) {
    headline = dualStar ? `${dualStar.title}・吉輔相拱` : "星旺會吉・順勢放大";
    tone = "jade";
  } else if (negScore >= posScore + 3) {
    headline = nativeJi || maleficSet.size >= 2 ? "煞忌考驗・先守後攻" : "借力修煉・穩步轉化";
    tone = "cinnabar";
  } else if (p.isEmptyPalace) {
    headline = "空宮借星・以境造局";
    tone = "indigo";
  } else if (maleficSet.size > 0 && beneficSet.size > 0) {
    headline = "吉煞並見・磨礪成器";
    tone = "gold";
  }

  const actionByDomain: Record<ZiWeiDomainKey, string> = {
    self:
      negScore > posScore
        ? "先穩住作息與情緒邊界，把焦慮拆成小步驟驗證，不跟別人的節奏攀比。"
        : "發揮本命核心主星的辨識度，挑一條最具複利的賽道長期累積代表作。",
    career:
      maleficSet.size >= 2
        ? "職場推進重在白紙黑字、留存交付證據與階段驗證，以實力化解競爭雜音。"
        : "主動承接能展現核心主星特質的關鍵專案，透過三方資源串聯放大影響力。",
    wealth:
      nativeJi || maleficSet.has("地空") || maleficSet.has("地劫")
        ? "現金流採取「先強制存下安全墊、再配置成長部位」策略，嚴控高波動槓桿。"
        : "把賺錢方式產品化與制度化，讓專業價值與長期資產配置形成正向複利。",
    relation:
      maleficSet.size >= 2 || nativeJi
        ? "互動先處理情緒再談對錯，合夥與重要關係務必事先對齊分工與底線共識。"
        : "善用本宮主星的真誠特質經營深度信任圈，優質夥伴將成為關鍵助推器。",
    moveHealth:
      p.name.includes("疾")
        ? "留意主星對應之身心耗損點，把規律睡眠、健檢與減壓當作高優先投資。"
        : "跨出熟悉舒適圈、善用跨區／線上舞台曝光，貴人機緣多藏在外部連結中。",
  };

  return {
    headline,
    tone,
    dualStar,
    clamps,
    beneficList: [...beneficSet],
    maleficList: [...maleficSet],
    strengths: strengths.slice(0, 3),
    watchouts: watchouts.slice(0, 3),
    actionCue: actionByDomain[domain],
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

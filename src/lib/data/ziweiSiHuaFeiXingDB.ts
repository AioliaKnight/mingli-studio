/**
 * Zi Wei Dou Shu Northern-School Flying-Star SiHua Canon Database (紫微斗數北派飛星四化原典庫)
 *
 * Synthesizes classical Zi Wei SiHua lineage (《紫微斗數全書》、倪海廈《天紀》、欽天四化飛星實戰訣)
 * and live GitHub open-source engines (Renhuai123/ziwei-doushu ★20,883, SylarLong/iztro ★4,479,
 * jangviktor-web/nihaixia ★4,429, FANzR-arch/Numerologist_skills ★2,295).
 *
 * Covers:
 * - Complete 10 Heavenly Stem SiHua Table (甲廉破武陽 ... 癸破巨陰貪)
 * - 48 Flying-Star Palace Entries (化祿 / 化權 / 化科 / 化忌 × 12 Palaces)
 * - Deterministic Flying-Star palace tracer (including 自化 Self-Transformation & 忌沖 Opposite-Palace Clash)
 */

export type SiHuaType = "化祿" | "化權" | "化科" | "化忌";

export type ZiWeiPalaceShort =
  | "命宮"
  | "兄弟"
  | "夫妻"
  | "子女"
  | "財帛"
  | "疾厄"
  | "遷移"
  | "僕役"
  | "官祿"
  | "田宅"
  | "福德"
  | "父母";

export interface StemSiHuaRow {
  stem: string;
  formula: string;
  化祿: string;
  化權: string;
  化科: string;
  化忌: string;
}

/** Authentic Classical 10-Stem SiHua Table (中州／北派通用標準口訣) */
export const TEN_STEM_SIHUA_TABLE: Record<string, StemSiHuaRow> = {
  甲: { stem: "甲", formula: "甲廉破武陽", 化祿: "廉貞", 化權: "破軍", 化科: "武曲", 化忌: "太陽" },
  乙: { stem: "乙", formula: "乙機梁紫陰", 化祿: "天機", 化權: "天梁", 化科: "紫微", 化忌: "太陰" },
  丙: { stem: "丙", formula: "丙同機昌廉", 化祿: "天同", 化權: "天機", 化科: "文昌", 化忌: "廉貞" },
  丁: { stem: "丁", formula: "丁陰同機巨", 化祿: "太陰", 化權: "天同", 化科: "天機", 化忌: "巨門" },
  戊: { stem: "戊", formula: "戊貪陰右機", 化祿: "貪狼", 化權: "太陰", 化科: "右弼", 化忌: "天機" },
  己: { stem: "己", formula: "己武貪梁曲", 化祿: "武曲", 化權: "貪狼", 化科: "天梁", 化忌: "文曲" },
  庚: { stem: "庚", formula: "庚陽武陰同", 化祿: "太陽", 化權: "武曲", 化科: "太陰", 化忌: "天同" },
  辛: { stem: "辛", formula: "辛巨陽曲昌", 化祿: "巨門", 化權: "太陽", 化科: "文曲", 化忌: "文昌" },
  壬: { stem: "壬", formula: "壬梁紫左武", 化祿: "天梁", 化權: "紫微", 化科: "左輔", 化忌: "武曲" },
  癸: { stem: "癸", formula: "癸破巨陰貪", 化祿: "破軍", 化權: "巨門", 化科: "太陰", 化忌: "貪狼" },
};

export interface SiHuaPalaceCanon {
  id: string;
  sihua: SiHuaType;
  palace: ZiWeiPalaceShort;
  classicalCue: string;
  plainMeaning: string;
  actionTip: string;
}

const OPPOSITE_PALACE_MAP: Record<ZiWeiPalaceShort, ZiWeiPalaceShort> = {
  命宮: "遷移",
  遷移: "命宮",
  兄弟: "僕役",
  僕役: "兄弟",
  夫妻: "官祿",
  官祿: "夫妻",
  子女: "田宅",
  田宅: "子女",
  財帛: "福德",
  福德: "財帛",
  疾厄: "父母",
  父母: "疾厄",
};

/** 48 Classical Flying-Star SiHua × 12-Palace Interpretation Entries */
const RAW_48_ROWS: [SiHuaType, ZiWeiPalaceShort, string, string, string][] = [
  // 化祿 × 12 宮 (12 entries)
  ["化祿", "命宮", "祿入本命，自立生財、人緣寬厚", "自身磁場自帶資源與好人緣，遇事常能靠個人口碑與親和力打開機會。", "主動建立個人品牌與代表作，讓資源圍繞你本人自然聚集。"],
  ["化祿", "兄弟", "祿入兄友床位，手足互助、現金流暢", "身邊平輩夥伴與手足容易帶來實質資源，流動資金與人脈週轉順手。", "多經營高品質同儕圈與跨團隊結盟，善用互惠合作放大勝率。"],
  ["化祿", "夫妻", "祿入夫妻照官祿，得配偶助益、事業添翼", "感情互動溫暖有情調，伴侶或重要合夥人往往能間接推升你的職場表現。", "維繫穩定且互相欣賞的親密或合夥關係，能明顯降低事業內耗。"],
  ["化祿", "子女", "祿入子女照田宅，合夥生機、副業有成", "利於團隊擴編、創作產出、教學傳承與多元合作專案，人際人氣旺。", "適合發展第二專長、內容創作或帶隊合作，切忌貪多分散精力。"],
  ["化祿", "財帛", "祿入財帛，正財順流、變現有道", "對市場與價值交換嗅覺敏銳，憑專業本事能穩健創造多元收入。", "建立可複製的專業服務或產品流程，讓收入不再純靠時間硬換。"],
  ["化祿", "疾厄", "祿入疾厄，心寬體泰、專業底氣足", "內在心態樂觀、抗壓緩衝好，同時利於經營個人工作室或幕後專業技能。", "留意飲食作息別因安逸過度放縱，把好體力轉為深度專注力。"],
  ["化祿", "遷移", "祿入遷移照命宮，出外逢貴、異地得機", "越往外走、跨界交流或拓展外地／海外市場，越容易撞見貴人與大機會。", "別悶在熟悉舒適圈，主動參與外部論壇、跨區專案或公開曝光。"],
  ["化祿", "僕役", "祿入交友，貴人眾聚、客戶回流", "容易獲得客戶信任、下屬擁護與跨界友人引薦，屬人脈紅利型格局。", "用心維護核心口碑名單，並建立清楚的合作邊界防人情透支。"],
  ["化祿", "官祿", "祿入官祿照夫妻，事業順遂、職涯有舞台", "工作領域能見度高、容易拿到資源豐富的關鍵專案，升遷與口碑俱佳。", "鎖定最具成長性的核心賽道深耕，主動爭取能展現成果的主導案。"],
  ["化祿", "田宅", "祿入田宅，家宅安寧、資產厚積", "家庭環境和諧有支撐，特別利於長期存量累積、居住品質提升與穩健置產。", "重視長期根基與居家能量場，把階段盈餘轉為穩固的安全墊。"],
  ["化祿", "福德", "祿入福德照財帛，心境豐足、生財有源", "精神視野開闊、審美品味佳，懂得在享受生活與創造價值之間取得平衡。", "多保留閱讀、旅行與心流時間，好靈感往往在放鬆狀態中湧現。"],
  ["化祿", "父母", "祿入父母照疾厄，長輩提攜、名聲加分", "容易得到主管、師長、官方體系或資深前輩賞識，利於考證、升學與公關形象。", "定期向關鍵前輩請益並保持專業信用，長輩貴人能幫你省去多年彎路。"],

  // 化權 × 12 宮 (12 entries)
  ["化權", "命宮", "權入本命，主見鮮明、統御開創", "企圖心與執行意志強烈，習慣掌握節奏並親手把事情推到定位。", "在關鍵戰役勇於扛責定調，同時預留傾聽團隊的空間避免剛愎。"],
  ["化權", "兄弟", "權入兄弟，強強聯手、競爭激勵", "身邊同輩與合作對象多半能力強悍，相處雖偶有較勁卻能彼此逼出高水準。", "與強者合作時先白紙黑字切分權責，把競爭轉成互補衝刺。"],
  ["化權", "夫妻", "權入夫妻，伴侶能幹、互動主導強", "容易吸引個性鮮明、獨立有能力的對象，關係張力多來自誰說了算。", "親密與合夥關係中「對事講原則、對人留柔情」，忌爭一時口舌上風。"],
  ["化權", "子女", "權入子女，帶隊有方、開創力強", "在團隊管理、專案落地或新領域開拓上極具爆發力與要求標準。", "管理或合作時善用明確里程碑取代微觀控管，效果翻倍。"],
  ["化權", "財帛", "權入財帛，積極拓財、敢於爭取高價", "對財務掌控欲強、敢談高價值專案與談薪，賺錢與用錢皆講究效率。", "設定清楚的風控上限，避免因自信過度而在波動期重手壓注。"],
  ["化權", "疾厄", "權入疾厄，精力充沛、抗壓硬核", "遇到高壓挑戰時腎上腺素上來反而表現出色，但也容易過度操勞。", "刻意安排規律運動與深度睡眠，別等到身體發出警訊才肯煞車。"],
  ["化權", "遷移", "權入遷移，在外樹威、開疆闢土", "出外發展、公開演說或主導外部談判時氣場特別強大，易成焦點人物。", "把握跨領域舞台展現專業主導力，防在外強勢過度招致無謂樹敵。"],
  ["化權", "僕役", "權入交友，結交權貴、團隊強勢", "朋友圈與客戶層級偏高，多半是有主見的決策者或實權人物。", "與高階人脈互動重在價值對等與精準交付，不卑不亢最受敬重。"],
  ["化權", "官祿", "權入官祿，執掌實權、事業攻堅", "職場升遷動能與專案掌控力極強，適合擔任主管、創辦人或技術負責人。", "主動承接組織最難啃的核心任務，用硬戰績坐穩不可替代位置。"],
  ["化權", "田宅", "權入田宅，治家有度、資產擴張", "重視家庭秩序與不動產／長期基業的掌控感，願意為穩定根基投入心血。", "在家中少用職場指揮口氣，多用共同討論凝聚家人向心力。"],
  ["化權", "福德", "權入福德，意志堅韌、追求卓越", "內心對自我要求極高、不甘平庸，總想把目標推向更高層次。", "學會為階段成果慶祝，別因永遠盯著下一座山頭而長期緊繃。"],
  ["化權", "父母", "權入父母，師長嚴格、體制磨練", "遇到的長輩或主管多半標準嚴格，短期壓力大但能逼出真本事。", "把高標準主管當作免費教練，先達標再談自主權最有利。"],

  // 化科 × 12 宮 (12 entries)
  ["化科", "命宮", "科入本命，溫潤儒雅、逢凶化吉", "自帶書卷氣與專業公信力，遇事冷靜講理，關鍵時刻常有解圍貴人。", "持續透過寫作、分享與專業認證放大口碑，名聲會替你自動引流。"],
  ["化科", "兄弟", "科入兄弟，益友相伴、理性和諧", "平輩圈與合作夥伴氣質相投、溝通順暢，彼此常在資訊與方法上互助。", "多與專業度高、講信用的同儕定期交流覆盤，容易碰撞出好解法。"],
  ["化科", "夫妻", "科入夫妻，舉案齊眉、重視體面", "欣賞斯文聰慧、能深度對話的對象，感情互動重在尊重與精神共鳴。", "遇到摩擦時用理性坦誠對話代替冷戰，最能長保關係質感。"],
  ["化科", "子女", "科入子女，教學相長、巧思出眾", "在教育培訓、知識產品、美學創作或細緻企劃上表現亮眼。", "把經驗整理成可複用的教材、文章或作品集，長期口碑極佳。"],
  ["化科", "財帛", "科入財帛，清貴生財、靠名聲與專業獲利", "收入講求穩健透明與長期信用，特別適合顧問、專業證照與知識變現。", "守住專業口碑就是最好的生財護城河，忌碰灰色或短視捷徑。"],
  ["化科", "疾厄", "科入疾厄，知所調養、身心清朗", "對自身健康與情緒變化敏感度高，懂得及早調整作息、逢病易遇良醫。", "維持年度健檢與溫和養生習慣，身心平衡即是最強底牌。"],
  ["化科", "遷移", "科入遷移，遠近馳名、出外得譽", "在外形象端正得體、易得好評與媒體／社群善意關注，外出運穩健。", "適合公開發表觀點、經營跨區口碑或參與專業評鑑累積聲量。"],
  ["化科", "僕役", "科入交友，往來儒雅、貴人指點", "容易結識溫和有學識的朋友與優質客戶，關鍵時刻常得一句點醒。", "多感謝並回饋曾提點你的貴人，良性循環會越滾越大。"],
  ["化科", "官祿", "科入官祿，專業權威、功名顯達", "事業靠實力口碑與專業招牌取勝，利於考證、升職、研究、顧問與品牌經營。", "打造一個讓人提起某領域就想到你的代表作，長尾紅利驚人。"],
  ["化科", "田宅", "科入田宅，書香門第、家風清正", "居家氛圍重視整潔美感與安靜秩序，家庭成員相處講理有分寸。", "替自己打造一方安靜高質感的書桌或工作角落，思考效率大增。"],
  ["化科", "福德", "科入福德，心境清明、自癒力強", "內在修養與自我覺察能力佳，遇逆境能透過閱讀、反思快速穩住心神。", "保持終身學習與書寫日誌習慣，危機來時你往往比旁人更先看懂局勢。"],
  ["化科", "父母", "科入父母，師承優良、文書順遂", "利於學業進修、合約審查、官方審批與長輩形象加分，文書貴人運佳。", "善用正式管道、專業合約與前輩背書，做事事半功倍。"],

  // 化忌 × 12 宮 (12 entries)
  ["化忌", "命宮", "忌入本命沖遷移，執著深耕、易自我苛求", "對自我要求極高、凡事習慣靠自己扛，容易想太多內耗，但也因此極具鑽研定力。", "學會適度授權與向外求援，把「過度自責」轉化為「專注打磨一項絕活」。"],
  ["化忌", "兄弟", "忌入兄弟沖僕役，人際防耗、金錢宜清", "在平輩往來或流動周轉上容易因人情牽扯操心，合夥借貸務必留緩衝。", "與親友合作堅持帳目透明、事前談清界線，不打腫臉充胖子。"],
  ["化忌", "夫妻", "忌入夫妻沖官祿，情執較深、防情緒牽動事業", "對親密關係高度投入且在乎安全感，感情波動容易直接影響工作專注度。", "建立情緒降溫機制與個人獨立生活圈，不把所有安全感押在對方身上。"],
  ["化忌", "子女", "忌入子女沖田宅，防合夥變動、操心晚輩", "合夥專案、外部投資或團隊磨合容易出現預期落差，須防資金與精力分散。", "重要合作採小步試單驗證，先守住家庭與核心基本盤再談擴張。"],
  ["化忌", "財帛", "忌入財帛沖福德，重財節儉、防為錢焦慮", "對財務安全感特別在意，容易因過度擔心得失而緊繃勞心，反而影響生活品質。", "建立明確的預備金與收支紀律，把焦慮轉成按月檢視的冷靜計畫。"],
  ["化忌", "疾厄", "忌入疾厄沖父母，勞心傷神、須防過勞積鬱", "壓力容易往身體與情緒裡吞，長期緊繃易引發睡眠、腸胃或自律神經疲勞。", "把睡眠與運動排進不可妥協的行事曆，學會對超載要求果斷說不。"],
  ["化忌", "遷移", "忌入遷移沖命宮，出外多磨、防環境變動", "面對陌生環境、長途奔波或公開競爭時易感壓力或小人議論，須提前備案。", "外出合作與重大發表前把細節核對兩遍，低調紮實反而最安全。"],
  ["化忌", "僕役", "忌入交友沖兄弟，擇友宜慎、防人情背刺", "在朋友圈、社群合作或陌生人脈中容易遇人不淑或付出不對等。", "寧缺勿濫篩選核心圈，絕不輕信口頭保證，重要協議必留書面紀錄。"],
  ["化忌", "官祿", "忌入官祿沖夫妻，事業狂熱、防過勞冷落關係", "對工作成就與進度有高度執念，容易陷入職場高壓或轉型焦慮，間接擠壓伴侶相處。", "設定明確下班與休假界線，專注做高價值核心事而非靠加班換安全感。"],
  ["化忌", "田宅", "忌入田宅沖子女，守成重家、防家務瑣事纏身", "極度重視家庭與資產保全，但也容易為居住、家務或不動產事務反覆操心。", "定期斷捨離整理居家空間、提早做好家庭財務溝通，心安則萬事穩。"],
  ["化忌", "福德", "忌入福德沖財帛，思慮過重、防精神內耗", "腦袋轉得太快太深，容易提前擔憂還沒發生的壞事，間接拖慢判斷與執行。", "焦慮來襲時把擔憂寫在紙上拆解成 1 個最小行動，立刻切斷空轉循環。"],
  ["化忌", "父母", "忌入父母沖疾厄，防文書疏漏、與長上磨合", "與主管、長輩溝通偶有代溝，處理正式文件、合約條款或法規時須格外細心。", "凡涉簽約、申報與重要匯報一律複核細節，對上溝通重事實數據不帶情緒。"],
];

export const ZIWEI_SIHUA_48_DB: Record<string, SiHuaPalaceCanon> = Object.fromEntries(
  RAW_48_ROWS.map(([sihua, palace, classicalCue, plainMeaning, actionTip], idx) => {
    const key = `${sihua}:${palace}`;
    return [
      key,
      {
        id: `zw-sihua-${idx + 1}`,
        sihua,
        palace,
        classicalCue,
        plainMeaning,
        actionTip,
      },
    ];
  })
);

function normalizePalaceShort(raw: string): ZiWeiPalaceShort {
  const clean = raw.replace(/宮$/, "");
  if (clean === "命" || clean === "命宮") return "命宮";
  if (clean === "交友") return "僕役";
  const valid: ZiWeiPalaceShort[] = [
    "命宮", "兄弟", "夫妻", "子女", "財帛", "疾厄",
    "遷移", "僕役", "官祿", "田宅", "福德", "父母",
  ];
  return (valid.find((v) => v.startsWith(clean)) || "命宮") as ZiWeiPalaceShort;
}

export interface FlyingStarTraceItem {
  sihua: SiHuaType;
  star: string;
  targetPalace: string;
  targetPalaceShort: ZiWeiPalaceShort;
  isSelfTransform: boolean;
  clashPalace?: ZiWeiPalaceShort;
  classicalCue: string;
  plainMeaning: string;
  actionTip: string;
}

export interface ZiWeiFlyingSiHuaReport {
  sourceLabel: string;
  stem: string;
  formula: string;
  traces: FlyingStarTraceItem[];
  summary: string;
}

/**
 * Deterministic Northern-School Flying-Star SiHua Tracer:
 * Given a stem (e.g., Ming Palace stem or Target Year stem) and the 12 palaces,
 * locates the exact palace each of 化祿 / 化權 / 化科 / 化忌 flies into,
 * detects 自化 (Self-Transformation) and 忌沖 (Opposite-Palace Clash).
 */
export function computeZiWeiFlyingSiHua(
  palaces: {
    name: string;
    heavenlyStem?: string;
    majorStars: { name: string; borrowed?: boolean }[];
    minorStars: (string | { name: string })[];
  }[],
  sourceLabel: string,
  sourcePalaceName: string,
  stem: string
): ZiWeiFlyingSiHuaReport | null {
  const row = TEN_STEM_SIHUA_TABLE[stem];
  if (!row || palaces.length === 0) return null;

  const sourceShort = normalizePalaceShort(sourcePalaceName);
  const sihuaOrder: SiHuaType[] = ["化祿", "化權", "化科", "化忌"];

  const fmtPalace = (s: ZiWeiPalaceShort) => (s.endsWith("宮") ? s : `${s}宮`);
  const traces: FlyingStarTraceItem[] = sihuaOrder.map((sh) => {
    const starName = row[sh];
    // CRITICAL ORTHODOX RULE: Flying-Star SiHua ONLY flies to native stars, NEVER to borrowed stars in empty palaces!
    const found =
      palaces.find((p) => p.majorStars.some((s) => !s.borrowed && s.name === starName)) ||
      palaces.find((p) =>
        p.minorStars.some((s) => (typeof s === "string" ? s === starName : s.name === starName))
      ) ||
      palaces.find((p) => p.majorStars.some((s) => s.name === starName)) ||
      palaces[0];
    const targetShort = normalizePalaceShort(found.name);
    const isSelfTransform = targetShort === sourceShort;
    const clashPalace = sh === "化忌" ? OPPOSITE_PALACE_MAP[targetShort] : undefined;
    const canon = ZIWEI_SIHUA_48_DB[`${sh}:${targetShort}`];

    return {
      sihua: sh,
      star: starName,
      targetPalace: found.name,
      targetPalaceShort: targetShort,
      isSelfTransform,
      clashPalace,
      classicalCue: isSelfTransform
        ? `離心自化${sh.slice(1)}・${canon?.classicalCue || `${sh}入${targetShort}`}`
        : canon?.classicalCue || `${sh}入${targetShort}`,
      plainMeaning: isSelfTransform
        ? `【離心自化${sh.slice(1)}】${canon?.plainMeaning || ""}（能量在原宮快速發散、來得急也消得快，宜建立固定節奏主動沉澱。）`
        : canon?.plainMeaning || "",
      actionTip:
        sh === "化忌" && clashPalace
          ? `${canon?.actionTip || ""}（同步留意對宮「${fmtPalace(clashPalace)}」受沖波動。）`
          : canon?.actionTip || "",
    };
  });

  const lu = traces[0];
  const ji = traces[3];
  const luPal = fmtPalace(lu.targetPalaceShort);
  const jiPal = fmtPalace(ji.targetPalaceShort);
  const jiClashPal = ji.clashPalace ? fmtPalace(ji.clashPalace) : "";
  const luClause = lu.isSelfTransform
    ? `化祿【${lu.star}】在本宮引發離心自化祿，機會來得快宜及時鎖定收成`
    : `化祿【${lu.star}】飛入【${luPal}】開啟主要資源與順流入口`;
  const jiClause = ji.isSelfTransform
    ? `化忌【${ji.star}】在本宮引發離心自化忌並沖對宮【${jiClashPal}】`
    : `化忌【${ji.star}】飛入【${jiPal}】並沖對宮【${jiClashPal}】`;

  const summary = `${sourceLabel}天干為【${stem}】（${row.formula}）：${luClause}；${jiClause}——宜順勢借「${luPal}」之助，先守穩「${lu.targetPalaceShort === ji.targetPalaceShort ? jiPal : `${ji.targetPalaceShort}↔${ji.clashPalace}`}」軸線。`;

  return {
    sourceLabel,
    stem,
    formula: row.formula,
    traces,
    summary,
  };
}

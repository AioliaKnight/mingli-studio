/**
 * Zi Wei Dou Shu Six Life-Domain Thematic Database & Topic-Specific Synthesis Engine
 * (紫微斗數六大人生專論獨立資料庫 × 主題專屬星象演算法)
 *
 * Completely eliminates cross-domain topic bleeding (e.g. 遷移宮 mentioning health,
 * 田宅宮 reusing 財帛 copy, 福德宮 reusing 命宮 copy) and generic repeated strengths/watchouts.
 *
 * Covers:
 * - 14 Major Stars × 6 Dedicated Life Arenas = 84 domain-pure star profiles
 *   (事業官祿 / 財富現金流 / 感情伴侶 / 外拓貴人 / 福德身心 / 田宅根基)
 * - Topic-specific classical signal weighting:
 *   1. 事業：官祿宮 × 夫官線 × 左右昌曲魁鉞 × 化權化科 × 官祿飛星
 *   2. 財富：財帛宮 × 兄弟流動池 × 祿存天馬雙祿 × 空劫破口 × 財帛飛星
 *   3. 感情：夫妻宮 × 紅鸞天喜天姚咸池 × 孤辰寡宿 × 煞忌張力 × 夫妻飛星
 *   4. 外拓：遷移宮 × 命遷線 × 天馬魁鉞曝光度 × 外出煞星 × 遷移飛星
 *   5. 福德：福德宮 × 財福線 × 壽福解神緩衝 × 華蓋空劫陀鈴內耗 × 福德飛星
 *   6. 田宅：田宅宮 × 子田線 × 府陰武紫守庫星 × 鳳閣祿存與空劫修繕 × 田宅飛星
 */

import type { ZiWeiPalaceView, ZiWeiResult } from "../types";
import { computeZiWeiFlyingSiHua, type ZiWeiPalaceShort } from "./ziweiSiHuaFeiXingDB";
import { findZiWeiPalace, formatZiWeiPalaceName, matchDualStarCombo } from "./ziweiSynthesisDB";

export type SixDomainId = "career" | "wealth" | "love" | "migration" | "mind" | "assets";

interface StarSixArenaEntry {
  career: string; // 官祿宮
  wealth: string; // 財帛宮
  love: string; // 夫妻宮
  migration: string; // 遷移宮
  mind: string; // 福德宮
  assets: string; // 田宅宮
}

/** 14 Major Stars × 6 Dedicated Thematic Arenas = 84 Topic-Pure Commentaries */
export const ZIWEI_STAR_SIX_ARENAS_DB: Record<string, StarSixArenaEntry> = {
  紫微: {
    career: "職場定位偏向全局掌舵、品牌主理與高階決策，愈能掌握方向與標準的舞台愈能發揮實力。",
    wealth: "賺錢靠位階溢價、高端資源整合與專業口碑，屬於「先立高度、再收高客單價值」的財富路線。",
    love: "伴侶標準高且重彼此格局與尊重感，相處上習慣主導節奏，留出對等商量空間感情更甜蜜。",
    migration: "出外自帶沉穩氣場與份量感，特別容易結交高層次決策者與有資源的長輩貴人。",
    mind: "內在自尊與自我期許甚高，心靈滿足來自「活出掌控感與體面」，獨處時要學會放下完美包袱。",
    assets: "對居住環境講究格調與體面感，偏好地段核心、保值性高的優質資產，家中習慣由你定調秩序。",
  },
  天機: {
    career: "事業強項在於系統拆解、策略企劃、研發優化與跨界整合，靠聰明解法而非蠻力取勝。",
    wealth: "現金流來自知識變現、資訊差與靈活專案機會，設好長期定投紀律能避免頻繁進出耗損。",
    love: "感情最看重聊天頻率與思維同頻，喜歡聰明有想法的對象，遇誤會直接講開比自己猜更省心。",
    migration: "愈常跨城移動、進修交流或切換新市場愈容易撞見轉機，適合動態外拓而非死守原地。",
    mind: "腦袋像永不停機的運算中心，靈感多卻也容易在深夜反覆推演，規律靜心與運動最能充電。",
    assets: "居家佈置講求機能與彈性，一生較常因工作或生活升級而搬遷裝修，資產配置宜兼顧流動性。",
  },
  太陽: {
    career: "適合公開發聲、教學傳播、國際業務與帶隊承擔，屬於「名聲與影響力先行、資源隨後放大」的職涯曲線。",
    wealth: "財運與個人能見度高度正相關，賺錢講究光明坦蕩，也容易因重義氣或替人買單造成現金流失。",
    love: "在關係裡願意主動付出、扛責照顧對方，互動直接熱情，提醒別忙於工作而少了日常溫柔回應。",
    migration: "天生自帶外拓舞台光環，非常利於跨區發展、海外市場與公開演說，走出去名氣與貴人雙收。",
    mind: "內心坦率熱心、總想替身邊人把事扛下來，長期精神負荷多半來自「操心別人的課題太多」。",
    assets: "偏好採光開闊、氣氛熱鬧明亮的居家空間，家中大小開銷多半願意大方承擔，適合公開透明理財。",
  },
  武曲: {
    career: "職場作風務實俐落、重數字與硬核交付，在金融、工程、實業營運與高強度專案最具不可替代性。",
    wealth: "正統第一實幹財星，對成本報酬與長期資本複利極敏銳，靠真功夫與紀律就能把現金流做厚。",
    love: "表達愛意偏向實際行動與物質承諾而非花言巧語，互動中多留一點溫柔緩衝能大幅減少硬碰硬。",
    migration: "出外予人幹練可靠、說到做到的專業印象，適合靠硬實力打天下、洽談高金額實質合作。",
    mind: "內在重視效率與掌控感，容易給自己排滿代辦事項而難以真正放鬆，學會刻意休假是最高修煉。",
    assets: "天生具備厚積不動產與實質資產的底盤，置產看重保值與現金回報，家風務實有條理。",
  },
  天同: {
    career: "事業優勢在於服務體驗、美學內容、人資協調與口碑服務，靠溫暖親和力累積高黏著度回頭客。",
    wealth: "生財走溫和細水長流路線，不愛殺紅眼的惡性競爭，只要建立自動化儲蓄就能越到後期越寬裕。",
    love: "感情重視情緒安全感、陪伴質感與溫馨氛圍，遇到分歧時溫和但明確說出底線，關係最能長久。",
    migration: "在外人緣極佳、容易遇到友善好相處的貴人與輕鬆機緣，很適合透過人際口碑自然打開市場。",
    mind: "天生自帶福澤與樂觀修復力，懂得享受生活小確幸，唯一小盲點是太安逸時容易拖延起跑。",
    assets: "家宅氛圍重視溫馨舒適與生活美感，偏好環境清幽、機能便利的居住品質，屬於先苦後甘安居格。",
  },
  廉貞: {
    career: "擅長精密系統、法務合規、精品公關與高難度商務談判，在講求細節與高階博弈的職場特別亮眼。",
    wealth: "憑專業門檻、高階人脈與高單價專案創造收入，凡涉合約股權與灰色條款嚴守合規即穩賺。",
    love: "情感濃烈有獨特吸引力，重視精神默契與細節尊重，收斂試探與佔有欲就能把魅力轉成深厚信任。",
    migration: "在外辨識度極高、社交手腕靈活，很容易在陌生場合迅速建立影響力與高價值人脈圈。",
    mind: "內心好勝、標準高且感受敏銳，遇到不公平或失控感時容易悶氣上火，學會抽離客觀最解壓。",
    assets: "注重居家風格品味與隱私安全感，裝修與資產規劃要求高標準，重要房產與合約文件務必核清。",
  },
  天府: {
    career: "事業強項在於企業經營、資源統籌、中大型團隊維穩與風險治理，能把混亂專案收斂成穩健體系。",
    wealth: "天生財庫與存量守成格局，善於理財規劃與風險控管，只要避免過度保守就能穩步累積厚實身家。",
    love: "對伴侶重責任、信用與生活保障，相處踏實有安全感，偶爾放手讓對方主導生活細節會更輕鬆。",
    migration: "出外易得體面資源與穩重前輩賞識，給人值得託付重任的信任感，利跨區大平台合作。",
    mind: "心態大器穩重、抗壓緩衝空間寬廣，面對風浪不易自亂陣腳，懂得在現實與生活品質間取得平衡。",
    assets: "頂級田宅守庫之星，天生利於不動產置產、資產沉澱與家庭根基建設，家中存糧底氣厚實。",
  },
  太陰: {
    career: "適合美學設計、內容出版、財務研究、品牌經營與細膩服務賽道，憑質感與長跑建立高護城河。",
    wealth: "柔中帶剛的「積富星」，擅長長期複利、穩健儲蓄與長線優質投資，忌在情緒起伏時衝動消費。",
    love: "在感情中體貼細膩、重視家庭溫度與被懂得的感覺，有委屈主動溫和表達比悶在心裡更利長久。",
    migration: "在外形象溫潤得體、親和力強，特別容易獲得女性貴人或文藝美學圈層的善意提攜與跨國遠距機會。",
    mind: "感受力極細緻、重視內在寧靜與審美療癒，夜間思緒特別敏銳，規律睡眠與日照運動最能安神。",
    assets: "田宅主星歸位！極利置產、居家美學打造與長線資產保值，家宅安寧正是你累積財富的聚寶盆。",
  },
  貪狼: {
    career: "商業開拓、品牌流量、文創娛樂、顧問銷售與新興賽道的爆發型戰將，越需要創意破冰的戰場越強。",
    wealth: "偏財與趨勢變現嗅覺敏銳，常能從人脈與新風口嗅到商機，見好懂得轉入穩健資產才是真贏家。",
    love: "個人魅力與互動情調十足，異性緣與社交人氣旺，建立清楚的承諾邊界能把桃花化為長久幸福。",
    migration: "在外人氣高、適應新環境飛快，非常適合靠社群舞台、商務社交與跨界活動迅速擴大版圖。",
    mind: "對世界充滿好奇與多線探索慾望，精神熱血豐富，定期做減法聚焦才不會因貪多而覺得心累。",
    assets: "偏好時尚便利、帶社交機能的居住環境，消費與裝潢較敢花錢，先設強制儲蓄就能兼顧享受與置產。",
  },
  巨門: {
    career: "天生「以專業詮釋立業」：顧問、講師、律師、研究分析、評論媒體與架構師，愈高門檻愈吃香。",
    wealth: "財源來自知識密度、諮詢報價與精準洞察力，報價與合作條件白紙黑字最能減少事後爭議。",
    love: "對感情講求絕對坦誠與言行一致，最怕敷衍與隱瞞；溝通時放慢語速、就事論事能大幅提升安全感。",
    migration: "出外憑犀利觀點與口才很容易一鳴驚人，同時易引注目議論，守住事實證據就能把聲量轉為權威。",
    mind: "習慣把事情追根究柢想透徹，分析力極強但也容易把小疑問放大成焦慮，練習「看透不鑽牛角尖」。",
    assets: "對居家安靜度、採光隔音與社區單純度要求高，置產或租屋前務必核清產權、管委與鄰里細節。",
  },
  天相: {
    career: "高階幕僚、營運協調、法務審核、品牌公關與跨部門整合能手，是組織裡最受信任的定海神針。",
    wealth: "財務風格透明穩健、重信用背書，擅長透過專業服務與合作共贏進帳，切忌礙於人情替人作保。",
    love: "重視儀態質感、互相尊重與體面相處，喜歡價值觀契合的伴侶，記得別為了顧全大局而委屈自己。",
    migration: "在外形象端莊親切、公信力高，極適合代表團隊對外簡報、談判或擔任品牌門面，貴人運順暢。",
    mind: "內心追求公平、和諧與生活美感，最怕混亂與失序感，幫自己留出整潔節奏就能迅速恢復元氣。",
    assets: "注重居住社區品質與鄰里和諧，偏好格局方正、生活機能成熟的安穩宅邸，家庭秩序感佳。",
  },
  天梁: {
    career: "極利醫療健康、教育傳承、稽核風控、法政治理與資深顧問，經驗與口碑隨年資呈指數型增值。",
    wealth: "走「靠專業公信與長期庇蔭」的穩健財路，不碰投機偏門，守好防禦安全墊反而最能長治久安。",
    love: "關係裡習慣扮演守護者與解題者，給人厚實依靠感；偶爾示弱讓對方照顧你，互動會更有溫度。",
    migration: "出外常遇資深前輩提攜，面臨突發行程或陌生局面總能冷靜化險為夷，利跨區專業交流。",
    mind: "內心帶著長者般的原則感與正義感，精神層次高且自癒力強，留意別因過度替人操心而徒增負荷。",
    assets: "居家重視清靜雅致與家族傳承感，常有長輩資源支持或買到性價比高的保值好宅，家風端正。",
  },
  七殺: {
    career: "創業破局、業務攻堅、危機重整與前沿技術開拓的開路先鋒，沒有現成劇本的戰場反而最能稱王。",
    wealth: "賺錢講究效率與波段突破，敢為高成長機會承擔合理風險，配合分批止盈留存更能守住大戰果。",
    love: "感情愛憎分明、重視忠誠與各自獨立空間，不愛拐彎抹角；高壓時期把職場銳氣留在門外最加分。",
    migration: "天生帶強烈外拓動能，常因遠行、跳槽或跨界開疆迎來人生關鍵轉捩點，越敢闖越見大格局。",
    mind: "內心剛毅獨立、不輕易喊苦，壓力多半自己咬牙消化，透過高強度運動或獨處放空最能釋放張力。",
    assets: "資產累積常呈階段性躍升，偏好俐落現代、交通便捷的居所，重大置產決策宜先預留週轉現金。",
  },
  破軍: {
    career: "最適合從 0 到 1 打造新產品、組織轉型與產業革新，在僵化體制會憋屈，在變革浪潮則是破局王牌。",
    wealth: "財運節奏大進大出、敢投資未來也花錢爽快，先鎖定固定儲蓄比率、再用可控資金博成長最穩。",
    love: "期待真實鮮活、能一起成長的伴侶關係，討厭敷衍冷漠；吵架時別一時衝動說決絕話，冷靜一晚更好談。",
    migration: "愈願意跳脫舊圈子、擁抱全新市場或異地發展愈容易翻身突破，出發前備妥後路計畫即事半功倍。",
    mind: "內在充滿革新躁動與不甘平庸的推力，偶爾會陷入「想推翻重來」的疲憊感，學會先收割再換軌。",
    assets: "一生較常有重新裝潢、換屋升級或結構重整的經歷，置產重潛力地段並嚴控裝修預算不超支。",
  },
};

export interface ZiWeiLifeArenaDossier {
  id: SixDomainId;
  label: string;
  palaceName: string;
  palaceIndex: number;
  starsLabel: string;
  headline: string;
  tone: "jade" | "gold" | "cinnabar" | "indigo";
  signalBadges: string[];
  summary: string;
  strength: string;
  watchout: string;
  action: string;
}

const SIX_BENEFICS = new Set(["左輔", "右弼", "文昌", "文曲", "天魁", "天鉞"]);
const SIX_MALEFICS = new Set(["擎羊", "陀羅", "火星", "鈴星", "地空", "地劫"]);
const ROMANCE_STARS = new Set(["紅鸞", "天喜", "天姚", "咸池"]);
const SOLITUDE_STARS = new Set(["孤辰", "寡宿"]);
const RELIEF_STARS = new Set(["解神", "年解", "天德", "月德", "天福", "天壽"]);
const WEALTH_MAJOR = new Set(["武曲", "天府", "太陰", "貪狼", "紫微"]);
const ASSET_MAJOR = new Set(["天府", "太陰", "武曲", "紫微", "天梁"]);

function collectPalaceStars(p: ZiWeiPalaceView) {
  const nativeMajor = p.majorStars.filter((s) => !s.borrowed);
  const allMajor = p.majorStars;
  const minor = p.minorStars;
  const adj = p.adjectiveStars;
  const allNames = new Set<string>([
    ...allMajor.map((s) => s.name),
    ...minor.map((s) => s.name),
    ...adj,
  ]);
  const nativeNames = new Set<string>([
    ...nativeMajor.map((s) => s.name),
    ...minor.map((s) => s.name),
    ...adj,
  ]);
  return { nativeMajor, allMajor, minor, adj, allNames, nativeNames };
}

function collectSanFangNames(palaces: ZiWeiPalaceView[], p: ZiWeiPalaceView): Set<string> {
  const set = new Set<string>();
  for (const idx of p.sanFangIndices) {
    const sp = palaces[idx];
    if (!sp) continue;
    for (const s of [...sp.majorStars.filter((m) => !m.borrowed), ...sp.minorStars]) {
      set.add(s.name);
    }
    for (const a of sp.adjectiveStars) set.add(a);
  }
  return set;
}

function fmtShortPal(s: ZiWeiPalaceShort): string {
  return s.endsWith("宮") ? s : `${s}宮`;
}

/**
 * Topic-Pure Six Life-Domain Synthesizer (事業 / 財富 / 感情 / 外拓 / 福德 / 田宅)
 * Every single Strength, Watchout, Signal Badge, and Action Cue strictly matches its domain!
 */
export function buildZiWeiSixDomainsV2(ziwei: ZiWeiResult): ZiWeiLifeArenaDossier[] {
  const specs: { id: SixDomainId; label: string; target: string }[] = [
    { id: "career", label: "事業職涯", target: "官祿宮" },
    { id: "wealth", label: "財富現金流", target: "財帛宮" },
    { id: "love", label: "感情伴侶", target: "夫妻宮" },
    { id: "migration", label: "外拓貴人", target: "遷移宮" },
    { id: "mind", label: "福德身心", target: "福德宮" },
    { id: "assets", label: "田宅根基", target: "田宅宮" },
  ];

  const brotherP = findZiWeiPalace(ziwei.palaces, "兄弟宮");

  return specs.map((sp) => {
    const p = findZiWeiPalace(ziwei.palaces, sp.target);
    const { allMajor, minor, adj, nativeNames } = collectPalaceStars(p);
    const sfNames = collectSanFangNames(ziwei.palaces, p);
    const dualStar = matchDualStarCombo(allMajor.map((s) => s.name));
    const brightMajor = allMajor.filter((s) => s.brightness === "廟" || s.brightness === "旺");
    const dimMajor = allMajor.filter((s) => s.brightness === "不" || s.brightness === "陷");
    const nativeBen = minor.filter((s) => SIX_BENEFICS.has(s.name));
    const sfBen = [...sfNames].filter((n) => SIX_BENEFICS.has(n));
    const nativeMal = minor.filter((s) => SIX_MALEFICS.has(s.name));
    const sfMal = [...sfNames].filter((n) => SIX_MALEFICS.has(n));
    const nativeLu = [...p.majorStars.filter((s) => !s.borrowed), ...minor].find((s) => s.mutagen === "祿");
    const nativeQuan = [...p.majorStars.filter((s) => !s.borrowed), ...minor].find((s) => s.mutagen === "權");
    const nativeKe = [...p.majorStars.filter((s) => !s.borrowed), ...minor].find((s) => s.mutagen === "科");
    const nativeJi = [...p.majorStars.filter((s) => !s.borrowed), ...minor].find((s) => s.mutagen === "忌");
    const hasLuCun = nativeNames.has("祿存") || sfNames.has("祿存");
    const hasTianMa = nativeNames.has("天馬") || sfNames.has("天馬");
    const hasKongJie = sfNames.has("地空") || sfNames.has("地劫");

    const fly = computeZiWeiFlyingSiHua(ziwei.palaces, sp.target, p.name, p.heavenlyStem);
    const luTr = fly?.traces.find((t) => t.sihua === "化祿");
    const jiTr = fly?.traces.find((t) => t.sihua === "化忌");

    // 1. Topic-Pure Primary Star Summary (Zero cross-domain bleed!)
    const primaryStar = allMajor[0]?.name;
    const secondaryStar = allMajor[1]?.name;
    const baseText =
      (primaryStar && ZIWEI_STAR_SIX_ARENAS_DB[primaryStar]?.[sp.id]) ||
      "本宮星群以三方會照為主，整體格局具高度彈性與環境可塑性。";
    const borrowLead = p.isEmptyPalace
      ? `官祿／本宮空宮借對宮【${formatZiWeiPalaceName(p.borrowedFrom || "對宮")}】星群七成特質：`.replace(
          "官祿／本宮",
          `${sp.target}`
        )
      : "";
    const secondBlend =
      secondaryStar && ZIWEI_STAR_SIX_ARENAS_DB[secondaryStar]?.[sp.id] && !p.isEmptyPalace
        ? ` 搭配同宮【${secondaryStar}】，呈現「${dualStar?.title.split("・")[1] || `${primaryStar}×${secondaryStar}互補`}」節奏。`
        : "";

    const flyText =
      luTr && jiTr
        ? ` 宮干【${p.heavenlyStem}】化祿飛入${fmtShortPal(luTr.targetPalaceShort)}、化忌入${fmtShortPal(jiTr.targetPalaceShort)}${
            jiTr.isSelfTransform ? "（本宮自化忌）" : jiTr.clashPalace ? `（沖${fmtShortPal(jiTr.clashPalace)}）` : ""
          }。`
        : "";

    const summary = `${borrowLead}${baseText}${secondBlend}${flyText}`;

    // 2. Topic-Specific Strength, Watchout, Signal Badges, Headline & Action!
    let strength = "";
    let watchout = "";
    let action = "";
    let headline = "格局平衡・穩步發揮";
    let tone: "jade" | "gold" | "cinnabar" | "indigo" = "gold";
    const signalBadges: string[] = [];

    if (sp.id === "career") {
      if (nativeQuan || nativeKe) signalBadges.push(nativeQuan ? `坐化權掌實權` : `坐化科樹口碑`);
      if (sfBen.length > 0) signalBadges.push(`三方會${sfBen.slice(0, 2).join("")}`);
      if (p.isEmptyPalace) signalBadges.push("空宮借星・跨界彈性高");
      if (nativeMal.length > 0) signalBadges.push(`見${nativeMal.map((m) => m.name).join("")}・職場抗壓`);

      if (nativeQuan || nativeLu) {
        strength = `官祿宮坐生年【${(nativeQuan || nativeLu)!.name}化${(nativeQuan || nativeLu)!.mutagen}】，職場掌握度與資源能見度高，容易拿到核心專案主導權。`;
      } else if (brightMajor.length > 0 && !p.isEmptyPalace) {
        strength = `官祿主星【${brightMajor.map((s) => `${s.name}(${s.brightness})`).join("、")}】居廟旺高位，專業底氣與職涯辨識度鮮明，升遷或帶案皆有說服力。`;
      } else if (sfBen.length > 0) {
        strength = `事業三方會入【${sfBen.slice(0, 3).join("、")}】，在職場上容易遇到願意提攜你的主管、好隊友或專業證照背書。`;
      } else {
        strength = `職涯結構不受單一框架綁死，能依產業趨勢靈活調整定位，適合跨領域整合型職位。`;
      }

      if (nativeJi || jiTr?.isSelfTransform) {
        watchout = `官祿宮帶化忌能量，容易對工作進度過度緊繃或反覆推翻重來，並會連帶牽動對宮【夫妻宮】相處品質。`;
      } else if (p.isEmptyPalace) {
        watchout = `官祿空宮借對宮【${formatZiWeiPalaceName(p.borrowedFrom || "夫妻")}】能量，職場發展高度取決於「選對公司平台與直屬主管」，跟錯團隊會特別耗神。`;
      } else if (nativeMal.length > 0 || sfMal.length >= 2) {
        const malNames = (nativeMal.length > 0 ? nativeMal.map((m) => m.name) : sfMal.slice(0, 2)).join("、");
        watchout = `事業線見【${malNames}】，職場容易遇到高壓急件、同業搶功或流程突發異動，切忌一時意氣用事遞辭呈或正面撕破臉。`;
      } else if (dimMajor.length > 0) {
        watchout = `官祿主星亮度偏柔，職涯前期較易覺得懷才不遇或升遷慢半拍，需要靠可量化的代表作品替自己說話。`;
      } else {
        watchout = `事業結構平穩，最大風險反而是待在舒適圈太久忘了更新技能，每年幫自己設一個升級里程碑更保值。`;
      }

      action =
        p.isEmptyPalace || sfMal.length >= 2
          ? "選平台與團隊比單純埋頭苦幹重要，專案推進一律留存交付紀錄與明確驗收節點。"
          : `順著官祿干化祿落入【${luTr ? fmtShortPal(luTr.targetPalaceShort) : "財帛宮"}】的方向借力，主動爭取能累積公開代表作的核心任務。`;

      if ((brightMajor.length > 0 && !p.isEmptyPalace) || nativeQuan || nativeLu) {
        headline = "職涯順風・主導有成";
        tone = "jade";
      } else if (nativeJi || nativeMal.length > 0 || p.isEmptyPalace) {
        headline = p.isEmptyPalace ? "借勢選台・彈性致勝" : "高壓磨礪・實力破局";
        tone = p.isEmptyPalace ? "indigo" : "cinnabar";
      }
    } else if (sp.id === "wealth") {
      const hasWealthStar = allMajor.some((s) => WEALTH_MAJOR.has(s.name));
      const brotherCashStrong = brotherP.majorStars.some((s) => WEALTH_MAJOR.has(s.name)) || brotherP.minorStars.some((s) => s.name === "祿存");
      if (nativeNames.has("祿存") || nativeLu) signalBadges.push(nativeNames.has("祿存") && nativeLu ? "雙祿坐財" : nativeNames.has("祿存") ? "祿存坐守財帛" : "生年化祿入財");
      else if (hasLuCun && hasTianMa) signalBadges.push("祿馬交馳・動中生財");
      if (hasWealthStar) signalBadges.push("正財星入庫");
      if (hasKongJie) signalBadges.push("三方見空劫・重現金流風控");

      if (nativeNames.has("祿存") || nativeLu) {
        strength = `財帛宮直接坐守【${nativeNames.has("祿存") ? "祿存" : ""}${nativeNames.has("祿存") && nativeLu ? "＋" : ""}${nativeLu ? `${nativeLu.name}化祿` : ""}】，天生具備穩健變現嗅覺與現金流入磁場，主業加上理財複利效果顯著。`;
      } else if (hasWealthStar && brightMajor.length > 0 && !p.isEmptyPalace) {
        strength = `財星【${allMajor.map((s) => `${s.name}(${s.brightness || "平"})`).join("、")}】旺坐財帛，天生對價值定價與長期複利敏感，靠專業硬實力就能穩穩把財水做大。`;
      } else if (hasLuCun && hasTianMa) {
        strength = `財帛三方構成「祿馬交馳」結構，特別適合透過跨區市場、多元收入管道或動態專案放大現金流。`;
      } else if (brotherCashStrong) {
        strength = `財帛之庫（兄弟宮）底盤厚實，手邊週轉彈性與平輩商業合作資源能替你的現金流提供穩定後盾。`;
      } else {
        strength = `財源屬於「以專業口碑與穩定累積取勝」的長跑型現金流，愈深耕單一高價值技能，單位時間報酬率愈高。`;
      }

      if (nativeJi || jiTr?.isSelfTransform) {
        watchout = `財帛宮帶化忌，對金錢安全感極為敏感、容易為錢焦慮或反而因怕錯過而躁進，務必設好月度預算與停損上限。`;
      } else if (hasKongJie) {
        watchout = `財帛三方會入【地空／地劫】，容易出現突發計畫外開銷或高波動投資帳面縮水，嚴禁借貸加槓桿追高。`;
      } else if (nativeMal.length > 0 || sfMal.length > 0) {
        const malNames = (nativeMal.length > 0 ? nativeMal.map((m) => m.name) : sfMal.slice(0, 2)).join("、");
        watchout = `求財三方見【${malNames}】，賺錢過程偶有帳款延遲、報價內捲或衝動消費破口，重大出資前先留 6 個月緊急預備金。`;
      } else if (p.isEmptyPalace) {
        watchout = `財帛空宮借對宮【福德宮】星性，理財決策特別容易跟著情緒或朋友圈氣氛走，建立自動扣款存錢系統最穩妥。`;
      } else {
        watchout = `理財結構相對穩健，留意別因過度保守把資金閒置在低效工具，可分批配置長期穩健生息資產。`;
      }

      action =
        hasKongJie || nativeJi
          ? "落實「收入一進帳先自動轉存 30% 安全墊、剩餘再支出與投資」雙帳戶紀律，杜絕情緒破財。"
          : `善用財帛宮干化祿飛入【${luTr ? fmtShortPal(luTr.targetPalaceShort) : "官祿宮"}】的連動，把最穩定的專業能力包裝成可複利變現的產品。`;

      if (nativeNames.has("祿存") || nativeLu || (hasWealthStar && brightMajor.length > 0 && !hasKongJie)) {
        headline = "財星得位・現金流穩";
        tone = "jade";
      } else if (nativeJi || hasKongJie) {
        headline = "財波起伏・先鎖安全墊";
        tone = "cinnabar";
      } else {
        headline = "專業生財・紀律複利";
        tone = "gold";
      }
    } else if (sp.id === "love") {
      const romances = adj.filter((a) => ROMANCE_STARS.has(a));
      const solitudes = adj.filter((a) => SOLITUDE_STARS.has(a));
      const hasSingleFubi = nativeNames.has("左輔") !== nativeNames.has("右弼");
      if (romances.length > 0) signalBadges.push(`見${romances.join("")}・桃花增溫`);
      if (solitudes.length > 0) signalBadges.push(`帶${solitudes.join("")}・重個人空間`);
      if (p.isBodyPalace) signalBadges.push("身宮落夫妻・極重關係品質");
      if (nativeJi || jiTr?.isSelfTransform) signalBadges.push("情執較深・重溝通緩衝");

      if (romances.length > 0) {
        strength = `夫妻宮會入【${romances.join("、")}】，感情互動自帶儀式感與好人緣，容易遇到讓你心動且聊得來的優質對象。`;
      } else if (brightMajor.length > 0 && !p.isEmptyPalace) {
        strength = `夫妻主星【${brightMajor.map((s) => `${s.name}(${s.brightness})`).join("、")}】處於廟旺好位，另一半多半具備獨立能力與責任感，兩人容易成為彼此的事業與生活神隊友。`;
      } else if (nativeLu || nativeKe) {
        strength = `夫妻宮坐生年【${(nativeLu || nativeKe)!.name}化${(nativeLu || nativeKe)!.mutagen}】，相處氛圍溫和有情調、重體面與互相扶持，關係能替人生帶來正向滋養。`;
      } else if (dualStar && !p.isEmptyPalace) {
        strength = `夫妻宮呈【${dualStar.title}】互動模式：${dualStar.synergy} 兩人只要方向對齊，默契與互補性相當突出。`;
      } else {
        strength = `親密關係講求真實舒服與價值觀契合，不盲從世俗劇本，對的人出現時細水長流最耐走。`;
      }

      if (nativeJi || jiTr?.isSelfTransform) {
        watchout = `夫妻宮逢化忌，對感情特別上心卻也容易把小事放大解讀，吵架時別急著翻舊帳或冷戰，先降溫再對話最關鍵。`;
      } else if (solitudes.length > 0) {
        watchout = `本宮帶【${solitudes.join("、")}】，代表內心非常需要個人獨處空間，提醒主動讓伴侶知道「我要充電不是冷落你」，可省去大量誤會。`;
      } else if (hasSingleFubi) {
        watchout = `夫妻宮見單星【${nativeNames.has("左輔") ? "左輔" : "右弼"}】，感情生活容易受外界朋友意見或工作人際介入干擾，兩人共識永遠擺在第一順位。`;
      } else if (nativeMal.length > 0 || dimMajor.length > 0) {
        watchout =
          nativeMal.length > 0
            ? `夫妻宮見【${nativeMal.map((m) => m.name).join("、")}】，親密相處最忌在情緒高點說傷人重話或為小事賭氣，把「先聽懂再回應」當作護身符。`
            : `夫妻主星亮度偏柔，初期容易因彼此期待沒講清楚而暗自扣分，把內心真實需求直白說出來會順很多。`;
      } else if (p.isEmptyPalace) {
        watchout = `夫妻空宮借對宮【官祿宮】星性，感情節奏常跟事業忙閒高度綁定，工作再忙也要固定保留專屬約會時段。`;
      } else {
        watchout = `夫官線互動平順，記得定期更新兩人共同生活目標，別讓日復一日的忙碌沖淡了彼此的新鮮感。`;
      }

      action =
        p.isBodyPalace
          ? "身宮落入夫妻，中後期人生幸福感與關係品質高度連動——把經營高品質親密對話當作重要日常投資。"
          : nativeJi || nativeMal.length > 0
          ? "遇到摩擦時約定「先冷靜 30 分鐘再復盤」，對事講共識、對人留溫柔，關係信任感會大幅升級。"
          : `善用夫妻宮干化祿落入【${luTr ? fmtShortPal(luTr.targetPalaceShort) : "命宮"}】的助力，讓感情與生活彼此成就而非互相消耗。`;

      if ((brightMajor.length > 0 && nativeMal.length === 0 && !nativeJi) || romances.length > 0) {
        headline = "互動有溫・彼此成就";
        tone = "jade";
      } else if (nativeJi || nativeMal.length > 0) {
        headline = "情深有張力・貴在溝通";
        tone = "cinnabar";
      } else {
        headline = "細水長流・默契養分";
        tone = "gold";
      }
    } else if (sp.id === "migration") {
      const hasGuiRen = nativeNames.has("天魁") || nativeNames.has("天鉞") || sfNames.has("天魁") || sfNames.has("天鉞");
      if (hasTianMa) signalBadges.push("會天馬・利遠方跨界");
      if (hasGuiRen) signalBadges.push("魁鉞拱照・出外逢貴");
      if (nativeBen.length > 0) signalBadges.push(`坐${nativeBen.map((b) => b.name).join("")}・口碑加分`);
      if (p.isEmptyPalace) signalBadges.push("借命宮星・表裡一致");

      const migMainNames = allMajor.map((s) => s.name).join("・") || "命宮借星";
      if (hasGuiRen && (nativeBen.length > 0 || brightMajor.length > 0)) {
        strength = `遷移宮【${migMainNames}】得【天魁／天鉞】與吉輔加持，出外打拚、跨界交流或公開場合特別容易遇見願意點撥拉你一把的貴人。`;
      } else if (nativeBen.length > 0) {
        strength = `遷移宮【${migMainNames}】直坐【${nativeBen.map((b) => `${b.name}${b.brightness ? `(${b.brightness})` : ""}`).join("、")}】，你在外界眼中的第一印象與表達口碑極佳，很適合靠公開作品與社群聲量擴大影響圈。`;
      } else if (hasTianMa) {
        strength = `遷移宮【${migMainNames}】三方見【天馬】，屬於標準「越走出去越旺」的外拓結構，出差、海外合作或異地市場常藏著關鍵翻身機會。`;
      } else if (brightMajor.length > 0 && !p.isEmptyPalace) {
        strength = `遷移主星【${brightMajor.map((s) => `${s.name}(${s.brightness})`).join("、")}】旺亮，站上外部舞台時氣場鮮明、辨識度高，容易快速贏得陌生客戶與業界信任。`;
      } else {
        strength = `遷移宮以【${migMainNames}】定調外部氣場，在外給人真實好親近的印象，靠長期穩定交付最容易把陌生人脈轉成長期盟友。`;
      }

      if (nativeJi || jiTr?.isSelfTransform) {
        watchout = `遷移宮見化忌，換新環境、長途出差或面對陌生競爭時較容易感到不安或遭耳語議論，事前準備好備案就能大幅減壓。`;
      } else if (nativeMal.length > 0) {
        watchout = `遷移宮見【${nativeMal.map((m) => m.name).join("、")}】，外出行程與公開合作須防臨時變卦、交通奔波過勞或因直率招來小人眼紅。`;
      } else if (p.isEmptyPalace) {
        watchout = `遷移空宮借【命宮】主星，你給外界的形象與內在狀態幾乎同步——狀態好時貴人自動靠攏，疲憊時也要刻意顧好對外節奏與門面。`;
      } else if (adj.some((a) => a === "蜚廉" || a === "破碎" || a === "陰煞")) {
        watchout = `外拓線見雜曜干擾，公開發表或與陌生方合作時宜核對書面細節、遠離是非八卦，低調紮實反而走得最遠。`;
      } else {
        watchout = `外部機會不算少，最怕自己宅在熟悉圈子不主動曝光，每季至少安排一次跨界聚會或公開輸出能打開新局。`;
      }

      action =
        hasTianMa || hasGuiRen
          ? "大膽把舞台往外拉——積極經營跨區市場、公開分享專業觀點或參與高質量論壇，你的好運常來自外界連結。"
          : `對外合作前多做一次細節確認，順著遷移干化祿飛入【${luTr ? fmtShortPal(luTr.targetPalaceShort) : "命宮"}】的脈絡主動連結關鍵人脈。`;

      if (hasGuiRen || hasTianMa || nativeBen.length > 0 || (brightMajor.length > 0 && !p.isEmptyPalace)) {
        headline = "外拓逢貴・舞台開闊";
        tone = "jade";
      } else if (nativeJi || nativeMal.length > 0) {
        headline = "出外宜慎・備案先行";
        tone = "cinnabar";
      } else {
        headline = "表裡如一・以境聚人";
        tone = "indigo";
      }
    } else if (sp.id === "mind") {
      const reliefs = adj.filter((a) => RELIEF_STARS.has(a));
      const hasMentalDrain =
        nativeMal.some((m) => m.name === "陀羅" || m.name === "鈴星" || m.name === "地空" || m.name === "地劫") ||
        adj.some((a) => a === "天哭" || a === "天虛" || a === "陰煞");
      const hasHuaGai = adj.includes("華蓋");
      if (reliefs.length > 0) signalBadges.push(`帶${reliefs.slice(0, 2).join("")}・自癒解壓`);
      if (nativeBen.length > 0) signalBadges.push(`坐${nativeBen.map((b) => b.name).join("")}・精神涵養佳`);
      if (hasHuaGai) signalBadges.push("華蓋入福・哲思敏銳");
      if (hasKongJie) signalBadges.push("見空劫・防腦袋空轉");

      if (reliefs.length > 0) {
        strength = `福德宮自帶【${reliefs.join("、")}】緩衝吉曜，即使遇到高壓低潮也具備不錯的心理韌性，轉個念很快就能找回內心平靜。`;
      } else if (nativeBen.length > 0) {
        strength = `福德宮坐守【${nativeBen.map((b) => `${b.name}${b.brightness ? `(${b.brightness})` : ""}`).join("、")}】，精神世界豐富有品味，閱讀、藝術、學習或與良師益友深談就是你最棒的充電站。`;
      } else if (brightMajor.length > 0 && !p.isEmptyPalace) {
        strength = `福德主星【${brightMajor.map((s) => `${s.name}(${s.brightness})`).join("、")}】旺亮，內心格局開闊、抗壓底氣足，面對大事不易慌亂失措。`;
      } else {
        strength = `精神世界彈性大、好奇心強，只要找到熱愛的興趣或獨處儀式，很快就能把日常壓力轉成創作靈感。`;
      }

      if (nativeJi || jiTr?.isSelfTransform) {
        watchout = `福德宮逢化忌，最明顯的狀態就是「腦袋停不下來、愛替還沒發生的事提前擔心」，間接拖慢判斷與睡眠品質。`;
      } else if (hasMentalDrain || hasKongJie) {
        watchout = `福德線見空曜或暗耗星，容易在夜深人靜時過度腦補、覺得心累卻說不出口，把思緒寫下來或出門流汗運動最能瞬間解開糾結。`;
      } else if (nativeMal.length > 0) {
        watchout = `福德見【${nativeMal.map((m) => m.name).join("、")}】，壓力大時內心容易煩躁緊繃或自我施壓過度，切忌把所有休息時間都塞滿工作焦慮。`;
      } else if (p.isEmptyPalace) {
        watchout = `福德空宮借【財帛宮】星性，心情起伏容易跟帳戶數字或現實得失高度掛鉤，刻意培養「跟賺錢無關的純粹興趣」最療癒。`;
      } else {
        watchout = `情緒整體還算平穩，留意長期處於高效率緊繃狀態下忘記真正放空，每週留半天完全離線對你特別補氣。`;
      }

      action =
        nativeJi || hasMentalDrain || hasKongJie
          ? "焦慮上來時別在腦裡反覆打轉——把擔心寫成紙上三點，挑一件 10 分鐘能做完的小行動立刻切斷內耗。"
          : "把閱讀、散步、旅行或專注興趣當作固定行程表，你最好的直覺與財富點子幾乎都誕生在心境放鬆的時候。";

      if (reliefs.length > 0 || nativeBen.length > 0 || (brightMajor.length > 0 && !nativeJi && !hasMentalDrain)) {
        headline = "心境清明・自癒力佳";
        tone = "jade";
      } else if (nativeJi || hasMentalDrain) {
        headline = "思慮偏深・重減壓留白";
        tone = "cinnabar";
      } else {
        headline = "精神豐沛・動靜平衡";
        tone = "gold";
      }
    } else {
      // assets (田宅宮)
      const hasAssetStar = allMajor.some((s) => ASSET_MAJOR.has(s.name));
      const homeNiceAdj = adj.filter((a) => a === "天福" || a === "鳳閣" || a === "龍池" || a === "天壽");
      if (hasAssetStar) signalBadges.push("守庫星鎮田宅");
      if (nativeLu || nativeQuan || nativeNames.has("祿存")) signalBadges.push("家宅財庫增厚");
      if (homeNiceAdj.length > 0) signalBadges.push(`見${homeNiceAdj.join("")}・居所質感佳`);
      if (nativeMal.some((m) => m.name === "地空" || m.name === "地劫")) signalBadges.push("見空劫・置產重安全邊際");

      if (hasAssetStar && (brightMajor.length > 0 || nativeQuan || nativeLu)) {
        strength = `田宅宮由【${allMajor.map((s) => `${s.name}(${s.brightness || "平"})`).join("、")}】鎮守${nativeQuan ? "且帶生年化權" : nativeLu ? "且帶生年化祿" : ""}，屬於紮實的資產守庫結構，特別利於長期存量累積與不動產保值。`;
      } else if (homeNiceAdj.length > 0 || nativeNames.has("祿存")) {
        strength = `田宅宮見【${[...(nativeNames.has("祿存") ? ["祿存"] : []), ...homeNiceAdj].join("、")}】，居家氛圍安穩有質感，懂得把盈餘沉澱下來變成讓自己與家人安心的長期根基。`;
      } else if (sfBen.length > 0) {
        strength = `子田線會入【${sfBen.slice(0, 2).join("、")}】，置產、換屋或規劃家庭長期資產時容易遇到專業貴人指點，少踩資訊坑。`;
      } else {
        strength = `田宅結構具彈性，不一定要背負沉重房貸才能有安全感，善用多元保值工具同樣能累積穩固淨資產。`;
      }

      if (nativeMal.some((m) => m.name === "地空" || m.name === "地劫")) {
        watchout = `田宅宮見【${nativeMal.filter((m) => m.name === "地空" || m.name === "地劫").map((m) => m.name).join("、")}】，代表現金容易因裝修、搬遷或家庭突發大筆開銷而流出，買房置產切忌把頭期款壓得太緊。`;
      } else if (nativeJi || jiTr?.isSelfTransform) {
        watchout = `田宅宮逢化忌，非常重視家庭與房產安全感，但也容易為家務瑣事、社區噪音或房貸壓力反覆操心，空間定期斷捨離最能轉運。`;
      } else if (nativeMal.length > 0 || sfMal.length >= 2) {
        const malNames = (nativeMal.length > 0 ? nativeMal.map((m) => m.name) : sfMal.slice(0, 2)).join("、");
        watchout = `田宅線見【${malNames}】，留意家宅修繕管線、家人溝通口角或大額固定支出波動，凡涉房產簽約務必找專業代書與驗屋把關。`;
      } else if (p.isEmptyPalace) {
        watchout = `田宅空宮借對宮【子女宮】星性，一生較容易因工作或家庭階段而換屋調整居住地，租買決策以「通勤與生活彈性」優先。`;
      } else {
        watchout = `家宅底盤穩健，定期整理居家動線與盤點長期資產配置，能讓你的聚財存量效應更持久。`;
      }

      action =
        nativeMal.some((m) => m.name === "地空" || m.name === "地劫") || nativeJi
          ? "置產與家庭大額開支務必預留至少 1 年以上週轉預備金，裝修簽約分期驗收、家務溝通多留柔和空間。"
          : `將階段盈餘定期轉入長期保值部位，並用心打造舒適明亮的書桌與居家空間——家宅穩，整盤財官氣場就跟著穩。`;

      if (hasAssetStar && !nativeJi && !nativeMal.some((m) => m.name === "地空" || m.name === "地劫")) {
        headline = "財庫厚實・安居長青";
        tone = "jade";
      } else if (nativeJi || nativeMal.some((m) => m.name === "地空" || m.name === "地劫")) {
        headline = "資產防漏・置產重穩";
        tone = "cinnabar";
      } else {
        headline = "穩健蓄庫・以家聚氣";
        tone = "gold";
      }
    }

    return {
      id: sp.id,
      label: sp.label,
      palaceName: sp.target,
      palaceIndex: p.index,
      starsLabel:
        allMajor.map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}${s.borrowed ? "借" : ""}`).join("・") ||
        "空宮借星",
      headline,
      tone,
      signalBadges: signalBadges.slice(0, 3),
      summary,
      strength,
      watchout,
      action,
    };
  });
}

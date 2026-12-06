import { Solar } from "lunar-typescript";
import type {
  BaziFacetItem,
  BaziResult,
  BirthInput,
  ClassicalCitation,
  DaYunItem,
  ElementName,
  FortuneKLinePoint,
  PillarDetail,
} from "../types";
import { SIXTY_JIAZI_DB } from "../data/baziSixtyJiazi";
import {
  calculateBoneWeight,
  evaluateJiuYunResonance,
  evaluateMangPaiWork,
  evaluateTaiSui,
  FOUR_SYMBOLS_BY_GONG,
  getBeiDouBenMingStar,
  toTraditionalDaoistText,
} from "../data/daoistMetaphysicsDB";
import { computeTrueSolarTime } from "./trueSolarTime";

export const GAN_ELEMENT: Record<string, ElementName> = {
  甲: "木", 乙: "木",
  丙: "火", 丁: "火",
  戊: "土", 己: "土",
  庚: "金", 辛: "金",
  壬: "水", 癸: "水",
};

export const GAN_POLARITY: Record<string, "陽" | "陰"> = {
  甲: "陽", 乙: "陰",
  丙: "陽", 丁: "陰",
  戊: "陽", 己: "陰",
  庚: "陽", 辛: "陰",
  壬: "陽", 癸: "陰",
};

export const ZHI_ELEMENT: Record<string, ElementName> = {
  子: "水", 丑: "土", 寅: "木", 卯: "木",
  辰: "土", 巳: "火", 午: "火", 未: "土",
  申: "金", 酉: "金", 戌: "土", 亥: "水",
};

export const ELEMENT_PRODUCES: Record<ElementName, ElementName> = {
  木: "火", 火: "土", 土: "金", 金: "水", 水: "木",
};

export const ELEMENT_CONTROLS: Record<ElementName, ElementName> = {
  木: "土", 火: "金", 土: "水", 金: "木", 水: "火",
};

export const ELEMENT_PRODUCED_BY: Record<ElementName, ElementName> = {
  木: "水", 火: "木", 土: "火", 金: "土", 水: "金",
};

export const ELEMENT_CONTROLLED_BY: Record<ElementName, ElementName> = {
  木: "金", 火: "水", 土: "木", 金: "火", 水: "土",
};

const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

// Authentic《三命通會》神煞歌訣
const TIAN_YI: Record<string, string[]> = {
  甲: ["丑", "未"], 戊: ["丑", "未"], 庚: ["丑", "未"],
  乙: ["子", "申"], 己: ["子", "申"],
  丙: ["亥", "酉"], 丁: ["亥", "酉"],
  壬: ["卯", "巳"], 癸: ["卯", "巳"],
  辛: ["寅", "午"],
};

const WEN_CHANG: Record<string, string> = {
  甲: "巳", 乙: "午", 丙: "申", 丁: "酉", 戊: "申",
  己: "酉", 庚: "亥", 辛: "子", 壬: "寅", 癸: "卯",
};

// 十干祿位（甲祿在寅，乙祿在卯，丙戊祿在巳，丁己祿在午，庚祿在申，辛祿在酉，壬祿在亥，癸祿在子）
const LU_SHEN: Record<string, string> = {
  甲: "寅", 乙: "卯", 丙: "巳", 丁: "午", 戊: "巳",
  己: "午", 庚: "申", 辛: "酉", 壬: "亥", 癸: "子",
};

// 陽干真羊刃（《淵海子平》《三命通會》正宗：甲卯、丙戊午、庚酉、壬子）
const YANG_REN_TRUE: Record<string, string> = {
  甲: "卯", 丙: "午", 戊: "午", 庚: "酉", 壬: "子",
};

// 太極貴人（《三命通會》：悟性、玄學與深度洞察吉神）
const TAI_JI_GUIREN: Record<string, string[]> = {
  甲: ["子", "午"], 乙: ["子", "午"],
  丙: ["卯", "酉"], 丁: ["卯", "酉"],
  戊: ["辰", "戌", "丑", "未"], 己: ["辰", "戌", "丑", "未"],
  庚: ["寅", "亥"], 辛: ["寅", "亥"],
  壬: ["巳", "申"], 癸: ["巳", "申"],
};

// 國印貴人（掌權公信力、誠信穩重）
const GUO_YIN_GUIREN: Record<string, string> = {
  甲: "戌", 乙: "亥", 丙: "丑", 丁: "寅", 戊: "丑",
  己: "寅", 庚: "辰", 辛: "巳", 壬: "未", 癸: "申",
};

// 月德貴人（依月支查四柱天干，逢凶化吉護身吉星）
const YUE_DE_GUIREN: Record<string, string> = {
  寅: "丙", 午: "丙", 戌: "丙",
  申: "壬", 子: "壬", 辰: "壬",
  亥: "甲", 卯: "甲", 未: "甲",
  巳: "庚", 酉: "庚", 丑: "庚",
};

// 紅鸞星（依年支查四柱地支，主感情喜慶人緣）
const HONG_LUAN: Record<string, string> = {
  子: "卯", 丑: "寅", 寅: "丑", 卯: "子", 辰: "亥", 巳: "戌",
  午: "酉", 未: "申", 申: "未", 酉: "午", 戌: "巳", 亥: "辰",
};

// 魁罡四日柱（庚辰、庚戌、壬辰、戊戌：剛毅決斷領袖格）
const KUI_GANG_DAYS = new Set(["庚辰", "庚戌", "壬辰", "戊戌"]);

// 天德貴人（《三命通會》依月支查四柱干支，最大逢凶化吉德星）
const TIAN_DE_GUIREN: Record<string, string> = {
  寅: "丁", 卯: "申", 辰: "壬", 巳: "辛", 午: "亥", 未: "甲",
  申: "癸", 酉: "寅", 戌: "丙", 亥: "乙", 子: "巳", 丑: "庚",
};

// 天喜星（紅鸞對宮：喜慶人緣、添丁置業之吉星）
const TIAN_XI: Record<string, string> = {
  子: "酉", 丑: "申", 寅: "未", 卯: "午", 辰: "巳", 巳: "辰",
  午: "卯", 未: "寅", 申: "丑", 酉: "子", 戌: "亥", 亥: "戌",
};

// 金輿（祿前二位：坐車乘輿、高階資源與伴侶厚助）
const JIN_YU: Record<string, string> = {
  甲: "辰", 乙: "巳", 丙: "未", 丁: "申", 戊: "未",
  己: "申", 庚: "戌", 辛: "亥", 壬: "丑", 癸: "寅",
};

// 紅豔煞（依日干查地支：獨特審美魅力與情感張力）
const HONG_YAN: Record<string, string> = {
  甲: "午", 乙: "午", 丙: "寅", 丁: "未", 戊: "辰",
  己: "辰", 庚: "戌", 辛: "酉", 壬: "子", 癸: "申",
};

// 天醫星（依月支查地支前一位：對養生醫療、心理療癒具敏銳直覺）
const TIAN_YI_DOCTOR: Record<string, string> = {
  寅: "丑", 卯: "寅", 辰: "卯", 巳: "辰", 午: "巳", 未: "午",
  申: "未", 酉: "申", 戌: "酉", 亥: "戌", 子: "亥", 丑: "子",
};

// 孤辰／寡宿（依年支三會方查：獨立精神世界、宜重深度默契）
const GU_CHEN: Record<string, string> = {
  亥: "寅", 子: "寅", 丑: "寅",
  寅: "巳", 卯: "巳", 辰: "巳",
  巳: "申", 午: "申", 未: "申",
  申: "亥", 酉: "亥", 戌: "亥",
};
const GUA_SU: Record<string, string> = {
  亥: "戌", 子: "戌", 丑: "戌",
  寅: "丑", 卯: "丑", 辰: "丑",
  巳: "辰", 午: "辰", 未: "辰",
  申: "未", 酉: "未", 戌: "未",
};

// 十惡大敗日 & 陰差陽錯日（《淵海子平》《三命通會》理財與情感提醒）
const SHI_E_DA_BAI = new Set(["甲辰", "乙巳", "丙申", "丁亥", "戊戌", "己丑", "庚辰", "辛巳", "壬申", "癸亥"]);
const YIN_CHA_YANG_CUO = new Set(["丙子", "丁丑", "戊寅", "辛卯", "壬辰", "癸巳", "丙午", "丁未", "戊申", "辛酉", "壬戌", "癸亥"]);

function getJiangXing(branch: string): string {
  if (["寅", "午", "戌"].includes(branch)) return "午";
  if (["申", "子", "辰"].includes(branch)) return "子";
  if (["巳", "酉", "丑"].includes(branch)) return "酉";
  return "卯";
}

function getJieSha(branch: string): string {
  if (["寅", "午", "戌"].includes(branch)) return "亥";
  if (["申", "子", "辰"].includes(branch)) return "巳";
  if (["巳", "酉", "丑"].includes(branch)) return "寅";
  return "申";
}

function getWangShen(branch: string): string {
  if (["寅", "午", "戌"].includes(branch)) return "巳";
  if (["申", "子", "辰"].includes(branch)) return "亥";
  if (["巳", "酉", "丑"].includes(branch)) return "申";
  return "寅";
}

// Authentic Verbatim《滴天髓·天干》十天干總論原文
const DI_TIAN_SUI_STEM: Record<string, string> = {
  甲: "「甲木參天，脫胎要火。春不容金，秋不容土。火熾乘龍，水宕騎虎。地潤天和，植立千古。」",
  乙: "「乙木雖柔，刲羊解牛。懷丁抱丙，跨鳳乘猴。虛濕之地，騎馬亦憂。藤蘿繫甲，可春可秋。」",
  丙: "「丙火猛烈，欺霜侮雪。能煅庚金，逢辛反怯。土眾成慈，水猖顯節。虎馬犬鄉，甲來成滅。」",
  丁: "「丁火柔中，內性昭融。抱乙而孝，合壬而忠。旺而不烈，衰而不窮，如有嫡母，可秋可冬。」",
  戊: "「戊土固重，既中且正。靜翕動闢，萬物司命。水潤物生，火燥物病，若在艮坤，怕沖宜靜。」",
  己: "「己土卑濕，中正蓄藏。不愁木盛，不畏水狂。火少火晦，金多金光。若要物旺，宜助宜幫。」",
  庚: "「庚金帶煞，剛健為最。得水而清，得火而銳。土潤則生，土乾則脆。能贏甲兄，輸於乙妹。」",
  辛: "「辛金軟弱，溫潤而清。畏土之疊，樂水之盈。能扶社稷，能救生靈。熱則喜母，寒則喜丁。」",
  壬: "「壬水通河，能洩金氣，剛中之德，周流不滯。通根透癸，沖天奔地。化則有情，從則相濟。」",
  癸: "「癸水至弱，達於天津。得龍而運，功化斯神。不愁火土，不論庚辛，合戊見火，化象斯真。」",
};

// Authentic《窮通寶典》（欄江網）十天干 × 四季專屬調候用神庫
type SeasonKey = "春" | "夏" | "秋" | "冬";
const QIONG_TONG_MATRIX: Record<string, Record<SeasonKey, { yong: string; text: string }>> = {
  甲: {
    春: { yong: "丙火、癸水（早春寒重先丙後癸）", text: "春月甲木生發初旺，初春尚寒須丙火照暖解凍，仲春木盛宜庚金修枝成器、丁火引通。" },
    夏: { yong: "癸水、丁火（先癸潤根，次丁洩秀）", text: "夏月甲木根燥葉枯，急須癸水滋潤救枯，忌見烈火重重焚木，有水潤澤方成棟樑。" },
    秋: { yong: "庚金、丁火、丙火（劈甲引丁）", text: "秋月甲木氣凋金旺，丁火制庚兼成「木火通明」之象，水少則佐以壬癸護根。" },
    冬: { yong: "丙火、丁火、戊土（調候暖局為急）", text: "冬月甲木寒冰凍根，非丙火照暖不足以發榮，得戊土制水培根則貴氣自顯。" },
  },
  乙: {
    春: { yong: "丙火、癸水（向陽花木易逢春）", text: "春月乙木柔嫩舒展，首喜丙火暄照、癸水滋濡，忌庚辛金過重傷枝。" },
    夏: { yong: "癸水、丙火（先癸潤木，次見丙耀）", text: "夏月乙木燥烈乾枯，專取癸水甘露潤澤為急，見辛金發水源更佳。" },
    秋: { yong: "丙火、癸水（去金寒、護柔木）", text: "秋月金神司令，乙木柔弱畏克，最喜丙火制金暖局，若燥則以癸水濟之。" },
    冬: { yong: "丙火、戊土（寒谷回春專仗丙陽）", text: "冬月乙木凋零寒凍，專用丙火解寒，切忌水泛漂木，見戊土堤防方安。" },
  },
  丙: {
    春: { yong: "壬水、庚金（木旺防塞，取壬既濟）", text: "春月丙火得木生扶漸炎，最喜壬水照映成「江暉相映」之象，佐庚金發水源。" },
    夏: { yong: "壬水、庚金（炎暑專取壬水降燥）", text: "夏月丙火當令熾烈，急用壬水既濟、庚金生水，無水則火炎土燥難成大貴。" },
    秋: { yong: "壬水、甲木（陽氣轉衰，兼顧疏土扶陽）", text: "秋月丙火太陽西斜、氣勢漸收，見水旺則需甲木化煞生身，土重則宜甲疏通。" },
    冬: { yong: "甲木、戊土、壬水（寒冬須甲生扶、戊制狂水）", text: "冬月水旺克火，丙火勢孤，首取甲木生身化水，水過旺則以戊土築堤止水。" },
  },
  丁: {
    春: { yong: "甲木、庚金（劈甲引丁，長明不息）", text: "春月丁火喜甲木為嫡母生焰，更須庚金劈甲以引丁火，忌濕木塞火。" },
    夏: { yong: "壬水、癸水、庚金（潤局防烈）", text: "夏月丁火氣炎，宜見壬癸水調候制炎，佐甲木護根不致滅焰。" },
    秋: { yong: "甲木、庚金、丙火（金旺須甲扶、丙助暖）", text: "秋月丁火退氣，最愛甲木生扶、庚金劈甲，深秋寒露後得丙火相助更顯貴。" },
    冬: { yong: "甲木、庚金（嚴冬燈燭專仗甲木為薪）", text: "冬月水寒極冷，丁火如暗夜燈燭，非甲木生扶與庚金劈木不足以明耀四方。" },
  },
  戊: {
    春: { yong: "丙火、甲木、癸水（春土虛寒，先丙後癸）", text: "春月木旺克土，戊土受制且尚帶餘寒，必先取丙火化木生土，次以癸水潤澤。" },
    夏: { yong: "壬水、癸水、甲木（燥土須水潤、甲疏通）", text: "夏月火炎土燥，專取壬癸水潤土成良田，並用甲木疏鬆頑土方能育物。" },
    秋: { yong: "丙火、癸水、甲木（洩氣漸寒，丙暖癸潤）", text: "秋月金旺洩土氣，戊土漸虛轉涼，喜丙火生助暖局，佐癸水潤金滋土。" },
    冬: { yong: "丙火、甲木（寒土冰封，非丙不暖）", text: "冬月水冷土凍，專取丙火照暖解凍為第一要義，土實而有甲木疏之則貴。" },
  },
  己: {
    春: { yong: "丙火、癸水、甲木（春泥尚濕，先丙暄照）", text: "春月己土卑濕受木克，首重丙火照暖生土，次見癸水調和、甲木正官合身。" },
    夏: { yong: "癸水、丙火（焦土急須癸雨滋潤）", text: "夏月己土乾裂，急須癸水甘霖潤澤田園，水火既濟始生萬物。" },
    秋: { yong: "丙火、癸水（金旺洩身，丙暖為先）", text: "秋月金氣肅殺洩耗己土，宜丙火印星暖身護局，若燥則輔以癸水。" },
    冬: { yong: "丙火、戊土（冰泥寒凍，專仗丙陽）", text: "冬月己土成寒冰濕泥，非丙火照耀不能生發，水旺則須戊土幫身止水。" },
  },
  庚: {
    春: { yong: "丁火、甲木、戊土（弱金須土生、丁火煉）", text: "春月木旺金絕，庚金休囚，宜戊己土生扶、丁火鍛煉，忌水木過重耗身。" },
    夏: { yong: "壬水、戊土、癸水（烈火鎔金，急取壬水護金）", text: "夏月火旺克金，庚金受炙，專取壬水制火降溫、潤土生金，方成大器。" },
    秋: { yong: "丁火、甲木、壬水（剛金須丁火鍛煉、甲木引火）", text: "秋月庚金當令剛健，無火煉則為頑鐵，必得丁火鍛煉、甲木引丁方顯鋒芒。" },
    冬: { yong: "丙火、丁火、戊土（水冷金寒，非火不溫）", text: "冬月水旺洩金且氣寒，專取丙丁火暖局去寒，佐戊土止水培金。" },
  },
  辛: {
    春: { yong: "壬水、己土（珠玉喜壬淘洗、己土養）", text: "春月辛金休囚，初春餘寒佐以丙火，核心喜壬水淘洗珠玉、己土溫養不埋。" },
    夏: { yong: "壬水、己土、癸水（防烈火銷熔）", text: "夏月火炎克金，辛金珠玉最怕猛火熔毀，必得壬癸水濟火潤局，見己土護身。" },
    秋: { yong: "壬水、甲木（金水相涵，清貴非凡）", text: "秋月辛金當令清潤，最喜壬水淘洗成「金白水清」之貴格，忌厚土重重埋金。" },
    冬: { yong: "丙火、壬水（寒金得丙暖、壬淘洗）", text: "冬月水冷金寒，辛金凍凝無光，首取丙火照暖溫潤，佐壬水流通方顯清貴。" },
  },
  壬: {
    春: { yong: "戊土、庚金、丙火（水洩於木，宜庚發源、戊築堤）", text: "春月木旺洩水，壬水漸衰，喜庚金發水源、戊土制水有度，若寒則佐丙火。" },
    夏: { yong: "壬水、癸水、庚辛金（炎夏防涸，專取金水助源）", text: "夏月火土燥烈，壬水易涸，專取庚辛金發水源、比劫助流，忌燥土埋水。" },
    秋: { yong: "戊土、丁火、甲木（金白水清，須戊止流）", text: "秋月金旺生水，壬水汪洋，最喜戊土築堤定局、丁火財星合壬顯貴。" },
    冬: { yong: "丙火、戊土（寒江冰封，急須丙照戊堤）", text: "冬月壬水汪洋寒冷，專取丙火照暖解凍、戊土堤防不致泛濫，水火既濟為上。" },
  },
  癸: {
    春: { yong: "辛金、丙火（弱水須金發源、丙陽照暖）", text: "春月木盛洩癸，雨露漸乾，喜辛金發源生水、丙火照暖成春雨潤物之象。" },
    夏: { yong: "辛金、庚金、壬水（焦夏專取金生水）", text: "夏月火炎土燥，癸水至弱易蒸發，急須庚辛金生扶發源，無金則財多身弱。" },
    秋: { yong: "辛金、丙火、丁火（金旺水清，佐火暖局）", text: "秋月金白水清，癸水得生有源，仲秋以後漸寒宜見丙丁火暖局生輝。" },
    冬: { yong: "丙火、辛金（冬水冰結，非丙陽不能解凍）", text: "冬月癸水凝結成冰，首重丙火太陽解凍，火旺土實方能化冰為潤澤生機。" },
  },
};

function getYiMa(branch: string): string {
  if ("申子辰".includes(branch)) return "寅";
  if ("寅午戌".includes(branch)) return "申";
  if ("巳酉丑".includes(branch)) return "亥";
  return "巳";
}

function getTaoHua(branch: string): string {
  if ("申子辰".includes(branch)) return "酉";
  if ("寅午戌".includes(branch)) return "卯";
  if ("巳酉丑".includes(branch)) return "午";
  return "子";
}

function getHuaGai(branch: string): string {
  if ("申子辰".includes(branch)) return "辰";
  if ("寅午戌".includes(branch)) return "戌";
  if ("巳酉丑".includes(branch)) return "丑";
  return "未";
}

export function getTenGod(dayGan: string, targetGan: string): string {
  const de = GAN_ELEMENT[dayGan];
  const te = GAN_ELEMENT[targetGan];
  const samePol = GAN_POLARITY[dayGan] === GAN_POLARITY[targetGan];
  if (de === te) return samePol ? "比肩" : "劫財";
  if (ELEMENT_PRODUCES[de] === te) return samePol ? "食神" : "傷官";
  if (ELEMENT_CONTROLS[de] === te) return samePol ? "偏財" : "正財";
  if (ELEMENT_CONTROLLED_BY[de] === te) return samePol ? "七殺" : "正官";
  return samePol ? "偏印" : "正印";
}

function getSeasonKey(monthBranch: string): SeasonKey {
  if ("寅卯辰".includes(monthBranch)) return "春";
  if ("巳午未".includes(monthBranch)) return "夏";
  if ("申酉戌".includes(monthBranch)) return "秋";
  return "冬";
}

function getSeasonalTiaoHou(
  dayGan: string,
  monthBranch: string,
  xiYong: ElementName[],
  jiShen: ElementName[],
  strengthLabel: string,
  strengthScore: number
): { text: string; excerpt: string; yong: string } {
  const season = getSeasonKey(monthBranch);
  const entry = QIONG_TONG_MATRIX[dayGan]?.[season];
  if (entry) {
    // Reconcile《窮通寶典》seasonal TiaoHou with《子平》扶抑喜用神 so they NEVER contradict each other!
    const stemMatches = entry.yong.match(/[甲乙丙丁戊己庚辛壬癸]/g) || [];
    const alignedStems = stemMatches.filter((st) => xiYong.includes(GAN_ELEMENT[st]));
    const conflictStems = stemMatches.filter((st) => jiShen.includes(GAN_ELEMENT[st]));

    let reconcileNote = "";
    if (alignedStems.length > 0 && conflictStems.length > 0) {
      reconcileNote = `【扶抑×調候合參校準】本局日主${strengthLabel}（${strengthScore}分），應優先取與喜用神同向之【${alignedStems.join("、")}】為核心藥引；古典調候所列【${conflictStems.join("、")}】屬本局忌神方向，僅作環境微調參考、切忌過度加重耗身。`;
    } else if (alignedStems.length > 0) {
      reconcileNote = `【扶抑×調候高度共振】古典調候【${alignedStems.join("、")}】與你的核心喜用神（${xiYong.join("、")}）完全同向，雙重加持力道最強！`;
    } else if (conflictStems.length > 0) {
      reconcileNote = `【扶抑優先校準】本局日主${strengthLabel}（${strengthScore}分），須先以扶抑喜用神【${xiYong.join("、")}】穩住全局根基，再適量借季節溫潤調候，不可盲從單一調候而傷身。`;
    }

    return {
      yong: alignedStems.length > 0 ? `${alignedStems.join("、")}（調候×扶抑雙合）` : entry.yong,
      text: `${entry.text} ${reconcileNote}`,
      excerpt: `《窮通寶典·論${season}月${dayGan}日》：${dayGan}生${monthBranch}月，古法調候論【${entry.yong}】，合參本局衰旺當以【${xiYong.join("、")}】為總綱。`,
    };
  }
  return {
    yong: xiYong.join("、"),
    text: `依月令寒暖燥濕平衡調候，並以核心喜用神【${xiYong.join("、")}】為總綱。`,
    excerpt: "《窮通寶典》：先觀寒暖燥濕，合參抑扶格局。",
  };
}

/**
 * Authentic《子平真詮·論用神》透干取格法則：
 * 1. 月令本氣為比肩 → 建祿格；陽干月令羊刃 → 月刃格
 * 2. 否則檢查月令藏干（本氣優先，其次中氣、餘氣）是否透出於年、月、時天干；
 *    若有透出，即取透出之十神為正格（特別是辰戌丑未雜氣月）
 * 3. 若皆未透干，取月令本氣主事成格
 */
function determinePattern(
  dayGan: string,
  monthZhi: string,
  monthHiddenStems: { gan: string; element: ElementName; tenGod: string }[],
  visibleStems: string[]
): { name: string; desc: string; basis: string } {
  const mainHidden = monthHiddenStems[0];
  const mainTenGod = mainHidden?.tenGod || "比肩";

  if (LU_SHEN[dayGan] === monthZhi) {
    return {
      name: "建祿格",
      desc: "月令得祿，日主根氣深厚，依《子平真詮》「建祿用財官」法則，喜財官透出或食傷洩秀成局。",
      basis: `月支【${monthZhi}】為${dayGan}日主之建祿位`,
    };
  }
  if (YANG_REN_TRUE[dayGan] === monthZhi) {
    return {
      name: "月刃格（陽刃格）",
      desc: "陽干月令逢真羊刃，剛健氣盛，喜七殺制刃（羊刃駕殺）或食傷洩秀，忌比劫再重爭財。",
      basis: `陽干【${dayGan}】生於【${monthZhi}】月逢正宗羊刃`,
    };
  }

  // Check透干 (protruding hidden stems in Year, Month, Hour heavenly stems)
  let chosen = mainHidden;
  let chosenReason = `月支【${monthZhi}】本氣藏干【${mainHidden?.gan || ""}】（${mainTenGod}）主事`;
  for (let i = 0; i < monthHiddenStems.length; i++) {
    const hs = monthHiddenStems[i];
    if (visibleStems.includes(hs.gan) && hs.tenGod !== "比肩" && hs.tenGod !== "劫財") {
      chosen = hs;
      chosenReason =
        i === 0
          ? `月支【${monthZhi}】本氣【${hs.gan}】透干，清純成格`
          : `月支【${monthZhi}】${i === 1 ? "中氣" : "餘氣"}【${hs.gan}】透出天干，依《子平真詮》透干取格`;
      break;
    }
  }

  const tg = chosen?.tenGod || mainTenGod;
  const map: Record<string, string> = {
    正官: "正官格 — 守序重信、具公信力與組織力，喜財生官、印護官，忌傷官無制直克。",
    七殺: "七殺格 — 魄力果決、能扛高壓破局，喜食神制殺或印星化殺，成權威開創之象。",
    正印: "正印格 — 溫潤重學、思考沉穩有底蘊，喜官殺生印，忌重財直接壞印。",
    偏印: "偏印格（梟神） — 洞察敏銳走獨特路徑，喜財星制梟或食神配印，忌無制奪食。",
    正財: "正財格 — 務實積累、重結構與複利，喜食傷生財、官星護財，忌比劫無制奪財。",
    偏財: "偏財格 — 格局寬廣善捕捉趨勢與商機，喜身強任財、官星衛財，忌比劫爭奪。",
    食神: "食神格 — 才華輸出溫厚穩定，喜財星引通食神生財，忌偏印（梟神）奪食。",
    傷官: "傷官格 — 銳氣創新敢破框架，喜配印制傷（傷官配印）或生財化秀。",
    比肩: "月劫建祿傾向 — 日主比助有力，宜見官殺規範或食傷生財以開展格局。",
    劫財: "月劫格 — 競爭意識強、行動果斷，宜官殺制劫或食傷洩秀，忌財弱逢劫。",
  };

  return {
    name: `${tg}格`,
    desc: map[tg] || "雜氣成格 — 視月令透干取用，靈活變通。",
    basis: chosenReason,
  };
}

// Detect Full Stem & Earthly Branch Interactions (天干五合 / 三會方局 / 三合局 / 六合 / 六沖 / 三刑自刑 / 六害)
// Returns both human-readable interaction notes and elemental resonance bonuses for accurate Day Master scoring
function detectStemAndBranchInteractions(pillars: PillarDetail[]): {
  notes: string[];
  elementBoosts: Partial<Record<ElementName, number>>;
} {
  const stems = pillars.map((p) => p.gan);
  const branches = pillars.map((p) => p.zhi);
  const bSet = new Set(branches);
  const notes: string[] = [];
  const elementBoosts: Partial<Record<ElementName, number>> = {};

  const addBoost = (el: ElementName, val: number) => {
    elementBoosts[el] = (elementBoosts[el] || 0) + val;
  };

  // 1. 天干五合（相鄰柱優先，全盤亦檢出）
  const stemCombos: [string, string, string, ElementName][] = [
    ["甲", "己", "甲己中正合土", "土"],
    ["乙", "庚", "乙庚仁義合金", "金"],
    ["丙", "辛", "丙辛威制合水", "水"],
    ["丁", "壬", "丁壬淫匿合木", "木"],
    ["戊", "癸", "戊癸無情合火", "火"],
  ];
  for (let i = 0; i < stems.length; i++) {
    for (let j = i + 1; j < stems.length; j++) {
      for (const [x, y, lbl, el] of stemCombos) {
        if ((stems[i] === x && stems[j] === y) || (stems[i] === y && stems[j] === x)) {
          notes.push(`${pillars[i].label[0]}${pillars[j].label[0]}干${lbl}`);
          if (j === i + 1) addBoost(el, 0.5);
        }
      }
    }
  }

  // 2. 地支三會方局（氣勢最強）
  const sanHui: [string[], string, ElementName][] = [
    [["寅", "卯", "辰"], "寅卯辰三會東方木局", "木"],
    [["巳", "午", "未"], "巳午未三會南方火局", "火"],
    [["申", "酉", "戌"], "申酉戌三會西方金局", "金"],
    [["亥", "子", "丑"], "亥子丑三會北方水局", "水"],
  ];
  for (const [triple, label, el] of sanHui) {
    if (triple.every((b) => bSet.has(b))) {
      notes.push(label);
      addBoost(el, 1.8);
    }
  }

  // 3. 地支三合局
  const sanHe: [string[], string, ElementName][] = [
    [["申", "子", "辰"], "申子辰三合水局", "水"],
    [["寅", "午", "戌"], "寅午戌三合火局", "火"],
    [["亥", "卯", "未"], "亥卯未三合木局", "木"],
    [["巳", "酉", "丑"], "巳酉丑三合金局", "金"],
  ];
  for (const [triple, label, el] of sanHe) {
    if (triple.every((b) => bSet.has(b))) {
      notes.push(label);
      addBoost(el, 1.2);
    }
  }

  // 4. 地支三刑（無恩之刑、恃勢之刑）
  if (["寅", "巳", "申"].every((b) => bSet.has(b))) notes.push("寅巳申三刑（無恩之刑・慎防合約與急變）");
  if (["丑", "戌", "未"].every((b) => bSet.has(b))) notes.push("丑戌未三刑（恃勢之刑・土旺忌執拗）");

  const sixCombos: [string, string, string][] = [
    ["子", "丑", "子丑六合土"], ["寅", "亥", "寅亥六合木"], ["卯", "戌", "卯戌六合火"],
    ["辰", "酉", "辰酉六合金"], ["巳", "申", "巳申六合水"], ["午", "未", "午未六合土"],
  ];
  const sixClashes: [string, string, string][] = [
    ["子", "午", "子午相沖"], ["丑", "未", "丑未相沖"], ["寅", "申", "寅申相沖"],
    ["卯", "酉", "卯酉相沖"], ["辰", "戌", "辰戌相沖"], ["巳", "亥", "巳亥相沖"],
  ];
  const sixHarms: [string, string, string][] = [
    ["子", "未", "子未相害"], ["丑", "午", "丑午相害"], ["寅", "巳", "寅巳刑害"],
    ["卯", "辰", "卯辰相害"], ["申", "亥", "申亥相害"], ["酉", "戌", "酉戌相害"],
  ];
  const selfPunish = new Set(["辰", "午", "酉", "亥"]);

  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      const a = pillars[i].zhi;
      const b = pillars[j].zhi;
      if (a === b) {
        if (selfPunish.has(a)) {
          notes.push(`${pillars[i].label[0]}${pillars[j].label[0]}見${a}${b}自刑`);
        }
        continue;
      }
      if ((a === "子" && b === "卯") || (a === "卯" && b === "子")) {
        notes.push(`${pillars[i].label[0]}${pillars[j].label[0]}逢子卯無禮之刑`);
      }
      for (const [x, y, lbl] of sixCombos) {
        if ((a === x && b === y) || (a === y && b === x)) {
          notes.push(`${pillars[i].label[0]}${pillars[j].label[0]}見${lbl}`);
        }
      }
      for (const [x, y, lbl] of sixClashes) {
        if ((a === x && b === y) || (a === y && b === x)) {
          notes.push(`${pillars[i].label[0]}${pillars[j].label[0]}逢${lbl}`);
        }
      }
      for (const [x, y, lbl] of sixHarms) {
        if ((a === x && b === y) || (a === y && b === x)) {
          notes.push(`${pillars[i].label[0]}${pillars[j].label[0]}見${lbl}`);
        }
      }
    }
  }
  return { notes: Array.from(new Set(notes)).slice(0, 6), elementBoosts };
}

function yearGanZhi(year: number): string {
  const offset = ((year - 4) % 60 + 60) % 60;
  return STEMS[offset % 10] + BRANCHES[offset % 12];
}

export function calculateBazi(input: BirthInput): BaziResult {
  const trueSolar = computeTrueSolarTime(
    input.date,
    input.time,
    input.longitude ?? 120.0,
    input.timezoneOffset ?? 8
  );
  const { year, month, day, hour, minute } = trueSolar.solarDate;

  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();

  const yearGan = ec.getYearGan();
  const yearZhi = ec.getYearZhi();
  const monthGan = ec.getMonthGan();
  const monthZhi = ec.getMonthZhi();
  const dayGan = ec.getDayGan();
  const dayZhi = ec.getDayZhi();
  const timeGan = ec.getTimeGan();
  const timeZhi = ec.getTimeZhi();

  const buildPillar = (
    label: PillarDetail["label"],
    gan: string,
    zhi: string,
    hideGans: string[],
    naYin: string,
    lifeStage: string,
    kongWang: string
  ): PillarDetail => ({
    label,
    gan,
    zhi,
    ganZhi: gan + zhi,
    ganElement: GAN_ELEMENT[gan],
    zhiElement: ZHI_ELEMENT[zhi],
    tenGod: label === "日柱" ? "日主" : getTenGod(dayGan, gan),
    hiddenStems: hideGans.map((hg) => ({
      gan: hg,
      element: GAN_ELEMENT[hg],
      tenGod: getTenGod(dayGan, hg),
    })),
    naYin: SIXTY_JIAZI_DB[gan + zhi]?.naYin || naYin,
    lifeStage,
    kongWang,
  });

  const pillars: PillarDetail[] = [
    buildPillar("年柱", yearGan, yearZhi, ec.getYearHideGan(), ec.getYearNaYin(), ec.getYearDiShi(), ec.getYearXunKong()),
    buildPillar("月柱", monthGan, monthZhi, ec.getMonthHideGan(), ec.getMonthNaYin(), ec.getMonthDiShi(), ec.getMonthXunKong()),
    buildPillar("日柱", dayGan, dayZhi, ec.getDayHideGan(), ec.getDayNaYin(), ec.getDayDiShi(), ec.getDayXunKong()),
    buildPillar("時柱", timeGan, timeZhi, ec.getTimeHideGan(), ec.getTimeNaYin(), ec.getTimeDiShi(), ec.getTimeXunKong()),
  ];

  // Five-element weighted distribution incorporating REAL Hidden Stem ratios (本氣/中氣/餘氣)
  // Month branch carries seasonal command weight 2.8x; Day branch 1.5x; Year/Hour 1.1x
  const weights: Record<ElementName, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  const counts: Record<ElementName, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  const hiddenSplits: Record<number, number[]> = {
    1: [1.0],
    2: [0.7, 0.3],
    3: [0.6, 0.28, 0.12],
  };

  pillars.forEach((p, idx) => {
    const ganW = idx === 2 ? 1.2 : 1.0;
    const zhiW = idx === 1 ? 2.8 : idx === 2 ? 1.5 : 1.1;
    weights[p.ganElement] += ganW;
    counts[p.ganElement] += 1;
    counts[p.zhiElement] += 1;

    const splits = hiddenSplits[p.hiddenStems.length] || [1.0];
    if (p.hiddenStems.length > 0) {
      p.hiddenStems.forEach((hs, hIdx) => {
        weights[hs.element] += zhiW * (splits[hIdx] ?? 0.1);
      });
    } else {
      weights[p.zhiElement] += zhiW;
    }
  });

  // Apply authentic 三會 / 三合 / 天干五合 elemental transformation boosts before normalizing weights
  const { notes: interactions, elementBoosts } = detectStemAndBranchInteractions(pillars);
  for (const [el, boost] of Object.entries(elementBoosts)) {
    if (boost) weights[el as ElementName] += boost;
  }

  const totalW = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const elements = (["木", "火", "土", "金", "水"] as ElementName[]).reduce((acc, el) => {
    acc[el] = {
      count: counts[el],
      weight: Math.round(weights[el] * 10) / 10,
      pct: Math.round((weights[el] / totalW) * 100),
    };
    return acc;
  }, {} as Record<ElementName, { count: number; weight: number; pct: number }>);

  // Day Master strength (得令 / 得地 / 得勢)
  const dmEl = GAN_ELEMENT[dayGan];
  const resourceEl = ELEMENT_PRODUCED_BY[dmEl];
  const outputEl = ELEMENT_PRODUCES[dmEl];
  const wealthEl = ELEMENT_CONTROLS[dmEl];
  const powerEl = ELEMENT_CONTROLLED_BY[dmEl];

  const monthMainEl = pillars[1].hiddenStems[0]?.element || ZHI_ELEMENT[monthZhi];
  const deLing = monthMainEl === dmEl || monthMainEl === resourceEl;

  let deDiCount = 0;
  for (const p of pillars) {
    if (p.zhiElement === dmEl || p.zhiElement === resourceEl || p.hiddenStems.some((h) => h.element === dmEl)) {
      deDiCount += 1;
    }
  }
  let deShiCount = 0;
  for (const p of [pillars[0], pillars[1], pillars[3]]) {
    if (p.ganElement === dmEl || p.ganElement === resourceEl) deShiCount += 1;
  }

  const supportWeight = weights[dmEl] + weights[resourceEl];
  const strengthScore = Math.min(96, Math.max(6, Math.round((supportWeight / totalW) * 100)));

  const isTrueFollow = strengthScore < 20 && deDiCount === 0 && !deLing;

  let strengthLabel: BaziResult["dayMaster"]["strengthLabel"] = "中和";
  if (strengthScore >= 72) strengthLabel = "身極旺";
  else if (strengthScore >= 58) strengthLabel = "身旺";
  else if (strengthScore >= 52) strengthLabel = "中和偏旺";
  else if (strengthScore >= 46) strengthLabel = "中和";
  else if (strengthScore >= 38) strengthLabel = "中和偏弱";
  else if (!isTrueFollow && strengthScore >= 20) strengthLabel = "身弱";
  else strengthLabel = "從格傾向";

  const isStrong = strengthScore >= 52;
  // True Follow-Weak (從格) follows the dominant non-support elements instead of fighting them!
  let xiYong: ElementName[];
  let jiShen: ElementName[];
  if (isTrueFollow) {
    const dominantNonSupport = ([outputEl, wealthEl, powerEl] as ElementName[]).sort(
      (a, b) => weights[b] - weights[a]
    );
    xiYong = dominantNonSupport.slice(0, 2);
    jiShen = [resourceEl, dmEl];
  } else if (isStrong) {
    // Prioritize weaker among [output, wealth, power] for balance
    xiYong = [outputEl, wealthEl, powerEl];
    jiShen = [dmEl, resourceEl];
  } else {
    xiYong = [resourceEl, dmEl];
    jiShen = [powerEl, wealthEl, outputEl];
  }

  // Authentic《子平真詮》透干取格 +《三命通會》六十甲子日柱精批 + 扶抑×調候無衝突合參
  const pattern = determinePattern(dayGan, monthZhi, pillars[1].hiddenStems, [yearGan, monthGan, timeGan]);
  const tiaoHou = getSeasonalTiaoHou(dayGan, monthZhi, xiYong, jiShen, strengthLabel, strengthScore);
  const jiaziInfo = SIXTY_JIAZI_DB[pillars[2].ganZhi];

  // Authentic 24-Star ZiPing & Daoist ShenSha scan
  const shenSha: BaziResult["shenSha"] = [];
  const allBranches = pillars.map((p) => ({ label: p.label, zhi: p.zhi }));
  const tianYiTargets = TIAN_YI[dayGan] || [];
  const taiJiTargets = TAI_JI_GUIREN[dayGan] || [];
  const yueDeTarget = YUE_DE_GUIREN[monthZhi];
  const tianDeTarget = TIAN_DE_GUIREN[monthZhi];

  if (KUI_GANG_DAYS.has(pillars[2].ganZhi)) {
    shenSha.push({ name: "魁罡貴人", pillar: "日柱", meaning: "剛毅果斷、掌權領袖氣場極強，最喜純粹有制、忌刑沖混雜" });
  }
  if (SHI_E_DA_BAI.has(pillars[2].ganZhi)) {
    shenSha.push({ name: "十惡大敗", pillar: "日柱", meaning: "花錢大手筆或初期財務節奏起伏大，透過強制自動化儲蓄與資產配置即可化解" });
  }
  if (YIN_CHA_YANG_CUO.has(pillars[2].ganZhi)) {
    shenSha.push({ name: "陰差陽錯", pillar: "日柱", meaning: "親密關係與家庭觀念較有主見，溝通宜直白透明、晚婚或獨立空間更和睦" });
  }
  for (const p of pillars) {
    if (tianDeTarget && (p.gan === tianDeTarget || p.zhi === tianDeTarget)) {
      shenSha.push({ name: "天德貴人", pillar: p.label, meaning: "道統至善護佑吉星，一生逢凶化吉、關鍵時刻常得天時與清望貴人相助" });
    }
    if (yueDeTarget && p.gan === yueDeTarget) {
      shenSha.push({ name: "月德貴人", pillar: p.label, meaning: "天然護身福德吉神，遇險易化險為夷、得正向口碑加持" });
    }
  }
  for (const b of allBranches) {
    if (tianYiTargets.includes(b.zhi)) {
      shenSha.push({ name: "天乙貴人", pillar: b.label, meaning: "逢凶化吉、關鍵時刻易得貴人提攜（最尊吉神）" });
    }
    if (LU_SHEN[dayGan] === b.zhi) {
      shenSha.push({ name: "祿神", pillar: b.label, meaning: "衣祿自足、根氣深厚，主憑自身專業立身致富" });
    }
    if (JIN_YU[dayGan] === b.zhi) {
      shenSha.push({ name: "金輿", pillar: b.label, meaning: "坐擁資源乘輿之象，主體面生活、優質人脈與伴侶實質助力" });
    }
    if (WEN_CHANG[dayGan] === b.zhi) {
      shenSha.push({ name: "文昌貴人", pillar: b.label, meaning: "思維敏銳、利於學習研究與內容表達輸出" });
    }
    if (GUO_YIN_GUIREN[dayGan] === b.zhi) {
      shenSha.push({ name: "國印貴人", pillar: b.label, meaning: "誠信可靠、具組織掌權印信與長遠公信力" });
    }
    if (taiJiTargets.includes(b.zhi)) {
      shenSha.push({ name: "太極貴人", pillar: b.label, meaning: "悟性深厚、擅長洞察底層規律、道學與哲思研究" });
    }
    if (getJiangXing(yearZhi) === b.zhi || getJiangXing(dayZhi) === b.zhi) {
      shenSha.push({ name: "將星", pillar: b.label, meaning: "具統帥管理氣魄與組織執行力，適合帶隊承擔核心專案" });
    }
    if (TIAN_YI_DOCTOR[monthZhi] === b.zhi) {
      shenSha.push({ name: "天醫星", pillar: b.label, meaning: "對身心養生、醫療健康或心理療癒具天然靈覺與助人緣" });
    }
    if (YANG_REN_TRUE[dayGan] === b.zhi) {
      shenSha.push({ name: "真羊刃", pillar: b.label, meaning: "陽干剛烈魄力極強，宜制化為權，防急躁冒進" });
    }
    if (HONG_LUAN[yearZhi] === b.zhi) {
      shenSha.push({ name: "紅鸞星", pillar: b.label, meaning: "主情感喜慶、審美魅力與良緣互動升溫" });
    }
    if (TIAN_XI[yearZhi] === b.zhi) {
      shenSha.push({ name: "天喜星", pillar: b.label, meaning: "喜悅人緣、合作和諧與家族慶典添福吉兆" });
    }
    if (HONG_YAN[dayGan] === b.zhi) {
      shenSha.push({ name: "紅豔煞", pillar: b.label, meaning: "自帶藝術感性與獨特個人魅力，宜專注審美表達並守好情感界線" });
    }
    if (getYiMa(yearZhi) === b.zhi || getYiMa(dayZhi) === b.zhi) {
      shenSha.push({ name: "驛馬", pillar: b.label, meaning: "主變動遠行、跨境發展或頻繁轉場求財" });
    }
    if (getTaoHua(yearZhi) === b.zhi || getTaoHua(dayZhi) === b.zhi) {
      shenSha.push({ name: "咸池桃花", pillar: b.label, meaning: "人緣魅力與公眾影響力強，利於社交傳播" });
    }
    if (getHuaGai(yearZhi) === b.zhi || getHuaGai(dayZhi) === b.zhi) {
      shenSha.push({ name: "華蓋", pillar: b.label, meaning: "獨立思考、重精神世界與藝術道學領悟力" });
    }
    if (GU_CHEN[yearZhi] === b.zhi) {
      shenSha.push({ name: "孤辰", pillar: b.label, meaning: "精神獨立性強、喜靜思獨處，適合深度研究與獨立決策" });
    }
    if (GUA_SU[yearZhi] === b.zhi) {
      shenSha.push({ name: "寡宿", pillar: b.label, meaning: "重內在靈魂契合而非流於表面社交，貴在適度向親近者敞開心扉" });
    }
    if (getJieSha(yearZhi) === b.zhi) {
      shenSha.push({ name: "劫煞", pillar: b.label, meaning: "遇突發變故反應敏捷；喜用時化作破局機敏，忌神時宜防衝動決策" });
    }
    if (getWangShen(yearZhi) === b.zhi) {
      shenSha.push({ name: "亡神", pillar: b.label, meaning: "城府謀略深沉善於籌劃，宜保心念澄明、切忌過度算計內耗" });
    }
  }
  const uniqueShenSha = Array.from(
    new Map(shenSha.map((s) => [`${s.name}:${s.pillar}`, s])).values()
  ).slice(0, 14);

  // Authentic Three-Yuan Extra Pillars (《淵海子平》《三命通會》& ZHENYI-ORG/Zhenyi-bazi 胎元・胎息・命宮・身宮)
  const taiYuanGZ = ec.getTaiYuan();
  const taiXiGZ = ec.getTaiXi();
  const mingGongGZ = ec.getMingGong();
  const shenGongGZ = ec.getShenGong();
  const threePillarsExtra: BaziResult["threePillarsExtra"] = [
    {
      label: "胎元",
      ganZhi: taiYuanGZ,
      naYin: SIXTY_JIAZI_DB[taiYuanGZ]?.naYin || toTraditionalDaoistText(ec.getTaiYuanNaYin()),
      role: "受胎先天根氣，主原生體質與潛在起點資源",
    },
    {
      label: "胎息",
      ganZhi: taiXiGZ,
      naYin: SIXTY_JIAZI_DB[taiXiGZ]?.naYin || "先天息氣",
      role: "日柱天合地合所化，主內在呼吸元氣與抗壓韌性",
    },
    {
      label: "命宮",
      ganZhi: mingGongGZ,
      naYin: SIXTY_JIAZI_DB[mingGongGZ]?.naYin || toTraditionalDaoistText(ec.getMingGongNaYin()),
      role: "神煞歸宿之所，如人之居室，定一生心性志趣與貴格高低",
    },
    {
      label: "身宮",
      ganZhi: shenGongGZ,
      naYin: SIXTY_JIAZI_DB[shenGongGZ]?.naYin || toTraditionalDaoistText(ec.getShenGongNaYin()),
      role: "後天行運落腳處，主 35 歲後中晚年事業定型與安身之道",
    },
  ];

  // MangPai Work Mechanics (盲派做功與六穿評估)
  const mangPaiWork = evaluateMangPaiWork(pillars, interactions);

  // Authentic Daoist Metaphysics Profile (道曆・太歲・北斗本命・袁天罡稱骨・下元九運)
  const tao = lunar.getTao();
  const targetYearVal = input.targetYear || new Date().getFullYear();
  const targetYearGZ = yearGanZhi(targetYearVal);
  const birthYearGZ = yearGan + yearZhi;
  const xiuName = `${toTraditionalDaoistText(lunar.getXiu())}${lunar.getZheng()}${toTraditionalDaoistText(lunar.getAnimal())}宿`;
  const daoistProfile: BaziResult["daoistProfile"] = {
    taoCalendarYear: `道曆 ${toTraditionalDaoistText(tao.getYearInChinese())} 年`,
    taoFullDate: toTraditionalDaoistText(tao.toFullString()),
    natalXiu: {
      name: xiuName,
      fourSymbol: FOUR_SYMBOLS_BY_GONG[lunar.getGong()] || "四象二十八宿",
      luck: lunar.getXiuLuck(),
      song: toTraditionalDaoistText(lunar.getXiuSong()),
    },
    pengZuTaboo: `${toTraditionalDaoistText(lunar.getPengZuGan())}；${toTraditionalDaoistText(lunar.getPengZuZhi())}`,
    natalZhiXing: `${lunar.getZhiXing()}日（${lunar.getDayTianShen()}・${lunar.getDayTianShenType()}）`,
    natalDirections: {
      xi: lunar.getDayPositionXiDesc(),
      cai: lunar.getDayPositionCaiDesc(),
      fu: lunar.getDayPositionFuDesc(),
    },
    taiSui: evaluateTaiSui(birthYearGZ, targetYearVal, targetYearGZ),
    beiDouStar: getBeiDouBenMingStar(yearZhi),
    boneWeight: calculateBoneWeight(birthYearGZ, lunar.getMonth(), lunar.getDay(), timeZhi),
    jiuYun: evaluateJiuYunResonance(dmEl, xiYong, jiShen),
  };

  // Authentic Nine-Classics Verbatim Citations + Modern Plain-Language Translations
  const citations: ClassicalCitation[] = [
    {
      book: "《子平真詮》",
      topic: `格局定性：${pattern.name}`,
      excerpt: "「八字用神，專求月令，以日干配月令地支，而生克不同，格局分焉。凡看格局，先觀月令透干。」",
      interpretation: pattern.desc,
      plainTranslation: `白話來說，你的原廠職涯設定屬於【${pattern.name}】——重點不是跟別人拼全能，而是把這張王牌打在最對的職場或商業舞台上，最容易快速拉開差距。`,
      basis: pattern.basis,
    },
    {
      book: "《窮通寶典》",
      topic: `十干調候：${dayGan}${dmEl}生於${monthZhi}月`,
      excerpt: tiaoHou.excerpt,
      interpretation: tiaoHou.text,
      plainTranslation: `古人把你的生辰比喻成季節氣候：生於${monthZhi}月的${dayGan}${dmEl}最需要【${tiaoHou.yong}】來調節溫度與節奏，日常多親近對應五行環境與人脈，情緒穩定度與貴人運會明顯升級。`,
      basis: `《欄江網》${getSeasonKey(monthZhi)}月${dayGan}日調候法則（主用：${tiaoHou.yong}）`,
    },
    {
      book: "《滴天髓》",
      topic: `十干本性與衰旺：${dayGan}${dmEl} · ${strengthLabel}（${strengthScore}分）`,
      excerpt: DI_TIAN_SUI_STEM[dayGan] || "「能知衰旺之真機，其於三命之奧，思過半矣。」",
      interpretation: isTrueFollow
        ? `原局印比無根（得地 0 柱，幫身比重僅 ${strengthScore}%），呈「從格傾向」，依《滴天髓》順勢而從，喜順從【${xiYong.join("、")}】大勢，切忌逆勢微弱印比破格（仍須結合大運驗證真假從）。`
        : isStrong
        ? `命局印比幫身比重達 ${strengthScore}%（得令：${deLing ? "是" : "否"}，得地 ${deDiCount} 柱，含藏干加權），氣勢偏旺，宜以【${xiYong.join("、")}】洩秀耗身取貴。`
        : `命局印比幫身比重為 ${strengthScore}%（得令：${deLing ? "是" : "否"}，得地 ${deDiCount} 柱，含藏干加權），宜以【${xiYong.join("、")}】生扶強根，忌再逢【${jiShen.slice(0, 2).join("、")}】過度克洩。`,
      plainTranslation: isTrueFollow
        ? `你天生具備極高的環境適應與「借大勢起飛」天賦，關鍵是選對賽道與平台順勢而行，不必硬碰硬跟大趨勢對作。`
        : isStrong
        ? `你的內在電池與抗壓度非常充沛！人生加分法是「主動輸出作品、帶團隊、扛大責任」，愈敢把能量往【${xiYong.join("、")}】方向釋放，成就愈高。`
        : `你屬於「高敏銳度、善借力型」命格，千萬別自己一個人悶頭扛所有壓力——找對貴人導師、好平台與互補夥伴（補【${xiYong.join("、")}】），反而能四兩撥千斤。`,
      basis: `藏干加權五行：木${elements.木.pct}% 火${elements.火.pct}% 土${elements.土.pct}% 金${elements.金.pct}% 水${elements.水.pct}%`,
    },
    {
      book: "《三命通會》",
      topic: `六十甲子日柱精批：${pillars[2].ganZhi}（${pillars[2].naYin} · ${jiaziInfo?.archetype || "本命日柱"}）`,
      excerpt: `「日干為己身，日支為配偶與根基。」${jiaziInfo ? `【${pillars[2].ganZhi}日柱】：${jiaziInfo.classicalNote}` : ""}`,
      interpretation: `日柱【${pillars[2].ganZhi}】坐下主氣【${pillars[2].hiddenStems[0]?.tenGod || "比肩"}】，十二長生居【${pillars[2].lifeStage}】，時干【${pillars[3].tenGod}】主中晚運收成。${
        interactions.length > 0
          ? `原局地支呈現【${interactions.join("、")}】，對事業節奏與關係互動具顯著牽動。`
          : "原局四支無劇烈六沖，結構相對平穩內斂。"
      }`,
      plainTranslation: `日柱就是你的「核心個性＋親密關係底色」：你屬於【${jiaziInfo?.archetype || "穩健自主型"}】，伴侶與長期夥伴最看重【${pillars[2].hiddenStems[0]?.tenGod || "比肩"}】式的互動頻率，中晚年則靠【${pillars[3].tenGod}】累積長線回報。`,
      basis: `日柱納音【${pillars[2].naYin}】${jiaziInfo?.specialTags?.length ? `｜日柱特徵：${jiaziInfo.specialTags.join("、")}` : ""}｜旬空【${pillars[2].kongWang}】`,
    },
    {
      book: "《淵海子平・三垣盲派》",
      topic: `三垣歸宿（命宮${mingGongGZ}・胎元${taiYuanGZ}）× ${mangPaiWork.primaryType}`,
      excerpt: "「神無廟無所歸，人無室無所棲，命無宮無所主；凡推命者，既看四柱，必參胎元、命宮、身宮以驗終身歸宿。」",
      interpretation: `命宮【${mingGongGZ}（${threePillarsExtra[2].naYin}）】、身宮【${shenGongGZ}（${threePillarsExtra[3].naYin}）】、胎元【${taiYuanGZ}（${threePillarsExtra[0].naYin}）】。${mangPaiWork.mechanism}${mangPaiWork.chuanAlerts.length > 0 ? ` 盲派穿害提醒：${mangPaiWork.chuanAlerts.join("；")}。` : ""}`,
      plainTranslation: `四柱看「你有什麼牌」，三垣與盲派做功看「你怎麼把牌打成業績」：你的核心做功屬於【${mangPaiWork.primaryType}】，中晚年落腳重心參考身宮【${shenGongGZ}】的能量走向。`,
      basis: `胎元${taiYuanGZ}｜胎息${taiXiGZ}｜命宮${mingGongGZ}｜身宮${shenGongGZ}`,
    },
  ];

  // DaYun calculation via lunar-typescript (exact solar-term 3-day = 1-year 起運算法)
  const genderFlag = input.gender === "male" ? 1 : 0;
  const yun = ec.getYun(genderFlag);
  const rawDaYun = yun.getDaYun();
  const daYun: DaYunItem[] = [];

  for (let i = 1; i < Math.min(rawDaYun.length, 9); i++) {
    const dy = rawDaYun[i];
    const gz = dy.getGanZhi();
    if (!gz || gz.length < 2) continue;
    const g = gz[0];
    const z = gz[1];
    const gEl = GAN_ELEMENT[g];
    const zEl = ZHI_ELEMENT[z];
    const favScore =
      (xiYong.includes(gEl) ? 1 : jiShen.includes(gEl) ? -1 : 0) +
      (xiYong.includes(zEl) ? 1.6 : jiShen.includes(zEl) ? -1.6 : 0);

    const favorability: DaYunItem["favorability"] =
      favScore >= 1 ? "喜用" : favScore <= -1 ? "忌神" : "中性";
    const tenGod = getTenGod(dayGan, g);
    daYun.push({
      index: i,
      startAge: dy.getStartAge(),
      endAge: dy.getEndAge(),
      startYear: dy.getStartYear(),
      endYear: dy.getEndYear(),
      ganZhi: gz,
      ganTenGod: tenGod,
      element: zEl,
      favorability,
      summary:
        favorability === "喜用"
          ? `【${tenGod}】主事且大運地支【${z}${zEl}】為喜用，宜把握擴張、累積資產與關鍵突破。`
          : favorability === "忌神"
          ? `大運地支【${z}${zEl}】偏忌，宜守成控槓桿、重現金流與風控，避免盲目擴張。`
          : `運勢平穩過渡，【${tenGod}】特質顯現，適合打磨技能與佈局長期籌碼。`,
    });
  }

  // Generate 45-year Fortune K-Line OHLC JSON (weighted by DaYun + Year GanZhi + Day/Month Branch Clashes)
  const fortuneKLine: FortuneKLinePoint[] = [];
  let prevClose = 55;
  const startKYear = Math.max(year + 15, (input.targetYear || new Date().getFullYear()) - 15);
  const clashes = ["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"];

  for (let y = startKYear; y < startKYear + 45; y++) {
    const age = y - year + 1;
    const lgz = yearGanZhi(y);
    const lg = lgz[0];
    const lz = lgz[1];
    const activeDy = daYun.find((d) => y >= d.startYear && y <= d.endYear) || daYun[0];
    const dyBoost = activeDy
      ? activeDy.favorability === "喜用"
        ? 8
        : activeDy.favorability === "忌神"
        ? -7
        : 1
      : 0;

    const gEl = GAN_ELEMENT[lg];
    const zEl = ZHI_ELEMENT[lz];
    const yearDelta =
      (xiYong.includes(gEl) ? 6 : jiShen.includes(gEl) ? -6 : 0) +
      (xiYong.includes(zEl) ? 9 : jiShen.includes(zEl) ? -8 : 0);

    const isDayClash = clashes.some((c) => c.includes(lz) && c.includes(dayZhi) && lz !== dayZhi);
    const isMonthClash = clashes.some((c) => c.includes(lz) && c.includes(monthZhi) && lz !== monthZhi);

    const open = Math.round(prevClose);
    const rawClose = Math.min(
      95,
      Math.max(
        18,
        open * 0.55 + (55 + dyBoost + yearDelta) * 0.45 + (isDayClash ? -5 : 2) + (isMonthClash ? -3 : 0)
      )
    );
    const close = Math.round(rawClose);
    const wickVol = isDayClash || isMonthClash ? 12 : 6;
    const high = Math.min(98, Math.max(open, close) + wickVol);
    const low = Math.max(10, Math.min(open, close) - (isDayClash ? 11 : isMonthClash ? 8 : 5));
    const trend: FortuneKLinePoint["trend"] = close > open + 1 ? "bull" : close < open - 1 ? "bear" : "flat";

    const lTenGod = getTenGod(dayGan, lg);
    const tags: string[] = [lTenGod];
    if (activeDy?.favorability === "喜用") tags.push("喜用大運");
    if (isDayClash) tags.push("沖日支波動");
    if (isMonthClash) tags.push("沖月令變動");
    if (xiYong.includes(zEl)) tags.push(`喜${zEl}`);

    fortuneKLine.push({
      year: y,
      age,
      ganZhi: lgz,
      daYun: activeDy?.ganZhi || "起運前",
      open,
      high,
      low,
      close,
      trend,
      highlight:
        trend === "bull"
          ? `${lgz}年【${lTenGod}】發力，流年地支【${lz}${zEl}】助勢，動能轉強`
          : trend === "bear"
          ? `${lgz}年波動加大${isDayClash ? "（逢日支六沖）" : isMonthClash ? "（逢月令提綱沖）" : ""}，宜先守後攻`
          : `${lgz}年結構換手整理，適合累積實力與耐心等待`,
      tags,
    });
    prevClose = close;
  }

  const prevJie = lunar.getPrevJieQi(false);
  const nextJie = lunar.getNextJieQi(false);

  // Six-Facet Comprehensive BaZi Commentary (性格 / 事業 / 財富 / 感情 / 健康養生 / 大運節律)
  const dominantElEntry = Object.entries(elements).sort((a, b) => b[1].pct - a[1].pct)[0];
  const weakestElEntry = Object.entries(elements).sort((a, b) => a[1].pct - b[1].pct)[0];
  const healthMap: Record<ElementName, string> = {
    木: "肝膽、筋骨、視力疲勞與情緒舒展",
    火: "心血管、睡眠節律、血壓與用腦過度上火",
    土: "脾胃消化、代謝濕氣與規律飲食節奏",
    金: "呼吸系統、鼻喉過敏、皮膚與肩頸緊繃",
    水: "腎氣泌尿、下肢循環、耳鳴與熬夜透支",
  };
  const peakDy = daYun.find((d) => d.favorability === "喜用") || daYun[2] || daYun[0];
  const spouseHiddenTg = pillars[2].hiddenStems[0]?.tenGod || "比肩";
  const hasPeach = uniqueShenSha.some((s) => s.name.includes("桃花"));
  const hasTianYi = uniqueShenSha.some((s) => s.name.includes("天乙"));

  const facetCommentaries: BaziFacetItem[] = [
    {
      key: "personality",
      title: "性格心性與處事底色",
      score: Math.min(95, Math.max(62, 74 + (deDiCount >= 2 ? 8 : 2))),
      badge: `${pillars[2].ganZhi}日柱 · ${jiaziInfo?.archetype.split("・")[0] || strengthLabel}`,
      analysis: `以【${dayGan}${dmEl}】為本元，呈「${strengthLabel}・${pattern.name}」結構。${jiaziInfo ? jiaziInfo.classicalNote : ""} 四柱天干見【${[pillars[0].tenGod, pillars[1].tenGod, pillars[3].tenGod].join("、")}】，外顯處事兼具${pillars[1].tenGod}的專業格調與${pillars[3].tenGod}的長遠考量。`,
      advice: isStrong
        ? `你內在動能充沛且主見鮮明，最適合透過高難度作品與系統化輸出釋放能量，切忌陷入原地空轉或過度強勢。`
        : `你心思細膩且善於借勢協作，關鍵在於先建立穩固的專業底盤與信任團隊，別把所有責任全扛在自己肩上。`,
      basis: `日柱${pillars[2].ganZhi}(${pillars[2].naYin})｜強弱 ${strengthScore} 分`,
    },
    {
      key: "career",
      title: "事業格局與職場賽道",
      score: Math.min(95, Math.max(60, 72 + (["正官格", "七殺格", "食神格", "偏財格", "建祿格"].includes(pattern.name) ? 10 : 5))),
      badge: `${pattern.name} · 月令${monthZhi}`,
      analysis: `${pattern.desc} 原局${hasTianYi ? "帶天乙貴人，關鍵晉升與轉型時刻易得長輩或高階資源提攜；" : "講求憑自身硬核實力與長期口碑突圍；"}時干【${pillars[3].tenGod}】主中晚年事業定型方向，適合往【${xiYong.join("、")}】五行對應領域深耕。`,
      advice: `優先選擇能發揮「${pattern.name}」壁壘的賽道，把核心能力產品化、系統化，遠比單純換公司更有長期槓桿。`,
      basis: pattern.basis,
    },
    {
      key: "wealth",
      title: "財富格局與理財節奏",
      score: Math.min(95, Math.max(58, 68 + (pillars.some((p) => p.tenGod.includes("財")) ? 12 : 4) + (isStrong ? 6 : 0))),
      badge: isStrong ? "身強任財・主動創富" : "先固根基・穩健複利",
      analysis: `原局五行【${dominantElEntry?.[0]}】最旺（${dominantElEntry?.[1].pct}%）、【${weakestElEntry?.[0]}】最弱（${weakestElEntry?.[1].pct}%）。${isStrong ? "身強可承受較大市場波動與商業風險，逢財星與食傷大運流年具備明顯財富躍升潛力。" : "屬專業現金流與團隊借力創富型，最忌在忌神年單兵高槓桿重倉，穩步定投與打造訂閱／顧問現金流最能留住大財。"}`,
      advice: `嚴守「喜用【${xiYong.join("、")}】波段進攻、忌神【${jiShen[0]}】年份鎖死現金流」的鐵律，避免情緒化追高。`,
      basis: `喜用神【${xiYong.join("、")}】｜忌神【${jiShen.join("、")}】`,
    },
    {
      key: "relationship",
      title: "感情婚姻與貴人互動",
      score: Math.min(94, Math.max(60, 75 - (interactions.some((i) => i.includes("沖")) ? 7 : 0) + (hasTianYi ? 6 : 0))),
      badge: `夫妻宮${dayZhi}（坐${spouseHiddenTg}）`,
      analysis: `日支【${dayZhi}】為配偶宮，主氣藏干為【${spouseHiddenTg}】，代表你在親密關係中重視實質默契與長期安全感。${hasPeach ? "命帶咸池桃花，天生具公眾親和力與人緣魅力；" : "感情偏向慢熱務實、重質不重量；"}${interactions.length > 0 ? `原局地支見【${interactions.join("、")}】，互動節奏張力較鮮明，溝通貴在透明直接。` : "原局地支平和無烈沖，相處節奏穩定長久。"}`,
      advice: `最理想伴侶與長期商業合夥人，以對方命局偏旺【${xiYong.join("或")}】五行者為上選，自然形成雙向補運。`,
      basis: `日支${dayZhi}藏干【${pillars[2].hiddenStems.map((h) => h.gan).join("")}】`,
    },
    {
      key: "health",
      title: "體質養生與《窮通》調候",
      score: Math.min(92, Math.max(62, 76 - ((dominantElEntry?.[1].pct ?? 20) >= 42 ? 8 : 0))),
      badge: `${getSeasonKey(monthZhi)}月調候 · 補${xiYong[0]}`,
      analysis: `依《窮通寶典》：${tiaoHou.text} 從五行過旺與偏缺觀察，命局【${dominantElEntry?.[0]}】氣較重而【${weakestElEntry?.[0]}】氣偏弱，日常養生宜特別照護「${healthMap[weakestElEntry?.[0] as ElementName] || "作息與代謝平衡"}」與「${healthMap[dominantElEntry?.[0] as ElementName] || "身心減壓"}」。`,
      advice: `規律睡眠與飲食是最直接的五行調候，日常居家與工作空間可適度增加【${xiYong.join("、")}】對應色系與自然採光。`,
      basis: `最旺${dominantElEntry?.[0]}(${dominantElEntry?.[1].pct}%) / 最弱${weakestElEntry?.[0]}(${weakestElEntry?.[1].pct}%)`,
    },
    {
      key: "luckRhythm",
      title: "大運起伏與黃金節點",
      score: Math.min(95, Math.max(64, 72 + daYun.filter((d) => d.favorability === "喜用").length * 5)),
      badge: peakDy ? `高峰運：${peakDy.ganZhi}（${peakDy.startAge}-${peakDy.endAge}歲）` : "大運平穩推進",
      analysis: `八步十年大運中，共有 ${daYun.filter((d) => d.favorability === "喜用").length} 步「喜用順風大運」。其中【${peakDy?.ganZhi || ""}大運（${peakDy?.startAge}–${peakDy?.endAge} 歲，${peakDy?.startYear}–${peakDy?.endYear}）】氣場最順應喜用，是擴大個人版圖與資產躍升的黃金十年。`,
      advice: `命好不如運好，運好不如踩準節奏——把重大轉型與擴張排在喜用大運，忌神運則重在修煉系統與累積口碑。`,
      basis: `八步大運起運排盤（${input.gender === "male" ? "乾造" : "坤造"}順逆）`,
    },
  ];

  return {
    solarText: `${solar.getYear()}年${solar.getMonth()}月${solar.getDay()}日 ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    lunarText: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()} ${lunar.getTimeZhi()}時`,
    zodiac: lunar.getYearShengXiao(),
    jieQiContext: `${prevJie?.getName() || "節氣"}後 · 距${nextJie?.getName() || "下節氣"}`,
    trueSolar,
    pillars,
    threePillarsExtra,
    mangPaiWork,
    daoistProfile,
    dayMaster: {
      gan: dayGan,
      element: dmEl,
      polarity: GAN_POLARITY[dayGan],
      strengthScore,
      strengthLabel,
      deLing,
      deDiCount,
      deShiCount,
      patternName: pattern.name,
      xiYong,
      jiShen,
      tiaoHou: tiaoHou.text,
    },
    elements,
    branchInteractions: interactions,
    dayPillarHighlight: jiaziInfo
      ? {
          archetype: jiaziInfo.archetype,
          specialTags: jiaziInfo.specialTags,
          classicalNote: jiaziInfo.classicalNote,
        }
      : undefined,
    facetCommentaries,
    shenSha: uniqueShenSha,
    citations,
    daYun,
    fortuneKLine,
  };
}

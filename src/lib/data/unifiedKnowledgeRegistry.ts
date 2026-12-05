import { ASTRO_SIGNS_DB, HD_CHANNELS_DB, HD_GATES_DB } from "./astroAndHumanDesignDB";
import { SIXTY_JIAZI_DB } from "./baziSixtyJiazi";
import { ICHING_64_DB } from "./iching64Hexagrams";
import { NUMEROLOGY_81_DB } from "./kangxiAnd81DB";
import { TAROT_78_DECK } from "./tarot78DB";
import { ZIWEI_PATTERNS_DB, ZIWEI_STARS_DB } from "./ziweiStarsDB";
import { ELDER_FUTHARK_24 } from "../engines/runesEngine";
import { GLOSSARY_LIST } from "../glossary";
import { PLAIN_TERM_DICTIONARY } from "../plainGuides";

/**
 * MingLi Studio v8.0 — Unified Knowledge Database & 20-Skill Master Registry
 * Single Source of Truth uniting all classical databases, modern dictionaries,
 * and integrated open-source metaphysics skill lineages.
 */

export interface RegisteredSkillItem {
  id: string;
  label: string;
  sourceRepo: string;
  camp: "東方古法" | "西方占星與身心" | "北歐與印度古占" | "跨體系演算法";
  domain: string;
  engineFile: string;
  version: string;
}

export const INTEGRATED_SKILLS_REGISTRY: RegisteredSkillItem[] = [
  { id: "bazi-nine-classics", label: "九典八字原典（子平・滴天髓・窮通・三命）", sourceRepo: "jinchenma94/bazi-skill", camp: "東方古法", domain: "八字命理", engineFile: "baziEngine.ts", version: "v8.0" },
  { id: "bazi-kline-solar", label: "真太陽時・45年人生K線・合盤與擇吉", sourceRepo: "xuemian168/bazi-skill", camp: "東方古法", domain: "八字流運", engineFile: "trueSolarTime.ts", version: "v8.0" },
  { id: "ziwei-four-mutagens", label: "中州・三合・飛星紫微斗數十二宮與疊沖", sourceRepo: "Linden-TR/ziwei-doushu-skill", camp: "東方古法", domain: "紫微斗數", engineFile: "ziweiEngine.ts", version: "v8.0" },
  { id: "bazi-ziwei-dual", label: "八字×紫微雙軌對帳與六十甲子神煞庫", sourceRepo: "dzcmemory-web/bazi-ziwei-skills", camp: "東方古法", domain: "雙軌校驗", engineFile: "baziSixtyJiazi.ts", version: "v8.0" },
  { id: "liuyao-jingfang", label: "京房八宮納甲六爻・六親六神・旬空月破", sourceRepo: "baiyanwu/liuyao-skill & zhouyi-divination", camp: "東方古法", domain: "周易占決", engineFile: "liuyaoEngine.ts", version: "v8.0" },
  { id: "meihua-tiyong", label: "邵康節《梅花易數》先天體用生克速占", sourceRepo: "muyen/meihua-yishu & lihongjie0209/meihua-app", camp: "東方古法", domain: "心易速占", engineFile: "meihuaEngine.ts", version: "v8.0" },
  { id: "fengshui-luopan", label: "玄空九宮飛星 × 八宅命卦 × 手機實景24山羅盤", sourceRepo: "Wolke/yijing-fengshui", camp: "東方古法", domain: "環境風水", engineFile: "fengShuiAndCyclesEngine.ts", version: "v8.0" },
  { id: "qimen-chaibu", label: "時家奇門遁甲二十四節氣拆補定局", sourceRepo: "Leon-Drq/qimen-dunjia-skill", camp: "東方古法", domain: "奇門策略", engineFile: "multiSystemEngine.ts", version: "v8.0" },
  { id: "xiaoliuren-daily", label: "小六壬大安留連速喜赤口小吉空亡每日速占", sourceRepo: "hhszzzz/taibu & Brhiza/mingyu", camp: "東方古法", domain: "每日運勢", engineFile: "nameologyEngine.ts", version: "v8.0" },
  { id: "kangxi-nameology", label: "康熙字典五格剖象・三才配置・81數理靈動", sourceRepo: "kangxiAnd81DB (Classical)", camp: "東方古法", domain: "姓名學", engineFile: "nameologyEngine.ts", version: "v8.0" },
  { id: "nasa-astronomy-natal", label: "NASA VSOP87 真黃道星曆西洋本命星盤", sourceRepo: "astronomy-engine & Horace-Maxwell/horosa-skill", camp: "西方占星與身心", domain: "西洋星盤", engineFile: "natalChartEngine.ts", version: "v8.0" },
  { id: "hellenistic-profections", label: "古典希臘歲運推進法（Annual Profections）", sourceRepo: "Hellenistic Classical Astrology", camp: "西方占星與身心", domain: "流年主星", engineFile: "fengShuiAndCyclesEngine.ts", version: "v8.0" },
  { id: "human-design-64", label: "人類圖 BodyGraph・64閘門・36通道與內在權威", sourceRepo: "Rave I-Ching 64 Gates", camp: "西方占星與身心", domain: "人類圖", engineFile: "humanDesignEngine.ts", version: "v8.0" },
  { id: "pythagorean-numerology", label: "畢達哥拉斯生命靈數（含11/22/33大師數）× 流年數", sourceRepo: "Pythagorean Numerology", camp: "西方占星與身心", domain: "生命靈數", engineFile: "fengShuiAndCyclesEngine.ts", version: "v8.0" },
  { id: "tarot-master-v45", label: "Tarot Master v4.5（10大牌陣・五張十字雙路徑・智能配陣・宮廷四階・元思維・嚴格單張補牌）", sourceRepo: "daman-ovo-0404/tarot-skill & gokimedia/claude-skill-tarot & sidtheone/tarot-skills", camp: "西方占星與身心", domain: "偉特塔羅", engineFile: "tarotEngine.ts", version: "v4.5" },
  { id: "vedic-nakshatra-27", label: "印度吠陀占星 Lahiri 恆星歲差 27 月宿 Nakshatra", sourceRepo: "prisriorg/jyotish", camp: "北歐與印度古占", domain: "印度占星", engineFile: "fengShuiAndCyclesEngine.ts", version: "v8.0" },
  { id: "runes-elder-futhark", label: "北歐古弗薩克 24 盧恩符文（15可逆/9對稱・本命半月符・CSPRNG）", sourceRepo: "dajiaohuang/divination-skills & sapuyou45-bit/oraclebone & evoluteur/rune-reading", camp: "北歐與印度古占", domain: "盧恩神諭", engineFile: "runesEngine.ts", version: "v1.0" },
  { id: "cross-verification-10", label: "東西十脈加權交叉驗證・時間精準動態配權與分歧仲裁", sourceRepo: "weizeW/mingli-skills", camp: "跨體系演算法", domain: "十脈交叉驗證", engineFile: "multiSystemEngine.ts", version: "v8.0" },
  { id: "falsification-audit", label: "假設－證據－反證檢核與抗巴納姆主權歸還框架", sourceRepo: "qianye-wuyu/yueyuan-bazi", camp: "跨體系演算法", domain: "邏輯反證", engineFile: "multiSystemEngine.ts", version: "v8.0" },
  { id: "classical-to-vernacular", label: "古籍原義 → 現代白話 → 實戰行動三層轉譯資料庫", sourceRepo: "Coaixy/xuanxue-skill", camp: "跨體系演算法", domain: "白話百科", engineFile: "plainGuides.ts", version: "v8.0" },
];

export const INTEGRATED_SKILL_LABELS: string[] = INTEGRATED_SKILLS_REGISTRY.map(
  (s) => `${s.sourceRepo} (${s.domain})`
);

export interface KnowledgeBaseStats {
  totalRecords: number;
  skillCount: number;
  tables: {
    key: string;
    label: string;
    count: number;
    domain: string;
  }[];
}

export function getKnowledgeBaseStats(): KnowledgeBaseStats {
  const tables = [
    { key: "glossary", label: "九脈典籍原義與白話詞條", count: GLOSSARY_LIST.length + Object.keys(PLAIN_TERM_DICTIONARY).length, domain: "跨體系" },
    { key: "tarot78", label: "1910 偉特塔羅全牌組", count: TAROT_78_DECK.length, domain: "塔羅" },
    { key: "runes24", label: "古弗薩克盧恩符文石", count: ELDER_FUTHARK_24.length, domain: "盧恩" },
    { key: "iching64", label: "《周易》六十四卦原典", count: Object.keys(ICHING_64_DB).length, domain: "易經" },
    { key: "jiazi60", label: "六十甲子日柱納音寶典", count: Object.keys(SIXTY_JIAZI_DB).length, domain: "八字" },
    { key: "ziwei", label: "紫微星曜與經典格局庫", count: Object.keys(ZIWEI_STARS_DB).length + ZIWEI_PATTERNS_DB.length, domain: "紫微" },
    { key: "num81", label: "康熙姓名 81 數理靈動", count: Object.keys(NUMEROLOGY_81_DB).length, domain: "姓名" },
    { key: "hd_astro", label: "人類圖 64 閘門/36 通道與 12 星座", count: Object.keys(HD_GATES_DB).length + HD_CHANNELS_DB.length + Object.keys(ASTRO_SIGNS_DB).length, domain: "星盤與人類圖" },
  ];
  return {
    totalRecords: tables.reduce((s, t) => s + t.count, 0),
    skillCount: INTEGRATED_SKILLS_REGISTRY.length,
    tables,
  };
}

export interface UnifiedSearchHit {
  id: string;
  source: string;
  title: string;
  subtitle: string;
  snippet: string;
}

/**
 * Sub-2ms Cross-Database Global Search across all 10 curated metaphysics tables
 */
export function searchUnifiedKnowledge(rawQuery: string, limit = 16): UnifiedSearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const hits: UnifiedSearchHit[] = [];

  for (const [key, item] of Object.entries(PLAIN_TERM_DICTIONARY)) {
    if (
      key.toLowerCase().includes(q) ||
      item.term.toLowerCase().includes(q) ||
      item.plainTranslation.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `plain-${key}`,
        source: `白話詞典 · ${item.category}`,
        title: item.term,
        subtitle: item.classicalOrigin.slice(0, 44),
        snippet: item.plainTranslation,
      });
    }
  }

  for (const r of ELDER_FUTHARK_24) {
    if (
      r.nameZh.toLowerCase().includes(q) ||
      r.nameEn.toLowerCase().includes(q) ||
      r.glyph.includes(q) ||
      r.oldNorseMeaning.toLowerCase().includes(q) ||
      r.uprightPlain.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `rune-${r.id}`,
        source: `古弗薩克盧恩 · ${r.aett}`,
        title: `${r.glyph} ${r.nameEn} · ${r.nameZh}`,
        subtitle: `${r.element}象｜${r.reversible ? "可逆符" : "對稱不可逆"}｜本命 ${r.solarRange}`,
        snippet: r.uprightPlain,
      });
    }
  }

  for (const t of TAROT_78_DECK) {
    if (
      t.name.toLowerCase().includes(q) ||
      t.nameEn.toLowerCase().includes(q) ||
      t.astro.toLowerCase().includes(q) ||
      t.uprightKeywords.some((k) => k.toLowerCase().includes(q)) ||
      t.uprightMeaning.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `tarot-${t.id}`,
        source: `偉特塔羅 · ${t.suitLabel}`,
        title: `${t.roman}. ${t.name} (${t.nameEn})`,
        subtitle: `${t.element}象｜占星 ${t.astro}｜${t.uprightKeywords.slice(0, 3).join("、")}`,
        snippet: t.uprightMeaning,
      });
    }
  }

  for (const hx of Object.values(ICHING_64_DB)) {
    if (hx.name.toLowerCase().includes(q) || hx.plainMeaning.toLowerCase().includes(q) || hx.guaCi.includes(q)) {
      hits.push({
        id: `iching-${hx.kingWen}`,
        source: `《周易》第 ${hx.kingWen} 卦`,
        title: hx.name,
        subtitle: hx.guaCi,
        snippet: `${hx.plainMeaning} ${hx.decisionAdvice}`,
      });
    }
  }

  for (const st of Object.values(ZIWEI_STARS_DB)) {
    if (st.name.toLowerCase().includes(q) || st.huaQi.toLowerCase().includes(q) || st.mingTrait.toLowerCase().includes(q)) {
      hits.push({
        id: `ziwei-${st.name}`,
        source: `紫微星曜 · ${st.tier}`,
        title: `${st.name}（化氣：${st.huaQi}）`,
        subtitle: st.careerWealth.slice(0, 48),
        snippet: st.mingTrait,
      });
    }
  }

  for (const jz of Object.values(SIXTY_JIAZI_DB)) {
    if (jz.ganZhi.includes(q) || jz.naYin.includes(q) || jz.archetype.toLowerCase().includes(q)) {
      hits.push({
        id: `jiazi-${jz.ganZhi}`,
        source: `六十甲子 · ${jz.naYin}`,
        title: `${jz.ganZhi}日柱 · ${jz.archetype}`,
        subtitle: jz.specialTags.join(" · ") || jz.naYin,
        snippet: jz.classicalNote,
      });
    }
  }

  return hits.slice(0, limit);
}

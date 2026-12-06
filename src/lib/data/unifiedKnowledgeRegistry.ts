import {
  ASTRO_HOUSES_DB,
  ASTRO_SIGNS_DB,
  HD_CHANNELS_DB,
  HD_GATES_DB,
} from "./astroAndHumanDesignDB";
import { SIXTY_JIAZI_DB } from "./baziSixtyJiazi";
import {
  BEIDOU_SEVEN_STARS,
  SIXTY_TAISUI_GENERALS,
  YUAN_TIANGANG_BONE_DB,
  YUAN_TIANGANG_FEMALE_BONE_DB,
} from "./daoistMetaphysicsDB";
import {
  MONTH_COMMANDER_SCHEDULE,
  NAYIN_30_CLASSICAL_DB,
  SPOUSE_PALACE_12_DB,
  TEN_GOD_WEALTH_MODES,
} from "./baziClassicalDeepDB";
import {
  BAZHAI_KUA_8_DB,
  FLYING_STARS_9_DB,
  HELLENISTIC_PROFECTIONS_12_DB,
  LIFE_PATH_12_DB,
  PERSONAL_YEAR_9_DB,
  TWENTY_FOUR_MOUNTAINS_DB,
  VEDIC_NAKSHATRAS_27_DB,
} from "./fengShuiAndCyclesDB";
import { ICHING_64_DB } from "./iching64Hexagrams";
import {
  FOUR_WORLDS,
  KABBALAH_22_PATHS,
  LURIANIC_CORE_CONCEPTS,
  SEPHIROTH_NODES,
  THREE_NEGATIVE_VEILS,
} from "./kabbalahTreeDB";
import { SACRED_GEMATRIA_LEXICON } from "../engines/kabbalahGematriaEngine";
import { KANGXI_CHAR_DB, NUMEROLOGY_81_DB } from "./kangxiAnd81DB";
import { SANCAI_125_DB, ZODIAC_RADICAL_RULES } from "./nameologyDeepDB";
import { TAROT_78_DECK } from "./tarot78DB";
import { TAROT_78_VISUAL_JUNG_DB } from "./tarotVisualJungDB";
import { RWS_PICTORIAL_78_DB } from "./tarotPictorialInteractionDB";
import { KB_MANIFEST } from "./kbManifest.generated";
import { ZIWEI_PATTERNS_DB, ZIWEI_STARS_DB } from "./ziweiStarsDB";
import {
  DITIANSUI_10_STEMS_DB,
  QIONGTONG_120_DB,
} from "./baziQiongtongDitiansuiDB";
import { SANMING_RISHI_120_DB } from "./sanmingRishi120DB";
import {
  DALIUREN_12_GENERALS_DB,
  DALIUREN_9_METHODS_DB,
} from "./daliurenCanonDB";
import { VIMSHOTTARI_9_DASHAS_DB } from "./vedicDasha9DB";
import { ZIWEI_CLASSICS_36_DB } from "./ziweiClassicsCanonDB";
import { ZIWEI_SIHUA_48_DB } from "./ziweiSiHuaFeiXingDB";
import { BAZI_SHENSHA_24_DB } from "./baziShenShaCanonDB";
import {
  BEHENIAN_FIXED_STARS_15_DB,
  ZODIAC_DECANS_36_DB,
} from "./astroClassicsCanonDB";
import { QIMEN_81_PATTERNS_DB } from "./qimen81PatternsDB";
import { PERIOD9_24_MOUNTAIN_DB } from "./fengShuiXuanKongDB";
import {
  ZENGSHAN_BUYI_16_RULES,
  ZHOUYI_DAXIANG_64_DB,
} from "./ichingClassicsCanonDB";
import { GENE_KEYS_64_DB } from "./geneKeys64DB";
import { ELDER_FUTHARK_24 } from "../engines/runesEngine";
import { GLOSSARY_LIST } from "../glossary";
import { PLAIN_TERM_DICTIONARY } from "../plainGuides";

/**
 * MingLi Studio v8.5 — Unified Knowledge Database & 20-Skill Master Registry
 * Single Source of Truth uniting all 12 structured metaphysics tables,
 * modern plain-language dictionaries, and integrated open-source skill lineages.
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
  { id: "bazi-nine-classics", label: "九典八字原典（《窮通寶鑑》120調候・《三命通會》120論日時・《滴天髓》十干全篇・人元司令分野・子平格局・18十神組合・30納音・三垣盲派・32神煞・十二流月）", sourceRepo: "jinchenma94/bazi-skill (★4,369) & banderzhm/ZhouYiLab (★171) & ChesterRa/mingpan (★143) & cantian-ai/bazi-mcp & qianye-wuyu/yueyuan-bazi & ZHENYI-ORG/Zhenyi-bazi", camp: "東方古法", domain: "八字命理", engineFile: "sanmingRishi120DB.ts", version: "v12.5" },
  { id: "daoist-canon-taisui", label: "道教命理正統檔案（袁天罡男女雙版102稱骨歌與八字重量計算・60甲子太歲星君・北斗七星本命・下元九運・28宿道曆）", sourceRepo: "Ficere/bonefate & Ficere/tianji & DepressionL/fortune-assistant & tianma-if/zhaoming & donma/LunarData & 6tail/lunar-typescript", camp: "東方古法", domain: "道教命理與稱骨", engineFile: "daoistMetaphysicsDB.ts", version: "v2.0" },
  { id: "bazi-kline-solar", label: "NASA 均時差真太陽時（42全球城市）・45年人生K線・合盤與擇吉", sourceRepo: "xuemian168/bazi-skill & astronomy-engine", camp: "東方古法", domain: "八字流運", engineFile: "trueSolarTime.ts", version: "v9.5" },
  { id: "wuxing-tongguan-tcm", label: "五行生克通關病藥（嚴格排除忌神橋樑）× 《黃帝內經》五臟子午流注養生 × 現代產業色票開運庫", sourceRepo: "bazi-wuxing-name-master & saibo-suanming-skill & metaphysics-classics-guide & veritasian/colorlife", camp: "東方古法", domain: "五行通關養生", engineFile: "wuxingDeepDB.ts", version: "v1.5" },
  { id: "ziwei-four-mutagens", label: "中州・三合・飛星紫微斗數 × 《紫微斗數全書・骨髓賦／太微賦》× 倪海廈《天紀》36條定富貴貧雜實盤古賦原典庫", sourceRepo: "Renhuai123/ziwei-doushu (★20,863) & SylarLong/iztro (★4,479) & openfate-ai/openfate-mcp (★166) & DestinyLinker/MingLi-Bench (★2,644)", camp: "東方古法", domain: "紫微斗數", engineFile: "ziweiClassicsCanonDB.ts", version: "v10.5" },
  { id: "bazi-ziwei-dual", label: "八字×紫微雙軌對帳與六十甲子神煞庫", sourceRepo: "dzcmemory-web/bazi-ziwei-skills", camp: "東方古法", domain: "雙軌校驗", engineFile: "baziSixtyJiazi.ts", version: "v8.5" },
  { id: "liuyao-jingfang", label: "三式占決整合：京房八宮納甲六爻・邵康節梅花易數・《大六壬指南》三傳十二天將九宗門 × 《周易・大象傳》64卦錯綜互卦 × 《增刪卜易》16斷卦鐵律", sourceRepo: "kentang2017/kinliuren (★120) & banderzhm/ZhouYiLab (★171) & ChesterRa/mingpan (★143) & muyen/decoding-iching (★37) & jianxinss/iching-64-motion (★188) & Johnson-Jia/liuyao-divination (★14)", camp: "東方古法", domain: "周易六壬", engineFile: "daliurenCanonDB.ts", version: "v11.0" },
  { id: "meihua-tiyong", label: "邵康節《梅花易數》先天體用生克速占", sourceRepo: "muyen/meihua-yishu & lihongjie0209/meihua-app", camp: "東方古法", domain: "心易速占", engineFile: "meihuaEngine.ts", version: "v8.5" },
  { id: "fengshui-luopan", label: "玄空九宮飛星 × 八宅命卦 × 六層實景24山奇門羅盤", sourceRepo: "voidforall/fengshui.skill & Wolke/yijing-fengshui & ChaoBaoxiaokun/compass", camp: "東方古法", domain: "環境風水", engineFile: "FengShuiLuopan.tsx", version: "v9.0" },
  { id: "qimen-chaibu", label: "時家轉盤奇門遁甲（拆補定局・九宮八門八神九星・空亡驛馬）× 《奇門遁甲統宗 × 御定奇門寶鑑》完整 81 剋應格局原典庫", sourceRepo: "qfdk/qimen (★214) & kentang2017/kinqimen (★195) & perfhelf/bigfishmarquis-qimen (★17) & SpenserCai/qimen-rs", camp: "東方古法", domain: "即時奇門", engineFile: "qimen81PatternsDB.ts", version: "v10.5" },
  { id: "qimen-anti-hallucination", label: "防幻覺確定性三段式排盤與奇門斷局規範", sourceRepo: "FANzR-arch/Numerologist_skills & dxbuyi/qimen.skill", camp: "東方古法", domain: "奇門風控", engineFile: "qimenLiveEngine.ts", version: "v9.0" },
  { id: "zeji-twelve-shichen", label: "當日十二時辰青龍黃道吉時 × 建除十二神 × 個人喜用共振", sourceRepo: "guanfujushi/guanfu-zeri-zeji", camp: "東方古法", domain: "時辰擇吉", engineFile: "qimenLiveEngine.ts", version: "v9.0" },
  { id: "xiaoliuren-daily", label: "小六壬大安留連速喜赤口小吉空亡每日速占", sourceRepo: "hhszzzz/taibu & Brhiza/mingyu", camp: "東方古法", domain: "每日運勢", engineFile: "nameologyEngine.ts", version: "v8.5" },
  { id: "kangxi-nameology", label: "康熙字典五格剖象（1,185 實查字＋542 簡轉繁正字還原）・正宗超81減80數理・125組三才吉凶原典・12生肖逐字字根實查・四維百分核帳", sourceRepo: "shunshi-ai/naming-mcp & shunshi-ai/kangxi-mcp & kansetsu7/awesome_name & hongyuanjia/wuge & ficeberg/cng & bazi-wuxing-name-master", camp: "東方古法", domain: "姓名學", engineFile: "nameologyEngine.ts", version: "v10.6" },
  { id: "nasa-astronomy-natal", label: "NASA VSOP87 真黃道星曆西洋本命星盤 × 36 黃道十度區間 Decans（聯動黃金黎明塔羅2–10）× 15 顆《Picatrix》貝赫尼亞恆星合相 × 古典尊貴・阿拉伯點・75年法達星限", sourceRepo: "vedika-io/xalen-ephemeris (★833) & openfate-ai/openfate-mcp (★166) & astronomy-engine & mdnm/kaabalah & g-battaglia/kerykeion", camp: "西方占星與身心", domain: "西洋星盤", engineFile: "astroClassicsCanonDB.ts", version: "v10.5" },
  { id: "hellenistic-profections", label: "古典希臘歲運推進法（Annual Profections 12宮）", sourceRepo: "Hellenistic Classical Astrology", camp: "西方占星與身心", domain: "流年主星", engineFile: "fengShuiAndCyclesDB.ts", version: "v8.5" },
  { id: "human-design-64", label: "人類圖 BodyGraph・64閘門・36通道・內在權威 × 基因天命（Gene Keys）全64閘門三階頻率光譜（陰影→天賦→悉地）", sourceRepo: "schokee/Astrolo (★16) & Rave I-Ching 64 Gates × Gene Keys", camp: "西方占星與身心", domain: "人類圖", engineFile: "geneKeys64DB.ts", version: "v10.0" },
  { id: "pythagorean-numerology", label: "畢達哥拉斯生命靈數（含11/22/33大師數）× 9年流年數", sourceRepo: "Pythagorean Numerology", camp: "西方占星與身心", domain: "生命靈數", engineFile: "fengShuiAndCyclesDB.ts", version: "v8.5" },
  { id: "tarot-master-v78", label: "偉特塔羅 v7.8（全78張 1910《塔羅圖鑰》純粹原典牌義庫・78張實圖三軸視線/身向/物品互動解法・榮格光明/陰影雙面原型・全78張真隨機洗牌切牌與實體牌入陣・四層不衝突流派分層）", sourceRepo: "dariusk/corpora (★5,128) & ekelen/tarot-api (★416) & Tarotoo-com/tarotoo-tarot-dataset (★14) & renanbotasse/tarot (★5) & secondwindlimited/tarovia-tarot-card-meanings & daman-ovo-0404/tarot-skill", camp: "西方占星與身心", domain: "偉特塔羅", engineFile: "tarot78DB.ts", version: "v7.8" },
  { id: "kabbalah-lurianic-tree", label: "3D/2D 卡巴拉生命之樹 × Liber 777 精準 132 組四界色階 × 希伯來 Gematria 引擎（Three.js程序水晶貼圖×Malkuth四元素分割球×Empress星點放射色紋×無極三幕0/00/000×10質點＋三層紗Da'at×22路徑四界同步變色×四制Gematria與Atbash密文×逆樹陰影Qliphoth）", sourceRepo: "adamblvck/open_777 (★47) & aj07mm/liber777json (★27) & avi-perl/Hebrew (★47) & yellis/Gematria (★23) & kennethreitz/kennethreitz.org (★16) & ctrlaltjakub/Toth-Tarot-Handbook (★10) & mdnm/kaabalah (★5) & tjr214/tree-of-life (★4)", camp: "西方占星與身心", domain: "卡巴拉生命之樹", engineFile: "KabbalahTree3DCanvas.tsx", version: "v3.5" },
  { id: "vedic-nakshatra-27", label: "印度吠陀占星 Lahiri 恆星歲差 27 月宿 Nakshatra × 《Brihat Parashara Hora Shastra》120年九大行星維姆肖塔里大運（Vimshottari Mahadasha × Antardasha）", sourceRepo: "vedika-io/xalen-ephemeris (★833) & teal33t/jyotish-api (★88) & PtPrashantTripathi/VedicJyotish (★25)", camp: "北歐與印度古占", domain: "印度占星", engineFile: "vedicDasha9DB.ts", version: "v10.0" },
  { id: "runes-elder-futhark", label: "北歐古弗薩克 24 盧恩符文（15可逆/9對稱・本命半月符）× 中西合璧 Bindrune 刺青與 9:16 朱砂印章鎖屏桌布（姓名轉古盧恩音譯・4部位黑/朱砂紅墨模擬）× 八字五行×卡巴拉 Liber 777 水晶手串工坊（15天然寶石珠徑手圍實算與水晶店配珠單匯出）", sourceRepo: "dajiaohuang/divination-skills & sapuyou45-bit/oraclebone & evoluteur/rune-reading & runafreyjasdottir/runavel & fbosch/rune-converter (★9) & ristir/erilaz-runic-font (★6) & adamblvck/open_777 (★47)", camp: "北歐與印度古占", domain: "盧恩合體符與水晶工坊", engineFile: "bindruneEngine.ts", version: "v2.5" },
  { id: "cross-verification-10", label: "東西十脈加權交叉驗證・時間精準動態配權與分歧仲裁", sourceRepo: "weizeW/mingli-skills", camp: "跨體系演算法", domain: "十脈交叉驗證", engineFile: "multiSystemEngine.ts", version: "v8.5" },
  { id: "falsification-audit", label: "假設－證據－反證檢核與抗巴納姆主權歸還框架", sourceRepo: "qianye-wuyu/yueyuan-bazi", camp: "跨體系演算法", domain: "邏輯反證", engineFile: "multiSystemEngine.ts", version: "v8.5" },
  { id: "classical-to-vernacular", label: "古籍原義 → 現代白話 → 實戰行動三層轉譯資料庫", sourceRepo: "Coaixy/xuanxue-skill", camp: "跨體系演算法", domain: "白話百科", engineFile: "plainGuides.ts", version: "v8.5" },
];

export const INTEGRATED_SKILL_LABELS: string[] = INTEGRATED_SKILLS_REGISTRY.map(
  (s) => `${s.sourceRepo} (${s.domain})`
);

export interface KnowledgeBaseStats {
  totalRecords: number;
  kangxiCharCount: number;
  skillCount: number;
  dbModuleCount: number;
  totalKb: number;
  curatedLiveRepoCount: number;
  curatedTotalStars: number;
  syncedAt: string;
  tables: {
    key: string;
    label: string;
    count: number;
    domain: string;
  }[];
}

export function getKnowledgeBaseStats(): KnowledgeBaseStats {
  const tables = [
    {
      key: "glossary",
      label: "十脈典籍原義與互動白話詞條",
      count: GLOSSARY_LIST.length + Object.keys(PLAIN_TERM_DICTIONARY).length,
      domain: "跨體系百科",
    },
    { key: "tarot78", label: "1910 偉特塔羅全牌組（含正逆位）", count: TAROT_78_DECK.length, domain: "塔羅" },
    {
      key: "tarot_visual_jung",
      label: "78 張偉特圖像密碼・實圖三軸互動與榮格雙面原型庫",
      count: Object.keys(TAROT_78_VISUAL_JUNG_DB).length + Object.keys(RWS_PICTORIAL_78_DB).length,
      domain: "塔羅榮格",
    },
    {
      key: "kabbalah_tree",
      label: "卡巴拉生命之樹（無極三幕・10質點＋Da'at・22路徑・Liber 777四界色階・24聖典Gematria詞條・盧里亞心法）",
      count:
        THREE_NEGATIVE_VEILS.length +
        SEPHIROTH_NODES.length +
        KABBALAH_22_PATHS.length +
        FOUR_WORLDS.length +
        LURIANIC_CORE_CONCEPTS.length +
        SACRED_GEMATRIA_LEXICON.length,
      domain: "卡巴拉",
    },
    { key: "runes24", label: "古弗薩克 24 盧恩符文石", count: ELDER_FUTHARK_24.length, domain: "盧恩" },
    {
      key: "iching64",
      label: "《周易》64卦・《大象傳》・《增刪卜易》16法・《大六壬指南》12天將與9宗門",
      count:
        Object.keys(ICHING_64_DB).length +
        Object.keys(ZHOUYI_DAXIANG_64_DB).length +
        ZENGSHAN_BUYI_16_RULES.length +
        DALIUREN_12_GENERALS_DB.length +
        DALIUREN_9_METHODS_DB.length,
      domain: "易經六壬",
    },
    {
      key: "jiazi60",
      label: "六十甲子・30納音・12司令分野・12夫妻宮・10神變現・24大神煞原典庫",
      count:
        Object.keys(SIXTY_JIAZI_DB).length +
        Object.keys(NAYIN_30_CLASSICAL_DB).length +
        Object.keys(MONTH_COMMANDER_SCHEDULE).length +
        Object.keys(SPOUSE_PALACE_12_DB).length +
        Object.keys(TEN_GOD_WEALTH_MODES).length +
        Object.keys(BAZI_SHENSHA_24_DB).length,
      domain: "八字",
    },
    {
      key: "qiongtong_ditiansui",
      label: "《窮通寶鑑》120調候 × 《三命通會》120論日時 × 《滴天髓》十干全篇",
      count:
        Object.keys(QIONGTONG_120_DB).length +
        Object.keys(SANMING_RISHI_120_DB).length +
        Object.keys(DITIANSUI_10_STEMS_DB).length,
      domain: "八字經典原典",
    },
    {
      key: "daoist_metaphysics",
      label: "道教命理正統庫（60甲子太歲星君・北斗七星本命・袁天罡男女雙版102稱骨歌）",
      count:
        Object.keys(SIXTY_TAISUI_GENERALS).length +
        BEIDOU_SEVEN_STARS.length +
        Object.keys(YUAN_TIANGANG_BONE_DB).length +
        Object.keys(YUAN_TIANGANG_FEMALE_BONE_DB).length,
      domain: "道教命理與稱骨",
    },
    {
      key: "ziwei",
      label: "紫微星曜・經典格局・《骨髓賦／天紀》36條原典 × 北派飛星四化48條",
      count:
        Object.keys(ZIWEI_STARS_DB).length +
        ZIWEI_PATTERNS_DB.length +
        ZIWEI_CLASSICS_36_DB.length +
        Object.keys(ZIWEI_SIHUA_48_DB).length,
      domain: "紫微古賦",
    },
    {
      key: "fengshui",
      label: "羅盤二十四山・下元九運坐向・玄空流年流月雙星・八宅命卦 × 《奇門遁甲統宗》81剋應格",
      count:
        TWENTY_FOUR_MOUNTAINS_DB.length +
        Object.keys(PERIOD9_24_MOUNTAIN_DB).length +
        Object.keys(FLYING_STARS_9_DB).length +
        Object.keys(BAZHAI_KUA_8_DB).length +
        Object.keys(QIMEN_81_PATTERNS_DB).length,
      domain: "風水奇門",
    },
    {
      key: "nakshatra27",
      label: "印度吠陀占星 27 月宿 Nakshatra × 9 星 120 年維姆肖塔里大運",
      count: VEDIC_NAKSHATRAS_27_DB.length + VIMSHOTTARI_9_DASHAS_DB.length,
      domain: "印度占星",
    },
    {
      key: "cycles",
      label: "生命靈數（含大師數）・流年數・希臘 12 宮歲運",
      count:
        Object.keys(LIFE_PATH_12_DB).length +
        Object.keys(PERSONAL_YEAR_9_DB).length +
        Object.keys(HELLENISTIC_PROFECTIONS_12_DB).length,
      domain: "靈數與歲運",
    },
    {
      key: "num81",
      label: "康熙 81 數理全表・125 組三才吉凶原典・12 生肖字根規則",
      count:
        Object.keys(NUMEROLOGY_81_DB).length +
        Object.keys(SANCAI_125_DB).length +
        Object.keys(ZODIAC_RADICAL_RULES).length,
      domain: "姓名學",
    },
    {
      key: "hd_astro",
      label: "人類圖 64 閘門/36 通道・基因天命 64 頻譜・占星 36 旬度・15 貝赫尼亞恆星",
      count:
        Object.keys(HD_GATES_DB).length +
        HD_CHANNELS_DB.length +
        Object.keys(GENE_KEYS_64_DB).length +
        Object.keys(ASTRO_SIGNS_DB).length +
        Object.keys(ASTRO_HOUSES_DB).length +
        ZODIAC_DECANS_36_DB.length +
        BEHENIAN_FIXED_STARS_15_DB.length,
      domain: "星盤與人類圖",
    },
    {
      key: "kangxi_chars",
      label: "康熙字典五格統一實查字庫（含簡轉繁正字還原）",
      count: Object.keys(KANGXI_CHAR_DB).length,
      domain: "字音部首",
    },
  ];
  return {
    totalRecords: tables.filter((t) => t.key !== "kangxi_chars").reduce((s, t) => s + t.count, 0),
    kangxiCharCount: Object.keys(KANGXI_CHAR_DB).length,
    skillCount: INTEGRATED_SKILLS_REGISTRY.length,
    dbModuleCount: KB_MANIFEST.dbFileCount,
    totalKb: KB_MANIFEST.totalKb,
    curatedLiveRepoCount: KB_MANIFEST.curatedLiveRepoCount,
    curatedTotalStars: KB_MANIFEST.curatedTotalStars,
    syncedAt: KB_MANIFEST.syncedAt,
    tables,
  };
}

export type UnifiedTargetTab =
  | "glossary"
  | "tarot78"
  | "runes24"
  | "ziwei"
  | "iching"
  | "jiazi"
  | "cycles"
  | "numhd";

export interface UnifiedSearchHit {
  id: string;
  source: string;
  title: string;
  subtitle: string;
  snippet: string;
  targetTab: UnifiedTargetTab;
}

/**
 * Sub-2ms Cross-Database Global Search across all 12 curated metaphysics tables
 */
export function searchUnifiedKnowledge(rawQuery: string, limit = 18): UnifiedSearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const hits: UnifiedSearchHit[] = [];

  for (const g of GLOSSARY_LIST) {
    if (
      g.term.toLowerCase().includes(q) ||
      g.short.toLowerCase().includes(q) ||
      g.detail.toLowerCase().includes(q) ||
      (g.sourceBook || "").toLowerCase().includes(q)
    ) {
      hits.push({
        id: `gloss-${g.term}`,
        source: `典籍術語 · ${g.category}`,
        title: g.term,
        subtitle: g.sourceBook || g.category,
        snippet: g.short,
        targetTab: "glossary",
      });
    }
  }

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
        targetTab: "glossary",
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
        targetTab: "runes24",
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
        targetTab: "tarot78",
      });
    }
  }

  for (const fsStar of Object.values(FLYING_STARS_9_DB)) {
    if (
      fsStar.name.toLowerCase().includes(q) ||
      fsStar.theme.toLowerCase().includes(q) ||
      fsStar.remedy.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `fs-star-${fsStar.num}`,
        source: `玄空飛星 · ${fsStar.nature}`,
        title: `${fsStar.name}（${fsStar.element}行）`,
        subtitle: fsStar.period9Role,
        snippet: `${fsStar.theme} — ${fsStar.remedy}`,
        targetTab: "cycles",
      });
    }
  }

  for (const m of TWENTY_FOUR_MOUNTAINS_DB) {
    if (
      `${m.name}山`.includes(q) ||
      m.name === q ||
      m.palace.toLowerCase().includes(q) ||
      m.plainNote.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `fs-mtn-${m.name}`,
        source: `羅盤二十四山 · ${m.dir}`,
        title: `${m.name}山（${m.deg}° · ${m.palace}）`,
        subtitle: `${m.yuanLong} · ${m.yinYang}${m.element} · ${m.rangeLabel}`,
        snippet: m.plainNote,
        targetTab: "cycles",
      });
    }
  }

  for (const nk of VEDIC_NAKSHATRAS_27_DB) {
    if (
      nk.nameZh.toLowerCase().includes(q) ||
      nk.nameEn.toLowerCase().includes(q) ||
      nk.ruler.toLowerCase().includes(q) ||
      nk.gift.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `nak-${nk.index}`,
        source: `印度 27 月宿 · #${nk.index}`,
        title: `${nk.nameZh} (${nk.nameEn})`,
        subtitle: `守護星 ${nk.ruler} · ${nk.siderealRange}`,
        snippet: nk.gift,
        targetTab: "cycles",
      });
    }
  }

  for (const lp of Object.values(LIFE_PATH_12_DB)) {
    if (
      lp.title.toLowerCase().includes(q) ||
      lp.trait.toLowerCase().includes(q) ||
      `靈數${lp.num}`.includes(q)
    ) {
      hits.push({
        id: `lp-${lp.num}`,
        source: `畢達哥拉斯生命靈數`,
        title: `${lp.num} 號 · ${lp.title}`,
        subtitle: lp.isMaster ? "高頻大師數" : "核心主命數",
        snippet: `${lp.trait}。${lp.advice}`,
        targetTab: "cycles",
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
        targetTab: "iching",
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
        targetTab: "ziwei",
      });
    }
  }

  for (const jz of Object.values(SIXTY_JIAZI_DB)) {
    if (jz.ganZhi.includes(q) || jz.naYin.includes(q) || jz.archetype.toLowerCase().includes(q) || jz.specialTags.some((t) => t.toLowerCase().includes(q))) {
      hits.push({
        id: `jiazi-${jz.ganZhi}`,
        source: `六十甲子 · ${jz.naYin}`,
        title: `${jz.ganZhi}日柱 · ${jz.archetype}`,
        subtitle: jz.specialTags.join(" · ") || jz.naYin,
        snippet: jz.classicalNote,
        targetTab: "jiazi",
      });
    }
  }

  for (const h of Object.values(ASTRO_HOUSES_DB)) {
    if (h.name.toLowerCase().includes(q) || h.domain.toLowerCase().includes(q)) {
      hits.push({
        id: `astro-h-${h.house}`,
        source: `西洋占星 12 宮`,
        title: h.name,
        subtitle: h.axis,
        snippet: `${h.domain} — ${h.practicalNote}`,
        targetTab: "numhd",
      });
    }
  }

  for (const s of SEPHIROTH_NODES) {
    if (
      s.name.toLowerCase().includes(q) ||
      s.zhName.includes(q) ||
      s.partzuf.toLowerCase().includes(q) ||
      s.essence.includes(q) ||
      s.lurianicNote.includes(q)
    ) {
      hits.push({
        id: `seph-${s.id}`,
        source: `卡巴拉生命之樹 · ${s.pillarLabel}`,
        title: `${s.isHidden ? "深淵" : `第 ${s.number} 質點`} ${s.zhName} ${s.name} (${s.hebrew})`,
        subtitle: `${s.partzuf} · ${s.tarotGroup}`,
        snippet: `${s.essence} ${s.lurianicNote}`,
        targetTab: "glossary",
      });
    }
  }

  for (const lc of LURIANIC_CORE_CONCEPTS) {
    if (
      lc.term.toLowerCase().includes(q) ||
      lc.zhTitle.includes(q) ||
      lc.summary.includes(q) ||
      lc.tarotApplication.includes(q)
    ) {
      hits.push({
        id: `lurianic-${lc.key}`,
        source: `盧里亞卡巴拉 · ${lc.term}`,
        title: `${lc.zhTitle} (${lc.hebrew})`,
        subtitle: lc.term,
        snippet: `${lc.summary} ▸ ${lc.tarotApplication}`,
        targetTab: "glossary",
      });
    }
  }

  for (const dt of Object.values(DITIANSUI_10_STEMS_DB)) {
    if (
      dt.stem.includes(q) ||
      dt.title.includes(q) ||
      dt.originalVerse.includes(q) ||
      dt.modernTrait.includes(q)
    ) {
      hits.push({
        id: `dts-${dt.stem}`,
        source: dt.sourceBook,
        title: `${dt.stem}${dt.element} · ${dt.title}`,
        subtitle: dt.originalVerse.slice(0, 24),
        snippet: `${dt.modernTrait} ▸ ${dt.keyPrinciple}`,
        targetTab: "jiazi",
      });
    }
  }

  for (const qt of Object.values(QIONGTONG_120_DB)) {
    if (
      qt.key.includes(q) ||
      qt.classicalQuote.includes(q) ||
      qt.climateDiagnosis.includes(q)
    ) {
      hits.push({
        id: `qt-${qt.key}`,
        source: `《窮通寶鑑》${qt.season}令調候`,
        title: `${qt.dayMaster}生${qt.monthBranch}月 · 調候首取「${qt.priorityStems.join("、")}」`,
        subtitle: qt.climateDiagnosis,
        snippet: qt.classicalQuote,
        targetTab: "jiazi",
      });
    }
  }

  for (const zv of ZIWEI_CLASSICS_36_DB) {
    if (
      zv.name.includes(q) ||
      zv.originalVerse.includes(q) ||
      zv.plainMeaning.includes(q) ||
      zv.category.includes(q)
    ) {
      hits.push({
        id: zv.id,
        source: `${zv.sourceBook} · ${zv.category}`,
        title: zv.name,
        subtitle: zv.requiredMainStars.join(" × "),
        snippet: `${zv.originalVerse} — ${zv.plainMeaning}`,
        targetTab: "ziwei",
      });
    }
  }

  for (const fs of BEHENIAN_FIXED_STARS_15_DB) {
    if (
      fs.nameEn.toLowerCase().includes(q) ||
      fs.nameZh.includes(q) ||
      fs.classicalBlessing.includes(q) ||
      fs.picatrixStone.includes(q)
    ) {
      hits.push({
        id: `fstar-${fs.id}`,
        source: `《Picatrix》貝赫尼亞恆星 · ${fs.constellationZh}`,
        title: `${fs.nameZh} (${fs.nameEn})`,
        subtitle: `${fs.longitudeDeg}° · 對應寶石 ${fs.picatrixStone}`,
        snippet: `${fs.classicalBlessing}。${fs.modernGuidance}`,
        targetTab: "numhd",
      });
    }
  }

  for (const dc of ZODIAC_DECANS_36_DB) {
    if (
      dc.signZh.includes(q) ||
      dc.titleZh.includes(q) ||
      dc.tarotCardZh.includes(q) ||
      dc.classicalImagery.includes(q)
    ) {
      hits.push({
        id: `decan-${dc.index}`,
        source: `古典 36 黃道旬度 · ${dc.chaldeanRulerZh}主宰`,
        title: `${dc.signZh}第 ${dc.decanNum} 旬 · ${dc.titleZh}`,
        subtitle: `${dc.startLon}°–${dc.endLon}° · 塔羅共振 ${dc.tarotCardZh}`,
        snippet: `${dc.classicalImagery} — ${dc.modernTrait}`,
        targetTab: "numhd",
      });
    }
  }

  for (const qm of Object.values(QIMEN_81_PATTERNS_DB)) {
    if (
      qm.key.includes(q) ||
      qm.patternName.includes(q) ||
      qm.classicalVerse.includes(q) ||
      qm.modernDecision.includes(q)
    ) {
      hits.push({
        id: `qm81-${qm.key}`,
        source: `《奇門遁甲統宗》81格 · ${qm.tier}`,
        title: `${qm.patternName}（天盤${qm.heavenStem}＋地盤${qm.earthStem}）`,
        subtitle: qm.classicalVerse,
        snippet: qm.modernDecision,
        targetTab: "glossary",
      });
    }
  }

  for (const gk of Object.values(GENE_KEYS_64_DB)) {
    if (
      String(gk.gate) === q ||
      gk.hexagramZh.includes(q) ||
      gk.shadowZh.toLowerCase().includes(q) ||
      gk.giftZh.toLowerCase().includes(q) ||
      gk.siddhiZh.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `gk-${gk.gate}`,
        source: `基因天命 64 閘門 · ${gk.hexagramZh}卦`,
        title: `第 ${gk.gate} 閘門 · ${gk.shadowZh.split("（")[0]} → ${gk.giftZh.split("（")[0]} → ${gk.siddhiZh.split("（")[0]}`,
        subtitle: `${gk.giftZh} / ${gk.siddhiZh}`,
        snippet: gk.upgradePractice,
        targetTab: "numhd",
      });
    }
  }

  for (const rule of ZENGSHAN_BUYI_16_RULES) {
    if (rule.title.includes(q) || rule.quote.includes(q) || rule.plainGuide.includes(q)) {
      hits.push({
        id: rule.id,
        source: `${rule.sourceBook} · 六爻斷卦法`,
        title: rule.title,
        subtitle: rule.quote,
        snippet: rule.plainGuide,
        targetTab: "iching",
      });
    }
  }

  for (const sm of Object.values(SANMING_RISHI_120_DB)) {
    if (
      sm.key.includes(q) ||
      sm.classicalPattern.includes(q) ||
      sm.classicalQuote.includes(q) ||
      sm.lateLifeSummary.includes(q)
    ) {
      hits.push({
        id: `sm-${sm.key}`,
        source: `《三命通會》論日時 · ${sm.tier}`,
        title: `${sm.dayStem}日${sm.hourBranch}時 · ${sm.classicalPattern}`,
        subtitle: sm.classicalQuote,
        snippet: sm.lateLifeSummary,
        targetTab: "jiazi",
      });
    }
  }

  for (const g of DALIUREN_12_GENERALS_DB) {
    if (g.name.includes(q) || g.domain.includes(q) || g.classicalNote.includes(q)) {
      hits.push({
        id: `dlr-g-${g.index}`,
        source: `《大六壬指南》十二天將 · ${g.auspiciousness}`,
        title: `${g.name}（${g.element}）`,
        subtitle: g.domain,
        snippet: `${g.classicalNote} ▸ ${g.modernAdvice}`,
        targetTab: "iching",
      });
    }
  }

  for (const vd of VIMSHOTTARI_9_DASHAS_DB) {
    if (
      vd.nameZh.includes(q) ||
      vd.sanskrit.toLowerCase().includes(q) ||
      vd.coreTheme.includes(q) ||
      vd.careerWealth.includes(q)
    ) {
      hits.push({
        id: `vd-${vd.id}`,
        source: `印度吠陀《BPHS》120年大運 · ${vd.years}年`,
        title: `${vd.nameZh} (${vd.sanskrit}) 大運`,
        subtitle: vd.coreTheme,
        snippet: vd.careerWealth,
        targetTab: "cycles",
      });
    }
  }

  return hits.slice(0, limit);
}

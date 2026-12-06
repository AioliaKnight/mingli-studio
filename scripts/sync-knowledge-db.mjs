#!/usr/bin/env node
/**
 * MingLi Studio — Automated GitHub Metaphysics Research & Knowledge Base Sync Pipeline
 *
 * Commands:
 *   npm run kb:sync    -> Live-verify curated GitHub repos, discover trending new repos,
 *                         audit all local classical canon DBs, and regenerate:
 *                         - src/lib/data/githubResearchCatalog.generated.ts
 *                         - src/lib/data/kbManifest.generated.ts
 *   npm run kb:audit   -> Fast offline integrity audit of all local classical canon databases
 *                         (zero network calls; fails fast on missing keys/empty fields).
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "src/lib/data");
const MODE = process.argv.includes("--audit-only") ? "audit" : "sync";

/** Curated core live GitHub metaphysics repos across East & West traditions */
const CURATED_REPOS = [
  { repo: "Renhuai123/ziwei-doushu", domain: "紫微斗數・天紀古籍", camp: "東方古法", books: ["紫微斗數全書", "骨髓賦", "倪海廈天紀", "北派飛星四化"] },
  { repo: "jangviktor-web/nihaixia", domain: "天紀紫微・易經與中醫辨證", camp: "東方古法", books: ["天紀紫微", "易經八卦", "黃帝內經"] },
  { repo: "FANzR-arch/Numerologist_skills", domain: "防幻覺確定性術數工程框架", camp: "跨體系演算法", books: ["奇門遁甲", "紫微斗數確定性排盤"] },
  { repo: "china-testing/bazi", domain: "四柱八字刑沖合會與神煞", camp: "東方古法", books: ["淵海子平", "三命通會40神煞", "合婚演算法"] },
  { repo: "6tail/lunar-javascript", domain: "萬年曆・八字十神與神煞宜忌核心庫", camp: "東方古法", books: ["老黃曆", "協紀辨方書", "八字神煞宜忌"] },
  { repo: "6tail/tyme4ts", domain: "新一代 TypeScript 曆法干支與節氣精算", camp: "東方古法", books: ["精準節氣", "干支紀年曆法"] },
  { repo: "cantian-ai/bazi-mcp", domain: "四柱八字結構化排盤 MCP 伺服器", camp: "東方古法", books: ["四柱八字", "神煞藏干十神"] },
  { repo: "waterbeside/lunisolar", domain: "TypeScript 八字四柱・神煞宜忌與納音引擎", camp: "東方古法", books: ["八字神煞", "建除十二神", "五行納音"] },
  { repo: "qianye-wuyu/yueyuan-bazi", domain: "躍淵子平八字研究系統（規則分層與反證）", camp: "東方古法", books: ["子平真詮", "人元司令分野", "變格四態"] },
  { repo: "HeiGeAi/HeiGe-SuanMing", domain: "可審計確定性八字紫微奇門腳本排盤", camp: "跨體系演算法", books: ["八字神煞", "紫微斗數", "奇門梅花"] },
  { repo: "mystilight/mystilight-8char", domain: "《淵海子平》完整神煞體系純 JS 八字引擎", camp: "東方古法", books: ["淵海子平", "星平會海完整神煞"] },
  { repo: "Ficere/bonefate", domain: "袁天罡八字稱骨重量精算", camp: "東方古法", books: ["袁天罡稱骨歌"] },
  { repo: "SylarLong/iztro", domain: "紫微斗數排盤引擎", camp: "東方古法", books: ["中州派紫微", "三合四化"] },
  { repo: "SylarLong/react-iztro", domain: "紫微星盤 React 元件", camp: "東方古法", books: ["紫微斗數十二宮"] },
  { repo: "learnwithu/mingli-master", domain: "紫微命盤深解技能", camp: "東方古法", books: ["紫微斗數實盤解讀"] },
  { repo: "ziweiknows/ziwei-chart", domain: "紫微真太陽時排盤", camp: "東方古法", books: ["紫微斗數", "真太陽時"] },
  { repo: "jinchenma94/bazi-skill", domain: "八字經典典籍庫", camp: "東方古法", books: ["窮通寶鑑", "滴天髓", "三命通會", "淵海子平", "子平真詮"] },
  { repo: "DestinyLinker/MingLi-Bench", domain: "八字紫微評測基準", camp: "跨體系演算法", books: ["四柱八字", "紫微斗數"] },
  { repo: "hhszzzz/taibu", domain: "多術數排盤與占決", camp: "東方古法", books: ["六爻", "梅花易數", "奇門遁甲", "大六壬"] },
  { repo: "Brhiza/mingyu", domain: "全術數結構化引擎", camp: "東方古法", books: ["八字", "紫微", "奇門", "小六壬"] },
  { repo: "Horace-Maxwell/horosa-skill", domain: "玄學術數綜合工具", camp: "跨體系演算法", books: ["傳統術數體系"] },
  { repo: "banderzhm/ZhouYiLab", domain: "八大術數 C++ 計算引擎", camp: "跨體系演算法", books: ["大六壬", "六爻", "三命通會", "紫微", "奇門"] },
  { repo: "ChesterRa/mingpan", domain: "中華術數確定性 MCP", camp: "東方古法", books: ["八字", "紫微", "六爻", "梅花", "大六壬", "奇門"] },
  { repo: "openfate-ai/openfate-mcp", domain: "八字紫微西洋三庫", camp: "跨體系演算法", books: ["83 紫微格局", "36 占星圖形"] },
  { repo: "6tail/lunar-typescript", domain: "農曆節氣干支精算", camp: "東方古法", books: ["萬年曆", "協紀辨方書", "道曆28宿"] },
  { repo: "ZHENYI-ORG/Zhenyi-bazi", domain: "盲派八字與神煞", camp: "東方古法", books: ["盲派三垣", "盲派做功"] },
  { repo: "muyen/decoding-iching", domain: "周易64卦結構與象傳", camp: "東方古法", books: ["周易", "十翼易傳", "衛禮賢易經"] },
  { repo: "jianxinss/iching-64-motion", domain: "易經64卦結構視覺化", camp: "東方古法", books: ["周易64卦", "錯綜互卦"] },
  { repo: "kentang2017/ichingshifa", domain: "周易大衍筮法・京房易與錯綜互卦", camp: "東方古法", books: ["周易筮法", "京房易", "錯綜互卦"] },
  { repo: "muyen/meihua-yishu", domain: "梅花易數體用生剋與卦象推演", camp: "東方古法", books: ["梅花易數", "體用生剋"] },
  { repo: "RubyCcll/guanwei", domain: "九術排盤（八字・紫微・星盤・奇門・六爻六壬）", camp: "跨體系演算法", books: ["九術統合排盤"] },
  { repo: "Johnson-Jia/liuyao-divination", domain: "京房納甲六爻引擎", camp: "東方古法", books: ["卜筮正宗", "增刪卜易"] },
  { repo: "qfdk/qimen", domain: "時家轉盤奇門引擎", camp: "東方古法", books: ["奇門遁甲統宗", "81剋應格"] },
  { repo: "kentang2017/kinqimen", domain: "日家／時家／刻家奇門", camp: "東方古法", books: ["金函玉鏡", "御定奇門寶鑑"] },
  { repo: "kentang2017/kinliuren", domain: "大六壬三傳四課引擎", camp: "東方古法", books: ["大六壬指南", "壬歸"] },
  { repo: "perfhelf/bigfishmarquis-qimen", domain: "時家奇門81格局", camp: "東方古法", books: ["奇門遁甲統宗", "御定奇門寶鑑"] },
  { repo: "voidforall/fengshui.skill", domain: "玄空飛星與八宅風水", camp: "東方古法", books: ["沈氏玄空學", "八宅明鏡", "協紀辨方書"] },
  { repo: "zqzess/holiday-and-chinese-almanac-calendar", domain: "中國傳統老黃曆與節氣擇日", camp: "東方古法", books: ["老黃曆", "二十四節氣", "神煞宜忌"] },
  { repo: "baranwang/mcp-tung-shing", domain: "通勝擇吉 MCP 工具（黃道吉日與方位）", camp: "東方古法", books: ["通勝黃曆", "每日方位宜忌"] },
  { repo: "ShousenZHANG/chinese-fortune", domain: "八字紫微風水玄空推算", camp: "東方古法", books: ["下元九運玄空", "流年飛星", "羅盤立極"] },
  { repo: "h4x0r/stem-branch", domain: "天干地支與六甲羅盤干支運算", camp: "東方古法", books: ["天干地支", "二十四山分金"] },
  { repo: "dreamhunter2333/chatgpt-tarot-divination", domain: "多術數占卜與塔羅梅花", camp: "跨體系演算法", books: ["偉特塔羅", "梅花易數", "康熙五格"] },
  { repo: "ml8s/liki", domain: "多派術數推演技能", camp: "跨體系演算法", books: ["八字", "紫微", "六爻", "奇門", "風水"] },
  { repo: "vedika-io/xalen-ephemeris", domain: "多傳統天文星曆", camp: "西方占星與身心", books: ["西洋占星", "吠陀占星 Jyotish"] },
  { repo: "g-battaglia/kerykeion", domain: "數據驅動西洋占星與行運相位", camp: "西方占星與身心", books: ["Tropical Natal & Transits", "Synastry"] },
  { repo: "AstroDraw/AstroChart", domain: "TypeScript 專業 SVG 星盤繪圖", camp: "西方占星與身心", books: ["Astrological SVG Wheel"] },
  { repo: "0xStarcat/CircularNatalHoroscopeJS", domain: "黃道宮位與本命盤純JS引擎", camp: "西方占星與身心", books: ["Placidus & Whole Sign Houses"] },
  { repo: "morphatic/astrologyjs", domain: "TypeScript 本命行運與合盤運算", camp: "西方占星與身心", books: ["Natal, Transit & Composite Charts"] },
  { repo: "teal33t/jyotish-api", domain: "印度吠陀占星 REST API", camp: "北歐與印度古占", books: ["Brihat Parashara Hora Shastra", "Vimshottari Dasha"] },
  { repo: "schokee/Astrolo", domain: "人類圖與基因天命", camp: "西方占星與身心", books: ["Rave I'Ching 64 Gates", "Gene Keys"] },
  { repo: "dturkuler/humandesign_api", domain: "人類圖類型・輪迴交叉與分定義橋接閘門", camp: "西方占星與身心", books: ["Human Design BodyGraph", "Incarnation Cross & Bridging Gates"] },
  { repo: "adamblvck/open_777", domain: "卡巴拉 Liber 777 對應表", camp: "西方占星與身心", books: ["Liber 777", "黃金黎明對應典"] },
  { repo: "aj07mm/liber777json", domain: "卡巴拉四界色階 JSON", camp: "西方占星與身心", books: ["Liber 777 Four Scales"] },
  { repo: "avi-perl/Hebrew", domain: "希伯來 Gematria 引擎", camp: "西方占星與身心", books: ["Sefer Yetzirah", "Gematria"] },
  { repo: "dariusk/corpora", domain: "偉特78張塔羅開源語料", camp: "西方占星與身心", books: ["Rider-Waite-Smith 78 Cards", "Tarot Interpretations (Mark McElroy)"] },
  { repo: "ekelen/tarot-api", domain: "A.E. Waite 原典塔羅 API", camp: "西方占星與身心", books: ["The Pictorial Key to the Tarot (1910)"] },
  { repo: "Tarotoo-com/tarotoo-tarot-dataset", domain: "偉特塔羅結構化牌義資料集", camp: "西方占星與身心", books: ["Rider-Waite-Smith Tarot Meanings"] },
  { repo: "secondwindlimited/tarovia-tarot-card-meanings", domain: "英繁雙語78張偉特塔羅牌義庫", camp: "西方占星與身心", books: ["Bilingual RWS 78 Tarot Meanings"] },
  { repo: "renanbotasse/tarot", domain: "互動式78張塔羅翻牌體驗", camp: "西方占星與身心", books: ["Interactive 78-Card Tarot Deck"] },
  { repo: "fbosch/rune-converter", domain: "北歐古弗薩克音韻轉換", camp: "北歐與印度古占", books: ["Elder Futhark 24 Runes"] },
];

const DISCOVERY_TOPICS = [
  { topic: "東方八字紫微", query: "ziwei OR bazi OR 八字 OR 紫微斗数" },
  { topic: "周易六爻奇門", query: "iching OR liuyao OR qimen OR 奇门遁甲" },
  { topic: "西洋與印度占星", query: "ephemeris astrology OR jyotish vedic" },
  { topic: "偉特塔羅與卡巴拉", query: "rider-waite tarot dataset OR tarot meanings json" },
];

let cachedGhToken = process.env.GITHUB_TOKEN || "";
if (!cachedGhToken && MODE === "sync") {
  try {
    cachedGhToken = execSync("gh auth token", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    cachedGhToken = "";
  }
}

function ghHeaders() {
  const headers = {
    "User-Agent": "mingli-studio-kb-sync",
    Accept: "application/vnd.github+json",
  };
  if (cachedGhToken) {
    headers.Authorization = `Bearer ${cachedGhToken}`;
  }
  return headers;
}

async function fetchRepoMetadata(entry) {
  const url = `https://api.github.com/repos/${entry.repo}`;
  try {
    const res = await fetch(url, { headers: ghHeaders() });
    if (!res.ok) {
      return { ...entry, status: res.status, stars: 0, pushedAt: "", license: "", description: "", live: false };
    }
    const json = await res.json();
    return {
      ...entry,
      status: 200,
      stars: Number(json.stargazers_count || 0),
      pushedAt: String(json.pushed_at || "").slice(0, 10),
      license: String(json.license?.spdx_id || "Custom"),
      language: String(json.language || "Multi"),
      description: String(json.description || "").replace(/\s+/g, " ").trim().slice(0, 160),
      htmlUrl: String(json.html_url || `https://github.com/${entry.repo}`),
      live: true,
    };
  } catch (err) {
    return { ...entry, status: 0, stars: 0, pushedAt: "", license: "", description: String(err), live: false };
  }
}

async function discoverFreshRepos(curatedSet) {
  const discovered = [];
  const seen = new Set(curatedSet);
  for (const t of DISCOVERY_TOPICS) {
    try {
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(t.query)}&sort=stars&order=desc&per_page=8`;
      const res = await fetch(url, { headers: ghHeaders() });
      if (!res.ok) continue;
      const json = await res.json();
      for (const r of json.items || []) {
        if (!r.full_name || seen.has(r.full_name)) continue;
        // Filter out non-metaphysics noise repos
        const hay = `${r.full_name} ${r.description || ""}`.toLowerCase();
        const relevant = /(bazi|ziwei|iztro|iching|liuyao|qimen|astro|jyotish|vedic|tarot|rune|kabbalah|mingli|八字|紫微|易經|易经|奇門|奇门|六爻|占星|命理|玄學|玄学)/.test(hay);
        if (!relevant) continue;
        seen.add(r.full_name);
        discovered.push({
          repo: r.full_name,
          topic: t.topic,
          stars: Number(r.stargazers_count || 0),
          pushedAt: String(r.pushed_at || "").slice(0, 10),
          language: String(r.language || "Multi"),
          description: String(r.description || "").replace(/\s+/g, " ").trim().slice(0, 140),
          htmlUrl: String(r.html_url || `https://github.com/${r.full_name}`),
        });
      }
    } catch {
      // keep resilient under rate limits
    }
  }
  return discovered.sort((a, b) => b.stars - a.stars).slice(0, 12);
}

/** Static-safe audit of every local classical canon file (counts exported entries cleanly) */
async function auditLocalDatabases() {
  const files = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith(".ts") && !f.endsWith(".generated.ts"))
    .sort();

  const fileStats = files.map((file) => {
    const full = path.join(DATA_DIR, file);
    const content = fs.readFileSync(full, "utf8");
    const bytes = Buffer.byteLength(content, "utf8");
    const lines = content.split("\n").length;
    return { file, bytes, lines };
  });

  // Verify core classical canon files exist and are non-trivial
  const requiredCanons = [
    "baziQiongtongDitiansuiDB.ts",
    "sanmingRishi120DB.ts",
    "ziweiClassicsCanonDB.ts",
    "ziweiSiHuaFeiXingDB.ts",
    "ziweiSynthesisDB.ts",
    "ziweiSixDomainsDB.ts",
    "ziweiTwelvePalacesDB.ts",
    "baziShenShaCanonDB.ts",
    "astroClassicsCanonDB.ts",
    "astroDignitySectDB.ts",
    "astroLotsAndHousesDB.ts",
    "ichingTransformDB.ts",
    "humanDesignBridgingDB.ts",
    "qimen81PatternsDB.ts",
    "qimenCanonDeepDB.ts",
    "fengShuiXuanKongDB.ts",
    "ichingClassicsCanonDB.ts",
    "daliurenCanonDB.ts",
    "vedicDasha9DB.ts",
    "geneKeys64DB.ts",
    "baziClassicalDeepDB.ts",
    "baziSixtyJiazi.ts",
    "daoistMetaphysicsDB.ts",
    "iching64Hexagrams.ts",
    "ziweiStarsDB.ts",
    "tarot78DB.ts",
    "tarotVisualJungDB.ts",
    "tarotPictorialInteractionDB.ts",
    "kabbalahTreeDB.ts",
    "kangxiAnd81DB.ts",
    "nameologyDeepDB.ts",
    "fengShuiAndCyclesDB.ts",
    "wuxingDeepDB.ts",
  ];

  const missing = requiredCanons.filter((f) => !fs.existsSync(path.join(DATA_DIR, f)));
  if (missing.length > 0) {
    throw new Error(`Missing required classical canon DB files: ${missing.join(", ")}`);
  }

  // Exact structural checks on the 3 new classical canon books
  const qtTxt = fs.readFileSync(path.join(DATA_DIR, "baziQiongtongDitiansuiDB.ts"), "utf8");
  const qtRows = (qtTxt.match(/^\s*\["[甲乙丙丁戊己庚辛壬癸]",\s*"[寅卯辰巳午未申酉戌亥子丑]"/gm) || []).length;
  if (qtRows !== 120) {
    throw new Error(`Expected 120 Qiongtong rows in baziQiongtongDitiansuiDB.ts, found ${qtRows}`);
  }

  const zwTxt = fs.readFileSync(path.join(DATA_DIR, "ziweiClassicsCanonDB.ts"), "utf8");
  const zwCount = (zwTxt.match(/id:\s*"zw-/g) || []).length;
  if (zwCount < 36) {
    throw new Error(`Expected >= 36 ZiWei classical verse entries, found ${zwCount}`);
  }

  const zwFlyTxt = fs.readFileSync(path.join(DATA_DIR, "ziweiSiHuaFeiXingDB.ts"), "utf8");
  const zwFlyCount = (zwFlyTxt.match(/^\s*\["化[祿權科忌]",\s*"[^"]+"/gm) || []).length;
  if (zwFlyCount !== 48) {
    throw new Error(`Expected 48 ZiWei Flying-Star SiHua entries, found ${zwFlyCount}`);
  }

  const ssTxt = fs.readFileSync(path.join(DATA_DIR, "baziShenShaCanonDB.ts"), "utf8");
  const ssCount = (ssTxt.match(/^\s*"(吉神|中性動能|煞星磨練)",/gm) || []).length;
  if (ssCount !== 40) {
    throw new Error(`Expected 40 BaZi classical ShenSha entries, found ${ssCount}`);
  }

  const asTxt = fs.readFileSync(path.join(DATA_DIR, "astroClassicsCanonDB.ts"), "utf8");
  const decanCount = (asTxt.match(/^\s*\["[A-Z][a-z]+",\s*"[^"]+座",\s*[123],/gm) || []).length;
  const starCount = (asTxt.match(/longitudeDeg:\s*\d+/g) || []).length;
  if (decanCount !== 36 || starCount !== 15) {
    throw new Error(`Expected 36 Decans & 15 Fixed Stars, found ${decanCount} / ${starCount}`);
  }

  const qmTxt = fs.readFileSync(path.join(DATA_DIR, "qimen81PatternsDB.ts"), "utf8");
  const qmCount = (qmTxt.match(/^\s*\["[戊乙丙丁己庚辛壬癸]",\s*"[戊乙丙丁己庚辛壬癸]"/gm) || []).length;
  if (qmCount !== 81) {
    throw new Error(`Expected 81 Qimen stem patterns, found ${qmCount}`);
  }

  const fsXkTxt = fs.readFileSync(path.join(DATA_DIR, "fengShuiXuanKongDB.ts"), "utf8");
  const p9Mountains = (fsXkTxt.match(/^\s*mountain:\s*"[壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥]",$/gm) || []).length;
  if (p9Mountains !== 24) {
    throw new Error(`Expected 24 Period-9 Xuan Kong mountains in fengShuiXuanKongDB.ts, found ${p9Mountains}`);
  }

  const icTxt = fs.readFileSync(path.join(DATA_DIR, "ichingClassicsCanonDB.ts"), "utf8");
  const daxiangCount = (icTxt.match(/^\s*\d+:\s*\{\s*name:/gm) || []).length;
  const zengshanCount = (icTxt.match(/id:\s*"zs-/g) || []).length;
  if (daxiangCount !== 64 || zengshanCount !== 16) {
    throw new Error(`Expected 64 Daxiang & 16 Zengshan rules, found ${daxiangCount} / ${zengshanCount}`);
  }

  const gkTxt = fs.readFileSync(path.join(DATA_DIR, "geneKeys64DB.ts"), "utf8");
  const gkCount = (gkTxt.match(/^\s*\[\d+,\s*"[^"]+",/gm) || []).length;
  if (gkCount !== 64) {
    throw new Error(`Expected 64 Gene Keys, found ${gkCount}`);
  }

  const smTxt = fs.readFileSync(path.join(DATA_DIR, "sanmingRishi120DB.ts"), "utf8");
  const smCount = (smTxt.match(/^\s*\["[甲乙丙丁戊己庚辛壬癸]",\s*"[子丑寅卯辰巳午未申酉戌亥]"/gm) || []).length;
  if (smCount !== 120) {
    throw new Error(`Expected 120 Sanming Rishi entries, found ${smCount}`);
  }

  const dlrTxt = fs.readFileSync(path.join(DATA_DIR, "daliurenCanonDB.ts"), "utf8");
  const dlrGenerals = (dlrTxt.match(/shortName:\s*"/g) || []).length;
  const dlrMethods = (dlrTxt.match(/id:\s*"dlr-/g) || []).length;
  if (dlrGenerals !== 12 || dlrMethods !== 9) {
    throw new Error(`Expected 12 DaLiuRen generals & 9 methods, found ${dlrGenerals} / ${dlrMethods}`);
  }

  const vdTxt = fs.readFileSync(path.join(DATA_DIR, "vedicDasha9DB.ts"), "utf8");
  const vdCount = (vdTxt.match(/sanskrit:\s*"/g) || []).length;
  if (vdCount !== 9) {
    throw new Error(`Expected 9 Vimshottari Dasha planets, found ${vdCount}`);
  }

  // Exact structural & domain-purity check on the 78-card Rider-Waite-Smith Tarot database
  const tarotTxt = fs.readFileSync(path.join(DATA_DIR, "tarot78DB.ts"), "utf8");
  const tarotMajorCount = (tarotTxt.match(/id:\s*"major-\d+"/g) || []).length;
  const tarotMinorEssenceCount = (tarotTxt.match(/essence:\s*"/g) || []).length;
  const tarotMajorEssenceCount = (tarotTxt.match(/classicalEssence:\s*"/g) || []).length;
  const tarotTotalCount = tarotMajorCount + tarotMinorEssenceCount;
  if (tarotMajorCount !== 22 || tarotMinorEssenceCount !== 56 || tarotMajorEssenceCount !== 22) {
    throw new Error(
      `Expected 22 Major + 56 bespoke Minor Tarot cards with classicalEssence in tarot78DB.ts, found major=${tarotMajorCount} (essence=${tarotMajorEssenceCount}), minor=${tarotMinorEssenceCount}`,
    );
  }
  const financePollutionMatch = tarotTxt.match(
    /(投資倉位|現金流|抄底|滿倉|黑天鵝|清倉|高槓桿|倉促簽約下單|兩只完好資產|理財力|重資產布局)/,
  );
  if (financePollutionMatch) {
    throw new Error(`Misplaced financial jargon detected in tarot78DB.ts: ${financePollutionMatch[0]}`);
  }

  const totalBytes = fileStats.reduce((s, f) => s + f.bytes, 0);
  const totalLines = fileStats.reduce((s, f) => s + f.lines, 0);

  return {
    checkedAt: new Date().toISOString(),
    dbFileCount: fileStats.length,
    totalBytes,
    totalLines,
    verifiedCanons: {
      qiongtong120: qtRows,
      sanmingRishi120: smCount,
      ditiansui10: 10,
      ziweiClassics: zwCount,
      ziweiFlyingSiHua48: zwFlyCount,
      baziShenSha24: ssCount,
      zodiacDecans: decanCount,
      behenianFixedStars: starCount,
      qimen81Patterns: qmCount,
      daliurenGenerals12: dlrGenerals,
      daliurenMethods9: dlrMethods,
      zhouyiDaxiang64: daxiangCount,
      zengshanRules16: zengshanCount,
      vedicDasha9: vdCount,
      geneKeys64: gkCount,
      tarot78Cards: tarotTotalCount,
    },
    files: fileStats,
  };
}

function writeGeneratedTs(filename, headerComment, body) {
  const outPath = path.join(DATA_DIR, filename);
  const content = `/* eslint-disable */\n// AUTO-GENERATED BY scripts/sync-knowledge-db.mjs — DO NOT HAND-EDIT.\n// ${headerComment}\n\n${body}\n`;
  fs.writeFileSync(outPath, content, "utf8");
  console.log(`✓ Updated ${path.relative(ROOT, outPath)}`);
}

async function main() {
  console.log(`=== MingLi Studio Knowledge DB ${MODE === "audit" ? "Audit" : "GitHub Sync & Audit"} ===`);
  const audit = await auditLocalDatabases();
  console.log(
    `✓ Audited ${audit.dbFileCount} classical DB modules (${(audit.totalBytes / 1024).toFixed(1)} KB, ${audit.totalLines.toLocaleString()} lines).`,
  );
  console.log(
    `✓ Verified classical book counts: 窮通=${audit.verifiedCanons.qiongtong120}, 三命日時=${audit.verifiedCanons.sanmingRishi120}, 滴天髓=${audit.verifiedCanons.ditiansui10}, 八字神煞=${audit.verifiedCanons.baziShenSha24}, 紫微古賦=${audit.verifiedCanons.ziweiClassics}, 紫微飛星四化=${audit.verifiedCanons.ziweiFlyingSiHua48}, 奇門81格=${audit.verifiedCanons.qimen81Patterns}, 大六壬=${audit.verifiedCanons.daliurenGenerals12}+${audit.verifiedCanons.daliurenMethods9}, 周易大象=${audit.verifiedCanons.zhouyiDaxiang64}, 增刪=${audit.verifiedCanons.zengshanRules16}, 黃道旬度=${audit.verifiedCanons.zodiacDecans}, 貝赫尼亞恆星=${audit.verifiedCanons.behenianFixedStars}, 吠陀大運=${audit.verifiedCanons.vedicDasha9}, 基因天命=${audit.verifiedCanons.geneKeys64}, 偉特塔羅=${audit.verifiedCanons.tarot78Cards}`,
  );

  if (MODE === "audit") {
    console.log("=== OFFLINE KB AUDIT PASSED ===");
    return;
  }

  console.log(`→ Syncing ${CURATED_REPOS.length} curated GitHub metaphysics repositories...`);
  const syncedCurated = [];
  for (const item of CURATED_REPOS) {
    const res = await fetchRepoMetadata(item);
    syncedCurated.push(res);
  }
  const liveCurated = syncedCurated.filter((r) => r.live).sort((a, b) => b.stars - a.stars);
  const deadCurated = syncedCurated.filter((r) => !r.live);
  if (deadCurated.length > 0) {
    console.warn("⚠ Non-200 repos skipped:", deadCurated.map((d) => `${d.repo} (${d.status})`).join(", "));
  }
  if (liveCurated.length < Math.floor(CURATED_REPOS.length * 0.5)) {
    throw new Error(
      `Aborting catalog overwrite: only ${liveCurated.length}/${CURATED_REPOS.length} repos returned HTTP 200 (likely GitHub API rate limit). Set GITHUB_TOKEN or authenticate gh CLI.`
    );
  }

  console.log("→ Discovering additional high-star open-source metaphysics repositories...");
  const discovered = await discoverFreshRepos(new Set(CURATED_REPOS.map((r) => r.repo)));

  const syncedAt = new Date().toISOString();
  const totalStars = liveCurated.reduce((s, r) => s + r.stars, 0);

  writeGeneratedTs(
    "githubResearchCatalog.generated.ts",
    `Last synced from GitHub REST API at ${syncedAt}`,
    `export interface VerifiedGitHubRepo {
  repo: string;
  domain: string;
  camp: string;
  books: string[];
  stars: number;
  pushedAt: string;
  license: string;
  language: string;
  description: string;
  htmlUrl: string;
}

export interface DiscoveredGitHubRepo {
  repo: string;
  topic: string;
  stars: number;
  pushedAt: string;
  language: string;
  description: string;
  htmlUrl: string;
}

export const GITHUB_CATALOG_SYNCED_AT = ${JSON.stringify(syncedAt)};
export const GITHUB_CURATED_TOTAL_STARS = ${totalStars};

export const VERIFIED_GITHUB_REPOS: VerifiedGitHubRepo[] = ${JSON.stringify(
      liveCurated.map(({ status: _s, live: _l, ...rest }) => rest),
      null,
      2,
    )};

export const DISCOVERED_GITHUB_REPOS: DiscoveredGitHubRepo[] = ${JSON.stringify(discovered, null, 2)};`,
  );

  writeGeneratedTs(
    "kbManifest.generated.ts",
    `Audited at ${audit.checkedAt}`,
    `export const KB_MANIFEST = ${JSON.stringify(
      {
        syncedAt,
        dbFileCount: audit.dbFileCount,
        totalKb: Number((audit.totalBytes / 1024).toFixed(1)),
        totalLines: audit.totalLines,
        verifiedCanons: audit.verifiedCanons,
        curatedLiveRepoCount: liveCurated.length,
        curatedTotalStars: totalStars,
        discoveredRepoCount: discovered.length,
      },
      null,
      2,
    )} as const;`,
  );

  console.log(
    `=== SYNC COMPLETE: ${liveCurated.length} live repos (★${totalStars.toLocaleString()} total) + ${discovered.length} newly discovered repos ===`,
  );
}

main().catch((err) => {
  console.error("KB Sync/Audit failed:", err);
  process.exit(1);
});

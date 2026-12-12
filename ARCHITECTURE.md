# ARCHITECTURE.md — 天機玄樞 · MingLi Studio 系統架構總覽

本文件提供 `mingli-studio` 的完整模組地圖、資料流與效能邊界說明，協助人類開發者與 AI 協作代理快速定位程式碼並維持長期可維護性。

## 1. 系統高階資料流

```mermaid
flowchart LR
  UI["Client UI (src/app/page.tsx + Panels)"]
  Vault["Hybrid Local Vault (storage.ts + vaultDB.ts)\nIndexedDB + localStorage + BroadcastChannel"]
  Analyze["POST /api/analyze\n(multiSystemEngine.ts)"]
  Consult["POST /api/consult\n(Nine-System Engine + Optional OpenAI)"]
  KB["GET /api/kb\n(unifiedKnowledgeRegistry.ts)"]
  Engines["21 Deterministic Engines\n(src/lib/engines/*)"]
  Data["42 Classical Canon DBs\n(src/lib/data/*, ~1.26 MB)"]

  UI <--> Vault
  UI --> Analyze --> Engines --> Data
  UI --> Consult --> Data
  UI --> KB --> Data
```

## 2. 目錄結構與職責劃分

| 路徑 | 職責 | 關鍵檔案 |
| :--- | :--- | :--- |
| `src/app/` | App Router 頁面、全域樣式、Metadata、SEO 與 PWA | `page.tsx`、`layout.tsx`、`globals.css`、`opengraph-image.tsx` |
| `src/app/api/` | 無狀態計算與檢索端點（Vercel Serverless, `maxDuration: 30`） | `analyze/`、`consult/`、`kb/`、`tarot/`、`liuyao/`、`compat-timing/`、`checkout/` |
| `src/components/panels/` | 十脈主功能面板（由 `page.tsx` 透過 `next/dynamic` 按需載入） | `MasterOverviewPanel`、`BaziPanel`、`ZiWeiGrid`、`NatalChartPanel`、`HumanDesignPanel`、`TarotPanel`、`RunesPanel`、`FengShuiLuopan`、`LiuYaoPanel` |
| `src/components/common/` | 跨面板共用元件、對話框、動態原語與商業授權閘門 | `AppDialog`、`BirthProfileForm`、`GlossaryModal`、`MotionPrimitives`、`ProWorkbenchBar`、`PaywallGate` |
| `src/components/layout/` | 行動端底部導覽與 PWA 安裝提示 | `MobileBottomNav.tsx`、`PwaInstallBanner.tsx` |
| `src/lib/engines/` | 21 個純確定性命理與天文計算引擎 | `multiSystemEngine.ts`、`baziEngine.ts`、`ziweiEngine.ts`、`natalChartEngine.ts`、`humanDesignEngine.ts`、`tarotEngine.ts`、`qimenLiveEngine.ts` |
| `src/lib/data/` | 42 座結構化典籍資料庫與統一知識登錄表 | `unifiedKnowledgeRegistry.ts`、`kbManifest.generated.ts`、`githubResearchCatalog.generated.ts` |
| `scripts/` | 離線典籍稽核、GitHub 研究目錄同步與 16 項引擎回歸測試 | `sync-knowledge-db.mjs`、`test-engines.mjs` |
| `public/` | PWA Service Worker、離線頁與 79 張偉特塔羅原畫 | `sw.js`、`manifest.webmanifest`、`tarot/*.jpg` |

## 3. 典籍資料庫分域地圖（`src/lib/data/`）

| 領域 | 模組數 | 體積 | 核心檔案 |
| :--- | :---: | :---: | :--- |
| **子平八字與道統** | 7 | ~214 KB | `baziQiongtongDitiansuiDB`、`sanmingRishi120DB`、`baziShenShaCanonDB`、`baziClassicalDeepDB`、`baziSixtyJiazi`、`daoistMetaphysicsDB`、`wuxingDeepDB` |
| **紫微斗數** | 6 | ~213 KB | `ziweiStarsDB`、`ziweiSynthesisDB`、`ziweiSixDomainsDB`、`ziweiTwelvePalacesDB`、`ziweiClassicsCanonDB`、`ziweiSiHuaFeiXingDB` |
| **偉特塔羅** | 5 | ~267 KB | `tarot78DB`、`tarotVisualJungDB`、`tarotPictorialInteractionDB`、`tarotAdvancedMeta`、`tarotDeepSystemsDB` |
| **風水・奇門・周易・六壬** | 8 | ~194 KB | `fengShuiXuanKongDB`、`fengShuiAndCyclesDB`、`qimen81PatternsDB`、`qimenCanonDeepDB`、`iching64Hexagrams`、`ichingClassicsCanonDB`、`ichingTransformDB`、`daliurenCanonDB` |
| **卡巴拉生命之樹** | 1 | ~88 KB | `kabbalahTreeDB` |
| **西洋占星・人類圖・吠陀** | 7 | ~86 KB | `astroAndHumanDesignDB`、`astroClassicsCanonDB`、`astroDignitySectDB`、`astroLotsAndHousesDB`、`humanDesignBridgingDB`、`geneKeys64DB`、`vedicDasha9DB` |
| **康熙五格姓名學** | 2 | ~73 KB | `kangxiAnd81DB`、`nameologyDeepDB` |
| **跨系統索引與清單** | 6 | ~124 KB | `unifiedKnowledgeRegistry`、`annualNarrativeDB`、`editorialCommentaryDB`、`kbManifest.generated`、`githubResearchCatalog.generated`、`index` |

## 4. 效能與程式碼分割原則
1. **首頁輕量化**：`src/app/page.tsx` 僅靜態載入殼層與表單，`MasterOverviewPanel`、`ProWorkbenchBar` 與所有其他主面板皆透過 `next/dynamic` 懶載入。
2. **次級工坊懶載入**：`TarotPanel`（卡巴拉 3D 樹、牌面互動、牌組圖鑑）、`BaziPanel`（五行通關羅盤、姓名學、道統大運、神煞探索）與 `RunesPanel`（Bindrune 刺青工坊、水晶手串工坊）均透過 `next/dynamic` 拆分，避免非作用中頁籤拉高初始 JS 體積。
3. **API 防護**：`/api/analyze` 具備日期時間格式與區間驗證；`/api/consult` 對外部 OpenAI 請求設定 `AbortSignal.timeout(12000)` 並優雅降級為本地九脈推演；`/api/kb` 提供伺服器端典籍檢索並加上 CDN 快取標頭。

## 5. 持續優化路線圖
- [ ] 將 `GlossaryModal.tsx` 改為呼叫 `GET /api/kb?q=...`，徹底從前端 bundle 移除 `unifiedKnowledgeRegistry.ts`（預估可再省下 ~490 KB 客戶端 JS）。
- [ ] 將 `public/tarot/*.jpg`（19.4 MB）批次轉檔為 WebP/AVIF 並提供牌陣用縮圖版本。
- [ ] 將 `MasterOverviewPanel` 與 `ZiWeiGrid` 內剩餘的前端典籍查詢收斂至 `/api/analyze` 回傳結果。
- [ ] 補齊 ESLint 9 Flat Config 並納入 `.github/workflows/ci.yml`。

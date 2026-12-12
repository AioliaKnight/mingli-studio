# 天機玄樞 · MingLi Studio（東西十脈合參・商業化 PWA 命理平台）

一個結合 **宋明宣紙泥金古風美學**、**東西方十脈精算引擎**、**40+ 座典籍原典資料庫**與 **PWA 手機 App 化安裝**的商業級全端命理平台（Next.js 15 + React 19 + TypeScript + Tailwind CSS v4），開箱即支援一鍵部署至 **Vercel**。

> **開發者與 AI 協作文件**：[系統架構總覽 (`ARCHITECTURE.md`)](./ARCHITECTURE.md) ｜ [AI 與工程協作規範 (`AGENTS.md`)](./AGENTS.md) ｜ [專案核心 Skill (`skills/mingli-unified/SKILL.md`)](./skills/mingli-unified/SKILL.md)

---

## 核心特色（東西十脈合參旗艦版）

### 1. 東西方十脈命理引擎與精準典籍資料庫
| 命理體系 | 核心演算法與典籍資料庫 | 模組路徑 |
| :--- | :--- | :--- |
| **子平八字（九典精批）** | 秒級天文真太陽時（`astronomy-engine` EoT）、《子平真詮》透干取格、《窮通寶典》120 調候、《三命通會》120 日時、《滴天髓》原文、40 神煞原典、袁天罡男女稱骨、太歲北斗、45 年運勢 K 線 | `src/lib/engines/baziEngine.ts`<br>`src/lib/data/baziSixtyJiazi.ts` |
| **紫微斗數（南北合參）** | `iztro` 十二宮三方四正高亮、空宮借星 70% 標記、北派 48 條飛星四化因果鏈、本命×大限×流年化忌疊沖壓力監測、36 條古賦與十四主星資料庫 | `src/lib/engines/ziweiEngine.ts`<br>`src/lib/data/ziweiStarsDB.ts` |
| **西洋占星與印度吠陀** | NASA 級真黃道星曆（True Equinox of Date）、36 黃道十度 Decans、15 顆貝赫尼亞恆星、希臘歲運、印度 Lahiri 27 月宿與 120 年 Vimshottari 大運 | `src/lib/engines/natalChartEngine.ts`<br>`src/lib/data/astroClassicsCanonDB.ts` |
| **人類圖 × 基因天命** | 官方 `302.25°` Rave I-Ching 輪盤、牛頓迭代 88° 設計日、36 條通道、九大能量中心 SVG、完整 64 閘門 × Gene Keys 三階頻率光譜 | `src/lib/engines/humanDesignEngine.ts`<br>`src/lib/data/geneKeys64DB.ts` |
| **偉特塔羅 × 3D 卡巴拉** | 78 張 1910 原典正逆位全庫、實圖三軸互動、榮格光明／陰影雙面原型、10 大牌陣，以及 3D 卡巴拉生命之樹（Liber 777 四界色階 × 希伯來 Gematria） | `src/lib/engines/tarotEngine.ts`<br>`src/components/panels/KabbalahTreeVisualizer.tsx` |
| **北歐盧恩 × 手串刺青工坊** | 嚴格 24 枚古弗薩克符文（15 可逆／9 對稱）、Bindrune 合體符刺青與 9:16 朱砂印章鎖屏桌布、五行 × Liber 777 水晶手串配珠計算 | `src/lib/engines/runesEngine.ts`<br>`src/lib/engines/bindruneEngine.ts` |
| **京房六爻・梅花・大六壬** | 銅錢／報數／時間起卦、納甲六親六神、伏神飛神、《周易》64 卦大象傳、《增刪卜易》16 鐵律、邵康節梅花易數與《大六壬指南》三傳 | `src/lib/engines/liuyaoEngine.ts`<br>`src/lib/data/daliurenCanonDB.ts` |
| **奇門遁甲與玄空羅盤** | 拆補定局時家轉盤奇門（81 剋應格局）、下元九運 24 山玄空 45 雙星合參、手機羅盤感測 Live HUD 與六室空間佈局 | `src/lib/engines/qimenLiveEngine.ts`<br>`src/lib/data/fengShuiXuanKongDB.ts` |
| **康熙五格姓名學** | 康熙實查字庫＋簡轉繁正字還原、125 組三才吉凶原典、12 生肖字根實查與八字喜用補益度評測 | `src/lib/engines/nameologyEngine.ts`<br>`src/lib/data/kangxiAnd81DB.ts` |
| **全盤總論・問事・典籍 API** | 六維雷達圖、十脈 6×10 交叉驗證與邏輯反證、天機問事顧問（`/api/consult`）與伺服器端全庫檢索（`/api/kb`） | `src/lib/engines/overallSynthesisEngine.ts`<br>`src/app/api/kb/route.ts` |

### 2. 古風視覺系統、本機隱私金庫與商業化架構
- **宣紙墨韻 ⇄ 墨玉金箋雙主題**：搭配極微細宣紙纖維紋理、高對比礦物色籤、直立古典引文排版與一鍵列印／存為 PDF 典籍報告。
- **混合式本機金庫（IndexedDB + localStorage + BroadcastChannel）**：自動記憶生辰、親友多檔快切、問事與占卜紀錄，並支援 FNV-1a 校驗碼備份還原（零伺服器留存，完全隱私）。
- **商業收費與自動化 CI**：內建 Free / Pro / Master 三階權限牆、Stripe／綠界 ECPay／Binance Pay 結帳端點、GitHub Actions 自動驗證建置（`ci.yml`）與每週典籍研究同步（`kb-weekly-sync.yml`）。

---

## 本機開發與驗證（需 Node.js >= 22）

```bash
# 1. 安裝依賴與本機開發
npm ci
npm run dev

# 2. 必跑驗證閘門（典籍稽核 + 16 項引擎回歸測試 + TypeScript 嚴格檢查）
npm run verify

# 3. 正式環境建置
npm run build
```

### 一鍵部署至 Vercel
前往 [vercel.com/new](https://vercel.com/new) 匯入 `AioliaKnight/mingli-studio` 儲存庫即可完成自動部署（Vercel Build Node.js 版本建議設為 `22.x`）。

#### 選填商業環境變數（Vercel Project Settings → Environment Variables）
- `NEXT_PUBLIC_PAYWALL_MODE=enforced`（啟用正式收費攔截；未設定時為商業演示沙盒模式）
- `OPENAI_API_KEY`（選填：自動啟用「天機問事顧問」LLM 增強回答）
- `STRIPE_SECRET_KEY` / `ECPAY_MERCHANT_ID` / `BINANCE_PAY_API_KEY`（接入正式金流）

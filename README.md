# 天機玄樞 · MingLi Studio（商業化 PWA 命理平台）

一個可直接掛載至 **GitHub**、一鍵部署至 **Vercel**，並支援 **iOS / Android 手機 PWA App 化安裝**的商業級全端命理平台（Next.js 15 + TypeScript + Tailwind CSS）。

---

## 核心特色

### 1. 五大 GitHub 開源命理 Skills 工程化整合
| 來源專案 | 整合核心能力 | 本專案模組 |
| :--- | :--- | :--- |
| **`jinchenma94/bazi-skill`** (MIT) | 四柱排盤、藏干十神、日主強弱量化（得令／得地／得勢）、喜用忌神、神煞、八步大運與九典溯源論斷 | `src/lib/engines/baziEngine.ts` |
| **`weizeW/mingli-skills`** | 五維跨體系交叉驗證矩陣（強共識信號／弱信號／矛盾信號＋每條斷語皆可追溯來源） | `src/lib/engines/multiSystemEngine.ts` |
| **`xuemian168/bazi-skill`** (Apache-2.0) | 天文真太陽時（經度＋均時差 EoT）、45 年人生運勢 K 線圖（OHLC＋匯出 JSON）、雙人合盤、喜用神七日擇吉、西洋占星與奇門遁甲 | `src/lib/engines/trueSolarTime.ts` |
| **`learnwithu/mingli-master`** (MIT) | `iztro` 紫微十二宮互動命盤（三方四正高亮、空宮借星 70% 能量標記、化忌疊沖警報、手機卡片／方盤雙視圖、宣紙／賽博雙主題） | `src/lib/engines/ziweiEngine.ts` |
| **`baiyanwu/liuyao-skill`** (MIT) | 京房八宮傳統六爻（納甲筮法）：銅錢／報數／時間起卦、本卦變卦、納甲、六親、六神、世應、旬空與動變生克 | `src/lib/engines/liuyaoEngine.ts` |

### 2. 手機優先 UX & PWA App 化
- **原生 App 體驗**：內建 `public/manifest.webmanifest`、`public/sw.js` Service Worker、`192×192` / `512×512` / `apple-touch-icon` 圖示與安裝引導條（支援 Android 一鍵安裝與 iOS Safari 加入主畫面）。
- **單手操作設計**：手機端自動切換底部固定 App 導覽列（支援 iPhone 安全區域 `safe-area-inset-bottom`）、生辰輸入條預設精簡摺疊、紫微命盤提供「手機卡片模式 ⇄ 4×4 方盤模式」切換。
- **白話解釋系統**：每個分頁皆內建可展開的「白話說明」導覽與右上角「命理白話小百科」搜尋彈窗，新手 30 秒也能看懂。

### 3. 商業化會員與付費解鎖架構（Ready for Monetization）
- **三階商業方案**（`src/lib/entitlements.ts`）：
  - **免費體驗版 (`Free`)**：基礎四柱、真太陽時、紫微 12 宮、京房六爻、交叉驗證前 2 大維度、本機存 2 組命盤。
  - **專業推演版 (`Pro`)**：解鎖九典深度論斷、45 年運勢 K 線＋JSON 匯出、紫微化忌疊沖風險閥、五維完整交叉驗證、雙人合盤、未來 7 日個人化擇吉與無限檔案。
  - **尊榮顧問版 (`Master`)**：預留 AI 深度解盤與 API Key 商業額度。
- **即刻可驗收＋未來一鍵接金流**：
  - 預設處於「商業演示沙盒模式」，可直接點右上「升級 Pro」即時切換方案體驗付費牆前後效果。
  - 正式收款時，僅需在 Vercel 設定 `NEXT_PUBLIC_PAYWALL_MODE=enforced`，並在 `src/app/api/checkout/route.ts` 接入 **Stripe（信用卡／Apple Pay）**、**綠界 ECPay（台灣信用卡／LINE Pay）** 或 **Binance Pay（USDT/USDC）**。

---

## 專案結構

```text
mingli-studio/
├── public/                    # PWA manifest, Service Worker, App icons
├── skills/mingli-unified/     # 供 AI Agent 調用的整合 Skill 規格
├── src/
│   ├── app/
│   │   ├── api/               # analyze, liuyao, compat-timing, checkout
│   │   ├── globals.css
│   │   ├── layout.tsx         # PWA & mobile viewport 設定
│   │   └── page.tsx
│   ├── components/
│   │   ├── common/            # InfoExplainer, GlossaryModal, PaywallGate, PricingModal
│   │   ├── layout/            # MobileBottomNav, PwaInstallBanner
│   │   └── panels/            # BaziPanel, FortuneKLineChart, ZiWeiGrid, LiuYaoPanel, CrossAndToolsPanel
│   └── lib/
│       ├── engines/           # 五大純 TypeScript 確定性排盤引擎
│       ├── entitlements.ts    # 商業會員分層與功能權限開關
│       ├── glossary.ts        # 命理白話詞庫
│       └── types.ts
└── vercel.json
```

---

## 本機執行與部署

```bash
# 本機啟動
npm install
npm run dev

# 推送至 GitHub
gh auth login
gh repo create mingli-studio --public --source=. --push
```

前往 [vercel.com/new](https://vercel.com/new) 匯入倉庫即可直接部署上線。

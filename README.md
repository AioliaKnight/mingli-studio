# 天機玄樞 · MingLi Studio

一個可直接掛載至 **GitHub** 並一鍵部署至 **Vercel** 的現代化全端命理分析網站（Next.js 15 + TypeScript + Tailwind CSS），將五大 GitHub 熱門開源命理 Skills 的核心方法論工程化整合為**純 TypeScript 零外部 API 依賴**的確定性排盤引擎與互動式視覺化介面。

## 整合的五大開源命理 Skills 架構

| 來源專案 | 整合核心能力 | 本專案對應模組 |
| :--- | :--- | :--- |
| **`jinchenma94/bazi-skill`** (MIT) | 四柱八字排盤、日主強弱量化（得令／得地／得勢）、十神藏干、神煞、大運流年，以及《子平真詮》《窮通寶典》《滴天髓》《三命通會》等典籍溯源斷語 | `src/lib/engines/baziEngine.ts`<br/>`src/components/BaziPanel.tsx` |
| **`weizeW/mingli-skills`** | 工程化多維命理 SOP、排盤計算與推理嚴格分工、五維**跨體系交叉驗證矩陣**（明確區分「強共識信號／弱信號／矛盾信號」與完整溯源證據鏈） | `src/lib/engines/multiSystemEngine.ts`<br/>`src/components/CrossAndToolsPanel.tsx` |
| **`xuemian168/bazi-skill`** (Apache-2.0) | 天文**真太陽時**（經度差＋均時差 EoT）、45 年**人生運勢 K 線圖**（互動 SVG 蠟燭圖＋一鍵匯出 JSON）、**雙人合盤配對**、**個人喜用神擇日擇時**、西洋占星與奇門遁甲 | `src/lib/engines/trueSolarTime.ts`<br/>`src/components/FortuneKLineChart.tsx`<br/>`src/app/api/compat-timing/route.ts` |
| **`learnwithu/mingli-master`** (MIT) | 基於官方 `iztro` 引擎的**紫微斗數 12 宮互動命盤**、**空宮借對宮主星（能量 70% 標記）**、點擊任意宮位高亮**三方四正**、**本命與流年化忌疊沖警報**，以及**典藏宣紙／賽博玄金**雙主題切換 | `src/lib/engines/ziweiEngine.ts`<br/>`src/components/ZiWeiGrid.tsx` |
| **`baiyanwu/liuyao-skill`** (MIT) | **京房八宮傳統六爻（納甲筮法）**：支援三枚銅錢搖卦、報數起卦與時間起卦，完整裝配本卦／變卦、納甲地支、六親、六神、世應、旬空與動爻化進／化退／回頭生克 | `src/lib/engines/liuyaoEngine.ts`<br/>`src/components/LiuYaoPanel.tsx` |

## 本機開發

```bash
npm install
npm run dev
```

開啟瀏覽器前往 `http://localhost:3000`。

## 內建 REST API（可直接供 Claude Code / Codex / AI Agent 調用）

- `POST /api/analyze` — 一鍵取得八字、真太陽時、運勢 K 線 JSON、紫微斗數、奇門西占與跨體系交叉驗證報告
- `POST /api/liuyao` — 京房八宮六爻納甲起卦與排盤 API
- `POST /api/compat-timing` — 雙人八字合盤配對與未來 7 日個人化擇日擇時 API

詳見內置 Agent 技能說明：`skills/mingli-unified/SKILL.md`。

## 推送至 GitHub 並部署至 Vercel

### 1. 推送到你的 GitHub 倉庫
```bash
# 若已登入 GitHub CLI (gh)
gh repo create mingli-studio --public --source=. --push

# 或手動綁定遠端倉庫
git remote add origin https://github.com/<你的帳號>/mingli-studio.git
git branch -M main
git push -u origin main
```

### 2. 部署到 Vercel
1. 前往 [vercel.com/new](https://vercel.com/new) 匯入 `mingli-studio` 倉庫。
2. Framework Preset 自動識別為 **Next.js**，無需設定任何環境變數（所有排盤引擎皆為純 TypeScript 本機計算）。
3. 點擊 **Deploy** 即可上線（已內建 `vercel.json` 並預設香港節點 `hkg1`）。

## 倫理與免責聲明
本網站旨在以現代工程方式整理與呈現東方傳統命理與多維曆法系統，所有結果僅供傳統文化研究與個人自我探索參考，不構成醫療、法律或投資建議。

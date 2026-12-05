# 天機玄樞 · MingLi Studio（東西十脈合參・商業化 PWA 命理平台）

一個結合 **宋明宣紙泥金古風美學**、**十脈東西方精算引擎**、**典籍原典資料庫**與 **PWA 手機 App 化安裝**的商業級全端命理平台（Next.js 15 + TypeScript + Tailwind CSS v4），開箱即支援一鍵部署至 **Vercel**。

---

## 核心特色（v5.5 東西十脈合參旗艦版）

### 1. 東西方十脈命理引擎與精準典籍資料庫
| 命理體系 | 核心演算法與典籍資料庫 | 模組路徑 |
| :--- | :--- | :--- |
| **子平八字（九典精批）** | 秒級天文真太陽時（`astronomy-engine` EoT）、《子平真詮》透干取格、《窮通寶典》十干四季調候、《滴天髓》原文、地支藏干精細加權、真從格、六十甲子全 60 日柱精批、45 年運勢 K 線 | `src/lib/engines/baziEngine.ts`<br>`src/lib/data/baziSixtyJiazi.ts` |
| **紫微斗數** | `iztro` 十二宮三方四正高亮、空宮借星 70% 標記、原生主輔星四化全捕捉、本命×大限×流年化忌疊沖壓力監測、十四主星＋十二宮全書資料庫 | `src/lib/engines/ziweiEngine.ts`<br>`src/lib/data/ziweiStarsDB.ts` |
| **西洋占星本命盤** | NASA 級真黃道星曆（True Equinox of Date）、動態真黃赤交角、精準上升與天頂、真北交點（Jean Meeus）、水星至冥王星本命逆行（`℞`）偵測、整宮制十二宮位 | `src/lib/engines/natalChartEngine.ts`<br>`src/lib/data/astroAndHumanDesignDB.ts` |
| **人類圖（BodyGraph）** | 官方 `302.25°` Rave I-Ching 輪盤、牛頓迭代 88° 設計日（< 4 秒誤差）、36 條通道、九大能量中心 SVG、完整 64 閘門易經卦名與高低頻指引 | `src/lib/engines/humanDesignEngine.ts` |
| **偉特塔羅（78 張全牌組）** | 22 張大阿爾克那＋56 張小阿爾克那正逆位全庫、本命靈魂牌與流年年度牌、五大經典牌陣、14 張宋明泥金無字原畫、3D 實體翻牌動畫與全尺寸鑑賞燈箱 | `src/lib/engines/tarotEngine.ts`<br>`src/lib/data/tarot78DB.ts` |
| **京房八宮納甲六爻** | 銅錢／報數／時間（真實年支）起卦、本卦變卦、納甲、六親六神、世應、旬空、月破／日沖暗動、伏神飛神與《周易》全 64 卦卦辭大象傳 | `src/lib/engines/liuyaoEngine.ts`<br>`src/lib/data/iching64Hexagrams.ts` |
| **奇門遁甲與小六壬** | 正宗《奇門遁甲統宗》二十四節氣三元拆補定局、值符值使落宮、當日時辰小六壬三指速占 | `src/lib/engines/multiSystemEngine.ts` |
| **康熙五格姓名學** | 200+ 康熙實查常用字庫、18 複姓正宗五格剖象公式、八字喜用補益度評測 | `src/lib/engines/nameologyEngine.ts` |
| **全盤總論與個人剖析** | 六維盤勢 SVG 雷達圖、古典七言詩批、大師四章綜合評論、四大人生主題深論、12 個月流月運勢晴雨表、黃金十年大運與一鍵下載 1080×1350 古風命格印卡 PNG | `src/lib/engines/overallSynthesisEngine.ts`<br>`src/lib/engines/personalProfileEngine.ts` |
| **天機問事顧問** | 命盤聯動一對一問答引擎（零金鑰本地九脈推演，設定 `OPENAI_API_KEY` 自動升級 LLM 增強模式） | `src/app/api/consult/route.ts` |

### 2. 古風視覺系統、全站記憶與商業化架構
- **宣紙墨韻 ⇄ 墨玉金箋雙主題**：高對比傳統礦物色（硃砂、古金、松石、花青、赭石），支援一鍵列印／存為 PDF 典籍報告。
- **全站本機自動記憶**：自動記憶生辰、姓名、主題偏好、上次分頁、親友多檔快切、合盤對象、問事對話、最近六爻與塔羅歷史（零伺服器留存，完全隱私）。
- **商業收費與金流合規就緒**：內建 Free / Pro / Master 三階權限牆、Stripe／綠界 ECPay／Binance Pay 結帳端點、FAQ／隱私政策／服務條款彈窗，以及 PWA 離線安裝支援。

---

## 本機開發與 Vercel 部署

```bash
# 1. 安裝依賴與本機開發
npm install
npm run dev

# 2. 型別檢查與正式建置
npm run typecheck
npm run build
```

### 一鍵部署至 Vercel
前往 [vercel.com/new](https://vercel.com/new) 匯入 `AioliaKnight/mingli-studio` 儲存庫即可完成自動部署。

#### 選填商業環境變數（Vercel Project Settings → Environment Variables）
- `NEXT_PUBLIC_PAYWALL_MODE=enforced`（啟用正式收費攔截；未設定時為商業演示沙盒模式）
- `OPENAI_API_KEY`（選填：自動啟用「天機問事顧問」LLM 增強回答）
- `STRIPE_SECRET_KEY` / `ECPAY_MERCHANT_ID` / `BINANCE_PAY_API_KEY`（接入正式金流）

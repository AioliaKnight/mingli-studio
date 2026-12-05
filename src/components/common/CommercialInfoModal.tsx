"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FileText, HelpCircle, ShieldCheck, X } from "lucide-react";

export type CommercialTab = "faq" | "privacy" | "terms";

const FAQ_ITEMS = [
  {
    q: "天機玄樞與一般算命網站有什麼本質差異？",
    a: "本平台堅持「確定性天文曆法運算 × 七脈加權交叉驗證 × 古籍原義白話對照」三大原則：結合秒級天文真太陽時、NASA 星曆西洋星盤、官方 302.25° Rave 人類圖、中州與三合紫微四化、正宗奇門拆補定局、78 張偉特塔羅與《滴天髓》《窮通寶典》《三命通會》九典資料庫，拒絕隨機亂數套話，每一句判斷皆可點擊溯源並附帶白話解釋。",
  },
  {
    q: "看不懂八字十神、紫微化忌、三方四正等專有名詞怎麼辦？",
    a: "全站已內建「典籍原義 × 現代白話解碼」系統！凡帶有虛線底線與「?」圖示的術語皆可一鍵點擊彈出三層解說（典籍原義 → 現代白話翻譯 → 實戰運用建議），每頁頂端亦備有「白話導覽」彈窗與超過 360 筆詞條的「典籍百科」。",
  },
  {
    q: "如果不確定確切出生時間（時辰），分析還準確嗎？",
    a: "可以安心使用！勾選「不確定時辰」後，我們的 v6.0 交叉驗證演算法會自動調降時辰敏感度高的紫微／奇門權重，並動態提升八字年／月／日三柱、星盤太陽月亮、人類圖、姓名學與本命靈魂牌的權重，同步標示排盤精準係數。",
  },
  {
    q: "我的姓名與生辰隱私安全嗎？",
    a: "100% 尊重隱私。本平台不強制註冊登入，所有已儲存的命盤檔案、排盤快取、占卜覺察日誌與方案設定皆採用本機 IndexedDB ＋ localStorage 雙軌離線儲存於您的裝置，絕不寫入第三方廣告追蹤庫。",
  },
  {
    q: "升級 Pro / Master 尊榮會員包含哪些獨家深度內容？",
    a: "升級後立即解鎖「未來三年戰略藍圖 × 四季五行攻守曆 × 財官攻防矩陣 × 重大決策四步協議」、完整 6 維七脈交叉驗證與分歧調停策略、45 年人生運勢 K 線全圖、九典原文白話詳批、紫微化忌疊沖、雙人合盤／7日擇吉與無限次「天機問事顧問」。支援信用卡 / LINE Pay / Binance Pay，隨時可取消。",
  },
];

export function CommercialInfoModal({
  open,
  initialTab,
  onClose,
}: {
  open: boolean;
  initialTab: CommercialTab;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<CommercialTab>(initialTab);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-black/72 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="surface-card antique-frame w-full sm:max-w-2xl max-h-[86vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <h3 className="font-serif-editorial font-extrabold text-base flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 tone-jade" />
            天機玄樞・專業方法論與隱私合規中心
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl surface-elevated cursor-pointer"
            aria-label="關閉條款視窗"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pt-3 pb-2 border-b border-[var(--border-subtle)] flex gap-2 text-xs">
          {(
            [
              ["faq", "常見問題 FAQ", HelpCircle],
              ["privacy", "隱私權政策", ShieldCheck],
              ["terms", "服務條款與免責", FileText],
            ] as const
          ).map(([k, lbl, Icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer ${
                tab === k ? "btn-imperial" : "surface-elevated text-[var(--text-muted)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {lbl}
            </button>
          ))}
        </div>

        <div className="p-5 overflow-y-auto space-y-3 text-xs leading-relaxed">
          {tab === "faq" &&
            FAQ_ITEMS.map((item, idx) => (
              <div key={idx} className="surface-elevated rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-sm tone-cinnabar">Q{idx + 1}. {item.q}</div>
                <p className="text-[var(--text-main)]/92 leading-[1.8]">{item.a}</p>
              </div>
            ))}

          {tab === "privacy" && (
            <div className="space-y-3 surface-elevated rounded-xl p-4 leading-[1.85]">
              <h4 className="font-serif-editorial font-bold text-sm tone-gold">隱私權保護政策（Privacy Policy）</h4>
              <p>1. <strong>本機雙軌離線儲存原則</strong>：您輸入之姓名、出生日期時間、常用檔案與占卜日誌採用瀏覽器原生 <code>IndexedDB</code> ＋ <code>localStorage</code> 雙軌加密校驗儲存於您個人裝置，並可隨時匯出 JSON / Markdown 或一鍵清除。</p>
              <p>2. <strong>最小化資料傳輸</strong>：生辰參數僅於排盤瞬間送入運算引擎，不寫入外部資料庫、不植入廣告追蹤器，亦絕不向任何第三方出售資訊。</p>
              <p>3. <strong>金流加密合規</strong>：所有付費交易皆交由符合 PCI-DSS 國際安全標準之第三方支付機構（Stripe / 綠界科技 / Binance Pay）處理，本站絕不經手或儲存完整卡號。</p>
            </div>
          )}

          {tab === "terms" && (
            <div className="space-y-3 surface-elevated rounded-xl p-4 leading-[1.85]">
              <h4 className="font-serif-editorial font-bold text-sm tone-gold">服務條款與免責聲明（Terms of Service）</h4>
              <p>1. <strong>定位與性質</strong>：天機玄樞（MingLi Studio）提供之八字、紫微斗數、西洋星盤、人類圖、塔羅、六爻與奇門遁甲分析，屬傳統文化研究、統計規律視覺化與個人自我覺察工具。</p>
              <p>2. <strong>理性決策聲明</strong>：本站一切命盤解讀與問事建議均<strong>不構成醫療診斷、心理治療、法律意見或金融投資建議</strong>。重大人生與財務決策請獨立審慎評估並諮詢合格專業人士。</p>
              <p>3. <strong>著作權說明</strong>：本站演算法架構、原典白話譯文與介面設計受智慧財產權保護；個人會員可自由列印 PDF 或下載命格印卡作個人典藏與社群分享。</p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

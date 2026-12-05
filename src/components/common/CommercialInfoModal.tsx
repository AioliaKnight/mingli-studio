"use client";

import React, { useState } from "react";
import { FileText, HelpCircle, ShieldCheck, X } from "lucide-react";

export type CommercialTab = "faq" | "privacy" | "terms";

const FAQ_ITEMS = [
  {
    q: "天機玄樞的排盤準確度如何？和外面一般免費算命網站有什麼不同？",
    a: "本平台採用真太陽時秒級天文均時差（astronomy-engine）、NASA 級真黃道星曆（精算至 0.1° 上升與天頂並含逆行與真北交點）、官方 302.25° Rave 人類圖 64 閘門、iztro 紫微四化全捕捉、正宗《奇門遁甲統宗》二十四節氣三元拆補定局，並內建六十甲子日柱、周易六十四卦原典與《滴天髓》《窮通寶典》原文庫，每條結論皆可溯源。",
  },
  {
    q: "如果不知道確切的出生時間（時辰），還可以使用嗎？",
    a: "可以！在「修改姓名／生日」表單中勾選「不確定時辰」即可。系統會以午時推演並主動提示您優先參考不受時辰影響的「八字年／月／日三柱、日主強弱、流月晴雨表、星盤太陽月亮與人類圖設計」。",
  },
  {
    q: "我的姓名、生日等個人資料會被上傳保存或外流嗎？",
    a: "絕不會。本網站不強制註冊登入，所有您儲存的命盤檔案與方案偏好皆僅存放於您個人裝置的瀏覽器本機空間（localStorage），運算請求完成即釋放，不留存個人生辰於第三方資料庫。",
  },
  {
    q: "升級 Pro / Master 會員如何付款與取消？",
    a: "本網站已內建 Stripe（信用卡／Apple Pay）、綠界科技（台灣信用卡／LINE Pay）與 Binance Pay（USDT）三通道商業架構。目前為沙盒預覽模式可直接免費體驗完整 Pro/Master 功能；正式開啟收款後皆支援月繳隨時取消與年繳 7 折優惠。",
  },
  {
    q: "可以把自己的命格報告保存或分享給朋友嗎？",
    a: "可以！在「全盤總論」頁支援「一鍵複製完整純文字總論」與「列印 / 存 PDF（自動套用古風宣紙排版）」；在「個人剖析」頁更提供一鍵下載 1080×1350 高解析「古風命格印卡 PNG」，適合直接分享到 LINE、IG 或 Threads。",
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

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="surface-card w-full sm:max-w-2xl max-h-[86vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <h3 className="font-serif-editorial font-extrabold text-base flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 tone-jade" />
            天機玄樞・幫助中心與商家合規條款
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
                <p className="text-[var(--text-main)]/90 leading-[1.75]">{item.a}</p>
              </div>
            ))}

          {tab === "privacy" && (
            <div className="space-y-3 surface-elevated rounded-xl p-4 leading-[1.8]">
              <h4 className="font-serif-editorial font-bold text-sm tone-gold">隱私權保護政策（Privacy Policy）</h4>
              <p>1. <strong>本機優先儲存原則</strong>：您輸入之姓名、出生日期時間與已儲存之常用檔案僅保存於您個人瀏覽器的 <code>localStorage</code>，您隨時可點擊刪除或清除瀏覽器快取徹底移除。</p>
              <p>2. <strong>最小化資料傳輸</strong>：生辰參數僅於排盤計算瞬間傳送至伺服器運算 API，不寫入永久資料庫、不進行第三方廣告追蹤、亦不向任何第三方出售個人資訊。</p>
              <p>3. <strong>金流安全</strong>：未來正式啟用付費功能時，信用卡與加密支付均交由符合 PCI-DSS 規範之第三方金流（Stripe / 綠界 / Binance Pay）處理，本站絕不經手或儲存您的完整卡號。</p>
            </div>
          )}

          {tab === "terms" && (
            <div className="space-y-3 surface-elevated rounded-xl p-4 leading-[1.8]">
              <h4 className="font-serif-editorial font-bold text-sm tone-gold">服務條款與免責聲明（Terms of Service）</h4>
              <p>1. <strong>定位與性質</strong>：天機玄樞（MingLi Studio）提供之八字、紫微斗數、西洋星盤、人類圖、六爻、奇門遁甲與個人剖析內容，屬於傳統文化研究、統計規律視覺化與自我探索輔助工具。</p>
              <p>2. <strong>非專業意見聲明</strong>：本站一切分析與問事回覆均<strong>不構成醫療診斷、心理諮商、法律意見或金融投資建議</strong>。使用者進行任何重大人生、財務與健康決策前，請獨立評估並諮詢合格專業人士。</p>
              <p>3. <strong>智慧財產與授權</strong>：本站原創演算法、版面設計與典籍結構化資料受著作權保護；個人用戶可自由列印 PDF 或下載命格分享卡作為個人保存與社群分享使用。</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

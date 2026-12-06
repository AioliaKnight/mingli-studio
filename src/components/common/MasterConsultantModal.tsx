"use client";

import React, { useEffect, useState } from "react";
import type { UnifiedAnalysisResponse } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import { toast } from "sonner";
import { Crown, MessageSquareText, Send, Sparkles, Trash2, X } from "lucide-react";

interface ChatTurn {
  id: string;
  role: "user" | "master";
  text: string;
  topicLabel?: string;
  verdictHeadline?: string;
  evidences?: string[];
  actionStep?: string;
}

const QUICK_QUESTIONS = [
  "今年適合換工作、轉型或創業嗎？",
  "今年財運與投資風控該怎麼抓節奏？",
  "從本命靈魂牌與流年塔羅看，我此刻的榮格心理原型與盲點？",
  "我的感情正緣與伴侶合拍關鍵是什麼？",
  "今年哪幾個月最適合衝刺？哪幾個月要防守？",
  "我這輩子的黃金十年大運落在哪個階段？",
  "今年風水財位、文昌位與本命盧恩要怎麼運用？",
];

const FREE_QUOTA = 3;

const WELCOME_TURN: ChatTurn = {
  id: "welcome",
  role: "master",
  topicLabel: "十脈全卷聯動問事",
  verdictHeadline: "歡迎來到天機問事閣",
  text: "我已載入你的東西十脈完整命盤數據（八字六十日柱、紫微十二宮、NASA 星盤、人類圖 64 閘門、玄空飛星羅盤、北歐本命盧恩、塔羅榮格原型與未來 12 個月流月）。直接點選下方常見問題，或輸入你最關心的事業、財運、感情與抉擇題目（對話將自動歸檔至本機資料庫）。",
};

interface StoredConsultData {
  profileKey: string;
  usedCount: number;
  turns: ChatTurn[];
  updatedAt?: string;
}

export function MasterConsultantModal({
  open,
  onClose,
  analysis,
  userName,
  tier,
  onUpgradeClick,
}: {
  open: boolean;
  onClose: () => void;
  analysis: UnifiedAnalysisResponse | null;
  userName: string;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [usedCount, setUsedCount] = useState(0);
  const [turns, setTurns] = useState<ChatTurn[]>([WELCOME_TURN]);

  const profileKey = `${userName}-${analysis?.bazi.solarText || ""}`;

  useEffect(() => {
    const saved = readStorage<StoredConsultData | null>(STORAGE_KEYS.CONSULT_HISTORY, null);
    if (saved) {
      setUsedCount(typeof saved.usedCount === "number" ? saved.usedCount : 0);
      if (saved.profileKey === profileKey && Array.isArray(saved.turns) && saved.turns.length > 0) {
        setTurns(saved.turns);
      } else {
        setTurns([WELCOME_TURN]);
      }
    }
  }, [profileKey]);

  const handleResetChat = () => {
    setTurns([WELCOME_TURN]);
    writeStorage<StoredConsultData>(STORAGE_KEYS.CONSULT_HISTORY, {
      profileKey,
      usedCount,
      turns: [WELCOME_TURN],
      updatedAt: new Date().toISOString(),
    });
    toast.info("已清空本次問事對話紀錄");
  };

  if (!open) return null;

  const isPaid = tier === "pro" || tier === "master";
  const remaining = Math.max(0, FREE_QUOTA - usedCount);

  const askQuestion = async (q: string) => {
    const clean = q.trim();
    if (!clean || !analysis || loading) return;

    if (!isPaid && usedCount >= FREE_QUOTA) {
      onUpgradeClick();
      return;
    }

    const userMsg: ChatTurn = { id: `u-${Date.now()}`, role: "user", text: clean };
    setTurns((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean, userName, analysis }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "問事失敗");

      const nextUsed = usedCount + 1;
      setUsedCount(nextUsed);
      setTurns((prev) => {
        const masterReply: ChatTurn = {
          id: `m-${Date.now()}`,
          role: "master",
          topicLabel: data.topicLabel,
          verdictHeadline: data.verdictHeadline,
          text: data.answer,
          evidences: data.evidences,
          actionStep: data.actionStep,
        };
        const nextTurns: ChatTurn[] = [...prev, masterReply].slice(-20);
        writeStorage<StoredConsultData>(STORAGE_KEYS.CONSULT_HISTORY, {
          profileKey,
          usedCount: nextUsed,
          turns: nextTurns,
          updatedAt: new Date().toISOString(),
        });
        return nextTurns;
      });
    } catch (e) {
      setTurns((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "master",
          text: e instanceof Error ? e.message : "推演連線異常，請稍後再試。",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="surface-card w-full sm:max-w-2xl h-[88vh] sm:h-[82vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg seal-stamp inline-flex items-center justify-center font-serif-editorial text-xs font-bold shrink-0">
              問事
            </span>
            <div className="min-w-0">
              <h3 className="font-serif-editorial font-extrabold text-base flex items-center gap-2 truncate">
                <span>天機問事顧問 · 一對一命盤解析</span>
              </h3>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                已鎖定命造：{userName}（{analysis?.bazi.pillars[2].ganZhi}日柱 · {analysis?.ziwei.patternBadges[0]}）
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] px-2.5 py-1 rounded-full pill-gold font-semibold">
              {isPaid ? "會員無限提問" : `免費剩餘 ${remaining} 次`}
            </span>
            {turns.length > 1 && (
              <button
                type="button"
                onClick={handleResetChat}
                className="p-2 rounded-xl surface-elevated cursor-pointer text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)]"
                title="清空對話紀錄"
                aria-label="清空對話紀錄"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl surface-elevated cursor-pointer"
              aria-label="關閉問事顧問"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {turns.map((t) => (
            <div
              key={t.id}
              className={`flex ${t.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {t.role === "user" ? (
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm px-4 py-2.5 btn-imperial text-xs sm:text-sm leading-relaxed">
                  {t.text}
                </div>
              ) : (
                <div className="max-w-[95%] surface-elevated rounded-2xl rounded-tl-sm p-4 space-y-2.5 border border-[var(--border-subtle)]">
                  {t.topicLabel && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-cinnabar font-bold">
                        {t.topicLabel}
                      </span>
                      {t.verdictHeadline && (
                        <span className="text-xs font-serif-editorial font-bold text-[var(--text-main)]">
                          {t.verdictHeadline}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="text-xs sm:text-[13.5px] leading-[1.8] whitespace-pre-line text-[var(--text-main)]/95">
                    {t.text}
                  </p>
                  {t.evidences && t.evidences.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {t.evidences.map((ev) => (
                        <span key={ev} className="text-[10.5px] px-2 py-0.5 rounded-md pill-gold">
                          {ev}
                        </span>
                      ))}
                    </div>
                  )}
                  {t.actionStep && (
                    <div className="text-xs px-3 py-2 rounded-lg pill-jade leading-relaxed font-medium">
                      <strong>▸ 實戰行動建議：</strong>
                      {t.actionStep}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] px-2">
              <Sparkles className="w-3.5 h-3.5 tone-gold animate-pulse" />
              正在交叉比對十脈命盤與流月數據...
            </div>
          )}
        </div>

        {/* Quick Question Chips */}
        <div className="px-4 py-2 border-t border-[var(--border-subtle)] flex gap-1.5 overflow-x-auto no-scrollbar">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => askQuestion(q)}
              className="text-[11px] px-3 py-1.5 rounded-full surface-elevated hover:border-[var(--border-strong)] shrink-0 cursor-pointer font-medium"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(input);
          }}
          className="p-3.5 border-t border-[var(--border-subtle)] flex items-center gap-2"
        >
          {!isPaid && remaining === 0 ? (
            <button
              type="button"
              onClick={onUpgradeClick}
              className="w-full py-2.5 px-4 rounded-xl btn-imperial text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-4 h-4" />
              免費 3 次額度已用完，升級 Pro 解鎖無限一對一命盤問事
            </button>
          ) : (
            <>
              <div className="relative flex-1">
                <MessageSquareText className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="輸入你想問的事業、財運、感情或抉擇問題..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl surface-elevated text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-4 py-2.5 rounded-xl btn-imperial text-xs font-extrabold flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                提問
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

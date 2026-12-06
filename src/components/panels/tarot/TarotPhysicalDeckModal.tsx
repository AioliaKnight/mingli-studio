"use client";

import React from "react";
import { AppDialog } from "@/components/common/AppDialog";
import { TAROT_78_DECK } from "@/lib/data/tarot78DB";
import { Hand } from "lucide-react";

export interface ManualTarotSlot {
  cardId: string;
  isReversed: boolean;
}

interface TarotPhysicalDeckModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  spreadName: string;
  positions: { label: string; role: string }[];
  questionDisplay: string;
  manualSlots: ManualTarotSlot[];
  onChangeSlots: React.Dispatch<React.SetStateAction<ManualTarotSlot[]>>;
  submitting: boolean;
  onSubmit: () => void;
}

export function TarotPhysicalDeckModal({
  open,
  onOpenChange,
  spreadName,
  positions,
  questionDisplay,
  manualSlots,
  onChangeSlots,
  submitting,
  onSubmit,
}: TarotPhysicalDeckModalProps) {
  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`實體牌入陣 · ${spreadName.split("（")[0]}`}
      description="手邊已用實體偉特塔羅親手抽好牌？依序輸入各牌位牌名與正逆位，立即啟用完整四層流派解讀與綜合總評"
      icon={<Hand className="w-4 h-4" />}
      maxWidthClass="sm:max-w-xl"
    >
      <div className="p-5 space-y-3.5 text-xs">
        <div className="surface-elevated rounded-xl px-3 py-2 text-[11px] text-[var(--text-muted)]">
          問事題目：<strong className="text-[var(--text-main)]">{questionDisplay}</strong>
        </div>
        <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
          {positions.map((pos, idx) => {
            const slot = manualSlots[idx] || {
              cardId: TAROT_78_DECK[idx]?.id || "major-0",
              isReversed: false,
            };
            return (
              <div
                key={pos.label}
                className="surface-elevated rounded-xl p-2.5 flex flex-wrap items-center gap-2 border border-[var(--border-subtle)]"
              >
                <div className="min-w-[110px] shrink-0">
                  <div className="font-bold tone-cinnabar">
                    第 {idx + 1} 位 · {pos.label}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)] line-clamp-1">{pos.role}</div>
                </div>
                <select
                  value={slot.cardId}
                  onChange={(e) => {
                    const val = e.target.value;
                    onChangeSlots((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, cardId: val } : item))
                    );
                  }}
                  className="flex-1 min-w-[160px] rounded-lg px-2.5 py-1.5 text-xs surface-card border border-[var(--border-strong)]/60"
                >
                  {TAROT_78_DECK.map((card) => (
                    <option key={card.id} value={card.id}>
                      {card.suit === "major" ? `[大牌 ${card.roman}]` : `[${card.suitLabel.split("・")[0]}]`} {card.name}（{card.nameEn}）
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    onChangeSlots((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, isReversed: !item.isReversed } : item))
                    )
                  }
                  className={`px-2.5 py-1.5 rounded-lg font-bold cursor-pointer shrink-0 ${
                    slot.isReversed ? "pill-cinnabar" : "pill-jade"
                  }`}
                >
                  {slot.isReversed ? "逆位 ↻" : "正位"}
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 rounded-xl surface-elevated font-semibold cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={onSubmit}
            className="px-5 py-2 rounded-xl btn-imperial font-bold cursor-pointer disabled:opacity-60"
          >
            {submitting ? "解析牌局中…" : "提交實體牌陣・立即解讀"}
          </button>
        </div>
      </div>
    </AppDialog>
  );
}

"use client";

import React from "react";
import { AppDialog } from "@/components/common/AppDialog";
import { Layers, Scale } from "lucide-react";

interface TarotLineageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TarotLineageDialog({ open, onOpenChange }: TarotLineageDialogProps) {
  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title="偉特原典 × 實圖互動 × 黃金黎明 × 現代心理・四層流派分層說明"
      description="釐清四層解牌邊界、決斷權重與占卜紀律，各層各司其職、互補絕不打架"
      icon={<Layers className="w-4 h-4" />}
      maxWidthClass="sm:max-w-2xl"
      contentClassName="max-h-[90vh]"
      bodyClassName="overflow-y-auto overscroll-contain tarot-atlas-scroll"
    >
      <div className="p-4 sm:p-5 space-y-4 text-xs leading-relaxed">
        {/* 1. Decision Weight Bar (Visual Hierarchy at a Glance) */}
        <div className="rounded-2xl p-3.5 antique-frame space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-serif-editorial font-bold text-sm tone-cinnabar flex items-center gap-1.5">
              <Scale className="w-4 h-4" />
              決斷權重紅線（誰說了算？）
            </div>
            <span className="tag-slip pill-gold text-[10px] font-bold">
              主從分明・絕不以輔助推翻主陣
            </span>
          </div>
          <div className="h-2.5 rounded-full overflow-hidden flex border border-[var(--border-subtle)]">
            <div
              className="h-full bg-[var(--accent-cinnabar)]"
              style={{ width: "85%" }}
              title="主牌陣核心定調（≥85%）"
            />
            <div
              className="h-full bg-[var(--accent-gold)]"
              style={{ width: "15%" }}
              title="牌底暗牌與靈數精髓（≤15% 輔助）"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
            <div className="surface-card rounded-xl px-2.5 py-2 border border-[var(--border-subtle)]">
              <div className="font-bold tone-cinnabar">主牌陣核心定調（≥85%）</div>
              <p className="text-[var(--text-muted)] text-[10.5px] mt-0.5">
                牌位正逆位、終局主牌與是非傾向皆以主牌陣本身為唯一主軸。
              </p>
            </div>
            <div className="surface-card rounded-xl px-2.5 py-2 border border-[var(--border-subtle)]">
              <div className="font-bold tone-gold">隱藏暗牌與靈數（≤15%）</div>
              <p className="text-[var(--text-muted)] text-[10.5px] mt-0.5">
                如同背景配樂，僅補充潛意識氛圍，絕不翻轉主牌陣吉凶結論。
              </p>
            </div>
            <div className="surface-card rounded-xl px-2.5 py-2 border border-[var(--border-subtle)]">
              <div className="font-bold tone-indigo">補牌紀律（嚴格 ≤1 張）</div>
              <p className="text-[var(--text-muted)] text-[10.5px] mt-0.5">
                從同一副剩餘牌堆最多補抽 1 張，杜絕反覆重抽的確認偏誤。
              </p>
            </div>
          </div>
        </div>

        {/* 2. Four Non-Conflicting Interpretive Layers */}
        <div className="space-y-2.5">
          <div className="section-kicker">
            ▸ 四層立體解牌架構（由底層原典 → 畫面動態 → 古典鄰牌 → 現代心理）
          </div>

          <div className="editorial-callout callout-gold space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="font-bold tone-gold">層次一｜1910 偉特原典 × 黃金黎明單牌底色</div>
              <span className="tag-slip pill-gold text-[10px] font-bold">全 10 牌陣適用・單牌根基</span>
            </div>
            <p className="text-[var(--text-main)]/92">
              完整承襲 A.E. Waite《塔羅圖鑰（The Pictorial Key to the Tarot）》純粹心理與生活原型牌義，並結合黃金黎明協會為 78 張牌確立的四元素、占星行星星座、36 旬度（Decans）與卡巴拉生命之樹（10 質點＋22 路徑）對應；所有牌義均嚴格回歸塔羅本質，不混雜財經投資術語。
            </p>
          </div>

          <div className="editorial-callout callout-cinnabar space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="font-bold tone-cinnabar">層次二｜1909 實圖三軸「牌面互動解法」</div>
              <span className="tag-slip pill-cinnabar text-[10px] font-bold">多牌陣適用・圖像敘事層</span>
            </div>
            <p className="text-[var(--text-main)]/92">
              依 78 張 Pamela Colman Smith 1909 原畫逐張實圖校準<strong>視線方向 × 身體面向 × 關鍵物品舉向</strong>三軸向量，解讀相鄰牌之間的「相望共鳴、背道拉扯、身眼分離、物品交接與逆位 180° 鏡像反轉」，呈現純文字牌義看不見的事件流動與人際姿態。
            </p>
          </div>

          <div className="editorial-callout callout-indigo space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="font-bold tone-indigo">層次三｜黃金黎明《Book T》元素尊貴鄰牌法</div>
              <span className="tag-slip pill-indigo text-[10px] font-bold">僅 3 類幾何牌陣啟用</span>
            </div>
            <p className="text-[var(--text-main)]/92">
              「元素尊貴（Elemental Dignities）」專用於計算<strong>左護衛 ↔ 中央主牌 ↔ 右護衛</strong>三元夾擊互動（火風／水土友善強化；火水／風土敵對削弱）。因須具備明確對稱護衛幾何，本站嚴格限定於<strong>聖三角（3張）、五張小十字雙路徑、二選一雙路徑</strong>啟用，單張與其餘獨立牌位牌陣不強行硬套。
            </p>
          </div>

          <div className="editorial-callout callout-jade space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="font-bold tone-jade">層次四｜現代心理全陣統計 × 榮格原型 × 東西五行延伸</div>
              <span className="tag-slip pill-jade text-[10px] font-bold">整體校準・獨立不混流</span>
            </div>
            <p className="text-[var(--text-main)]/92">
              整合現代心理塔羅（Rachel Pollack / Mary K. Greer / Benebell Wen）的「全陣缺失元素盲點」、榮格光明／陰影雙面原型與小牌 1–10 數字生命週期；東西五行對照（聯動八字喜用神）僅作為跨文化補充參考，與西方古典計分完全隔離、互不干擾。
            </p>
          </div>
        </div>

        {/* 3. Ritual Integrity & Verified Sources */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
          <div className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
            <div className="font-bold text-[var(--text-main)]">✦ 抽牌與逆位實務規範</div>
            <ul className="space-y-1 text-[var(--text-muted)] list-disc pl-4">
              <li>採用加密亂數 Fisher-Yates 全 78 張洗牌＋三疊切牌（亦支援實體牌手動入陣）。</li>
              <li>逆位採四維解碼（解脫翻轉／能量內化／時機延遲／過載失衡），絕非一概判凶。</li>
              <li>所有直斷皆採「優勢明講 × 風險直說 × 具體行動」中立立場。</li>
            </ul>
          </div>
          <div className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
            <div className="font-bold text-[var(--text-main)]">✦ 古典書目與實測開源校對</div>
            <ul className="space-y-1 text-[var(--text-muted)] list-disc pl-4">
              <li>A.E. Waite《The Pictorial Key to the Tarot (1910)》</li>
              <li>Hermetic Order of the Golden Dawn《Book T》&amp;《Liber 777》</li>
              <li>Rachel Pollack《78 Degrees of Wisdom》・Benebell Wen《Holistic Tarot》</li>
              <li>GitHub 實測同步語料：corpora・tarot-api・Tarotoo・Tarovia・open_777</li>
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="w-full min-h-[42px] rounded-xl btn-imperial font-bold cursor-pointer active:scale-[0.98]"
        >
          清楚了，返回解牌
        </button>
      </div>
    </AppDialog>
  );
}

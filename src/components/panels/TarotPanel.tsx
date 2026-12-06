"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { getTarotArtworkPath, MAJOR_ARCANA, TAROT_78_DECK, TAROT_CARD_BACK_IMG } from "@/lib/data/tarot78DB";
import { getTarotEsotericMeta } from "@/lib/data/tarotDeepSystemsDB";
import { getCardKabbalahProfile } from "@/lib/data/kabbalahTreeDB";
import {
  analyzePictorialInteractions,
  getCardPictorialMeta,
} from "@/lib/data/tarotPictorialInteractionDB";
import { KabbalahTreeVisualizer } from "./KabbalahTreeVisualizer";
import { TarotDeckPicker, type ShuffledDeckSlot } from "./TarotDeckPicker";
import { TarotPictorialInteractionDeck } from "./TarotPictorialInteractionDeck";
import {
  getMinorNumerologyStage,
  getTarotVisualSymbolism,
  recommendTarotSpread,
  reframeTarotQuestion,
} from "@/lib/data/tarotAdvancedMeta";
import {
  buildClarifierInsight,
  ELEMENTAL_DIGNITY_SPREADS,
  evaluateChoiceComparison,
  TAROT_SPREADS,
} from "@/lib/engines/tarotEngine";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import type {
  DrawnTarotCard,
  ElementName,
  NatalTarotSummary,
  TarotClarifierCard,
  TarotSpreadId,
  TarotSpreadResult,
} from "@/lib/types";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { AppDialog } from "@/components/common/AppDialog";
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Eye,
  Film,
  Hand,
  HelpCircle,
  History,
  KeyRound,
  Layers,
  PenLine,
  Plus,
  RefreshCw,
  RotateCw,
  Scale,
  Search,
  Shuffle,
  Sparkles,
  Wand2,
  X,
  ZoomIn,
} from "lucide-react";

type RitualStage = "setup" | "shuffling" | "cutting" | "picking" | "reading";

function secureRandomFloat(): number {
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] / 4294967296;
  }
  return Math.random();
}

function buildShuffledFullDeck(
  mode: "full78" | "major22",
  allowReversed: boolean
): ShuffledDeckSlot[] {
  const source = [...(mode === "major22" ? MAJOR_ARCANA : TAROT_78_DECK)];
  for (let i = source.length - 1; i > 0; i--) {
    const j = Math.floor(secureRandomFloat() * (i + 1));
    [source[i], source[j]] = [source[j], source[i]];
  }
  return source.map((card, idx) => ({
    slotIndex: idx,
    cardId: card.id,
    isReversed: allowReversed ? secureRandomFloat() < 0.32 : false,
  }));
}

const SAMPLE_TAROT_QUESTIONS = [
  "這個新機會或合作案接下來三個月的發展走向？",
  "選項 A（留原職穩健）與選項 B（轉型跳槽）該怎麼選？",
  "我目前在工作與生活方向上，最該看見的盲點與突破契機是什麼？",
  "這段重要關係接下來的真實狀態與相處建議？",
];

const EL_PILL: Record<"火" | "水" | "風" | "土", string> = {
  火: "pill-cinnabar",
  水: "pill-indigo",
  風: "pill-jade",
  土: "pill-gold",
};

const EL_BAR: Record<"火" | "水" | "風" | "土", string> = {
  火: "bg-[#a62c22]",
  水: "bg-[#254f7a]",
  風: "bg-[#1b664f]",
  土: "bg-[#8a4b16]",
};

const EL_ROLE: Record<"火" | "水" | "風" | "土", string> = {
  火: "行動突破",
  水: "情感直覺",
  風: "思辨決斷",
  土: "務實落地",
};

function SpreadMiniDiagram({ count, id, active }: { count: number; id: TarotSpreadId; active: boolean }) {
  const cardCls = `rounded-[2px] border ${
    active
      ? "bg-[#fcf8ef]/90 border-[#fcf8ef]"
      : "bg-[var(--accent-gold)]/20 border-[var(--accent-gold)]/70"
  }`;

  if (count === 1) {
    return (
      <div className="flex items-center justify-center h-6">
        <span className={`w-3.5 h-5 ${cardCls}`} />
      </div>
    );
  }
  if (id === "simple_cross") {
    return (
      <div className="relative w-7 h-6 flex items-center justify-center">
        <span className={`w-2 h-2.5 ${cardCls}`} />
        <span className={`w-2 h-2.5 absolute left-0 ${cardCls}`} />
        <span className={`w-2 h-2.5 absolute right-0 ${cardCls}`} />
        <span className={`w-2 h-1.5 absolute top-0 ${cardCls}`} />
        <span className={`w-2 h-1.5 absolute bottom-0 ${cardCls}`} />
      </div>
    );
  }
  if (id === "choice_two") {
    return (
      <div className="flex items-end justify-center gap-1 h-6">
        <span className={`w-2.5 h-4 -rotate-12 ${cardCls}`} />
        <span className={`w-2.5 h-4 -translate-y-1 ${cardCls}`} />
        <span className={`w-2.5 h-4 rotate-12 ${cardCls}`} />
      </div>
    );
  }
  if (count === 3) {
    return (
      <div className="flex items-center justify-center gap-1 h-6">
        <span className={`w-2.5 h-4 ${cardCls}`} />
        <span className={`w-2.5 h-4 ${cardCls}`} />
        <span className={`w-2.5 h-4 ${cardCls}`} />
      </div>
    );
  }
  if (count === 4) {
    return (
      <div className="flex items-center justify-center gap-1 h-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <span
            key={i}
            style={{ transform: id === "moon_cycle" ? `translateY(${i === 1 || i === 2 ? -2 : 1}px)` : undefined }}
            className={`w-2 h-3.5 ${cardCls}`}
          />
        ))}
      </div>
    );
  }
  if (count === 7) {
    return (
      <div className="flex items-end justify-center gap-[2px] h-6">
        {[0, -2, -4, -5, -4, -2, 0].map((y, i) => (
          <span
            key={i}
            style={{ transform: `translateY(${y}px)` }}
            className={`w-1.5 h-3 ${cardCls}`}
          />
        ))}
      </div>
    );
  }
  if (count === 10) {
    return (
      <div className="flex items-center justify-center gap-1.5 h-6">
        <div className="relative w-5 h-5 flex items-center justify-center">
          <span className={`w-2 h-3.5 ${cardCls}`} />
          <span className={`w-3.5 h-2 absolute ${cardCls}`} />
        </div>
        <div className="flex flex-col gap-[1px]">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`w-2 h-1 ${cardCls}`} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-0.5 h-6">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`w-2 h-3.5 ${cardCls} ${i === 2 ? "-translate-y-0.5" : ""}`}
        />
      ))}
    </div>
  );
}

export function TarotPanel({
  natalTarot,
  targetYear,
  userXiYong,
}: {
  natalTarot?: NatalTarotSummary;
  targetYear?: number;
  userXiYong?: ElementName[];
}) {
  const [stage, setStage] = useState<RitualStage>("setup");
  const [spreadId, setSpreadId] = useState<TarotSpreadId>("three_time");
  const [deckMode, setDeckMode] = useState<"full78" | "major22">("full78");
  const [allowReversed, setAllowReversed] = useState(true);
  const [question, setQuestion] = useState(SAMPLE_TAROT_QUESTIONS[0]);
  const [customSeed, setCustomSeed] = useState("");
  const [showSeedInput, setShowSeedInput] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const tableRailRef = useRef<HTMLDivElement | null>(null);
  const cardElRefs = useRef<(HTMLDivElement | null)[]>([]);
  const clarifierElRefs = useRef<(HTMLDivElement | null)[]>([]);

  const scrollTableRail = (dir: -1 | 1) => {
    tableRailRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });
  };

  const focusAndScrollCard = (idx: number) => {
    if (!flippedIndices.includes(idx)) {
      setFlippedIndices((prev) => [...prev, idx]);
    }
    setSelectedClarifierIdx(null);
    setSelectedCardIdx(idx);
    cardElRefs.current[idx]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  const focusAndScrollClarifier = (cIdx: number) => {
    setSelectedClarifierIdx(cIdx);
    clarifierElRefs.current[cIdx]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  const [shuffledDeck, setShuffledDeck] = useState<ShuffledDeckSlot[]>([]);
  const [pickedFanSlots, setPickedFanSlots] = useState<number[]>([]);
  const [committingPick, setCommittingPick] = useState(false);
  const [result, setResult] = useState<TarotSpreadResult | null>(null);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [selectedCardIdx, setSelectedCardIdx] = useState(0);
  const [drawnClarifiers, setDrawnClarifiers] = useState<TarotClarifierCard[]>([]);
  const [selectedClarifierIdx, setSelectedClarifierIdx] = useState<number | null>(null);
  const [clarifierTargetIdx, setClarifierTargetIdx] = useState<number>(0);
  const [history, setHistory] = useState<TarotSpreadResult[]>([]);
  const [readingTab, setReadingTab] = useState<
    "summary" | "pictorial" | "kabbalah" | "elements" | "narrative" | "hidden"
  >("summary");
  const [cardInspectorTab, setCardInspectorTab] = useState<"meaning" | "pictorial" | "esoteric">("meaning");
  const [showLineageDialog, setShowLineageDialog] = useState(false);
  const [showPhysicalModal, setShowPhysicalModal] = useState(false);
  const [manualSlots, setManualSlots] = useState<{ cardId: string; isReversed: boolean }[]>([]);
  const [submittingManual, setSubmittingManual] = useState(false);
  const [showDeckAtlasModal, setShowDeckAtlasModal] = useState(false);
  const [atlasQuery, setAtlasQuery] = useState("");
  const [atlasSuitFilter, setAtlasSuitFilter] = useState<"all" | "major" | "wands" | "cups" | "swords" | "pentacles">("all");
  const [atlasSelectedId, setAtlasSelectedId] = useState<string>("major-0");
  const [atlasMobileView, setAtlasMobileView] = useState<"list" | "detail">("list");
  const atlasDetailScrollRef = useRef<HTMLDivElement | null>(null);
  const [journalNote, setJournalNote] = useState("");
  const [mounted, setMounted] = useState(false);

  const [lightboxCard, setLightboxCard] = useState<{
    src: string;
    title: string;
    subtitle: string;
    isReversed?: boolean;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
    const saved = readStorage<TarotSpreadResult[]>(STORAGE_KEYS.TAROT_HISTORY, []);
    if (Array.isArray(saved) && saved.length > 0) {
      setHistory(saved);
    }
  }, []);

  useEffect(() => {
    if (!lightboxCard) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxCard(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxCard]);

  const activeSpreadMeta = useMemo(
    () => TAROT_SPREADS.find((s) => s.id === spreadId) || TAROT_SPREADS[1],
    [spreadId]
  );

  const smartSpreadRec = useMemo(() => recommendTarotSpread(question), [question]);
  const questionReframe = useMemo(() => reframeTarotQuestion(question), [question]);

  const filteredAtlasCards = useMemo(() => {
    const q = atlasQuery.trim().toLowerCase();
    return TAROT_78_DECK.filter((c) => {
      if (atlasSuitFilter !== "all" && c.suit !== atlasSuitFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.suitLabel.toLowerCase().includes(q) ||
        c.astro.toLowerCase().includes(q) ||
        c.uprightKeywords.some((k) => k.toLowerCase().includes(q)) ||
        c.reversedKeywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [atlasQuery, atlasSuitFilter]);

  const selectedAtlasCard = useMemo(
    () =>
      filteredAtlasCards.find((c) => c.id === atlasSelectedId) ||
      filteredAtlasCards[0] ||
      TAROT_78_DECK.find((c) => c.id === atlasSelectedId) ||
      TAROT_78_DECK[0],
    [atlasSelectedId, filteredAtlasCards]
  );

  const selectedAtlasIndex = useMemo(
    () => filteredAtlasCards.findIndex((c) => c.id === selectedAtlasCard?.id),
    [filteredAtlasCards, selectedAtlasCard]
  );

  const stepAtlasCard = (delta: number) => {
    if (filteredAtlasCards.length === 0) return;
    const curIdx = selectedAtlasIndex >= 0 ? selectedAtlasIndex : 0;
    const nextIdx = (curIdx + delta + filteredAtlasCards.length) % filteredAtlasCards.length;
    setAtlasSelectedId(filteredAtlasCards[nextIdx].id);
  };

  useEffect(() => {
    if (atlasDetailScrollRef.current) {
      atlasDetailScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [atlasSelectedId, atlasMobileView]);

  useEffect(() => {
    if (!showDeckAtlasModal) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        stepAtlasCard(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        stepAtlasCard(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showDeckAtlasModal, selectedAtlasIndex, filteredAtlasCards]);

  const openPhysicalDeckModal = () => {
    const count = activeSpreadMeta.cardCount;
    const defaults = TAROT_78_DECK.slice(0, count).map((c) => ({
      cardId: c.id,
      isReversed: false,
    }));
    setManualSlots(defaults);
    setShowPhysicalModal(true);
  };

  const submitPhysicalDeck = async () => {
    const ids = manualSlots.map((s) => s.cardId);
    if (new Set(ids).size !== ids.length) {
      toast.error("同一副實體牌陣中不可重複選擇相同的牌，請調整重複牌位");
      return;
    }
    setSubmittingManual(true);
    try {
      const res = await fetch("/api/tarot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spreadId,
          question: question.trim() || SAMPLE_TAROT_QUESTIONS[0],
          deckMode: "full78",
          allowReversed: true,
          userXiYong,
          manualCards: manualSlots,
          drawSource: "physical_deck",
        }),
      });
      const data = (await res.json()) as TarotSpreadResult;
      if (res.ok) {
        commitReading(data, true);
        setShowPhysicalModal(false);
        toast.success(`已完成「${activeSpreadMeta.name.split("（")[0]}」實體牌入陣解讀`);
      } else {
        toast.error("實體牌解讀失敗，請稍後再試");
      }
    } catch {
      toast.error("實體牌解讀連線異常");
    } finally {
      setSubmittingManual(false);
    }
  };

  const handleSaveJournalNote = (nextNote: string) => {
    setJournalNote(nextNote);
    if (!result) return;
    const updated: TarotSpreadResult = { ...result, userNote: nextNote };
    setResult(updated);
    setHistory((prev) => {
      const next = prev.map((h) => (h.castTime === updated.castTime ? updated : h));
      writeStorage(STORAGE_KEYS.TAROT_HISTORY, next);
      return next;
    });
  };

  const commitReading = (data: TarotSpreadResult, autoRevealAll = false) => {
    setResult(data);
    setFlippedIndices(autoRevealAll ? data.cards.map((_, i) => i) : []);
    setSelectedCardIdx(0);
    setDrawnClarifiers([]);
    setSelectedClarifierIdx(null);
    setClarifierTargetIdx(data.clarifierRecommendation?.suggestedTargetIndex ?? 0);
    setJournalNote(data.userNote || "");
    setReadingTab("summary");
    setStage("reading");
    setHistory((prev) => {
      const next = [data, ...prev.filter((h) => h.castTime !== data.castTime)].slice(0, 24);
      writeStorage(STORAGE_KEYS.TAROT_HISTORY, next);
      return next;
    });
  };

  const finalizePickedSlots = async (slotIndices: number[], deckSnapshot: ShuffledDeckSlot[]) => {
    setCommittingPick(true);
    try {
      const manualCards = slotIndices.map((slotIdx) => {
        const chosen = deckSnapshot.find((s) => s.slotIndex === slotIdx) || deckSnapshot[slotIdx];
        return {
          cardId: chosen.cardId,
          isReversed: chosen.isReversed,
        };
      });
      const res = await fetch("/api/tarot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spreadId,
          question: question.trim() || SAMPLE_TAROT_QUESTIONS[0],
          deckMode,
          allowReversed,
          userXiYong,
          seed: customSeed.trim() || undefined,
          manualCards,
          drawSource: "digital_fan",
        }),
      });
      const data = (await res.json()) as TarotSpreadResult;
      if (res.ok) {
        commitReading(data);
      } else {
        toast.error("牌陣推演失敗，請稍後重試");
        setStage("setup");
      }
    } catch {
      toast.error("網路連線異常，請重試");
      setStage("setup");
    } finally {
      setCommittingPick(false);
    }
  };

  const startShuffleRitual = () => {
    const freshDeck = buildShuffledFullDeck(deckMode, allowReversed);
    setShuffledDeck(freshDeck);
    setPickedFanSlots([]);
    setCommittingPick(false);
    setStage("shuffling");
    window.setTimeout(() => {
      setStage("cutting");
    }, 980);
  };

  const handleCutDeck = (pileIndex: 0 | 1 | 2) => {
    setShuffledDeck((prev) => {
      const len = prev.length;
      if (len < 3) return prev;
      const cutBase =
        pileIndex === 0
          ? Math.floor(len * 0.28)
          : pileIndex === 1
          ? Math.floor(len * 0.52)
          : Math.floor(len * 0.74);
      const jitter = Math.floor((secureRandomFloat() - 0.5) * 4);
      const cutAt = Math.max(1, Math.min(len - 1, cutBase + jitter));
      const reordered = [...prev.slice(cutAt), ...prev.slice(0, cutAt)].map((item, idx) => ({
        ...item,
        slotIndex: idx,
      }));
      return reordered;
    });
    setPickedFanSlots([]);
    setStage("picking");
    toast.success(`已完成三疊切牌定氣，展開完整 ${deckMode === "major22" ? 22 : 78} 張牌組`);
  };

  const handleSkipCut = () => {
    setPickedFanSlots([]);
    setStage("picking");
  };

  const handlePickFromFan = (slotIndex: number) => {
    if (committingPick || pickedFanSlots.includes(slotIndex)) return;
    const targetCount = activeSpreadMeta.cardCount;
    if (pickedFanSlots.length >= targetCount) return;

    const nextPicked = [...pickedFanSlots, slotIndex];
    setPickedFanSlots(nextPicked);

    if (nextPicked.length >= targetCount) {
      window.setTimeout(() => {
        void finalizePickedSlots(nextPicked, shuffledDeck);
      }, 320);
    }
  };

  const handleAutoPickRemaining = () => {
    if (committingPick || shuffledDeck.length === 0) return;
    const targetCount = activeSpreadMeta.cardCount;
    const available = shuffledDeck
      .map((s) => s.slotIndex)
      .filter((idx) => !pickedFanSlots.includes(idx));
    const needed = Math.max(0, targetCount - pickedFanSlots.length);
    const autoAdded: number[] = [];
    const pool = [...available];
    for (let i = 0; i < needed && pool.length > 0; i++) {
      const r = Math.floor(secureRandomFloat() * pool.length);
      autoAdded.push(pool.splice(r, 1)[0]);
    }
    const finalSlots = [...pickedFanSlots, ...autoAdded];
    setPickedFanSlots(finalSlots);
    window.setTimeout(() => {
      void finalizePickedSlots(finalSlots, shuffledDeck);
    }, 260);
  };

  const revealAllSequentially = (count: number) => {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        setFlippedIndices((prev) => (prev.includes(i) ? prev : [...prev, i]));
        if (i === count - 1) setSelectedCardIdx(count - 1);
      }, i * 180);
    }
  };

  const remainingClarifiers = useMemo(() => {
    if (!result?.clarifierPool) return 0;
    const cap = Math.min(1, result.clarifierPool.length);
    return Math.max(0, cap - drawnClarifiers.length);
  }, [result, drawnClarifiers.length]);

  const liveChoiceComparison = useMemo(() => {
    if (!result || result.spreadId !== "choice_two") return undefined;
    return evaluateChoiceComparison(result.cards, userXiYong, drawnClarifiers) || result.choiceComparison;
  }, [result, userXiYong, drawnClarifiers]);

  const handleDrawClarifier = (overrideTargetIdx?: number) => {
    if (!result?.clarifierPool) return;
    const nextIdx = drawnClarifiers.length;
    if (nextIdx >= Math.min(1, result.clarifierPool.length)) return;

    const targetIdx = overrideTargetIdx !== undefined ? overrideTargetIdx : clarifierTargetIdx;
    const rawClarifier = result.clarifierPool[nextIdx];
    const targetCard =
      targetIdx > 0 ? result.cards.find((c) => c.positionIndex === targetIdx) : undefined;
    const customLabel =
      targetIdx === 0
        ? result.spreadId === "choice_two"
          ? "最終破局建議位"
          : "全陣破局建議位"
        : undefined;
    const insightMeta = buildClarifierInsight(rawClarifier, targetCard, customLabel, result.spreadId);

    const enriched: TarotClarifierCard = {
      ...rawClarifier,
      positionLabel: `補牌 #${nextIdx + 1} · ${
        targetCard ? targetCard.positionLabel : "破局建議"
      }`,
      targetPositionIndex: targetIdx,
      targetLabel: insightMeta.targetLabel,
      dignityWithTarget: insightMeta.dignityWithTarget,
      clarifierInsight: insightMeta.clarifierInsight,
    };

    const nextList = [...drawnClarifiers, enriched];
    setDrawnClarifiers(nextList);
    setSelectedClarifierIdx(nextIdx);
    setClarifierTargetIdx(targetIdx);
    toast.success(`已從剩餘牌堆補出「${enriched.name}（${enriched.isReversed ? "逆位" : "正位"}）」`);

    setTimeout(() => {
      clarifierElRefs.current[nextIdx]?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }, 80);
  };

  const handleCopyTarotReport = async () => {
    if (!result) return;
    const lines = [
      `【天機玄樞・偉特塔羅占卜報告】`,
      `牌陣：${result.spreadName}｜定調：${result.energyMotto || result.overallTendency}`,
      `問事：${result.question}`,
      `時間：${result.castTime}｜Seed #${result.seed || "N/A"}`,
      ``,
      `▸ 牌面一覽：`,
      ...result.cards.map(
        (c) =>
          `  ${c.positionIndex}. ${c.positionLabel}（${c.readingLens || "鏡子"}）：${c.roman}. ${c.name}（${c.isReversed ? "逆位" : "正位"}）— ${c.keywords.slice(0, 3).join("、")}`
      ),
      ...(drawnClarifiers.length > 0
        ? [
            ``,
            `▸ 剩餘牌堆補牌建議（Clarifiers）：`,
            ...drawnClarifiers.map(
              (cl) =>
                `  補牌#${cl.clarifierIndex}［${cl.targetLabel || "破局建議"}］：${cl.roman}. ${cl.name}（${cl.isReversed ? "逆位" : "正位"}）— ${cl.clarifierInsight || cl.interpretation}`
            ),
          ]
        : []),
      ...(liveChoiceComparison
        ? [
            ``,
            `▸ 二選一 A/B 勝率對照：${liveChoiceComparison.verdict}`,
            `  ${liveChoiceComparison.optionALabel}：${liveChoiceComparison.optionAScore}分｜${liveChoiceComparison.optionBLabel}：${liveChoiceComparison.optionBScore}分`,
            `  裁決建議：${liveChoiceComparison.tieBreakAdvice}`,
          ]
        : []),
      result.quintessenceCard
        ? `\n▸ 五元素精髓指引牌：${result.quintessenceCard.roman}. ${result.quintessenceCard.name}（總數 ${result.quintessenceCard.sumTotal} 縮算）`
        : "",
      result.shadowCard ? `▸ 牌底陰影暗牌：${result.shadowCard.roman}. ${result.shadowCard.name}（潛意識底色）` : "",
      `\n▸ 綜合總判：${result.synthesisVerdict}`,
      result.honestVerdict
        ? `\n▸ 客觀直斷（好壞明講）：\n  【好】${result.honestVerdict.brightSide}\n  【壞】${result.honestVerdict.hardTruth}\n  【結論】${result.honestVerdict.decisiveConclusion}`
        : "",
      livePictorialReport
        ? `\n▸ 牌面互動解法：${livePictorialReport.storyboardNarrative}\n  ${livePictorialReport.decisiveConclusion}`
        : "",
      result.narrativeArc
        ? `\n▸ 五段弧線：\n  起點：${result.narrativeArc.origin}\n  張力：${result.narrativeArc.tension}\n  轉折：${result.narrativeArc.turning}\n  出口：${result.narrativeArc.exit}\n  回響：${result.narrativeArc.echo}`
        : "",
      `\n▸ 行動清單：\n${result.actionChecklist.map((t, i) => `  ${i + 1}. ${t}`).join("\n")}`,
      journalNote.trim() ? `\n▸ 個人覺察筆記：\n  ${journalNote.trim()}` : "",
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedReport(true);
      toast.success("已複製完整塔羅解讀報告");
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCardClick = (idx: number) => {
    if (!flippedIndices.includes(idx)) {
      setFlippedIndices((prev) => [...prev, idx]);
    }
    setSelectedClarifierIdx(null);
    setSelectedCardIdx(idx);
  };

  const allFlipped = Boolean(result && flippedIndices.length >= result.cards.length);
  const activeClarifier: TarotClarifierCard | undefined =
    selectedClarifierIdx !== null ? drawnClarifiers[selectedClarifierIdx] : undefined;
  const activeCard: (DrawnTarotCard & Partial<TarotClarifierCard>) | undefined = activeClarifier
    ? activeClarifier
    : result && flippedIndices.includes(selectedCardIdx)
    ? result.cards[selectedCardIdx]
    : result && flippedIndices.length > 0
    ? result.cards[flippedIndices[flippedIndices.length - 1]]
    : undefined;

  const tendencyPill =
    result?.overallTendency === "順風顯化"
      ? "pill-jade"
      : result?.overallTendency === "防風控險"
      ? "pill-cinnabar"
      : result?.overallTendency === "轉折契機"
      ? "pill-gold"
      : "pill-indigo";

  const currentStepNum =
    stage === "setup"
      ? 1
      : stage === "shuffling" || stage === "cutting" || stage === "picking"
      ? 2
      : allFlipped
      ? 4
      : 3;

  const livePictorialReport = useMemo(() => {
    if (!result) return null;
    return result.pictorialInteraction || analyzePictorialInteractions(result.cards);
  }, [result]);

  return (
    <div className="space-y-5">
      <InfoExplainer
        title="偉特塔羅親手抽牌 × 四層不衝突流派分層指南"
        summary="釐清古典與現代四層解牌架構、彼此互補不衝突：以 1910 偉特原典與黃金黎明單牌底色為根基，搭配 78 張實圖三軸牌面互動、《Book T》限定三元尊貴與現代心理統計；主牌陣佔 ≥85% 定調權重，隱藏暗牌 ≤15%，同局嚴格限補 1 張。"
        details={[
          "層次一（全 10 牌陣通用）｜1910 偉特原典 × 黃金黎明單牌底色：融合 A.E. Waite《塔羅圖鑰》純粹生活與心理牌義，以及黃金黎明占星、36 旬度（Decans）與卡巴拉生命之樹路徑。",
          "層次二（多牌陣適用）｜1909 實圖三軸牌面互動解法：依 78 張原畫逐一校準視線方向、身體面向與關鍵物品延伸，辨識相鄰牌的相望共鳴、背道拉扯、身眼分離與逆位鏡像。",
          "層次三（3 類幾何牌陣專用）｜黃金黎明《Book T》元素尊貴：僅於具備左右護衛結構的「聖三角（3張）、五張小十字雙路徑、二選一雙路徑」計算鄰牌友善／敵對夾擊，其餘獨立牌位不硬套。",
          "層次四（整體心理平衡）｜現代全陣缺失元素 × 榮格原型 × 東西五行延伸：統計整副牌陣四元素盲點與榮格光明／陰影原型；東方八字五行僅作跨文化補充，絕不改寫主牌陣結論。",
        ]}
      />

      {/* 1. Compact Natal Tarot Soul Card & Annual Year Card Banner */}
      {natalTarot && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-6 antique-frame rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 card-interactive">
            <button
              type="button"
              onClick={() =>
                setLightboxCard({
                  src: getTarotArtworkPath(`major-${natalTarot.soulCard.number}`),
                  title: `${natalTarot.soulCard.roman}. ${natalTarot.soulCard.name}（${natalTarot.soulCard.nameEn}）`,
                  subtitle: `本命靈魂牌 · ${natalTarot.soulCard.element}象 · ${natalTarot.soulCard.astro}`,
                })
              }
              className="w-18 sm:w-22 aspect-[2/3] rounded-xl overflow-hidden border border-[var(--border-strong)] shadow-md shrink-0 relative group cursor-pointer focus:outline-none"
              title="點擊放大鑑賞原畫"
            >
              <img
                src={getTarotArtworkPath(`major-${natalTarot.soulCard.number}`)}
                alt={natalTarot.soulCard.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-1 right-1 p-1 rounded-full bg-black/55 text-[#fcf4e3] opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3 h-3" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-1 py-1 text-center">
                <div className="text-[9px] font-serif-editorial text-[#f8ecd4] font-bold">
                  {natalTarot.soulCard.roman}. {natalTarot.soulCard.name}
                </div>
              </div>
            </button>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold tone-cinnabar tracking-wider">
                  本命靈魂牌（Soul Card）
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${EL_PILL[natalTarot.soulCard.element]}`}>
                  {natalTarot.soulCard.element}象 · {natalTarot.soulCard.astro}
                </span>
              </div>
              <div className="font-serif-editorial text-base sm:text-lg font-bold tone-gold">
                {natalTarot.soulCard.roman}. {natalTarot.soulCard.name}
                <span className="text-xs text-[var(--text-muted)] font-normal ml-1.5">
                  {natalTarot.soulCard.nameEn}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-main)]/90 line-clamp-3">
                {natalTarot.soulCard.meaning}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 surface-card rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 card-interactive">
            <button
              type="button"
              onClick={() =>
                setLightboxCard({
                  src: getTarotArtworkPath(`major-${natalTarot.yearCard.number}`),
                  title: `${natalTarot.yearCard.roman}. ${natalTarot.yearCard.name}（${natalTarot.yearCard.nameEn}）`,
                  subtitle: `${targetYear || new Date().getFullYear()} 流年年度牌 · ${natalTarot.yearCard.element}象 · ${natalTarot.yearCard.astro}`,
                })
              }
              className="w-18 sm:w-22 aspect-[2/3] rounded-xl overflow-hidden border border-[var(--border-strong)] shadow-md shrink-0 relative group cursor-pointer focus:outline-none"
              title="點擊放大鑑賞原畫"
            >
              <img
                src={getTarotArtworkPath(`major-${natalTarot.yearCard.number}`)}
                alt={natalTarot.yearCard.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-1 right-1 p-1 rounded-full bg-black/55 text-[#fcf4e3] opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3 h-3" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-1 py-1 text-center">
                <div className="text-[9px] font-serif-editorial text-[#f8ecd4] font-bold">
                  {natalTarot.yearCard.roman}. {natalTarot.yearCard.name}
                </div>
              </div>
            </button>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold tone-indigo tracking-wider">
                  {targetYear || new Date().getFullYear()} 流年年度牌（Year Card）
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${EL_PILL[natalTarot.yearCard.element]}`}>
                  {natalTarot.yearCard.element}象 · {natalTarot.yearCard.astro}
                </span>
              </div>
              <div className="font-serif-editorial text-base sm:text-lg font-bold">
                {natalTarot.yearCard.roman}. {natalTarot.yearCard.name}
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-main)]/90 line-clamp-2">
                {natalTarot.yearCard.meaning}
              </p>
              <div className="text-[10.5px] px-2 py-1 rounded-lg pill-gold font-medium truncate">
                ✦ {natalTarot.tarotElementAdvice}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Sacred 4-Step Ritual Progress Bar */}
      <div className="surface-card rounded-2xl px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 sm:gap-3 text-[11px] shrink-0">
          {(
            [
              [1, "靜心定題"],
              [2, "扇形親抽"],
              [3, "3D翻牌"],
              [4, "牌陣總判"],
            ] as const
          ).map(([num, lbl], idx) => {
            const done = currentStepNum > num;
            const active = currentStepNum === num;
            return (
              <React.Fragment key={num}>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-5 h-5 rounded-full font-mono text-[10px] font-bold flex items-center justify-center ${
                      active
                        ? "btn-imperial"
                        : done
                        ? "pill-jade"
                        : "surface-elevated text-[var(--text-muted)]"
                    }`}
                  >
                    {done ? "✓" : num}
                  </span>
                  <span
                    className={
                      active
                        ? "font-bold tone-cinnabar"
                        : done
                        ? "font-semibold text-[var(--text-main)]"
                        : "text-[var(--text-muted)]"
                    }
                  >
                    {lbl}
                  </span>
                </div>
                {idx < 3 && <span className="text-[var(--border-strong)]">─</span>}
              </React.Fragment>
            );
          })}
        </div>

        {stage !== "setup" && (
          <button
            type="button"
            onClick={() => setStage("setup")}
            className="text-[11px] px-2.5 py-1 rounded-lg surface-elevated hover:border-[var(--border-strong)] font-semibold tone-gold shrink-0 cursor-pointer active:scale-95"
          >
            重新定題換陣
          </button>
        )}
      </div>

      {/* 3. PHASE 1: SETUP (Spread Visual Selector + Question + Deck Settings) */}
      {stage === "setup" && (
        <section className="antique-frame tarot-altar-glow rounded-2xl p-4 sm:p-6 space-y-5 animate-scroll-reveal">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
                <Wand2 className="w-4 h-4 tone-cinnabar" />
                第一步：選擇牌陣並寫下你的問事題目
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                問題越具體（含對象、時間範圍或二選一選項），牌面回應越銳利精準。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="inline-flex rounded-lg p-0.5 surface-elevated border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setDeckMode("full78")}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    deckMode === "full78" ? "btn-imperial" : "text-[var(--text-muted)]"
                  }`}
                >
                  全 78 張
                </button>
                <button
                  type="button"
                  onClick={() => setDeckMode("major22")}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    deckMode === "major22" ? "btn-imperial" : "text-[var(--text-muted)]"
                  }`}
                >
                  22 大主牌
                </button>
              </div>

              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg surface-elevated border border-[var(--border-subtle)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowReversed}
                  onChange={(e) => setAllowReversed(e.target.checked)}
                  className="accent-[var(--accent-cinnabar)]"
                />
                <span className="font-semibold">啟用正逆位</span>
              </label>

              <button
                type="button"
                onClick={openPhysicalDeckModal}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border cursor-pointer font-semibold pill-indigo hover:opacity-90 active:scale-95"
                title="手邊有實體偉特塔羅牌？直接輸入你親手抽出的牌局進行完整四層解讀"
              >
                <Hand className="w-3 h-3" />
                實體牌入陣
              </button>

              <button
                type="button"
                onClick={() => setShowDeckAtlasModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border cursor-pointer font-semibold surface-elevated border-[var(--border-subtle)] text-[var(--text-main)] hover:border-[var(--accent-gold)] active:scale-95"
                title="翻閱完整 78 張偉特塔羅原典牌義、黃金黎明稱號與圖像符號典籍"
              >
                <BookMarked className="w-3 h-3 tone-gold" />
                78 牌義典籍
              </button>

              <button
                type="button"
                onClick={() => setShowLineageDialog(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border cursor-pointer font-semibold surface-elevated border-[var(--border-subtle)] text-[var(--text-main)] hover:border-[var(--accent-gold)] active:scale-95"
                title="檢視四層不衝突解牌流派架構、決斷權重與占卜紀律"
              >
                <Layers className="w-3 h-3 tone-indigo" />
                流派分層
              </button>

              <button
                type="button"
                onClick={() => setShowSeedInput((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border cursor-pointer font-semibold ${
                  showSeedInput || customSeed.trim()
                    ? "pill-gold"
                    : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)]"
                }`}
                title="輸入 12 碼牌局編號以 100% 重現歷史牌局"
              >
                <KeyRound className="w-3 h-3" />
                編號覆盤
              </button>
            </div>
          </div>

          {showSeedInput && (
            <div className="flex flex-wrap items-center gap-2 text-xs surface-elevated rounded-xl px-3 py-2 border border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)] font-semibold shrink-0">指定 Seed 種子碼（選填）：</span>
              <input
                type="text"
                value={customSeed}
                onChange={(e) => setCustomSeed(e.target.value.toUpperCase().slice(0, 16))}
                placeholder="留空則隨機洗牌，或貼上歷史 12 碼牌局編號重現"
                className="flex-1 min-w-[180px] rounded-lg px-2.5 py-1 text-xs font-mono surface-card border border-[var(--border-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
              />
              {customSeed && (
                <button
                  type="button"
                  onClick={() => setCustomSeed("")}
                  className="text-[11px] tone-cinnabar font-bold cursor-pointer"
                >
                  清除
                </button>
              )}
            </div>
          )}

          {/* 10 Visual Spread Selector Cards with Mini Layout Diagrams (Single -> 10-Card Celtic Cross!) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {TAROT_SPREADS.map((sp) => {
              const active = sp.id === spreadId;
              const hasGD = ELEMENTAL_DIGNITY_SPREADS.has(sp.id);
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSpreadId(sp.id)}
                  className={`rounded-xl p-3 text-left transition-all cursor-pointer border space-y-2 focus:outline-none active:scale-[0.98] ${
                    active
                      ? "btn-imperial border-transparent shadow-md"
                      : "surface-card border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <SpreadMiniDiagram count={sp.cardCount} id={sp.id} active={active} />
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        active ? "bg-black/25 text-[#fcf8ef]" : "pill-gold"
                      }`}
                    >
                      {sp.cardCount} 張
                    </span>
                  </div>
                  <div>
                    <div className="font-serif-editorial font-bold text-xs sm:text-[13px]">
                      {sp.name.split("（")[0]}
                    </div>
                    {hasGD && (
                      <div
                        className={`text-[9.5px] font-bold mt-0.5 ${
                          active ? "text-[#f8e1a8]" : "tone-indigo"
                        }`}
                      >
                        ✦ 含《Book T》元素尊貴路徑
                      </div>
                    )}
                    <div
                      className={`text-[10.5px] mt-0.5 line-clamp-2 leading-snug ${
                        active ? "opacity-90" : "text-[var(--text-muted)]"
                      }`}
                    >
                      {sp.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Question Inspiration Chips */}
          <div className="space-y-2">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {SAMPLE_TAROT_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuestion(q)}
                  className={`text-[11px] px-2.5 py-1 rounded-full shrink-0 cursor-pointer border transition-colors ${
                    question === q
                      ? "pill-cinnabar font-bold"
                      : "surface-elevated border-transparent text-[var(--text-muted)] hover:text-[var(--accent-gold)]"
                  }`}
                >
                  ✦ {q}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="在心中默念你的具體問題，例如：這個合作案值得投入嗎？"
                className="flex-1 rounded-xl px-4 py-3 text-sm surface-card border border-[var(--border-strong)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/50"
              />
              <button
                type="button"
                onClick={startShuffleRitual}
                className="px-6 py-3 rounded-xl btn-imperial font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md active:scale-[0.98]"
              >
                <Shuffle className="w-4 h-4" />
                洗牌・展開扇形牌陣
              </button>
            </div>

            {/* Guided Question Reframer (trailofbits / benbenzhangai inspired) */}
            {questionReframe && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-3 py-2 rounded-xl surface-elevated border border-[var(--accent-cyan)]/45">
                <div className="space-y-0.5 flex-1 min-w-[220px]">
                  <div className="font-bold tone-indigo">✦ {questionReframe.issueTag}</div>
                  <div className="text-[var(--text-main)]/90">「{questionReframe.reframedQuestion}」</div>
                  <div className="text-[10.5px] text-[var(--text-muted)]">{questionReframe.whyBetter}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQuestion(questionReframe.reframedQuestion);
                    toast.success("已套用更聚焦的開放式問法");
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-lg pill-indigo font-bold cursor-pointer hover:opacity-90 shrink-0"
                >
                  套用此問法 →
                </button>
              </div>
            )}

            {/* Question-to-Spread Fit Suggestion */}
            {smartSpreadRec && smartSpreadRec.spreadId !== spreadId && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-3 py-2 rounded-xl surface-elevated border border-[var(--accent-gold)]/45">
                <span className="text-[var(--text-muted)]">
                  <strong className="tone-gold">✦ 牌陣契合建議：</strong>
                  {smartSpreadRec.reason} → 推薦改用 <strong className="text-[var(--text-main)]">{smartSpreadRec.spreadName.split("（")[0]}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSpreadId(smartSpreadRec.spreadId);
                    toast.success(`已切換至「${smartSpreadRec.spreadName.split("（")[0]}」`);
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-lg pill-cinnabar font-bold cursor-pointer hover:opacity-90 shrink-0"
                >
                  切換此牌陣 →
                </button>
              </div>
            )}
          </div>

          {/* Recent Saved Tarot History Pills */}
          {history.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-[var(--border-subtle)] no-scrollbar text-[11px]">
              <span className="text-[var(--text-muted)] shrink-0 flex items-center gap-1 font-semibold">
                <History className="w-3.5 h-3.5 tone-gold" />
                回顧最近占卜：
              </span>
              {history.map((h, i) => (
                <button
                  key={`${h.castTime}-${i}`}
                  type="button"
                  onClick={() => {
                    setResult(h);
                    setQuestion(h.question);
                    setSpreadId(h.spreadId);
                    setFlippedIndices(h.cards.map((_, idx) => idx));
                    setSelectedCardIdx(h.cards.length - 1);
                    setDrawnClarifiers([]);
                    setSelectedClarifierIdx(null);
                    setClarifierTargetIdx(h.clarifierRecommendation?.suggestedTargetIndex ?? 0);
                    setStage("reading");
                  }}
                  className="px-2.5 py-1 rounded-full surface-elevated hover:border-[var(--border-strong)] border border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)] shrink-0 cursor-pointer"
                >
                  {h.spreadName.split("（")[0]} · {h.cards[h.cards.length - 1]?.name}（{h.castTime.slice(5, 16)}）
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4 & 5. PHASE 2: FULL 78-CARD (OR 22-CARD) SHUFFLE, 3-PILE CUT & INTERACTIVE DECK PICKER */}
      {(stage === "shuffling" || stage === "cutting" || stage === "picking") && (
        <TarotDeckPicker
          stage={stage}
          question={question.trim() || SAMPLE_TAROT_QUESTIONS[0]}
          spreadName={activeSpreadMeta.name}
          positions={activeSpreadMeta.positions}
          shuffledDeck={shuffledDeck}
          pickedSlotIndices={pickedFanSlots}
          onCutDeck={handleCutDeck}
          onSkipCut={handleSkipCut}
          onPickSlot={handlePickFromFan}
          onAutoPickRemaining={handleAutoPickRemaining}
          onReshuffle={startShuffleRitual}
          isCommitting={committingPick}
        />
      )}

      {/* 6. PHASE 3 & 4: 3D FLIP TABLE + FOCUSED CARD SHOWCASE + SYNTHESIS */}
      {stage === "reading" && result && (
        <div className="space-y-5 animate-scroll-reveal">
          {/* Sacred Tarot Table */}
          <section className="antique-frame tarot-altar-glow rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-0">
                <h4 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2 flex-wrap">
                  <span>{result.spreadName}</span>
                  {allFlipped && (
                    <>
                      <span className={`text-[11px] font-sans px-2.5 py-0.5 rounded-full font-bold ${tendencyPill}`}>
                        總勢：{result.overallTendency}
                      </span>
                      {result.energyMotto && (
                        <span className="text-[11px] font-serif-editorial px-2.5 py-0.5 rounded-full seal-stamp font-bold tracking-widest">
                          {result.energyMotto}
                        </span>
                      )}
                    </>
                  )}
                </h4>
                <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                  問事：{result.question} ｜ {result.castTime}
                  {result.seed && (
                    <span className="ml-1.5 font-mono text-[10.5px] opacity-80">
                      · Seed #{result.seed}
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
                {allFlipped && (
                  <button
                    type="button"
                    onClick={handleCopyTarotReport}
                    className="text-xs px-2.5 py-1.5 rounded-xl surface-elevated hover:border-[var(--border-strong)] font-semibold flex items-center gap-1 cursor-pointer active:scale-95"
                  >
                    {copiedReport ? (
                      <Check className="w-3.5 h-3.5 tone-jade" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 tone-gold" />
                    )}
                    {copiedReport ? "已複製" : "複製報告"}
                  </button>
                )}
                {!allFlipped ? (
                  <button
                    type="button"
                    onClick={() => revealAllSequentially(result.cards.length)}
                    className="text-xs px-3.5 py-2 rounded-xl btn-imperial font-bold flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    一鍵逐張翻開 ({flippedIndices.length}/{result.cards.length})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startShuffleRitual}
                    className="text-xs px-3 py-1.5 rounded-xl pill-gold font-bold flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    再抽一組
                  </button>
                )}
              </div>
            </div>

            {/* Horizontal Quick-Position Jump Bar + Clarifier Pills + Scroll Arrows */}
            {(result.cards.length > 1 || drawnClarifiers.length > 0) && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]/70">
                <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar flex-1">
                  {result.cards.map((c, idx) => {
                    const flipped = flippedIndices.includes(idx);
                    const isSel = selectedClarifierIdx === null && flipped && idx === selectedCardIdx;
                    return (
                      <button
                        key={`jump-${c.positionIndex}`}
                        type="button"
                        onClick={() => focusAndScrollCard(idx)}
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer border active:scale-95 ${
                          isSel
                            ? "btn-imperial border-transparent shadow-xs"
                            : flipped
                            ? "pill-gold"
                            : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)]"
                        }`}
                      >
                        {c.positionIndex}. {c.positionLabel}
                        {flipped ? ` · ${c.name}` : ""}
                      </button>
                    );
                  })}

                  {drawnClarifiers.map((cl, cIdx) => {
                    const isSel = selectedClarifierIdx === cIdx;
                    return (
                      <button
                        key={`jump-clarifier-${cl.cardId}-${cIdx}`}
                        type="button"
                        onClick={() => focusAndScrollClarifier(cIdx)}
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer border active:scale-95 ${
                          isSel
                            ? "btn-imperial border-transparent shadow-xs"
                            : "pill-cinnabar"
                        }`}
                      >
                        ✦ 補牌#{cl.clarifierIndex} · {cl.name}
                      </button>
                    );
                  })}
                </div>

                {(result.cards.length + drawnClarifiers.length >= 3) && (
                  <div className="hidden sm:flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => scrollTableRail(-1)}
                      aria-label="向左捲動牌陣"
                      className="w-7 h-7 rounded-lg surface-elevated hover:border-[var(--border-strong)] flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollTableRail(1)}
                      aria-label="向右捲動牌陣"
                      className="w-7 h-7 rounded-lg surface-elevated hover:border-[var(--border-strong)] flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Strictly Horizontal Single-Row 3D Flip Card Rail + Inline Clarifiers (NEVER stacks vertically!) */}
            {(() => {
              const showAddClarifierSlot = allFlipped && remainingClarifiers > 0;
              const totalRailItems =
                result.cards.length + drawnClarifiers.length + (showAddClarifierSlot ? 1 : 0);
              const cardWidthClass =
                result.cards.length === 1 && totalRailItems <= 2
                  ? "w-[186px] sm:w-[210px]"
                  : result.cards.length <= 3 && totalRailItems <= 4
                  ? "w-[148px] sm:w-[174px] md:w-[188px]"
                  : "w-[142px] sm:w-[158px] md:w-[166px]";

              const currentTargetName =
                clarifierTargetIdx === 0
                  ? result.spreadId === "choice_two"
                    ? "最終破局建議"
                    : "全陣破局建議"
                  : result.cards.find((c) => c.positionIndex === clarifierTargetIdx)?.positionLabel ||
                    "指定牌位";

              return (
                <div className="space-y-2.5">
                  <div
                    ref={tableRailRef}
                    className={`flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-3.5 sm:gap-4 pt-1 pb-3 px-1 no-scrollbar ${
                      totalRailItems <= 2
                        ? "justify-center"
                        : totalRailItems <= 3
                        ? "sm:justify-center"
                        : totalRailItems <= 5
                        ? "xl:justify-center"
                        : ""
                    }`}
                  >
                    {result.cards.map((c, idx) => {
                      const isFlipped = flippedIndices.includes(idx);
                      const selected =
                        selectedClarifierIdx === null && isFlipped && idx === selectedCardIdx;
                      const artSrc = getTarotArtworkPath(c.cardId);

                      return (
                        <div
                          key={`${c.cardId}-${idx}`}
                          ref={(el) => {
                            cardElRefs.current[idx] = el;
                          }}
                          className={`${cardWidthClass} shrink-0 snap-center space-y-2 text-center animate-tarot-deal stagger-${Math.min(6, idx + 1)}`}
                        >
                          <div className="space-y-0.5">
                            <div className="text-[11px] sm:text-xs font-bold tone-gold tracking-wider truncate">
                              {c.positionIndex}. {c.positionLabel}
                            </div>
                            <div className="text-[9.5px] text-[var(--text-muted)] truncate">
                              {c.readingLens || "牌位"}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCardClick(idx)}
                            className="w-full tarot-perspective cursor-pointer group focus:outline-none"
                            aria-label={isFlipped ? `查看 ${c.name}` : `翻開第 ${c.positionIndex} 張牌`}
                          >
                            <div
                              className={`tarot-flip-inner ${isFlipped ? "is-flipped" : ""} ${
                                selected
                                  ? "ring-2 ring-[var(--accent-cinnabar)] rounded-[1rem] shadow-xl tarot-selected-aura"
                                  : ""
                              }`}
                            >
                              {/* BACK FACE */}
                              <div className="tarot-face tarot-shimmer border-2 border-[var(--accent-gold)]/75 shadow-lg group-hover:scale-[1.02] transition-transform">
                                <img
                                  src={TAROT_CARD_BACK_IMG}
                                  alt="塔羅牌背"
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-2.5 flex justify-center px-1">
                                  <span className="text-[10px] sm:text-[11px] font-serif-editorial font-bold px-2.5 py-0.5 sm:py-1 rounded-full bg-[#1a120c]/88 text-[#f6e3ba] border border-[#d6ae60]/60 shadow">
                                    輕點翻牌 ✦
                                  </span>
                                </div>
                              </div>

                              {/* FRONT FACE */}
                              <div className="tarot-face tarot-face-front border-2 border-[var(--border-strong)] bg-[#fcf8ef] shadow-lg">
                                <img
                                  src={artSrc}
                                  alt={c.name}
                                  className={`w-full h-full object-cover transition-transform duration-500 ${
                                    c.isReversed ? "rotate-180" : ""
                                  }`}
                                />

                                <div className="absolute top-1.5 sm:top-2 inset-x-1.5 sm:inset-x-2 flex items-center justify-between gap-1">
                                  <span className="text-[9px] sm:text-[10px] font-serif-editorial font-bold px-1.5 py-0.5 rounded-md bg-[#1a130d]/84 text-[#f6e3ba] border border-[#d6ae60]/50">
                                    {c.roman}
                                  </span>
                                  <span
                                    className={`text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow ${
                                      c.isReversed
                                        ? "bg-[#a62c22]/92 text-[#fcf8ef]"
                                        : "bg-[#1b664f]/92 text-[#fcf8ef]"
                                    }`}
                                  >
                                    {c.isReversed ? "逆↻" : "正位"}
                                  </span>
                                </div>

                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#19120c]/96 via-[#19120c]/78 to-transparent pt-7 pb-2 px-1.5 text-center">
                                  <div className="font-serif-editorial font-bold text-xs sm:text-sm text-[#fcf4e3] tracking-wider leading-tight truncate">
                                    {c.name}
                                  </div>
                                  <div className="text-[9px] sm:text-[10px] text-[#e8d5b3] truncate mt-0.5">
                                    {c.element}象 · {c.astro}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </button>

                          {isFlipped ? (
                            <div className="flex flex-wrap justify-center gap-1">
                              {c.keywords.slice(0, 2).map((kw) => (
                                <span key={kw} className="text-[9.5px] sm:text-[10px] px-1.5 py-0.5 rounded pill-gold font-medium">
                                  {kw}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <div className="text-[10px] text-[var(--text-muted)]">點擊揭曉</div>
                          )}
                        </div>
                      );
                    })}

                    {/* Inline Drawn Clarifier Cards on the EXACT SAME horizontal row */}
                    {drawnClarifiers.map((cl, cIdx) => {
                      const selected = selectedClarifierIdx === cIdx;
                      const artSrc = getTarotArtworkPath(cl.cardId);

                      return (
                        <div
                          key={`clarifier-${cl.cardId}-${cIdx}`}
                          ref={(el) => {
                            clarifierElRefs.current[cIdx] = el;
                          }}
                          className={`${cardWidthClass} shrink-0 snap-center space-y-2 text-center animate-tarot-deal`}
                        >
                          <div className="space-y-0.5">
                            <div className="text-[11px] sm:text-xs font-bold tone-cinnabar tracking-wider truncate">
                              ✦ 補牌 #{cl.clarifierIndex}
                            </div>
                            <div className="text-[9.5px] text-[var(--text-muted)] truncate">
                              針對：{cl.positionLabel.split(" · ")[1] || "破局建議"}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => focusAndScrollClarifier(cIdx)}
                            className="w-full tarot-perspective cursor-pointer group focus:outline-none"
                            aria-label={`查看補牌 ${cl.name}`}
                          >
                            <div
                              className={`tarot-flip-inner is-flipped ${
                                selected
                                  ? "ring-2 ring-[var(--accent-cinnabar)] rounded-[1rem] shadow-xl palace-active-glow"
                                  : "ring-1 ring-[var(--accent-cinnabar)]/55 rounded-[1rem]"
                              }`}
                            >
                              <div className="tarot-face tarot-face-front border-2 border-[var(--accent-cinnabar)]/80 bg-[#fcf8ef] shadow-lg">
                                <img
                                  src={artSrc}
                                  alt={cl.name}
                                  className={`w-full h-full object-cover transition-transform duration-500 ${
                                    cl.isReversed ? "rotate-180" : ""
                                  }`}
                                />
                                <div className="absolute top-1.5 sm:top-2 inset-x-1.5 sm:inset-x-2 flex items-center justify-between gap-1">
                                  <span className="text-[8.5px] sm:text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-[#8e241b]/92 text-[#fcf4e3] border border-[#f2d08b]/60">
                                    補牌 · {cl.roman}
                                  </span>
                                  <span
                                    className={`text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow ${
                                      cl.isReversed
                                        ? "bg-[#a62c22]/92 text-[#fcf8ef]"
                                        : "bg-[#1b664f]/92 text-[#fcf8ef]"
                                    }`}
                                  >
                                    {cl.isReversed ? "逆↻" : "正位"}
                                  </span>
                                </div>
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#19120c]/96 via-[#19120c]/78 to-transparent pt-7 pb-2 px-1.5 text-center">
                                  <div className="font-serif-editorial font-bold text-xs sm:text-sm text-[#fcf4e3] tracking-wider leading-tight truncate">
                                    {cl.name}
                                  </div>
                                  <div className="text-[9px] sm:text-[10px] text-[#e8d5b3] truncate mt-0.5">
                                    {cl.element}象 · {cl.astro}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </button>

                          <div className="flex flex-wrap justify-center gap-1">
                            {cl.keywords.slice(0, 2).map((kw) => (
                              <span key={kw} className="text-[9.5px] sm:text-[10px] px-1.5 py-0.5 rounded pill-cinnabar font-medium">
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    {/* Inline Interactive "+ Clarifier Suggestion Slot" on the EXACT SAME horizontal row! */}
                    {showAddClarifierSlot && (
                      <div
                        className={`${cardWidthClass} shrink-0 snap-center space-y-2 text-center animate-tarot-deal`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-[11px] sm:text-xs font-bold tone-cinnabar tracking-wider truncate">
                            ＋ 補牌建議位
                          </div>
                          <div className="text-[9.5px] text-[var(--text-muted)] truncate">
                            剩餘 {remainingClarifiers} 張可補
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDrawClarifier()}
                          aria-label="從剩餘牌堆抽補牌"
                          className="w-full aspect-[2/3] rounded-2xl border-2 border-dashed border-[var(--accent-gold)]/85 hover:border-[var(--accent-cinnabar)] bg-[var(--accent-gold-bg)]/45 hover:bg-[var(--accent-gold-bg)]/80 transition-all flex flex-col items-center justify-center gap-2 px-2.5 py-4 cursor-pointer group active:scale-[0.97] shadow-inner"
                        >
                          <div className="w-10 h-10 rounded-full seal-stamp flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                            <Plus className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                            <div className="font-serif-editorial font-bold text-xs sm:text-[13px] tone-cinnabar">
                              抽一張補牌
                            </div>
                            <div className="text-[10px] text-[var(--text-muted)] leading-snug">
                              目標：{currentTargetName}
                            </div>
                          </div>
                          <span className="text-[9.5px] px-2 py-0.5 rounded-full pill-gold font-bold">
                            剩餘牌堆直抽 ✦
                          </span>
                        </button>

                        <div className="text-[9.5px] text-[var(--text-muted)] truncate">
                          {result.clarifierRecommendation?.recommended ? "建議抽牌破僵局" : "可選細探指引"}
                        </div>
                      </div>
                    )}
                  </div>

                  {totalRailItems >= 3 && (
                    <div className="text-[10.5px] text-center text-[var(--text-muted)] xl:hidden">
                      ← 左右橫向滑動檢視全部 {result.cards.length} 張主牌
                      {drawnClarifiers.length > 0 ? `＋${drawnClarifiers.length} 張補牌` : ""}
                      {showAddClarifierSlot ? "＋補牌建議位" : ""} →
                    </div>
                  )}

                  {/* Compact Clarifier Target Picker & Guidance Bar */}
                  {allFlipped && result.clarifierPool && result.clarifierPool.length > 0 && (
                    <div className="rounded-xl p-3 surface-elevated border border-[var(--border-subtle)] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-[10.5px] px-2 py-0.5 rounded-full font-bold ${
                              result.clarifierRecommendation?.recommended
                                ? "pill-cinnabar"
                                : "pill-jade"
                            }`}
                          >
                            {result.clarifierRecommendation?.urgency || "剩餘牌堆補牌指引"}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {result.clarifierRecommendation?.reason}
                          </span>
                        </div>
                        <span className="text-[10.5px] font-mono font-bold tone-gold shrink-0">
                          {drawnClarifiers.length >= 1
                            ? "已補 1/1 張（達單張上限）"
                            : "最多限補 1 張（0/1）"}
                        </span>
                      </div>

                      {remainingClarifiers > 0 && (
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1.5 border-t border-[var(--border-subtle)]/70">
                          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-1 py-0.5">
                            <span className="text-[11px] font-bold text-[var(--text-muted)] shrink-0">
                              補牌目標：
                            </span>
                            <button
                              type="button"
                              onClick={() => setClarifierTargetIdx(0)}
                              className={`shrink-0 text-[11px] px-2.5 py-1 rounded-full font-bold cursor-pointer border transition-colors ${
                                clarifierTargetIdx === 0
                                  ? "btn-imperial border-transparent"
                                  : "surface-card border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                              }`}
                            >
                              ✦ {result.spreadId === "choice_two" ? "最終破局建議" : "全陣破局建議"}
                            </button>
                            {result.cards.map((c) => (
                              <button
                                key={`cl-target-${c.positionIndex}`}
                                type="button"
                                onClick={() => setClarifierTargetIdx(c.positionIndex)}
                                className={`shrink-0 text-[11px] px-2.5 py-1 rounded-full font-semibold cursor-pointer border transition-colors ${
                                  clarifierTargetIdx === c.positionIndex
                                    ? "btn-imperial border-transparent"
                                    : "surface-card border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                                }`}
                              >
                                {c.positionIndex}. {c.positionLabel}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDrawClarifier()}
                            className="shrink-0 text-xs px-3 py-1.5 rounded-xl btn-imperial font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            抽補牌（{currentTargetName}）
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </section>

          {/* Exclusive Two-Choice A vs B Decision Comparison Dashboard */}
          {allFlipped && liveChoiceComparison && (
            <section className="antique-frame rounded-2xl p-4 sm:p-5 space-y-4 animate-scroll-reveal">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Scale className="w-4 h-4 tone-cinnabar" />
                  <h4 className="font-serif-editorial font-bold text-base sm:text-lg">
                    二選一 A / B 雙軌勝率對照儀表
                  </h4>
                </div>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-bold ${
                    liveChoiceComparison.verdict === "勢均力敵・建議補牌定調"
                      ? "pill-cinnabar"
                      : "seal-stamp"
                  }`}
                >
                  裁決傾向：{liveChoiceComparison.verdict}
                  {liveChoiceComparison.margin >= 8 ? `（領先 ${liveChoiceComparison.margin} 分）` : ""}
                </span>
              </div>

              {/* Dual Tug-of-War Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="tone-cinnabar">
                    🅰️ {liveChoiceComparison.optionALabel} · {liveChoiceComparison.optionAScore} 分
                  </span>
                  <span className="tone-indigo">
                    🅱️ {liveChoiceComparison.optionBLabel} · {liveChoiceComparison.optionBScore} 分
                  </span>
                </div>
                <div className="h-3 rounded-full overflow-hidden flex bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <div
                    className="h-full bg-gradient-to-r from-[#a62c22] to-[#c96a2b] transition-all duration-700"
                    style={{
                      width: `${Math.round(
                        (liveChoiceComparison.optionAScore /
                          Math.max(1, liveChoiceComparison.optionAScore + liveChoiceComparison.optionBScore)) *
                          100
                      )}%`,
                    }}
                  />
                  <div
                    className="h-full bg-gradient-to-r from-[#2b5b8c] to-[#1b664f] transition-all duration-700 flex-1"
                  />
                </div>
              </div>

              {/* Side-by-side Option A & Option B Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="surface-elevated rounded-xl p-3.5 border border-[var(--accent-cinnabar)]/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-serif-editorial font-bold text-sm tone-cinnabar">
                      🅰️ {liveChoiceComparison.optionALabel}
                    </div>
                    {remainingClarifiers > 0 && (
                      <button
                        type="button"
                        onClick={() => handleDrawClarifier(2)}
                        className="text-[10.5px] px-2 py-0.5 rounded-full pill-cinnabar font-bold cursor-pointer hover:opacity-90 active:scale-95"
                      >
                        ＋ 補抽選項 A
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {liveChoiceComparison.optionATags.map((tag) => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-[var(--text-main)]/90 leading-relaxed">
                    {liveChoiceComparison.optionASummary}
                  </p>
                </div>

                <div className="surface-elevated rounded-xl p-3.5 border border-[var(--accent-indigo)]/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-serif-editorial font-bold text-sm tone-indigo">
                      🅱️ {liveChoiceComparison.optionBLabel}
                    </div>
                    {remainingClarifiers > 0 && (
                      <button
                        type="button"
                        onClick={() => handleDrawClarifier(3)}
                        className="text-[10.5px] px-2 py-0.5 rounded-full pill-indigo font-bold cursor-pointer hover:opacity-90 active:scale-95"
                      >
                        ＋ 補抽選項 B
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {liveChoiceComparison.optionBTags.map((tag) => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-[var(--text-main)]/90 leading-relaxed">
                    {liveChoiceComparison.optionBSummary}
                  </p>
                </div>
              </div>

              <div className="text-xs leading-relaxed px-3.5 py-2.5 rounded-xl surface-card border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[var(--text-main)]/92 flex-1 min-w-[220px]">
                  <strong className="tone-gold">✦ 綜合裁決與補牌建議：</strong>
                  {liveChoiceComparison.tieBreakAdvice}
                </span>
                {remainingClarifiers > 0 && (
                  <button
                    type="button"
                    onClick={() => handleDrawClarifier(0)}
                    className="text-xs px-3 py-1.5 rounded-xl pill-gold font-bold cursor-pointer shrink-0 active:scale-95"
                  >
                    抽最終破局補牌 ✦
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Active Card Deep Interpretation with Art Showcase & Motion Crossfade */}
          {activeCard && (
            <section className="antique-frame rounded-2xl p-4 sm:p-5 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`active-card-${activeCard.cardId}-${activeCard.positionIndex}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
                >
                <div className="md:col-span-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxCard({
                        src: getTarotArtworkPath(activeCard.cardId),
                        title: `${activeCard.roman}. ${activeCard.name}（${activeCard.nameEn}）`,
                        subtitle: `${activeCard.positionLabel} · ${activeCard.isReversed ? "逆位 ↻" : "正位"} · ${activeCard.astro}`,
                        isReversed: activeCard.isReversed,
                      })
                    }
                    className="w-36 md:w-full max-w-[186px] aspect-[2/3] rounded-2xl overflow-hidden border-2 border-[var(--accent-gold)]/75 shadow-xl relative group cursor-pointer focus:outline-none"
                    title="點擊放大鑑賞原畫"
                  >
                    <img
                      src={getTarotArtworkPath(activeCard.cardId)}
                      alt={activeCard.name}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                        activeCard.isReversed ? "rotate-180" : ""
                      }`}
                    />
                    <div className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-[#fcf4e3] opacity-85 group-hover:opacity-100">
                      <ZoomIn className="w-3.5 h-3.5" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#19120c]/95 via-[#19120c]/70 to-transparent pt-6 pb-2.5 px-2 text-center">
                      <div className="font-serif-editorial font-bold text-sm sm:text-base text-[#fcf4e3]">
                        {activeCard.roman}. {activeCard.name}
                      </div>
                      <div className="text-[10px] text-[#e8d5b3]">
                        {activeCard.isReversed ? "逆位 ↻" : "正位"} · {activeCard.astro}
                      </div>
                    </div>
                  </button>
                </div>

                <div className="md:col-span-9 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded seal-stamp font-serif-editorial text-xs font-bold">
                        {activeCard.clarifierIndex ? `補牌 #${activeCard.clarifierIndex}` : `第 ${activeCard.positionIndex} 位`}
                      </span>
                      <h4 className="font-serif-editorial text-base sm:text-lg font-bold">
                        {activeCard.positionLabel}：{activeCard.roman}. {activeCard.name}（
                        {activeCard.isReversed ? "逆位" : "正位"}）
                      </h4>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs flex-wrap">
                      {!activeCard.clarifierIndex && allFlipped && remainingClarifiers > 0 && (
                        <button
                          type="button"
                          onClick={() => handleDrawClarifier(activeCard.positionIndex)}
                          className="px-2.5 py-0.5 rounded-full pill-cinnabar font-bold cursor-pointer hover:opacity-90 active:scale-95"
                        >
                          ＋ 對此牌位抽補牌
                        </button>
                      )}
                      {activeCard.readingLens && (
                        <span className="px-2 py-0.5 rounded-full pill-indigo font-bold">
                          透鏡：{activeCard.readingLens}
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-full font-bold ${EL_PILL[activeCard.element]}`}>
                        {activeCard.suitLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded-full pill-gold font-semibold">
                        占星：{activeCard.astro}
                      </span>
                    </div>
                  </div>

                  {/* Clarifier-to-Target Resonance Callout (when viewing a Clarifier Card!) */}
                  {activeCard.clarifierInsight && (
                    <div className="rounded-xl p-3 surface-elevated border-l-3 border-[var(--accent-gold)] space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <strong className="tone-cinnabar">
                          ✦ 補牌對位共振解讀（對象：{activeCard.targetLabel}）
                        </strong>
                        {activeCard.dignityWithTarget && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                            {activeCard.dignityWithTarget}
                          </span>
                        )}
                      </div>
                      <p className="leading-relaxed text-[var(--text-main)]/95">
                        {activeCard.clarifierInsight}
                      </p>
                    </div>
                  )}

                  {/* Clean 3-Tab Focused Card Micro-Inspector (Zero Vertical Wall of Text!) */}
                  {(() => {
                    const pMeta =
                      activeCard.pictorialMeta ||
                      getCardPictorialMeta(activeCard.cardId, activeCard.isReversed);
                    const kb = getCardKabbalahProfile({
                      cardId: activeCard.cardId,
                      element: activeCard.element,
                      isReversed: activeCard.isReversed,
                    });

                    return (
                      <div className="space-y-3">
                        {/* 3-Tab Switcher */}
                        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[11px] sm:text-xs">
                          {(
                            [
                              ["meaning", "牌義與直斷"],
                              ["pictorial", "方向・物品・視線"],
                              ["esoteric", "古籍・卡巴拉"],
                            ] as const
                          ).map(([tk, tLabel]) => (
                            <button
                              key={tk}
                              type="button"
                              onClick={() => setCardInspectorTab(tk)}
                              className={`py-1.5 px-2 rounded-lg font-bold cursor-pointer transition-all truncate ${
                                cardInspectorTab === tk
                                  ? "btn-imperial shadow-xs"
                                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                              }`}
                            >
                              {tLabel}
                            </button>
                          ))}
                        </div>

                        {/* TAB A: CORE MEANING, REVERSAL DECODER & PRACTICAL ADVICE */}
                        {cardInspectorTab === "meaning" && (
                          <div className="space-y-3 animate-tab-enter">
                            <div className="text-xs text-[var(--text-muted)]">
                              <strong>牌位意義：</strong>
                              {activeCard.positionRole}
                            </div>

                            <div className="rounded-xl px-3.5 py-3 surface-elevated border-l-4 border-[var(--accent-cinnabar)] space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span className="font-bold tone-cinnabar">
                                  ▸ {activeCard.isReversed ? "逆位直斷解讀" : "正位直斷解讀"}
                                </span>
                                <div className="flex flex-wrap gap-1">
                                  {activeCard.keywords.slice(0, 3).map((kw) => (
                                    <span
                                      key={kw}
                                      className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-semibold"
                                    >
                                      #{kw}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <p className="text-sm leading-[1.85] text-[var(--text-main)]/95">
                                {activeCard.interpretation}
                              </p>
                              {activeCard.classicalEssence && (
                                <div className="pt-2 border-t border-[var(--border-subtle)]/70 text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                                  <span className="font-bold tone-indigo">✦ 古典牌義原典（偉特《塔羅圖鑰》）：</span>
                                  {activeCard.classicalEssence}
                                </div>
                              )}
                            </div>

                            {/* Four-Lens Reversal Decoder (when reversed!) */}
                            {activeCard.isReversed && activeCard.reversalDecode && (
                              <div className="rounded-xl p-3 surface-elevated border-l-3 border-[var(--accent-cinnabar)] space-y-1 text-xs">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <strong className="tone-cinnabar flex items-center gap-1">
                                    <RotateCw className="w-3.5 h-3.5" />
                                    逆位四維解碼（非宿命凶牌）
                                  </strong>
                                  {activeCard.reversalLens && (
                                    <span
                                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                        activeCard.reversalLens === "解脫翻轉" ? "pill-jade" : "pill-cinnabar"
                                      }`}
                                    >
                                      逆位型態：{activeCard.reversalLens}
                                    </span>
                                  )}
                                </div>
                                <p className="leading-relaxed text-[var(--text-main)]/92">
                                  {activeCard.reversalDecode}
                                </p>
                                {activeCard.remediationKey && (
                                  <div className="text-[11px] tone-jade font-semibold pt-0.5">
                                    ▸ 轉化鑰匙：{activeCard.remediationKey}
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                              <div className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
                                <div className="font-bold tone-gold">工作・學業與現實行動</div>
                                <p className="text-[var(--text-muted)] leading-relaxed">
                                  {activeCard.careerWealthAdvice}
                                </p>
                              </div>
                              <div className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
                                <div className="font-bold tone-cinnabar">情感・人際與自我覺察</div>
                                <p className="text-[var(--text-muted)] leading-relaxed">
                                  {activeCard.loveAdvice}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* TAB B: VERIFIED DIRECTION, ITEMS, GAZE & JUNGIAN SYMBOLISM */}
                        {cardInspectorTab === "pictorial" && (
                          <div className="space-y-3 animate-tab-enter">
                            <div className="rounded-xl p-3.5 surface-elevated border border-[var(--border-subtle)] space-y-2.5 text-xs">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="px-2 py-0.5 rounded-full pill-jade font-bold text-[10.5px]">
                                    視線：{pMeta.gazeLabel}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full pill-indigo font-bold text-[10.5px]">
                                    身向：{pMeta.bodyFacingLabel}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full pill-gold font-bold text-[10.5px]">
                                    {pMeta.itemSideLabel}
                                  </span>
                                  {pMeta.isSplitVector && (
                                    <span className="px-2 py-0.5 rounded-full pill-cinnabar font-bold text-[10.5px]">
                                      ⚡ 身眼分離
                                    </span>
                                  )}
                                </div>
                                {allFlipped && (
                                  <button
                                    type="button"
                                    onClick={() => setReadingTab("pictorial")}
                                    className="text-[11px] px-2.5 py-1 rounded-lg pill-cinnabar font-bold cursor-pointer hover:opacity-90 shrink-0"
                                  >
                                    看跨牌互動分鏡 →
                                  </button>
                                )}
                              </div>

                              <p className="text-xs leading-relaxed text-[var(--text-main)]/93">
                                <strong className="tone-gold">實圖動作解析：</strong>
                                {pMeta.actionVector}
                              </p>

                              <div className="space-y-1">
                                <div className="text-[11px] font-bold text-[var(--text-muted)]">
                                  畫面關鍵物品與所在側邊：
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {pMeta.keyItems.map((item) => (
                                    <span
                                      key={item}
                                      className="text-[11px] px-2.5 py-1 rounded-lg surface-card border border-[var(--border-subtle)] font-medium text-[var(--text-main)]"
                                    >
                                      ✦ {item}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* RWS Visual Iconography & Jungian Mirror */}
                            {activeCard.visualSymbolism && (
                              <div className="rounded-xl p-3.5 surface-elevated border-l-3 border-[var(--accent-gold)] space-y-2.5 text-xs">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <strong className="tone-gold flex items-center gap-1">
                                    <Compass className="w-3.5 h-3.5" />
                                    偉特符號密碼 × 榮格原型
                                  </strong>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                                    {activeCard.visualSymbolism.jungianArchetype}
                                  </span>
                                </div>

                                {activeCard.visualSymbolism.symbolicElements &&
                                  activeCard.visualSymbolism.symbolicElements.length > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                                      {activeCard.visualSymbolism.symbolicElements.map((el) => (
                                        <div
                                          key={el.symbol}
                                          className="surface-card rounded-lg px-2.5 py-2 border border-[var(--border-subtle)] space-y-0.5"
                                        >
                                          <div className="text-[10.5px] font-bold tone-cinnabar">
                                            ✦ {el.symbol}
                                          </div>
                                          <div className="text-[10.5px] leading-snug text-[var(--text-muted)]">
                                            {el.meaning}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                {(activeCard.visualSymbolism.lightExpression ||
                                  activeCard.visualSymbolism.shadowExpression) && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {activeCard.visualSymbolism.lightExpression && (
                                      <div className="surface-card rounded-lg px-2.5 py-2 border-l-2 border-[var(--accent-jade)] text-[11px] leading-relaxed">
                                        <span className="font-bold tone-jade block mb-0.5">
                                          榮格光明面（成熟顯化）
                                        </span>
                                        <span className="text-[var(--text-main)]/90">
                                          {activeCard.visualSymbolism.lightExpression}
                                        </span>
                                      </div>
                                    )}
                                    {activeCard.visualSymbolism.shadowExpression && (
                                      <div className="surface-card rounded-lg px-2.5 py-2 border-l-2 border-[var(--accent-cinnabar)] text-[11px] leading-relaxed">
                                        <span className="font-bold tone-cinnabar block mb-0.5">
                                          榮格陰影面（失衡覺察）
                                        </span>
                                        <span className="text-[var(--text-muted)]">
                                          {activeCard.visualSymbolism.shadowExpression}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* TAB C: GOLDEN DAWN, KABBALAH, COURT & META-THINKING */}
                        {cardInspectorTab === "esoteric" && (
                          <div className="space-y-3 animate-tab-enter">
                            <div className="rounded-xl p-3 surface-elevated border border-[var(--border-subtle)] space-y-1.5 text-xs">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="tone-gold font-bold">
                                  ✦ {activeCard.kabbalahOrDecan || kb.title}
                                </span>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-semibold">
                                    {kb.world.zhName} · {kb.pillarLabel}
                                  </span>
                                  {activeCard.goldenDawnTitle && (
                                    <span className="text-[11px] text-[var(--text-muted)]">
                                      黃金黎明：{activeCard.goldenDawnTitle}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">
                                <strong className="tone-jade">盧里亞修復（Tikkun）：</strong>
                                {kb.lurianicTikkun}
                              </div>
                              {activeCard.numerologyStage && (
                                <div className="text-[11px] text-[var(--text-muted)]">
                                  <strong className="tone-indigo">1–10 數字生命週期：</strong>
                                  {activeCard.numerologyStage.stageTitle} —{" "}
                                  {activeCard.numerologyStage.lifecycleNote}
                                </div>
                              )}
                            </div>

                            {activeCard.courtProfile && (
                              <div className="rounded-xl p-3 surface-elevated border-l-3 border-[var(--accent-gold)] space-y-1.5 text-xs">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <strong className="tone-gold">
                                    ♛ 宮廷牌四階角色解碼 · {activeCard.courtProfile.rankLabel}
                                  </strong>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-semibold">
                                    {activeCard.courtProfile.elementCombo}
                                  </span>
                                </div>
                                <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                                  <strong>內在姿態（若指自己）：</strong>
                                  {activeCard.courtProfile.internalState}
                                </p>
                                <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                                  <strong>外在人物（若指對象）：</strong>
                                  {activeCard.courtProfile.externalPerson}
                                </p>
                                <p className="text-[11px] tone-jade font-semibold">
                                  ▸ 階位策略：{activeCard.courtProfile.stageRole}
                                </p>
                              </div>
                            )}

                            {activeCard.metaThinking && (
                              <div className="rounded-xl p-3 surface-elevated border-l-3 border-[var(--accent-cyan)] space-y-1 text-xs">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <strong className="tone-indigo">
                                    ✦ 元思維視角：{activeCard.metaThinking.biasBroken}
                                  </strong>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-semibold">
                                    破除認知慣性
                                  </span>
                                </div>
                                <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                                  {activeCard.metaThinking.sharpPrompt}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
                </motion.div>
              </AnimatePresence>
            </section>
          )}

          {/* Clean 4-Tab Master Reading Synthesis Desk (Zero Clutter, Zero Lineage Conflict!) */}
          {allFlipped && (
            <section className="surface-card rounded-2xl p-4 sm:p-6 space-y-5 animate-scroll-reveal">
              {/* Top Synthesis Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-[var(--border-subtle)]">
                <div>
                  <h4 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2 flex-wrap">
                    <Sparkles className="w-4 h-4 tone-gold" />
                    主牌陣綜合解牌總評
                    {result.energyMotto && (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full seal-stamp font-serif-editorial font-bold tracking-widest">
                        {result.energyMotto}
                      </span>
                    )}
                  </h4>
                  <div className="text-[11px] text-[var(--text-muted)] mt-1 flex items-center gap-2 flex-wrap">
                    <span>
                      大主牌 <strong className="tone-gold">{result.majorCount}/{result.cards.length}</strong>
                    </span>
                    <span>·</span>
                    <span>
                      逆位 <strong className="tone-cinnabar">{result.reversedCount}/{result.cards.length}</strong>
                    </span>
                    <span>·</span>
                    <span>
                      {result.elementalDignityEligible
                        ? "黃金黎明單牌底色 ＋《Book T》元素尊貴雙層解讀"
                        : "黃金黎明單牌底色 ＋ 獨立牌位全陣解讀"}
                    </span>
                    {result.drawSource === "physical_deck" && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                        實體牌入陣
                      </span>
                    )}
                    <span className="font-mono text-[10px] opacity-75">#{result.seed}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowLineageDialog(true)}
                  className="text-[11px] px-3 py-1.5 rounded-xl surface-elevated hover:border-[var(--accent-gold)] font-semibold tone-indigo inline-flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  流派分層說明
                </button>
              </div>

              {/* Clean 6-Tab Reading Switcher (includes Pictorial Interaction Storyboard & Kabbalah Tree of Life!) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-xs">
                {(
                  [
                    ["summary", "總評與直斷", Sparkles],
                    ["pictorial", "牌面互動解法", Film],
                    ["kabbalah", "生命之樹・卡巴拉", Compass],
                    ["elements", "黃金黎明與元素", Layers],
                    ["narrative", "敘事與牌關係", Scale],
                    ["hidden", "隱藏輔助 ≤15%", Eye],
                  ] as const
                ).map(([k, lbl, Icon]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setReadingTab(k)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      readingTab === k
                        ? "btn-imperial shadow-xs"
                        : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{lbl}</span>
                  </button>
                ))}
              </div>

              {/* READING TAB: Interactive Pictorial & Gaze Interaction Storyboard */}
              {readingTab === "pictorial" && livePictorialReport && (
                <TarotPictorialInteractionDeck
                  cards={result.cards}
                  report={livePictorialReport}
                  onSelectCard={(idx) => focusAndScrollCard(idx)}
                />
              )}

              {/* READING TAB: Interactive Kabbalah Tree of Life × Lurianic Kabbalah */}
              {readingTab === "kabbalah" && (
                <div className="animate-tab-enter">
                  <KabbalahTreeVisualizer cards={result.cards} />
                </div>
              )}

              {/* READING TAB 1: Comprehensive Master Synthesis (Candid Good/Bad Verdict) + Yes/No + Timing + Action Plan */}
              {readingTab === "summary" && (
                <div className="space-y-4 animate-tab-enter">
                  {/* Candid Balanced Verdict Ledger (好壞明講・必有結論) */}
                  {result.honestVerdict && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-serif-editorial font-bold text-sm tone-cinnabar flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4" />
                          塔羅客觀總斷・好壞明講
                        </span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                          {result.honestVerdict.stanceLabel}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-[13px]">
                        <div className="surface-elevated rounded-xl p-3.5 border-l-4 border-[#1b664f] space-y-1">
                          <div className="font-bold tone-jade flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            盤面利好優勢（好在哪裡）
                          </div>
                          <p className="leading-[1.78] text-[var(--text-main)]/93">
                            {result.honestVerdict.brightSide}
                          </p>
                        </div>
                        <div className="surface-elevated rounded-xl p-3.5 border-l-4 border-[#a62c22] space-y-1">
                          <div className="font-bold tone-cinnabar flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            盤面阻力硬傷（必須正視的風險）
                          </div>
                          <p className="leading-[1.78] text-[var(--text-main)]/93">
                            {result.honestVerdict.hardTruth}
                          </p>
                        </div>
                      </div>
                      <div className="antique-frame rounded-xl px-4 py-3 text-xs sm:text-[13.5px] font-semibold leading-relaxed text-[var(--text-main)]">
                        <strong className="tone-cinnabar mr-1">▸ 直斷結論：</strong>
                        {result.honestVerdict.decisiveConclusion}
                      </div>
                    </div>
                  )}

                  <div className="text-xs sm:text-[14px] leading-[1.9] text-[var(--text-main)]/95 surface-elevated rounded-2xl px-4 py-3.5 border-l-3 border-[var(--accent-gold)]">
                    {result.synthesisVerdict}
                  </div>

                  {/* Practical Yes/No Polarity + Suit Timing Velocity */}
                  {(result.yesNoSignal || result.timingEstimate) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      {result.yesNoSignal && (
                        <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-bold text-[var(--text-muted)]">是非傾向參考</span>
                            <span
                              className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-bold ${
                                result.yesNoSignal.verdict.includes("是")
                                  ? "pill-jade"
                                  : result.yesNoSignal.verdict.includes("否")
                                  ? "pill-cinnabar"
                                  : "pill-gold"
                              }`}
                            >
                              {result.yesNoSignal.verdict}
                            </span>
                          </div>
                          <p className="leading-relaxed text-[var(--text-main)]/92">
                            {result.yesNoSignal.conditionNote}
                          </p>
                        </div>
                      )}

                      {result.timingEstimate && (
                        <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-bold text-[var(--text-muted)]">牌組流速與應期參考</span>
                            <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                              {result.timingEstimate.pace}
                            </span>
                          </div>
                          <div className="font-semibold tone-cinnabar">
                            參考窗口：{result.timingEstimate.windowLabel}
                          </div>
                          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                            {result.timingEstimate.plainNote}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 48-Hour Action Checklist */}
                  <div className="rounded-2xl p-4 surface-elevated border border-[var(--border-subtle)] space-y-2.5">
                    <div className="text-xs font-bold tone-jade">
                      實戰行動指引（48 小時可驗證步驟・依主牌陣定調）
                    </div>
                    <div className="space-y-2">
                      {result.actionChecklist.map((tip, idx) => (
                        <div key={idx} className="text-xs leading-relaxed flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 tone-jade shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Personal Tarot Reflection Journal (Auto-Saved per Reading) */}
                  <div className="rounded-2xl p-4 surface-card border border-[var(--border-strong)]/60 text-xs leading-relaxed space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="font-serif-editorial font-bold tone-cinnabar flex items-center gap-1.5">
                        <PenLine className="w-3.5 h-3.5" />
                        歸還主權・占卜當下覺察筆記
                      </div>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        自動保存在本機歷史紀錄，複製報告時會一併帶入
                      </span>
                    </div>
                    {(result.journalPrompts && result.journalPrompts.length > 0
                      ? result.journalPrompts
                      : result.reflectionPrompt
                      ? [result.reflectionPrompt]
                      : []
                    ).length > 0 && (
                      <div className="space-y-1">
                        {(result.journalPrompts && result.journalPrompts.length > 0
                          ? result.journalPrompts
                          : result.reflectionPrompt
                          ? [result.reflectionPrompt]
                          : []
                        ).map((jp, idx) => (
                          <div
                            key={idx}
                            className="text-[11px] text-[var(--text-main)]/90 px-2.5 py-1.5 rounded-lg surface-elevated"
                          >
                            ▸ {jp}
                          </div>
                        ))}
                      </div>
                    )}
                    <textarea
                      rows={2}
                      value={journalNote}
                      onChange={(e) => handleSaveJournalNote(e.target.value)}
                      placeholder="寫下你看到這副牌陣的第一直覺、觸動你的畫面細節，或決定在 48 小時內執行的第一步…"
                      className="w-full rounded-xl px-3 py-2 text-xs surface-elevated border border-[var(--border-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)] resize-y"
                    />
                  </div>
                </div>
              )}

              {/* READING TAB 2: Clear 4-Tier Architecture (Golden Dawn Single + Book T Dignities + Modern Missing & East-West; Layer 2 linked to Pictorial Tab) */}
              {readingTab === "elements" && (
                <div className="space-y-4 animate-tab-enter text-xs">
                  {/* Compact 4-Tier Map Banner linking seamlessly to Layer 2 (Pictorial Interaction) */}
                  <div className="rounded-xl px-3.5 py-2.5 surface-card border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="text-[var(--text-muted)] leading-relaxed">
                      <strong className="tone-gold">四層解牌對照：</strong>
                      本頁呈現<span className="text-[var(--text-main)] font-semibold"> 層次一（單牌古典底色）</span>、
                      <span className="text-[var(--text-main)] font-semibold">層次三（Book T 鄰牌尊貴）</span>與
                      <span className="text-[var(--text-main)] font-semibold">層次四（現代全陣統計）</span>；
                      <span className="text-[var(--text-main)] font-semibold">層次二（實圖三軸牌面互動）</span>請至獨立分鏡頁檢視。
                    </div>
                    <button
                      type="button"
                      onClick={() => setReadingTab("pictorial")}
                      className="px-2.5 py-1 rounded-lg pill-indigo font-bold text-[10.5px] cursor-pointer hover:opacity-90 shrink-0"
                    >
                      前往層次二・牌面互動 →
                    </button>
                  </div>

                  {/* Tier 1: Waite Original + Golden Dawn Single-Card Correspondences (Applies to ALL 10 Spreads!) */}
                  <div className="rounded-2xl p-4 surface-elevated border border-[var(--border-subtle)] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-serif-editorial font-bold text-sm tone-gold flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4" />
                        層次一｜1910 偉特原典 × 黃金黎明單牌占星與卡巴拉底色
                      </div>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                        全 10 牌陣通用・單牌古典對應
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {result.cards.map((c) => (
                        <div key={c.positionIndex} className="surface-card rounded-xl p-2.5 space-y-1 border border-[var(--border-subtle)]">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold truncate">
                              {c.positionIndex}. {c.name}
                              {c.isReversed ? "（逆）" : ""}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${EL_PILL[c.element]}`}>
                              {c.element} · {c.astro}
                            </span>
                          </div>
                          {c.goldenDawnTitle && (
                            <div className="text-[10.5px] tone-indigo font-semibold truncate">
                              {c.goldenDawnTitle}
                            </div>
                          )}
                          {c.kabbalahOrDecan && (
                            <div className="text-[10px] text-[var(--text-muted)] truncate">
                              {c.kabbalahOrDecan}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tier 3: Book T Elemental Dignities (Strictly 3-card / Simple Cross / Two-Choice; calm explanation on others!) */}
                  <div className="rounded-2xl p-4 antique-frame space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-serif-editorial font-bold text-sm tone-indigo flex items-center gap-1.5">
                          <Scale className="w-4 h-4 tone-indigo" />
                          層次三｜黃金黎明《Book T》・元素尊貴鄰牌夾擊
                        </div>
                        {result.elementalDignityNote && (
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-relaxed">
                            {result.elementalDignityNote}
                          </p>
                        )}
                      </div>
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                          result.elementalDignityEligible ? "pill-indigo" : "surface-elevated text-[var(--text-muted)]"
                        }`}
                      >
                        {result.elementalDignityEligible
                          ? "已啟用（火風／水土友善・水火／風土敵對）"
                          : "本牌陣屬獨立牌位（不套用三元夾擊）"}
                      </span>
                    </div>

                    {result.elementalDignityEligible &&
                      result.elementalDignityPaths &&
                      result.elementalDignityPaths.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {result.elementalDignityPaths.map((path, pIdx) => {
                            const lvlClass =
                              path.dignityLevel.includes("極強") || path.dignityLevel.includes("尊貴助力")
                                ? "pill-jade"
                                : path.dignityLevel.includes("弱勢")
                                ? "pill-cinnabar"
                                : path.dignityLevel.includes("張力")
                                ? "pill-gold"
                                : "pill-indigo";
                            return (
                              <div
                                key={pIdx}
                                className={`surface-elevated rounded-xl p-3.5 space-y-2 border border-[var(--border-subtle)] ${
                                  result.elementalDignityPaths!.length === 1 ? "md:col-span-2" : ""
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <span className="font-bold text-[var(--text-main)]">{path.pathName}</span>
                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${lvlClass}`}>
                                    {path.dignityLevel}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                  <span className="px-2 py-0.5 rounded surface-card text-[var(--text-muted)]">
                                    護衛：{path.leftLabel}
                                  </span>
                                  <span className="tone-gold font-bold">↔</span>
                                  <span className="px-2 py-0.5 rounded pill-cinnabar font-bold">
                                    主牌：{path.principalLabel}
                                  </span>
                                  <span className="tone-gold font-bold">↔</span>
                                  <span className="px-2 py-0.5 rounded surface-card text-[var(--text-muted)]">
                                    護衛：{path.rightLabel}
                                  </span>
                                </div>
                                <div className="text-[10.5px] tone-gold font-semibold">
                                  左側關係：{path.leftRelation} ｜ 右側關係：{path.rightRelation}
                                </div>
                                <p className="text-xs leading-relaxed text-[var(--text-main)]/92">
                                  {path.plainInsight}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                  </div>

                  {/* Tier 4: Modern Whole-Spread Element Stats + Missing Elements + East-West Extension */}
                  <div className="rounded-2xl p-4 surface-elevated border border-[var(--border-subtle)] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-serif-editorial font-bold text-sm tone-gold">
                        層次四｜現代心理全陣元素統計 × 缺失平衡 × 東西五行延伸
                      </div>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full surface-card text-[var(--text-muted)] font-semibold">
                        現代主流派統計（Pollack / Greer / Wen）
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {(["火", "水", "風", "土"] as const).map((el, idx) => {
                        const count = result.elementDistribution[el];
                        const pct = Math.round((count / Math.max(1, result.cards.length)) * 100);
                        return (
                          <div key={el} className="surface-card rounded-xl p-2.5 space-y-1.5 border border-[var(--border-subtle)]">
                            <div className="flex items-center justify-between">
                              <span className="font-bold">
                                {el}象 · <span className="text-[10px] font-normal text-[var(--text-muted)]">{EL_ROLE[el]}</span>
                              </span>
                              <span className="font-mono font-extrabold tone-gold">{count} 張</span>
                            </div>
                            <div className="h-1.5 rounded-full bar-track overflow-hidden">
                              <div
                                className={`h-full rounded-full animate-bar-reveal stagger-${idx + 1} ${EL_BAR[el]}`}
                                style={{ width: `${Math.max(count > 0 ? 12 : 0, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {result.missingElementsReport && (
                      <div className="space-y-2.5 pt-1">
                        <div
                          className={`text-[11px] px-3 py-2 rounded-xl ${
                            result.missingElementsReport.isSignificant
                              ? "pill-gold font-semibold"
                              : "surface-card text-[var(--text-muted)]"
                          }`}
                        >
                          {result.missingElementsReport.statisticalNote}
                        </div>

                        {result.missingElementsReport.allBalancedNote ? (
                          <div className="rounded-xl p-3 pill-jade font-semibold">
                            ✦ {result.missingElementsReport.allBalancedNote}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {result.missingElementsReport.missingItems.map((m) => (
                              <div
                                key={m.element}
                                className="surface-card rounded-xl p-3 space-y-1.5 border border-[var(--border-subtle)]"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold tone-cinnabar">缺席【{m.suitLabel}】</span>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full surface-elevated text-[var(--text-muted)]">
                                    {result.missingElementsReport!.isSignificant ? "顯著盲點" : "溫和對照"}
                                  </span>
                                </div>
                                <div>
                                  <strong className="tone-gold">核心盲點：</strong>
                                  {m.blindSpot}
                                </div>
                                <p className="text-[11px] tone-jade leading-relaxed font-medium">
                                  ▸ 平衡補氣：{m.rebalanceAction}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Modern East-West Five-Elements Extension */}
                    <div className="rounded-xl px-3.5 py-3 surface-card border-l-3 border-[var(--accent-cyan)] space-y-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-bold tone-indigo">東西五行延伸參考</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-semibold">
                          跨文化補充視角
                        </span>
                      </div>
                      <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                        {result.eastWestLinkNote}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* READING TAB 3: Five-Stage Narrative Arc + Card Relations + Numerology Clusters */}
              {readingTab === "narrative" && (
                <div className="space-y-4 animate-tab-enter text-xs">
                  {result.narrativeArc && (
                    <div className="space-y-2">
                      <div className="font-bold tone-cinnabar">五段式故事弧線（起點 → 張力 → 轉折 → 出口 → 回響）</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                        {(
                          [
                            ["① 起點", result.narrativeArc.origin, "pill-gold"],
                            ["② 張力", result.narrativeArc.tension, "pill-cinnabar"],
                            ["③ 轉折", result.narrativeArc.turning, "pill-indigo"],
                            ["④ 出口", result.narrativeArc.exit, "pill-jade"],
                            ["⑤ 回響", result.narrativeArc.echo, "pill-gold"],
                          ] as const
                        ).map(([title, body, badge]) => (
                          <div key={title} className="surface-elevated rounded-xl p-3 space-y-1.5">
                            <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-bold ${badge}`}>
                              {title}
                            </span>
                            <p className="text-[11px] leading-relaxed text-[var(--text-main)]/90">{body}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.cardRelations && result.cardRelations.length > 0 && (
                    <div className="space-y-2">
                      <div className="font-bold tone-indigo">
                        牌間關係診斷（經典名組合・對位鏡像・愚人之旅・同花色演進）
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {result.cardRelations.map((rel, rIdx) => {
                          const digClass =
                            rel.dignity === "相生助力"
                              ? "pill-jade"
                              : rel.dignity === "相克張力"
                              ? "pill-cinnabar"
                              : rel.dignity === "同象強化"
                              ? "pill-gold"
                              : "pill-indigo";
                          return (
                            <div key={rIdx} className="surface-elevated rounded-xl p-3 space-y-1">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="font-bold text-[var(--text-main)]">
                                  {rel.cardsLabel}
                                  <span className="text-[10px] font-normal text-[var(--text-muted)] ml-1.5">
                                    ({rel.pairLabel})
                                  </span>
                                </span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${digClass}`}>
                                  {rel.relationType} · {rel.dignity}
                                </span>
                              </div>
                              <div className="text-[10.5px] tone-gold font-semibold">依據：{rel.basis}</div>
                              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{rel.insight}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Spread-Wide Visual Motif Echoes & Carl Jung Psychological Axis */}
                  {result.visualArchetypeSynthesis && (
                    <div className="surface-elevated rounded-2xl p-4 space-y-3 border border-[var(--border-subtle)]">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="font-bold tone-indigo flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5" />
                          全陣圖像共鳴 × 榮格心理軸線
                        </div>
                        <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                          {result.visualArchetypeSynthesis.dominantColorAtmosphere}
                        </span>
                      </div>

                      <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                        {result.visualArchetypeSynthesis.colorAtmosphereNote}
                      </p>

                      <div className="surface-card rounded-xl p-3 border-l-3 border-[var(--accent-cyan)] space-y-2">
                        <div className="font-bold tone-indigo text-[11px]">榮格原型互動對話</div>
                        <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                          {result.visualArchetypeSynthesis.archetypeDialogue}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {result.visualArchetypeSynthesis.activeJungianFamilies.map((f) => (
                            <span
                              key={f.family}
                              className="text-[10px] px-2 py-0.5 rounded-full surface-elevated border border-[var(--border-subtle)] font-semibold"
                            >
                              {f.family} · {f.count} 張（{f.cards.join("、")}）
                            </span>
                          ))}
                        </div>
                      </div>

                      {result.visualArchetypeSynthesis.recurringMotifs.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold tone-gold">跨牌重複視覺意象共鳴</div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {result.visualArchetypeSynthesis.recurringMotifs.map((m) => (
                              <div
                                key={m.motif}
                                className="surface-card rounded-xl p-2.5 border border-[var(--border-subtle)] space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold tone-cinnabar">✦ {m.motif}</span>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                                    共鳴 ×{m.count}（{m.cards.join("、")}）
                                  </span>
                                </div>
                                <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                                  {m.insight}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 1-10 Minor Arcana Numerological Lifecycle Progression (King7D / julianduque inspired) */}
                  {result.numerologyProgression && (
                    <div className="surface-elevated rounded-2xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="font-bold tone-gold">小牌 1–10 數字生命週期進程</div>
                        <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                          {result.numerologyProgression.dominantPhase}
                        </span>
                      </div>
                      <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                        {result.numerologyProgression.stageSummary}
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center text-[10.5px]">
                        {(
                          [
                            ["萌芽 1–3", result.numerologyProgression.counts.seed1to3, "pill-jade"],
                            ["試煉 4–6", result.numerologyProgression.counts.test4to6, "pill-cinnabar"],
                            ["深耕 7–9", result.numerologyProgression.counts.craft7to9, "pill-indigo"],
                            ["收官 10", result.numerologyProgression.counts.climax10, "pill-gold"],
                            ["大阿爾克那", result.numerologyProgression.counts.major, "pill-cinnabar"],
                            ["宮廷人物", result.numerologyProgression.counts.court, "pill-indigo"],
                          ] as const
                        ).map(([lbl, cnt, cls]) => (
                          <div
                            key={lbl}
                            className={`rounded-lg px-2 py-1.5 ${
                              cnt > 0 ? `${cls} font-bold` : "surface-card text-[var(--text-muted)] opacity-60"
                            }`}
                          >
                            <div>{lbl}</div>
                            <div className="font-mono text-xs mt-0.5">{cnt} 張</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.numerologyPatterns && result.numerologyPatterns.length > 0 && (
                    <div className="space-y-1.5">
                      {result.numerologyPatterns.map((pat, i) => (
                        <div key={i} className="rounded-xl px-3.5 py-2 pill-gold text-xs leading-relaxed font-medium">
                          ✦ {pat}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* READING TAB 4: Low-Weight Hidden Auxiliary Cards (Strictly <=15%) */}
              {readingTab === "hidden" && (
                <div className="space-y-3 animate-tab-enter text-xs">
                  <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)] surface-elevated rounded-xl px-3.5 py-2.5">
                    💡 {result.auxiliaryRoleNote ||
                      "「隱藏牌」就像桌子底下的背景音樂，代表潛意識顧慮或次要氛圍；僅佔 ≤15% 輔助權重，絕不推翻主牌陣本身的好壞與勝負結論。"}
                  </p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {result.shadowCard && (
                      <div className="surface-elevated rounded-2xl p-3.5 border border-[var(--border-subtle)] flex items-start gap-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxCard({
                              src: getTarotArtworkPath(result.shadowCard!.cardId),
                              title: `${result.shadowCard!.roman}. ${result.shadowCard!.name}（${result.shadowCard!.nameEn}）`,
                              subtitle: `牌底隱藏暗牌（低權重輔助背景）· ${result.shadowCard!.element}象`,
                            })
                          }
                          className="w-16 sm:w-18 aspect-[2/3] rounded-xl overflow-hidden border border-[var(--border-strong)] shadow-sm shrink-0 cursor-pointer"
                        >
                          <img
                            src={getTarotArtworkPath(result.shadowCard.cardId)}
                            alt={result.shadowCard.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold tone-indigo">牌底隱藏暗牌（Shadow Card）</span>
                            <span className="text-[9.5px] px-1.5 py-0.5 rounded surface-card text-[var(--text-muted)]">
                              低權重 ≤15%
                            </span>
                          </div>
                          <div className="font-serif-editorial font-bold text-sm">
                            {result.shadowCard.roman}. {result.shadowCard.name}
                          </div>
                          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                            <strong className="text-[var(--text-main)]">白話定位：</strong>
                            藏在幕後的潛意識顧慮或次要環境底色——「{result.shadowCard.keywords.slice(0, 2).join("、")}」。{result.shadowCard.interpretation}
                          </p>
                        </div>
                      </div>
                    )}

                    {result.quintessenceCard && (
                      <div className="surface-elevated rounded-2xl p-3.5 border border-[var(--border-subtle)] flex items-start gap-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxCard({
                              src: getTarotArtworkPath(result.quintessenceCard!.cardId),
                              title: `${result.quintessenceCard!.roman}. ${result.quintessenceCard!.name}（${result.quintessenceCard!.nameEn}）`,
                              subtitle: `靈數精髓心法牌（Mary K. Greer 1984 縮算法 · 總數 ${result.quintessenceCard!.sumTotal}）`,
                            })
                          }
                          className="w-16 sm:w-18 aspect-[2/3] rounded-xl overflow-hidden border border-[var(--border-strong)] shadow-sm shrink-0 cursor-pointer"
                        >
                          <img
                            src={getTarotArtworkPath(result.quintessenceCard.cardId)}
                            alt={result.quintessenceCard.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold tone-gold">靈數精髓心法（Quintessence）</span>
                            <span className="text-[9.5px] px-1.5 py-0.5 rounded surface-card text-[var(--text-muted)]">
                              Mary K. Greer・輔助心法
                            </span>
                          </div>
                          <div className="font-serif-editorial font-bold text-sm">
                            {result.quintessenceCard.roman}. {result.quintessenceCard.name}
                            <span className="text-[10px] font-sans font-normal text-[var(--text-muted)] ml-1.5">
                              總數 {result.quintessenceCard.sumTotal} 縮算
                            </span>
                          </div>
                          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                            <strong className="text-[var(--text-main)]">白話定位：</strong>
                            依主牌數字加總提煉出的處世心法（非實體抽牌位），供作收尾溫和提醒：{result.quintessenceCard.meaning}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* Radix Dialog: Physical Deck Manual Input (inspired by alrex5401/claude-tarot) */}
      <AppDialog
        open={showPhysicalModal}
        onOpenChange={setShowPhysicalModal}
        title={`實體牌入陣 · ${activeSpreadMeta.name.split("（")[0]}`}
        description="手邊已用實體偉特塔羅親手抽好牌？依序輸入各牌位牌名與正逆位，立即啟用完整四層流派解讀與綜合總評"
        icon={<Hand className="w-4 h-4" />}
        maxWidthClass="sm:max-w-xl"
      >
        <div className="p-5 space-y-3.5 text-xs">
          <div className="surface-elevated rounded-xl px-3 py-2 text-[11px] text-[var(--text-muted)]">
            問事題目：<strong className="text-[var(--text-main)]">{question.trim() || SAMPLE_TAROT_QUESTIONS[0]}</strong>
          </div>
          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            {activeSpreadMeta.positions.map((pos, idx) => {
              const slot = manualSlots[idx] || { cardId: TAROT_78_DECK[idx]?.id || "major-0", isReversed: false };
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
                      setManualSlots((prev) =>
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
                      setManualSlots((prev) =>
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
              onClick={() => setShowPhysicalModal(false)}
              className="px-4 py-2 rounded-xl surface-elevated font-semibold cursor-pointer"
            >
              取消
            </button>
            <button
              type="button"
              disabled={submittingManual}
              onClick={submitPhysicalDeck}
              className="px-5 py-2 rounded-xl btn-imperial font-bold cursor-pointer disabled:opacity-60"
            >
              {submittingManual ? "解析牌局中…" : "提交實體牌陣・立即解讀"}
            </button>
          </div>
        </div>
      </AppDialog>

      {/* Radix Dialog: 78-Card Rider-Waite-Smith Encyclopedia Atlas (Lock-Free Split Scroll + Kabbalah + Mobile Toggle) */}
      <AppDialog
        open={showDeckAtlasModal}
        onOpenChange={(v) => {
          setShowDeckAtlasModal(v);
          if (!v) setAtlasMobileView("list");
        }}
        title="78 張偉特塔羅牌義・圖像・卡巴拉典籍"
        description="雙欄獨立順滑捲動｜支援鍵盤 ←/→ 翻頁、正逆位、榮格原型與生命之樹盧里亞修復"
        icon={<BookMarked className="w-4 h-4" />}
        maxWidthClass="sm:max-w-5xl"
        contentClassName="h-[92vh] sm:h-[86vh]"
        bodyClassName="flex-1 min-h-0 flex flex-col overflow-hidden"
      >
        <div className="flex-1 min-h-0 flex flex-col text-xs">
          {/* Sticky Top Search, Suit Filter & Mobile Directory/Detail Switcher */}
          <div className="px-4 sm:px-5 py-3 border-b border-[var(--border-subtle)] space-y-2.5 shrink-0 bg-[var(--bg-card)]/95">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={atlasQuery}
                  onChange={(e) => setAtlasQuery(e.target.value)}
                  placeholder="搜尋牌名、英文、星象或關鍵字（如：星星、權杖三、土星）"
                  className="w-full rounded-xl pl-8 pr-8 py-2 text-xs surface-elevated border border-[var(--border-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
                />
                {atlasQuery && (
                  <button
                    type="button"
                    onClick={() => setAtlasQuery("")}
                    aria-label="清除搜尋"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="flex gap-1 flex-wrap">
                {(
                  [
                    ["all", "全 78"],
                    ["major", "大牌 22"],
                    ["wands", "權杖"],
                    ["cups", "聖杯"],
                    ["swords", "寶劍"],
                    ["pentacles", "星幣"],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setAtlasSuitFilter(k)}
                    className={`px-2.5 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                      atlasSuitFilter === k
                        ? "btn-imperial"
                        : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Single-Scroll View Toggle (prevents nested scroll traps on touch screens) */}
            <div className="flex md:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAtlasMobileView("list")}
                className={`flex-1 py-1.5 rounded-lg font-bold cursor-pointer ${
                  atlasMobileView === "list" ? "btn-imperial" : "surface-elevated text-[var(--text-muted)]"
                }`}
              >
                卡牌目錄（{filteredAtlasCards.length}）
              </button>
              <button
                type="button"
                onClick={() => setAtlasMobileView("detail")}
                className={`flex-1 py-1.5 rounded-lg font-bold cursor-pointer truncate px-2 ${
                  atlasMobileView === "detail" ? "btn-imperial" : "surface-elevated text-[var(--text-muted)]"
                }`}
              >
                正在閱讀：{selectedAtlasCard?.name || "牌義"}
              </button>
            </div>
          </div>

          {/* Lock-Free Independent Split Panes */}
          <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
            {/* Left Directory Pane */}
            <div
              className={`${
                atlasMobileView === "list" ? "flex" : "hidden"
              } md:flex md:col-span-4 flex-col min-h-0 border-r border-[var(--border-subtle)] bg-[var(--bg-card-elevated)]/45`}
            >
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain tarot-atlas-scroll p-3 space-y-1.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                {filteredAtlasCards.map((c) => {
                  const active = c.id === selectedAtlasCard.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setAtlasSelectedId(c.id);
                        setAtlasMobileView("detail");
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 cursor-pointer transition-all ${
                        active
                          ? "btn-imperial shadow-sm"
                          : "surface-card hover:border-[var(--accent-gold)] border border-transparent"
                      }`}
                    >
                      <img
                        src={getTarotArtworkPath(c.id)}
                        alt={c.name}
                        loading="lazy"
                        className="w-7 aspect-[2/3] rounded object-cover shrink-0 border border-[var(--accent-gold)]/45"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold truncate text-[12px]">
                          {c.roman}. {c.name}
                        </div>
                        <div className={`text-[10px] truncate ${active ? "opacity-90" : "text-[var(--text-muted)]"}`}>
                          {c.element}象 · {c.astro}
                        </div>
                      </div>
                    </button>
                  );
                })}
                {filteredAtlasCards.length === 0 && (
                  <div className="text-center py-10 text-[var(--text-muted)]">查無符合條件的塔羅牌</div>
                )}
              </div>
            </div>

            {/* Right Full-Height Detail Reader Pane */}
            {selectedAtlasCard && (() => {
              const eso = getTarotEsotericMeta(
                selectedAtlasCard.id,
                selectedAtlasCard.suit,
                selectedAtlasCard.number,
                selectedAtlasCard.element
              );
              const vis = getTarotVisualSymbolism(selectedAtlasCard, false);
              const numStg = getMinorNumerologyStage(selectedAtlasCard);
              const kb = getCardKabbalahProfile({
                id: selectedAtlasCard.id,
                suit: selectedAtlasCard.suit,
                number: selectedAtlasCard.number,
                element: selectedAtlasCard.element,
              });
              return (
                <div
                  className={`${
                    atlasMobileView === "detail" ? "flex" : "hidden"
                  } md:flex md:col-span-8 flex-col min-h-0 bg-[var(--bg-card)]`}
                >
                  {/* Sticky Reader Navigation Header */}
                  <div className="px-4 py-2 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 shrink-0 bg-[var(--bg-card-elevated)]/60">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => setAtlasMobileView("list")}
                        className="md:hidden px-2.5 py-1 rounded-lg surface-card border border-[var(--border-subtle)] text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                        目錄
                      </button>
                      <span className="text-[11px] font-semibold text-[var(--text-muted)] truncate">
                        第 {selectedAtlasIndex >= 0 ? selectedAtlasIndex + 1 : 1} / {Math.max(1, filteredAtlasCards.length)} 張 · {selectedAtlasCard.suitLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => stepAtlasCard(-1)}
                        className="px-2.5 py-1 rounded-lg surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95"
                        aria-label="上一張牌"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        上一張
                      </button>
                      <button
                        type="button"
                        onClick={() => stepAtlasCard(1)}
                        className="px-2.5 py-1 rounded-lg surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95"
                        aria-label="下一張牌"
                      >
                        下一張
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Smooth Scrollable Reading Area */}
                  <div
                    ref={atlasDetailScrollRef}
                    className="flex-1 min-h-0 overflow-y-auto overscroll-contain tarot-atlas-scroll p-4 sm:p-5 space-y-3.5 pb-[max(2rem,env(safe-area-inset-bottom))]"
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxCard({
                            src: getTarotArtworkPath(selectedAtlasCard.id),
                            title: `${selectedAtlasCard.roman}. ${selectedAtlasCard.name}（${selectedAtlasCard.nameEn}）`,
                            subtitle: `${selectedAtlasCard.suitLabel} · ${selectedAtlasCard.astro} · ${eso.goldenDawnTitle}`,
                          })
                        }
                        className="w-24 sm:w-28 aspect-[2/3] rounded-xl overflow-hidden border-2 border-[var(--accent-gold)]/75 shrink-0 shadow-md relative group cursor-pointer focus:outline-none"
                        title="點擊放大鑑賞原畫"
                      >
                        <img
                          src={getTarotArtworkPath(selectedAtlasCard.id)}
                          alt={selectedAtlasCard.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute bottom-1.5 right-1.5 p-1 rounded-full bg-black/65 text-[#fcf4e3]">
                          <ZoomIn className="w-3 h-3" />
                        </span>
                      </button>
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="font-serif-editorial text-lg font-bold leading-snug">
                          {selectedAtlasCard.roman}. {selectedAtlasCard.name}
                          <span className="text-xs font-sans font-normal text-[var(--text-muted)] ml-1.5">
                            {selectedAtlasCard.nameEn}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <span className={`text-[10.5px] px-2 py-0.5 rounded-full font-bold ${EL_PILL[selectedAtlasCard.element]}`}>
                            {selectedAtlasCard.suitLabel}
                          </span>
                          <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-gold font-semibold">
                            {selectedAtlasCard.astro}
                          </span>
                          <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-indigo font-semibold">
                            {kb.world.zhName} · {kb.pillarLabel}
                          </span>
                        </div>
                        <div className="text-[11.5px] tone-indigo font-semibold leading-relaxed">
                          黃金黎明：{eso.goldenDawnTitle}（{eso.kabbalahOrDecan}）
                        </div>
                      </div>
                    </div>

                    {selectedAtlasCard.classicalEssence && (
                      <div className="surface-card rounded-xl px-3.5 py-2.5 border border-[var(--accent-gold)]/30 text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                        <span className="font-bold tone-gold">✦ 偉特原典精要：</span>
                        {selectedAtlasCard.classicalEssence}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="surface-elevated rounded-xl p-3 space-y-1 border-l-3 border-[var(--accent-jade)]">
                        <div className="font-bold tone-jade">正位核心：{selectedAtlasCard.uprightKeywords.join(" · ")}</div>
                        <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                          {selectedAtlasCard.uprightMeaning}
                        </p>
                      </div>
                      <div className="surface-elevated rounded-xl p-3 space-y-1 border-l-3 border-[var(--accent-cinnabar)]">
                        <div className="font-bold tone-cinnabar">逆位提醒：{selectedAtlasCard.reversedKeywords.join(" · ")}</div>
                        <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                          {selectedAtlasCard.reversedMeaning}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="surface-card rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
                        <div className="font-bold tone-gold">工作・學業與現實行動</div>
                        <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                          {selectedAtlasCard.careerWealthAdvice}
                        </p>
                      </div>
                      <div className="surface-card rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
                        <div className="font-bold tone-cinnabar">情感・人際與自我覺察</div>
                        <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                          {selectedAtlasCard.loveAdvice}
                        </p>
                      </div>
                    </div>

                    {/* Kabbalah Tree of Life & Lurianic Kabbalah Card */}
                    <div className="surface-elevated rounded-xl p-3.5 space-y-2 border border-[var(--accent-gold)]/35">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-bold tone-gold flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5" />
                          卡巴拉生命之樹 × 盧里亞修復（Lurianic Kabbalah）
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-mono font-bold">
                          {kb.hebrewTag}
                        </span>
                      </div>
                      <div className="text-[11.5px] font-semibold text-[var(--text-main)]">
                        {kb.title}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        {kb.subtitle}｜神聖面相（Partzuf）：<strong className="text-[var(--text-main)]">{kb.partzuf}</strong>
                      </div>
                      <div className="surface-card rounded-lg p-2.5 text-[11px] leading-relaxed border-l-2 border-[var(--accent-jade)]">
                        <strong className="tone-jade">盧里亞 Tikkun 修復心法：</strong>
                        {kb.lurianicTikkun}
                      </div>
                    </div>

                    {/* RWS Visual Iconography & Jungian Archetype */}
                    <div className="surface-elevated rounded-xl p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="font-bold tone-gold">1910 圖像符號與榮格原型 · {vis.jungianArchetype}</div>
                        {vis.jungianFamily && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-semibold">
                            {vis.jungianFamily}
                          </span>
                        )}
                      </div>
                      <div className="text-[11.5px] text-[var(--text-main)]/90 leading-relaxed">
                        <strong className="text-[var(--text-muted)]">畫面色調與姿態：</strong>
                        {vis.palette}
                        {vis.gazeAndPosture ? `｜${vis.gazeAndPosture}` : ""}
                      </div>
                      {vis.symbolicElements && vis.symbolicElements.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {vis.symbolicElements.map((s) => (
                            <div key={s.symbol} className="surface-card rounded-lg p-2.5 space-y-1">
                              <div className="text-[11px] font-bold tone-cinnabar">✦ {s.symbol}</div>
                              <div className="text-[10.5px] text-[var(--text-muted)] leading-relaxed">{s.meaning}</div>
                            </div>
                          ))}
                        </div>
                      )}
                      {vis.lightExpression && vis.shadowExpression && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                          <div className="surface-card rounded-lg p-2.5 border-l-2 border-[var(--accent-jade)]">
                            <strong className="tone-jade">光明面：</strong>
                            {vis.lightExpression}
                          </div>
                          <div className="surface-card rounded-lg p-2.5 border-l-2 border-[var(--accent-cinnabar)]">
                            <strong className="tone-cinnabar">陰影面：</strong>
                            {vis.shadowExpression}
                          </div>
                        </div>
                      )}
                      {numStg && (
                        <div className="text-[11.5px] tone-indigo font-medium pt-0.5">
                          {numStg.stageTitle}：{numStg.lifecycleNote}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </AppDialog>

      {/* Radix Dialog: Upgraded 4-Tier Non-Conflicting Tarot Lineage & Discipline Architecture */}
      <AppDialog
        open={showLineageDialog}
        onOpenChange={setShowLineageDialog}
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
              <span className="text-[10px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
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
            <div className="text-[11px] font-bold text-[var(--text-muted)] tracking-wider uppercase">
              ▸ 四層立體解牌架構（由底層原典 → 畫面動態 → 古典鄰牌 → 現代心理）
            </div>

            <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border-l-4 border-[var(--accent-gold)]">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="font-bold tone-gold">
                  層次一｜1910 偉特原典 × 黃金黎明單牌底色
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                  全 10 牌陣適用・單牌根基
                </span>
              </div>
              <p className="text-[var(--text-main)]/92">
                完整承襲 A.E. Waite《塔羅圖鑰（The Pictorial Key to the Tarot）》純粹心理與生活原型牌義，並結合黃金黎明協會為 78 張牌確立的四元素、占星行星星座、36 旬度（Decans）與卡巴拉生命之樹（10 質點＋22 路徑）對應；所有牌義均嚴格回歸塔羅本質，不混雜財經投資術語。
              </p>
            </div>

            <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border-l-4 border-[var(--accent-cinnabar)]">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="font-bold tone-cinnabar">
                  層次二｜1909 實圖三軸「牌面互動解法」
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full pill-cinnabar font-bold">
                  多牌陣適用・圖像敘事層
                </span>
              </div>
              <p className="text-[var(--text-main)]/92">
                依 78 張 Pamela Colman Smith 1909 原畫逐張實圖校準<strong>視線方向 × 身體面向 × 關鍵物品舉向</strong>三軸向量，解讀相鄰牌之間的「相望共鳴、背道拉扯、身眼分離、物品交接與逆位 180° 鏡像反轉」，呈現純文字牌義看不見的事件流動與人際姿態。
              </p>
            </div>

            <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border-l-4 border-[var(--accent-cyan)]">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="font-bold tone-indigo">
                  層次三｜黃金黎明《Book T》元素尊貴鄰牌法
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                  僅 3 類幾何牌陣啟用
                </span>
              </div>
              <p className="text-[var(--text-main)]/92">
                「元素尊貴（Elemental Dignities）」專用於計算<strong>左護衛 ↔ 中央主牌 ↔ 右護衛</strong>三元夾擊互動（火風／水土友善強化；火水／風土敵對削弱）。因須具備明確對稱護衛幾何，本站嚴格限定於<strong>聖三角（3張）、五張小十字雙路徑、二選一雙路徑</strong>啟用，單張與其餘獨立牌位牌陣不強行硬套。
              </p>
            </div>

            <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border-l-4 border-[var(--accent-jade)]">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="font-bold tone-jade">
                  層次四｜現代心理全陣統計 × 榮格原型 × 東西五行延伸
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full pill-jade font-bold">
                  整體校準・獨立不混流
                </span>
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
            onClick={() => setShowLineageDialog(false)}
            className="w-full min-h-[42px] rounded-xl btn-imperial font-bold cursor-pointer active:scale-[0.98]"
          >
            清楚了，返回解牌
          </button>
        </div>
      </AppDialog>

      {/* Full-Size Art Appreciation Lightbox (Portaled directly to document.body — zero transform trap!) */}
      {mounted &&
        lightboxCard &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] bg-black/84 backdrop-blur-md flex items-center justify-center p-4 animate-scroll-reveal"
            onClick={() => setLightboxCard(null)}
            role="dialog"
            aria-modal="true"
            aria-label="塔羅牌原畫鑑賞"
          >
            <div
              className="relative max-w-sm w-full space-y-3 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxCard(null)}
                className="absolute -top-11 right-0 p-2 rounded-full bg-white/15 text-[#fcf8ef] hover:bg-white/25 cursor-pointer"
                aria-label="關閉大圖鑑賞"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="rounded-2xl overflow-hidden border-2 border-[#d6ae60] shadow-2xl bg-[#1a130d]">
                <img
                  src={lightboxCard.src}
                  alt={lightboxCard.title}
                  className={`w-full aspect-[2/3] object-cover ${lightboxCard.isReversed ? "rotate-180" : ""}`}
                />
              </div>
              <div className="space-y-0.5">
                <div className="font-serif-editorial font-bold text-lg text-[#fcf4e3] tracking-wider">
                  {lightboxCard.title}
                </div>
                <div className="text-xs text-[#e5cfa4]">{lightboxCard.subtitle}</div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

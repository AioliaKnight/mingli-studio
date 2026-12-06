"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GLOSSARY_LIST, type GlossaryEntry } from "@/lib/glossary";
import { ZIWEI_PATTERNS_DB, ZIWEI_STARS_DB, type ZiWeiStarClassic } from "@/lib/data/ziweiStarsDB";
import { ICHING_64_DB } from "@/lib/data/iching64Hexagrams";
import { SIXTY_JIAZI_DB } from "@/lib/data/baziSixtyJiazi";
import {
  ASTRO_HOUSES_DB,
  ASTRO_SIGNS_DB,
  HD_CHANNELS_DB,
  HD_GATES_DB,
} from "@/lib/data/astroAndHumanDesignDB";
import {
  BAZHAI_KUA_8_DB,
  FLYING_STARS_9_DB,
  HELLENISTIC_PROFECTIONS_12_DB,
  LIFE_PATH_12_DB,
  PERSONAL_YEAR_9_DB,
  TWENTY_FOUR_MOUNTAINS_DB,
  VEDIC_NAKSHATRAS_27_DB,
} from "@/lib/data/fengShuiAndCyclesDB";
import { NUMEROLOGY_81_DB } from "@/lib/data/kangxiAnd81DB";
import { TAROT_78_DECK, type TarotSuit } from "@/lib/data/tarot78DB";
import { TAROT_78_VISUAL_JUNG_DB } from "@/lib/data/tarotVisualJungDB";
import { ELDER_FUTHARK_24 } from "@/lib/engines/runesEngine";
import {
  getKnowledgeBaseStats,
  INTEGRATED_SKILLS_REGISTRY,
  searchUnifiedKnowledge,
  type UnifiedTargetTab,
} from "@/lib/data/unifiedKnowledgeRegistry";
import {
  DISCOVERED_GITHUB_REPOS,
  GITHUB_CATALOG_SYNCED_AT,
  GITHUB_CURATED_TOTAL_STARS,
  VERIFIED_GITHUB_REPOS,
} from "@/lib/data/githubResearchCatalog.generated";
import { KB_MANIFEST } from "@/lib/data/kbManifest.generated";
import {
  DITIANSUI_10_STEMS_DB,
  QIONGTONG_120_DB,
} from "@/lib/data/baziQiongtongDitiansuiDB";
import { SANMING_RISHI_120_DB } from "@/lib/data/sanmingRishi120DB";
import { ZIWEI_CLASSICS_36_DB } from "@/lib/data/ziweiClassicsCanonDB";
import { QIMEN_81_PATTERNS_DB } from "@/lib/data/qimen81PatternsDB";
import {
  DALIUREN_12_GENERALS_DB,
  DALIUREN_9_METHODS_DB,
} from "@/lib/data/daliurenCanonDB";
import {
  BEHENIAN_FIXED_STARS_15_DB,
  ZODIAC_DECANS_36_DB,
} from "@/lib/data/astroClassicsCanonDB";
import { VIMSHOTTARI_9_DASHAS_DB } from "@/lib/data/vedicDasha9DB";
import { GENE_KEYS_64_DB } from "@/lib/data/geneKeys64DB";
import { ZENGSHAN_BUYI_16_RULES } from "@/lib/data/ichingClassicsCanonDB";
import {
  clearAllMingliMemory,
  deleteUnifiedDivinationRecord,
  exportDivinationJournalMarkdown,
  exportMingliVault,
  getVaultStats,
  getVaultStorageHealth,
  idbClearAnalysisCache,
  idbListDivinationLogs,
  importMingliVault,
  type DivinationKind,
  type MingliVaultStats,
  type UnifiedDivinationLog,
  type VaultStorageHealth,
} from "@/lib/storage";
import { toast } from "sonner";
import {
  BookMarked,
  BookOpen,
  CheckCircle2,
  Compass,
  Database,
  Download,
  FileText,
  HardDrive,
  Layers,
  Orbit,
  RefreshCw,
  ScrollText,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";

type EncyclopediaTab = UnifiedTargetTab | "canons" | "vault";
type CanonBookKey =
  | "qiongtong"
  | "sanming"
  | "ditiansui"
  | "ziwei36"
  | "qimen81"
  | "daliuren"
  | "zengshan"
  | "decans_stars"
  | "vedic9"
  | "genekeys";

const CATEGORIES: ("全部" | GlossaryEntry["category"])[] = [
  "全部",
  "八字",
  "風水",
  "盧恩",
  "紫微",
  "塔羅",
  "星盤",
  "人類圖",
  "六爻",
  "姓名五行",
  "工具",
  "交叉驗證",
];

const ZIWEI_TIERS: ("全部" | ZiWeiStarClassic["tier"] | "經典格局")[] = [
  "全部",
  "主星",
  "六吉",
  "祿馬",
  "六煞",
  "桃花雜曜",
  "經典格局",
];

const TAROT_SUIT_FILTERS: { id: "all" | TarotSuit; label: string }[] = [
  { id: "all", label: "全部 78 牌" },
  { id: "major", label: "大阿爾克那 (22)" },
  { id: "wands", label: "權杖火象 (14)" },
  { id: "cups", label: "聖杯水象 (14)" },
  { id: "swords", label: "寶劍風象 (14)" },
  { id: "pentacles", label: "錢幣土象 (14)" },
];

const RUNE_AETT_FILTERS = [
  "全部",
  "弗雷亞之組",
  "海姆達爾之組",
  "提爾之組",
] as const;

export function GlossaryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [libTab, setLibTab] = useState<EncyclopediaTab>("glossary");
  const [canonBook, setCanonBook] = useState<CanonBookKey>("qiongtong");
  const [cat, setCat] = useState<"全部" | GlossaryEntry["category"]>("全部");
  const [ziweiTier, setZiweiTier] = useState<"全部" | ZiWeiStarClassic["tier"] | "經典格局">("全部");
  const [tarotSuit, setTarotSuit] = useState<"all" | TarotSuit>("all");
  const [runeAett, setRuneAett] = useState<(typeof RUNE_AETT_FILTERS)[number]>("全部");
  const [cyclesSub, setCyclesSub] = useState<"fengshui" | "mountains24" | "nakshatra27" | "numprof">("fengshui");
  const [numHdSub, setNumHdSub] = useState<"81num" | "hd36" | "astro12" | "houses12">("81num");
  const [query, setQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const [vaultStats, setVaultStats] = useState<MingliVaultStats | null>(null);
  const [vaultHealth, setVaultHealth] = useState<VaultStorageHealth | null>(null);
  const [divinationLogs, setDivinationLogs] = useState<UnifiedDivinationLog[]>([]);
  const [logKindFilter, setLogKindFilter] = useState<DivinationKind | "all">("all");
  const [logSearch, setLogSearch] = useState("");
  const [importMode, setImportMode] = useState<"merge" | "overwrite">("merge");
  const [vaultFeedback, setVaultFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const refreshVaultPanel = async (kind: DivinationKind | "all" = logKindFilter, search = logSearch) => {
    setVaultStats(getVaultStats());
    const [health, logs] = await Promise.all([
      getVaultStorageHealth(),
      idbListDivinationLogs(kind, search),
    ]);
    setVaultHealth(health);
    setDivinationLogs(logs);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      void refreshVaultPanel();
      setVaultFeedback(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, libTab]);

  useEffect(() => {
    if (open && libTab === "vault") {
      void idbListDivinationLogs(logKindFilter, logSearch).then(setDivinationLogs);
    }
  }, [open, libTab, logKindFilter, logSearch]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const q = query.trim().toLowerCase();
  const kbStats = useMemo(() => getKnowledgeBaseStats(), []);
  const totalRecordCount = kbStats.totalRecords;
  const globalHits = useMemo(() => (q.length >= 2 ? searchUnifiedKnowledge(q, 14) : []), [q]);

  const filteredTarot = useMemo(() => {
    return TAROT_78_DECK.filter((t) => {
      const matchSuit = tarotSuit === "all" || t.suit === tarotSuit;
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.nameEn.toLowerCase().includes(q) ||
        t.astro.toLowerCase().includes(q) ||
        t.suitLabel.toLowerCase().includes(q) ||
        t.uprightKeywords.some((k) => k.toLowerCase().includes(q)) ||
        t.reversedKeywords.some((k) => k.toLowerCase().includes(q));
      return matchSuit && matchQ;
    });
  }, [q, tarotSuit]);

  const filteredRunes = useMemo(() => {
    return ELDER_FUTHARK_24.filter((r) => {
      const matchAett = runeAett === "全部" || r.aett === runeAett;
      const matchQ =
        !q ||
        r.nameZh.toLowerCase().includes(q) ||
        r.nameEn.toLowerCase().includes(q) ||
        r.glyph.includes(q) ||
        r.aett.includes(q) ||
        r.oldNorseMeaning.toLowerCase().includes(q) ||
        r.uprightPlain.toLowerCase().includes(q);
      return matchAett && matchQ;
    });
  }, [q, runeAett]);

  const filteredFlyingStars = useMemo(() => {
    return Object.values(FLYING_STARS_9_DB).filter((st) => {
      return (
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.theme.toLowerCase().includes(q) ||
        st.remedy.toLowerCase().includes(q) ||
        st.nature.includes(q)
      );
    });
  }, [q]);

  const filteredKua = useMemo(() => {
    return Object.values(BAZHAI_KUA_8_DB).filter((k) => {
      return (
        !q ||
        k.gua.includes(q) ||
        k.group.includes(q) ||
        k.trait.toLowerCase().includes(q)
      );
    });
  }, [q]);

  const filteredMountains = useMemo(() => {
    return TWENTY_FOUR_MOUNTAINS_DB.filter((m) => {
      return (
        !q ||
        `${m.name}山`.includes(q) ||
        m.name.includes(q) ||
        m.dir.includes(q) ||
        m.palace.includes(q) ||
        m.yuanLong.includes(q) ||
        m.plainNote.toLowerCase().includes(q)
      );
    });
  }, [q]);

  const filteredNakshatras = useMemo(() => {
    return VEDIC_NAKSHATRAS_27_DB.filter((nk) => {
      return (
        !q ||
        nk.nameZh.toLowerCase().includes(q) ||
        nk.nameEn.toLowerCase().includes(q) ||
        nk.ruler.toLowerCase().includes(q) ||
        nk.gift.toLowerCase().includes(q) ||
        nk.shadow.toLowerCase().includes(q)
      );
    });
  }, [q]);

  const filteredLifePaths = useMemo(() => {
    return Object.values(LIFE_PATH_12_DB).filter((lp) => {
      return (
        !q ||
        String(lp.num) === q ||
        lp.title.toLowerCase().includes(q) ||
        lp.trait.toLowerCase().includes(q)
      );
    });
  }, [q]);

  const filteredProfections = useMemo(() => {
    return Object.values(HELLENISTIC_PROFECTIONS_12_DB).filter((pf) => {
      return (
        !q ||
        `${pf.house}宮`.includes(q) ||
        pf.theme.toLowerCase().includes(q) ||
        pf.plain.toLowerCase().includes(q)
      );
    });
  }, [q]);

  const handleExportVault = () => {
    const snap = exportMingliVault();
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mingli-studio-vault-v3-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    const msg = `已匯出 Vault v3 完整性校驗備份檔（Checksum #${snap.checksum}），可跨裝置安全還原。`;
    setVaultFeedback(msg);
    toast.success("已匯出完整 JSON 資料庫備份");
    void refreshVaultPanel();
  };

  const handleExportMarkdownJournal = async () => {
    const md = await exportDivinationJournalMarkdown();
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mingli-divination-journal-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setVaultFeedback("已匯出 Markdown 占卜覺察日誌（可直接匯入 Obsidian / Notion 收藏）。");
    toast.success("已匯出占卜覺察日誌 (.md)");
  };

  const handleImportVaultFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importMingliVault(text, importMode);
    setVaultFeedback(res.message);
    if (res.ok) toast.success(res.message);
    else toast.error(res.message);
    setTimeout(() => void refreshVaultPanel(), 180);
    e.target.value = "";
  };

  const handleClearCache = async () => {
    const cleared = await idbClearAnalysisCache();
    const msg = cleared > 0 ? `已清理 ${cleared} 筆十脈排盤快取，下次切換檔案將重新即時運算。` : "目前尚無已儲存的排盤快取。";
    setVaultFeedback(msg);
    toast.success(msg);
    void refreshVaultPanel();
  };

  const handleDeleteLogItem = async (item: UnifiedDivinationLog) => {
    await deleteUnifiedDivinationRecord(item);
    toast.success(`已刪除「${item.title}」紀錄`);
    void refreshVaultPanel();
  };

  const handleClearVault = () => {
    clearAllMingliMemory();
    setDivinationLogs([]);
    setVaultStats(getVaultStats());
    void refreshVaultPanel();
    setVaultFeedback("已清空所有本機 IndexedDB 與暫存記憶。");
    toast.success("已清空本機資料庫記憶");
  };

  const filteredGlossary = useMemo(() => {
    return GLOSSARY_LIST.filter((item) => {
      const matchCat = cat === "全部" || item.category === cat;
      const matchQ =
        !q ||
        item.term.toLowerCase().includes(q) ||
        (item.sourceBook || "").toLowerCase().includes(q) ||
        item.short.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [cat, q]);

  const filteredZiweiStars = useMemo(() => {
    if (ziweiTier === "經典格局") return [];
    return Object.values(ZIWEI_STARS_DB).filter((st) => {
      const matchTier = ziweiTier === "全部" || st.tier === ziweiTier;
      const matchQ =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.huaQi.toLowerCase().includes(q) ||
        st.mingTrait.toLowerCase().includes(q) ||
        st.careerWealth.toLowerCase().includes(q);
      return matchTier && matchQ;
    });
  }, [ziweiTier, q]);

  const filteredZiweiPatterns = useMemo(() => {
    if (ziweiTier !== "全部" && ziweiTier !== "經典格局") return [];
    return ZIWEI_PATTERNS_DB.filter((pt) => {
      return (
        !q ||
        pt.name.toLowerCase().includes(q) ||
        pt.condition.toLowerCase().includes(q) ||
        pt.meaning.toLowerCase().includes(q)
      );
    });
  }, [ziweiTier, q]);

  const filteredIching = useMemo(() => {
    return Object.values(ICHING_64_DB)
      .sort((a, b) => a.kingWen - b.kingWen)
      .filter((hx) => {
        const gate = HD_GATES_DB[hx.kingWen];
        return (
          !q ||
          String(hx.kingWen) === q ||
          hx.name.toLowerCase().includes(q) ||
          hx.guaCi.toLowerCase().includes(q) ||
          hx.plainMeaning.toLowerCase().includes(q) ||
          (gate && (gate.theme.toLowerCase().includes(q) || gate.gift.toLowerCase().includes(q)))
        );
      });
  }, [q]);

  const filteredJiazi = useMemo(() => {
    return Object.values(SIXTY_JIAZI_DB).filter((jz) => {
      return (
        !q ||
        jz.ganZhi.toLowerCase().includes(q) ||
        jz.naYin.toLowerCase().includes(q) ||
        jz.archetype.toLowerCase().includes(q) ||
        jz.classicalNote.toLowerCase().includes(q) ||
        jz.specialTags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [q]);

  const filtered81 = useMemo(() => {
    return Object.values(NUMEROLOGY_81_DB).filter((item) => {
      return (
        !q ||
        String(item.num) === q ||
        item.title.toLowerCase().includes(q) ||
        item.luck.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q)
      );
    });
  }, [q]);

  const filteredChannels = useMemo(() => {
    return HD_CHANNELS_DB.filter((ch) => {
      return (
        !q ||
        ch.id.includes(q) ||
        ch.name.toLowerCase().includes(q) ||
        ch.circuit.toLowerCase().includes(q) ||
        ch.centers.toLowerCase().includes(q) ||
        ch.theme.toLowerCase().includes(q)
      );
    });
  }, [q]);

  const filteredSigns = useMemo(() => {
    return Object.values(ASTRO_SIGNS_DB).filter((s) => {
      return (
        !q ||
        s.sign.toLowerCase().includes(q) ||
        s.element.includes(q) ||
        s.modality.includes(q) ||
        s.ruler.toLowerCase().includes(q) ||
        s.strength.toLowerCase().includes(q)
      );
    });
  }, [q]);

  const filteredHouses = useMemo(() => {
    return Object.values(ASTRO_HOUSES_DB).filter((h) => {
      return (
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.axis.toLowerCase().includes(q) ||
        h.domain.toLowerCase().includes(q) ||
        h.practicalNote.toLowerCase().includes(q)
      );
    });
  }, [q]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="十脈典籍百科與資料庫管理中心"
        className="surface-card w-full sm:max-w-4xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div>
            <h3 className="font-serif-editorial font-extrabold text-base sm:text-lg flex items-center gap-2 flex-wrap">
              <BookMarked className="w-4 h-4 tone-cinnabar" />
              十脈典籍百科與資料庫管理中心
              <span className="text-[11px] font-sans px-2 py-0.5 rounded-full pill-gold font-bold">
                收錄 {totalRecordCount}+ 條目 · {kbStats.kangxiCharCount}+ 康熙字 · {kbStats.skillCount} Skills
              </span>
            </h3>
            <p className="text-[11px] sm:text-xs text-[var(--text-muted)] mt-0.5">
              跨 {kbStats.tables.length} 座權威典籍資料庫全域檢索：窮通寶鑑、三命通會、滴天髓、紫微骨髓賦、奇門 81 格、大六壬、周易大象、占星恆星與吠陀大運、基因天命
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl surface-elevated cursor-pointer shrink-0 active:scale-95"
            aria-label="關閉典籍百科"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top 10 Unified Library & Vault Tabs */}
        <div className="px-4 sm:px-5 pt-2.5 pb-2 border-b border-[var(--border-subtle)] space-y-2.5 bg-[var(--bg-card)]">
          <div className="flex sm:flex-wrap gap-1.5 overflow-x-auto sm:overflow-visible pb-0.5 no-scrollbar">
            {(
              [
                ["glossary", `術語百科 (${GLOSSARY_LIST.length})`, ScrollText],
                ["canons", "古籍書庫 (590+)", BookOpen],
                ["cycles", "風水・星宿・靈數", Orbit],
                ["tarot78", "偉特塔羅 (78)", Wand2],
                ["runes24", "古弗薩克盧恩 (24)", Compass],
                ["ziwei", "紫微星格 (44)", Layers],
                ["iching", "64卦與閘門", Sparkles],
                ["jiazi", "六十甲子 (60)", Compass],
                ["numhd", "81數理・通道・星盤", BookMarked],
                ["vault", `資料庫管理・${kbStats.skillCount} Skills`, Database],
              ] as const
            ).map(([k, lbl, Icon]) => (
              <button
                key={k}
                type="button"
                onClick={() => setLibTab(k)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 ${
                  libTab === k
                    ? "btn-imperial shadow-xs"
                    : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {lbl}
              </button>
            ))}
          </div>

          {/* Unified Cross-Database Instant Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder={`跨 ${kbStats.tables.length} 座典籍庫全域搜尋：窮通、滴天髓、三命通會、大六壬、青龍返首、軒轅十四、骨髓賦、喜用神...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-14 py-2 text-xs sm:text-sm rounded-xl surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                aria-label="清除搜尋"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono text-[var(--text-muted)] border border-[var(--border-subtle)] bg-[var(--bg-card)] absolute right-2.5 top-1/2 -translate-y-1/2">
                ESC
              </kbd>
            )}
          </div>

          {/* Cross-Database Clickable Quick Hits Strip when typing >= 2 chars */}
          {globalHits.length > 0 && libTab !== "vault" && (
            <div className="rounded-xl p-2.5 surface-elevated border border-[var(--accent-gold)]/45 space-y-1.5">
              <div className="text-[10.5px] font-bold tone-gold flex items-center justify-between">
                <span>✦ 跨 {kbStats.tables.length} 座資料庫即時檢索命中（{globalHits.length} 筆，點擊卡片直達分類）</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
                {globalHits.slice(0, 8).map((hit) => (
                  <button
                    key={hit.id}
                    type="button"
                    onClick={() => setLibTab(hit.targetTab)}
                    className="w-[225px] shrink-0 text-left surface-card rounded-lg p-2 text-[11px] space-y-0.5 border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] transition-colors cursor-pointer"
                  >
                    <div className="text-[9.5px] font-bold tone-indigo truncate">{hit.source}</div>
                    <div className="font-bold truncate">{hit.title}</div>
                    <p className="text-[10.5px] text-[var(--text-muted)] line-clamp-2 leading-snug">
                      {hit.snippet}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contextual Sub-Filters */}
          {libTab === "glossary" && (
            <div className="flex sm:flex-wrap gap-1.5 overflow-x-auto sm:overflow-visible pb-0.5 no-scrollbar">
              {CATEGORIES.map((c) => {
                const cnt =
                  c === "全部"
                    ? GLOSSARY_LIST.length
                    : GLOSSARY_LIST.filter((x) => x.category === c).length;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCat(c)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                      cat === c
                        ? "pill-cinnabar font-bold"
                        : "surface-elevated text-[var(--text-muted)]"
                    }`}
                  >
                    {c} ({cnt})
                  </button>
                );
              })}
            </div>
          )}

          {libTab === "cycles" && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {(
                [
                  ["fengshui", "玄空九星 & 八宅 (17)"],
                  ["mountains24", "羅盤二十四山 (24)"],
                  ["nakshatra27", "印度 27 月宿 (27)"],
                  ["numprof", "生命靈數 & 希臘歲運 (33)"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCyclesSub(k)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                    cyclesSub === k
                      ? "pill-cinnabar font-bold"
                      : "surface-elevated text-[var(--text-muted)]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}

          {libTab === "tarot78" && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {TAROT_SUIT_FILTERS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setTarotSuit(s.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                    tarotSuit === s.id
                      ? "pill-cinnabar font-bold"
                      : "surface-elevated text-[var(--text-muted)]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {libTab === "runes24" && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {RUNE_AETT_FILTERS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setRuneAett(a)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                    runeAett === a
                      ? "pill-cinnabar font-bold"
                      : "surface-elevated text-[var(--text-muted)]"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          )}

          {libTab === "ziwei" && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {ZIWEI_TIERS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setZiweiTier(t)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                    ziweiTier === t
                      ? "pill-cinnabar font-bold"
                      : "surface-elevated text-[var(--text-muted)]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}

          {libTab === "numhd" && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {(
                [
                  ["81num", "熊崎 81 數理全表 (81)"],
                  ["hd36", "人類圖 36 通道全表 (36)"],
                  ["astro12", "占星 12 星座守護表 (12)"],
                  ["houses12", "占星 12 宮位實戰表 (12)"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setNumHdSub(k)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                    numHdSub === k
                      ? "pill-cinnabar font-bold"
                      : "surface-elevated text-[var(--text-muted)]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Content Area */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {/* TAB 1: Glossary */}
          {libTab === "glossary" &&
            (filteredGlossary.length > 0 ? (
              filteredGlossary.map((item) => (
                <div key={item.term} className="surface-elevated rounded-2xl p-3.5 sm:p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h4 className="font-serif-editorial font-bold text-sm tone-cinnabar">
                      {item.term}
                    </h4>
                    <div className="flex items-center gap-1.5">
                      {item.sourceBook && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-medium">
                          {item.sourceBook}
                        </span>
                      )}
                      <span className="text-[10px] px-2 py-0.5 rounded-full surface-card text-[var(--text-muted)]">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[var(--text-main)]">{item.short}</p>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{item.detail}</p>
                  <div className="text-[11px] px-3 py-2 rounded-lg pill-gold font-medium">
                    <span className="font-bold mr-1">實戰判讀：</span>{item.practicalTip}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-xs text-[var(--text-muted)] py-8">
                查無符合「{query}」的術語條目，請嘗試切換其他典籍分頁。
              </p>
            ))}

          {/* NEW TAB: Feng Shui / 24 Mountains / 27 Vedic Nakshatras / Numerology & Profections */}
          {libTab === "cycles" && cyclesSub === "fengshui" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-bold tone-gold">玄空九宮飛星完整圖鑑（下元九運 2024–2043 實戰判準）</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredFlyingStars.map((st) => (
                    <div key={st.num} className="surface-elevated rounded-2xl p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="font-serif-editorial text-sm tone-cinnabar">
                          {st.name}（{st.element}行）
                        </strong>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            st.nature === "大吉旺星" || st.nature === "吉星"
                              ? "pill-jade"
                              : st.nature === "凶煞須化"
                              ? "pill-cinnabar"
                              : "pill-gold"
                          }`}
                        >
                          {st.nature}
                        </span>
                      </div>
                      <div className="text-[10.5px] tone-indigo font-semibold">{st.period9Role}</div>
                      <div className="font-semibold text-[var(--text-main)]/92">{st.theme}</div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        <strong>空間佈局與化解：</strong>
                        {st.remedy}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold tone-gold">《八宅明鏡》八命卦（東四命／西四命）四吉四凶總表</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredKua.map((k) => (
                    <div key={k.kua} className="surface-elevated rounded-2xl p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="font-serif-editorial text-sm tone-cinnabar">
                          {k.kua} 數 · {k.gua}（{k.element}行）
                        </strong>
                        <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                          {k.group}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{k.trait}</p>
                      <div className="text-[10.5px] tone-jade">
                        <strong>✦ 四大吉方：</strong>
                        {Object.entries(k.auspicious)
                          .map(([d, v]) => `${d}(${v.label.slice(0, 2)})`)
                          .join("、")}
                      </div>
                      <div className="text-[10.5px] text-[var(--text-muted)]">
                        <strong>▸ 四避忌方：</strong>
                        {Object.entries(k.inauspicious)
                          .map(([d, v]) => `${d}(${v.label})`)
                          .join("、")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {libTab === "cycles" && cyclesSub === "mountains24" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredMountains.map((m) => (
                <div key={m.name} className="surface-elevated rounded-xl p-3 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      {m.name}山 · {m.deg}°（{m.dir}）
                    </strong>
                    <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                      {m.palace} · {m.yuanLong}
                    </span>
                  </div>
                  <div className="text-[10.5px] tone-indigo font-semibold">
                    磁北區間 {m.rangeLabel} · 五行 {m.yinYang}
                    {m.element}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{m.plainNote}</p>
                </div>
              ))}
            </div>
          )}

          {libTab === "cycles" && cyclesSub === "nakshatra27" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredNakshatras.map((nk) => (
                <div key={nk.index} className="surface-elevated rounded-xl p-3 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      #{nk.index} {nk.nameZh} ({nk.nameEn})
                    </strong>
                    <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                      {nk.ruler}
                    </span>
                  </div>
                  <div className="text-[10.5px] tone-gold font-semibold">
                    恆星區間 {nk.siderealRange} · 圖騰【{nk.symbol}】
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    <strong className="tone-jade">✦ 核心天賦：</strong>
                    {nk.gift}
                  </p>
                  <p className="text-[10.5px] text-[var(--text-muted)] leading-relaxed">
                    <strong>▸ 盲點提醒：</strong>
                    {nk.shadow}
                  </p>
                </div>
              ))}
            </div>
          )}

          {libTab === "cycles" && cyclesSub === "numprof" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-bold tone-gold">畢達哥拉斯生命靈數（1–9 ＋ 11/22/33 大師數）</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filteredLifePaths.map((lp) => (
                    <div key={lp.num} className="surface-elevated rounded-xl p-3 space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="font-serif-editorial text-sm tone-cinnabar">
                          {lp.num} 號 · {lp.title}
                        </strong>
                        {lp.isMaster && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                            高頻大師數
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] leading-relaxed">{lp.trait}</p>
                      <p className="text-[10.5px] text-[var(--text-muted)]">
                        <strong>▸ 行動建議：</strong>
                        {lp.advice}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold tone-gold">九年流年數週期（Personal Year 1–9）</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {Object.values(PERSONAL_YEAR_9_DB).map((py) => (
                    <div key={py.yearNum} className="surface-elevated rounded-xl p-2.5 space-y-1 text-xs">
                      <div className="font-bold tone-cinnabar">
                        流年 {py.yearNum} · {py.theme}
                      </div>
                      <p className="text-[10.5px] text-[var(--text-muted)] leading-relaxed">{py.guide}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold tone-gold">古典希臘 12 宮歲運推進法（Annual Profections）</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filteredProfections.map((pf) => (
                    <div key={pf.house} className="surface-elevated rounded-xl p-3 space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="font-serif-editorial text-sm tone-cinnabar">
                          第 {pf.house} 宮 · {pf.theme}
                        </strong>
                        <span className="text-[10px] px-2 py-0.5 rounded-full surface-card text-[var(--text-muted)]">
                          {pf.agesExample}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{pf.plain}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ZiWei 32 Stars + 12 Classical Patterns */}
          {libTab === "ziwei" && (
            <div className="space-y-3">
              {filteredZiweiStars.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredZiweiStars.map((st) => (
                    <div key={st.name} className="surface-elevated rounded-2xl p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="font-serif-editorial text-sm tone-cinnabar">
                          ★ {st.name}
                          <span className="text-[10.5px] font-sans font-normal text-[var(--text-muted)] ml-1.5">
                            {st.element}
                          </span>
                        </strong>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            st.tier === "六煞"
                              ? "pill-cinnabar"
                              : st.tier === "六吉" || st.tier === "祿馬"
                              ? "pill-jade"
                              : "pill-gold"
                          }`}
                        >
                          {st.tier}
                        </span>
                      </div>
                      <div className="text-[11px] tone-gold font-semibold">{st.huaQi}</div>
                      <p className="leading-relaxed text-[var(--text-main)]/92">{st.mingTrait}</p>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        <strong>事業財富：</strong>
                        {st.careerWealth}
                      </p>
                      <div className="text-[10.5px] tone-indigo pt-1 border-t border-[var(--border-subtle)]/60">
                        <strong>四化要訣：</strong>
                        {st.siHuaNote}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {filteredZiweiPatterns.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-bold tone-gold">經典紫微格局典籍總覽（{filteredZiweiPatterns.length} 格）</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {filteredZiweiPatterns.map((pt) => (
                      <div key={pt.name} className="surface-elevated rounded-2xl p-3.5 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="font-serif-editorial text-sm tone-cinnabar">{pt.name}</strong>
                          <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                            {pt.category}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          <strong>成格條件：</strong>
                          {pt.condition}
                        </div>
                        <p className="leading-relaxed">{pt.meaning}</p>
                        <div className="text-[11px] px-2.5 py-1.5 rounded-lg pill-jade">
                          <strong>▸ 實戰策略：</strong>
                          {pt.advice}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: I-Ching 64 Hexagrams & 64 HD Gates */}
          {libTab === "iching" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredIching.map((hx) => {
                const gate = HD_GATES_DB[hx.kingWen];
                return (
                  <div key={hx.kingWen} className="surface-elevated rounded-2xl p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-serif-editorial text-sm tone-cinnabar">
                        第 {hx.kingWen} 卦 · {hx.name}
                      </strong>
                      {gate && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                          閘門 {gate.gate} · {gate.theme}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] italic text-[var(--text-muted)]">
                      《周易》{hx.guaCi}｜{hx.xiangZhuan}
                    </div>
                    <p className="leading-relaxed">{hx.plainMeaning}</p>
                    <div className="text-[11px] tone-gold">
                      <strong>決策啟示：</strong>
                      {hx.decisionAdvice}
                    </div>
                    {gate && (
                      <div className="text-[10.5px] pt-1 border-t border-[var(--border-subtle)]/60 flex flex-col gap-0.5">
                        <span className="tone-jade">✦ 閘門天賦：{gate.gift}</span>
                        <span className="text-[var(--text-muted)]">▸ 陰影提醒：{gate.shadow}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: 60 Jiazi Day Pillars & NaYin */}
          {libTab === "jiazi" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredJiazi.map((jz) => (
                <div key={jz.ganZhi} className="surface-elevated rounded-2xl p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      {jz.ganZhi}日 · {jz.archetype}
                    </strong>
                    <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                      {jz.naYin}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {jz.specialTags.map((t) => (
                      <span key={t} className="text-[10px] px-1.5 py-0.5 rounded surface-card text-[var(--text-muted)]">
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="leading-relaxed text-[var(--text-main)]/92">{jz.classicalNote}</p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: 81 Numerology / 36 HD Channels / 12 Zodiac Signs / 12 Astro Houses */}
          {libTab === "numhd" && numHdSub === "81num" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filtered81.map((item) => (
                <div key={item.num} className="surface-elevated rounded-xl p-3 flex items-start gap-2.5 text-xs">
                  <span className="w-8 h-8 rounded-lg surface-card font-mono font-extrabold text-sm flex items-center justify-center shrink-0 tone-cinnabar">
                    {item.num}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <strong className="font-serif-editorial text-sm">{item.title}</strong>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                          item.luck === "大吉"
                            ? "pill-jade"
                            : item.luck === "半吉"
                            ? "pill-gold"
                            : "pill-cinnabar"
                        }`}
                      >
                        {item.luck}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{item.meaning}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {libTab === "numhd" && numHdSub === "hd36" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredChannels.map((ch) => (
                <div key={ch.id} className="surface-elevated rounded-xl p-3 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      {ch.id} · {ch.name}
                    </strong>
                    <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                      {ch.circuit}
                    </span>
                  </div>
                  <div className="text-[11px] tone-gold font-semibold">{ch.centers}</div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{ch.theme}</p>
                </div>
              ))}
            </div>
          )}

          {libTab === "numhd" && numHdSub === "astro12" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredSigns.map((s) => (
                <div key={s.sign} className="surface-elevated rounded-xl p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      {s.symbol} {s.sign}
                    </strong>
                    <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                      {s.element}象 · {s.modality} · 守護星{s.ruler}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    <strong className="tone-jade">✦ 優勢：</strong>
                    {s.strength}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    <strong className="tone-cinnabar">▸ 盲點：</strong>
                    {s.blindSpot}
                  </p>
                </div>
              ))}
            </div>
          )}

          {libTab === "numhd" && numHdSub === "houses12" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredHouses.map((h) => (
                <div key={h.house} className="surface-elevated rounded-xl p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      {h.name}
                    </strong>
                    <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                      {h.axis}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-[var(--text-main)]/92">{h.domain}</p>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{h.practicalNote}</p>
                </div>
              ))}
            </div>
          )}

          {/* TAB: 78 Rider-Waite-Smith Tarot Cards (Enriched with Reversed + RWS Visual Iconography + Jungian Archetypes) */}
          {libTab === "tarot78" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredTarot.map((t) => {
                const vj = TAROT_78_VISUAL_JUNG_DB[t.id];
                return (
                  <div key={t.id} className="surface-elevated rounded-xl p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-serif-editorial text-sm tone-cinnabar">
                        {t.roman}. {t.name} ({t.nameEn})
                      </strong>
                      <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                        {t.element}象 · {t.astro}
                      </span>
                    </div>
                    {vj && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="px-2 py-0.5 rounded-full pill-indigo font-semibold">
                          {vj.jungianFamily}
                        </span>
                        <span className="font-bold tone-gold">{vj.jungianArchetype}</span>
                      </div>
                    )}
                    <div className="text-[10.5px] tone-jade font-semibold">
                      正位：{t.uprightKeywords.join("、")}
                    </div>
                    <p className="text-[11px] text-[var(--text-main)]/90 leading-relaxed">{t.uprightMeaning}</p>
                    <div className="text-[10.5px] pt-1 border-t border-[var(--border-subtle)]/60 space-y-0.5">
                      <div className="tone-cinnabar font-semibold">
                        逆位：{t.reversedKeywords.join("、")}
                      </div>
                      <p className="text-[var(--text-muted)] leading-relaxed">{t.reversedMeaning}</p>
                    </div>
                    {vj && (
                      <div className="text-[10.5px] pt-1 border-t border-[var(--border-subtle)]/60 space-y-0.5 text-[var(--text-muted)]">
                        <div>
                          <strong className="text-[var(--text-main)]">圖像密碼：</strong>
                          {vj.palette} · {vj.symbolicElements.map((s) => s.symbol).join("／")}
                        </div>
                        <div className="line-clamp-2">
                          <strong className="tone-jade">光明：</strong>
                          {vj.lightExpression} <strong className="tone-cinnabar ml-1">陰影：</strong>
                          {vj.shadowExpression}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB: 24 Elder Futhark Runes (Enriched with Rune Poem + Merkstave + Action) */}
          {libTab === "runes24" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredRunes.map((r) => (
                <div key={r.id} className="surface-elevated rounded-xl p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      #{r.index} {r.glyph} {r.nameEn} · {r.nameZh}
                    </strong>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${r.reversible ? "pill-gold" : "pill-jade"}`}>
                      {r.reversible ? "可逆 15 符" : "對稱不可逆 9 符"}
                    </span>
                  </div>
                  <div className="text-[10.5px] tone-indigo font-semibold">
                    {r.aett} · {r.element}象 · 本命半月 {r.solarRange}
                  </div>
                  <div className="text-[10.5px] italic text-[var(--text-muted)]">「{r.runePoem}」</div>
                  <p className="text-[11px] text-[var(--text-main)]/90 leading-relaxed">
                    <strong className="tone-jade">正位：</strong>
                    {r.uprightPlain}
                  </p>
                  <p className="text-[10.5px] text-[var(--text-muted)] leading-relaxed border-t border-[var(--border-subtle)]/60 pt-1">
                    <strong className={r.reversible ? "tone-cinnabar" : "tone-gold"}>
                      {r.reversible ? "逆位 (Merkstave)：" : "對稱提醒："}
                    </strong>
                    {r.merkstavePlain}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* TAB: Classical Books Interactive Bookshelf (10 Classical Canons, 590+ records!) */}
          {libTab === "canons" && (
            <div className="space-y-3.5 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["qiongtong", "《窮通寶鑑》120調候"],
                    ["sanming", "《三命通會》120論日時"],
                    ["ditiansui", "《滴天髓》10干"],
                    ["ziwei36", "《紫微全書》36古賦"],
                    ["qimen81", "《奇門統宗》81格"],
                    ["daliuren", "《大六壬指南》21條"],
                    ["zengshan", "《增刪卜易》16法"],
                    ["decans_stars", "占星36旬度＆15恆星"],
                    ["vedic9", "吠陀9星120年大運"],
                    ["genekeys", "基因天命64閘門"],
                  ] as const
                ).map(([bk, lbl]) => (
                  <button
                    key={bk}
                    type="button"
                    onClick={() => setCanonBook(bk)}
                    className={`px-2.5 py-1.5 rounded-xl font-bold cursor-pointer transition-all border ${
                      canonBook === bk
                        ? "pill-gold border-[var(--accent-gold)] shadow-2xs"
                        : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {(() => {
                const q = query.trim().toLowerCase();
                if (canonBook === "qiongtong") {
                  const rows = Object.values(QIONGTONG_120_DB).filter(
                    (r) => !q || r.key.includes(q) || r.classicalQuote.includes(q) || r.priorityStems.join("").includes(q),
                  );
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {rows.map((r) => (
                        <div key={r.key} className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif-editorial font-extrabold tone-cinnabar">
                              {r.dayMaster}生{r.monthBranch}月（{r.season}令）
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded pill-gold font-bold">
                              優先：{r.priorityStems.join("・")}
                            </span>
                          </div>
                          <p className="italic text-[var(--text-main)]">「{r.classicalQuote}」</p>
                          <p className="text-[10.5px] text-[var(--text-muted)]">{r.climateDiagnosis} · {r.tabooNote}</p>
                        </div>
                      ))}
                    </div>
                  );
                }
                if (canonBook === "sanming") {
                  const rows = Object.values(SANMING_RISHI_120_DB).filter(
                    (r) => !q || r.key.includes(q) || r.classicalPattern.includes(q) || r.classicalQuote.includes(q),
                  );
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {rows.map((r) => (
                        <div key={r.key} className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif-editorial font-extrabold tone-gold">
                              {r.dayStem}日{r.hourBranch}時 · {r.classicalPattern}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded pill-jade font-bold">{r.tier}</span>
                          </div>
                          <p className="italic text-[var(--text-main)]">「{r.classicalQuote}」</p>
                          <p className="text-[10.5px] text-[var(--text-muted)]">{r.lateLifeSummary}</p>
                        </div>
                      ))}
                    </div>
                  );
                }
                if (canonBook === "ditiansui") {
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {Object.values(DITIANSUI_10_STEMS_DB).map((d) => (
                        <div key={d.stem} className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1.5">
                          <div className="font-serif-editorial font-extrabold tone-indigo">
                            {d.stem}{d.element}（{d.yinYang}）· {d.title}
                          </div>
                          <p className="italic text-[var(--text-main)]">「{d.originalVerse}」</p>
                          <p className="text-[11px] text-[var(--text-muted)]">{d.modernTrait} ▸ {d.careerTalent}</p>
                        </div>
                      ))}
                    </div>
                  );
                }
                if (canonBook === "ziwei36") {
                  const rows = ZIWEI_CLASSICS_36_DB.filter(
                    (r) => !q || r.name.includes(q) || r.originalVerse.includes(q) || r.category.includes(q),
                  );
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {rows.map((r) => (
                        <div key={r.id} className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif-editorial font-extrabold text-[var(--text-main)]">{r.name}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded pill-gold font-bold">{r.category}</span>
                          </div>
                          <p className="italic text-[var(--text-main)]">「{r.originalVerse}」</p>
                          <p className="text-[10.5px] text-[var(--text-muted)]">{r.modernAdvice}（{r.sourceBook}）</p>
                        </div>
                      ))}
                    </div>
                  );
                }
                if (canonBook === "qimen81") {
                  const rows = Object.values(QIMEN_81_PATTERNS_DB).filter(
                    (r) => !q || r.key.includes(q) || r.patternName.includes(q) || r.classicalVerse.includes(q),
                  );
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {rows.map((r) => (
                        <div key={r.key} className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif-editorial font-extrabold tone-cinnabar">
                              天{r.heavenStem}＋地{r.earthStem} · {r.patternName}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded pill-indigo font-bold">{r.tier}</span>
                          </div>
                          <p className="italic text-[var(--text-main)]">「{r.classicalVerse}」</p>
                          <p className="text-[10.5px] text-[var(--text-muted)]">{r.modernDecision}</p>
                        </div>
                      ))}
                    </div>
                  );
                }
                if (canonBook === "daliuren") {
                  return (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {DALIUREN_12_GENERALS_DB.map((g) => (
                          <div key={g.name} className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-serif-editorial font-extrabold tone-gold">{g.name}（{g.element}）</span>
                              <span className="text-[10px] px-2 py-0.5 rounded pill-jade font-bold">{g.auspiciousness}</span>
                            </div>
                            <div className="text-[10.5px] tone-indigo font-semibold">{g.domain}</div>
                            <p className="text-[10.5px] text-[var(--text-muted)]">{g.classicalNote} ▸ {g.modernAdvice}</p>
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {DALIUREN_9_METHODS_DB.map((m) => (
                          <div key={m.id} className="surface-elevated rounded-xl p-2.5 space-y-0.5">
                            <div className="font-bold tone-cinnabar">{m.name}</div>
                            <div className="text-[10.5px] text-[var(--text-muted)]">{m.modernMeaning}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
                if (canonBook === "zengshan") {
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ZENGSHAN_BUYI_16_RULES.map((r) => (
                        <div key={r.id} className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                          <div className="font-bold tone-cinnabar">{r.sourceBook} · {r.title}</div>
                          <p className="italic text-[var(--text-main)]">「{r.quote}」</p>
                          <p className="text-[10.5px] text-[var(--text-muted)]">{r.plainGuide}</p>
                        </div>
                      ))}
                    </div>
                  );
                }
                if (canonBook === "decans_stars") {
                  return (
                    <div className="space-y-3">
                      <div className="font-bold tone-gold">✦ 15 顆中世紀《Picatrix》貝赫尼亞皇家恆星</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {BEHENIAN_FIXED_STARS_15_DB.map((s) => (
                          <div key={s.id} className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-[var(--text-main)]">{s.nameZh} ({s.nameEn})</span>
                              <span className="font-mono text-[10px] tone-gold">{s.longitudeDeg}°</span>
                            </div>
                            <div className="text-[10.5px] tone-cinnabar font-semibold">{s.classicalBlessing}</div>
                            <p className="text-[10.5px] text-[var(--text-muted)]">{s.modernGuidance}（聖石：{s.picatrixStone}）</p>
                          </div>
                        ))}
                      </div>
                      <div className="font-bold tone-indigo pt-1">✦ 36 黃道十度區間（Decans × 塔羅共振）</div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {ZODIAC_DECANS_36_DB.map((d) => (
                          <div key={d.index} className="surface-elevated rounded-xl p-2.5 space-y-0.5">
                            <div className="font-bold">{d.signZh}第{d.decanNum}旬 · {d.titleZh}</div>
                            <div className="text-[10px] tone-cinnabar font-semibold">{d.chaldeanRulerZh} · {d.tarotCardZh}</div>
                            <div className="text-[10px] text-[var(--text-muted)]">{d.modernTrait}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
                if (canonBook === "vedic9") {
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {VIMSHOTTARI_9_DASHAS_DB.map((v) => (
                        <div key={v.id} className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-serif-editorial font-extrabold tone-indigo">{v.nameZh} ({v.sanskrit})</span>
                            <span className="text-[10px] px-2 py-0.5 rounded pill-gold font-bold">{v.years} 年週期</span>
                          </div>
                          <div className="font-semibold text-[var(--text-main)]">{v.coreTheme}</div>
                          <p className="text-[10.5px] text-[var(--text-muted)]">{v.careerWealth}</p>
                        </div>
                      ))}
                    </div>
                  );
                }
                const gks = Object.values(GENE_KEYS_64_DB).filter(
                  (g) => !q || String(g.gate) === q || g.hexagramZh.includes(q) || g.giftZh.toLowerCase().includes(q) || g.shadowZh.toLowerCase().includes(q),
                );
                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {gks.map((g) => (
                      <div key={g.gate} className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                        <div className="font-bold tone-jade">
                          第 {g.gate} 閘門（{g.hexagramZh}卦）：{g.shadowZh.split("（")[0]} → {g.giftZh.split("（")[0]} → {g.siddhiZh.split("（")[0]}
                        </div>
                        <p className="text-[10.5px] text-[var(--text-muted)]">{g.upgradePractice}</p>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB: Hybrid IndexedDB Local Vault Manager & 22-Skill Registry */}
          {libTab === "vault" && (
            <div className="space-y-4 text-xs">
              <div className="antique-frame rounded-2xl p-4 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-serif-editorial font-bold text-sm flex items-center gap-1.5 tone-cinnabar">
                      <Database className="w-4 h-4" />
                      本機雙軌資料庫管理中心（Vault v3.0 · IndexedDB ＋ 本機鏡像）
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      所有命造檔案、塔羅覺察筆記、盧恩、六爻、問事紀錄與十脈排盤快取皆 100% 離線儲存於您的裝置，支援跨分頁同步與完整性校驗備份。
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-bold ${
                        vaultHealth?.idbAvailable ? "pill-jade" : "pill-gold"
                      }`}
                    >
                      {vaultHealth?.idbAvailable ? "IndexedDB 雙軌啟用" : "本機鏡像模式"}
                    </span>
                    <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                      鏡像 {vaultStats?.totalKB || "0.0"} KB
                    </span>
                  </div>
                </div>

                {/* Quota & Engine Health Strip */}
                <div className="surface-elevated rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <HardDrive className="w-3.5 h-3.5 tone-indigo shrink-0" />
                    <span>
                      十脈排盤快取：<strong className="tone-indigo font-mono">{vaultHealth?.cachedChartsCount ?? 0}</strong> 份
                    </span>
                    <span>·</span>
                    <span>
                      統一占卜日誌：<strong className="tone-gold font-mono">{vaultHealth?.divinationLogsCount ?? divinationLogs.length}</strong> 筆
                    </span>
                    {vaultHealth?.estimatedUsageMB && vaultHealth?.estimatedQuotaMB && (
                      <>
                        <span>·</span>
                        <span className="text-[var(--text-muted)]">
                          瀏覽器空間 {vaultHealth.estimatedUsageMB} MB / {vaultHealth.estimatedQuotaMB} MB
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleClearCache}
                    className="text-[11px] px-2.5 py-1 rounded-lg surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    清理排盤快取
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                  {[
                    ["已存命造", vaultStats?.savedProfiles ?? 0],
                    ["塔羅紀錄", vaultStats?.tarotRecords ?? 0],
                    ["盧恩紀錄", vaultStats?.runesRecords ?? 0],
                    ["六爻紀錄", vaultStats?.liuyaoRecords ?? 0],
                    ["問事提問", vaultStats?.consultRecords ?? 0],
                  ].map(([lbl, cnt]) => (
                    <div key={lbl as string} className="surface-elevated rounded-xl p-2.5">
                      <div className="text-[10px] text-[var(--text-muted)]">{lbl}</div>
                      <div className="font-mono text-base font-extrabold tone-gold mt-0.5">{cnt}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleExportVault}
                    className="px-3 py-1.5 rounded-xl btn-imperial font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    匯出 v3 完整備份 (JSON)
                  </button>
                  <button
                    type="button"
                    onClick={handleExportMarkdownJournal}
                    className="px-3 py-1.5 rounded-xl pill-indigo font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    匯出占卜日誌 (.md)
                  </button>
                  <div className="inline-flex items-center rounded-xl surface-elevated p-0.5 border border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => setImportMode("merge")}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer ${
                        importMode === "merge" ? "pill-jade" : "text-[var(--text-muted)]"
                      }`}
                    >
                      合併匯入
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportMode("overwrite")}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer ${
                        importMode === "overwrite" ? "pill-gold" : "text-[var(--text-muted)]"
                      }`}
                    >
                      覆蓋還原
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl pill-jade font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    選擇備份檔匯入
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportVaultFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={handleClearVault}
                    className="px-3 py-1.5 rounded-xl pill-cinnabar font-bold flex items-center gap-1.5 cursor-pointer ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    清空本機記憶
                  </button>
                </div>

                {vaultFeedback && (
                  <div className="rounded-xl px-3 py-2 pill-jade font-semibold">{vaultFeedback}</div>
                )}
              </div>

              {/* Unified Cross-System Divination Journal Browser (Powered by IndexedDB) */}
              <div className="surface-elevated rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-serif-editorial font-bold text-sm tone-indigo">
                    跨系統占卜與問事統一檢索庫（IndexedDB 即時索引）
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {(
                      [
                        ["all", "全部"],
                        ["tarot", "塔羅"],
                        ["runes", "盧恩"],
                        ["liuyao", "六爻"],
                        ["consult", "問事"],
                      ] as const
                    ).map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setLogKindFilter(k)}
                        className={`px-2 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer ${
                          logKindFilter === k ? "btn-imperial" : "surface-card text-[var(--text-muted)]"
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    placeholder="搜尋歷史提問、牌名、卦名或個人覺察筆記…"
                    className="w-full rounded-xl pl-8 pr-3 py-2 text-xs surface-card border border-[var(--border-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
                  />
                </div>

                {divinationLogs.length === 0 ? (
                  <div className="surface-card rounded-xl py-5 px-4 text-center text-[11px] text-[var(--text-muted)]">
                    目前尚無符合條件的占卜紀錄；每次進行塔羅、盧恩、六爻或一對一問事後皆會自動歸檔於此（最多保留各 24 筆）。
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {divinationLogs.map((item) => {
                      const pill =
                        item.kind === "tarot"
                          ? "pill-cinnabar"
                          : item.kind === "runes"
                          ? "pill-indigo"
                          : item.kind === "liuyao"
                          ? "pill-gold"
                          : "pill-jade";
                      const badgeTxt =
                        item.kind === "tarot"
                          ? "塔羅"
                          : item.kind === "runes"
                          ? "盧恩"
                          : item.kind === "liuyao"
                          ? "六爻"
                          : "問事";
                      return (
                        <div
                          key={item.id}
                          className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${pill}`}>
                                {badgeTxt}
                              </span>
                              <span className="font-bold truncate">{item.title}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[10px] font-mono text-[var(--text-muted)]">{item.createdAt}</span>
                              {item.kind !== "consult" && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteLogItem(item)}
                                  className="text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)] cursor-pointer"
                                  title="刪除此筆紀錄"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="text-[11px] text-[var(--text-main)]/92 font-medium">
                            問：{item.question}
                          </div>
                          {item.summary && (
                            <div className="text-[10.5px] text-[var(--text-muted)] line-clamp-2">
                              {item.summary}
                            </div>
                          )}
                          {item.note && (
                            <div className="text-[10.5px] px-2.5 py-1 rounded-lg surface-elevated tone-gold">
                              ✎ 覺察筆記：{item.note}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Curated Knowledge Tables Summary (All Classical Databases) */}
              <div className="surface-elevated rounded-2xl p-4 space-y-2.5">
                <div className="font-serif-editorial font-bold text-sm tone-gold flex items-center justify-between flex-wrap gap-2">
                  <span>
                    內建 {kbStats.tables.length} 座結構化典籍資料庫總覽（{kbStats.totalRecords.toLocaleString()} 筆條目 ＋ {kbStats.kangxiCharCount.toLocaleString()}+ 康熙實查字）
                  </span>
                  <span className="text-[10.5px] font-mono text-[var(--text-muted)]">
                    {KB_MANIFEST.dbFileCount} 模組 · {KB_MANIFEST.totalKb} KB · 同步 {GITHUB_CATALOG_SYNCED_AT.slice(0, 10)}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {kbStats.tables.map((tb) => (
                    <div key={tb.key} className="surface-card rounded-xl p-2.5 space-y-0.5">
                      <div className="text-[10px] text-[var(--text-muted)]">{tb.domain}</div>
                      <div className="font-bold truncate" title={tb.label}>{tb.label}</div>
                      <div className="font-mono text-xs font-extrabold tone-cinnabar">{tb.count} 筆</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Automated GitHub Metaphysics Research Catalog (Synced via npm run kb:sync) */}
              <div className="surface-elevated rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="font-serif-editorial font-bold text-sm tone-jade">
                    自動化 GitHub 命理開源專案研究庫（{VERIFIED_GITHUB_REPOS.length} 個實測核心專案 · 累計 ★{GITHUB_CURATED_TOTAL_STARS.toLocaleString()}）
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full pill-jade font-bold">
                    npm run kb:sync 自動同步
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {VERIFIED_GITHUB_REPOS.map((r) => (
                    <a
                      key={r.repo}
                      href={r.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="surface-card rounded-xl p-2.5 space-y-1 border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] transition-colors block"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-extrabold text-[var(--text-main)] truncate">
                          {r.repo}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded pill-gold font-bold shrink-0">
                          ★{r.stars.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-[10.5px] font-semibold tone-indigo">
                        {r.domain} · 典籍：{r.books.join("／")}
                      </div>
                      {r.description && (
                        <div className="text-[10.5px] text-[var(--text-muted)] line-clamp-1">
                          {r.description}
                        </div>
                      )}
                      <div className="text-[9.5px] font-mono text-[var(--text-muted)]">
                        {r.language} · {r.license} · 更新 {r.pushedAt}
                      </div>
                    </a>
                  ))}
                </div>

                {DISCOVERED_GITHUB_REPOS.length > 0 && (
                  <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
                    <div className="text-[11px] font-bold text-[var(--text-muted)]">
                      ✦ 自動探索最新高星候選專案（待持續研讀擴充，共 {DISCOVERED_GITHUB_REPOS.length} 個）：
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {DISCOVERED_GITHUB_REPOS.map((d) => (
                        <a
                          key={d.repo}
                          href={d.htmlUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10.5px] font-mono px-2 py-1 rounded-lg surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--text-main)]"
                          title={d.description}
                        >
                          {d.repo} <span className="tone-gold font-bold">★{d.stars}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 20 Integrated Skills Registry */}
              <div className="surface-elevated rounded-2xl p-4 space-y-2.5">
                <div className="font-serif-editorial font-bold text-sm tone-indigo">
                  已收錄 {kbStats.skillCount} 套東西方命理典籍與推演脈絡總覽
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {INTEGRATED_SKILLS_REGISTRY.map((sk) => (
                    <div key={sk.id} className="surface-card rounded-xl p-2.5 space-y-0.5 border border-[var(--border-subtle)]">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-bold flex items-center gap-1 truncate">
                          <CheckCircle2 className="w-3 h-3 tone-jade shrink-0" />
                          {sk.domain} · {sk.version}
                        </span>
                        <span className="text-[9.5px] px-1.5 py-0.5 rounded surface-elevated text-[var(--text-muted)] shrink-0">
                          {sk.camp}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-main)]/92 leading-snug">{sk.label}</div>
                      <div className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                        來源：{sk.sourceRepo} ({sk.engineFile})
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

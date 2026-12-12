---
name: mingli-unified
description: >-
  MingLi Studio (天機玄樞) unified full-stack metaphysics engineering & product skill (v3.0.0).
  Covers 10 East-West systems (BaZi Nine Classics + 60 Jiazi + 120 Qiongtong + 120 Sanming Rishi,
  Zi Wei Dou Shu via iztro + 36 Classical Verses, Kangxi 5-Grid Nameology, Qimen Dunjia 81 Patterns,
  Xuan Kong Flying Stars & BaZhai Feng Shui, Da Liu Ren 12 Generals + Jingfang LiuYao + Meihua Yishu,
  NASA VSOP87 Western Astrology + 36 Decans + 15 Behenian Stars + Live Transits, Human Design + 64 Gene Keys,
  Vedic Jyotish 27 Nakshatra + 9 Vimshottari Dasha, 78-Card Rider-Waite-Smith Tarot v7.8 with 3-Axis Pictorial
  Interaction & 3D Kabbalah Tree of Life, and 24 Elder Futhark Runes + Bindrune & Crystal Studio).
  Enforces deterministic engine-first calculation, 6x10 cross-system verification, candid balanced commentary,
  dual-audience (Mass Explorer + Pro Practitioner Workbench) UI/UX, 3-tier mineral tag system, and automated
  engine regression + KB integrity checks.
metadata:
  version: "3.0.0"
---

# MingLi Unified Skill v3.0.0 (天機玄樞・東西十脈全能命理架構指南)

## 1. Core Product & Engineering Principles

1. **Deterministic Calculation First**: Never hand-calculate pillars, solar terms, Zi Wei stars, planetary longitudes, LiuYao NaJia, or Tarot spreads in prose. Always execute the deterministic TypeScript engines (`src/lib/engines/*`, 21 modules) or REST APIs (`/api/analyze`, `/api/tarot`, `/api/liuyao`, `/api/compat-timing`, `/api/consult`, `/api/kb`, `/api/checkout`).
2. **Single Source of Truth for Knowledge Bases**:
   - All classical databases live in `src/lib/data/` (42 files / 40 audited canon modules, `1,225+ KB`) and are audited via `npm run kb:audit` (`scripts/sync-knowledge-db.mjs --audit-only`) and synced live from GitHub via `npm run kb:sync` (60 curated live repos, ★61,014+).
   - Never cite dead/404 GitHub repositories; only cite repos verified live in `githubResearchCatalog.generated.ts`.
   - `unifiedKnowledgeRegistry.ts` must stay synchronized with `kbManifest.generated.ts`.
3. **Candid, Balanced, Actionable Editorial Voice**:
   - Every major verdict presents **明牌優勢（好） × 結構硬傷（壞） × 客觀直斷結論** with 48-hour / weekly concrete actions.
   - Maintain a warm, authoritative human editorial voice; never inject robotic labels like `"AI 推薦"` or `"演算法演算"` in user-facing copy.
   - Ethical boundaries: never predict death, never induce fear, never replace user agency.
4. **Domain Purity Guardrails**:
   - **Tarot (`tarot78DB.ts` & `tarotEngine.ts`)**: Strictly pure Rider-Waite-Smith psychological/archetypal/life meanings (`A.E. Waite 1910 Pictorial Key` `classicalEssence` on all 78 cards). ZERO misplaced financial/investing jargon (`投資倉位`, `現金流`, `抄底`, `滿倉`, `黑天鵝`, `高槓桿`, `下單`, etc.) — automatically enforced by `npm run kb:audit`.
   - **Tarot 4-Tier Non-Conflicting Lineage**:
     - Tier 1 (All 10 spreads): 1910 Waite *Pictorial Key* + Golden Dawn single-card astrology/Decans/Kabbalah.
     - Tier 2 (Multi-card spreads): 1909 Pamela Colman Smith verified 3-axis Pictorial Interaction (`gaze × bodyFacing × itemSide`, split-vector, item handoff, 180° reversal mirroring).
     - Tier 3 (Strictly 3 geometric spreads only): Golden Dawn *Book T* Elemental Dignities (`three_time`, `simple_cross`, `choice_two`).
     - Tier 4 (Independent modern balance): Whole-spread missing elements (Pollack/Greer/Wen), Jungian Light/Shadow archetypes, 1–10 numerology, and isolated East-West Five-Element reference.
     - Decision weight guardrails: Main Spread `>= 85%`, Hidden Shadow/Quintessence `<= 15%`, Clarifiers strictly `<= 1` per reading.
5. **Dual-Audience Experience (大眾探索 × 專業命理師工作台)**:
   - Support seamless switching between **白話探索模式（Explorer）** (conclusion-first, plain language, actionable checklists, shareable cards) and **專業命理師模式（Pro Workbench）** (full classical citations, raw structural parameters, client CRM tagging/notes, Markdown/JSON/branded print report exports).
   - Always surface consistent **Time-Precision Degradation Notices** (`unknownTime: true`) across BaZi, Zi Wei, Natal Chart, Human Design, and Cross-Verification whenever birth hour is unknown.

## 2. Design System Standards (宣紙墨韻 × 墨玉金箋)

- **Dual Theme Fidelity**: Every surface, border, and pigment must pass contrast checks in both Day (`宣紙墨韻`, `#f4ecdc` / `#fcf8ef`) and Night (`.theme-ink 墨玉金箋`, `#13110e` / `#1b1814`).
- **3-Tier Mineral Tag System (`src/app/globals.css`)**:
  - `.tag-verdict` + `.pill-*`: Headline status bookmark with `2.5px` left mineral pigment spine.
  - `.tag-slip`: Crisp `6px` Song/Ming book-slip chip for `#keywords`, ShenSha, citations, and audit chips.
  - `.tag-metric`: `tabular-nums` precision score badge (`71/100`, `92分`, `78%`).
- **Editorial Reading Typography**:
  - Use `.editorial-prose` (`~14.3px`, `line-height: 1.96`) for analysis paragraphs and `.editorial-callout` (`.callout-jade` / `.callout-cinnabar` / `.callout-gold` / `.callout-indigo`) for structured Pros/Cons/Verdict/SOP annotations.
  - Upright Classical Chinese serif typography (`blockquote` never italic).

## 3. API Endpoints & Verification Commands

- **REST APIs**:
  - `POST /api/analyze` — Unified 10-System Analysis (`bazi`, `ziwei`, `nameology`, `natalChart` + live transits, `humanDesign`, `qimen`, `fengShui`, `vedic`, `numerology`, `runes`, `tarot`, `crossVerification` 6×10 matrix, `personalProfile` 6 topics, `masterSynthesis`).
  - `POST /api/tarot` — 78-card RWS cryptographic/physical spread reading with 4-tier lineage + 3-axis pictorial interaction.
  - `POST /api/liuyao` — Jingfang Eight Palaces NaJia LiuYao (`coins` / `numbers` / `time`).
  - `POST /api/compat-timing` — Dual BaZi compatibility & 7-day personalized auspicious timing.
  - `POST /api/consult` — Chart-grounded 1-on-1 consultation endpoint.
  - `GET /api/kb` — Server-side unified knowledge base search (`?q=...&limit=...`) and manifest/stats endpoint.
  - `POST /api/checkout` — Commercial tier activation (`free` / `pro` / `master`) for Stripe / ECPay / Binance Pay.
- **Required Verification Pipeline Before Every Release (Node.js >= 22.0.0)**:
  1. `npm run verify` — Runs `kb:audit` (40 classical DBs + Tarot zero-finance-jargon) + `test:engines` (16/16 deterministic regression tests) + `tsc --noEmit`.
  2. `npm run build` — Next.js production build & route bundle verification (automated via `.github/workflows/ci.yml`).
  4. Headless Chrome live screenshot verification (Day & Night modes) before pushing to `origin/main`.

# AGENTS.md — AI Coding Assistant & Contributor Guide

This repository (`mingli-studio` / 天機玄樞) is a deterministic, zero-external-DB metaphysics & astrology web platform built with **Next.js 15 (App Router)**, **React 19**, **TypeScript 5.8 (strict)**, and **Tailwind CSS v4**.

## 1. Environment & Verification Commands
- **Required Runtime**: **Node.js >= 22.0.0** (needed for native TypeScript stripping in `scripts/test-engines.mjs` and `@tailwindcss/oxide`).
- **Mandatory Pre-Push Gate**: Always run both commands and confirm 100% pass before committing:
  ```bash
  npm run verify   # Runs kb:audit -> test:engines (16/16) -> tsc --noEmit
  npm run build    # Production Next.js build & route bundle verification
  ```
- **Weekly KB Sync**: `npm run kb:sync` (requires `GITHUB_TOKEN` or `gh auth`) regenerates `src/lib/data/githubResearchCatalog.generated.ts` and `src/lib/data/kbManifest.generated.ts`. Never hand-edit `*.generated.ts`.

## 2. Architecture Invariants (Do Not Break)
1. **Deterministic Engines Only**: All calculations in `src/lib/engines/` must remain pure, reproducible, and free of network calls or random non-seeded drift (except explicit interactive divination draws in Tarot/Runes/LiuYao).
2. **Keep Heavy DBs Off Initial Client Bundles**:
   - `src/lib/data/` holds 42 classical databases (~1.26 MB).
   - Prefer server-side computation inside `/api/analyze` or `/api/kb` instead of importing large DB files directly in `"use client"` components.
   - Heavy secondary UI tabs, studios, and modals MUST be loaded via `next/dynamic(..., { ssr: false })`.
3. **No Financial/Investment Jargon in Classical Readings**: `scripts/test-engines.mjs` actively asserts zero boilerplate, zero double punctuation (`。。`), and zero financial jargon in Tarot classical readings.
4. **Local-First Privacy**: User birth profiles, divination logs, and analysis caches live in `src/lib/storage.ts` + `src/lib/vaultDB.ts` (IndexedDB + localStorage mirror with FNV-1a checksum backup/restore). Never persist personal birth inputs on the server.
5. **Dual Theme Visual Integrity**: All UI components must use CSS custom properties (`--bg-page`, `--bg-card`, `--text-main`, `--accent-gold`, `--accent-cinnabar`, etc.) defined in `src/app/globals.css` so both **宣紙墨韻 (light)** and **墨玉金箋 (`.theme-ink` dark)** maintain WCAG AA/AAA contrast.

## 3. Where to Make Changes
- **Add / Modify Calculation Logic**: `src/lib/engines/<system>Engine.ts` → wire into `multiSystemEngine.ts` if cross-system → add regression assertion in `scripts/test-engines.mjs`.
- **Add / Modify Classical Canon Data**: `src/lib/data/<domain>DB.ts` → register in `src/lib/data/unifiedKnowledgeRegistry.ts` → verify counts in `scripts/sync-knowledge-db.mjs` (`npm run kb:audit`).
- **Add / Modify UI Panels**: `src/components/panels/` (split sub-tabs/modals into subdirectories and lazy-load via `next/dynamic`).
- **API Endpoints**: `src/app/api/<route>/route.ts` — always validate inputs (return `400` on invalid payload) and set `AbortSignal.timeout(...)` on any external `fetch`.

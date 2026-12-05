---
name: mingli-unified
description: >-
  Unified engineered Chinese & multi-system metaphysics (命理) skill integrating
  BaZi Nine Classics (jinchenma94/bazi-skill), Cross-System Verification (weizeW/mingli-skills),
  True Solar Time / Fortune K-Line / Compatibility / Auspicious Timing (xuemian168/bazi-skill),
  Zi Wei Dou Shu with iztro Empty Palace Borrowing & Hua Ji Chong (learnwithu/mingli-master),
  and Jingfang Eight Palaces NaJia LiuYao (baiyanwu/liuyao-skill).
metadata:
  version: "1.0.0"
---

# MingLi Unified Skill (天機玄樞工程化命理架構)

## Core Engineering Principles

1. **Deterministic Calculation First**: Never hand-calculate pillars, solar terms, Zi Wei stars, or LiuYao NaJia branches in LLM text. Always call the deterministic TypeScript engines (`src/lib/engines/*`) or REST APIs (`/api/analyze`, `/api/liuyao`, `/api/compat-timing`).
2. **Traceable Evidence Chains**: Every interpretation must cite its exact structural basis (e.g., `[八字·子平真詮] 月支藏干`, `[紫微·iztro] 官祿宮三方四正`, `[六爻·京房八宮] 世爻旬空`).
3. **Cross-System Verification (`weizeW/mingli-skills`)**: Classify every life dimension transparently into `強共識信號` (Strong Consensus), `弱信號` (Weak Signal), or `矛盾信號` (Divergent Signal).
4. **Ethical Boundaries (`learnwithu/mingli-master`)**: Never predict death, never induce fear, never replace user agency—charts map probability tendencies, actions shape reality.

## API Endpoints (Vercel Serverless Ready)

- `POST /api/analyze` — Unified BaZi + True Solar Time + 45-year Fortune K-Line JSON + Zi Wei Dou Shu (`iztro`) + Western Astrology + Qimen Dunjia + 5-Dimension Cross-System Verification Matrix.
- `POST /api/liuyao` — Jingfang Eight Palaces NaJia LiuYao (`coins` / `numbers` / `time`).
- `POST /api/compat-timing` — Dual BaZi Compatibility (`action: "compatibility"`) and Personalized Auspicious Days/Hours (`action: "timing"`).

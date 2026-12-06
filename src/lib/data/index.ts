/**
 * MingLi Studio — Single Source of Truth Knowledge Base Domain Barrel
 *
 * Central entry point for all classical databases, verified GitHub research catalog,
 * and offline-audited manifest metrics. Import from `@/lib/data` when referencing
 * cross-domain canon registries or manifest counters.
 */

export { KB_MANIFEST } from "./kbManifest.generated";
export {
  GITHUB_CATALOG_SYNCED_AT,
  GITHUB_CURATED_TOTAL_STARS,
  VERIFIED_GITHUB_REPOS,
  DISCOVERED_GITHUB_REPOS,
  type VerifiedGitHubRepo,
  type DiscoveredGitHubRepo,
} from "./githubResearchCatalog.generated";

export {
  INTEGRATED_SKILLS_REGISTRY,
  INTEGRATED_SKILL_LABELS,
  getKnowledgeBaseStats,
  searchUnifiedKnowledge,
  type KnowledgeBaseStats,
  type UnifiedSearchHit,
} from "./unifiedKnowledgeRegistry";

// Domain Exports
export { TAROT_78_DECK, MAJOR_ARCANA, getTarotArtworkPath, TAROT_CARD_BACK_IMG } from "./tarot78DB";
export { TAROT_78_VISUAL_JUNG_DB, analyzeSpreadVisualAndArchetypes } from "./tarotVisualJungDB";
export { RWS_PICTORIAL_78_DB, getCardPictorialMeta, analyzePictorialInteractions } from "./tarotPictorialInteractionDB";
export { QIONGTONG_120_DB, DITIANSUI_10_STEMS_DB, auditQiongtongAndDitiansui } from "./baziQiongtongDitiansuiDB";
export { SANMING_RISHI_120_DB, lookupSanmingRishi } from "./sanmingRishi120DB";
export { ZIWEI_CLASSICS_36_DB, matchZiWeiClassicalVerses } from "./ziweiClassicsCanonDB";
export {
  TEN_STEM_SIHUA_TABLE,
  ZIWEI_SIHUA_48_DB,
  computeZiWeiFlyingSiHua,
} from "./ziweiSiHuaFeiXingDB";
export {
  ZIWEI_STAR_DOMAIN_DB,
  ZIWEI_DUAL_STAR_COMBOS,
  formatZiWeiPalaceName,
  findZiWeiPalace,
  explainBrightnessPlain,
  getStarContextualReading,
  matchDualStarCombo,
  synthesizePalaceReading,
  buildZiWeiSixDomains,
} from "./ziweiSynthesisDB";
export {
  ZIWEI_STAR_SIX_ARENAS_DB,
  buildZiWeiSixDomainsV2,
} from "./ziweiSixDomainsDB";
export {
  ZIWEI_STAR_OTHER_SIX_DB,
  getPureStarInPalaceReading,
  describeAuxStarInPalace,
  getPalacePureStrengthWatchout,
} from "./ziweiTwelvePalacesDB";
export {
  BAZI_SHENSHA_40_DB,
  BAZI_SHENSHA_24_DB,
  lookupBaziShenShaCanon,
  getShenShaPillarGuidance,
} from "./baziShenShaCanonDB";
export { ZODIAC_DECANS_36_DB, BEHENIAN_FIXED_STARS_15_DB, analyzeAstroClassics } from "./astroClassicsCanonDB";
export { evaluateClassicalAstroDignities } from "./astroDignitySectDB";
export {
  CHART_RULER_HOUSE_DESC,
  describeArabicLotDetailed,
  describeMarsStressPattern,
} from "./astroLotsAndHousesDB";
export { computeIChingFourTransforms } from "./ichingTransformDB";
export { analyzeHumanDesignStructure } from "./humanDesignBridgingDB";
export { QIMEN_81_PATTERNS_DB, lookupQimen81Pattern } from "./qimen81PatternsDB";
export {
  QIMEN_DOORS_CANON,
  QIMEN_STARS_CANON,
  QIMEN_DEITIES_CANON,
  auditQimenPalaceConditions,
  evaluateQimenHostGuestRelation,
} from "./qimenCanonDeepDB";
export {
  PERIOD9_24_MOUNTAIN_DB,
  calculateMonthlyFlyingStar,
  evaluateAnnualMonthlyCombo,
  evaluateFengShuiDegree,
  buildSixRoomFengShuiGuide,
} from "./fengShuiXuanKongDB";
export { DALIUREN_12_GENERALS_DB, DALIUREN_9_METHODS_DB } from "./daliurenCanonDB";
export { VIMSHOTTARI_9_DASHAS_DB } from "./vedicDasha9DB";
export { GENE_KEYS_64_DB, lookupGeneKey } from "./geneKeys64DB";

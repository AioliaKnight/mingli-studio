import { NextResponse } from "next/server";
import {
  getKnowledgeBaseStats,
  INTEGRATED_SKILLS_REGISTRY,
  searchUnifiedKnowledge,
} from "@/lib/data/unifiedKnowledgeRegistry";
import { KB_MANIFEST } from "@/lib/data/kbManifest.generated";

/**
 * Server-Side Unified Knowledge Base API
 * - GET /api/kb            -> Returns KB manifest, domain statistics, and registered skill lineages
 * - GET /api/kb?q=紫微&limit=20 -> Full-text search across all classical DBs without shipping 1MB+ DBs to clients
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") || "").trim();
    const rawLimit = Number(searchParams.get("limit") || "20");
    const limit = Number.isFinite(rawLimit) ? Math.min(50, Math.max(1, Math.floor(rawLimit))) : 20;

    if (query) {
      const hits = searchUnifiedKnowledge(query, limit);
      return NextResponse.json(
        {
          query,
          count: hits.length,
          hits,
        },
        {
          headers: {
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        }
      );
    }

    const stats = getKnowledgeBaseStats();
    return NextResponse.json(
      {
        manifest: KB_MANIFEST,
        stats,
        skillsCount: INTEGRATED_SKILLS_REGISTRY.length,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "典籍資料庫查詢異常" },
      { status: 500 }
    );
  }
}

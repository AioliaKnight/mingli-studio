import { NextResponse } from "next/server";
import { drawTarotSpread, type DrawTarotInput } from "@/lib/engines/tarotEngine";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<DrawTarotInput>;
    const result = drawTarotSpread({
      spreadId: body.spreadId || "three_time",
      question: body.question || "請指引我近期局勢與最佳行動方向",
      deckMode: body.deckMode === "major22" ? "major22" : "full78",
      allowReversed: body.allowReversed !== false,
      userXiYong: Array.isArray(body.userXiYong) ? body.userXiYong : undefined,
      seed: typeof body.seed === "string" && body.seed.trim() ? body.seed.trim() : undefined,
      timeFactor:
        body.timeFactor === "morning" ||
        body.timeFactor === "afternoon" ||
        body.timeFactor === "night"
          ? body.timeFactor
          : undefined,
      manualCards: Array.isArray(body.manualCards) ? body.manualCards : undefined,
      drawSource: body.drawSource === "physical_deck" || body.drawSource === "digital_fan" ? body.drawSource : undefined,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "塔羅抽牌失敗" },
      { status: 500 }
    );
  }
}

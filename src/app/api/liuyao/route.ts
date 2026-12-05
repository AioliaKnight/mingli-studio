import { NextResponse } from "next/server";
import { calculateLiuYao, type LiuYaoInput } from "@/lib/engines/liuyaoEngine";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<LiuYaoInput>;
    const method = body.method === "coins" || body.method === "numbers" ? body.method : "time";
    const result = calculateLiuYao({
      question: body.question || "問近期運勢與關鍵決策",
      method,
      coinSums: body.coinSums,
      numbers: body.numbers,
      castDate: body.castDate,
    });
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "六爻排卦失敗";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

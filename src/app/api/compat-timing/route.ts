import { NextResponse } from "next/server";
import { calculateAuspiciousDays, calculateCompatibility } from "@/lib/engines/multiSystemEngine";
import type { BirthInput, ElementName } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (body.action === "compatibility") {
      const a = body.personA as BirthInput;
      const b = body.personB as BirthInput;
      if (!a?.date || !b?.date) {
        return NextResponse.json({ error: "請提供雙方出生日期與時間" }, { status: 400 });
      }
      return NextResponse.json(calculateCompatibility(a, b));
    }

    if (body.action === "timing") {
      const startDate = body.startDate || new Date().toISOString().slice(0, 10);
      const xiYong = (body.xiYong || ["木", "火"]) as ElementName[];
      const jiShen = (body.jiShen || ["金", "水"]) as ElementName[];
      const days = Math.min(14, Math.max(3, Number(body.days) || 7));
      return NextResponse.json({
        days: calculateAuspiciousDays(startDate, xiYong, jiShen, days),
      });
    }

    return NextResponse.json({ error: "Invalid action (use compatibility or timing)" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "計算失敗";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

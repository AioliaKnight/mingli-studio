import { NextResponse } from "next/server";
import { runUnifiedAnalysis } from "@/lib/engines/multiSystemEngine";
import type { BirthInput } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<BirthInput>;
    if (!body.date || !body.time) {
      return NextResponse.json(
        { error: "請提供有效的出生日期 (YYYY-MM-DD) 與時間 (HH:mm)" },
        { status: 400 }
      );
    }

    const result = runUnifiedAnalysis({
      name: body.name || "緣主",
      formerName: body.formerName || "",
      calendarType: body.calendarType === "lunar" ? "lunar" : "solar",
      isLeapMonth: Boolean(body.isLeapMonth),
      unknownTime: Boolean(body.unknownTime),
      date: body.date,
      time: body.time,
      gender: body.gender === "female" ? "female" : "male",
      city: body.city || "台北",
      longitude: typeof body.longitude === "number" ? body.longitude : 121.56,
      latitude: typeof body.latitude === "number" ? body.latitude : 25.03,
      timezoneOffset: typeof body.timezoneOffset === "number" ? body.timezoneOffset : 8,
      targetYear: typeof body.targetYear === "number" ? body.targetYear : new Date().getFullYear(),
    });

    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "排盤計算失敗";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

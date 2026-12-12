import { NextResponse } from "next/server";
import { runUnifiedAnalysis } from "@/lib/engines/multiSystemEngine";
import type { BirthInput } from "@/lib/types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<BirthInput>;
    if (!body.date || !body.time || !DATE_RE.test(body.date) || !TIME_RE.test(body.time)) {
      return NextResponse.json(
        { error: "請提供有效的出生日期 (YYYY-MM-DD) 與時間 (HH:mm)" },
        { status: 400 }
      );
    }

    const [y, m, d] = body.date.split("-").map(Number);
    const [hh, mm] = body.time.split(":").map(Number);
    if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31 || hh < 0 || hh > 23 || mm < 0 || mm > 59) {
      return NextResponse.json(
        { error: "出生日期或時間數值超出有效範圍" },
        { status: 400 }
      );
    }

    const targetYear =
      typeof body.targetYear === "number" && body.targetYear >= 1900 && body.targetYear <= 2150
        ? Math.floor(body.targetYear)
        : new Date().getFullYear();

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
      targetYear,
    });

    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "排盤計算失敗";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

import * as Astronomy from "astronomy-engine";
import type { BirthInput, NatalAspect, NatalChartResult, NatalPlanetPosition } from "../types";

const ZODIAC_SIGNS: { name: string; symbol: string; element: "火" | "土" | "風" | "水" }[] = [
  { name: "牡羊座", symbol: "♈", element: "火" },
  { name: "金牛座", symbol: "♉", element: "土" },
  { name: "雙子座", symbol: "♊", element: "風" },
  { name: "巨蟹座", symbol: "♋", element: "水" },
  { name: "獅子座", symbol: "♌", element: "火" },
  { name: "處女座", symbol: "♍", element: "土" },
  { name: "天秤座", symbol: "♎", element: "風" },
  { name: "天蠍座", symbol: "♏", element: "水" },
  { name: "射手座", symbol: "♐", element: "火" },
  { name: "摩羯座", symbol: "♑", element: "土" },
  { name: "水瓶座", symbol: "♒", element: "風" },
  { name: "雙魚座", symbol: "♓", element: "水" },
];

const PLANET_PLAIN: Record<string, string> = {
  Sun: "核心自我、人生主軸、意志與外在光彩",
  Moon: "內在情緒、安全感來源、潛意識與本能反應",
  Mercury: "思維邏輯、學習溝通、文案表達與決策風格",
  Venus: "審美品味、金錢價值觀、人際吸引力與親密關係",
  Mars: "行動力、競爭企圖、執行爆發力與壓力反應",
  Jupiter: "擴張機遇、幸運領域、宏觀視野與貴人資源",
  Saturn: "人生功課、紀律責任、長期累積的護城河",
  Uranus: "突破創新、反共識獨立性與突然轉折領域",
  Neptune: "靈感直覺、理想願景、藝術共鳴與邊界課題",
  Pluto: "深層轉化、權力掌控、極端抗壓與浴火重生",
  NorthNode: "今生靈魂成長方向、走出舒適圈的進化目標",
};

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function birthInputToUtcDate(input: BirthInput): Date {
  const [y, m, d] = input.date.split("-").map(Number);
  const [hh, mm] = (input.time || "12:00").split(":").map(Number);
  const tzOffset = input.timezoneOffset ?? 8;
  const utcMs = Date.UTC(y, m - 1, d, hh, mm, 0) - Math.round(tzOffset * 3600 * 1000);
  return new Date(utcMs);
}

/**
 * Exact geocentric ecliptic longitude (tropical zodiac 0..360°) using astronomy-engine.
 */
export function getGeocentricLongitude(bodyName: string, date: Date): number {
  const time = Astronomy.MakeTime(date);
  if (bodyName === "Sun") {
    return normalizeDeg(Astronomy.SunPosition(time).elon);
  }
  if (bodyName === "Moon") {
    return normalizeDeg(Astronomy.EclipticGeoMoon(time).lon);
  }
  if (bodyName === "NorthNode") {
    // Mean Lunar North Node (Meeus astronomical formula, accurate < 0.01°)
    const T = time.ut / 36525.0;
    const omega = 125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000;
    return normalizeDeg(omega);
  }
  const body = bodyName as Astronomy.Body;
  const vec = Astronomy.GeoVector(body, time, true);
  const ecl = Astronomy.Ecliptic(vec);
  return normalizeDeg(ecl.elon);
}

/**
 * Computes exact Astronomical Ascendant (ASC) and Midheaven (MC) from UTC Date + Lat/Lon.
 */
function computeAngles(date: Date, latDeg: number, lonDeg: number): { asc: number; mc: number } {
  const time = Astronomy.MakeTime(date);
  const gmstHours = Astronomy.SiderealTime(time); // Greenwich Mean Sidereal Time in hours
  const lstDeg = normalizeDeg(gmstHours * 15 + lonDeg);
  const ramc = (lstDeg * Math.PI) / 180;
  const eps = (23.4392911 * Math.PI) / 180; // mean obliquity of ecliptic
  const lat = (latDeg * Math.PI) / 180;

  // Midheaven (MC)
  let mcRad = Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps));
  const mc = normalizeDeg((mcRad * 180) / Math.PI);

  // Ascendant (ASC)
  const y = -Math.cos(ramc);
  const x = Math.sin(eps) * Math.tan(lat) + Math.cos(eps) * Math.sin(ramc);
  const asc = normalizeDeg((Math.atan2(y, x) * 180) / Math.PI + 180);

  return { asc, mc };
}

function lonToSign(lon: number) {
  const norm = normalizeDeg(lon);
  const idx = Math.floor(norm / 30);
  const degreeInSign = Math.round((norm % 30) * 10) / 10;
  return { idx, degreeInSign, ...ZODIAC_SIGNS[idx] };
}

export function calculateNatalChart(input: BirthInput): NatalChartResult {
  const utcDate = birthInputToUtcDate(input);
  const lat = input.latitude ?? 25.03;
  const lon = input.longitude ?? 121.56;

  const { asc, mc } = computeAngles(utcDate, lat, lon);
  const ascSignObj = lonToSign(asc);
  const mcSignObj = lonToSign(mc);

  const bodies: { key: string; name: string; symbol: string }[] = [
    { key: "Sun", name: "太陽", symbol: "☉" },
    { key: "Moon", name: "月亮", symbol: "☽" },
    { key: "Mercury", name: "水星", symbol: "☿" },
    { key: "Venus", name: "金星", symbol: "♀" },
    { key: "Mars", name: "火星", symbol: "♂" },
    { key: "Jupiter", name: "木星", symbol: "♃" },
    { key: "Saturn", name: "土星", symbol: "♄" },
    { key: "Uranus", name: "天王星", symbol: "♅" },
    { key: "Neptune", name: "海王星", symbol: "♆" },
    { key: "Pluto", name: "冥王星", symbol: "♇" },
    { key: "NorthNode", name: "北交點", symbol: "☊" },
  ];

  const elementsBalance: Record<"火" | "土" | "風" | "水", number> = {
    火: 0,
    土: 0,
    風: 0,
    水: 0,
  };

  const planets: NatalPlanetPosition[] = bodies.map((b) => {
    const pLon = getGeocentricLongitude(b.key, utcDate);
    const s = lonToSign(pLon);
    // Whole Sign House system (traditional Hellenistic + clean clarity)
    const house = ((s.idx - ascSignObj.idx + 12) % 12) + 1;
    if (b.key !== "NorthNode") {
      elementsBalance[s.element] += b.key === "Sun" || b.key === "Moon" ? 2 : 1;
    }
    return {
      key: b.key,
      name: b.name,
      symbol: b.symbol,
      longitude: Math.round(pLon * 100) / 100,
      sign: s.name,
      signSymbol: s.symbol,
      signElement: s.element,
      degreeInSign: s.degreeInSign,
      house,
      plainMeaning: PLANET_PLAIN[b.key] || "",
    };
  });

  // Compute Major Aspects among core 10 planets
  const aspectDefs: {
    type: NatalAspect["type"];
    angle: number;
    maxOrb: number;
    nature: NatalAspect["nature"];
    note: string;
  }[] = [
    { type: "合相", angle: 0, maxOrb: 7, nature: "融合", note: "兩股行星能量高度疊加，表現最集中強烈" },
    { type: "六分相", angle: 60, maxOrb: 5, nature: "和諧", note: "具備天然協作機會，主動運用可放大優勢" },
    { type: "四分刑", angle: 90, maxOrb: 6, nature: "張力", note: "內在拉扯與摩擦動力，磨合後常成為高成就引擎" },
    { type: "三分拱", angle: 120, maxOrb: 6, nature: "和諧", note: "流暢天賦與順遂阻力低，是最省力的優勢通道" },
    { type: "二分沖", angle: 180, maxOrb: 7, nature: "張力", note: "兩極對立與投射課題，關鍵在於尋求動態平衡" },
  ];

  const aspects: NatalAspect[] = [];
  const corePlanets = planets.slice(0, 10);
  for (let i = 0; i < corePlanets.length; i++) {
    for (let j = i + 1; j < corePlanets.length; j++) {
      const pA = corePlanets[i];
      const pB = corePlanets[j];
      let diff = Math.abs(pA.longitude - pB.longitude);
      if (diff > 180) diff = 360 - diff;

      for (const def of aspectDefs) {
        const orb = Math.abs(diff - def.angle);
        if (orb <= def.maxOrb) {
          aspects.push({
            planetA: `${pA.symbol}${pA.name}`,
            planetB: `${pB.symbol}${pB.name}`,
            type: def.type,
            angle: def.angle,
            orb: Math.round(orb * 10) / 10,
            nature: def.nature,
            note: def.note,
          });
          break;
        }
      }
    }
  }
  aspects.sort((a, b) => a.orb - b.orb);

  const sun = planets[0];
  const moon = planets[1];
  const dominantEl = (Object.entries(elementsBalance).sort((a, b) => b[1] - a[1])[0]?.[0] || "土") as
    | "火"
    | "土"
    | "風"
    | "水";
  const weakestEl = (Object.entries(elementsBalance).sort((a, b) => a[1] - b[1])[0]?.[0] || "水") as
    | "火"
    | "土"
    | "風"
    | "水";

  const elDesc: Record<"火" | "土" | "風" | "水", string> = {
    火: "火象能量最旺：直覺行動派、企圖心強，需防急躁與耐力透支",
    土: "土象能量最旺：務實重視落地與安全邊際，適合長線複利累積",
    風: "風象能量最旺：理性思辨、資訊敏銳，擅長策略、內容與跨界連結",
    水: "水象能量最旺：洞察人性與情緒流動極深，直覺準但須設好心理界線",
  };

  return {
    sunSign: sun.sign,
    moonSign: moon.sign,
    ascendantSign: ascSignObj.name,
    ascendantDegree: ascSignObj.degreeInSign,
    midheavenSign: mcSignObj.name,
    midheavenDegree: mcSignObj.degreeInSign,
    planets,
    aspects: aspects.slice(0, 12),
    elementsBalance,
    bigThreeSummary: `太陽【${sun.sign}】（外在目標與核心自我）× 月亮【${moon.sign}】（內在安全感與情緒需求）× 上升【${ascSignObj.name}】（他人對你的第一印象與處事面具）。`,
    dominantElementNote: `${elDesc[dominantEl]}；相對較弱的元素為【${weakestEl}象】，可透過團隊互補或刻意練習補強。`,
  };
}

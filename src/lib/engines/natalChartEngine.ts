import * as Astronomy from "astronomy-engine";
import { ASTRO_HOUSES_DB } from "../data/astroAndHumanDesignDB";
import type {
  BirthInput,
  NatalAspect,
  NatalChartResult,
  NatalLiveTransitHit,
  NatalLiveTransitSnapshot,
  NatalPlanetPosition,
} from "../types";

const ZODIAC_SIGNS: { name: string; symbol: string; element: "火" | "土" | "風" | "水" }[] = [
  { name: "牡羊座", symbol: "♈\uFE0E", element: "火" },
  { name: "金牛座", symbol: "♉\uFE0E", element: "土" },
  { name: "雙子座", symbol: "♊\uFE0E", element: "風" },
  { name: "巨蟹座", symbol: "♋\uFE0E", element: "水" },
  { name: "獅子座", symbol: "♌\uFE0E", element: "火" },
  { name: "處女座", symbol: "♍\uFE0E", element: "土" },
  { name: "天秤座", symbol: "♎\uFE0E", element: "風" },
  { name: "天蠍座", symbol: "♏\uFE0E", element: "水" },
  { name: "射手座", symbol: "♐\uFE0E", element: "火" },
  { name: "摩羯座", symbol: "♑\uFE0E", element: "土" },
  { name: "水瓶座", symbol: "♒\uFE0E", element: "風" },
  { name: "雙魚座", symbol: "♓\uFE0E", element: "水" },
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
  NorthNode: "今生靈魂成長方向、走出舒適圈的進化目標（真北交點）",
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
 * True Lunar North Node (Jean Meeus Astronomical Algorithms Ch. 47 periodic perturbation terms).
 * Matches Swiss Ephemeris True Node (used by Jovian Archive / MMI Human Design & modern astrology).
 */
function getTrueNorthNodeLongitude(time: Astronomy.AstroTime): number {
  const T = time.tt / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;
  const deg2rad = Math.PI / 180;

  // Mean Longitude of Ascending Node (Ω)
  const omega = normalizeDeg(125.0445479 - 1934.1362891 * T + 0.0020754 * T2 + T3 / 467441);
  // Mean Elongation of Moon (D), Sun Mean Anomaly (M), Moon Mean Anomaly (M'), Moon Argument of Latitude (F)
  const D = normalizeDeg(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868) * deg2rad;
  const M = normalizeDeg(357.5291092 + 35999.0502909 * T - 0.0001536 * T2) * deg2rad;
  const Mp = normalizeDeg(134.9633964 + 477198.8675055 * T + 0.0087414 * T2) * deg2rad;
  const F = normalizeDeg(93.2720950 + 483202.0175233 * T - 0.0036539 * T2) * deg2rad;

  // Principal True Node oscillation terms (degrees)
  const correction =
    -1.4979 * Math.sin(2 * (D - F)) -
    0.15 * Math.sin(M) -
    0.1226 * Math.sin(2 * D) +
    0.1176 * Math.sin(2 * F) -
    0.0801 * Math.sin(2 * (Mp - F));

  return normalizeDeg(omega + correction);
}

/**
 * Exact geocentric ecliptic longitude in True Equinox of Date (Tropical Zodiac 0..360°).
 * Verified against Vernal Equinox via astronomy-engine (EQJ -> True Ecliptic of Date).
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
    return getTrueNorthNodeLongitude(time);
  }
  const body = bodyName as Astronomy.Body;
  const vec = Astronomy.GeoVector(body, time, true);
  const ecl = Astronomy.Ecliptic(vec); // True Ecliptic of Date (Tropical)
  return normalizeDeg(ecl.elon);
}

/**
 * Detects apparent geocentric retrograde motion for Mercury..Pluto.
 */
function isRetrograde(bodyName: string, date: Date): boolean {
  if (bodyName === "Sun" || bodyName === "Moon" || bodyName === "NorthNode") return false;
  const dtMs = 6 * 3600 * 1000; // ±6 hours
  const lonBefore = getGeocentricLongitude(bodyName, new Date(date.getTime() - dtMs));
  const lonAfter = getGeocentricLongitude(bodyName, new Date(date.getTime() + dtMs));
  let diff = lonAfter - lonBefore;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff < 0;
}

/**
 * Computes exact Astronomical Ascendant (ASC) and Midheaven (MC) using
 * Greenwich Apparent Sidereal Time (GAST) and True Obliquity of Date (e_tilt.tobl).
 */
function computeAngles(date: Date, latDeg: number, lonDeg: number): { asc: number; mc: number } {
  const time = Astronomy.MakeTime(date);
  const gastHours = Astronomy.SiderealTime(time); // Greenwich Apparent Sidereal Time
  const lstDeg = normalizeDeg(gastHours * 15 + lonDeg);
  const ramc = (lstDeg * Math.PI) / 180;
  const trueObliquityDeg = Astronomy.e_tilt(time).tobl; // Dynamic True Obliquity of Date
  const eps = (trueObliquityDeg * Math.PI) / 180;
  const lat = (latDeg * Math.PI) / 180;

  // Midheaven (MC)
  const mcRad = Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps));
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
    { key: "Venus", name: "金星", symbol: "♀\uFE0E" },
    { key: "Mars", name: "火星", symbol: "♂\uFE0E" },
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
    const retro = isRetrograde(b.key, utcDate);
    const s = lonToSign(pLon);
    // Whole Sign House system (classical Hellenistic + high clarity)
    const house = ((s.idx - ascSignObj.idx + 12) % 12) + 1;
    if (b.key !== "NorthNode") {
      elementsBalance[s.element] += b.key === "Sun" || b.key === "Moon" ? 2 : 1;
    }
    const baseMeaning = PLANET_PLAIN[b.key] || "";
    const houseInfo = ASTRO_HOUSES_DB[house];
    const houseSuffix = houseInfo ? `｜落【${houseInfo.name}】：聚焦${houseInfo.domain}` : "";
    return {
      key: b.key,
      name: retro ? `${b.name}℞` : b.name,
      symbol: b.symbol,
      longitude: Math.round(pLon * 100) / 100,
      sign: s.name,
      signSymbol: s.symbol,
      signElement: s.element,
      degreeInSign: s.degreeInSign,
      house,
      plainMeaning:
        (retro
          ? `${baseMeaning}（本命逆行℞：能量內化反芻、獨立思考與大器晚成）`
          : baseMeaning) + houseSuffix,
    };
  });

  // Compute Major Ptolemaic Aspects with Luminary-aware orbs
  const aspectDefs: {
    type: NatalAspect["type"];
    angle: number;
    maxOrb: number;
    nature: NatalAspect["nature"];
    note: string;
  }[] = [
    { type: "合相", angle: 0, maxOrb: 8, nature: "融合", note: "兩股行星能量高度疊加，表現最集中強烈" },
    { type: "六分相", angle: 60, maxOrb: 5, nature: "和諧", note: "具備天然協作機會，主動運用可放大優勢" },
    { type: "四分刑", angle: 90, maxOrb: 6.5, nature: "張力", note: "內在拉扯與摩擦動力，磨合後常成為高成就引擎" },
    { type: "三分拱", angle: 120, maxOrb: 7, nature: "和諧", note: "流暢天賦與順遂阻力低，是最省力的優勢通道" },
    { type: "二分沖", angle: 180, maxOrb: 7.5, nature: "張力", note: "兩極對立與投射課題，關鍵在於尋求動態平衡" },
  ];

  const aspects: NatalAspect[] = [];
  const corePlanets = planets.slice(0, 10);
  for (let i = 0; i < corePlanets.length; i++) {
    for (let j = i + 1; j < corePlanets.length; j++) {
      const pA = corePlanets[i];
      const pB = corePlanets[j];
      const involvesLuminary = pA.key === "Sun" || pA.key === "Moon" || pB.key === "Sun" || pB.key === "Moon";
      let diff = Math.abs(pA.longitude - pB.longitude);
      if (diff > 180) diff = 360 - diff;

      for (const def of aspectDefs) {
        const effectiveOrb = involvesLuminary ? def.maxOrb : Math.max(4, def.maxOrb - 1);
        const orb = Math.abs(diff - def.angle);
        if (orb <= effectiveOrb) {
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

  // Compute Real-Time NASA VSOP87 Outer & Social Planet Transits vs Natal Chart
  const now = new Date();
  const targetYear = input.targetYear || now.getUTCFullYear();
  const transitDate =
    targetYear === now.getUTCFullYear()
      ? now
      : new Date(Date.UTC(targetYear, now.getUTCMonth(), Math.min(28, now.getUTCDate()), 12, 0, 0));
  const computedDate = transitDate.toISOString().slice(0, 10);
  const ascSignIdx = ascSignObj.idx;

  const transitBodies: { key: string; label: string; theme: string }[] = [
    { key: "Jupiter", label: "♃ 行運木星", theme: "貴人擴張與機遇放大" },
    { key: "Saturn", label: "♄ 行運土星", theme: "現實考驗、結構重整與責任定型" },
    { key: "Uranus", label: "♅ 行運天王", theme: "突發突破、路線革新與去舊立新" },
    { key: "Neptune", label: "♆ 行運海王", theme: "靈感想像、願景重塑與邊界考驗" },
    { key: "Pluto", label: "♇ 行運冥王", theme: "深層洗牌、權力轉化與底層重生" },
  ];

  const skyPositions = transitBodies.map((tb) => {
    const tLon = getGeocentricLongitude(tb.key, transitDate);
    const tSignIdx = Math.floor(tLon / 30) % 12;
    const tDeg = Math.round((tLon % 30) * 10) / 10;
    const house = ((tSignIdx - ascSignIdx + 12) % 12) + 1;
    return {
      key: tb.key,
      label: tb.label,
      sign: ZODIAC_SIGNS[tSignIdx].name,
      degree: tDeg,
      house,
      lon: tLon,
      theme: tb.theme,
    };
  });

  const transitAspectDefs: { type: NatalAspect["type"]; angle: number; maxOrb: number; nature: NatalAspect["nature"] }[] = [
    { type: "合相", angle: 0, maxOrb: 4.5, nature: "融合" },
    { type: "三分拱", angle: 120, maxOrb: 4.0, nature: "和諧" },
    { type: "六分相", angle: 60, maxOrb: 3.5, nature: "和諧" },
    { type: "四分刑", angle: 90, maxOrb: 4.0, nature: "張力" },
    { type: "二分沖", angle: 180, maxOrb: 4.5, nature: "張力" },
  ];

  const activeAspects: NatalLiveTransitHit[] = [];
  const personalNatal = planets.slice(0, 7); // Sun..Saturn
  for (const tp of skyPositions) {
    for (const np of personalNatal) {
      let diff = Math.abs(tp.lon - np.longitude);
      if (diff > 180) diff = 360 - diff;
      for (const ad of transitAspectDefs) {
        const orb = Math.abs(diff - ad.angle);
        if (orb <= ad.maxOrb) {
          const cleanNatalName = `${np.symbol}本命${np.name.replace("℞", "")}`;
          const headline = `${tp.label} ${ad.type} ${cleanNatalName}（容許度 ${Math.round(orb * 10) / 10}°）`;
          const advice =
            ad.nature === "和諧"
              ? `${tp.theme}正順流接通你的「${np.name.replace("℞", "")}（第${np.house}宮）」領域，適合主動提案、拓展合作與放大原有優勢。`
              : ad.nature === "張力"
              ? `${tp.theme}對你的「${np.name.replace("℞", "")}（第${np.house}宮）」形成壓力點，勿硬碰硬或情緒反應，先修正過時做法與邊界即可化險為夷。`
              : `${tp.theme}與你的「${np.name.replace("℞", "")}（第${np.house}宮）」正面重疊，屬近期極具份量的轉折觸發點，宜集中資源專注把一件事做深。`;
          activeAspects.push({
            transitPlanet: tp.label,
            transitSign: tp.sign,
            transitDegree: tp.degree,
            natalPlanet: cleanNatalName,
            aspectType: ad.type,
            nature: ad.nature,
            orb: Math.round(orb * 10) / 10,
            headline,
            advice,
          });
          break;
        }
      }
    }
  }
  activeAspects.sort((a, b) => a.orb - b.orb);

  const liveTransits: NatalLiveTransitSnapshot = {
    computedDate,
    skyPositions: skyPositions.map(({ key, label, sign, degree, house }) => ({
      key,
      label,
      sign,
      degree,
      house,
    })),
    activeAspects: activeAspects.slice(0, 6),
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
    bigThreeSummary: `太陽【${sun.sign} ${sun.degreeInSign}°】（核心自我）× 月亮【${moon.sign} ${moon.degreeInSign}°】（內在情緒）× 上升【${ascSignObj.name} ${ascSignObj.degreeInSign}°】（外顯氣場與人生起點）。`,
    dominantElementNote: `${elDesc[dominantEl]}；相對較弱的元素為【${weakestEl}象】，可透過團隊互補或刻意練習補強。`,
    liveTransits,
  };
}

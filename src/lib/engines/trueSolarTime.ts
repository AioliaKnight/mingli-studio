import type { TrueSolarTimeResult } from "../types";

export interface CityPreset {
  name: string;
  longitude: number;
  latitude: number;
  timezoneOffset: number;
}

export const CITY_PRESETS: CityPreset[] = [
  { name: "台北 (121.56°E)", longitude: 121.56, latitude: 25.03, timezoneOffset: 8 },
  { name: "香港 (114.17°E)", longitude: 114.17, latitude: 22.32, timezoneOffset: 8 },
  { name: "北京 (116.41°E)", longitude: 116.41, latitude: 39.9, timezoneOffset: 8 },
  { name: "上海 (121.47°E)", longitude: 121.47, latitude: 31.23, timezoneOffset: 8 },
  { name: "深圳 (114.06°E)", longitude: 114.06, latitude: 22.54, timezoneOffset: 8 },
  { name: "成都 (104.07°E)", longitude: 104.07, latitude: 30.57, timezoneOffset: 8 },
  { name: "新加坡 (103.82°E)", longitude: 103.82, latitude: 1.35, timezoneOffset: 8 },
  { name: "東京 (139.69°E)", longitude: 139.69, latitude: 35.68, timezoneOffset: 9 },
  { name: "紐約 (74.01°W)", longitude: -74.01, latitude: 40.71, timezoneOffset: -5 },
  { name: "倫敦 (0.13°W)", longitude: -0.13, latitude: 51.51, timezoneOffset: 0 },
];

const SHICHEN_NAMES = [
  "早子時 (00:00-01:00)",
  "丑時 (01:00-03:00)",
  "寅時 (03:00-05:00)",
  "卯時 (05:00-07:00)",
  "辰時 (07:00-09:00)",
  "巳時 (09:00-11:00)",
  "午時 (11:00-13:00)",
  "未時 (13:00-15:00)",
  "申時 (15:00-17:00)",
  "酉時 (17:00-19:00)",
  "戌時 (19:00-21:00)",
  "亥時 (21:00-23:00)",
  "晚子時 (23:00-24:00)",
];

function dayOfYear(year: number, month: number, day: number): number {
  const start = Date.UTC(year, 0, 0);
  const current = Date.UTC(year, month - 1, day);
  return Math.floor((current - start) / 86400000);
}

/**
 * Astronomical Equation of Time (in minutes) using standard Fourier approximation
 * Accurate to within ~30 seconds across all calendar years.
 */
export function equationOfTimeMinutes(year: number, month: number, day: number): number {
  const n = dayOfYear(year, month, day);
  const b = (2 * Math.PI * (n - 81)) / 365;
  return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
}

/**
 * Converts civil clock time into True Solar Time (真太陽時) using longitude and Equation of Time.
 * Standard meridian = timezoneOffset * 15°. Each 1° east adds +4 minutes.
 */
export function computeTrueSolarTime(
  dateStr: string,
  timeStr: string,
  longitude = 120.0,
  timezoneOffset = 8
): TrueSolarTimeResult {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);

  const standardMeridian = timezoneOffset * 15;
  const longitudeOffsetMin = (longitude - standardMeridian) * 4;
  const eotMin = equationOfTimeMinutes(y, m, d);
  const totalOffsetMin = longitudeOffsetMin + eotMin;

  // Apply offset in UTC milliseconds to avoid host TZ interference
  const baseUtc = Date.UTC(y, m - 1, d, hh, mm, 0);
  const adjustedUtc = baseUtc + Math.round(totalOffsetMin * 60 * 1000);
  const adj = new Date(adjustedUtc);

  const sy = adj.getUTCFullYear();
  const sm = adj.getUTCMonth() + 1;
  const sd = adj.getUTCDate();
  const sh = adj.getUTCHours();
  const smin = adj.getUTCMinutes();

  const pad = (n: number) => String(n).padStart(2, "0");
  // iztro time index convention: 0=早子(00), 1=丑(01-02), ..., 11=亥(21-22), 12=晚子(23)
  let shichenIndex = 0;
  if (sh === 0) shichenIndex = 0;
  else if (sh === 23) shichenIndex = 12;
  else shichenIndex = Math.floor((sh + 1) / 2);

  return {
    civilTime: `${dateStr} ${pad(hh)}:${pad(mm)}`,
    trueSolarTime: `${sy}-${pad(sm)}-${pad(sd)} ${pad(sh)}:${pad(smin)}`,
    longitudeOffsetMin: Math.round(longitudeOffsetMin * 10) / 10,
    equationOfTimeMin: Math.round(eotMin * 10) / 10,
    totalOffsetMin: Math.round(totalOffsetMin * 10) / 10,
    shichenIndex,
    shichenName: SHICHEN_NAMES[shichenIndex],
    solarDate: { year: sy, month: sm, day: sd, hour: sh, minute: smin },
  };
}

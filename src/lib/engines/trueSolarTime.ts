import * as Astronomy from "astronomy-engine";
import type { TrueSolarTimeResult } from "../types";

export interface CityPreset {
  name: string;
  longitude: number;
  latitude: number;
  timezoneOffset: number;
}

export const CITY_PRESETS: CityPreset[] = [
  // 台灣主要城市
  { name: "台北 (121.56°E)", longitude: 121.56, latitude: 25.03, timezoneOffset: 8 },
  { name: "桃園 (121.30°E)", longitude: 121.3, latitude: 24.99, timezoneOffset: 8 },
  { name: "新竹 (120.97°E)", longitude: 120.97, latitude: 24.81, timezoneOffset: 8 },
  { name: "台中 (120.68°E)", longitude: 120.68, latitude: 24.15, timezoneOffset: 8 },
  { name: "嘉義 (120.45°E)", longitude: 120.45, latitude: 23.48, timezoneOffset: 8 },
  { name: "台南 (120.23°E)", longitude: 120.23, latitude: 23.0, timezoneOffset: 8 },
  { name: "高雄 (120.30°E)", longitude: 120.3, latitude: 22.63, timezoneOffset: 8 },
  { name: "花蓮 (121.60°E)", longitude: 121.6, latitude: 23.99, timezoneOffset: 8 },
  // 港澳與中國主要城市
  { name: "香港 (114.17°E)", longitude: 114.17, latitude: 22.32, timezoneOffset: 8 },
  { name: "澳門 (113.54°E)", longitude: 113.54, latitude: 22.2, timezoneOffset: 8 },
  { name: "北京 (116.41°E)", longitude: 116.41, latitude: 39.9, timezoneOffset: 8 },
  { name: "上海 (121.47°E)", longitude: 121.47, latitude: 31.23, timezoneOffset: 8 },
  { name: "廣州 (113.26°E)", longitude: 113.26, latitude: 23.13, timezoneOffset: 8 },
  { name: "深圳 (114.06°E)", longitude: 114.06, latitude: 22.54, timezoneOffset: 8 },
  { name: "杭州 (120.16°E)", longitude: 120.16, latitude: 30.27, timezoneOffset: 8 },
  { name: "南京 (118.80°E)", longitude: 118.8, latitude: 32.06, timezoneOffset: 8 },
  { name: "蘇州 (120.59°E)", longitude: 120.59, latitude: 31.3, timezoneOffset: 8 },
  { name: "廈門 (118.09°E)", longitude: 118.09, latitude: 24.48, timezoneOffset: 8 },
  { name: "武漢 (114.31°E)", longitude: 114.31, latitude: 30.59, timezoneOffset: 8 },
  { name: "成都 (104.07°E)", longitude: 104.07, latitude: 30.57, timezoneOffset: 8 },
  { name: "重慶 (106.55°E)", longitude: 106.55, latitude: 29.56, timezoneOffset: 8 },
  { name: "西安 (108.94°E)", longitude: 108.94, latitude: 34.34, timezoneOffset: 8 },
  { name: "天津 (117.20°E)", longitude: 117.2, latitude: 39.08, timezoneOffset: 8 },
  { name: "青島 (120.38°E)", longitude: 120.38, latitude: 36.07, timezoneOffset: 8 },
  // 亞太主要城市
  { name: "新加坡 (103.82°E)", longitude: 103.82, latitude: 1.35, timezoneOffset: 8 },
  { name: "吉隆坡 (101.69°E)", longitude: 101.69, latitude: 3.14, timezoneOffset: 8 },
  { name: "曼谷 (100.50°E)", longitude: 100.5, latitude: 13.76, timezoneOffset: 7 },
  { name: "胡志明市 (106.66°E)", longitude: 106.66, latitude: 10.82, timezoneOffset: 7 },
  { name: "東京 (139.69°E)", longitude: 139.69, latitude: 35.68, timezoneOffset: 9 },
  { name: "大阪 (135.50°E)", longitude: 135.5, latitude: 34.69, timezoneOffset: 9 },
  { name: "首爾 (126.98°E)", longitude: 126.98, latitude: 37.57, timezoneOffset: 9 },
  { name: "雪梨 (151.21°E)", longitude: 151.21, latitude: -33.87, timezoneOffset: 10 },
  { name: "墨爾本 (144.96°E)", longitude: 144.96, latitude: -37.81, timezoneOffset: 10 },
  { name: "奧克蘭 (174.76°E)", longitude: 174.76, latitude: -36.85, timezoneOffset: 12 },
  // 歐美主要城市
  { name: "倫敦 (0.13°W)", longitude: -0.13, latitude: 51.51, timezoneOffset: 0 },
  { name: "巴黎 (2.35°E)", longitude: 2.35, latitude: 48.86, timezoneOffset: 1 },
  { name: "法蘭克福 (8.68°E)", longitude: 8.68, latitude: 50.11, timezoneOffset: 1 },
  { name: "紐約 (74.01°W)", longitude: -74.01, latitude: 40.71, timezoneOffset: -5 },
  { name: "多倫多 (79.38°W)", longitude: -79.38, latitude: 43.65, timezoneOffset: -5 },
  { name: "舊金山 (122.42°W)", longitude: -122.42, latitude: 37.77, timezoneOffset: -8 },
  { name: "洛杉磯 (118.24°W)", longitude: -118.24, latitude: 34.05, timezoneOffset: -8 },
  { name: "溫哥華 (123.12°W)", longitude: -123.12, latitude: 49.28, timezoneOffset: -8 },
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

/**
 * Exact Astronomical Equation of Time (均時差, in minutes) computed via NASA-grade astronomy-engine:
 * EoT = (Apparent Solar Time - Mean Solar Time) = (GAST - Sun_Apparent_RA - UT_hours + 12h) * 60
 * Accurate to < 1 second across centuries (replaces 3-term Fourier approximation).
 */
export function equationOfTimeMinutes(utcDate: Date): number {
  const time = Astronomy.MakeTime(utcDate);
  const gastHours = Astronomy.SiderealTime(time);
  const eq = Astronomy.Equator(Astronomy.Body.Sun, time, new Astronomy.Observer(0, 0, 0), true, true);
  const utHours =
    utcDate.getUTCHours() + utcDate.getUTCMinutes() / 60 + utcDate.getUTCSeconds() / 3600;

  // Apparent Solar Time at Greenwich = GAST - Sun_RA + 12h (mod 24)
  // Mean Solar Time at Greenwich = UT_hours
  let diffHours = (gastHours - eq.ra + 12 - utHours) % 24;
  if (diffHours > 12) diffHours -= 24;
  if (diffHours < -12) diffHours += 24;
  return diffHours * 60;
}

/**
 * Converts civil clock time into True Solar Time (真太陽時) using longitude and exact astronomical EoT.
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

  // Compute exact UTC timestamp for civil time so EoT evaluates at the exact birth instant
  const civilAsUtcMs = Date.UTC(y, m - 1, d, hh, mm, 0);
  const actualUtcDate = new Date(civilAsUtcMs - Math.round(timezoneOffset * 3600 * 1000));
  const eotMin = equationOfTimeMinutes(actualUtcDate);
  const totalOffsetMin = longitudeOffsetMin + eotMin;

  // Apply offset in UTC milliseconds to avoid host TZ interference
  const adjustedUtc = civilAsUtcMs + Math.round(totalOffsetMin * 60 * 1000);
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

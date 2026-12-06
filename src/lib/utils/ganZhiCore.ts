import type { ElementName } from "../types";

/**
 * Shared Foundational Stem-Branch & Five-Element Reference Core.
 * Single source of truth used across synthesis, personal dossier, and transit engines
 * to prevent duplicated lookup tables and drift.
 */

export const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
export const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;

export const ZHI_MAIN_STEM: Record<string, string> = {
  子: "癸",
  丑: "己",
  寅: "甲",
  卯: "乙",
  辰: "戊",
  巳: "丙",
  午: "丁",
  未: "己",
  申: "庚",
  酉: "辛",
  戌: "戊",
  亥: "壬",
};

export const GAN_ELEMENT: Record<string, ElementName> = {
  甲: "木",
  乙: "木",
  丙: "火",
  丁: "火",
  戊: "土",
  己: "土",
  庚: "金",
  辛: "金",
  壬: "水",
  癸: "水",
};

export const ZHI_ELEMENT: Record<string, ElementName> = {
  寅: "木",
  卯: "木",
  巳: "火",
  午: "火",
  辰: "土",
  戌: "土",
  丑: "土",
  未: "土",
  申: "金",
  酉: "金",
  亥: "水",
  子: "水",
};

export const ELEMENT_COLORS: Record<ElementName, string> = {
  木: "青綠、松石、森系原木色",
  火: "硃砂紅、暖橘、赤金與暖紫",
  土: "米黃、赭石、卡其與大地棕",
  金: "象牙白、月銀、香檳古金色",
  水: "墨黑、靛藍、藏青與玄石色",
};

export const ELEMENT_DIRS: Record<ElementName, string> = {
  木: "正東、東南",
  火: "正南",
  土: "本地居中、西南、東北",
  金: "正西、西北",
  水: "正北",
};

export const ELEMENT_INDUSTRY: Record<ElementName, string> = {
  木: "教育培訓、內容出版、健康醫療、品牌文創、設計美學與綠色科技",
  火: "AI 科技、自媒體流量、能源電子、行銷公關、演藝傳播與餐飲體驗",
  土: "不動產資產、平台架構、企業顧問、供應鏈管理、信任金融與長期實業",
  金: "金融投資、量化交易、硬體工程、法律合規、精密製造與高階管理",
  水: "跨國貿易、資訊流與軟體、物流航運、策略研究、靈活資本與旅遊服務",
};

export const ELEMENT_TCM_WELLNESS: Record<
  ElementName,
  { organ: string; symptom: string; habit: string; diet: string }
> = {
  木: {
    organ: "肝膽與筋膜神經系統",
    symptom: "熬夜易眼乾肩頸僵硬、壓力大時情緒悶堵或偏頭痛",
    habit: "23:00 前停止高強度螢幕工作，每日快走或伸展 20 分鐘疏泄肝氣",
    diet: "多攝取深綠葉菜、青茶與清淡微酸食材，忌深夜重油宵夜",
  },
  火: {
    organ: "心血管、小腸與睡眠節律",
    symptom: "思緒過熱導致淺眠多夢、心悸煩躁或精力大起大落",
    habit: "午間保留 15 分鐘閉目養神，下午 15:00 後減量咖啡因與刺激訊息",
    diet: "適度補充紅棗、蓮子、番茄與溫熱飲，少冰飲與過辣炸物",
  },
  土: {
    organ: "脾胃消化、代謝與肌耐力",
    symptom: "過度思慮時胃脹沒食慾、飯後倦怠或體重濕氣波動",
    habit: "三餐定時且細嚼慢嚥，餐後散步 10 分鐘取代立刻滑手機久坐",
    diet: "多吃山藥、南瓜、糙米等天然根莖穀物，減少精緻糖與生冷手搖飲",
  },
  金: {
    organ: "呼吸系統、鼻喉與皮膚屏障",
    symptom: "換季容易過敏鼻塞、喉乾咳嗽或肩背緊繃呼吸過淺",
    habit: "每天早晚做 5 分鐘腹式深呼吸與有氧擴胸，保持室內濕度流通",
    diet: "多攝取白木耳、水梨、百合與優質蛋白，少燥熱燒烤",
  },
  水: {
    organ: "腎氣、腰膝循環與荷爾蒙修復",
    symptom: "長期透支後腰痠耳鳴、手腳冰冷、記憶力與專注力下降",
    habit: "每週安排 2 次核心下肢肌力與溫水泡腳，守住深度睡眠時數",
    diet: "適量補充黑芝麻、黑豆、海帶與溫水補液，避免過鹹與長期冰飲",
  },
};

export function computeTenGod(dayGan: string, otherGan: string): string {
  const di = STEMS.indexOf(dayGan as (typeof STEMS)[number]);
  const oi = STEMS.indexOf(otherGan as (typeof STEMS)[number]);
  if (di < 0 || oi < 0) return "正印";
  const samePol = di % 2 === oi % 2;
  const dEl = Math.floor(di / 2);
  const oEl = Math.floor(oi / 2);
  const diff = (oEl - dEl + 5) % 5;
  if (diff === 0) return samePol ? "比肩" : "劫財";
  if (diff === 1) return samePol ? "食神" : "傷官";
  if (diff === 2) return samePol ? "偏財" : "正財";
  if (diff === 3) return samePol ? "七殺" : "正官";
  return samePol ? "偏印" : "正印";
}

export function yearToGanZhi(year: number): string {
  return STEMS[((year - 4) % 10 + 10) % 10] + BRANCHES[((year - 4) % 12 + 12) % 12];
}

export function clampScore(n: number, min = 28, max = 96): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

/**
 * Human Design Split-Definition Bridging Gates Calculator & Incarnation Cross 4-Gate Decoder
 *
 * Inspired by live verified GitHub open-source Human Design repositories:
 * - dturkuler/humandesign_api (★39)
 * - schokee/Astrolo
 *
 * Deterministically analyzes connected components of the 9-center BodyGraph across all 36 channels,
 * identifying exact single-gate Bridging Gates (橋接閘門) for Split Definitions (二分人／三分人／四分人)
 * and decoding all 4 pillars of the Incarnation Cross (個性太陽/地球 × 設計太陽/地球).
 */

import type { HDCenterKey, HumanDesignResult } from "@/lib/types";
import { HD_GATES_DB } from "@/lib/data/astroAndHumanDesignDB";
import { ALL_CHANNELS } from "@/lib/engines/humanDesignEngine";

export interface BridgingGateHit {
  gate: number;
  channelId: string;
  channelName: string;
  connectsCenters: [string, string];
  iching: string;
  theme: string;
  whyAttracted: string;
}

export interface CrossGatePillar {
  role: "個性太陽（意識主軸）" | "個性地球（意識扎根）" | "設計太陽（潛意識天賦）" | "設計地球（身體穩態）";
  gate: number;
  line: number;
  iching: string;
  theme: string;
  gift: string;
  shadow: string;
}

export interface HumanDesignStructureAnalysis {
  definition: HumanDesignResult["definition"];
  definitionPlainGuide: string;
  islandCount: number;
  bridgingGates: BridgingGateHit[];
  crossPillars: CrossGatePillar[];
}

const CENTER_ZH: Record<HDCenterKey, string> = {
  head: "頭頂中心",
  ajna: "邏輯中心",
  throat: "喉嚨中心",
  g: "G 中心",
  heart: "意志力中心",
  sacral: "薦骨中心",
  spleen: "直覺中心",
  solarPlexus: "情緒中心",
  root: "根部中心",
};

const DEFINITION_GUIDE: Record<HumanDesignResult["definition"], string> = {
  單一定義: "你的有定義中心全部連成單一能量迴路，內在資訊整合快、自給自足度高，不需要依賴他人就能完成獨立決策。",
  二分人: "你的能量分為兩座獨立島嶼，會自然被攜帶「橋接閘門」的伴侶或合作夥伴吸引，透過討論或共事常能瞬間打通思緒。",
  三分人: "你的能量分為三座島嶼，需要多元人脈與不同場域（例如咖啡廳、跨部門討論）的氛圍流動，避免長期只綁在單一關係裡。",
  四分人: "極罕見的四分能量結構，思緒深邃且需充分消化時間；重要決定不必急於一時，多聽幾位不同領域朋友的觀點會愈發清晰。",
  無定義: "反映者九大中心皆開放，對環境與團隊氣氛極為敏感；先選對滋養你的空間與同行者，就能映照出最棒的自己。",
};

function getCenterComponentMap(
  definedCenters: HDCenterKey[],
  activeChannelIds: Set<string>
): Map<HDCenterKey, number> {
  const adj = new Map<HDCenterKey, HDCenterKey[]>();
  for (const c of definedCenters) adj.set(c, []);
  for (const ch of ALL_CHANNELS) {
    if (!activeChannelIds.has(ch.id)) continue;
    const [a, b] = ch.centers;
    adj.get(a)?.push(b);
    adj.get(b)?.push(a);
  }
  const compMap = new Map<HDCenterKey, number>();
  let compId = 0;
  for (const c of definedCenters) {
    if (compMap.has(c)) continue;
    const queue: HDCenterKey[] = [c];
    compMap.set(c, compId);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const nxt of adj.get(cur) || []) {
        if (!compMap.has(nxt)) {
          compMap.set(nxt, compId);
          queue.push(nxt);
        }
      }
    }
    compId += 1;
  }
  return compMap;
}

export function analyzeHumanDesignStructure(hd: HumanDesignResult): HumanDesignStructureAnalysis {
  const activeGateSet = new Set<number>([
    ...hd.personality.map((p) => p.gate),
    ...hd.design.map((d) => d.gate),
  ]);
  const activeChannelIds = new Set<string>(hd.channels.map((c) => c.id));
  const compMap = getCenterComponentMap(hd.definedCenters, activeChannelIds);
  const islandCount = new Set(compMap.values()).size;

  // Find exact Single-Gate Bridging Gates (一門接通兩座能量島嶼)
  const bridgingGates: BridgingGateHit[] = [];
  if (islandCount >= 2) {
    const seenGate = new Set<number>();
    for (const ch of ALL_CHANNELS) {
      if (activeChannelIds.has(ch.id)) continue;
      const [cA, cB] = ch.centers;
      const compA = compMap.get(cA);
      const compB = compMap.get(cB);
      if (compA === undefined || compB === undefined || compA === compB) continue;

      const [g1, g2] = ch.gates;
      const has1 = activeGateSet.has(g1);
      const has2 = activeGateSet.has(g2);
      // Hanging gate on one side means the missing opposite gate bridges the split immediately!
      if (has1 !== has2) {
        const missingGate = has1 ? g2 : g1;
        if (seenGate.has(missingGate)) continue;
        seenGate.add(missingGate);
        const gMeta = HD_GATES_DB[missingGate];
        bridgingGates.push({
          gate: missingGate,
          channelId: ch.id,
          channelName: ch.name,
          connectsCenters: [CENTER_ZH[cA], CENTER_ZH[cB]],
          iching: gMeta?.iching || `第${missingGate}閘門`,
          theme: gMeta?.theme || ch.theme,
          whyAttracted: `此閘門能單鍵接通你的「${CENTER_ZH[cA]} ↔ ${CENTER_ZH[cB]}」（形成 ${ch.id} ${ch.name}），遇見帶有此特質的夥伴或流日過境時會特別有「豁然開朗」的共鳴感。`,
        });
      }
    }
  }

  const pSun = hd.personality[0];
  const pEarth = hd.personality[1];
  const dSun = hd.design[0];
  const dEarth = hd.design[1];

  const makePillar = (
    role: CrossGatePillar["role"],
    act: { gate: number; line: number } | undefined
  ): CrossGatePillar => {
    const gate = act?.gate || 1;
    const line = act?.line || 1;
    const meta = HD_GATES_DB[gate];
    return {
      role,
      gate,
      line,
      iching: meta?.iching || `第${gate}卦`,
      theme: meta?.theme || "核心天賦主題",
      gift: meta?.gift || "高頻天賦顯化",
      shadow: meta?.shadow || "低頻制約盲點",
    };
  };

  const crossPillars: CrossGatePillar[] = [
    makePillar("個性太陽（意識主軸）", pSun),
    makePillar("個性地球（意識扎根）", pEarth),
    makePillar("設計太陽（潛意識天賦）", dSun),
    makePillar("設計地球（身體穩態）", dEarth),
  ];

  return {
    definition: hd.definition,
    definitionPlainGuide: DEFINITION_GUIDE[hd.definition] || DEFINITION_GUIDE["單一定義"],
    islandCount,
    bridgingGates,
    crossPillars,
  };
}

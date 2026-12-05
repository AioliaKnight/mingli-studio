"use client";

import React, { useState } from "react";
import type { HDCenterKey, HumanDesignResult } from "@/lib/types";
import { HD_GATES_DB } from "@/lib/data/astroAndHumanDesignDB";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { Activity, Compass, Fingerprint, Sparkles } from "lucide-react";

interface CenterMeta {
  key: HDCenterKey;
  name: string;
  en: string;
  shape: "tri-up" | "tri-down" | "square" | "diamond" | "tri-right" | "tri-left";
  x: number;
  y: number;
  definedColor: string;
  definedText: string;
  undefinedText: string;
}

const CENTERS_META: CenterMeta[] = [
  {
    key: "head",
    name: "頭腦中心",
    en: "Head",
    shape: "tri-up",
    x: 160,
    y: 44,
    definedColor: "#e6c27a",
    definedText: "擁有穩定固定的思考與提問方式，不易被外界雜訊牽著鼻子走。",
    undefinedText: "靈感接收器！擅長感知大家在關心什麼，但須提醒自己「不必解決別人的煩惱」。",
  },
  {
    key: "ajna",
    name: "邏輯中心",
    en: "Ajna",
    shape: "tri-down",
    x: 160,
    y: 112,
    definedColor: "#34d399",
    definedText: "思考框架明確一致，分析問題有獨到固定模型，值得信賴。",
    undefinedText: "思維極具彈性與開放度，能從多種角度看世界，不須強迫自己事事確定。",
  },
  {
    key: "throat",
    name: "喉嚨中心",
    en: "Throat",
    shape: "square",
    x: 160,
    y: 186,
    definedColor: "#d97706",
    definedText: "擁有穩定且具個人辨識度的表達、發聲與將想法顯化為行動的能量。",
    undefinedText: "表達風格會隨對象自動調頻，等被關注或邀請時開口，話語分量最有影響力。",
  },
  {
    key: "g",
    name: "G 中心（自我方向）",
    en: "G Center",
    shape: "diamond",
    x: 160,
    y: 266,
    definedColor: "#e6c27a",
    definedText: "內建人生羅盤，對自己「是誰、要去哪裡」有清晰穩定的方向感。",
    undefinedText: "對環境與同行者極度敏感！「選對地方與選對圈子」對你比努力更關鍵。",
  },
  {
    key: "heart",
    name: "意志力中心",
    en: "Heart / Ego",
    shape: "tri-up",
    x: 224,
    y: 300,
    definedColor: "#fb7185",
    definedText: "天生自帶承諾兌現力、商業價值感與競爭動力，說到做到。",
    undefinedText: "切記「永遠不需要向任何人證明自己的價值」！別因為想證明自己而亂下過度承諾。",
  },
  {
    key: "spleen",
    name: "直覺中心",
    en: "Spleen",
    shape: "tri-right",
    x: 68,
    y: 344,
    definedColor: "#a78bfa",
    definedText: "擁有極強的當下生存直覺與風險雷達，瞬間閃過的警訊往往最準。",
    undefinedText: "能敏銳察覺他人的不安全感，但有時容易對不適合的人事物過度留戀，該放手要果斷。",
  },
  {
    key: "solarPlexus",
    name: "情緒中心",
    en: "Solar Plexus",
    shape: "tri-left",
    x: 252,
    y: 344,
    definedColor: "#f59e0b",
    definedText: "自帶高低起伏的情緒波浪與豐沛感染力，重大決定務必等情緒沉澱清明再拍板。",
    undefinedText: "你是超級同理心雷達，容易吸收別人的焦慮或興奮——做決定前先獨處釐清這是不是自己的情緒。",
  },
  {
    key: "sacral",
    name: "薦骨中心",
    en: "Sacral",
    shape: "square",
    x: 160,
    y: 358,
    definedColor: "#f43f5e",
    definedText: "永動機般的生命續航引擎！投入真正熱愛的事會越做越有勁，靠身體直覺回應做選擇。",
    undefinedText: "你不適合拼長工時苦幹，而是靠策略、洞察與槓桿借力——每天記得在精疲力竭前主動收工休息。",
  },
  {
    key: "root",
    name: "根部中心",
    en: "Root",
    shape: "square",
    x: 160,
    y: 432,
    definedColor: "#92400e",
    definedText: "擁有穩定的腎上腺素推進節奏，抗壓性高且能按自己步調化解截止壓力。",
    undefinedText: "容易被外界的「趕快、來不及了」催促感帶著跑——提醒自己慢下來，別在急迫感下倉促做決定。",
  },
];

const CENTER_POS: Record<HDCenterKey, { x: number; y: number }> = Object.fromEntries(
  CENTERS_META.map((c) => [c.key, { x: c.x, y: c.y }])
) as Record<HDCenterKey, { x: number; y: number }>;

// Background structural channel links between centers
const BASE_LINKS: [HDCenterKey, HDCenterKey][] = [
  ["head", "ajna"],
  ["ajna", "throat"],
  ["throat", "g"],
  ["throat", "spleen"],
  ["throat", "heart"],
  ["throat", "solarPlexus"],
  ["throat", "sacral"],
  ["g", "heart"],
  ["g", "spleen"],
  ["g", "sacral"],
  ["heart", "spleen"],
  ["heart", "solarPlexus"],
  ["spleen", "sacral"],
  ["spleen", "root"],
  ["sacral", "solarPlexus"],
  ["sacral", "root"],
  ["solarPlexus", "root"],
];

export function HumanDesignPanel({ hd }: { hd: HumanDesignResult }) {
  const [selectedCenter, setSelectedCenter] = useState<HDCenterKey>("sacral");
  const [selectedGate, setSelectedGate] = useState<number>(hd.personality[0]?.gate || 1);
  const definedSet = new Set(hd.definedCenters);
  const activePairs = new Set(
    hd.channels.map((ch) => [...ch.centers].sort().join("-"))
  );

  const focusedCenter = CENTERS_META.find((c) => c.key === selectedCenter) || CENTERS_META[0];
  const isFocusedDefined = definedSet.has(focusedCenter.key);

  const renderShape = (c: CenterMeta) => {
    const isDef = definedSet.has(c.key);
    const isSel = selectedCenter === c.key;
    const fill = isDef ? c.definedColor : "var(--bg-card)";
    const stroke = isSel ? "var(--text-main)" : isDef ? c.definedColor : "var(--border-strong)";
    const sw = isSel ? 3 : 1.6;

    let shapeEl: React.ReactNode;
    if (c.shape === "tri-up") {
      shapeEl = (
        <polygon
          points={`${c.x},${c.y - 24} ${c.x - 26},${c.y + 20} ${c.x + 26},${c.y + 20}`}
          fill={fill}
          fillOpacity={isDef ? 0.85 : 1}
          stroke={stroke}
          strokeWidth={sw}
        />
      );
    } else if (c.shape === "tri-down") {
      shapeEl = (
        <polygon
          points={`${c.x - 26},${c.y - 20} ${c.x + 26},${c.y - 20} ${c.x},${c.y + 24}`}
          fill={fill}
          fillOpacity={isDef ? 0.85 : 1}
          stroke={stroke}
          strokeWidth={sw}
        />
      );
    } else if (c.shape === "diamond") {
      shapeEl = (
        <polygon
          points={`${c.x},${c.y - 26} ${c.x + 26},${c.y} ${c.x},${c.y + 26} ${c.x - 26},${c.y}`}
          fill={fill}
          fillOpacity={isDef ? 0.85 : 1}
          stroke={stroke}
          strokeWidth={sw}
        />
      );
    } else if (c.shape === "tri-right") {
      shapeEl = (
        <polygon
          points={`${c.x - 20},${c.y - 24} ${c.x + 24},${c.y} ${c.x - 20},${c.y + 24}`}
          fill={fill}
          fillOpacity={isDef ? 0.85 : 1}
          stroke={stroke}
          strokeWidth={sw}
        />
      );
    } else if (c.shape === "tri-left") {
      shapeEl = (
        <polygon
          points={`${c.x + 20},${c.y - 24} ${c.x - 24},${c.y} ${c.x + 20},${c.y + 24}`}
          fill={fill}
          fillOpacity={isDef ? 0.85 : 1}
          stroke={stroke}
          strokeWidth={sw}
        />
      );
    } else {
      shapeEl = (
        <rect
          x={c.x - 22}
          y={c.y - 20}
          width={44}
          height={40}
          rx={6}
          fill={fill}
          fillOpacity={isDef ? 0.85 : 1}
          stroke={stroke}
          strokeWidth={sw}
        />
      );
    }

    return (
      <g key={c.key} className="cursor-pointer" onClick={() => setSelectedCenter(c.key)}>
        <circle cx={c.x} cy={c.y} r={30} fill="transparent" />
        {shapeEl}
        <text
          x={c.x}
          y={c.y + 4}
          textAnchor="middle"
          fontSize="10"
          fontWeight="bold"
          fill={isDef ? "#13110e" : "var(--text-main)"}
        >
          {c.name.slice(0, 2)}
        </text>
      </g>
    );
  };

  return (
    <div className="space-y-5">
      <InfoExplainer
        title="新手 30 秒讀懂「人類圖（Human Design BodyGraph）」"
        summary="人類圖不是算命吉凶，而是你的「原廠能量使用說明書」：告訴你最省力的決策權威、人生策略與九大中心運作方式。"
        details={[
          "系統以 NASA 星曆同步算出「出生當下（個性黑星·意識）」與「出生前太陽退行 88°（設計紅星·潛意識）」共 26 顆行星對應的 64 易經閘門與 36 條通道。",
          "有塗色的能量中心＝你穩定自帶的天賦引擎；空白能量中心＝你對外界高度敏銳的雷達與智慧來源（但也容易被別人影響）。",
          "點擊人體圖上任一個能量中心，右側會立刻給出專屬於你的「有色／空白」白話使用說明。",
        ]}
      />

      {/* Core Human Design Archetype Strip */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
            <Fingerprint className="w-5 h-5 text-[var(--accent-gold)]" />
            人類圖原廠說明書 · Human Design
          </h3>
          <span className="text-[11px] px-2.5 py-1 rounded-full glass-pill font-semibold">
            64 易經閘門 × 36 通道精算
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="surface-elevated rounded-xl p-3 space-y-0.5">
            <div className="text-[10px] text-[var(--text-muted)]">能量類型 Type</div>
            <div className="text-base font-extrabold text-[var(--accent-gold)]">{hd.type}</div>
            <div className="text-[11px] text-[var(--text-muted)]">{hd.typeEn} · {hd.definition}</div>
          </div>
          <div className="surface-elevated rounded-xl p-3 space-y-0.5">
            <div className="text-[10px] text-[var(--text-muted)]">人生策略 Strategy</div>
            <div className="text-sm font-extrabold">{hd.strategy}</div>
            <div className="text-[11px] tone-jade font-semibold">正向訊號：{hd.signature}</div>
          </div>
          <div className="surface-elevated rounded-xl p-3 space-y-0.5">
            <div className="text-[10px] text-[var(--text-muted)]">內在權威 Authority</div>
            <div className="text-sm font-extrabold tone-indigo">{hd.authority}</div>
            <div className="text-[11px] tone-cinnabar font-semibold">非我警示：{hd.notSelf}</div>
          </div>
          <div className="surface-elevated rounded-xl p-3 space-y-0.5">
            <div className="text-[10px] text-[var(--text-muted)]">人生角色 Profile</div>
            <div className="text-base font-extrabold text-[var(--accent-gold)]">
              {hd.profile} {hd.profileName}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">已定義 {hd.definedCenters.length}/9 中心</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="surface-elevated rounded-xl p-3.5 leading-relaxed">
            <strong className="text-[var(--accent-gold)]">你的類型白話指南：</strong>
            {hd.typePlainGuide}
          </div>
          <div className="surface-elevated rounded-xl p-3.5 leading-relaxed">
            <strong className="text-[var(--accent-cyan)]">最佳決策權威用法：</strong>
            {hd.authorityExplain}
          </div>
        </div>
      </div>

      {/* Interactive SVG BodyGraph + Focused Center Explainer + Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: SVG BodyGraph */}
        <div className="lg:col-span-5 surface-card rounded-2xl p-4 flex flex-col items-center justify-center">
          <svg viewBox="0 0 320 475" className="w-full max-w-[300px] h-auto select-none" role="img" aria-label="人類圖九大能量中心圖">
            {/* Subtle Human Silhouette Aura */}
            <ellipse cx="160" cy="245" rx="138" ry="222" fill="rgba(230,194,122,0.03)" stroke="var(--border-subtle)" strokeDasharray="4 6" />

            {/* Channels / Connections */}
            {BASE_LINKS.map(([a, b]) => {
              const pa = CENTER_POS[a];
              const pb = CENTER_POS[b];
              const key = [a, b].sort().join("-");
              const active = activePairs.has(key);
              return (
                <line
                  key={key}
                  x1={pa.x}
                  y1={pa.y}
                  x2={pb.x}
                  y2={pb.y}
                  stroke={active ? "var(--accent-cinnabar)" : "var(--border-subtle)"}
                  strokeWidth={active ? 4.2 : 1.6}
                  strokeLinecap="round"
                />
              );
            })}

            {/* 9 Centers */}
            {CENTERS_META.map((c) => renderShape(c))}
          </svg>
          <p className="text-[11px] text-[var(--text-muted)] text-center mt-1">
            點擊任一能量中心查看「有色／空白」專屬解說｜硃砂線＝已接通天賦通道
          </p>
          {/* Mobile 9-Center Quick-Tap Rail */}
          <div className="flex lg:hidden items-center gap-1.5 w-full overflow-x-auto pt-2.5 pb-0.5 no-scrollbar snap-x">
            {CENTERS_META.map((c) => {
              const isDef = definedSet.has(c.key);
              const isSel = selectedCenter === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setSelectedCenter(c.key)}
                  className={`snap-start shrink-0 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1 active:scale-95 ${
                    isSel
                      ? "btn-imperial border-transparent"
                      : "surface-elevated border-[var(--border-subtle)] text-[var(--text-main)]"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{
                      backgroundColor: isDef ? c.definedColor : "transparent",
                      border: `1.5px solid ${isSel ? "#fdf8ee" : isDef ? c.definedColor : "var(--text-muted)"}`,
                    }}
                  />
                  <span>{c.name.replace("中心", "").replace("（自我方向）", "")}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Center Detail + Profile + Connected Channels */}
        <div className="lg:col-span-7 space-y-4">
          {/* Selected Center Plain Explainer */}
          <div className="surface-card rounded-2xl p-4 sm:p-5 border border-[var(--accent-gold)]/40 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="font-bold text-base">
                {focusedCenter.name}（{focusedCenter.en}）
              </div>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                  isFocusedDefined
                    ? "bg-[var(--accent-gold)]/20 text-[var(--accent-gold)]"
                    : "bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)]"
                }`}
              >
                {isFocusedDefined ? "● 有色（穩定定義）" : "○ 空白（開放吸收）"}
              </span>
            </div>
            <p className="text-sm leading-relaxed">
              {isFocusedDefined ? focusedCenter.definedText : focusedCenter.undefinedText}
            </p>
          </div>

          {/* Profile & Incarnation Cross */}
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-2.5">
            <h4 className="font-bold text-sm flex items-center gap-2">
              <Compass className="w-4 h-4 text-[var(--accent-gold)]" />
              人生角色 {hd.profile}（{hd.profileName}）與輪迴交叉
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed">{hd.profileExplain}</p>
            <div className="text-xs surface-elevated rounded-xl px-3 py-2 text-[var(--text-muted)]">
              <strong className="text-[var(--accent-gold)]">輪迴交叉：</strong>
              {hd.incarnationCross}
              <div className="text-[10px] mt-0.5 opacity-80">
                設計紅星天文時刻（太陽退行 88°）：{hd.designDateUtc}
              </div>
            </div>
          </div>

          {/* Connected Channels */}
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h4 className="font-bold text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--accent-cyan)]" />
              你已接通的天賦通道（共 {hd.channels.length} 條）
            </h4>
            {hd.channels.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {hd.channels.map((ch) => (
                  <div key={ch.id} className="surface-elevated rounded-xl p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[var(--accent-gold)]">{ch.name}</span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded surface-card">
                        {ch.id}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">{ch.theme}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">
                無固定接通通道（反映者格局），你的天賦會隨流日行星過境而多元流動。
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Design (Red) vs Personality (Black) 13-Planet Gate.Line Columns + Live Gate Inspector */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-bold text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
            雙側行星閘門明細（紅星＝潛意識設計 ｜ 黑星＝意識個性）
          </h4>
          <span className="text-[11px] text-[var(--text-muted)]">點擊任一閘門查看對應易經卦與高低頻解說</span>
        </div>

        {HD_GATES_DB[selectedGate] && (
          <div className="surface-elevated rounded-xl p-3.5 border border-[var(--accent-gold)]/45 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="font-serif-editorial text-sm tone-cinnabar">
                第 {selectedGate} 號閘門 · {HD_GATES_DB[selectedGate].theme}
              </strong>
              <span className="text-[11px] px-2 py-0.5 rounded-full pill-gold font-bold">
                對應周易：《{HD_GATES_DB[selectedGate].iching}》
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div className="rounded-lg px-2.5 py-1.5 pill-jade">
                <strong>✦ 高頻天賦：</strong>
                {HD_GATES_DB[selectedGate].gift}
              </div>
              <div className="rounded-lg px-2.5 py-1.5 pill-cinnabar">
                <strong>▸ 低頻提醒：</strong>
                {HD_GATES_DB[selectedGate].shadow}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold tone-cinnabar">設計 Design（紅 · 出生前 88°）</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
              {hd.design.map((a) => {
                const isSel = selectedGate === a.gate;
                return (
                  <button
                    key={`d-${a.planet}`}
                    type="button"
                    onClick={() => setSelectedGate(a.gate)}
                    className={`rounded-lg px-2.5 py-1.5 flex items-center justify-between cursor-pointer border transition-all active:scale-95 ${
                      isSel
                        ? "bg-[var(--accent-cinnabar-bg)] border-[var(--accent-cinnabar)]"
                        : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <span className="text-[var(--text-muted)]">
                      {a.symbol} {a.planet}
                    </span>
                    <span className="font-mono font-bold tone-cinnabar">
                      {a.gate}.{a.line}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[var(--accent-gold)]">個性 Personality（黑 · 出生當下）</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
              {hd.personality.map((a) => {
                const isSel = selectedGate === a.gate;
                return (
                  <button
                    key={`p-${a.planet}`}
                    type="button"
                    onClick={() => setSelectedGate(a.gate)}
                    className={`rounded-lg px-2.5 py-1.5 flex items-center justify-between cursor-pointer border transition-all active:scale-95 ${
                      isSel
                        ? "bg-[var(--accent-gold-bg)] border-[var(--accent-gold)]"
                        : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <span className="text-[var(--text-muted)]">
                      {a.symbol} {a.planet}
                    </span>
                    <span className="font-mono font-bold text-[var(--accent-gold)]">
                      {a.gate}.{a.line}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

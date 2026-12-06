import type { ElementName } from "../types";
import { RUNE_BY_ID } from "./bindruneEngine";
import {
  CRYSTAL_BY_ID,
  CRYSTAL_CATALOG_15,
  type CrystalDef,
  type SpacerMetal,
} from "./crystalBraceletEngine";

export type BraceletTrayTheme = "travertine" | "velvet";

export interface BraceletRenderOptions {
  beads: string[];
  wristCm: number;
  beadMm: number;
  spacerMetal: SpacerMetal;
  charmRuneId: string | null;
  targetElements: ElementName[];
  trayTheme: BraceletTrayTheme;
  selectedBeadIdx?: number | null;
  hoveredBeadIdx?: number | null;
  showCenterCaption?: boolean;
}

export interface BeadHitPoint {
  index: number;
  x: number;
  y: number;
  r: number;
}

/** Deterministic PRNG so natural mineral inclusions never flicker across frames */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TRANSLUCENT_IDS = new Set([
  "rock_crystal",
  "green_phantom",
  "peridot",
  "citrine",
  "smoky_quartz",
  "gold_rutilated",
  "aquamarine",
  "amethyst",
  "sunstone",
]);

/**
 * Draw luxury boutique display tray backdrop (Travertine Marble or Obsidian Velvet)
 */
function drawJewelryTray(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: BraceletTrayTheme,
) {
  ctx.save();
  if (theme === "travertine") {
    // Warm luxury limestone / travertine daylight studio backdrop
    const bg = ctx.createRadialGradient(w * 0.34, h * 0.28, w * 0.05, w * 0.5, h * 0.52, w * 0.78);
    bg.addColorStop(0, "#faf6ef");
    bg.addColorStop(0.45, "#f0e8db");
    bg.addColorStop(0.82, "#e2d6c4");
    bg.addColorStop(1, "#d5c6b0");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle organic travertine mineral veins
    const rand = mulberry32(77701);
    ctx.save();
    for (let v = 0; v < 9; v++) {
      ctx.beginPath();
      const startY = h * (0.08 + v * 0.11 + (rand() - 0.5) * 0.06);
      ctx.moveTo(-20, startY);
      const cp1x = w * (0.28 + rand() * 0.14);
      const cp1y = startY + (rand() - 0.5) * h * 0.14;
      const cp2x = w * (0.62 + rand() * 0.18);
      const cp2y = startY + (rand() - 0.5) * h * 0.16;
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, w + 20, startY + (rand() - 0.5) * h * 0.12);
      ctx.strokeStyle = v % 2 === 0 ? "rgba(176, 154, 128, 0.13)" : "rgba(255, 252, 245, 0.35)";
      ctx.lineWidth = 1.2 + rand() * 3.5;
      ctx.stroke();
    }
    ctx.restore();

    // Subtle stone micro-speckle texture
    for (let i = 0; i < 420; i++) {
      const px = rand() * w;
      const py = rand() * h;
      const r = 0.5 + rand() * 1.3;
      ctx.fillStyle =
        rand() > 0.5 ? "rgba(130, 112, 92, 0.045)" : "rgba(255, 255, 255, 0.08)";
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Minimalist recessed jewelry tray inner hairline bevel
    const pad = w * 0.048;
    ctx.strokeStyle = "rgba(168, 140, 102, 0.28)";
    ctx.lineWidth = Math.max(1, w * 0.0018);
    ctx.beginPath();
    ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, w * 0.036);
    ctx.stroke();
  } else {
    // Deep Obsidian Velvet Jewelry Tray with warm studio spotlight
    const bg = ctx.createRadialGradient(w * 0.42, h * 0.34, w * 0.04, w * 0.5, h * 0.5, w * 0.72);
    bg.addColorStop(0, "#1c1a27");
    bg.addColorStop(0.5, "#111019");
    bg.addColorStop(1, "#06060b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle velvet weave micro-grain
    const rand = mulberry32(99103);
    for (let i = 0; i < 520; i++) {
      const px = rand() * w;
      const py = rand() * h;
      ctx.fillStyle =
        rand() > 0.5 ? "rgba(255, 240, 210, 0.025)" : "rgba(0, 0, 0, 0.14)";
      ctx.fillRect(px, py, 1.5, 1.5);
    }

    // Subtle brushed champagne-gold hairline tray trim
    const pad = w * 0.048;
    ctx.strokeStyle = "rgba(216, 179, 106, 0.24)";
    ctx.lineWidth = Math.max(1, w * 0.0018);
    ctx.beginPath();
    ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, w * 0.036);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw photorealistic mineral-accurate gemstone bead with:
 * - Directional cast shadow + translucent colored caustic bleed onto the tray
 * - Internal mineral inclusions (Green Phantom strata, Rutile gold needles, Tiger's Eye chatoyancy,
 *   Sunstone copper spangles, Lapis pyrite, Moonstone blue adularescence, Nanhong banding, etc.)
 * - Translucent internal silk thread visible through clear/quartz beads
 * - Dual curved studio softbox specular reflections & Fresnel rim polish
 */
export function drawPhotorealisticBead(
  ctx: CanvasRenderingContext2D,
  crystal: CrystalDef,
  x: number,
  y: number,
  r: number,
  options: {
    seed: number;
    tangentAngleRad?: number;
    trayTheme?: BraceletTrayTheme;
    drawShadow?: boolean;
  },
) {
  const {
    seed,
    tangentAngleRad = 0,
    trayTheme = "travertine",
    drawShadow = true,
  } = options;
  const rand = mulberry32(seed);
  const isTranslucent = TRANSLUCENT_IDS.has(crystal.id);

  ctx.save();

  // ── 1. Ambient Occlusion + Directional Studio Cast Shadow + Colored Caustic Leak ──
  if (drawShadow) {
    // Broad soft directional cast shadow (keylight from top-left)
    ctx.save();
    const shX = x + r * 0.26;
    const shY = y + r * 0.34;
    const shGrad = ctx.createRadialGradient(shX, shY, r * 0.15, shX, shY, r * 1.24);
    if (trayTheme === "travertine") {
      shGrad.addColorStop(0, "rgba(54, 40, 28, 0.36)");
      shGrad.addColorStop(0.55, "rgba(68, 52, 36, 0.16)");
      shGrad.addColorStop(1, "rgba(68, 52, 36, 0)");
    } else {
      shGrad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
      shGrad.addColorStop(0.6, "rgba(0, 0, 0, 0.34)");
      shGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    }
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(shX, shY, r * 1.15, r * 1.06, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Tight dark contact occlusion shadow right underneath bead
    const aoGrad = ctx.createRadialGradient(x + r * 0.08, y + r * 0.14, r * 0.3, x + r * 0.08, y + r * 0.14, r * 1.04);
    aoGrad.addColorStop(0, trayTheme === "travertine" ? "rgba(38, 28, 20, 0.42)" : "rgba(0,0,0,0.8)");
    aoGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aoGrad;
    ctx.beginPath();
    ctx.arc(x + r * 0.08, y + r * 0.14, r * 1.04, 0, Math.PI * 2);
    ctx.fill();

    // Optical colored caustic glow cast onto the tray by translucent crystals!
    if (isTranslucent) {
      const caustX = x + r * 0.42;
      const caustY = y + r * 0.46;
      const caustGrad = ctx.createRadialGradient(caustX, caustY, 0, caustX, caustY, r * 0.72);
      caustGrad.addColorStop(0, crystal.midHex);
      caustGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalAlpha = trayTheme === "travertine" ? 0.34 : 0.26;
      ctx.fillStyle = caustGrad;
      ctx.beginPath();
      ctx.ellipse(caustX, caustY, r * 0.65, r * 0.5, 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ── 2. Clip inside bead sphere ──
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();

  // Base volumetric spherical gradient (offset top-left lighting)
  const baseGrad = ctx.createRadialGradient(
    x - r * 0.32,
    y - r * 0.34,
    r * 0.06,
    x + r * 0.06,
    y + r * 0.08,
    r * 1.08,
  );
  if (crystal.id === "rock_crystal") {
    baseGrad.addColorStop(0, "#ffffff");
    baseGrad.addColorStop(0.32, "#f2f6fb");
    baseGrad.addColorStop(0.72, "#ced8e6");
    baseGrad.addColorStop(0.92, "#97a5b8");
    baseGrad.addColorStop(1, "#6c7a8e");
  } else if (crystal.id === "green_phantom") {
    baseGrad.addColorStop(0, "#f5fdf9");
    baseGrad.addColorStop(0.38, "#d4f0e4");
    baseGrad.addColorStop(0.78, "#7eb89f");
    baseGrad.addColorStop(1, "#1e4d3a");
  } else if (crystal.id === "gold_rutilated") {
    baseGrad.addColorStop(0, "#fffef8");
    baseGrad.addColorStop(0.38, "#f5ebd4");
    baseGrad.addColorStop(0.76, "#cfb788");
    baseGrad.addColorStop(1, "#82683b");
  } else {
    baseGrad.addColorStop(0, crystal.highlightHex);
    baseGrad.addColorStop(0.42, crystal.midHex);
    baseGrad.addColorStop(0.84, crystal.deepHex);
    baseGrad.addColorStop(1, "#09080c");
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);

  // Subtle internal silk thread passing through clear / semi-clear crystals
  if (
    crystal.id === "rock_crystal" ||
    crystal.id === "gold_rutilated" ||
    crystal.id === "citrine" ||
    crystal.id === "peridot" ||
    crystal.id === "aquamarine" ||
    crystal.id === "green_phantom"
  ) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tangentAngleRad);
    ctx.strokeStyle =
      crystal.id === "rock_crystal"
        ? "rgba(255,255,255,0.48)"
        : "rgba(255,250,235,0.24)";
    ctx.lineWidth = Math.max(1.2, r * 0.13);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
    ctx.strokeStyle = "rgba(40, 35, 30, 0.14)";
    ctx.lineWidth = Math.max(0.8, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(-r, r * 0.05);
    ctx.lineTo(r, r * 0.05);
    ctx.stroke();
    ctx.restore();
  }

  // ── 3. Authentic Per-Mineral Procedural Internal Textures ──
  if (crystal.id === "green_phantom") {
    // Layered mossy emerald mountain phantom strata in lower half of clear quartz
    ctx.save();
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      const baseY = y + r * (0.05 + layer * 0.2);
      ctx.moveTo(x - r * 1.1, y + r * 1.1);
      ctx.lineTo(x - r * 1.1, baseY + r * 0.15);
      ctx.quadraticCurveTo(x - r * 0.35, baseY - r * (0.28 - layer * 0.04), x + r * 0.05, baseY - r * (0.04 + layer * 0.02));
      ctx.quadraticCurveTo(x + r * 0.42, baseY - r * (0.24 - layer * 0.03), x + r * 1.1, baseY + r * 0.2);
      ctx.lineTo(x + r * 1.1, y + r * 1.1);
      ctx.closePath();
      ctx.fillStyle =
        layer === 0
          ? "rgba(12, 92, 62, 0.42)"
          : layer === 1
          ? "rgba(6, 72, 48, 0.62)"
          : "rgba(4, 48, 32, 0.82)";
      ctx.fill();
    }
    // Fine chlorite mineral moss flecks
    for (let i = 0; i < 22; i++) {
      const fx = x + (rand() - 0.5) * r * 1.4;
      const fy = y + rand() * r * 0.9;
      ctx.fillStyle = rand() > 0.4 ? "rgba(52, 211, 153, 0.36)" : "rgba(6, 78, 59, 0.55)";
      ctx.beginPath();
      ctx.arc(fx, fy, 0.6 + rand() * r * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (crystal.id === "gold_rutilated") {
    // Crisscrossing metallic 24K golden rutile hair needles suspended inside crystal
    ctx.save();
    const needleCount = 15;
    for (let i = 0; i < needleCount; i++) {
      const a = (rand() - 0.5) * Math.PI * 0.85 + 0.35;
      const offset = (rand() - 0.5) * r * 1.15;
      const nx = -Math.sin(a) * offset;
      const ny = Math.cos(a) * offset;
      const len = r * (0.75 + rand() * 0.65);
      const x1 = x + nx - Math.cos(a) * len;
      const y1 = y + ny - Math.sin(a) * len;
      const x2 = x + nx + Math.cos(a) * len;
      const y2 = y + ny + Math.sin(a) * len;
      const ng = ctx.createLinearGradient(x1, y1, x2, y2);
      ng.addColorStop(0, "rgba(180, 120, 22, 0.25)");
      ng.addColorStop(0.5, "rgba(255, 226, 122, 0.92)");
      ng.addColorStop(1, "rgba(161, 98, 7, 0.3)");
      ctx.strokeStyle = ng;
      ctx.lineWidth = Math.max(0.65, r * (0.028 + rand() * 0.032));
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (crystal.id === "tigers_eye") {
    // Authentic fibrous mahogany bands + sweeping golden chatoyant cat's-eye silk band
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.42 + (rand() - 0.5) * 0.25);
    for (let b = -8; b <= 8; b++) {
      const by = (b / 8) * r;
      ctx.fillStyle =
        Math.abs(b) <= 1
          ? "rgba(253, 212, 92, 0.72)"
          : Math.abs(b) === 2
          ? "rgba(217, 138, 32, 0.45)"
          : b % 2 === 0
          ? "rgba(64, 28, 10, 0.48)"
          : "rgba(120, 56, 16, 0.3)";
      ctx.fillRect(-r * 1.2, by - r * 0.06, r * 2.4, r * 0.13);
    }
    // Luminous cat's-eye optical silk highlight
    const silkGrad = ctx.createLinearGradient(0, -r * 0.35, 0, r * 0.35);
    silkGrad.addColorStop(0, "rgba(255, 232, 145, 0)");
    silkGrad.addColorStop(0.5, "rgba(255, 238, 165, 0.78)");
    silkGrad.addColorStop(1, "rgba(255, 232, 145, 0)");
    ctx.fillStyle = silkGrad;
    ctx.fillRect(-r, -r * 0.35, r * 2, r * 0.7);
    ctx.restore();
  } else if (crystal.id === "sunstone") {
    // Sparkling microscopic copper & gold aventurescence spangles
    ctx.save();
    for (let i = 0; i < 28; i++) {
      const a = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * r * 0.84;
      const sx = x + Math.cos(a) * dist;
      const sy = y + Math.sin(a) * dist;
      const sr = Math.max(0.65, r * (0.025 + rand() * 0.048));
      ctx.fillStyle =
        rand() > 0.35
          ? "rgba(255, 234, 158, 0.85)"
          : "rgba(251, 146, 60, 0.75)";
      ctx.beginPath();
      ctx.ellipse(sx, sy, sr * 1.4, sr * 0.85, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (crystal.id === "nanhong_agate") {
    // Waxy creamy persimmon-red chalcedony with organic curved banding
    ctx.save();
    for (let b = 0; b < 4; b++) {
      ctx.strokeStyle =
        b % 2 === 0 ? "rgba(255, 220, 200, 0.24)" : "rgba(120, 14, 14, 0.24)";
      ctx.lineWidth = r * (0.08 + rand() * 0.07);
      ctx.beginPath();
      ctx.arc(x + r * 0.35, y + r * 0.25, r * (0.45 + b * 0.22), Math.PI * 0.7, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.restore();
  } else if (crystal.id === "moonstone") {
    // Ethereal electric-blue adularescence glow crescent floating inside pearlescent stone
    ctx.save();
    const sheen = ctx.createRadialGradient(
      x - r * 0.14,
      y - r * 0.18,
      r * 0.05,
      x - r * 0.08,
      y - r * 0.12,
      r * 0.76,
    );
    sheen.addColorStop(0, "rgba(186, 236, 255, 0.92)");
    sheen.addColorStop(0.4, "rgba(96, 178, 255, 0.56)");
    sheen.addColorStop(0.78, "rgba(129, 140, 248, 0.22)");
    sheen.addColorStop(1, "rgba(186, 230, 253, 0)");
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (crystal.id === "lapis_lazuli") {
    // Ultramarine stone flecked with metallic gold pyrite dust & delicate ivory calcite wisps
    ctx.save();
    for (let v = 0; v < 2; v++) {
      ctx.strokeStyle = "rgba(226, 232, 240, 0.24)";
      ctx.lineWidth = Math.max(0.7, r * 0.055);
      ctx.beginPath();
      ctx.moveTo(x - r * 0.75, y + (rand() - 0.5) * r * 0.9);
      ctx.quadraticCurveTo(x, y + (rand() - 0.5) * r * 0.7, x + r * 0.8, y + (rand() - 0.5) * r * 0.9);
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const a = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * r * 0.85;
      ctx.fillStyle = rand() > 0.28 ? "rgba(253, 224, 71, 0.88)" : "rgba(245, 158, 11, 0.75)";
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * dist, y + Math.sin(a) * dist, Math.max(0.55, r * 0.035 * rand() + 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (crystal.id === "obsidian") {
    // Mirror-black volcanic glass with subtle bronze-gold concentric sheen eye
    ctx.save();
    const eye = ctx.createRadialGradient(x + r * 0.14, y + r * 0.16, r * 0.04, x + r * 0.14, y + r * 0.16, r * 0.58);
    eye.addColorStop(0, "rgba(217, 176, 98, 0.34)");
    eye.addColorStop(0.45, "rgba(146, 108, 48, 0.18)");
    eye.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = eye;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (crystal.id === "amethyst" || crystal.id === "aquamarine" || crystal.id === "citrine" || crystal.id === "peridot" || crystal.id === "smoky_quartz") {
    // Delicate natural crystalline ice-veil / color zoning feather inside translucent quartz/beryl
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = Math.max(0.8, r * 0.06);
    ctx.beginPath();
    ctx.arc(x + r * 0.22, y + r * 0.28, r * 0.58, Math.PI * 0.9, Math.PI * 1.65);
    ctx.stroke();
    ctx.restore();
  } else if (crystal.id === "green_aventurine") {
    // Fine shimmering fuchsite mica sparkles inside milky celadon jade
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const a = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * r * 0.82;
      ctx.fillStyle = "rgba(209, 250, 229, 0.52)";
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * dist, y + Math.sin(a) * dist, Math.max(0.5, r * 0.032), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ── 4. Subsurface Internal Refraction Caustic Crescent (Bottom-Right) ──
  const innerCaustic = ctx.createRadialGradient(
    x + r * 0.34,
    y + r * 0.38,
    r * 0.04,
    x + r * 0.26,
    y + r * 0.3,
    r * 0.72,
  );
  innerCaustic.addColorStop(0, isTranslucent ? "rgba(255, 255, 255, 0.62)" : "rgba(255, 255, 255, 0.22)");
  innerCaustic.addColorStop(0.45, crystal.highlightHex + "55");
  innerCaustic.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = innerCaustic;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // ── 5. Deep Fresnel Rim Vignette for 3D Spherical Volume ──
  const rim = ctx.createRadialGradient(x, y, r * 0.62, x, y, r);
  rim.addColorStop(0, "rgba(0, 0, 0, 0)");
  rim.addColorStop(0.84, "rgba(12, 10, 18, 0.16)");
  rim.addColorStop(1, "rgba(8, 6, 12, 0.48)");
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // ── 6. Dual Studio Softbox Specular Reflections (Polished Gem Glass Shine!) ──
  // Primary curved softbox highlight (upper-left)
  ctx.save();
  ctx.translate(x - r * 0.34, y - r * 0.36);
  ctx.rotate(-0.62);
  const specGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.36);
  specGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
  specGrad.addColorStop(0.48, "rgba(255, 255, 255, 0.54)");
  specGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = specGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.34, r * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Razor-sharp pinpoint window glint inside the softbox highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.beginPath();
  ctx.ellipse(-r * 0.04, -r * 0.02, r * 0.13, r * 0.065, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Secondary micro rim bounce glint (bottom-right)
  ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
  ctx.beginPath();
  ctx.ellipse(x + r * 0.44, y + r * 0.46, r * 0.12, r * 0.055, -0.68, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draw a sculpted 3D fluted metallic rondelle spacer oriented tangent to the bracelet ring
 */
function drawMetallicSpacer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  beadR: number,
  tangentAngleRad: number,
  metal: SpacerMetal,
) {
  const halfLen = beadR * 0.14;
  const halfRad = beadR * 0.46;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tangentAngleRad);

  // Tiny contact shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
  ctx.beginPath();
  ctx.roundRect(-halfLen + 1.5, -halfRad + 2, halfLen * 2, halfRad * 2, halfLen);
  ctx.fill();

  // 5-stop anisotropic cylindrical metallic shading
  const grad = ctx.createLinearGradient(0, -halfRad, 0, halfRad);
  if (metal === "gold_18k") {
    grad.addColorStop(0, "#7c5318");
    grad.addColorStop(0.24, "#fff0b8");
    grad.addColorStop(0.5, "#d8a448");
    grad.addColorStop(0.78, "#f7dc88");
    grad.addColorStop(1, "#5c3b0e");
  } else if (metal === "silver_925") {
    grad.addColorStop(0, "#475569");
    grad.addColorStop(0.24, "#ffffff");
    grad.addColorStop(0.5, "#94a3b8");
    grad.addColorStop(0.78, "#e2e8f0");
    grad.addColorStop(1, "#334155");
  } else {
    grad.addColorStop(0, "#09090b");
    grad.addColorStop(0.26, "#71717a");
    grad.addColorStop(0.5, "#18181b");
    grad.addColorStop(0.78, "#52525b");
    grad.addColorStop(1, "#000000");
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(-halfLen, -halfRad, halfLen * 2, halfRad * 2, halfLen);
  ctx.fill();

  // Micro-bevel highlight edge
  ctx.strokeStyle =
    metal === "gold_18k"
      ? "rgba(255, 248, 220, 0.55)"
      : metal === "silver_925"
      ? "rgba(255, 255, 255, 0.65)"
      : "rgba(161, 161, 170, 0.4)";
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw a luxury cast-metal Nordic Elder Futhark Coin Medallion Pendant hanging cleanly from the bracelet
 */
function drawNordicCharmPendant(
  ctx: CanvasRenderingContext2D,
  attachX: number,
  attachY: number,
  radius: number,
  metal: SpacerMetal,
  glyph: string,
  trayTheme: BraceletTrayTheme,
) {
  const bailTopY = attachY + radius * 0.25;
  const medalCy = attachY + radius * 1.9;

  ctx.save();
  // Cast shadow on tray
  ctx.save();
  const sh = ctx.createRadialGradient(
    attachX + radius * 0.22,
    medalCy + radius * 0.28,
    radius * 0.15,
    attachX + radius * 0.22,
    medalCy + radius * 0.28,
    radius * 1.25,
  );
  sh.addColorStop(0, trayTheme === "travertine" ? "rgba(52, 38, 24, 0.34)" : "rgba(0,0,0,0.75)");
  sh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.arc(attachX + radius * 0.22, medalCy + radius * 0.28, radius * 1.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const metalGrad = ctx.createLinearGradient(
    attachX - radius,
    medalCy - radius,
    attachX + radius,
    medalCy + radius,
  );
  if (metal === "gold_18k") {
    metalGrad.addColorStop(0, "#fff2bd");
    metalGrad.addColorStop(0.35, "#dfa94a");
    metalGrad.addColorStop(0.7, "#b67c22");
    metalGrad.addColorStop(1, "#6f470f");
  } else if (metal === "silver_925") {
    metalGrad.addColorStop(0, "#ffffff");
    metalGrad.addColorStop(0.38, "#cbd5e1");
    metalGrad.addColorStop(0.72, "#94a3b8");
    metalGrad.addColorStop(1, "#475569");
  } else {
    metalGrad.addColorStop(0, "#52525b");
    metalGrad.addColorStop(0.45, "#27272a");
    metalGrad.addColorStop(1, "#09090b");
  }

  // Sculpted bail & jump ring connecting to the bracelet
  ctx.strokeStyle = metalGrad;
  ctx.lineWidth = Math.max(2.2, radius * 0.17);
  ctx.beginPath();
  ctx.ellipse(attachX, bailTopY + radius * 0.34, radius * 0.24, radius * 0.38, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Outer beveled coin rim
  ctx.fillStyle = metalGrad;
  ctx.beginPath();
  ctx.arc(attachX, medalCy, radius, 0, Math.PI * 2);
  ctx.fill();

  // Recessed brushed metallic coin interior
  const innerR = radius * 0.81;
  const innerGrad = ctx.createRadialGradient(
    attachX - innerR * 0.25,
    medalCy - innerR * 0.25,
    innerR * 0.05,
    attachX,
    medalCy,
    innerR,
  );
  if (metal === "gold_18k") {
    innerGrad.addColorStop(0, "#2b2114");
    innerGrad.addColorStop(1, "#140e08");
  } else if (metal === "silver_925") {
    innerGrad.addColorStop(0, "#242a35");
    innerGrad.addColorStop(1, "#0f131a");
  } else {
    innerGrad.addColorStop(0, "#1c1c22");
    innerGrad.addColorStop(1, "#08080b");
  }
  ctx.fillStyle = innerGrad;
  ctx.beginPath();
  ctx.arc(attachX, medalCy, innerR, 0, Math.PI * 2);
  ctx.fill();

  // Inner filigree gold/silver ring
  ctx.strokeStyle = metal === "silver_925" ? "rgba(226,232,240,0.45)" : "rgba(247,215,134,0.45)";
  ctx.lineWidth = Math.max(0.8, radius * 0.045);
  ctx.beginPath();
  ctx.arc(attachX, medalCy, innerR * 0.88, 0, Math.PI * 2);
  ctx.stroke();

  // Engraved glowing Elder Futhark Rune Glyph
  ctx.fillStyle = metal === "silver_925" ? "#f1f5f9" : "#fde68a";
  ctx.font = `700 ${Math.round(radius * 0.96)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(glyph, attachX, medalCy + radius * 0.04);

  ctx.restore();
}

/**
 * Render the complete Photorealistic Luxury Crystal Bracelet onto a Canvas2D context.
 * Returns exact bead hit-test coordinates in logical canvas coordinates.
 */
export function renderBraceletToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: BraceletRenderOptions,
): BeadHitPoint[] {
  const {
    beads,
    wristCm,
    beadMm,
    spacerMetal,
    charmRuneId,
    targetElements,
    trayTheme,
    selectedBeadIdx = null,
    hoveredBeadIdx = null,
    showCenterCaption = true,
  } = options;

  drawJewelryTray(ctx, width, height, trayTheme);

  const count = Math.max(beads.length, 1);
  const cx = width * 0.5;
  const cy = charmRuneId ? height * 0.455 : height * 0.5;
  const ringR = Math.min(width, height) * (charmRuneId ? 0.312 : 0.342);
  // Calculate authentic closely-nested bead radius with room for metallic rondelle spacers
  const circumference = 2 * Math.PI * ringR;
  const maxBeadR = (circumference / count) * 0.435;
  const beadR = Math.min(width * 0.072, Math.max(width * 0.036, maxBeadR));

  // Subtle braided silk cord circle underneath all beads
  ctx.save();
  ctx.strokeStyle =
    trayTheme === "travertine" ? "rgba(138, 114, 88, 0.38)" : "rgba(218, 185, 122, 0.32)";
  ctx.lineWidth = Math.max(1.8, beadR * 0.14);
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Compute bead centers
  const hitPoints: BeadHitPoint[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    hitPoints.push({
      index: i,
      x: cx + Math.cos(angle) * ringR,
      y: cy + Math.sin(angle) * ringR,
      r: beadR,
    });
  }

  // Draw sculpted metallic rondelle spacers between every pair of beads
  for (let i = 0; i < count; i++) {
    const midAngle = ((i + 0.5) / count) * Math.PI * 2 - Math.PI / 2;
    const sx = cx + Math.cos(midAngle) * ringR;
    const sy = cy + Math.sin(midAngle) * ringR;
    drawMetallicSpacer(ctx, sx, sy, beadR, midAngle + Math.PI / 2, spacerMetal);
  }

  // Draw optional Nordic Elder Futhark metallic pendant hanging gracefully at the bottom
  if (charmRuneId && RUNE_BY_ID[charmRuneId]) {
    const charmR = Math.max(beadR * 0.86, width * 0.044);
    drawNordicCharmPendant(
      ctx,
      cx,
      cy + ringR + beadR * 0.45,
      charmR,
      spacerMetal,
      RUNE_BY_ID[charmRuneId].glyph,
      trayTheme,
    );
  }

  // Draw all photorealistic crystal beads
  for (let i = 0; i < count; i++) {
    const crystal = CRYSTAL_BY_ID[beads[i]] || CRYSTAL_CATALOG_15[0];
    const pt = hitPoints[i];
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    drawPhotorealisticBead(ctx, crystal, pt.x, pt.y, pt.r, {
      seed: 1009 * (i + 1) + crystal.id.charCodeAt(0) * 37 + crystal.id.length * 13,
      tangentAngleRad: angle + Math.PI / 2,
      trayTheme,
      drawShadow: true,
    });
  }

  // Delicate champagne-gold jeweler's focus reticle on hovered / selected bead
  if (hoveredBeadIdx !== null && hitPoints[hoveredBeadIdx] && hoveredBeadIdx !== selectedBeadIdx) {
    const pt = hitPoints[hoveredBeadIdx];
    ctx.save();
    ctx.strokeStyle =
      trayTheme === "travertine" ? "rgba(180, 128, 48, 0.6)" : "rgba(253, 224, 130, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r + 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (selectedBeadIdx !== null && hitPoints[selectedBeadIdx]) {
    const pt = hitPoints[selectedBeadIdx];
    ctx.save();
    ctx.strokeStyle = trayTheme === "travertine" ? "#b45309" : "#f6cf78";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r + 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Micro diamond index marker above selected bead
    ctx.fillStyle = trayTheme === "travertine" ? "#b45309" : "#fde68a";
    ctx.beginPath();
    ctx.arc(pt.x, pt.y - pt.r - 5.5, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Minimalist luxury editorial engraving inside the bracelet ring
  if (showCenterCaption) {
    const titleColor = trayTheme === "travertine" ? "#3b2c1e" : "#f5e3be";
    const subColor = trayTheme === "travertine" ? "#7a634b" : "#a3998b";
    const focusCrystal =
      selectedBeadIdx !== null ? CRYSTAL_BY_ID[beads[selectedBeadIdx]] : null;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = trayTheme === "travertine" ? "rgba(154, 114, 58, 0.72)" : "rgba(218, 178, 102, 0.65)";
    ctx.font = `600 ${Math.round(width * 0.019)}px Georgia, serif`;
    ctx.fillText("MINGLI ATELIER", cx, cy - height * 0.068);

    ctx.fillStyle = titleColor;
    ctx.font = `700 ${Math.round(width * 0.044)}px "Noto Serif TC", "Songti TC", Georgia, serif`;
    ctx.fillText(`補${targetElements.join("・")}能量串`, cx, cy - height * 0.014);

    ctx.fillStyle = subColor;
    ctx.font = `500 ${Math.round(width * 0.024)}px ui-monospace, SFMono-Regular, monospace`;
    ctx.fillText(`${wristCm.toFixed(1)} cm · ${beadMm}mm × ${count} 顆`, cx, cy + height * 0.036);

    if (focusCrystal && selectedBeadIdx !== null) {
      ctx.fillStyle = trayTheme === "travertine" ? "#9a3412" : "#e5c07b";
      ctx.font = `600 ${Math.round(width * 0.022)}px "Noto Serif TC", sans-serif`;
      ctx.fillText(`#${selectedBeadIdx + 1} ${focusCrystal.nameZh}`, cx, cy + height * 0.076);
    }
    ctx.restore();
  }

  return hitPoints;
}

/**
 * Render a 1200×1200 Photorealistic Boutique Crystal Spec Card directly to PNG Data URL
 * (What the user sees in the studio IS what downloads — ready to hand straight to a crystal artisan!)
 */
export function renderBraceletSpecCardDataUrl(options: {
  beads: string[];
  wristCm: number;
  beadMm: number;
  spacerMetal: SpacerMetal;
  charmRuneId: string | null;
  targetElements: ElementName[];
  trayTheme: BraceletTrayTheme;
  userName?: string;
}): string {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1200;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const isLight = options.trayTheme === "travertine";
  drawJewelryTray(ctx, 1200, 1200, options.trayTheme);

  // Header typography
  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = isLight ? "#9a723a" : "#d8b36a";
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText("MINGLI ATELIER · EAST × LIBER 777 FINE MINERAL BESPOKE", 600, 96);

  ctx.fillStyle = isLight ? "#2a1f16" : "#f7ebd2";
  ctx.font = '700 40px "Noto Serif TC", "Songti TC", Georgia, serif';
  ctx.fillText(
    `${options.userName ? `${options.userName} · ` : ""}補${options.targetElements.join("・")}專屬能量手串規格卡`,
    600,
    148,
  );
  ctx.restore();

  // Render the photorealistic bracelet centered in the upper-middle gallery showcase
  ctx.save();
  ctx.translate(150, 165);
  // Temporarily draw bracelet without re-drawing the full tray background
  const subCanvas = document.createElement("canvas");
  subCanvas.width = 900;
  subCanvas.height = 760;
  const subCtx = subCanvas.getContext("2d");
  if (subCtx) {
    renderBraceletToCanvas(subCtx, 900, 760, {
      ...options,
      selectedBeadIdx: null,
      hoveredBeadIdx: null,
      showCenterCaption: true,
    });
    // Feather-blend or draw cleanly inside subtle showcase vignette
    ctx.drawImage(subCanvas, 0, 0);
  }
  ctx.restore();

  // Bottom Boutique Specification Ledger Card
  const tally: Record<string, number> = {};
  for (const id of options.beads) tally[id] = (tally[id] || 0) + 1;
  const items = Object.entries(tally)
    .sort((a, b) => b[1] - a[1])
    .map(([id, cnt]) => ({ crystal: CRYSTAL_BY_ID[id], cnt }))
    .filter((x) => Boolean(x.crystal));

  ctx.save();
  ctx.fillStyle = isLight ? "rgba(255, 252, 246, 0.88)" : "rgba(16, 15, 24, 0.88)";
  ctx.strokeStyle = isLight ? "rgba(168, 140, 102, 0.35)" : "rgba(216, 179, 106, 0.32)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(96, 938, 1008, 178, 22);
  ctx.fill();
  ctx.stroke();

  const spacerLabel =
    options.spacerMetal === "gold_18k"
      ? "18K 香檳金隔珠"
      : options.spacerMetal === "silver_925"
      ? "925 純銀隔珠"
      : "切面黑瑪瑙隔珠";
  const charmLabel =
    options.charmRuneId && RUNE_BY_ID[options.charmRuneId]
      ? `北歐吊墜 ${RUNE_BY_ID[options.charmRuneId].glyph} ${RUNE_BY_ID[options.charmRuneId].nameEn}`
      : "無金屬吊墜";

  ctx.textAlign = "center";
  ctx.fillStyle = isLight ? "#6b543e" : "#c7b89c";
  ctx.font = '600 20px "Noto Serif TC", sans-serif';
  ctx.fillText(
    `淨手圍 ${options.wristCm.toFixed(1)} cm  ｜  珠徑 ${options.beadMm}mm × ${options.beads.length} 顆  ｜  ${spacerLabel}  ｜  ${charmLabel}`,
    600,
    984,
  );

  // Draw photorealistic mini crystal swatches + counts in the spec ledger!
  const visibleItems = items.slice(0, 5);
  const colW = 940 / Math.max(visibleItems.length, 1);
  visibleItems.forEach(({ crystal, cnt }, idx) => {
    const ix = 130 + colW * (idx + 0.5);
    const iy = 1044;
    drawPhotorealisticBead(ctx, crystal, ix - 48, iy, 16, {
      seed: 551 * (idx + 1) + crystal.id.charCodeAt(0),
      trayTheme: options.trayTheme,
      drawShadow: false,
    });
    ctx.textAlign = "left";
    ctx.fillStyle = isLight ? "#2a1f16" : "#f7ebd2";
    ctx.font = '700 20px "Noto Serif TC", sans-serif';
    ctx.fillText(crystal.nameZh, ix - 24, iy - 4);
    ctx.fillStyle = isLight ? "#9a3412" : "#e5c07b";
    ctx.font = '700 17px ui-monospace, monospace';
    ctx.fillText(`補${crystal.wuxing} · ×${cnt} 顆`, ix - 24, iy + 20);
  });
  ctx.restore();

  return canvas.toDataURL("image/png");
}

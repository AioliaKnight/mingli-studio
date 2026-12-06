"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RotateCcw, ZoomIn, ZoomOut, Play, Pause, Compass } from "lucide-react";
import {
  COLOR_SCALES_META,
  HERMETIC_THREE_VEILS,
  KABBALAH_22_PATHS,
  LIGHTNING_FLASH_SEQUENCE,
  PATH_BY_NUMBER,
  SEPHIROTH_MAP,
  SEPHIROTH_NODES,
  SERPENT_OF_WISDOM_NODES,
  SERPENT_OF_WISDOM_PATHS,
  type ColorScaleKey,
  type ColorScaleSwatch,
  type KabbalahSpreadReport,
  type SephirahId,
} from "@/lib/data/kabbalahTreeDB";

export type KabbalahPathLabelMode = "tarot" | "path" | "letter" | "clean";

interface KabbalahTree3DCanvasProps {
  report: KabbalahSpreadReport;
  flowMode: "lightning" | "serpent";
  colorScale: ColorScaleKey;
  showThreeVeils: boolean;
  qliphothMode: boolean;
  pathLabelMode: KabbalahPathLabelMode;
  selectedSphereId: SephirahId | null;
  selectedPathNumber: number | null;
  onSelectSphere: (id: SephirahId) => void;
  onSelectPath: (pathNumber: number) => void;
  onFallbackTo2D?: () => void;
}

/** Generate a smooth radial glow texture on an offscreen canvas */
function createGlowTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.36, midRgba);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Deterministic procedural 256×256 Liber 777 crystal texture for each Sephirah × Color Scale:
 * - Supports authentic Golden Dawn Quartered 4-Element Malkuth (Citrine/Olive/Russet/Black)
 * - Supports Emperor Scale Quartered + Gold Flecks
 * - Supports Empress Scale Flecked multi-color crystalline particles & Rayed starbursts (Black rayed Yellow)
 */
function createLiber777SphereTexture(
  swatch: ColorScaleSwatch,
  seed: number,
): THREE.CanvasTexture | null {
  if (!swatch.effect) return null;

  const w = 256;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const effect = swatch.effect;

  if (effect.type === "quartered") {
    // Authentic Golden Dawn Malkuth 4-Element Quartering mapped onto equirectangular sphere UV:
    // Top cap (Air=Citrine), Bottom cap (Earth=Black), Right band (Water=Olive), Left band (Fire=Russet)
    const [citrine, olive, russet, black] = effect.colors;
    ctx.fillStyle = olive;
    ctx.fillRect(0, 0, w, h);

    // Left / Right longitudinal split for Russet (Fire) & Olive (Water)
    ctx.fillStyle = russet;
    ctx.fillRect(0, 0, w * 0.5, h);
    ctx.fillStyle = olive;
    ctx.fillRect(w * 0.5, 0, w * 0.5, h);

    // Top triangular/polar region = Citrine (Air), Bottom polar region = Black (Earth)
    ctx.fillStyle = citrine;
    ctx.fillRect(0, 0, w, h * 0.31);
    ctx.fillStyle = black;
    ctx.fillRect(0, h * 0.69, w, h * 0.31);

    // Diagonal cross-veins for visible 4-quadrant front face!
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.5);
    ctx.lineTo(w * 0.5, h * 0.18);
    ctx.lineTo(w * 0.75, h * 0.5);
    ctx.closePath();
    ctx.fillStyle = citrine;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.5);
    ctx.lineTo(w * 0.5, h * 0.82);
    ctx.lineTo(w * 0.75, h * 0.5);
    ctx.closePath();
    ctx.fillStyle = black;
    ctx.fill();

    // Subtle sacred gold seam lines
    ctx.strokeStyle = "rgba(253, 224, 71, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.31);
    ctx.lineTo(w, h * 0.31);
    ctx.moveTo(0, h * 0.69);
    ctx.lineTo(w, h * 0.69);
    ctx.stroke();

    // Emperor Scale: Flecked with Gold
    if (effect.fleckColor) {
      ctx.fillStyle = effect.fleckColor;
      let rng = (seed * 9301 + 49297) % 233280;
      for (let i = 0; i < 85; i++) {
        rng = (rng * 9301 + 49297) % 233280;
        const fx = (rng / 233280) * w;
        rng = (rng * 9301 + 49297) % 233280;
        const fy = (rng / 233280) * h;
        const r = 1.4 + (i % 3) * 0.8;
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (effect.type === "rayed") {
    // e.g. Malkuth Empress: Black rayed Yellow
    ctx.fillStyle = swatch.hex;
    ctx.fillRect(0, 0, w, h);
    const rayCount = 16;
    for (let i = 0; i < rayCount; i++) {
      const col = effect.colors[i % effect.colors.length];
      ctx.fillStyle = col;
      const x = (i / rayCount) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + w / (rayCount * 3.1), 0);
      ctx.lineTo(x + w / (rayCount * 6.2), h);
      ctx.lineTo(x - w / (rayCount * 6.2), h);
      ctx.closePath();
      ctx.globalAlpha = 0.85;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (effect.type === "flecked") {
    // Authentic Empress Scale flecked crystalline particles
    ctx.fillStyle = swatch.hex;
    ctx.fillRect(0, 0, w, h);
    let rng = (seed * 7919 + 104729) % 233280;
    for (let i = 0; i < 95; i++) {
      rng = (rng * 9301 + 49297) % 233280;
      const fx = (rng / 233280) * w;
      rng = (rng * 9301 + 49297) % 233280;
      const fy = (rng / 233280) * h;
      const r = 1.8 + (i % 4) * 0.85;
      ctx.fillStyle = effect.colors[i % effect.colors.length];
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Build a smooth 3D QuadraticBezier curve between two Sephiroth with non-clipping arcZ */
function buildPathCurve3D(
  fromId: SephirahId,
  toId: SephirahId,
  arcZ: number,
  reverse = false,
): THREE.QuadraticBezierCurve3 {
  const a = SEPHIROTH_MAP[reverse ? toId : fromId];
  const b = SEPHIROTH_MAP[reverse ? fromId : toId];
  const p0 = new THREE.Vector3(a.x3d, a.y3d, a.z3d);
  const p2 = new THREE.Vector3(b.x3d, b.y3d, b.z3d);
  const mid = p0.clone().add(p2).multiplyScalar(0.5);
  mid.z += arcZ;
  return new THREE.QuadraticBezierCurve3(p0, mid, p2);
}

/** Luminance helper so dark Liber 777 colors (Black / Indigo) receive crisp obsidian sheen */
function isVeryDarkColor(hex: string): boolean {
  const c = hex.replace("#", "");
  if (c.length !== 6) return false;
  const lum =
    0.299 * parseInt(c.slice(0, 2), 16) +
    0.587 * parseInt(c.slice(2, 4), 16) +
    0.114 * parseInt(c.slice(4, 6), 16);
  return lum < 52;
}

export function KabbalahTree3DCanvas({
  report,
  flowMode,
  colorScale,
  showThreeVeils,
  qliphothMode,
  pathLabelMode,
  selectedSphereId,
  selectedPathNumber,
  onSelectSphere,
  onSelectPath,
  onFallbackTo2D,
}: KabbalahTree3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sphereLabelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pathLabelRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const veilLabelRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [webglError, setWebglError] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [hoveredInfo, setHoveredInfo] = useState<string | null>(null);

  const cameraStateRef = useRef({
    theta: 0.16,
    phi: 1.48,
    radius: 16.0,
    targetTheta: 0.16,
    targetPhi: 1.48,
    targetRadius: 16.0,
    isDragging: false,
    dragMoved: 0,
    lastX: 0,
    lastY: 0,
    autoRotate: true,
    userTouched: false,
  });

  const propsRef = useRef({
    report,
    flowMode,
    colorScale,
    showThreeVeils,
    qliphothMode,
    pathLabelMode,
    selectedSphereId,
    selectedPathNumber,
    onSelectSphere,
    onSelectPath,
  });
  propsRef.current = {
    report,
    flowMode,
    colorScale,
    showThreeVeils,
    qliphothMode,
    pathLabelMode,
    selectedSphereId,
    selectedPathNumber,
    onSelectSphere,
    onSelectPath,
  };

  useEffect(() => {
    cameraStateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  const handleResetView = () => {
    cameraStateRef.current.targetTheta = 0.16;
    cameraStateRef.current.targetPhi = 1.48;
    cameraStateRef.current.targetRadius = 16.0;
    cameraStateRef.current.userTouched = false;
    setAutoRotate(true);
  };

  const handleZoom = (delta: number) => {
    cameraStateRef.current.targetRadius = Math.min(
      20,
      Math.max(8.5, cameraStateRef.current.targetRadius + delta),
    );
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 620;
    const height = container.clientHeight || 580;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const treeGroup = new THREE.Group();
    scene.add(treeGroup);

    // 3-Point Celestial Studio Lighting (makes dark obsidian/indigo crystal spheres gleam crisply)
    const ambient = new THREE.AmbientLight(0xe0e7ff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0xfff1c9, 2.6, 36);
    keyLight.position.set(5.5, 7.5, 9.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x93c5fd, 2.2, 34);
    rimLight.position.set(-7.5, -2.5, -5.5);
    scene.add(rimLight);

    const heartLight = new THREE.PointLight(0xf59e0b, 1.5, 16);
    heartLight.position.set(0, 0.2, 2.6);
    treeGroup.add(heartLight);

    // 1. Starfield Backdrop (520 multi-tier stars)
    const starCount = 520;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color("#fde68a"),
      new THREE.Color("#c7d2fe"),
      new THREE.Color("#ddd6fe"),
      new THREE.Color("#ffffff"),
      new THREE.Color("#bae6fd"),
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 13.5 + Math.random() * 20;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPositions[i * 3 + 1] = r * Math.cos(ph);
      starPositions[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      const col = palette[i % palette.length];
      starColors[i * 3] = col.r;
      starColors[i * 3 + 1] = col.g;
      starColors[i * 3 + 2] = col.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 2. Three Sacred Pillar Light Columns — derived directly from SEPHIROTH_MAP for exact dead-center alignment!
    const sideTop = SEPHIROTH_MAP.chokhmah.y3d;
    const sideBot = SEPHIROTH_MAP.netzach.y3d;
    const sideMid = (sideTop + sideBot) / 2;
    const sideLen = sideTop - sideBot + 1.0;
    const midTop = SEPHIROTH_MAP.kether.y3d;
    const midBot = SEPHIROTH_MAP.malkuth.y3d;
    const pillarConfigs = [
      { x: SEPHIROTH_MAP.binah.x3d, z: SEPHIROTH_MAP.binah.z3d, color: 0xf43f5e, h: sideLen, y: sideMid },
      { x: SEPHIROTH_MAP.kether.x3d, z: SEPHIROTH_MAP.kether.z3d, color: 0xfbbf24, h: midTop - midBot + 0.9, y: (midTop + midBot) / 2 },
      { x: SEPHIROTH_MAP.chokhmah.x3d, z: SEPHIROTH_MAP.chokhmah.z3d, color: 0x38bdf8, h: sideLen, y: sideMid },
    ];
    for (const pc of pillarConfigs) {
      const geo = new THREE.CylinderGeometry(0.03, 0.03, pc.h, 12, 1, true);
      const mat = new THREE.MeshBasicMaterial({
        color: pc.color,
        transparent: true,
        opacity: 0.17,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pc.x, pc.y, pc.z);
      treeGroup.add(mesh);
    }

    // Sacred Dual-Ring Mandala Ground Halo aligned cleanly below Malkuth
    const mandalaGroup = new THREE.Group();
    mandalaGroup.position.set(0, SEPHIROTH_MAP.malkuth.y3d - 0.68, SEPHIROTH_MAP.malkuth.z3d);
    mandalaGroup.rotation.x = Math.PI / 2;
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.68, 2.77, 64),
      new THREE.MeshBasicMaterial({
        color: 0xd9a84e,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    mandalaGroup.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.52, 1.58, 48),
      new THREE.MeshBasicMaterial({
        color: 0x818cf8,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    mandalaGroup.add(innerRing);

    // Sacred 6-Point Star (Hexagram) inscribed in floor mandala
    const hexPts: THREE.Vector3[] = [];
    for (let tIdx = 0; tIdx < 2; tIdx++) {
      const offset = tIdx * (Math.PI / 3);
      for (let k = 0; k <= 3; k++) {
        const a = offset + (k % 3) * ((Math.PI * 2) / 3);
        hexPts.push(new THREE.Vector3(Math.cos(a) * 2.65, Math.sin(a) * 2.65, 0));
      }
    }
    const hexGeo = new THREE.BufferGeometry().setFromPoints(hexPts);
    const hexLine = new THREE.Line(
      hexGeo,
      new THREE.LineBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
      }),
    );
    mandalaGroup.add(hexLine);
    treeGroup.add(mandalaGroup);

    // 3. Glow Sprite Textures + Pre-baked Liber 777 Procedural Textures Cache
    const goldGlowTex = createGlowTexture("rgba(255,244,205,0.95)", "rgba(245,158,11,0.42)");
    const violetGlowTex = createGlowTexture("rgba(233,213,255,0.95)", "rgba(139,92,246,0.45)");
    const crimsonGlowTex = createGlowTexture("rgba(254,202,202,0.95)", "rgba(220,38,38,0.48)");
    const nebulaGlowTex = createGlowTexture("rgba(254,240,138,0.22)", "rgba(99,102,241,0.08)");

    // Soft Heart Nebula behind Tiphareth
    const heartNebula = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: nebulaGlowTex,
        color: 0xfde68a,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    heartNebula.position.set(0, 0.12, -1.6);
    heartNebula.scale.set(9.5, 9.5, 1);
    treeGroup.add(heartNebula);

    // Pre-generate procedural textures for every Sephirah × 4 Scales that has an effect (quartered/flecked/rayed)
    const scaleTextureCache: Record<string, THREE.CanvasTexture | null> = {};
    const allDisposableTextures: THREE.CanvasTexture[] = [
      goldGlowTex,
      violetGlowTex,
      crimsonGlowTex,
      nebulaGlowTex,
    ];
    for (const node of SEPHIROTH_NODES) {
      for (const sc of COLOR_SCALES_META) {
        const key = `${node.id}:${sc.key}`;
        const tex = createLiber777SphereTexture(node.fourScales[sc.key], node.number + 11);
        scaleTextureCache[key] = tex;
        if (tex) allDisposableTextures.push(tex);
      }
    }

    // 4. Build 11 Sephiroth 3D Crystal Nodes
    const interactiveMeshes: THREE.Object3D[] = [];
    const sphereEntries: Record<
      string,
      {
        group: THREE.Group;
        core: THREE.Mesh;
        coreMat: THREE.MeshStandardMaterial;
        shell: THREE.Mesh;
        shellMat: THREE.MeshBasicMaterial;
        halo: THREE.Sprite;
        ringA: THREE.Mesh;
        ringB: THREE.Mesh;
        baseRadius: number;
        lastTexKey: string;
      }
    > = {};

    for (const node of SEPHIROTH_NODES) {
      const group = new THREE.Group();
      group.position.set(node.x3d, node.y3d, node.z3d);

      const baseRadius =
        node.id === "tiphareth" || node.id === "kether"
          ? 0.49
          : node.isHidden
          ? 0.37
          : 0.42;

      const coreGeo = new THREE.SphereGeometry(baseRadius, 36, 36);
      const coreMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(node.queenScaleHex),
        emissive: new THREE.Color(node.kingScaleHex),
        emissiveIntensity: node.isHidden ? 0.55 : 0.25,
        roughness: 0.2,
        metalness: 0.28,
        transparent: Boolean(node.isHidden),
        opacity: node.isHidden ? 0.72 : 1,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.userData = { kind: "sphere", id: node.id };
      group.add(core);
      interactiveMeshes.push(core);

      const shellGeo = new THREE.SphereGeometry(baseRadius * 1.24, 24, 24);
      const shellMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(node.kingScaleHex),
        transparent: true,
        opacity: 0.16,
        wireframe: Boolean(node.isHidden),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const shell = new THREE.Mesh(shellGeo, shellMat);
      group.add(shell);

      const haloMat = new THREE.SpriteMaterial({
        map: node.isHidden ? violetGlowTex : goldGlowTex,
        color: new THREE.Color(node.kingScaleHex),
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(baseRadius * 4.4, baseRadius * 4.4, 1);
      group.add(halo);

      const ringAGeo = new THREE.TorusGeometry(baseRadius * 1.48, 0.018, 8, 48);
      const ringAMat = new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ringA = new THREE.Mesh(ringAGeo, ringAMat);
      ringA.rotation.x = Math.PI / 3;
      group.add(ringA);

      const ringBGeo = new THREE.TorusGeometry(baseRadius * 1.72, 0.013, 8, 48);
      const ringBMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(node.kingScaleHex),
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ringB = new THREE.Mesh(ringBGeo, ringBMat);
      ringB.rotation.y = Math.PI / 4;
      ringB.rotation.x = -Math.PI / 5;
      group.add(ringB);

      treeGroup.add(group);
      sphereEntries[node.id] = {
        group,
        core,
        coreMat,
        shell,
        shellMat,
        halo,
        ringA,
        ringB,
        baseRadius,
        lastTexKey: "",
      };
    }

    // 5. Build 22 Canonical Hebrew Paths (3D Curved Tubes dynamically tinted by all 4 Liber 777 Scales!)
    const pathEntries: Record<
      number,
      {
        curve: THREE.QuadraticBezierCurve3;
        mesh: THREE.Mesh;
        mat: THREE.MeshStandardMaterial;
        hitMesh: THREE.Mesh;
        labelPoint: THREE.Vector3;
      }
    > = {};

    for (const p of KABBALAH_22_PATHS) {
      const curve = buildPathCurve3D(p.from, p.to, p.arcZ);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.046, 10, false);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(p.fourScales.queen.hex),
        emissive: new THREE.Color(p.fourScales.queen.hex),
        emissiveIntensity: 0.26,
        roughness: 0.28,
        metalness: 0.35,
        transparent: true,
        opacity: 0.52,
      });
      const mesh = new THREE.Mesh(tubeGeo, mat);
      treeGroup.add(mesh);

      const hitGeo = new THREE.TubeGeometry(curve, 16, 0.18, 6, false);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = { kind: "path", pathNumber: p.pathNumber };
      treeGroup.add(hitMesh);
      interactiveMeshes.push(hitMesh);

      const labelPoint = curve.getPoint(p.labelT);
      pathEntries[p.pathNumber] = { curve, mesh, mat, hitMesh, labelPoint };
    }

    // 6. Build 3 Hermetic Veils + 3 Negative Existence Crown Arcs above Kether
    const veilsGroup = new THREE.Group();
    const veilDiscs: THREE.Mesh[] = [];
    for (const veil of HERMETIC_THREE_VEILS) {
      const vGroup = new THREE.Group();
      vGroup.position.set(0, veil.y3d, 0);

      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(veil.radius3d, 64),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(veil.strokeColor),
          transparent: true,
          opacity: 0.08,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      disc.rotation.x = Math.PI / 2;
      vGroup.add(disc);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(veil.radius3d, 0.024, 12, 72),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(veil.strokeColor),
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      rim.rotation.x = Math.PI / 2;
      vGroup.add(rim);

      veilsGroup.add(vGroup);
      veilDiscs.push(rim);
    }

    [
      { r: 1.02, dy: 0.12, op: 0.58 },
      { r: 1.44, dy: 0.32, op: 0.40 },
      { r: 1.86, dy: 0.52, op: 0.25 },
    ].forEach((arc) => {
      const arcMesh = new THREE.Mesh(
        new THREE.TorusGeometry(arc.r, 0.015, 8, 56, Math.PI),
        new THREE.MeshBasicMaterial({
          color: 0xfef3c7,
          transparent: true,
          opacity: arc.op,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      arcMesh.position.set(0, SEPHIROTH_MAP.kether.y3d + arc.dy, SEPHIROTH_MAP.kether.z3d);
      veilsGroup.add(arcMesh);
    });
    treeGroup.add(veilsGroup);

    // 7. Build Lightning Flash & Authentic Serpent of Wisdom Conduits + Streaming Energy Comets
    const lightningPath = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < LIGHTNING_FLASH_SEQUENCE.length - 1; i++) {
      const a = SEPHIROTH_MAP[LIGHTNING_FLASH_SEQUENCE[i]];
      const b = SEPHIROTH_MAP[LIGHTNING_FLASH_SEQUENCE[i + 1]];
      lightningPath.add(
        new THREE.LineCurve3(
          new THREE.Vector3(a.x3d, a.y3d, a.z3d),
          new THREE.Vector3(b.x3d, b.y3d, b.z3d),
        ),
      );
    }

    const serpentPath = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < SERPENT_OF_WISDOM_PATHS.length; i++) {
      const pathNum = SERPENT_OF_WISDOM_PATHS[i];
      const def = PATH_BY_NUMBER[pathNum];
      const expectedFrom = SERPENT_OF_WISDOM_NODES[i];
      const shouldReverse = def.from !== expectedFrom;
      serpentPath.add(buildPathCurve3D(def.from, def.to, def.arcZ, shouldReverse));
    }

    const lightningLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(lightningPath.getPoints(120)),
      new THREE.LineBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
      }),
    );
    treeGroup.add(lightningLine);

    const serpentLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(serpentPath.getPoints(140)),
      new THREE.LineBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
      }),
    );
    treeGroup.add(serpentLine);

    const cometCount = 26;
    const comets: Array<{ sprite: THREE.Sprite; offset: number }> = [];
    for (let i = 0; i < cometCount; i++) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: goldGlowTex,
          color: 0xfef08a,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const scale = 0.24 + (i % 4 === 0 ? 0.22 : 0.06);
      sprite.scale.set(scale, scale, 1);
      treeGroup.add(sprite);
      comets.push({ sprite, offset: i / cometCount });
    }

    // 8. Raycasting + Pointer Interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredKind: { kind: "sphere"; id: SephirahId } | { kind: "path"; pathNumber: number } | null = null;

    const getPointerNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickTarget = (clientX: number, clientY: number) => {
      getPointerNDC(clientX, clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      for (const h of hits) {
        const ud = h.object.userData;
        if (ud?.kind === "sphere") {
          if (ud.id === "daath" && !propsRef.current.showThreeVeils) continue;
          return { kind: "sphere" as const, id: ud.id as SephirahId };
        }
      }
      for (const h of hits) {
        const ud = h.object.userData;
        if (ud?.kind === "path") {
          return { kind: "path" as const, pathNumber: ud.pathNumber as number };
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      cameraStateRef.current.isDragging = true;
      cameraStateRef.current.dragMoved = 0;
      cameraStateRef.current.lastX = e.clientX;
      cameraStateRef.current.lastY = e.clientY;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = cameraStateRef.current;
      if (st.isDragging) {
        const dx = e.clientX - st.lastX;
        const dy = e.clientY - st.lastY;
        st.dragMoved += Math.abs(dx) + Math.abs(dy);
        st.lastX = e.clientX;
        st.lastY = e.clientY;
        if (st.dragMoved > 3) {
          st.userTouched = true;
          st.targetTheta -= dx * 0.0085;
          st.targetPhi = Math.min(2.35, Math.max(0.62, st.targetPhi - dy * 0.0075));
        }
        renderer.domElement.style.cursor = "grabbing";
        return;
      }

      const hit = pickTarget(e.clientX, e.clientY);
      hoveredKind = hit;
      if (hit?.kind === "sphere") {
        const n = SEPHIROTH_MAP[hit.id];
        const sw = n.fourScales[propsRef.current.colorScale];
        renderer.domElement.style.cursor = "pointer";
        setHoveredInfo(
          propsRef.current.qliphothMode
            ? `逆樹陰影 · ${n.qliphothName}（對應 ${n.zhName} ${n.name}）— 點擊展開詳解`
            : `第 ${n.number} 質點 · ${n.zhName} ${n.name}（${sw.label}）— 點擊展開詳解`,
        );
      } else if (hit?.kind === "path") {
        const p = PATH_BY_NUMBER[hit.pathNumber];
        const sw = p.fourScales[propsRef.current.colorScale];
        renderer.domElement.style.cursor = "pointer";
        setHoveredInfo(
          `路徑 ${p.pathNumber} · ${p.hebrewLetter} ${p.letterName} ↔ #${p.majorNumber} ${p.tarotZhName}（${sw.label}）— 點擊展開詳解`,
        );
      } else {
        renderer.domElement.style.cursor = "grab";
        setHoveredInfo(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const st = cameraStateRef.current;
      const wasClick = st.isDragging && st.dragMoved < 6;
      st.isDragging = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
      if (wasClick) {
        const hit = pickTarget(e.clientX, e.clientY);
        if (hit?.kind === "sphere") {
          propsRef.current.onSelectSphere(hit.id);
        } else if (hit?.kind === "path") {
          propsRef.current.onSelectPath(hit.pathNumber);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && !e.altKey) return;
      e.preventDefault();
      handleZoom(e.deltaY * 0.008);
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

    let currentWidth = width;
    let currentHeight = height;
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 620;
      const h = container.clientHeight || 580;
      if (w === currentWidth && h === currentHeight) return;
      currentWidth = w;
      currentHeight = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // 9. 60fps Animation & 3D→2D Projection Loop
    let rafId = 0;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const {
        report: curReport,
        flowMode: curFlow,
        colorScale: curColorScale,
        showThreeVeils: curVeils,
        qliphothMode: curQliphoth,
        pathLabelMode: curLabelMode,
        selectedSphereId: curSelSphere,
        selectedPathNumber: curSelPath,
      } = propsRef.current;

      const st = cameraStateRef.current;

      if (st.autoRotate && !st.isDragging) {
        if (!st.userTouched) {
          st.targetTheta = Math.sin(t * 0.34) * 0.4;
          st.targetPhi = 1.48 + Math.cos(t * 0.25) * 0.055;
        } else {
          st.targetTheta += 0.0035;
        }
      }

      st.theta += (st.targetTheta - st.theta) * 0.08;
      st.phi += (st.targetPhi - st.phi) * 0.08;
      st.radius += (st.targetRadius - st.radius) * 0.09;

      camera.position.set(
        st.radius * Math.sin(st.phi) * Math.sin(st.theta),
        st.radius * Math.cos(st.phi),
        st.radius * Math.sin(st.phi) * Math.cos(st.theta),
      );
      camera.lookAt(0, 0, 0);

      stars.rotation.y = t * 0.015;
      mandalaGroup.rotation.z = t * 0.1;

      const tiphSwatch = SEPHIROTH_MAP.tiphareth.fourScales[curColorScale];
      heartLight.color.set(curQliphoth ? "#dc2626" : tiphSwatch.hex);
      heartLight.intensity = 1.45 + Math.sin(t * 2.2) * 0.35;
      (heartNebula.material as THREE.SpriteMaterial).color.set(
        curQliphoth ? "#9f1239" : tiphSwatch.hex,
      );

      veilsGroup.visible = curVeils;
      if (curVeils) {
        veilDiscs.forEach((rim, idx) => {
          rim.rotation.z = t * (0.12 + idx * 0.04) * (idx % 2 === 0 ? 1 : -1);
        });
      }

      // Update 11 Sephiroth spheres with authentic Liber 777 procedural textures & colors
      for (const node of SEPHIROTH_NODES) {
        const entry = sphereEntries[node.id];
        if (!entry) continue;

        const isVisible = !node.isHidden || curVeils;
        entry.group.visible = isVisible;
        if (!isVisible) continue;

        const hitCount = curReport.activeSpheres[node.id] || 0;
        const isActive = hitCount > 0;
        const isSelected = curSelSphere === node.id;
        const isHovered = hoveredKind?.kind === "sphere" && hoveredKind.id === node.id;

        const pulse = isActive || isSelected ? 1 + Math.sin(t * 2.8 + node.number) * 0.075 : 1;
        const scale = (isSelected || isHovered ? 1.16 : isActive ? 1.08 : 0.96) * pulse;
        entry.core.scale.setScalar(scale);
        entry.shell.scale.setScalar(scale);

        // Gently rotate textured crystal spheres (Malkuth 4-element / Empress flecked) so full pattern gleams
        const swatch = node.fourScales[curColorScale];
        if (swatch.effect && !curQliphoth) {
          entry.core.rotation.y = t * 0.35 + node.number;
        }

        const desiredTexKey = curQliphoth ? "qliphoth" : `${node.id}:${curColorScale}`;
        if (entry.lastTexKey !== desiredTexKey) {
          entry.lastTexKey = desiredTexKey;
          const tex = curQliphoth ? null : scaleTextureCache[desiredTexKey] || null;
          entry.coreMat.map = tex;
          entry.coreMat.needsUpdate = true;
        }

        if (curQliphoth) {
          entry.coreMat.color.setHex(0x1f1218);
          entry.coreMat.emissive.setHex(isActive || isSelected ? 0xe11d48 : 0x7f1d1d);
          entry.coreMat.emissiveIntensity = isSelected || isHovered ? 1.15 : isActive ? 0.82 : 0.42;
          entry.shellMat.color.setHex(0xf43f5e);
          entry.shellMat.opacity = 0.22;
          entry.halo.material.map = crimsonGlowTex;
          entry.halo.material.color.setHex(0xf43f5e);
        } else {
          const hasTex = Boolean(entry.coreMat.map);
          const veryDark = !hasTex && isVeryDarkColor(swatch.hex);

          // When using a procedural CanvasTexture (e.g. Malkuth 4-element or Empress flecks),
          // keep material base color white so texture hues stay 100% pure!
          entry.coreMat.color.set(hasTex ? "#ffffff" : swatch.hex);
          entry.coreMat.emissive.set(
            hasTex
              ? swatch.effect?.colors?.[0] || swatch.hex
              : veryDark
              ? "#3b3556"
              : swatch.hex,
          );
          entry.coreMat.emissiveIntensity = hasTex
            ? isSelected || isHovered
              ? 0.45
              : isActive
              ? 0.28
              : 0.14
            : veryDark
            ? isSelected || isHovered
              ? 0.65
              : isActive
              ? 0.42
              : 0.22
            : isSelected || isHovered
            ? 0.95
            : isActive
            ? 0.58
            : node.isHidden
            ? 0.52
            : 0.24;

          const haloHex = veryDark
            ? "#818cf8"
            : swatch.effect?.fleckColor || swatch.effect?.colors?.[0] || swatch.hex;
          entry.shellMat.color.set(haloHex);
          entry.shellMat.opacity = veryDark ? 0.34 : 0.18;
          entry.halo.material.map = node.isHidden ? violetGlowTex : goldGlowTex;
          entry.halo.material.color.set(haloHex);
        }

        const haloScale = entry.baseRadius * (isSelected || isHovered ? 6.2 : isActive ? 5.2 : 3.6);
        entry.halo.scale.set(haloScale, haloScale, 1);
        (entry.halo.material as THREE.SpriteMaterial).opacity =
          isSelected || isHovered ? 0.88 : isActive ? 0.65 : 0.3;

        const showRings = isActive || isSelected || isHovered || Boolean(node.isHidden);
        entry.ringA.visible = showRings;
        entry.ringB.visible = showRings;
        if (showRings) {
          entry.ringA.rotation.z = t * (0.65 + (node.number % 3) * 0.15);
          entry.ringB.rotation.z = -t * (0.48 + (node.number % 2) * 0.2);
          (entry.ringA.material as THREE.MeshBasicMaterial).color.setHex(
            curQliphoth ? 0xf43f5e : isSelected ? 0xffffff : 0xfde68a,
          );
        }

        const labelEl = sphereLabelRefs.current[node.id];
        if (labelEl) {
          projVec.set(node.x3d, node.y3d, node.z3d).project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * currentWidth;
          const sy = (-projVec.y * 0.5 + 0.5) * currentHeight;
          const inFront = projVec.z < 1;
          labelEl.style.opacity = inFront ? "1" : "0";
          labelEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${(sy + 26).toFixed(1)}px, 0) translate(-50%, 0)`;
          labelEl.style.zIndex = String(Math.round((1 - projVec.z) * 100) + (isSelected ? 40 : 10));
        }
      }

      // Update ALL 22 Paths using exact Liber 777 Four-Scale Colors!
      for (const p of KABBALAH_22_PATHS) {
        const entry = pathEntries[p.pathNumber];
        if (!entry) continue;

        const isActive = curReport.activePaths.includes(p.pathNumber);
        const isSelected = curSelPath === p.pathNumber;
        const isHovered = hoveredKind?.kind === "path" && hoveredKind.pathNumber === p.pathNumber;
        const isSerpentPath = curFlow === "serpent" && SERPENT_OF_WISDOM_PATHS.includes(p.pathNumber);

        const pathSwatch = p.fourScales[curColorScale];
        const pathVeryDark = isVeryDarkColor(pathSwatch.hex);

        if (isSelected || isHovered) {
          entry.mat.color.setHex(0xffffff);
          entry.mat.emissive.setHex(curQliphoth ? 0xfb7185 : 0xfde047);
          entry.mat.emissiveIntensity = 1.18;
          entry.mat.opacity = 0.98;
        } else if (isActive) {
          entry.mat.color.set(curQliphoth ? "#f43f5e" : pathVeryDark ? "#fbbf24" : pathSwatch.hex);
          entry.mat.emissive.set(curQliphoth ? "#e11d48" : "#f59e0b");
          entry.mat.emissiveIntensity = 0.78 + Math.sin(t * 3 + p.pathNumber) * 0.22;
          entry.mat.opacity = 0.95;
        } else if (isSerpentPath) {
          entry.mat.color.set(curQliphoth ? "#be123c" : pathVeryDark ? "#34d399" : pathSwatch.hex);
          entry.mat.emissive.setHex(curQliphoth ? 0x9f1239 : 0x10b981);
          entry.mat.emissiveIntensity = 0.45;
          entry.mat.opacity = 0.72;
        } else {
          const displayCol = curQliphoth
            ? "#6b2135"
            : pathVeryDark
            ? pathSwatch.effect?.colors?.[0] || "#475569"
            : pathSwatch.hex;
          entry.mat.color.set(displayCol);
          entry.mat.emissive.set(curQliphoth ? "#4c0519" : displayCol);
          entry.mat.emissiveIntensity = pathVeryDark ? 0.24 : 0.22;
          entry.mat.opacity = 0.48;
        }

        const badgeEl = pathLabelRefs.current[p.pathNumber];
        if (badgeEl) {
          const shouldShow = curLabelMode !== "clean" || isActive || isSelected || isHovered;
          if (!shouldShow) {
            badgeEl.style.opacity = "0";
            badgeEl.style.pointerEvents = "none";
          } else {
            projVec.copy(entry.labelPoint).project(camera);
            const sx = (projVec.x * 0.5 + 0.5) * currentWidth;
            const sy = (-projVec.y * 0.5 + 0.5) * currentHeight;
            const inFront = projVec.z < 1;
            badgeEl.style.opacity = inFront ? (isActive || isSelected || isHovered ? "1" : "0.82") : "0";
            badgeEl.style.pointerEvents = inFront ? "auto" : "none";
            badgeEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
            badgeEl.style.zIndex = String(
              Math.round((1 - projVec.z) * 60) + (isActive || isSelected ? 25 : 2),
            );
          }
        }
      }

      if (curVeils) {
        for (const v of HERMETIC_THREE_VEILS) {
          const el = veilLabelRefs.current[v.id];
          if (!el) continue;
          projVec.set(-v.radius3d * 0.92, v.y3d, 0).project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * currentWidth;
          const sy = (-projVec.y * 0.5 + 0.5) * currentHeight;
          el.style.opacity = projVec.z < 1 ? "0.92" : "0";
          el.style.transform = `translate3d(${Math.max(12, sx).toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(0, -50%)`;
        }
      }

      const activeCurvePath = curFlow === "lightning" ? lightningPath : serpentPath;
      lightningLine.visible = curFlow === "lightning";
      serpentLine.visible = curFlow === "serpent";
      const speed = curFlow === "lightning" ? 0.16 : 0.11;
      const cometColor = curQliphoth
        ? 0xf43f5e
        : curFlow === "lightning"
        ? 0xfef08a
        : 0x34d399;

      for (const c of comets) {
        const u = (t * speed + c.offset) % 1;
        const pt = activeCurvePath.getPointAt(u);
        c.sprite.position.copy(pt);
        (c.sprite.material as THREE.SpriteMaterial).color.setHex(cometColor);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      renderer.domElement.removeEventListener("wheel", onWheel);
      for (const tex of allDisposableTextures) tex.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[#0c0a1a] text-amber-100 p-8 text-center space-y-3">
        <div className="font-serif-editorial font-bold text-base">
          偵測到此裝置未開啟 WebGL 3D 加速
        </div>
        <p className="text-xs text-amber-200/75">
          可一鍵切換為 2D 聖典精密圖譜（SVG），完整保留 Liber 777 四界色階與 22 條希伯來路徑互動功能。
        </p>
        {onFallbackTo2D && (
          <button
            type="button"
            onClick={onFallbackTo2D}
            className="btn-imperial px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
          >
            切換至 2D 聖典圖譜
          </button>
        )}
      </div>
    );
  }

  const visibleSpheres = showThreeVeils
    ? SEPHIROTH_NODES
    : SEPHIROTH_NODES.filter((n) => !n.isHidden);

  const activeScaleMeta = COLOR_SCALES_META.find((c) => c.key === colorScale) || COLOR_SCALES_META[1];

  return (
    <div
      className="relative w-full h-[560px] sm:h-[640px] rounded-2xl overflow-hidden border border-[var(--accent-gold)]/35 shadow-xl select-none"
      style={{
        background: qliphothMode
          ? "radial-gradient(ellipse at 50% 42%, #2b0d17 0%, #12060b 60%, #070307 100%)"
          : "radial-gradient(ellipse at 50% 42%, #191538 0%, #0d0b22 58%, #070612 100%)",
      }}
    >
      <div ref={containerRef} className="absolute inset-0" />

      {/* Crisp 3D→2D Projected HTML Labels Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {showThreeVeils &&
          HERMETIC_THREE_VEILS.map((v) => (
            <div
              key={v.id}
              ref={(el) => {
                veilLabelRefs.current[v.id] = el;
              }}
              className="absolute top-0 left-0 px-2 py-0.5 rounded-full text-[9.5px] font-bold backdrop-blur-md border whitespace-nowrap transition-opacity"
              style={{
                backgroundColor: "rgba(10, 8, 24, 0.75)",
                borderColor: `${v.strokeColor}88`,
                color: v.strokeColor,
                opacity: 0,
              }}
            >
              {v.order}. {v.name}
            </div>
          ))}

        {KABBALAH_22_PATHS.map((p) => {
          const isActive = report.activePaths.includes(p.pathNumber);
          const isSelected = selectedPathNumber === p.pathNumber;
          const badgeText =
            pathLabelMode === "tarot"
              ? `${p.majorNumber} ${p.hebrewLetter}`
              : pathLabelMode === "path"
              ? `${p.pathNumber} ${p.hebrewLetter}`
              : pathLabelMode === "letter"
              ? p.hebrewLetter
              : `${p.majorNumber} ${p.hebrewLetter}`;

          return (
            <button
              key={p.pathNumber}
              type="button"
              ref={(el) => {
                pathLabelRefs.current[p.pathNumber] = el;
              }}
              onClick={() => onSelectPath(p.pathNumber)}
              title={`路徑 ${p.pathNumber} · ${p.hebrewLetter} ${p.letterName} ↔ #${p.majorNumber} ${p.tarotZhName}`}
              className={`absolute top-0 left-0 px-1.5 py-[1px] rounded-full text-[9.5px] font-bold font-mono leading-tight border cursor-pointer transition-colors hover:scale-110 ${
                isSelected
                  ? "bg-amber-300 text-slate-950 border-white shadow-[0_0_12px_rgba(253,224,71,0.85)]"
                  : isActive
                  ? qliphothMode
                    ? "bg-rose-600/95 text-white border-rose-200 shadow-[0_0_10px_rgba(244,63,94,0.8)]"
                    : "bg-amber-500/95 text-slate-950 border-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.75)]"
                  : "bg-[#110e28]/82 text-amber-100/90 border-amber-300/35 hover:border-amber-200 hover:bg-amber-400/25"
              }`}
              style={{ opacity: 0 }}
            >
              {badgeText}
            </button>
          );
        })}

        {visibleSpheres.map((node) => {
          const hitCount = report.activeSpheres[node.id] || 0;
          const isActive = hitCount > 0;
          const isSelected = selectedSphereId === node.id;

          return (
            <button
              key={node.id}
              type="button"
              ref={(el) => {
                sphereLabelRefs.current[node.id] = el;
              }}
              onClick={() => onSelectSphere(node.id)}
              className={`pointer-events-auto absolute top-0 left-0 px-2 py-0.5 rounded-xl border backdrop-blur-md cursor-pointer transition-colors whitespace-nowrap flex items-center gap-1 ${
                isSelected
                  ? "bg-amber-400/95 text-slate-950 border-white shadow-[0_0_14px_rgba(251,191,36,0.85)]"
                  : isActive
                  ? qliphothMode
                    ? "bg-rose-950/90 text-rose-100 border-rose-400/80 shadow-[0_0_10px_rgba(244,63,94,0.65)]"
                    : "bg-[#1c1638]/90 text-amber-100 border-amber-300/80 shadow-[0_0_10px_rgba(245,158,11,0.55)]"
                  : node.isHidden
                  ? "bg-violet-950/85 text-violet-200 border-violet-400/70 border-dashed"
                  : "bg-[#0d0a20]/80 text-slate-200/92 border-white/15 hover:border-amber-300/60"
              }`}
              style={{ opacity: 0 }}
            >
              <span className="text-[9.5px] font-mono font-bold opacity-80">
                {node.isHidden ? "✦" : node.number}
              </span>
              <span className="text-[10.5px] font-serif-editorial font-extrabold">
                {node.zhName}
              </span>
              <span className="text-[9.5px] font-semibold opacity-85">{node.name}</span>
              {hitCount > 0 && (
                <span className="ml-0.5 inline-flex items-center justify-center min-w-[15px] h-[15px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold">
                  {hitCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Top-Left Live HUD Badge */}
      <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5 pointer-events-none">
        <span className="px-2.5 py-1 rounded-full bg-black/58 backdrop-blur-md border border-amber-300/35 text-[10.5px] font-bold text-amber-200 flex items-center gap-1.5">
          <Compass className="w-3 h-3 text-amber-300" />
          {qliphothMode
            ? "逆樹陰影 Qliphoth 3D 透視"
            : `Liber 777 · ${activeScaleMeta.zhLabel}（${activeScaleMeta.worldLabel}）`}
        </span>
      </div>

      {/* Top-Right 3D Camera Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-black/58 backdrop-blur-md p-1 rounded-xl border border-white/15">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          title={autoRotate ? "暫停自動旋轉" : "開啟自動旋轉"}
          className={`p-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
            autoRotate
              ? "bg-amber-400/25 text-amber-200"
              : "text-slate-300 hover:bg-white/10"
          }`}
        >
          {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => handleZoom(-1.8)}
          title="放大（或按住 Ctrl + 滾輪）"
          className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(1.8)}
          title="縮小（或按住 Ctrl + 滾輪）"
          className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          title="重置 3D 聖殿正面視角"
          className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom Interactive Hover Telemetry Bar */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <div className="px-3 py-1.5 rounded-xl bg-black/65 backdrop-blur-md border border-white/15 text-[11px] text-amber-100/95 truncate max-w-[78%]">
          {hoveredInfo ||
            (flowMode === "lightning"
              ? "⚡ 閃電之徑（1→10）：拖曳旋轉 3D 聖殿，點擊任一質點／路徑展開 Liber 777 詳解"
              : "🐍 智慧之蛇（32→30→27→24→22→19→16→14→12）：沿真實希伯來路徑蜿蜒覺醒")}
        </div>
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-black/58 backdrop-blur-md border border-white/12 text-[10px] text-slate-300 shrink-0">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-400" /> 嚴厲左柱
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-300" /> 平衡中柱
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-400" /> 慈悲右柱
          </span>
        </div>
      </div>
    </div>
  );
}

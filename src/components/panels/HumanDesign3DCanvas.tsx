"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Orbit, Pause, Play, RotateCcw, Sparkles, ZoomIn, ZoomOut } from "lucide-react";
import type { HDCenterKey, HumanDesignResult } from "@/lib/types";
import { ALL_CHANNELS } from "@/lib/engines/humanDesignEngine";

export interface HD3DCenterDef {
  key: HDCenterKey;
  short: string;
  name: string;
  shape: "tri-up" | "tri-down" | "square" | "diamond" | "tri-right" | "tri-left";
  pos: [number, number, number];
  definedColor: string;
}

const CENTERS_3D: HD3DCenterDef[] = [
  { key: "head", short: "頭腦", name: "頭腦中心", shape: "tri-up", pos: [0, 3.15, 0.08], definedColor: "#e8b954" },
  { key: "ajna", short: "邏輯", name: "邏輯中心", shape: "tri-down", pos: [0, 2.22, 0.16], definedColor: "#3cb387" },
  { key: "throat", short: "喉嚨", name: "喉嚨中心", shape: "square", pos: [0, 1.18, 0.06], definedColor: "#c98542" },
  { key: "g", short: "G中心", name: "G 中心", shape: "diamond", pos: [0, 0.02, 0.2], definedColor: "#f0c75e" },
  { key: "heart", short: "意志", name: "意志力中心", shape: "tri-up", pos: [0.96, -0.44, 0.36], definedColor: "#d94f43" },
  { key: "spleen", short: "直覺", name: "直覺中心", shape: "tri-right", pos: [-1.72, -1.26, -0.22], definedColor: "#c88636" },
  { key: "solarPlexus", short: "情緒", name: "情緒中心", shape: "tri-left", pos: [1.72, -1.26, 0.24], definedColor: "#cf6a3a" },
  { key: "sacral", short: "薦骨", name: "薦骨中心", shape: "square", pos: [0, -1.52, 0.12], definedColor: "#c93b2e" },
  { key: "root", short: "根部", name: "根部中心", shape: "square", pos: [0, -2.85, 0.04], definedColor: "#a16834" },
];

const CENTER_3D_MAP: Record<HDCenterKey, HD3DCenterDef> = Object.fromEntries(
  CENTERS_3D.map((c) => [c.key, c])
) as Record<HDCenterKey, HD3DCenterDef>;

function canonicalChanId(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function createRadialGlowTexture(inner: string, mid: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    g.addColorStop(0, inner);
    g.addColorStop(0.38, mid);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildCenterGeometry(shape: HD3DCenterDef["shape"], isSmall = false): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const scale = isSmall ? 0.72 : 1.0;

  if (shape === "tri-up") {
    s.moveTo(0, 0.4 * scale);
    s.lineTo(-0.42 * scale, -0.32 * scale);
    s.lineTo(0.42 * scale, -0.32 * scale);
    s.closePath();
  } else if (shape === "tri-down") {
    s.moveTo(-0.42 * scale, 0.32 * scale);
    s.lineTo(0.42 * scale, 0.32 * scale);
    s.lineTo(0, -0.4 * scale);
    s.closePath();
  } else if (shape === "diamond") {
    const r = 0.46 * scale;
    s.moveTo(0, r);
    s.lineTo(r, 0);
    s.lineTo(0, -r);
    s.lineTo(-r, 0);
    s.closePath();
  } else if (shape === "tri-right") {
    s.moveTo(-0.34 * scale, 0.42 * scale);
    s.lineTo(0.42 * scale, 0);
    s.lineTo(-0.34 * scale, -0.42 * scale);
    s.closePath();
  } else if (shape === "tri-left") {
    s.moveTo(0.34 * scale, 0.42 * scale);
    s.lineTo(-0.42 * scale, 0);
    s.lineTo(0.34 * scale, -0.42 * scale);
    s.closePath();
  } else {
    const w = 0.36 * scale;
    const h = 0.34 * scale;
    const r = 0.08 * scale;
    s.moveTo(-w + r, -h);
    s.lineTo(w - r, -h);
    s.quadraticCurveTo(w, -h, w, -h + r);
    s.lineTo(w, h - r);
    s.quadraticCurveTo(w, h, w - r, h);
    s.lineTo(-w + r, h);
    s.quadraticCurveTo(-w, h, -w, h - r);
    s.lineTo(-w, -h + r);
    s.quadraticCurveTo(-w, -h, -w + r, -h);
  }

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.22 * scale,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.045 * scale,
    bevelThickness: 0.045 * scale,
  });
  geo.center();
  return geo;
}

function makeSegmentMesh(
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius: number,
  material: THREE.Material
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, 10, 1);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

interface HumanDesign3DCanvasProps {
  hd: HumanDesignResult;
  selectedCenter: HDCenterKey;
  focusedChannelId: string | null;
  bridgingChannelIds: string[];
  onSelectCenter: (key: HDCenterKey) => void;
  onFallbackTo2D?: () => void;
}

export function HumanDesign3DCanvas({
  hd,
  selectedCenter,
  focusedChannelId,
  bridgingChannelIds,
  onSelectCenter,
  onFallbackTo2D,
}: HumanDesign3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [autoRotate, setAutoRotate] = useState(true);
  const [showBridgingBeams, setShowBridgingBeams] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  const autoRotateRef = useRef(true);
  const selectedCenterRef = useRef<HDCenterKey>(selectedCenter);
  const focusedChannelRef = useRef<string | null>(focusedChannelId);
  const showBridgingRef = useRef(true);
  const cameraControlRef = useRef<{
    targetAzimuth: number;
    targetElevation: number;
    targetDistance: number;
  }>({ targetAzimuth: 0.22, targetElevation: 0.05, targetDistance: 10.6 });

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    selectedCenterRef.current = selectedCenter;
  }, [selectedCenter]);

  useEffect(() => {
    focusedChannelRef.current = focusedChannelId;
  }, [focusedChannelId]);

  useEffect(() => {
    showBridgingRef.current = showBridgingBeams;
  }, [showBridgingBeams]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      onFallbackTo2D?.();
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 480;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.18, 10.6);

    // Rich Imperial Studio Three-Point Lighting
    const ambient = new THREE.AmbientLight("#fff3dc", 0.68);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight("#ffe4b5", 1.8);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#e67c5c", 1.05);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight("#f5cb6e", 1.3, 14);
    coreLight.position.set(0, 0, 2.5);
    scene.add(coreLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Subtle 3D Sacred Meridian Aura Field Rings
    const auraGroup = new THREE.Group();
    const outerRingGeo = new THREE.TorusGeometry(3.45, 0.012, 12, 96);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: "#d9b061",
      transparent: true,
      opacity: 0.22,
    });
    const ring1 = new THREE.Mesh(outerRingGeo, outerRingMat);
    ring1.scale.set(0.76, 1.04, 1);
    auraGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.65, 0.009, 10, 96),
      new THREE.MeshBasicMaterial({ color: "#c85b48", transparent: true, opacity: 0.15 })
    );
    ring2.rotation.y = Math.PI / 3;
    ring2.scale.set(0.72, 1.02, 1);
    auraGroup.add(ring2);

    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(3.55, 0.008, 10, 96),
      new THREE.MeshBasicMaterial({ color: "#7ea8d8", transparent: true, opacity: 0.12 })
    );
    ring3.rotation.y = -Math.PI / 3;
    ring3.scale.set(0.74, 1.02, 1);
    auraGroup.add(ring3);

    // Horizontal sacred chakra meridian rings behind G Center & Sacral
    const gOrbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.011, 10, 64),
      new THREE.MeshBasicMaterial({ color: "#f3cf7c", transparent: true, opacity: 0.28 })
    );
    gOrbitRing.rotation.x = Math.PI / 2.3;
    gOrbitRing.position.set(0, 0.02, 0.18);
    auraGroup.add(gOrbitRing);

    rootGroup.add(auraGroup);

    // 180 Drifting Ambient Golden & Crimson Stardust Energy Particles
    const particleCount = 180;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const goldCol = new THREE.Color("#f5d78e");
    const crimsonCol = new THREE.Color("#e06855");
    const jadeCol = new THREE.Color("#5fd4a7");
    for (let i = 0; i < particleCount; i++) {
      const theta = (i * 2.39996) % (Math.PI * 2);
      const radius = 1.2 + ((i * 37) % 100) / 34;
      const y = (((i * 71) % 100) / 100 - 0.5) * 7.6;
      pPositions[i * 3] = Math.cos(theta) * radius;
      pPositions[i * 3 + 1] = y;
      pPositions[i * 3 + 2] = Math.sin(theta) * radius;
      const c = i % 5 === 0 ? crimsonCol : i % 7 === 0 ? jadeCol : goldCol;
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
    const glowTex = createRadialGlowTexture("rgba(255,244,210,1)", "rgba(232,185,84,0.38)");
    const redGlowTex = createRadialGlowTexture("rgba(255,210,195,1)", "rgba(217,79,67,0.42)");
    const blueGlowTex = createRadialGlowTexture("rgba(215,236,255,1)", "rgba(96,165,250,0.45)");

    const pMat = new THREE.PointsMaterial({
      size: 0.14,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);

    // Build 9 Sculpted 3D Energy Centers
    const definedSet = new Set<HDCenterKey>(hd.definedCenters);
    const designGates = new Set<number>(hd.design.map((a) => a.gate));
    const persGates = new Set<number>(hd.personality.map((a) => a.gate));
    const bridgingSet = new Set<string>(bridgingChannelIds);

    const centerMeshes: THREE.Mesh[] = [];
    const centerMeshByKey = new Map<HDCenterKey, THREE.Mesh>();
    const definedGlowSprites: THREE.Sprite[] = [];

    for (const c of CENTERS_3D) {
      const isDef = definedSet.has(c.key);
      const geo = buildCenterGeometry(c.shape, c.key === "heart");

      const mat = isDef
        ? new THREE.MeshStandardMaterial({
            color: new THREE.Color(c.definedColor),
            emissive: new THREE.Color(c.definedColor),
            emissiveIntensity: 0.34,
            metalness: 0.28,
            roughness: 0.24,
          })
        : new THREE.MeshStandardMaterial({
            color: new THREE.Color("#2b231b"),
            emissive: new THREE.Color("#c9a86a"),
            emissiveIntensity: 0.08,
            metalness: 0.1,
            roughness: 0.38,
            transparent: true,
            opacity: 0.34,
          });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(c.pos[0], c.pos[1], c.pos[2]);
      mesh.userData = { centerKey: c.key, isDefined: isDef };
      rootGroup.add(mesh);
      centerMeshes.push(mesh);
      centerMeshByKey.set(c.key, mesh);

      // Luminous beveled wireframe crystal edge on EVERY center (crisp luxury silhouette!)
      const edgeGeo = new THREE.EdgesGeometry(geo, 22);
      const edgeMat = new THREE.LineBasicMaterial({
        color: isDef ? "#fff2ce" : "#d9b775",
        transparent: true,
        opacity: isDef ? 0.65 : 0.45,
      });
      mesh.add(new THREE.LineSegments(edgeGeo, edgeMat));

      if (isDef) {
        const spMat = new THREE.SpriteMaterial({
          map: c.key === "sacral" || c.key === "heart" ? redGlowTex : glowTex,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const sp = new THREE.Sprite(spMat);
        sp.scale.set(1.65, 1.65, 1);
        mesh.add(sp);
        definedGlowSprites.push(sp);
      }
    }

    // Selected Center Dynamic Dual Halo Ring
    const selectHaloGroup = new THREE.Group();
    const selRingA = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.022, 12, 48),
      new THREE.MeshBasicMaterial({ color: "#ffe59e", transparent: true, opacity: 0.92 })
    );
    const selRingB = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.012, 10, 48),
      new THREE.MeshBasicMaterial({ color: "#ef6655", transparent: true, opacity: 0.65 })
    );
    selectHaloGroup.add(selRingA, selRingB);
    rootGroup.add(selectHaloGroup);

    // Group channels between identical center pairs so parallel conduits fan cleanly in 3D!
    const pairCounters = new Map<string, number>();
    const pairTotals = new Map<string, number>();
    for (const ch of ALL_CHANNELS) {
      const pk = [ch.centers[0], ch.centers[1]].sort().join("|");
      pairTotals.set(pk, (pairTotals.get(pk) || 0) + 1);
    }

    const activePhotons: Array<{
      sprite: THREE.Sprite;
      start: THREE.Vector3;
      end: THREE.Vector3;
      speed: number;
      phase: number;
      isBridging?: boolean;
    }> = [];
    const focusedChannelMeshes = new Map<string, THREE.Mesh[]>();
    const bridgingObjects: THREE.Object3D[] = [];

    const inactiveMat = new THREE.MeshBasicMaterial({
      color: "#8f7a5a",
      transparent: true,
      opacity: 0.14,
    });
    const designMat = new THREE.MeshStandardMaterial({
      color: "#d94336",
      emissive: "#b82e22",
      emissiveIntensity: 0.55,
      roughness: 0.3,
      metalness: 0.2,
    });
    const persMat = new THREE.MeshStandardMaterial({
      color: "#e6d8be",
      emissive: "#a89166",
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.45,
    });
    const bothMat = new THREE.MeshStandardMaterial({
      color: "#f2c464",
      emissive: "#cf6832",
      emissiveIntensity: 0.52,
      roughness: 0.24,
      metalness: 0.35,
    });
    const bridgingMat = new THREE.MeshBasicMaterial({
      color: "#60a5fa",
      transparent: true,
      opacity: 0.58,
    });

    const getMode = (g: number): "none" | "design" | "pers" | "both" => {
      const d = designGates.has(g);
      const p = persGates.has(g);
      if (d && p) return "both";
      if (d) return "design";
      if (p) return "pers";
      return "none";
    };

    for (const ch of ALL_CHANNELS) {
      const cA = CENTER_3D_MAP[ch.centers[0]];
      const cB = CENTER_3D_MAP[ch.centers[1]];
      if (!cA || !cB) continue;

      const pk = [ch.centers[0], ch.centers[1]].sort().join("|");
      const total = pairTotals.get(pk) || 1;
      const idx = pairCounters.get(pk) || 0;
      pairCounters.set(pk, idx + 1);
      const spread = (idx - (total - 1) / 2) * 0.14;

      const pA = new THREE.Vector3(...cA.pos);
      const pB = new THREE.Vector3(...cB.pos);
      const dir = new THREE.Vector3().subVectors(pB, pA);
      // Perpendicular offset in XY plane
      const perp = new THREE.Vector3(-dir.y, dir.x, 0).normalize().multiplyScalar(spread);
      const start = pA.clone().add(perp);
      const end = pB.clone().add(perp);
      const mid = start.clone().add(end).multiplyScalar(0.5);

      const mA = getMode(ch.gates[0]);
      const mB = getMode(ch.gates[1]);
      const isComplete = mA !== "none" && mB !== "none";
      const canonId = canonicalChanId(ch.gates[0], ch.gates[1]);
      const isBridging = bridgingSet.has(canonId);

      // Base translucent track
      rootGroup.add(makeSegmentMesh(start, end, 0.014, inactiveMat));

      const chanMeshes: THREE.Mesh[] = [];
      const r = isComplete ? 0.038 : 0.022;
      if (mA !== "none") {
        const segA = makeSegmentMesh(
          start,
          mid,
          r,
          mA === "both" ? bothMat : mA === "design" ? designMat : persMat
        );
        rootGroup.add(segA);
        chanMeshes.push(segA);
      }
      if (mB !== "none") {
        const segB = makeSegmentMesh(
          mid,
          end,
          r,
          mB === "both" ? bothMat : mB === "design" ? designMat : persMat
        );
        rootGroup.add(segB);
        chanMeshes.push(segB);
      }
      if (chanMeshes.length > 0) {
        focusedChannelMeshes.set(canonId, chanMeshes);
      }

      // Luminous traveling golden energy photons on every complete channel!
      if (isComplete) {
        for (let k = 0; k < 2; k++) {
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: glowTex,
              transparent: true,
              opacity: 0.95,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          sp.scale.set(0.32, 0.32, 1);
          rootGroup.add(sp);
          activePhotons.push({
            sprite: sp,
            start,
            end,
            speed: 0.36 + k * 0.08,
            phase: (idx * 0.27 + k * 0.5) % 1,
          });
        }
      }

      // Electric Indigo Bridging Beam for Split-Definition Bridging Gates!
      if (isBridging) {
        const bTube = makeSegmentMesh(start, end, 0.026, bridgingMat);
        rootGroup.add(bTube);
        bridgingObjects.push(bTube);

        const bPhoton = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: blueGlowTex,
            transparent: true,
            opacity: 0.88,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        bPhoton.scale.set(0.36, 0.36, 1);
        rootGroup.add(bPhoton);
        bridgingObjects.push(bPhoton);
        activePhotons.push({
          sprite: bPhoton,
          start,
          end,
          speed: 0.52,
          phase: (idx * 0.31) % 1,
          isBridging: true,
        });
      }
    }

    // Orbit Drag + Raycasting Center Click Interaction
    let curAzimuth = cameraControlRef.current.targetAzimuth;
    let curElevation = cameraControlRef.current.targetElevation;
    let curDistance = cameraControlRef.current.targetDistance;

    let dragging = false;
    let movedPx = 0;
    let lastX = 0;
    let lastY = 0;
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const domEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      movedPx = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      domEl.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedPx += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      cameraControlRef.current.targetAzimuth -= dx * 0.0085;
      cameraControlRef.current.targetElevation = Math.max(
        -0.72,
        Math.min(0.72, cameraControlRef.current.targetElevation + dy * 0.0065)
      );
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        domEl.releasePointerCapture(e.pointerId);
      } catch {}

      // Clean click (< 6px drag) -> Raycast 3D center meshes!
      if (movedPx < 6) {
        const rect = domEl.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(centerMeshes, false);
        if (hits.length > 0) {
          const hitKey = hits[0].object.userData?.centerKey as HDCenterKey | undefined;
          if (hitKey) onSelectCenter(hitKey);
        }
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraControlRef.current.targetDistance = Math.max(
        6.4,
        Math.min(13.5, cameraControlRef.current.targetDistance + e.deltaY * 0.004)
      );
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointercancel", onPointerUp);
    domEl.addEventListener("wheel", onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // 60/120fps Animation Loop (zero React state updates per frame!)
    let rafId = 0;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (autoRotateRef.current && !dragging) {
        cameraControlRef.current.targetAzimuth += 0.0032;
      }

      // Smooth damped camera orbit
      curAzimuth += (cameraControlRef.current.targetAzimuth - curAzimuth) * 0.09;
      curElevation += (cameraControlRef.current.targetElevation - curElevation) * 0.09;
      curDistance += (cameraControlRef.current.targetDistance - curDistance) * 0.09;

      const cosEl = Math.cos(curElevation);
      camera.position.set(
        Math.sin(curAzimuth) * cosEl * curDistance,
        0.18 + Math.sin(curElevation) * curDistance,
        Math.cos(curAzimuth) * cosEl * curDistance
      );
      camera.lookAt(0, 0.18, 0);

      // Gentle levitation & aura breathing
      rootGroup.position.y = Math.sin(t * 0.9) * 0.06;
      gOrbitRing.rotation.z = t * 0.25;
      ring2.rotation.z = Math.sin(t * 0.35) * 0.08;
      particles.rotation.y = t * 0.04;

      // Rhythmic breathing glow on defined centers
      const breath = 0.48 + Math.sin(t * 2.1) * 0.14;
      for (let i = 0; i < definedGlowSprites.length; i++) {
        definedGlowSprites[i].material.opacity = breath;
        const sc = 1.55 + Math.sin(t * 2.1 + i * 0.6) * 0.16;
        definedGlowSprites[i].scale.set(sc, sc, 1);
      }

      // Position & spin selected center halo ring
      const selMesh = centerMeshByKey.get(selectedCenterRef.current);
      if (selMesh) {
        selectHaloGroup.position.copy(selMesh.position);
        selRingA.rotation.x = t * 0.9;
        selRingA.rotation.y = t * 0.6;
        selRingB.rotation.x = -t * 0.7;
        selRingB.rotation.z = t * 0.5;
      }

      // Emphasize focused channel scale
      const fChan = focusedChannelRef.current;
      focusedChannelMeshes.forEach((meshes, cid) => {
        const isF = fChan === cid;
        const pulseScale = isF ? 1.55 + Math.sin(t * 6) * 0.22 : 1.0;
        for (const m of meshes) {
          m.scale.set(pulseScale, 1, pulseScale);
        }
      });

      // Toggle bridging beams visibility
      const showB = showBridgingRef.current;
      for (const bo of bridgingObjects) {
        bo.visible = showB;
      }

      // Animate traveling photons along active & bridging channels
      for (const ph of activePhotons) {
        if (ph.isBridging && !showB) continue;
        const u = (t * ph.speed + ph.phase) % 1;
        // Ping-pong smooth wave so energy flows organically between centers
        const pingPong = u < 0.5 ? u * 2 : (1 - u) * 2;
        ph.sprite.position.lerpVectors(ph.start, ph.end, pingPong);
      }

      renderer.render(scene, camera);

      // Update projected crisp 2D HTML labels directly via DOM transform
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 480;
      for (const c of CENTERS_3D) {
        const el = labelRefs.current[c.key];
        const mesh = centerMeshByKey.get(c.key);
        if (!el || !mesh) continue;
        projVec.copy(mesh.position);
        mesh.parent?.localToWorld(projVec);
        projVec.project(camera);
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        const inFront = projVec.z < 1;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = inFront ? "1" : "0";
      }
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      domEl.removeEventListener("pointerdown", onPointerDown);
      domEl.removeEventListener("pointermove", onPointerMove);
      domEl.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointercancel", onPointerUp);
      domEl.removeEventListener("wheel", onWheel);
      glowTex.dispose();
      redGlowTex.dispose();
      blueGlowTex.dispose();
      renderer.dispose();
    };
  }, [hd, bridgingChannelIds, onSelectCenter, onFallbackTo2D]);

  if (webglFailed) return null;

  return (
    <div className="relative w-full h-[460px] sm:h-[510px] rounded-2xl overflow-hidden border border-[var(--accent-gold)]/45 bg-[radial-gradient(circle_at_50%_42%,#281e15_0%,#15100b_62%,#0c0907_100%)] select-none">
      {/* Three.js WebGL Canvas Mount */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        aria-label="互動式 3D 人類圖能量中心星陣"
      />

      {/* Crisp Projected Center Labels (clickable + synced at 60fps with zero React re-renders) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {CENTERS_3D.map((c) => {
          const isDef = hd.definedCenters.includes(c.key);
          const isSel = selectedCenter === c.key;
          return (
            <button
              key={c.key}
              ref={(el) => {
                labelRefs.current[c.key] = el;
              }}
              type="button"
              onClick={() => onSelectCenter(c.key)}
              className={`pointer-events-auto absolute top-0 left-0 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide cursor-pointer transition-colors whitespace-nowrap shadow-sm ${
                isSel
                  ? "bg-[#f5d78e] text-[#1c140d] ring-2 ring-[#e04a38]"
                  : isDef
                  ? "bg-[#19130d]/82 text-[#fdf4df] border border-[#e3b963]/65 hover:border-[#fff0c4]"
                  : "bg-[#19130d]/62 text-[#c8b89d] border border-[#c8b89d]/30 hover:text-[#fff2d6]"
              }`}
              style={{ willChange: "transform" }}
            >
              {c.short}
            </button>
          );
        })}
      </div>

      {/* Top-Left Live 3D Telemetry Badge */}
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#19130d]/80 border border-[#d9b263]/45 text-[10.5px] font-bold text-[#f7e2ad] backdrop-blur-xs">
          <Orbit className="w-3 h-3 text-[#f0c75e]" />
          3D 能量星陣 · 拖曳旋轉
        </span>
      </div>

      {/* Bottom Interactive Control Bar */}
      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#19130d]/82 border border-[#d9b263]/35 backdrop-blur-xs text-[10.5px]">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="px-2 py-1 rounded-lg text-[#f7e2ad] hover:bg-white/10 cursor-pointer inline-flex items-center gap-1 font-bold"
            title={autoRotate ? "暫停自動旋轉" : "開啟自動旋轉"}
          >
            {autoRotate ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {autoRotate ? "旋轉中" : "已暫停"}
          </button>
          <button
            type="button"
            onClick={() => {
              cameraControlRef.current = { targetAzimuth: 0, targetElevation: 0.04, targetDistance: 10.6 };
            }}
            className="px-2 py-1 rounded-lg text-[#dfd0b4] hover:bg-white/10 cursor-pointer inline-flex items-center gap-1 font-semibold"
            title="正面歸位"
          >
            <RotateCcw className="w-3 h-3" />
            歸位
          </button>
          <button
            type="button"
            onClick={() => {
              cameraControlRef.current.targetDistance = Math.max(6.4, cameraControlRef.current.targetDistance - 1.1);
            }}
            className="p-1 rounded-lg text-[#dfd0b4] hover:bg-white/10 cursor-pointer"
            aria-label="放大 3D 人體圖"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              cameraControlRef.current.targetDistance = Math.min(13.5, cameraControlRef.current.targetDistance + 1.1);
            }}
            className="p-1 rounded-lg text-[#dfd0b4] hover:bg-white/10 cursor-pointer"
            aria-label="縮小 3D 人體圖"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>

        {bridgingChannelIds.length > 0 && (
          <button
            type="button"
            onClick={() => setShowBridgingBeams((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold cursor-pointer inline-flex items-center gap-1 border backdrop-blur-xs transition-all ${
              showBridgingBeams
                ? "bg-[#254f7a]/85 text-[#e6f3ff] border-[#60a5fa]/70"
                : "bg-[#19130d]/78 text-[#c8b89d] border-[#d9b263]/30"
            }`}
          >
            <Sparkles className="w-3 h-3" />
            橋接光束（{bridgingChannelIds.length}）
          </button>
        )}
      </div>
    </div>
  );
}

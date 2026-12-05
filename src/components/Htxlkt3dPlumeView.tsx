"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import { isNavPaused } from "@/lib/nav-pause";
import {
  GRID_EXTENT_M,
  GRID_N,
  HTXLKT_SCENARIOS,
  type DispersionFrame,
  type HtxlktReceptor,
} from "@/lib/htxlkt-dispersion";

// Minimal typed subset of Three.js r128 loaded from /thu-vien-3d/three.min.js
interface ThreeVector3 {
  x: number;
  y: number;
  z: number;
  set(x: number, y: number, z: number): ThreeVector3;
  copy(v: ThreeVector3): ThreeVector3;
  clone(): ThreeVector3;
  project(cam: ThreeCamera): ThreeVector3;
}
interface ThreeColor {
  setHex(hex: number): ThreeColor;
  setRGB(r: number, g: number, b: number): ThreeColor;
  copy(c: ThreeColor): ThreeColor;
  lerpColors(c1: ThreeColor, c2: ThreeColor, alpha: number): ThreeColor;
}
interface ThreeObject3D {
  position: ThreeVector3;
  scale: ThreeVector3;
  rotation: { x: number; y: number; z: number };
  visible: boolean;
  add(child: ThreeObject3D): void;
  lookAt(x: number, y?: number, z?: number): void;
}
interface ThreeMaterial {
  color?: ThreeColor;
  emissive?: ThreeColor;
  opacity?: number;
  needsUpdate?: boolean;
  dispose(): void;
}
interface ThreeBufferAttribute {
  array: Float32Array;
  needsUpdate: boolean;
}
interface ThreeGeometry {
  attributes: {
    position: ThreeBufferAttribute;
    color?: ThreeBufferAttribute;
  };
  setAttribute(name: string, attr: ThreeBufferAttribute): void;
  dispose(): void;
}
interface ThreeTexture {
  needsUpdate: boolean;
  dispose(): void;
}
interface ThreeCamera extends ThreeObject3D {
  aspect: number;
  updateProjectionMatrix(): void;
}
interface ThreeRenderer {
  domElement: HTMLCanvasElement;
  setPixelRatio(r: number): void;
  setSize(w: number, h: number): void;
  render(scene: ThreeObject3D, camera: ThreeCamera): void;
  dispose(): void;
}
interface ThreeNamespace {
  Scene: new () => ThreeObject3D & { background: ThreeColor; fog: unknown };
  FogExp2: new (color: number, density: number) => unknown;
  PerspectiveCamera: new (fov: number, aspect: number, near: number, far: number) => ThreeCamera;
  WebGLRenderer: new (opts: { antialias: boolean; alpha?: boolean }) => ThreeRenderer;
  Color: new (hex: number) => ThreeColor;
  Vector3: new (x?: number, y?: number, z?: number) => ThreeVector3;
  AmbientLight: new (color: number, intensity: number) => ThreeObject3D & { intensity: number; color: ThreeColor };
  DirectionalLight: new (color: number, intensity: number) => ThreeObject3D & { intensity: number; color: ThreeColor };
  HemisphereLight: new (sky: number, ground: number, intensity: number) => ThreeObject3D & { intensity: number };
  PlaneGeometry: new (w: number, h: number) => ThreeGeometry;
  BoxGeometry: new (w: number, h: number, d: number) => ThreeGeometry;
  CylinderGeometry: new (rt: number, rb: number, h: number, seg?: number) => ThreeGeometry;
  SphereGeometry: new (r: number, wSeg?: number, hSeg?: number) => ThreeGeometry;
  RingGeometry: new (inner: number, outer: number, seg?: number) => ThreeGeometry;
  BufferGeometry: new () => ThreeGeometry;
  BufferAttribute: new (arr: Float32Array, itemSize: number) => ThreeBufferAttribute;
  CanvasTexture: new (canvas: HTMLCanvasElement) => ThreeTexture;
  MeshStandardMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  MeshBasicMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  PointsMaterial: new (opts: Record<string, unknown>) => ThreeMaterial;
  Mesh: new (geo: ThreeGeometry, mat: ThreeMaterial) => ThreeObject3D & { material: ThreeMaterial };
  Points: new (geo: ThreeGeometry, mat: ThreeMaterial) => ThreeObject3D;
  Group: new () => ThreeObject3D;
  GridHelper: new (size: number, divs: number, c1: number, c2: number) => ThreeObject3D;
  DoubleSide: number;
}

declare global {
  interface Window {
    THREE?: ThreeNamespace;
    __htcThreeLoader?: Promise<ThreeNamespace>;
  }
}

function loadThreeJs(): Promise<ThreeNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("SSR"));
  }
  if (window.THREE) return Promise.resolve(window.THREE);
  if (window.__htcThreeLoader) return window.__htcThreeLoader;

  window.__htcThreeLoader = new Promise<ThreeNamespace>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/thu-vien-3d/three.min.js";
    script.async = true;
    script.onload = () => {
      if (window.THREE) resolve(window.THREE);
      else reject(new Error("THREE not found after load"));
    };
    script.onerror = () => reject(new Error("Failed to load three.min.js"));
    document.head.appendChild(script);
  });
  return window.__htcThreeLoader;
}

const SCALE_M_PER_UNIT = 20; // 1 unit = 20 m

function concToRgba(c: number, qcvnLimit: number, isAloha: boolean): [number, number, number, number] {
  const bg = isAloha ? 10 : 30;
  const net = Math.max(0, c - bg);
  if (net < 10) return [0, 0, 0, 0];

  const ratio = c / qcvnLimit;
  if (ratio < 0.22) {
    const t = ratio / 0.22;
    return [56, 189, 248, Math.round(t * 95)];
  }
  if (ratio < 0.55) {
    const t = (ratio - 0.22) / 0.33;
    return [
      Math.round(56 + (250 - 56) * t),
      Math.round(189 + (204 - 189) * t),
      Math.round(248 + (21 - 248) * t),
      Math.round(95 + 65 * t),
    ];
  }
  if (ratio < 1.0) {
    const t = (ratio - 0.55) / 0.45;
    return [
      Math.round(250 + (249 - 250) * t),
      Math.round(204 + (115 - 204) * t),
      Math.round(21 + (22 - 21) * t),
      Math.round(160 + 55 * t),
    ];
  }
  const t = Math.min(1, (ratio - 1.0) / 0.6);
  return [
    Math.round(239 - 60 * t),
    Math.round(68 - 45 * t),
    Math.round(68 - 40 * t),
    Math.round(215 + 30 * t),
  ];
}

function paintHeatmapCanvas(
  canvas: HTMLCanvasElement,
  frame: DispersionFrame,
  qcvnLimit: number
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = canvas.width;

  // Base terrain backdrop
  ctx.fillStyle = "#12263f";
  ctx.fillRect(0, 0, size, size);

  // Subtle industrial land parcels & roads
  ctx.strokeStyle = "rgba(186, 230, 253, 0.24)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.5);
  ctx.lineTo(size, size * 0.5);
  ctx.moveTo(size * 0.5, 0);
  ctx.lineTo(size * 0.5, size);
  ctx.stroke();

  // Distance rings (500m, 1000m)
  const pxPerM = size / (GRID_EXTENT_M * 2);
  [500, 1000].forEach((rM) => {
    ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.5, rM * pxPerM, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  });

  // Paint bilinear upsampled heatmap
  const off = document.createElement("canvas");
  off.width = GRID_N;
  off.height = GRID_N;
  const octx = off.getContext("2d");
  if (octx) {
    const img = octx.createImageData(GRID_N, GRID_N);
    const isAloha = frame.scenarioId === "aloha_leak";
    for (let i = 0; i < GRID_N * GRID_N; i++) {
      const [r, g, b, a] = concToRgba(frame.grid[i], qcvnLimit, isAloha);
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = a;
    }
    octx.putImageData(img, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, size, size);
    ctx.restore();
  }

  // Highlight QCVN exceedance ring / ALOHA AEGL rings
  if (frame.alohaRadii) {
    const rings = [
      { r: frame.alohaRadii.aegl1M, color: "#facc15" },
      { r: frame.alohaRadii.aegl2M, color: "#fb923c" },
      { r: frame.alohaRadii.aegl3M, color: "#ef4444" },
    ];
    rings.forEach((rg) => {
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, rg.r * pxPerM, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }
}

function createSmokeSprite(THREE: ThreeNamespace): ThreeTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    grad.addColorStop(0.38, "rgba(255, 255, 255, 0.52)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

interface Htxlkt3dPlumeViewProps {
  frame: DispersionFrame;
  selectedReceptorId: HtxlktReceptor["id"] | null;
  onSelectReceptor: (id: HtxlktReceptor["id"]) => void;
}

interface ProjectedTag {
  id: HtxlktReceptor["id"];
  name: string;
  concText: string;
  status: "DAT" | "CANH_BAO" | "VUOT";
  leftPct: number;
  topPct: number;
  visible: boolean;
}

export default function Htxlkt3dPlumeView({
  frame,
  selectedReceptorId,
  onSelectReceptor,
}: Htxlkt3dPlumeViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<DispersionFrame>(frame);
  const camPresetRef = useRef<(preset: "iso" | "stack" | "top" | "receptor") => void>(() => {});
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [tags, setTags] = useState<ProjectedTag[]>([]);

  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let cleanupListeners: (() => void) | null = null;
    let renderer: ThreeRenderer | null = null;

    loadThreeJs()
      .then((THREE) => {
        if (disposed || !container) return;

        const w = Math.max(320, container.clientWidth);
        const h = Math.max(260, container.clientHeight);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0b1623);

        const camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 600);

        const ambient = new THREE.AmbientLight(0xffffff, 0.65);
        scene.add(ambient);
        const sun = new THREE.DirectionalLight(0xfffbeb, 0.9);
        sun.position.set(35, 55, 25);
        scene.add(sun);
        const hemi = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 0.45);
        scene.add(hemi);

        // Ground heatmap plane (120 x 120 units = 2400 x 2400 m)
        const heatCanvas = document.createElement("canvas");
        heatCanvas.width = 256;
        heatCanvas.height = 256;
        const heatTexture = new THREE.CanvasTexture(heatCanvas);
        const planeSize = (GRID_EXTENT_M * 2) / SCALE_M_PER_UNIT;
        const groundMat = new THREE.MeshBasicMaterial({
          map: heatTexture,
          side: THREE.DoubleSide,
        });
        const ground = new THREE.Mesh(
          new THREE.PlaneGeometry(planeSize, planeSize),
          groundMat
        );
        ground.rotation.x = -Math.PI / 2;
        scene.add(ground);

        const gridHelper = new THREE.GridHelper(planeSize, 24, 0x38bdf8, 0x1e293b);
        gridHelper.position.y = 0.03;
        scene.add(gridHelper);

        // Industrial Factory + HTXLKT Group at origin (1.5x visual footprint for crisp readability)
        const plant = new THREE.Group();
        plant.scale.set(1.5, 1.5, 1.5);
        const factoryMat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          roughness: 0.48,
          metalness: 0.28,
        });
        const roofMat = new THREE.MeshStandardMaterial({
          color: 0x475569,
          roughness: 0.55,
        });
        // Main workshop (60m x 12m x 36m -> 3 x 0.6 x 1.8 units)
        const workshop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.6, 1.8), factoryMat);
        workshop.position.set(-2.2, 0.3, 0.8);
        plant.add(workshop);
        const workshop2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 1.6), roofMat);
        workshop2.position.set(-2.2, 0.25, -1.2);
        plant.add(workshop2);

        // HTXLKT Units (Cyclone, Baghouse, Wet Scrubber)
        const apcdMat = new THREE.MeshStandardMaterial({
          color: 0x0284c7,
          roughness: 0.35,
          metalness: 0.4,
        });
        const baghouse = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.7), apcdMat);
        baghouse.position.set(-0.2, 0.275, 0.4);
        plant.add(baghouse);

        const scrubber = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.28, 0.75, 16),
          new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35, metalness: 0.3 })
        );
        scrubber.position.set(0.6, 0.375, 0.2);
        plant.add(scrubber);

        // Chimney Stack (unit cylinder height=1, scaled dynamically to stackHeightM / 20)
        const stackMat = new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          roughness: 0.4,
          metalness: 0.45,
        });
        const stackMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.22, 1, 16),
          stackMat
        );
        plant.add(stackMesh);

        // Red/White aviation top ring
        const stackTip = new THREE.Mesh(
          new THREE.CylinderGeometry(0.145, 0.145, 0.14, 16),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d })
        );
        plant.add(stackTip);

        // Status Beacon sphere on scrubber
        const beaconMat = new THREE.MeshStandardMaterial({
          color: 0x22c55e,
          emissive: 0x22c55e,
          roughness: 0.2,
        });
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), beaconMat);
        beacon.position.set(0.6, 0.95, 0.2);
        plant.add(beacon);

        scene.add(plant);

        // 3D Wind Direction Arrow near stack
        const windArrow = new THREE.Group();
        windArrow.position.set(0, 0.22, 0);
        const windArrowMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0369a1,
          roughness: 0.3,
        });
        const arrowShaft = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.12, 4.2),
          windArrowMat
        );
        arrowShaft.position.set(0, 0, -3.5);
        windArrow.add(arrowShaft);
        const arrowHead = new THREE.Mesh(
          new THREE.CylinderGeometry(0, 0.42, 1.0, 12),
          windArrowMat
        );
        arrowHead.rotation.x = -Math.PI / 2;
        arrowHead.position.set(0, 0, -5.9);
        windArrow.add(arrowHead);
        scene.add(windArrow);

        // Sensitive Receptor 3D Clusters
        const receptorMeshes: Array<{
          id: HtxlktReceptor["id"];
          pos: ThreeVector3;
          ringMat: ThreeMaterial;
          pillarMat: ThreeMaterial;
        }> = [];

        frameRef.current.receptors.forEach((rec) => {
          const rx = rec.receptor.x / SCALE_M_PER_UNIT;
          const rz = -rec.receptor.y / SCALE_M_PER_UNIT;
          const group = new THREE.Group();
          group.position.set(rx, 0, rz);

          const pillarMat = new THREE.MeshStandardMaterial({
            color: 0x34d399,
            emissive: 0x064e3b,
            roughness: 0.35,
          });
          const bld = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 1.1), pillarMat);
          bld.position.set(0, 0.325, 0);
          group.add(bld);

          const ringMat = new THREE.MeshBasicMaterial({
            color: 0x34d399,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.75,
          });
          const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.3, 24), ringMat);
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(0, 0.08, 0);
          group.add(ring);

          scene.add(group);
          receptorMeshes.push({
            id: rec.receptor.id,
            pos: new THREE.Vector3(rx, 1.1, rz),
            ringMat,
            pillarMat,
          });
        });

        // Volumetric 3D Smoke Plume Particles (620 particles)
        const P_COUNT = 620;
        const pPositions = new Float32Array(P_COUNT * 3);
        const pColors = new Float32Array(P_COUNT * 3);
        const pAges = new Float32Array(P_COUNT);
        const pSeeds = new Float32Array(P_COUNT * 2);

        for (let i = 0; i < P_COUNT; i++) {
          pAges[i] = i / P_COUNT;
          pSeeds[i * 2] = (Math.random() - 0.5) * 2;
          pSeeds[i * 2 + 1] = (Math.random() - 0.5) * 2;
        }

        const pGeo = new THREE.BufferGeometry();
        const posAttr = new THREE.BufferAttribute(pPositions, 3);
        const colAttr = new THREE.BufferAttribute(pColors, 3);
        pGeo.setAttribute("position", posAttr);
        pGeo.setAttribute("color", colAttr);

        const pMat = new THREE.PointsMaterial({
          size: 5.4,
          map: createSmokeSprite(THREE),
          vertexColors: true,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        });
        const plumePoints = new THREE.Points(pGeo, pMat);
        scene.add(plumePoints);

        // Orbit Controls (Spherical around target, North = -Z up on screen)
        const target = new THREE.Vector3(2, 0.4, -3);
        let theta = 0.0;
        let phi = 0.92; // polar angle from +Y
        let radius = 52;

        const updateCamera = () => {
          const sinPhi = Math.sin(phi);
          camera.position.set(
            target.x + radius * sinPhi * Math.sin(theta),
            target.y + radius * Math.cos(phi),
            target.z + radius * sinPhi * Math.cos(theta)
          );
          camera.lookAt(target.x, target.y, target.z);
        };
        updateCamera();

        camPresetRef.current = (preset) => {
          if (preset === "iso") {
            target.set(2, 0.4, -3);
            theta = 0.0;
            phi = 0.92;
            radius = 52;
          } else if (preset === "stack") {
            target.set(1, 1.0, -1);
            theta = 0.25;
            phi = 1.12;
            radius = 18;
          } else if (preset === "top") {
            target.set(2, 0, -2);
            theta = 0.0;
            phi = 0.08;
            radius = 66;
          } else {
            target.set(6, 0.5, -4);
            theta = -0.25;
            phi = 0.98;
            radius = 38;
          }
          updateCamera();
        };

        // Mouse & Touch drag + Wheel zoom
        const dom = renderer.domElement;
        let dragging = false;
        let lastX = 0;
        let lastY = 0;

        const onDown = (e: PointerEvent) => {
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          dom.setPointerCapture(e.pointerId);
        };
        const onMove = (e: PointerEvent) => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          theta -= dx * 0.008;
          phi = Math.max(0.12, Math.min(1.48, phi - dy * 0.008));
          updateCamera();
        };
        const onUp = () => {
          dragging = false;
        };
        const onWheel = (e: WheelEvent) => {
          e.preventDefault();
          radius = Math.max(10, Math.min(115, radius + e.deltaY * 0.04));
          updateCamera();
        };
        const onResize = () => {
          if (!container || !renderer) return;
          const nw = Math.max(320, container.clientWidth);
          const nh = Math.max(260, container.clientHeight);
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };

        dom.addEventListener("pointerdown", onDown);
        dom.addEventListener("pointermove", onMove);
        dom.addEventListener("pointerup", onUp);
        dom.addEventListener("wheel", onWheel, { passive: false });
        const ro = new ResizeObserver(onResize);
        ro.observe(container);

        cleanupListeners = () => {
          dom.removeEventListener("pointerdown", onDown);
          dom.removeEventListener("pointermove", onMove);
          dom.removeEventListener("pointerup", onUp);
          dom.removeEventListener("wheel", onWheel);
          ro.disconnect();
        };

        const skyDay = new THREE.Color(0x1e4068);
        const skyNight = new THREE.Color(0x13243a);
        const skyDawn = new THREE.Color(0x1e3a5f);

        let lastHeatHour = -999;
        let lastHeatScen = "";
        let lastTagMs = 0;
        let lastTagSig = "";
        let lastAnimMs = performance.now();

        const animate = (nowMs: number) => {
          if (disposed || !renderer) return;
          if (
            (typeof document !== "undefined" && document.hidden) ||
            isNavPaused()
          ) {
            lastAnimMs = nowMs;
            rafId = requestAnimationFrame(animate);
            return;
          }
          try {
            const dt = Math.max(0, Math.min(0.05, (nowMs - lastAnimMs) / 1000));
            lastAnimMs = nowMs;

            const curFrame = frameRef.current;
            const scenObj =
              HTXLKT_SCENARIOS.find((s) => s.id === curFrame.scenarioId) ??
              HTXLKT_SCENARIOS[0];

            // Update sky tone by hour (daylight 07..17, always clearly visible)
            const h = curFrame.hour;
            const daylight = Math.max(0, Math.sin(((h - 5.5) / 13) * Math.PI));
            if (h >= 5 && h <= 18.5) {
              scene.background.lerpColors(skyDawn, skyDay, daylight);
              ambient.intensity = 0.7 + 0.35 * daylight;
              sun.intensity = 0.65 + 0.45 * daylight;
            } else {
              scene.background.copy(skyNight);
              ambient.intensity = 0.65;
              sun.intensity = 0.6;
            }

            // Update stack height dynamically & wind arrow
            const stackUnits = Math.max(0.2, scenObj.stackHeightM / SCALE_M_PER_UNIT);
            stackMesh.scale.set(1, stackUnits, 1);
            stackMesh.position.set(0, stackUnits * 0.5, 0);
            stackTip.position.set(0, stackUnits - 0.05, 0);
            stackTip.visible = scenObj.stackHeightM > 5;
            windArrow.rotation.y = -(curFrame.met.windToDeg * Math.PI) / 180;

            // Update APCD status beacon
            const beaconHex =
              curFrame.maxGlc > scenObj.qcvnLimit
                ? 0xef4444
                : curFrame.maxGlc > scenObj.qcvnLimit * 0.7
                ? 0xf59e0b
                : 0x22c55e;
            beaconMat.color?.setHex(beaconHex);
            beaconMat.emissive?.setHex(beaconHex);

            // Update heatmap canvas texture when frame changes
            if (
              Math.abs(curFrame.hour - lastHeatHour) > 0.02 ||
              curFrame.scenarioId !== lastHeatScen
            ) {
              paintHeatmapCanvas(heatCanvas, curFrame, scenObj.qcvnLimit);
              heatTexture.needsUpdate = true;
              lastHeatHour = curFrame.hour;
              lastHeatScen = curFrame.scenarioId;
            }

            // Update receptor pillars & rings
            curFrame.receptors.forEach((r, idx) => {
              const rm = receptorMeshes[idx];
              if (!rm) return;
              const hex =
                r.status === "VUOT"
                  ? 0xef4444
                  : r.status === "CANH_BAO"
                  ? 0xf59e0b
                  : 0x34d399;
              rm.ringMat.color?.setHex(hex);
              rm.pillarMat.color?.setHex(hex);
            });

            // Animate 3D volumetric plume particles along centerline
            const cl = curFrame.centerline;
            if (cl.length > 0) {
              const speedMult = 0.22 + curFrame.met.windSpeedMs * 0.07;
              const isFault =
                curFrame.scenarioId === "apcd_fault" &&
                curFrame.emissionFactor > 1.3;
              const isAloha = curFrame.scenarioId === "aloha_leak";
              const isBreak =
                curFrame.scenarioId === "gac_breakthrough" &&
                curFrame.emissionFactor > 1.6;
              const isLow = curFrame.scenarioId === "low_stack";

              for (let i = 0; i < P_COUNT; i++) {
                pAges[i] = (((pAges[i] + dt * speedMult) % 1) + 1) % 1;
                const age = pAges[i];
                const fIdx = age * (cl.length - 1);
                const i0 = Math.max(0, Math.min(cl.length - 1, Math.floor(fIdx)));
                const i1 = Math.min(cl.length - 1, i0 + 1);
                const frac = Math.max(0, Math.min(1, fIdx - i0));
                const a = cl[i0];
                const b = cl[i1];
                if (!a || !b) continue;

                const mx = a.x + (b.x - a.x) * frac;
                const my = a.y + (b.y - a.y) * frac;
                const mz = a.z + (b.z - a.z) * frac;
                const sy = a.sigmaY + (b.sigmaY - a.sigmaY) * frac;
                const sz = a.sigmaZ + (b.sigmaZ - a.sigmaZ) * frac;

                const s1 = pSeeds[i * 2];
                const s2 = pSeeds[i * 2 + 1];
                const perpRad = (curFrame.met.windToDeg * Math.PI) / 180 + Math.PI / 2;
                const lateralM = s1 * sy * 0.85;
                const vertM = s2 * sz * 0.7;

                const px = (mx + Math.sin(perpRad) * lateralM) / SCALE_M_PER_UNIT;
                const pz = -(my + Math.cos(perpRad) * lateralM) / SCALE_M_PER_UNIT;
                const py = Math.max(0.15, (mz + vertM) / SCALE_M_PER_UNIT);

                pPositions[i * 3] = px;
                pPositions[i * 3 + 1] = py;
                pPositions[i * 3 + 2] = pz;

                // Color gradient by severity & age
                const fade = Math.max(0.25, 1 - age * 0.6);
                if (isFault || isAloha) {
                  pColors[i * 3] = 0.98 * fade;
                  pColors[i * 3 + 1] = (0.36 + 0.26 * age) * fade;
                  pColors[i * 3 + 2] = 0.18 * fade;
                } else if (isBreak || isLow) {
                  pColors[i * 3] = 0.96 * fade;
                  pColors[i * 3 + 1] = 0.74 * fade;
                  pColors[i * 3 + 2] = 0.24 * fade;
                } else {
                  pColors[i * 3] = 0.8 * fade;
                  pColors[i * 3 + 1] = 0.94 * fade;
                  pColors[i * 3 + 2] = 1.0 * fade;
                }
              }
              posAttr.needsUpdate = true;
              colAttr.needsUpdate = true;
            }

            renderer.render(scene, camera);

            // Project receptor 3D labels to HTML overlay every ~110ms only when changed
            if (nowMs - lastTagMs >= 110) {
              lastTagMs = nowMs;
              const nextTags: ProjectedTag[] = receptorMeshes.map((rm, idx) => {
                const p = rm.pos.clone().project(camera);
                const rec = curFrame.receptors[idx];
                return {
                  id: rm.id,
                  name: rec.receptor.shortName,
                  concText: `${rec.conc.toFixed(0)} µg/m³`,
                  status: rec.status,
                  leftPct: (p.x * 0.5 + 0.5) * 100,
                  topPct: (-p.y * 0.5 + 0.5) * 100,
                  visible: p.z < 1 && p.x >= -0.95 && p.x <= 0.95 && p.y >= -0.95 && p.y <= 0.95,
                };
              });
              const sig = nextTags
                .map(
                  (t) =>
                    `${t.id}:${t.visible ? 1 : 0}:${Math.round(t.leftPct * 2)},${Math.round(t.topPct * 2)}:${t.status}:${t.concText}`
                )
                .join("|");
              if (sig !== lastTagSig) {
                lastTagSig = sig;
                startTransition(() => {
                  setTags(nextTags);
                });
              }
            }

            rafId = requestAnimationFrame(animate);
          } catch (err) {
            if (!disposed) {
              setLoadErr(err instanceof Error ? err.message : "Lỗi dựng khung 3D");
            }
          }
        };

        setReady(true);
        rafId = requestAnimationFrame(animate);
      })
      .catch((err) => {
        if (!disposed) {
          setLoadErr(err instanceof Error ? err.message : "Lỗi WebGL 3D");
        }
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (cleanupListeners) cleanupListeners();
      if (renderer) renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[340px] bg-[#08121e] rounded-xl overflow-hidden border border-slate-700/80 select-none">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {!ready && !loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-sky-200 text-xs font-semibold">
          Đang khởi tạo Cảnh quan 3D WebGL Cột khói...
        </div>
      )}

      {loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-rose-300 text-xs p-4 text-center">
          Không thể khởi tạo WebGL 3D ({loadErr}). Anh vui lòng chuyển sang Cách 2 (Bản đồ Vệ tinh).
        </div>
      )}

      {/* Projected clickable 3D receptor tags */}
      {tags.map(
        (t) =>
          t.visible && (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectReceptor(t.id)}
              style={{ left: `${t.leftPct}%`, top: `${t.topPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-full px-2 py-1 rounded-lg text-[10.5px] font-bold shadow-lg border transition-transform hover:scale-105 ${
                selectedReceptorId === t.id ? "ring-2 ring-white " : ""
              }${
                t.status === "VUOT"
                  ? "bg-rose-600/95 border-rose-300 text-white"
                  : t.status === "CANH_BAO"
                  ? "bg-amber-500/95 border-amber-200 text-slate-950"
                  : "bg-slate-900/90 border-emerald-400/70 text-emerald-200"
              }`}
            >
              <div>{t.name}</div>
              <div className="text-[9.5px] opacity-95">{t.concText}</div>
            </button>
          )
      )}

      {/* Camera Preset Buttons */}
      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 z-10">
        {(
          [
            ["iso", "Phối cảnh 3D"],
            ["stack", "Sát Ống khói"],
            ["top", "Nhìn từ trên"],
            ["receptor", "Góc Dân cư"],
          ] as const
        ).map(([preset, lbl]) => (
          <button
            key={preset}
            type="button"
            onClick={() => camPresetRef.current(preset)}
            className="px-2.5 py-1 rounded-md bg-slate-900/85 hover:bg-brand-600 text-slate-100 border border-slate-600/70 text-[11px] font-semibold backdrop-blur-sm transition-colors"
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Compass N ↑ Badge */}
      <div className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-md bg-slate-900/85 border border-slate-600/70 text-[11px] font-extrabold text-sky-300 backdrop-blur-sm pointer-events-none">
        Bắc (N) ↑
      </div>

      {/* Bottom 3D Help & Wind HUD */}
      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none text-[11px]">
        <div className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-700/70 text-slate-300">
          Kéo chuột xoay 360° · Cuộn để Zoom · Nhấp điểm nhạy cảm xem biểu đồ
        </div>
        <div className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-sky-500/40 text-sky-200 font-semibold">
          Gió {frame.met.windDirLabel} {frame.met.windSpeedMs.toFixed(1)} m/s · Lớp {frame.met.stability}
        </div>
      </div>
    </div>
  );
}

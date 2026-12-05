"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import { isNavPaused } from "@/lib/nav-pause";
import {
  FLOOD_BASIN_MASK,
  FLOOD_NX,
  FLOOD_NY,
  FLOOD_RIVER_MASK,
} from "@/lib/flood-dem";
import {
  FLOOD_CELL_XM,
  FLOOD_CELL_YM,
  FLOOD_ELEV_M,
  HTC_PUMP_STATION,
  floodLatLngToMeters,
  type FloodDisplayMode,
  type FloodFrame,
  type FloodHotspot,
} from "@/lib/flood-dispersion";

interface ThreeVec3 {
  x: number;
  y: number;
  z: number;
  set(x: number, y: number, z: number): ThreeVec3;
  copy(v: ThreeVec3): ThreeVec3;
  clone(): ThreeVec3;
  project(cam: ThreeCam): ThreeVec3;
}
interface ThreeCol {
  setHex(hex: number): ThreeCol;
  copy(c: ThreeCol): ThreeCol;
  lerpColors(c1: ThreeCol, c2: ThreeCol, a: number): ThreeCol;
}
interface ThreeObj {
  position: ThreeVec3;
  scale: ThreeVec3;
  rotation: { x: number; y: number; z: number };
  visible: boolean;
  add(c: ThreeObj): void;
  lookAt(x: number, y?: number, z?: number): void;
}
interface ThreeMat {
  color?: ThreeCol;
  emissive?: ThreeCol;
  opacity?: number;
  dispose(): void;
}
interface ThreeAttr {
  array: Float32Array;
  needsUpdate: boolean;
}
interface ThreeGeo {
  setAttribute(name: string, a: ThreeAttr): void;
  dispose(): void;
}
interface ThreeTex {
  needsUpdate: boolean;
  dispose(): void;
}
interface ThreeCam extends ThreeObj {
  aspect: number;
  updateProjectionMatrix(): void;
}
interface ThreeRend {
  domElement: HTMLCanvasElement;
  setPixelRatio(r: number): void;
  setSize(w: number, h: number): void;
  render(s: ThreeObj, c: ThreeCam): void;
  dispose(): void;
}
interface ThreeLib {
  Scene: new () => ThreeObj & { background: ThreeCol };
  PerspectiveCamera: new (
    fov: number,
    asp: number,
    n: number,
    f: number
  ) => ThreeCam;
  WebGLRenderer: new (opts: {
    antialias: boolean;
    preserveDrawingBuffer?: boolean;
  }) => ThreeRend;
  Color: new (hex: number) => ThreeCol;
  Vector3: new (x?: number, y?: number, z?: number) => ThreeVec3;
  AmbientLight: new (c: number, i: number) => ThreeObj & { intensity: number };
  DirectionalLight: new (
    c: number,
    i: number
  ) => ThreeObj & { intensity: number };
  HemisphereLight: new (s: number, g: number, i: number) => ThreeObj;
  PlaneGeometry: new (w: number, h: number) => ThreeGeo;
  BoxGeometry: new (w: number, h: number, d: number) => ThreeGeo;
  CylinderGeometry: new (
    rt: number,
    rb: number,
    h: number,
    seg?: number
  ) => ThreeGeo;
  SphereGeometry: new (r: number, ws?: number, hs?: number) => ThreeGeo;
  RingGeometry: new (ri: number, ro: number, seg?: number) => ThreeGeo;
  BufferGeometry: new () => ThreeGeo;
  BufferAttribute: new (a: Float32Array, itemSize: number) => ThreeAttr;
  CanvasTexture: new (c: HTMLCanvasElement) => ThreeTex;
  MeshStandardMaterial: new (o: Record<string, unknown>) => ThreeMat;
  MeshBasicMaterial: new (o: Record<string, unknown>) => ThreeMat;
  PointsMaterial: new (o: Record<string, unknown>) => ThreeMat;
  Mesh: new (g: ThreeGeo, m: ThreeMat) => ThreeObj;
  Points: new (g: ThreeGeo, m: ThreeMat) => ThreeObj;
  Group: new () => ThreeObj;
  GridHelper: new (s: number, d: number, c1: number, c2: number) => ThreeObj;
  DoubleSide: number;
}

function loadThree(): Promise<ThreeLib> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  const win = window as unknown as {
    THREE?: ThreeLib;
    __htcThreeLoader?: Promise<ThreeLib>;
  };
  if (win.THREE) return Promise.resolve(win.THREE);
  if (win.__htcThreeLoader) return win.__htcThreeLoader;
  win.__htcThreeLoader = new Promise<ThreeLib>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "/thu-vien-3d/three.min.js";
    s.async = true;
    s.onload = () =>
      win.THREE ? resolve(win.THREE) : reject(new Error("THREE missing"));
    s.onerror = () => reject(new Error("Failed to load three.min.js"));
    document.head.appendChild(s);
  });
  return win.__htcThreeLoader;
}

const SCALE_M = 40; // ~2300m -> 57.5 scene units
const VERT_Z = 2.0;

function terrainYAt(idx: number): number {
  if (FLOOD_RIVER_MASK[idx] === 1) return 0.2;
  if (FLOOD_BASIN_MASK[idx] === 1) return FLOOD_ELEV_M[idx] * VERT_Z;
  return Math.max(1.8, FLOOD_ELEV_M[idx] * VERT_Z);
}

function floodValueToRgb(
  mode: FloodDisplayMode,
  d: number,
  hCode: number
): [number, number, number] {
  if (d <= 0.04) return [0.1, 0.35, 0.55];
  if (mode === "hazard") {
    if (hCode <= 1) return [0.08, 0.72, 0.65]; // H1
    if (hCode === 2) return [0.98, 0.8, 0.08]; // H2
    if (hCode === 3) return [0.98, 0.45, 0.09]; // H3
    if (hCode === 4) return [0.94, 0.27, 0.27]; // H4
    return [0.66, 0.14, 0.63]; // H5
  }
  if (d <= 0.3) {
    const t = (d - 0.04) / 0.26;
    return [0.22 - 0.16 * t, 0.74 - 0.1 * t, 0.97 - 0.06 * t];
  }
  if (d <= 0.65) {
    const t = (d - 0.3) / 0.35;
    return [0.06 + 0.91 * t, 0.64 + 0.11 * t, 0.91 - 0.82 * t];
  }
  if (d <= 1.05) {
    const t = (d - 0.65) / 0.4;
    return [0.97, 0.75 - 0.46 * t, 0.09];
  }
  const t = Math.min(1, (d - 1.05) / 0.5);
  return [0.95 - 0.22 * t, 0.28 - 0.18 * t, 0.18 + 0.12 * t];
}

function createRainTex(THREE: ThreeLib): ThreeTex {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 32;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(8, 0, 8, 32);
    g.addColorStop(0, "rgba(186,230,253,0)");
    g.addColorStop(0.5, "rgba(186,230,253,0.92)");
    g.addColorStop(1, "rgba(186,230,253,0)");
    ctx.fillStyle = g;
    ctx.fillRect(6, 0, 4, 32);
  }
  return new THREE.CanvasTexture(c);
}

interface Flood3dTerrainViewProps {
  frame: FloodFrame;
  selectedHotspotId: FloodHotspot["id"];
  onSelectHotspot: (id: FloodHotspot["id"]) => void;
}

interface ProjectedHotspotTag {
  id: FloodHotspot["id"];
  name: string;
  subText: string;
  status: "DAT" | "CANH_BAO" | "VUOT";
  leftPct: number;
  topPct: number;
  visible: boolean;
}

export default function Flood3dTerrainView({
  frame,
  selectedHotspotId,
  onSelectHotspot,
}: Flood3dTerrainViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<FloodFrame>(frame);
  const camPresetRef = useRef<
    (p: "iso" | "pocket" | "top" | "pond") => void
  >(() => {});
  const [ready, setReady] = useState(false);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [tags, setTags] = useState<ProjectedHotspotTag[]>([]);

  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let cleanup: (() => void) | null = null;
    let renderer: ThreeRend | null = null;

    loadThree()
      .then((THREE) => {
        if (disposed || !container) return;
        const w = Math.max(320, container.clientWidth);
        const h = Math.max(260, container.clientHeight);

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          preserveDrawingBuffer: true,
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0f243b);

        const camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 400);
        const ambient = new THREE.AmbientLight(0xffffff, 0.8);
        scene.add(ambient);
        const sun = new THREE.DirectionalLight(0xfffbeb, 0.9);
        sun.position.set(30, 55, 20);
        scene.add(sun);
        scene.add(new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 0.45));

        const gridHelper = new THREE.GridHelper(70, 20, 0x1e3a8a, 0x17253a);
        gridHelper.position.y = 0.0;
        scene.add(gridHelper);

        // Static Bare-Earth Terrain Mesh (51 x 43 quads)
        const TOTAL_QUADS = (FLOOD_NY - 1) * (FLOOD_NX - 1);
        const terrainPos = new Float32Array(TOTAL_QUADS * 18);
        const terrainCol = new Float32Array(TOTAL_QUADS * 18);
        let tPtr = 0;
        const pushTerrainVert = (r: number, c: number, ptr: number) => {
          const idx = r * FLOOD_NX + c;
          terrainPos[ptr] = FLOOD_CELL_XM[c] / SCALE_M;
          terrainPos[ptr + 1] = terrainYAt(idx);
          terrainPos[ptr + 2] = -FLOOD_CELL_YM[r] / SCALE_M;

          if (FLOOD_RIVER_MASK[idx] === 1) {
            terrainCol[ptr] = 0.05;
            terrainCol[ptr + 1] = 0.22;
            terrainCol[ptr + 2] = 0.38;
          } else if (FLOOD_BASIN_MASK[idx] === 1) {
            const norm = Math.max(
              0,
              Math.min(1, (FLOOD_ELEV_M[idx] - 0.8) / 2.2)
            );
            terrainCol[ptr] = 0.14 + 0.14 * norm;
            terrainCol[ptr + 1] = 0.24 + 0.16 * norm;
            terrainCol[ptr + 2] = 0.19 + 0.08 * norm;
          } else {
            terrainCol[ptr] = 0.12;
            terrainCol[ptr + 1] = 0.18;
            terrainCol[ptr + 2] = 0.22;
          }
        };
        for (let r = 0; r < FLOOD_NY - 1; r++) {
          for (let c = 0; c < FLOOD_NX - 1; c++) {
            pushTerrainVert(r, c, tPtr);
            pushTerrainVert(r + 1, c, tPtr + 3);
            pushTerrainVert(r, c + 1, tPtr + 6);
            pushTerrainVert(r + 1, c, tPtr + 9);
            pushTerrainVert(r + 1, c + 1, tPtr + 12);
            pushTerrainVert(r, c + 1, tPtr + 15);
            tPtr += 18;
          }
        }
        const terrainGeo = new THREE.BufferGeometry();
        terrainGeo.setAttribute(
          "position",
          new THREE.BufferAttribute(terrainPos, 3)
        );
        terrainGeo.setAttribute(
          "color",
          new THREE.BufferAttribute(terrainCol, 3)
        );
        scene.add(
          new THREE.Mesh(
            terrainGeo,
            new THREE.MeshBasicMaterial({
              vertexColors: true,
              side: THREE.DoubleSide,
            })
          )
        );

        // Saigon River Water Sheet rising dynamically with riverTideM
        const riverQuads: Array<{ r: number; c: number }> = [];
        for (let r = 0; r < FLOOD_NY - 1; r++) {
          for (let c = 0; c < FLOOD_NX - 1; c++) {
            const i00 = r * FLOOD_NX + c;
            if (
              FLOOD_RIVER_MASK[i00] ||
              FLOOD_RIVER_MASK[i00 + 1] ||
              FLOOD_RIVER_MASK[i00 + FLOOD_NX]
            ) {
              riverQuads.push({ r, c });
            }
          }
        }
        const rivPos = new Float32Array(riverQuads.length * 18);
        let rPtr = 0;
        const pushRivPos = (r: number, c: number, ptr: number) => {
          rivPos[ptr] = FLOOD_CELL_XM[c] / SCALE_M;
          rivPos[ptr + 1] = 0;
          rivPos[ptr + 2] = -FLOOD_CELL_YM[r] / SCALE_M;
        };
        for (const { r, c } of riverQuads) {
          pushRivPos(r, c, rPtr);
          pushRivPos(r + 1, c, rPtr + 3);
          pushRivPos(r, c + 1, rPtr + 6);
          pushRivPos(r + 1, c, rPtr + 9);
          pushRivPos(r + 1, c + 1, rPtr + 12);
          pushRivPos(r, c + 1, rPtr + 15);
          rPtr += 18;
        }
        const rivGeo = new THREE.BufferGeometry();
        rivGeo.setAttribute("position", new THREE.BufferAttribute(rivPos, 3));
        const riverMesh = new THREE.Mesh(
          rivGeo,
          new THREE.MeshBasicMaterial({
            color: 0x0369a1,
            transparent: true,
            opacity: 0.78,
            side: THREE.DoubleSide,
          })
        );
        scene.add(riverMesh);

        // Dynamic 3D Floodwater Mesh over Basin Cells (water rises & falls physically above DEM!)
        const basinQuads: Array<{ r: number; c: number }> = [];
        for (let r = 0; r < FLOOD_NY - 1; r++) {
          for (let c = 0; c < FLOOD_NX - 1; c++) {
            const i00 = r * FLOOD_NX + c;
            if (
              FLOOD_BASIN_MASK[i00] ||
              FLOOD_BASIN_MASK[i00 + 1] ||
              FLOOD_BASIN_MASK[i00 + FLOOD_NX] ||
              FLOOD_BASIN_MASK[i00 + FLOOD_NX + 1]
            ) {
              basinQuads.push({ r, c });
            }
          }
        }
        const watPos = new Float32Array(basinQuads.length * 18);
        const watCol = new Float32Array(basinQuads.length * 18);
        let wInitPtr = 0;
        const initWatVert = (r: number, c: number, ptr: number) => {
          watPos[ptr] = FLOOD_CELL_XM[c] / SCALE_M;
          watPos[ptr + 1] = terrainYAt(r * FLOOD_NX + c);
          watPos[ptr + 2] = -FLOOD_CELL_YM[r] / SCALE_M;
        };
        for (const { r, c } of basinQuads) {
          initWatVert(r, c, wInitPtr);
          initWatVert(r + 1, c, wInitPtr + 3);
          initWatVert(r, c + 1, wInitPtr + 6);
          initWatVert(r + 1, c, wInitPtr + 9);
          initWatVert(r + 1, c + 1, wInitPtr + 12);
          initWatVert(r, c + 1, wInitPtr + 15);
          wInitPtr += 18;
        }
        const watGeo = new THREE.BufferGeometry();
        const watPosAttr = new THREE.BufferAttribute(watPos, 3);
        const watColAttr = new THREE.BufferAttribute(watCol, 3);
        watGeo.setAttribute("position", watPosAttr);
        watGeo.setAttribute("color", watColAttr);
        scene.add(
          new THREE.Mesh(
            watGeo,
            new THREE.MeshBasicMaterial({
              vertexColors: true,
              transparent: true,
              opacity: 0.86,
              side: THREE.DoubleSide,
            })
          )
        );

        // Stylized Urban Buildings inside Thao Dien peninsula for clear flood-depth scale
        const bMat = new THREE.MeshStandardMaterial({
          color: 0xcbd5e1,
          roughness: 0.6,
        });
        for (let r = 6; r < FLOOD_NY - 6; r += 4) {
          for (let c = 10; c < FLOOD_NX - 8; c += 5) {
            const idx = r * FLOOD_NX + c;
            if (FLOOD_BASIN_MASK[idx] !== 1) continue;
            const hBld = 0.7 + ((r * 7 + c * 13) % 5) * 0.42;
            const bld = new THREE.Mesh(
              new THREE.BoxGeometry(0.95, hBld, 0.95),
              bMat
            );
            bld.position.set(
              FLOOD_CELL_XM[c] / SCALE_M,
              terrainYAt(idx) + hBld / 2,
              -FLOOD_CELL_YM[r] / SCALE_M
            );
            scene.add(bld);
          }
        }

        // HTC Retention Pond + Pump House (shown when mitigation is active)
        const mitigationGroup = new THREE.Group();
        const [pondX, pondY] = floodLatLngToMeters(10.8077, 106.736);
        const pondMesh = new THREE.Mesh(
          new THREE.BoxGeometry(6.8, 0.4, 4.8),
          new THREE.MeshStandardMaterial({
            color: 0x10b981,
            emissive: 0x059669,
          })
        );
        pondMesh.position.set(pondX / SCALE_M, 2.3, -pondY / SCALE_M);
        mitigationGroup.add(pondMesh);

        const [pumpX, pumpY] = floodLatLngToMeters(
          HTC_PUMP_STATION.lat,
          HTC_PUMP_STATION.lng
        );
        const pumpMesh = new THREE.Mesh(
          new THREE.BoxGeometry(2.1, 1.3, 1.8),
          new THREE.MeshStandardMaterial({
            color: 0x34d399,
            emissive: 0x047857,
          })
        );
        pumpMesh.position.set(pumpX / SCALE_M, 2.6, -pumpY / SCALE_M);
        mitigationGroup.add(pumpMesh);
        scene.add(mitigationGroup);

        // 3 Flood Hotspot Beacons
        const hsObjects: Array<{
          id: FloodHotspot["id"];
          pos: ThreeVec3;
          ringMat: ThreeMat;
          poleMat: ThreeMat;
        }> = [];
        frameRef.current.hotspots.forEach((hs) => {
          const hx = hs.hotspot.xEastM / SCALE_M;
          const hz = -hs.hotspot.yNorthM / SCALE_M;
          const rF = Math.round(
            Math.max(0, Math.min(1, (hs.hotspot.lat - 10.796) / 0.018)) *
              (FLOOD_NY - 1)
          );
          const cF = Math.round(
            Math.max(0, Math.min(1, (hs.hotspot.lng - 106.723) / 0.023)) *
              (FLOOD_NX - 1)
          );
          const baseY = terrainYAt(rF * FLOOD_NX + cF);

          const g = new THREE.Group();
          g.position.set(hx, baseY, hz);

          const poleMat = new THREE.MeshStandardMaterial({
            color: 0x34d399,
            emissive: 0x065f46,
          });
          const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.28, 0.38, 2.4, 12),
            poleMat
          );
          pole.position.set(0, 1.2, 0);
          g.add(pole);

          const ringMat = new THREE.MeshBasicMaterial({
            color: 0x34d399,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9,
          });
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.85, 1.3, 24),
            ringMat
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(0, 0.35, 0);
          g.add(ring);

          scene.add(g);
          hsObjects.push({
            id: hs.hotspot.id,
            pos: new THREE.Vector3(hx, baseY + 3.2, hz),
            ringMat,
            poleMat,
          });
        });

        // 240 Animated 3D Rain Particles (visible during storm intensity)
        const R_COUNT = 240;
        const rainPos = new Float32Array(R_COUNT * 3);
        for (let i = 0; i < R_COUNT; i++) {
          rainPos[i * 3] = (Math.random() - 0.5) * 54;
          rainPos[i * 3 + 1] = 2 + Math.random() * 22;
          rainPos[i * 3 + 2] = (Math.random() - 0.5) * 46;
        }
        const rainGeo = new THREE.BufferGeometry();
        const rainPosAttr = new THREE.BufferAttribute(rainPos, 3);
        rainGeo.setAttribute("position", rainPosAttr);
        const rainPoints = new THREE.Points(
          rainGeo,
          new THREE.PointsMaterial({
            size: 1.5,
            map: createRainTex(THREE),
            color: 0xbae6fd,
            transparent: true,
            opacity: 0.65,
            depthWrite: false,
          })
        );
        scene.add(rainPoints);

        // North-up Camera framing Thao Dien peninsula
        const target = new THREE.Vector3(0, 2.5, 0);
        let theta = 0.0;
        let phi = 0.88;
        let radius = 64;

        const updateCam = () => {
          const sp = Math.sin(phi);
          camera.position.set(
            target.x + radius * sp * Math.sin(theta),
            target.y + radius * Math.cos(phi),
            target.z + radius * sp * Math.cos(theta)
          );
          camera.lookAt(target.x, target.y, target.z);
        };
        updateCam();

        camPresetRef.current = (preset) => {
          if (preset === "iso") {
            target.set(0, 2.5, 0);
            theta = 0.0;
            phi = 0.88;
            radius = 64;
          } else if (preset === "pocket") {
            const p1 = frameRef.current.hotspots[0]?.hotspot;
            target.set(
              (p1?.xEastM ?? 0) / SCALE_M,
              2.5,
              -(p1?.yNorthM ?? 0) / SCALE_M
            );
            theta = 0.35;
            phi = 1.05;
            radius = 30;
          } else if (preset === "top") {
            target.set(0, 2.5, 0);
            theta = 0.0;
            phi = 0.08;
            radius = 74;
          } else {
            target.set(pondX / SCALE_M, 2.5, -pondY / SCALE_M);
            theta = -0.3;
            phi = 0.95;
            radius = 32;
          }
          updateCam();
        };

        const dom = renderer.domElement;
        let dragging = false;
        let lx = 0;
        let ly = 0;
        const onDown = (e: PointerEvent) => {
          dragging = true;
          lx = e.clientX;
          ly = e.clientY;
          dom.setPointerCapture(e.pointerId);
        };
        const onMove = (e: PointerEvent) => {
          if (!dragging) return;
          theta -= (e.clientX - lx) * 0.008;
          phi = Math.max(0.08, Math.min(1.48, phi - (e.clientY - ly) * 0.008));
          lx = e.clientX;
          ly = e.clientY;
          updateCam();
        };
        const onUp = () => {
          dragging = false;
        };
        const onWheel = (e: WheelEvent) => {
          e.preventDefault();
          radius = Math.max(18, Math.min(130, radius + e.deltaY * 0.06));
          updateCam();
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
        cleanup = () => {
          dom.removeEventListener("pointerdown", onDown);
          dom.removeEventListener("pointermove", onMove);
          dom.removeEventListener("pointerup", onUp);
          dom.removeEventListener("wheel", onWheel);
          ro.disconnect();
        };

        const skyStorm = new THREE.Color(0x13283d);
        const skyClear = new THREE.Color(0x1b3a5c);
        const vertY = new Float32Array(FLOOD_NY * FLOOD_NX);
        const vertRgb = new Float32Array(FLOOD_NY * FLOOD_NX * 3);
        let lastTagMs = 0;
        let lastTagSig = "";
        let lastAnimMs = performance.now();
        let lastFrameObj: FloodFrame | null = null;

        const copyWatVert = (
          gridIdx: number,
          pPtr: number,
          cPtr: number
        ) => {
          watPos[pPtr + 1] = vertY[gridIdx];
          const sOff = gridIdx * 3;
          watCol[cPtr] = vertRgb[sOff];
          watCol[cPtr + 1] = vertRgb[sOff + 1];
          watCol[cPtr + 2] = vertRgb[sOff + 2];
        };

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
            const dt = Math.max(
              0,
              Math.min(0.05, (nowMs - lastAnimMs) / 1000)
            );
            lastAnimMs = nowMs;
            const cur = frameRef.current;

            if (cur !== lastFrameObj) {
              lastFrameObj = cur;
              const stormMix = Math.min(1, cur.rainfallMmH / 80);
              scene.background.lerpColors(skyClear, skyStorm, stormMix);
              ambient.intensity = 0.85 - 0.25 * stormMix;

              mitigationGroup.visible = cur.mitigationActive;
              riverMesh.position.y = cur.riverTideM * VERT_Z;

              const { depthGrid, hazardCodeGrid, displayMode } = cur;
              for (let idx = 0; idx < FLOOD_NY * FLOOD_NX; idx++) {
                const d = depthGrid[idx];
                const tY = terrainYAt(idx);
                // Hide dry vertices slightly underneath terrain so streets look crisp dry
                vertY[idx] =
                  FLOOD_BASIN_MASK[idx] === 1 && d > 0.04
                    ? tY + d * 2.4
                    : tY - 0.14;
                const rgb = floodValueToRgb(
                  displayMode,
                  d,
                  hazardCodeGrid[idx]
                );
                const cOff = idx * 3;
                vertRgb[cOff] = rgb[0];
                vertRgb[cOff + 1] = rgb[1];
                vertRgb[cOff + 2] = rgb[2];
              }

              let ptr = 0;
              for (let q = 0; q < basinQuads.length; q++) {
                const { r, c } = basinQuads[q];
                const i00 = r * FLOOD_NX + c;
                const i10 = (r + 1) * FLOOD_NX + c;
                const i01 = i00 + 1;
                const i11 = i10 + 1;
                copyWatVert(i00, ptr, ptr);
                copyWatVert(i10, ptr + 3, ptr + 3);
                copyWatVert(i01, ptr + 6, ptr + 6);
                copyWatVert(i10, ptr + 9, ptr + 9);
                copyWatVert(i11, ptr + 12, ptr + 12);
                copyWatVert(i01, ptr + 15, ptr + 15);
                ptr += 18;
              }
              watPosAttr.needsUpdate = true;
              watColAttr.needsUpdate = true;

              cur.hotspots.forEach((hs, idx) => {
                const ho = hsObjects[idx];
                if (!ho) return;
                const hex =
                  hs.status === "VUOT"
                    ? 0xef4444
                    : hs.status === "CANH_BAO"
                    ? 0xf59e0b
                    : 0x34d399;
                ho.ringMat.color?.setHex(hex);
                ho.poleMat.color?.setHex(hex);
              });
            }

            // Animate 3D rain only when rainfall intensity > 4 mm/h
            const isRaining = cur.rainfallMmH > 4;
            rainPoints.visible = isRaining;
            if (isRaining) {
              const dropStep = dt * (18 + cur.rainfallMmH * 0.12);
              for (let i = 0; i < R_COUNT; i++) {
                rainPos[i * 3 + 1] -= dropStep;
                if (rainPos[i * 3 + 1] < 1.5) {
                  rainPos[i * 3 + 1] = 22 + Math.random() * 4;
                }
              }
              rainPosAttr.needsUpdate = true;
            }

            renderer.render(scene, camera);

            if (nowMs - lastTagMs >= 110) {
              lastTagMs = nowMs;
              const nextTags: ProjectedHotspotTag[] = hsObjects.map(
                (ho, idx) => {
                  const p = ho.pos.clone().project(camera);
                  const hs = cur.hotspots[idx];
                  return {
                    id: ho.id,
                    name: hs.hotspot.shortName,
                    subText: `${hs.depthM.toFixed(2)}m · ${hs.hazard === "NONE" ? "Khô" : hs.hazard}`,
                    status: hs.status,
                    leftPct: (p.x * 0.5 + 0.5) * 100,
                    topPct: (-p.y * 0.5 + 0.5) * 100,
                    visible:
                      p.z < 1 &&
                      p.x >= -0.95 &&
                      p.x <= 0.95 &&
                      p.y >= -0.95 &&
                      p.y <= 0.95,
                  };
                }
              );
              const sig = nextTags
                .map(
                  (t) =>
                    `${t.id}:${t.visible ? 1 : 0}:${Math.round(t.leftPct * 2)},${Math.round(t.topPct * 2)}:${t.status}:${t.subText}`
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
            if (!disposed)
              setLoadErr(
                err instanceof Error ? err.message : "Lỗi 3D Ngập lụt"
              );
          }
        };

        setReady(true);
        rafId = requestAnimationFrame(animate);
      })
      .catch((err) => {
        if (!disposed)
          setLoadErr(err instanceof Error ? err.message : "Lỗi WebGL 3D");
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (cleanup) cleanup();
      if (renderer) renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[340px] bg-[#0f243b] rounded-xl overflow-hidden border border-slate-700/80 select-none">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {!ready && !loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-sky-200 text-xs font-semibold">
          Đang dựng địa hình DEM Thảo Điền &amp; mực ngập 3D...
        </div>
      )}

      {loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-rose-300 text-xs p-4 text-center">
          Không thể tải WebGL 3D ({loadErr}). Anh vui lòng xem Cách 2 (Vệ tinh Thảo Điền).
        </div>
      )}

      {tags.map(
        (t) =>
          t.visible && (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectHotspot(t.id)}
              style={{ left: `${t.leftPct}%`, top: `${t.topPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-full px-2 py-1 rounded-lg text-[10px] font-bold shadow-lg border transition-transform hover:scale-105 ${
                selectedHotspotId === t.id ? "ring-2 ring-white " : ""
              }${
                t.status === "VUOT"
                  ? "bg-rose-600/95 border-rose-300 text-white"
                  : t.status === "CANH_BAO"
                  ? "bg-amber-500/95 border-amber-200 text-slate-950"
                  : "bg-slate-900/90 border-emerald-400/70 text-emerald-200"
              }`}
            >
              <div>{t.name}</div>
              <div className="text-[9.5px] opacity-95">{t.subText}</div>
            </button>
          )
      )}

      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 z-10">
        {(
          [
            ["iso", "Phối cảnh 3D"],
            ["pocket", "Sát rốn ngập"],
            ["top", "Nhìn từ trên"],
            ["pond", "Hồ điều hòa HTC"],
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

      <div className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-md bg-slate-900/85 border border-slate-600/70 text-[11px] font-extrabold text-sky-300 backdrop-blur-sm pointer-events-none">
        Bắc (N) ↑
      </div>

      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none text-[11px]">
        <div className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-700/70 text-slate-300 truncate">
          Địa hình DEM thực tế Thảo Điền · Mặt nước dâng theo mưa &amp; triều
        </div>
        <div className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-sky-500/40 text-sky-200 font-semibold shrink-0">
          Mưa {Math.round(frame.rainfallMmH)} mm/h · Triều +{frame.riverTideM.toFixed(2)}m
        </div>
      </div>
    </div>
  );
}

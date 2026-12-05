"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import { isNavPaused } from "@/lib/nav-pause";
import {
  GRID_N,
  GRID_S,
  OUTFALL_S_KM,
  RIVER_GRID_SPINE,
  RIVER_GRID_U,
  TOTAL_RIVER_KM,
  formatPollutantValue,
  sampleRiverAtKm,
  type RiverFrame,
  type RiverStation,
} from "@/lib/river-dispersion";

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
  WebGLRenderer: new (opts: { antialias: boolean }) => ThreeRend;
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

const SCALE_M = 40; // 1 scene unit = 40 m
const WIDTH_VISUAL_MULT = 1.75;

function ratioToRgb(ratio: number): [number, number, number] {
  if (ratio <= 0.06) return [0.05, 0.34, 0.56]; // Clean deep river blue
  if (ratio <= 0.35) {
    const t = (ratio - 0.06) / 0.29;
    return [0.05 + 0.1 * t, 0.34 + 0.48 * t, 0.56 + 0.38 * t]; // Blue -> cyan
  }
  if (ratio <= 0.72) {
    const t = (ratio - 0.35) / 0.37;
    return [0.15 + 0.83 * t, 0.82 - 0.02 * t, 0.94 - 0.82 * t]; // Cyan -> yellow
  }
  if (ratio <= 1.0) {
    const t = (ratio - 0.72) / 0.28;
    return [0.98, 0.8 - 0.34 * t, 0.12 - 0.04 * t]; // Yellow -> orange
  }
  const t = Math.min(1, (ratio - 1.0) / 1.4);
  return [0.98 - 0.12 * t, 0.46 - 0.38 * t, 0.08 + 0.04 * t]; // Orange -> crimson
}

function createWaterParticleTex(THREE: ThreeLib): ThreeTex {
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
  }
  return new THREE.CanvasTexture(c);
}

interface River3dChannelViewProps {
  frame: RiverFrame;
  selectedStationId: RiverStation["id"];
  onSelectStation: (id: RiverStation["id"]) => void;
}

interface ProjectedStationTag {
  id: RiverStation["id"];
  name: string;
  subText: string;
  status: "DAT" | "CANH_BAO" | "VUOT";
  leftPct: number;
  topPct: number;
  visible: boolean;
}

export default function River3dChannelView({
  frame,
  selectedStationId,
  onSelectStation,
}: River3dChannelViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<RiverFrame>(frame);
  const camPresetRef = useRef<(p: "iso" | "outfall" | "top" | "reach") => void>(
    () => {}
  );
  const [ready, setReady] = useState(false);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [tags, setTags] = useState<ProjectedStationTag[]>([]);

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

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0f253d);

        const camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 600);
        const ambient = new THREE.AmbientLight(0xffffff, 0.78);
        scene.add(ambient);
        const sun = new THREE.DirectionalLight(0xfffbeb, 0.9);
        sun.position.set(45, 70, 30);
        scene.add(sun);
        scene.add(new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 0.45));

        const land = new THREE.Mesh(
          new THREE.PlaneGeometry(175, 175),
          new THREE.MeshStandardMaterial({ color: 0x13263a, roughness: 0.92 })
        );
        land.rotation.x = -Math.PI / 2;
        land.position.y = -0.05;
        scene.add(land);

        const gridHelper = new THREE.GridHelper(175, 26, 0x1e40af, 0x1e293b);
        gridHelper.position.y = -0.01;
        scene.add(gridHelper);

        // True 2D curvilinear surface mesh: (GRID_S - 1) x (GRID_N - 1) quads
        const CELLS_S = GRID_S - 1;
        const CELLS_N = GRID_N - 1;
        const TRI_VERTS = CELLS_S * CELLS_N * 6;
        const riverPos = new Float32Array(TRI_VERTS * 3);
        const riverCol = new Float32Array(TRI_VERTS * 3);
        const vertRgb = new Float32Array(GRID_S * GRID_N * 3);

        const writePos = (
          i: number,
          j: number,
          arrPos: Float32Array,
          offset: number
        ) => {
          const sp = RIVER_GRID_SPINE[i];
          const u = RIVER_GRID_U[j];
          const wx = sp.xEastM + sp.nxEast * sp.halfWidthM * u * WIDTH_VISUAL_MULT;
          const wy = sp.yNorthM + sp.nyNorth * sp.halfWidthM * u * WIDTH_VISUAL_MULT;
          arrPos[offset] = wx / SCALE_M;
          arrPos[offset + 1] = 0.08;
          arrPos[offset + 2] = -wy / SCALE_M;
        };

        let ptr = 0;
        for (let i = 0; i < CELLS_S; i++) {
          for (let j = 0; j < CELLS_N; j++) {
            writePos(i, j, riverPos, ptr);
            writePos(i + 1, j, riverPos, ptr + 3);
            writePos(i, j + 1, riverPos, ptr + 6);
            writePos(i + 1, j, riverPos, ptr + 9);
            writePos(i + 1, j + 1, riverPos, ptr + 12);
            writePos(i, j + 1, riverPos, ptr + 15);
            ptr += 18;
          }
        }

        const riverGeo = new THREE.BufferGeometry();
        riverGeo.setAttribute("position", new THREE.BufferAttribute(riverPos, 3));
        const riverColAttr = new THREE.BufferAttribute(riverCol, 3);
        riverGeo.setAttribute("color", riverColAttr);

        scene.add(
          new THREE.Mesh(
            riverGeo,
            new THREE.MeshBasicMaterial({
              vertexColors: true,
              side: THREE.DoubleSide,
            })
          )
        );

        // Industrial WWTP Outfall Facility on East Bank + Bank/Diffuser Outfall Assemblies
        const outCenterGeom = sampleRiverAtKm(OUTFALL_S_KM);
        const oxScene = outCenterGeom.xEastM / SCALE_M;
        const ozScene = -outCenterGeom.yNorthM / SCALE_M;
        const nxScene = outCenterGeom.nxEast;
        const nzScene = -outCenterGeom.nyNorth;
        const hwScene = (outCenterGeom.halfWidthM * WIDTH_VISUAL_MULT) / SCALE_M;

        const bankX = oxScene + nxScene * hwScene;
        const bankZ = ozScene + nzScene * hwScene;

        const outfallFacility = new THREE.Group();
        outfallFacility.position.set(bankX + 2.1, 0, bankZ);
        const wwtpHall = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 0.95, 2.0),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45 })
        );
        wwtpHall.position.set(0, 0.48, 0);
        outfallFacility.add(wwtpHall);

        const clarifier = new THREE.Mesh(
          new THREE.CylinderGeometry(0.9, 0.9, 0.65, 16),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
        );
        clarifier.position.set(-0.4, 0.33, 1.65);
        outfallFacility.add(clarifier);

        const beaconMat = new THREE.MeshStandardMaterial({
          color: 0x22c55e,
          emissive: 0x22c55e,
        });
        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 12, 12),
          beaconMat
        );
        beacon.position.set(-1.1, 1.25, 0);
        outfallFacility.add(beacon);
        scene.add(outfallFacility);

        // Mode 1 geometry: Bank outfall pipe stub
        const bankPipeGroup = new THREE.Group();
        const bankPipe = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.22, 2.6, 12),
          new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
        );
        bankPipe.rotation.z = Math.PI / 2;
        bankPipe.position.set(bankX + 0.5, 0.35, bankZ);
        bankPipeGroup.add(bankPipe);
        scene.add(bankPipeGroup);

        // Mode 2 geometry: Mid-channel 3-port submerged diffuser
        const diffuserGroup = new THREE.Group();
        const diffBar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, hwScene * 1.1, 12),
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0369a1,
          })
        );
        diffBar.rotation.z = Math.PI / 2;
        diffBar.position.set(oxScene + nxScene * hwScene * 0.45, 0.24, ozScene);
        diffuserGroup.add(diffBar);

        [-0.28, 0, 0.28].forEach((uPort) => {
          const riser = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.24, 0.55, 10),
            new THREE.MeshStandardMaterial({
              color: 0x38bdf8,
              emissive: 0x0ea5e9,
            })
          );
          riser.position.set(
            oxScene + nxScene * hwScene * uPort,
            0.35,
            ozScene + nzScene * hwScene * uPort
          );
          diffuserGroup.add(riser);
        });
        scene.add(diffuserGroup);

        // 3 River Monitoring Stations placed at their exact 2D (sKm, uPos) locations
        const stationObjects: Array<{
          id: RiverStation["id"];
          pos: ThreeVec3;
          ringMat: ThreeMat;
          buoyMat: ThreeMat;
        }> = [];
        frameRef.current.stations.forEach((st) => {
          const sp = sampleRiverAtKm(st.station.sKm);
          const wx =
            sp.xEastM + sp.nxEast * sp.halfWidthM * st.station.uPos * WIDTH_VISUAL_MULT;
          const wy =
            sp.yNorthM + sp.nyNorth * sp.halfWidthM * st.station.uPos * WIDTH_VISUAL_MULT;
          const sx = wx / SCALE_M;
          const sz = -wy / SCALE_M;
          const g = new THREE.Group();
          g.position.set(sx, 0.12, sz);

          const buoyMat = new THREE.MeshStandardMaterial({
            color: 0x34d399,
            emissive: 0x065f46,
          });
          const buoy = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 0.5, 0.85, 14),
            buoyMat
          );
          buoy.position.set(0, 0.42, 0);
          g.add(buoy);

          const ringMat = new THREE.MeshBasicMaterial({
            color: 0x34d399,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
          });
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.95, 1.4, 24),
            ringMat
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(0, 0.08, 0);
          g.add(ring);

          scene.add(g);
          stationObjects.push({
            id: st.station.id,
            pos: new THREE.Vector3(sx, 1.75, sz),
            ringMat,
            buoyMat,
          });
        });

        // 360 Flow Tracer Particles with parabolic shear profile
        const F_COUNT = 360;
        const fPos = new Float32Array(F_COUNT * 3);
        const fCol = new Float32Array(F_COUNT * 3);
        const fS = new Float32Array(F_COUNT);
        const fU = new Float32Array(F_COUNT);
        for (let i = 0; i < F_COUNT; i++) {
          fS[i] = Math.random() * TOTAL_RIVER_KM;
          fU[i] = (Math.random() - 0.5) * 1.78;
        }
        const fGeo = new THREE.BufferGeometry();
        const fPosAttr = new THREE.BufferAttribute(fPos, 3);
        const fColAttr = new THREE.BufferAttribute(fCol, 3);
        fGeo.setAttribute("position", fPosAttr);
        fGeo.setAttribute("color", fColAttr);
        scene.add(
          new THREE.Points(
            fGeo,
            new THREE.PointsMaterial({
              size: 1.45,
              map: createWaterParticleTex(THREE),
              vertexColors: true,
              transparent: true,
              opacity: 0.86,
              depthWrite: false,
            })
          )
        );

        // North-up Camera focused crisply around the 2D outfall mixing zone
        const target = new THREE.Vector3(oxScene, 0, ozScene + 7.5);
        let theta = 0.0;
        let phi = 0.78;
        let radius = 68;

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
            target.set(oxScene, 0, ozScene + 7.5);
            theta = 0.0;
            phi = 0.78;
            radius = 68;
          } else if (preset === "outfall") {
            target.set(oxScene + 1.5, 0.3, ozScene);
            theta = 0.25;
            phi = 0.85;
            radius = 32;
          } else if (preset === "top") {
            target.set(oxScene, 0, ozScene + 6);
            theta = 0.0;
            phi = 0.08;
            radius = 78;
          } else {
            target.set(0, 0, 2);
            theta = 0.0;
            phi = 0.82;
            radius = 112;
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
          radius = Math.max(16, Math.min(190, radius + e.deltaY * 0.08));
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

        const skyDay = new THREE.Color(0x1e4068);
        const skyNight = new THREE.Color(0x0d1d30);
        const skyDawn = new THREE.Color(0x1e3a5f);
        let lastTagMs = 0;
        let lastTagSig = "";
        let lastAnimMs = performance.now();
        let lastFrameObj: RiverFrame | null = null;

        const copyVertCol = (
          gridIdx: number,
          outArr: Float32Array,
          outOff: number
        ) => {
          const sOff = gridIdx * 3;
          outArr[outOff] = vertRgb[sOff];
          outArr[outOff + 1] = vertRgb[sOff + 1];
          outArr[outOff + 2] = vertRgb[sOff + 2];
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
            const dt = Math.max(0, Math.min(0.05, (nowMs - lastAnimMs) / 1000));
            lastAnimMs = nowMs;
            const cur = frameRef.current;

            if (cur !== lastFrameObj) {
              lastFrameObj = cur;

              const h = cur.hour;
              const dl = Math.max(0, Math.sin(((h - 5.5) / 13) * Math.PI));
              if (h >= 5 && h <= 18.5) {
                scene.background.lerpColors(skyDawn, skyDay, dl);
                ambient.intensity = 0.72 + 0.3 * dl;
                sun.intensity = 0.65 + 0.4 * dl;
              } else {
                scene.background.copy(skyNight);
                ambient.intensity = 0.65;
                sun.intensity = 0.55;
              }

              // Toggle outfall vs multi-port diffuser hardware
              const isDiff = cur.params.dischargeMode === "diffuser";
              bankPipeGroup.visible = !isDiff;
              diffuserGroup.visible = isDiff;

              // Update 2D curvilinear vertex colors from the 88x17 grid
              const denom = Math.max(1e-6, cur.limitConc - cur.bgConc);
              const gArr = cur.grid;
              for (let idx = 0; idx < GRID_S * GRID_N; idx++) {
                const ratio = (gArr[idx] - cur.bgConc) / denom;
                const rgb = ratioToRgb(ratio);
                const off = idx * 3;
                vertRgb[off] = rgb[0];
                vertRgb[off + 1] = rgb[1];
                vertRgb[off + 2] = rgb[2];
              }

              let cPtr = 0;
              for (let i = 0; i < CELLS_S; i++) {
                const r0 = i * GRID_N;
                const r1 = (i + 1) * GRID_N;
                for (let j = 0; j < CELLS_N; j++) {
                  const i00 = r0 + j;
                  const i10 = r1 + j;
                  const i01 = r0 + j + 1;
                  const i11 = r1 + j + 1;
                  copyVertCol(i00, riverCol, cPtr);
                  copyVertCol(i10, riverCol, cPtr + 3);
                  copyVertCol(i01, riverCol, cPtr + 6);
                  copyVertCol(i10, riverCol, cPtr + 9);
                  copyVertCol(i11, riverCol, cPtr + 12);
                  copyVertCol(i01, riverCol, cPtr + 15);
                  cPtr += 18;
                }
              }
              riverColAttr.needsUpdate = true;

              const bHex =
                cur.maxConc > cur.limitConc
                  ? 0xef4444
                  : cur.maxConc > cur.bgConc + 0.72 * denom
                  ? 0xf59e0b
                  : 0x22c55e;
              beaconMat.color?.setHex(bHex);
              beaconMat.emissive?.setHex(bHex);

              cur.stations.forEach((st, idx) => {
                const so = stationObjects[idx];
                if (!so) return;
                const hex =
                  st.status === "VUOT"
                    ? 0xef4444
                    : st.status === "CANH_BAO"
                    ? 0xf59e0b
                    : 0x34d399;
                so.ringMat.color?.setHex(hex);
                so.buoyMat.color?.setHex(hex);
              });
            }

            // Animate flow particles with parabolic bank-friction shear
            for (let i = 0; i < F_COUNT; i++) {
              const uVal = fU[i];
              const shear = 0.56 + 0.44 * (1 - 0.55 * uVal * uVal);
              const dsStep = cur.velocityMs * shear * dt * 1.1;
              fS[i] =
                (((fS[i] + dsStep) % TOTAL_RIVER_KM) + TOTAL_RIVER_KM) %
                TOTAL_RIVER_KM;
              const g = sampleRiverAtKm(fS[i]);
              const px =
                g.xEastM +
                g.nxEast * g.halfWidthM * uVal * 0.88 * WIDTH_VISUAL_MULT;
              const py =
                g.yNorthM +
                g.nyNorth * g.halfWidthM * uVal * 0.88 * WIDTH_VISUAL_MULT;
              fPos[i * 3] = px / SCALE_M;
              fPos[i * 3 + 1] = 0.25;
              fPos[i * 3 + 2] = -py / SCALE_M;
              fCol[i * 3] = 0.86;
              fCol[i * 3 + 1] = 0.96;
              fCol[i * 3 + 2] = 1.0;
            }
            fPosAttr.needsUpdate = true;
            fColAttr.needsUpdate = true;

            renderer.render(scene, camera);

            if (nowMs - lastTagMs >= 110) {
              lastTagMs = nowMs;
              const nextTags: ProjectedStationTag[] = stationObjects.map(
                (so, idx) => {
                  const p = so.pos.clone().project(camera);
                  const st = cur.stations[idx];
                  const valStr = formatPollutantValue(
                    cur.params.pollutant,
                    st.conc
                  );
                  return {
                    id: so.id,
                    name: st.station.shortName,
                    subText: `${cur.pollutantMeta.shortLabel} ${valStr} · DO ${st.doMgL.toFixed(1)}`,
                    status: st.status,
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
              setLoadErr(err instanceof Error ? err.message : "Lỗi 3D Sông");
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
    <div className="relative w-full h-full min-h-[340px] bg-[#0d1d30] rounded-xl overflow-hidden border border-slate-700/80 select-none">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {!ready && !loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-sky-200 text-xs font-semibold">
          Đang dựng lòng sông 2D/3D thực tế...
        </div>
      )}

      {loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-rose-300 text-xs p-4 text-center">
          Không thể tải WebGL 3D ({loadErr}). Anh vui lòng xem Cách 2 (Bản đồ Vệ tinh).
        </div>
      )}

      {tags.map(
        (t) =>
          t.visible && (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectStation(t.id)}
              style={{ left: `${t.leftPct}%`, top: `${t.topPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-full px-2 py-1 rounded-lg text-[10px] font-bold shadow-lg border transition-transform hover:scale-105 ${
                selectedStationId === t.id ? "ring-2 ring-white " : ""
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
            ["iso", "Phối cảnh 2D"],
            ["outfall", "Sát Cửa xả"],
            ["top", "Nhìn từ trên"],
            ["reach", "Toàn tuyến 5 km"],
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
          Kéo xoay 360° · Cuộn Zoom ·{" "}
          {frame.params.dischargeMode === "diffuser"
            ? "Bộ khuếch tán 3 lỗ giữa sông"
            : "Vệt parabol xả ven bờ Đông"}
        </div>
        <div className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-sky-500/40 text-sky-200 font-semibold shrink-0">
          {frame.tidePhaseLabel} · {frame.velocityMs.toFixed(2)} m/s
        </div>
      </div>
    </div>
  );
}

"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import { isNavPaused } from "@/lib/nav-pause";
import {
  COASTAL_BOOM_INNER,
  COASTAL_BOOM_OUTER,
  COASTAL_CELL_XM,
  COASTAL_CELL_YM,
  COASTAL_DEPTH_M,
  COASTAL_NX,
  COASTAL_NY,
  COASTAL_SOURCE,
  COASTAL_WATER_MASK,
  coastalLatLngToMeters,
  formatCoastalValue,
  type CoastalFrame,
  type CoastalReceptor,
  type CoastalScenarioId,
  type CoastalSigmaLayer,
} from "@/lib/coastal-dispersion";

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

const SCALE_M = 280; // ~17km bay width -> 60.7 scene units
const SIGMA_Y: Record<CoastalSigmaLayer, number> = {
  bottom: -4.4,
  mid: -2.0,
  surface: 0.4,
};

function valueToRgb(
  scenarioId: CoastalScenarioId,
  val: number
): [number, number, number] {
  if (scenarioId === "salinity_wedge") {
    if (val <= 10) return [0.06, 0.7, 0.52]; // Fresh-brackish emerald
    if (val <= 18) {
      const t = (val - 10) / 8;
      return [0.06 + 0.02 * t, 0.7 - 0.14 * t, 0.52 + 0.4 * t];
    }
    if (val <= 24) {
      const t = (val - 18) / 6;
      return [0.08 + 0.25 * t, 0.56 - 0.3 * t, 0.92 + 0.04 * t];
    }
    const t = Math.min(1, (val - 24) / 9);
    return [0.33 + 0.52 * t, 0.26 - 0.12 * t, 0.96 - 0.18 * t]; // Indigo -> magenta salt wedge
  }

  if (scenarioId === "thermal_3d") {
    if (val <= 0.18) return [0.05, 0.28, 0.48];
    if (val <= 1.0) {
      const t = (val - 0.18) / 0.82;
      return [0.05 + 0.12 * t, 0.28 + 0.54 * t, 0.48 + 0.44 * t];
    }
    if (val <= 2.0) {
      const t = (val - 1.0) / 1.0;
      return [0.17 + 0.8 * t, 0.82 - 0.06 * t, 0.92 - 0.82 * t];
    }
    const t = Math.min(1, (val - 2.0) / 2.8);
    return [0.97, 0.76 - 0.56 * t, 0.1];
  }

  // Oil spill
  if (val <= 0.25) return [0.05, 0.28, 0.48];
  if (val <= 2.0) {
    const t = (val - 0.25) / 1.75;
    return [0.05 + 0.92 * t, 0.28 + 0.52 * t, 0.48 - 0.36 * t];
  }
  if (val <= 5.0) {
    const t = (val - 2.0) / 3.0;
    return [0.97, 0.8 - 0.38 * t, 0.12 - 0.04 * t];
  }
  const t = Math.min(1, (val - 5.0) / 9.0);
  return [0.97 - 0.25 * t, 0.42 - 0.34 * t, 0.08];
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

interface Coastal3dSigmaViewProps {
  frame: CoastalFrame;
  selectedReceptorId: CoastalReceptor["id"];
  onSelectReceptor: (id: CoastalReceptor["id"]) => void;
}

interface ProjectedReceptorTag {
  id: CoastalReceptor["id"];
  name: string;
  subText: string;
  status: "DAT" | "CANH_BAO" | "VUOT";
  leftPct: number;
  topPct: number;
  visible: boolean;
}

export default function Coastal3dSigmaView({
  frame,
  selectedReceptorId,
  onSelectReceptor,
}: Coastal3dSigmaViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<CoastalFrame>(frame);
  const camPresetRef = useRef<
    (p: "iso" | "section" | "top" | "port") => void
  >(() => {});
  const [ready, setReady] = useState(false);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [tags, setTags] = useState<ProjectedReceptorTag[]>([]);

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
        scene.background = new THREE.Color(0x0b1d33);

        const camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 500);
        const ambient = new THREE.AmbientLight(0xffffff, 0.78);
        scene.add(ambient);
        const sun = new THREE.DirectionalLight(0xfffbeb, 0.88);
        sun.position.set(35, 60, 25);
        scene.add(sun);
        scene.add(new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 0.45));

        const gridHelper = new THREE.GridHelper(78, 20, 0x1e3a8a, 0x16253b);
        gridHelper.position.y = -6.2;
        scene.add(gridHelper);

        // Identify all water quads (cells where at least 1 corner is inside bay polygon)
        const waterCells: Array<{ r: number; c: number }> = [];
        const landCells: Array<{ r: number; c: number }> = [];
        for (let r = 0; r < COASTAL_NY - 1; r++) {
          const r0 = r * COASTAL_NX;
          const r1 = (r + 1) * COASTAL_NX;
          for (let c = 0; c < COASTAL_NX - 1; c++) {
            const sumMask =
              COASTAL_WATER_MASK[r0 + c] +
              COASTAL_WATER_MASK[r0 + c + 1] +
              COASTAL_WATER_MASK[r1 + c] +
              COASTAL_WATER_MASK[r1 + c + 1];
            if (sumMask >= 1) waterCells.push({ r, c });
            else landCells.push({ r, c });
          }
        }

        // Build Bathymetry Seabed + Raised Coastline Land Mask Mesh
        const bathyVerts = waterCells.length * 6;
        const bathyPos = new Float32Array(bathyVerts * 3);
        const bathyCol = new Float32Array(bathyVerts * 3);
        let bPtr = 0;
        const pushBathyVert = (r: number, c: number, ptr: number) => {
          const idx = r * COASTAL_NX + c;
          const d = COASTAL_DEPTH_M[idx];
          bathyPos[ptr] = COASTAL_CELL_XM[c] / SCALE_M;
          bathyPos[ptr + 1] = -4.2 - d * 0.14;
          bathyPos[ptr + 2] = -COASTAL_CELL_YM[r] / SCALE_M;
          const shade = Math.max(0.08, 0.24 - d * 0.008);
          bathyCol[ptr] = shade * 0.7;
          bathyCol[ptr + 1] = shade;
          bathyCol[ptr + 2] = shade * 1.45;
        };
        for (const { r, c } of waterCells) {
          pushBathyVert(r, c, bPtr);
          pushBathyVert(r + 1, c, bPtr + 3);
          pushBathyVert(r, c + 1, bPtr + 6);
          pushBathyVert(r + 1, c, bPtr + 9);
          pushBathyVert(r + 1, c + 1, bPtr + 12);
          pushBathyVert(r, c + 1, bPtr + 15);
          bPtr += 18;
        }
        const bathyGeo = new THREE.BufferGeometry();
        bathyGeo.setAttribute("position", new THREE.BufferAttribute(bathyPos, 3));
        bathyGeo.setAttribute("color", new THREE.BufferAttribute(bathyCol, 3));
        scene.add(
          new THREE.Mesh(
            bathyGeo,
            new THREE.MeshBasicMaterial({
              vertexColors: true,
              side: THREE.DoubleSide,
            })
          )
        );

        // Coastal land terrain plates (Vũng Tàu, Long Sơn, Cần Giờ)
        const landVerts = landCells.length * 6;
        const landPos = new Float32Array(landVerts * 3);
        let lPtr = 0;
        const pushLandVert = (r: number, c: number, ptr: number) => {
          landPos[ptr] = COASTAL_CELL_XM[c] / SCALE_M;
          landPos[ptr + 1] = 0.55;
          landPos[ptr + 2] = -COASTAL_CELL_YM[r] / SCALE_M;
        };
        for (const { r, c } of landCells) {
          pushLandVert(r, c, lPtr);
          pushLandVert(r + 1, c, lPtr + 3);
          pushLandVert(r, c + 1, lPtr + 6);
          pushLandVert(r + 1, c, lPtr + 9);
          pushLandVert(r + 1, c + 1, lPtr + 12);
          pushLandVert(r, c + 1, lPtr + 15);
          lPtr += 18;
        }
        const landGeo = new THREE.BufferGeometry();
        landGeo.setAttribute("position", new THREE.BufferAttribute(landPos, 3));
        scene.add(
          new THREE.Mesh(
            landGeo,
            new THREE.MeshBasicMaterial({
              color: 0x1e352d,
              side: THREE.DoubleSide,
            })
          )
        );

        // Build 3 Stacked Sigma Water Planes (Bottom -> Mid -> Surface)
        const sigmaLayers: Record<
          CoastalSigmaLayer,
          {
            colAttr: ThreeAttr;
            colArr: Float32Array;
            mat: ThreeMat;
            vertRgb: Float32Array;
          }
        > = {} as never;

        const basePos = new Float32Array(bathyVerts * 3);
        let pPtr = 0;
        const pushWaterPos = (r: number, c: number, ptr: number) => {
          basePos[ptr] = COASTAL_CELL_XM[c] / SCALE_M;
          basePos[ptr + 1] = 0;
          basePos[ptr + 2] = -COASTAL_CELL_YM[r] / SCALE_M;
        };
        for (const { r, c } of waterCells) {
          pushWaterPos(r, c, pPtr);
          pushWaterPos(r + 1, c, pPtr + 3);
          pushWaterPos(r, c + 1, pPtr + 6);
          pushWaterPos(r + 1, c, pPtr + 9);
          pushWaterPos(r + 1, c + 1, pPtr + 12);
          pushWaterPos(r, c + 1, pPtr + 15);
          pPtr += 18;
        }

        (["bottom", "mid", "surface"] as const).forEach((layerKey) => {
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.BufferAttribute(basePos, 3));
          const colArr = new Float32Array(bathyVerts * 3);
          const colAttr = new THREE.BufferAttribute(colArr, 3);
          geo.setAttribute("color", colAttr);

          const mat = new THREE.MeshBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: layerKey === "surface" ? 0.9 : 0.28,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.y = SIGMA_Y[layerKey];
          scene.add(mesh);

          sigmaLayers[layerKey] = {
            colAttr,
            colArr,
            mat,
            vertRgb: new Float32Array(COASTAL_NY * COASTAL_NX * 3),
          };
        });

        // Glowing Depth Highlight Frame that moves to the Active Sigma Plane!
        const activeRingGroup = new THREE.Group();
        const boxW = (COASTAL_CELL_XM[COASTAL_NX - 1] - COASTAL_CELL_XM[0]) / SCALE_M;
        const boxD = (COASTAL_CELL_YM[COASTAL_NY - 1] - COASTAL_CELL_YM[0]) / SCALE_M;
        const rimMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.72,
        });
        const barN = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.14, 0.18), rimMat);
        barN.position.set(0, 0, -boxD / 2);
        const barS = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.14, 0.18), rimMat);
        barS.position.set(0, 0, boxD / 2);
        const barW = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, boxD), rimMat);
        barW.position.set(-boxW / 2, 0, 0);
        const barE = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, boxD), rimMat);
        barE.position.set(boxW / 2, 0, 0);
        activeRingGroup.add(barN);
        activeRingGroup.add(barS);
        activeRingGroup.add(barW);
        activeRingGroup.add(barE);
        scene.add(activeRingGroup);

        // Jetty Source Terminal + NEBA Boom Assemblies
        const sxScene = COASTAL_SOURCE.xEastM / SCALE_M;
        const szScene = -COASTAL_SOURCE.yNorthM / SCALE_M;
        const jettyGroup = new THREE.Group();
        jettyGroup.position.set(sxScene, 0.35, szScene);
        const jettyDeck = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 0.55, 1.3),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45 })
        );
        jettyGroup.add(jettyDeck);
        const tank = new THREE.Mesh(
          new THREE.CylinderGeometry(0.65, 0.65, 1.2, 14),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 })
        );
        tank.position.set(1.1, 0.6, 0);
        jettyGroup.add(tank);
        const beaconMat = new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0xf97316,
        });
        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.45, 12, 12),
          beaconMat
        );
        beacon.position.set(-0.9, 0.85, 0);
        jettyGroup.add(beacon);
        scene.add(jettyGroup);

        // 3D NEBA Boom Arcs
        const boomGroup = new THREE.Group();
        const addBoomMesh = (pts: Array<[number, number]>, hex: number) => {
          const mat = new THREE.MeshStandardMaterial({
            color: hex,
            emissive: hex,
          });
          for (let i = 0; i < pts.length - 1; i++) {
            const [ax, ay] = coastalLatLngToMeters(pts[i][0], pts[i][1]);
            const [bx, by] = coastalLatLngToMeters(pts[i + 1][0], pts[i + 1][1]);
            const x1 = ax / SCALE_M;
            const z1 = -ay / SCALE_M;
            const x2 = bx / SCALE_M;
            const z2 = -by / SCALE_M;
            const segLen = Math.hypot(x2 - x1, z2 - z1);
            const seg = new THREE.Mesh(
              new THREE.CylinderGeometry(0.16, 0.16, segLen, 8),
              mat
            );
            seg.position.set((x1 + x2) / 2, 0.48, (z1 + z2) / 2);
            seg.rotation.z = Math.PI / 2;
            seg.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
            boomGroup.add(seg);
          }
        };
        addBoomMesh(COASTAL_BOOM_INNER, 0xfacc15);
        addBoomMesh(COASTAL_BOOM_OUTER, 0xf97316);
        scene.add(boomGroup);

        // 3 Coastal Receptor Buoys
        const recObjects: Array<{
          id: CoastalReceptor["id"];
          pos: ThreeVec3;
          ringMat: ThreeMat;
          buoyMat: ThreeMat;
        }> = [];
        frameRef.current.receptors.forEach((r) => {
          const rx = r.receptor.xEastM / SCALE_M;
          const rz = -r.receptor.yNorthM / SCALE_M;
          const g = new THREE.Group();
          g.position.set(rx, 0.4, rz);

          const buoyMat = new THREE.MeshStandardMaterial({
            color: 0x34d399,
            emissive: 0x065f46,
          });
          const buoy = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.52, 1.0, 14),
            buoyMat
          );
          buoy.position.set(0, 0.45, 0);
          g.add(buoy);

          const ringMat = new THREE.MeshBasicMaterial({
            color: 0x34d399,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
          });
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(1.1, 1.6, 24),
            ringMat
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(0, 0.05, 0);
          g.add(ring);

          scene.add(g);
          recObjects.push({
            id: r.receptor.id,
            pos: new THREE.Vector3(rx, 2.0, rz),
            ringMat,
            buoyMat,
          });
        });

        // 300 Current Flow Particles drifting on active Sigma layer
        const waterPts: Array<[number, number]> = [];
        for (let r = 0; r < COASTAL_NY; r++) {
          for (let c = 0; c < COASTAL_NX; c++) {
            if (COASTAL_WATER_MASK[r * COASTAL_NX + c] === 1) {
              waterPts.push([
                COASTAL_CELL_XM[c] / SCALE_M,
                -COASTAL_CELL_YM[r] / SCALE_M,
              ]);
            }
          }
        }
        const P_COUNT = 300;
        const pPos = new Float32Array(P_COUNT * 3);
        const pCol = new Float32Array(P_COUNT * 3);
        const pX = new Float32Array(P_COUNT);
        const pZ = new Float32Array(P_COUNT);
        const resetP = (i: number) => {
          const wp =
            waterPts[Math.floor(Math.random() * Math.max(1, waterPts.length))] ?? [
              0, 0,
            ];
          pX[i] = wp[0] + (Math.random() - 0.5) * 0.8;
          pZ[i] = wp[1] + (Math.random() - 0.5) * 0.8;
        };
        for (let i = 0; i < P_COUNT; i++) resetP(i);

        const pGeo = new THREE.BufferGeometry();
        const pPosAttr = new THREE.BufferAttribute(pPos, 3);
        const pColAttr = new THREE.BufferAttribute(pCol, 3);
        pGeo.setAttribute("position", pPosAttr);
        pGeo.setAttribute("color", pColAttr);
        scene.add(
          new THREE.Points(
            pGeo,
            new THREE.PointsMaterial({
              size: 1.25,
              map: createWaterParticleTex(THREE),
              vertexColors: true,
              transparent: true,
              opacity: 0.82,
              depthWrite: false,
            })
          )
        );

        // North-up Camera framing 3D stacked bay
        const target = new THREE.Vector3(0, -1.5, 0);
        let theta = 0.0;
        let phi = 0.92;
        let radius = 74;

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
            target.set(0, -1.5, 0);
            theta = 0.0;
            phi = 0.92;
            radius = 74;
          } else if (preset === "section") {
            // Low lateral oblique view showcasing vertical separation of Surface / Mid / Bottom Sigma planes
            target.set(0, -1.8, 0);
            theta = 0.55;
            phi = 1.26;
            radius = 66;
          } else if (preset === "top") {
            target.set(0, 0, 0);
            theta = 0.0;
            phi = 0.08;
            radius = 84;
          } else {
            target.set(sxScene - 3.5, -0.5, szScene);
            theta = 0.25;
            phi = 0.88;
            radius = 30;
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
          radius = Math.max(18, Math.min(140, radius + e.deltaY * 0.06));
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

        const skyDay = new THREE.Color(0x163252);
        const skyNight = new THREE.Color(0x0b1a2e);
        const skyDawn = new THREE.Color(0x162b46);
        let lastTagMs = 0;
        let lastTagSig = "";
        let lastAnimMs = performance.now();
        let lastFrameObj: CoastalFrame | null = null;

        const copyVertCol = (
          src: Float32Array,
          gridIdx: number,
          outArr: Float32Array,
          outOff: number
        ) => {
          const sOff = gridIdx * 3;
          outArr[outOff] = src[sOff];
          outArr[outOff + 1] = src[sOff + 1];
          outArr[outOff + 2] = src[sOff + 2];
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
              const hDay = cur.hour % 24;
              const dl = Math.max(0, Math.sin(((hDay - 5.5) / 13) * Math.PI));
              if (hDay >= 5 && hDay <= 18.5) {
                scene.background.lerpColors(skyDawn, skyDay, dl);
                ambient.intensity = 0.72 + 0.28 * dl;
                sun.intensity = 0.65 + 0.35 * dl;
              } else {
                scene.background.copy(skyNight);
                ambient.intensity = 0.65;
                sun.intensity = 0.55;
              }

              boomGroup.visible = cur.boomActive;
              activeRingGroup.position.y = SIGMA_Y[cur.activeSigma];

              // Update vertex colors & active highlight opacity only when frame changes
              (["bottom", "mid", "surface"] as const).forEach((layerKey) => {
                const sl = sigmaLayers[layerKey];
                const isAct = cur.activeSigma === layerKey;
                sl.mat.opacity = isAct ? 0.9 : 0.25;
                const g = cur.grids[layerKey];
                for (let idx = 0; idx < COASTAL_NY * COASTAL_NX; idx++) {
                  const rgb = valueToRgb(cur.scenarioId, g[idx]);
                  const off = idx * 3;
                  sl.vertRgb[off] = rgb[0];
                  sl.vertRgb[off + 1] = rgb[1];
                  sl.vertRgb[off + 2] = rgb[2];
                }
                let ptr = 0;
                for (let q = 0; q < waterCells.length; q++) {
                  const { r, c } = waterCells[q];
                  const i00 = r * COASTAL_NX + c;
                  const i10 = (r + 1) * COASTAL_NX + c;
                  const i01 = i00 + 1;
                  const i11 = i10 + 1;
                  copyVertCol(sl.vertRgb, i00, sl.colArr, ptr);
                  copyVertCol(sl.vertRgb, i10, sl.colArr, ptr + 3);
                  copyVertCol(sl.vertRgb, i01, sl.colArr, ptr + 6);
                  copyVertCol(sl.vertRgb, i10, sl.colArr, ptr + 9);
                  copyVertCol(sl.vertRgb, i11, sl.colArr, ptr + 12);
                  copyVertCol(sl.vertRgb, i01, sl.colArr, ptr + 15);
                  ptr += 18;
                }
                sl.colAttr.needsUpdate = true;
              });

              const bHex = cur.maxVal > cur.limitVal ? 0xef4444 : 0x22c55e;
              beaconMat.color?.setHex(bHex);
              beaconMat.emissive?.setHex(bHex);

              cur.receptors.forEach((r, idx) => {
                const ro = recObjects[idx];
                if (!ro) return;
                const hex =
                  r.status === "VUOT"
                    ? 0xef4444
                    : r.status === "CANH_BAO"
                    ? 0xf59e0b
                    : 0x34d399;
                ro.ringMat.color?.setHex(hex);
                ro.buoyMat.color?.setHex(hex);
              });
            }

            // Flow particles drifting along active Sigma layer
            const layerY = SIGMA_Y[cur.activeSigma] + 0.16;
            const speedDir = cur.tidePhaseLabel.startsWith("Triều lên")
              ? 1
              : cur.tidePhaseLabel.startsWith("Triều rút")
              ? -1
              : 0.15;
            const stepM = cur.currentSpeedMs * speedDir * dt * 2.2;
            const vx = stepM * -0.37;
            const vz = stepM * -0.92;
            for (let i = 0; i < P_COUNT; i++) {
              pX[i] += vx;
              pZ[i] += vz;
              if (
                pX[i] < -29 ||
                pX[i] > 29 ||
                pZ[i] < -25 ||
                pZ[i] > 25 ||
                Math.random() < 0.008
              ) {
                resetP(i);
              }
              pPos[i * 3] = pX[i];
              pPos[i * 3 + 1] = layerY;
              pPos[i * 3 + 2] = pZ[i];
              pCol[i * 3] = 0.85;
              pCol[i * 3 + 1] = 0.96;
              pCol[i * 3 + 2] = 1.0;
            }
            pPosAttr.needsUpdate = true;
            pColAttr.needsUpdate = true;

            renderer.render(scene, camera);

            if (nowMs - lastTagMs >= 110) {
              lastTagMs = nowMs;
              const nextTags: ProjectedReceptorTag[] = recObjects.map(
                (ro, idx) => {
                  const p = ro.pos.clone().project(camera);
                  const r = cur.receptors[idx];
                  const valStr = formatCoastalValue(cur.scenarioId, r.val);
                  return {
                    id: ro.id,
                    name: r.receptor.shortName,
                    subText: `${valStr} ${cur.scenario.unit}`,
                    status: r.status,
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
                err instanceof Error ? err.message : "Lỗi 3D Biển Sigma"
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
    <div className="relative w-full h-full min-h-[340px] bg-[#0b1d33] rounded-xl overflow-hidden border border-slate-700/80 select-none">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {!ready && !loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-sky-200 text-xs font-semibold">
          Đang dựng 3 tầng độ sâu Sigma (Mặt · Giữa · Đáy)...
        </div>
      )}

      {loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-rose-300 text-xs p-4 text-center">
          Không thể tải WebGL 3D ({loadErr}). Anh vui lòng xem Cách 2 (Vệ tinh Gành Rái).
        </div>
      )}

      {tags.map(
        (t) =>
          t.visible && (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectReceptor(t.id)}
              style={{ left: `${t.leftPct}%`, top: `${t.topPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-full px-2 py-1 rounded-lg text-[10px] font-bold shadow-lg border transition-transform hover:scale-105 ${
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
              <div className="text-[9.5px] opacity-95">{t.subText}</div>
            </button>
          )
      )}

      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 z-10">
        {(
          [
            ["iso", "Phối cảnh 3D"],
            ["section", "Mặt cắt 3 tầng"],
            ["top", "Nhìn từ trên"],
            ["port", "Cận Cầu cảng"],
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
          Khung sáng xanh đánh dấu tầng đang xem · Đường bờ Vũng Tàu – Cần Giờ
        </div>
        <div className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-sky-500/40 text-sky-200 font-semibold shrink-0">
          {frame.tidePhaseLabel} · {frame.currentSpeedMs.toFixed(2)} m/s
        </div>
      </div>
    </div>
  );
}

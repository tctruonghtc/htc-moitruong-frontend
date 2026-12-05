"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Box, ExternalLink, Layers, Scissors, X } from "lucide-react";
import { isNavPaused } from "@/lib/nav-pause";
import {
  WWTP_BIM_PRESETS,
  type WwtpBimCode,
  type WwtpFrame,
  type WwtpTankId,
} from "@/lib/wwtp-simulation";

interface ThreeVec3 {
  x: number;
  y: number;
  z: number;
  set(x: number, y: number, z: number): ThreeVec3;
  copy(v: ThreeVec3): ThreeVec3;
  clone(): ThreeVec3;
  addScaledVector(v: ThreeVec3, s: number): ThreeVec3;
  project(cam: ThreeCam): ThreeVec3;
}
interface ThreeCol {
  setHex(hex: number): ThreeCol;
  set(val: string | number): ThreeCol;
  copy(c: ThreeCol): ThreeCol;
}
interface ThreeObj {
  position: ThreeVec3;
  scale: ThreeVec3;
  rotation: { x: number; y: number; z: number };
  visible: boolean;
  userData?: Record<string, unknown>;
  add(c: ThreeObj): void;
  lookAt(x: number, y?: number, z?: number): void;
}
interface ThreeMat {
  color?: ThreeCol;
  emissive?: ThreeCol;
  emissiveIntensity?: number;
  opacity: number;
  transparent?: boolean;
  dispose(): void;
}
interface ThreeMesh extends ThreeObj {
  material: ThreeMat;
  geometry: ThreeGeo;
}
interface ThreePoints extends ThreeObj {
  geometry: ThreeGeo;
  material: ThreeMat;
}
interface ThreeGeo {
  setAttribute(name: string, attr: ThreeBufAttr): void;
  setIndex(idx: number[]): void;
  computeVertexNormals(): void;
  dispose(): void;
}
interface ThreeBufAttr {
  array: Float32Array;
  needsUpdate: boolean;
}
interface ThreePlane {
  constant: number;
}
interface ThreeCam {
  aspect: number;
  fov: number;
  position: ThreeVec3;
  updateProjectionMatrix(): void;
  lookAt(v: ThreeVec3): void;
}
interface ThreeRend {
  domElement: HTMLCanvasElement;
  localClippingEnabled: boolean;
  setPixelRatio(r: number): void;
  setSize(w: number, h: number): void;
  render(s: ThreeObj, c: ThreeCam): void;
  dispose(): void;
}
interface ThreeRaycaster {
  setFromCamera(coords: { x: number; y: number }, cam: ThreeCam): void;
  intersectObjects(objs: ThreeMesh[], recursive: boolean): Array<{ object: ThreeMesh }>;
}
interface ThreeTex {
  dispose(): void;
}
interface ThreeLib {
  WebGLRenderer: new (opts: {
    antialias?: boolean;
    preserveDrawingBuffer?: boolean;
  }) => ThreeRend;
  Scene: new () => ThreeObj & { background: ThreeCol };
  Color: new (c: number | string) => ThreeCol;
  PerspectiveCamera: new (
    fov: number,
    aspect: number,
    near: number,
    far: number
  ) => ThreeCam;
  AmbientLight: new (c: number, i: number) => ThreeObj;
  DirectionalLight: new (c: number, i: number) => ThreeObj;
  HemisphereLight: new (sky: number, gnd: number, i: number) => ThreeObj;
  GridHelper: new (s: number, d: number, c1: number, c2: number) => ThreeObj;
  Plane: new (n: ThreeVec3, d: number) => ThreePlane;
  Vector3: new (x?: number, y?: number, z?: number) => ThreeVec3;
  Vector2: new (x?: number, y?: number) => { x: number; y: number };
  BufferGeometry: new () => ThreeGeo;
  BoxGeometry: new (w: number, h: number, d: number) => ThreeGeo;
  BufferAttribute: new (arr: Float32Array, itemSize: number) => ThreeBufAttr;
  EdgesGeometry: new (geo: ThreeGeo, thresholdAngle?: number) => ThreeGeo;
  LineSegments: new (geo: ThreeGeo, mat: ThreeMat) => ThreeObj;
  LineBasicMaterial: new (opts: {
    color: number;
    transparent?: boolean;
    opacity?: number;
  }) => ThreeMat;
  MeshStandardMaterial: new (opts: {
    color: ThreeCol | number;
    roughness?: number;
    metalness?: number;
    transparent?: boolean;
    opacity?: number;
    side?: number;
    clippingPlanes?: ThreePlane[];
  }) => ThreeMat;
  MeshBasicMaterial: new (opts: {
    color: number | string;
    transparent?: boolean;
    opacity?: number;
    side?: number;
    depthWrite?: boolean;
  }) => ThreeMat;
  PointsMaterial: new (opts: {
    size: number;
    map?: ThreeTex;
    color: number;
    transparent?: boolean;
    opacity?: number;
    depthWrite?: boolean;
  }) => ThreeMat;
  Points: new (geo: ThreeGeo, mat: ThreeMat) => ThreePoints;
  Mesh: new (geo: ThreeGeo, mat: ThreeMat) => ThreeMesh;
  CanvasTexture: new (c: HTMLCanvasElement) => ThreeTex;
  Raycaster: new () => ThreeRaycaster;
  DoubleSide: number;
}

interface RawBimProps {
  HTC_Tag?: string;
  HTC_Category_VN?: string;
  HTC_Capacity_Spec?: string;
  HTC_Material_Spec?: string;
  HTC_WBS_Code?: string;
  HTC_Power_kW?: number;
  HTC_Weight_kg?: number;
}

interface RawBimObject {
  element_id?: string | number;
  category?: string;
  system?: string;
  family?: string;
  type?: string;
  color_hex?: string;
  opacity?: number;
  positions: number[];
  indices: number[];
  props?: RawBimProps;
}

interface RawBimScene {
  project_name_vn?: string;
  object_count?: number;
  triangle_count?: number;
  bounds?: {
    minX: number;
    minY: number;
    minZ: number;
    maxX: number;
    maxY: number;
    maxZ: number;
  };
  objects: RawBimObject[];
}

interface BBox3 {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

interface TankCavity {
  id: WwtpTankId;
  bimTag: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  floorY: number;
  wallTopY: number;
}

interface ProjectedTankTag {
  id: WwtpTankId;
  bimTag: string;
  shortName: string;
  metricText: string;
  isExceeded: boolean;
  leftPct: number;
  topPct: number;
  visible: boolean;
}

interface InspectedElementInfo {
  tag: string;
  categoryVn: string;
  system: string;
  spec: string;
  material: string;
}

const sceneCache = new Map<string, RawBimScene>();
let threePromise: Promise<ThreeLib> | null = null;

function loadThree(): Promise<ThreeLib> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("SSR"));
  }
  const win = window as unknown as { THREE?: ThreeLib };
  if (win.THREE) return Promise.resolve(win.THREE);
  if (threePromise) return threePromise;

  threePromise = new Promise((resolve, reject) => {
    const sc = document.createElement("script");
    sc.src = "/thu-vien-3d/three.min.js";
    sc.async = true;
    sc.onload = () => {
      if (win.THREE) resolve(win.THREE);
      else reject(new Error("THREE not found"));
    };
    sc.onerror = () => reject(new Error("Failed to load three.min.js"));
    document.head.appendChild(sc);
  });
  return threePromise;
}

async function fetchBimScene(code: WwtpBimCode): Promise<RawBimScene> {
  const cached = sceneCache.get(code);
  if (cached) return cached;

  const resp = await fetch(`/thu-vien-3d/scenes/${code}.scene.gzbin`);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} loading ${code}`);
  }
  if (typeof DecompressionStream === "function" && resp.body) {
    const decomp = resp.body.pipeThrough(new DecompressionStream("gzip"));
    const json = (await new Response(decomp).json()) as RawBimScene;
    sceneCache.set(code, json);
    return json;
  }
  throw new Error("Trình duyệt không hỗ trợ giải nén DecompressionStream gzip");
}

function computePositionsBounds(positions: number[]): BBox3 {
  let minX = 1e9,
    maxX = -1e9,
    minY = 1e9,
    maxY = -1e9,
    minZ = 1e9,
    maxZ = -1e9;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function extractTankCavities(scene: RawBimScene): TankCavity[] {
  const tagBoxes = new Map<string, BBox3>();
  for (const obj of scene.objects) {
    const tag = obj.props?.HTC_Tag;
    if (tag && obj.positions.length >= 9) {
      tagBoxes.set(tag, computePositionsBounds(obj.positions));
    }
  }

  const floorBox = tagBoxes.get("Ban_Day_Cum_Be_Chinh");
  const wNam = tagBoxes.get("Thanh_Nam_Cum_Chinh");
  const wBac = tagBoxes.get("Thanh_Bac_Cum_Chinh");
  const w2L = tagBoxes.get("T-02_Vach_Trai");
  const w3L = tagBoxes.get("T-03_Vach_Trai");
  const w4L = tagBoxes.get("T-04_Vach_Trai");
  const w5L = tagBoxes.get("T-05_Vach_Trai");
  const w6L = tagBoxes.get("T-06_Vach_Trai");
  const w6R = tagBoxes.get("T-06_Vach_Phai");
  const w6N = tagBoxes.get("T-06_Thanh_Nam");
  const w6B = tagBoxes.get("T-06_Thanh_Bac");

  if (!floorBox || !wNam || !wBac || !w2L || !w3L || !w4L || !w5L || !w6L || !w6R) {
    // Fallback proportional bounds if a variant omits a wall tag
    const b = scene.bounds ?? {
      minX: 0,
      maxX: 82,
      minY: -3,
      maxY: 1,
      minZ: -5,
      maxZ: 5,
    };
    const xStart = b.minX + 12;
    const step = (b.maxX - xStart - 2) / 5;
    const ids: Array<{ id: WwtpTankId; tag: string }> = [
      { id: "EQ", tag: "T-02" },
      { id: "ANOXIC", tag: "T-03" },
      { id: "AERO", tag: "T-04" },
      { id: "MBR", tag: "T-05" },
      { id: "DISINF", tag: "T-06" },
    ];
    return ids.map((item, i) => ({
      id: item.id,
      bimTag: item.tag,
      minX: xStart + i * step + 0.3,
      maxX: xStart + (i + 1) * step - 0.3,
      minZ: -3.8,
      maxZ: 3.8,
      floorY: b.minY + 0.3,
      wallTopY: 0.5,
    }));
  }

  const floorY = floorBox.maxY + 0.04;
  const wallTopY = wNam.maxY;
  const mainMinZ = wBac.maxZ + 0.08;
  const mainMaxZ = wNam.minZ - 0.08;
  const dMinZ = (w6B?.maxZ ?? -1.6) + 0.08;
  const dMaxZ = (w6N?.minZ ?? 1.6) - 0.08;

  return [
    {
      id: "EQ",
      bimTag: "T-02",
      minX: w2L.maxX + 0.08,
      maxX: w3L.minX - 0.08,
      minZ: mainMinZ,
      maxZ: mainMaxZ,
      floorY,
      wallTopY,
    },
    {
      id: "ANOXIC",
      bimTag: "T-03",
      minX: w3L.maxX + 0.08,
      maxX: w4L.minX - 0.08,
      minZ: mainMinZ,
      maxZ: mainMaxZ,
      floorY,
      wallTopY,
    },
    {
      id: "AERO",
      bimTag: "T-04",
      minX: w4L.maxX + 0.08,
      maxX: w5L.minX - 0.08,
      minZ: mainMinZ,
      maxZ: mainMaxZ,
      floorY,
      wallTopY,
    },
    {
      id: "MBR",
      bimTag: "T-05",
      minX: w5L.maxX + 0.08,
      maxX: w6L.minX - 0.08,
      minZ: mainMinZ,
      maxZ: mainMaxZ,
      floorY,
      wallTopY,
    },
    {
      id: "DISINF",
      bimTag: "T-06",
      minX: w6L.maxX + 0.08,
      maxX: w6R.minX - 0.08,
      minZ: dMinZ,
      maxZ: dMaxZ,
      floorY,
      wallTopY,
    },
  ];
}

function createBubbleTex(THREE: ThreeLib): ThreeTex {
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    g.addColorStop(0, "rgba(240,249,255,0.96)");
    g.addColorStop(0.55, "rgba(125,211,252,0.72)");
    g.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
  }
  return new THREE.CanvasTexture(c);
}

interface WwtpBim3dPanelProps {
  bimCode: WwtpBimCode;
  onChangeBimCode: (code: WwtpBimCode) => void;
  frame: WwtpFrame;
  selectedTankId: WwtpTankId;
  onSelectTank: (id: WwtpTankId) => void;
}

export default function WwtpBim3dPanel({
  bimCode,
  onChangeBimCode,
  frame,
  selectedTankId,
  onSelectTank,
}: WwtpBim3dPanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<WwtpFrame>(frame);
  const selectedTankRef = useRef<WwtpTankId>(selectedTankId);
  const onSelectTankRef = useRef(onSelectTank);

  const camPresetRef = useRef<(m: "iso" | "top" | "tanks" | "nw") => void>(
    () => {}
  );

  const [wireMode, setWireMode] = useState(false);
  const [cutMode, setCutMode] = useState(false);
  const wireModeRef = useRef(false);
  const cutModeRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [sceneMeta, setSceneMeta] = useState<{
    objects: number;
    triangles: number;
  }>({ objects: 172, triangles: 68140 });
  const [tankTags, setTankTags] = useState<ProjectedTankTag[]>([]);
  const [inspected, setInspected] = useState<InspectedElementInfo | null>(null);

  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  useEffect(() => {
    selectedTankRef.current = selectedTankId;
  }, [selectedTankId]);

  useEffect(() => {
    onSelectTankRef.current = onSelectTank;
  }, [onSelectTank]);

  useEffect(() => {
    wireModeRef.current = wireMode;
  }, [wireMode]);

  useEffect(() => {
    cutModeRef.current = cutMode;
  }, [cutMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let cleanup: (() => void) | null = null;
    let renderer: ThreeRend | null = null;

    setLoading(true);
    setLoadErr(null);
    setInspected(null);

    Promise.all([loadThree(), fetchBimScene(bimCode)])
      .then(([THREE, bimScene]) => {
        if (disposed || !container) return;

        setSceneMeta({
          objects: Number(bimScene.object_count || bimScene.objects.length || 0),
          triangles: Number(bimScene.triangle_count || 0),
        });

        const w = Math.max(320, container.clientWidth);
        const h = Math.max(260, container.clientHeight);

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          preserveDrawingBuffer: true,
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.localClippingEnabled = true;
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0b1728);

        const camera = new THREE.PerspectiveCamera(40, w / h, 0.2, 600);
        scene.add(new THREE.AmbientLight(0xffffff, 0.65));
        const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 0.55);
        scene.add(hemi);
        const dir1 = new THREE.DirectionalLight(0xfffbeb, 0.9);
        dir1.position.set(45, 72, 42);
        scene.add(dir1);
        const dir2 = new THREE.DirectionalLight(0x93c5fd, 0.42);
        dir2.position.set(-40, 38, -32);
        scene.add(dir2);

        const b = bimScene.bounds ?? {
          minX: -1,
          minY: -3.2,
          minZ: -8,
          maxX: 83,
          maxY: 2,
          maxZ: 12,
        };
        const center = new THREE.Vector3(
          (b.minX + b.maxX) * 0.5,
          (b.minY + b.maxY) * 0.5,
          (b.minZ + b.maxZ) * 0.5
        );
        const spanX = Math.max(4, b.maxX - b.minX);
        const spanY = Math.max(2, b.maxY - b.minY);
        const spanZ = Math.max(4, b.maxZ - b.minZ);
        const maxSpan = Math.max(spanX, spanY, spanZ);
        const sphereR =
          Math.sqrt(spanX * spanX + spanY * spanY + spanZ * spanZ) * 0.5;
        const halfFov = ((camera.fov * 0.5) * Math.PI) / 180;
        const fitDist = (sphereR / Math.sin(halfFov)) * 0.72;

        const gridSize = Math.ceil((maxSpan * 1.4) / 5) * 5;
        const grid = new THREE.GridHelper(
          gridSize,
          Math.min(44, Math.max(12, Math.round(gridSize / 2))),
          0x1e3a8a,
          0x16243a
        );
        grid.position.set(center.x, b.minY - 0.08, center.z);
        scene.add(grid);

        const clipPlane = new THREE.Plane(
          new THREE.Vector3(0, -1, 0),
          b.maxY + 8
        );

        const geometriesToDispose: ThreeGeo[] = [];
        const materialsToDispose: ThreeMat[] = [];
        const texturesToDispose: ThreeTex[] = [];

        const pickableMeshes: ThreeMesh[] = [];
        const edgeObjects: ThreeObj[] = [];
        const airPipeMats: ThreeMat[] = [];
        const outPipeMats: ThreeMat[] = [];
        const sludgePipeMats: ThreeMat[] = [];

        for (const obj of bimScene.objects) {
          if (!obj.positions || obj.positions.length < 9 || !obj.indices || obj.indices.length < 3) {
            continue;
          }
          const pos = new Float32Array(obj.positions);
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
          geo.setIndex(obj.indices);
          geo.computeVertexNormals();
          geometriesToDispose.push(geo);

          const isWallOrFloor =
            obj.category === "Walls" || obj.category === "Floors";
          const colHex = obj.color_hex || (isWallOrFloor ? "#64748b" : "#94a3b8");
          const alpha =
            typeof obj.opacity === "number" ? obj.opacity : 1.0;

          const mat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(colHex),
            roughness: isWallOrFloor ? 0.68 : 0.42,
            metalness: isWallOrFloor ? 0.08 : 0.25,
            transparent: alpha < 0.99,
            opacity: alpha,
            side: THREE.DoubleSide,
            clippingPlanes: [clipPlane],
          });
          materialsToDispose.push(mat);

          const mesh = new THREE.Mesh(geo, mat);
          mesh.userData = {
            tag: obj.props?.HTC_Tag || obj.family || "BIM Object",
            categoryVn: obj.props?.HTC_Category_VN || obj.category || "Cấu kiện",
            system: obj.system || obj.category || "Chung",
            spec: obj.props?.HTC_Capacity_Spec || obj.type || "-",
            material: obj.props?.HTC_Material_Spec || "-",
          };
          scene.add(mesh);
          pickableMeshes.push(mesh);

          if (obj.system === "HTC_Khi_Cap") airPipeMats.push(mat);
          else if (obj.system === "HTC_NT_SauXL") outPipeMats.push(mat);
          else if (obj.system === "HTC_Bun_TuanHoan") sludgePipeMats.push(mat);

          const eGeo = new THREE.EdgesGeometry(geo, 30);
          const eMat = new THREE.LineBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.28,
          });
          geometriesToDispose.push(eGeo);
          materialsToDispose.push(eMat);
          const edges = new THREE.LineSegments(eGeo, eMat);
          edges.visible = wireModeRef.current;
          mesh.add(edges);
          edgeObjects.push(edges);
        }

        // Dynamic 4D Tank Water Volumes inside exact Revit wall cavities (T-02..T-06)
        const cavities = extractTankCavities(bimScene);
        const waterVolumes: Array<{
          cavity: TankCavity;
          mesh: ThreeMesh;
          mat: ThreeMat;
          outline: ThreeObj;
          outlineMat: ThreeMat;
        }> = [];

        for (const cav of cavities) {
          const wX = Math.max(1.2, cav.maxX - cav.minX);
          const wZ = Math.max(1.2, cav.maxZ - cav.minZ);
          const boxGeo = new THREE.BoxGeometry(wX, 1, wZ);
          const watMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(0x0ea5e9),
            roughness: 0.2,
            metalness: 0.12,
            transparent: true,
            opacity: 0.72,
            side: THREE.DoubleSide,
          });
          geometriesToDispose.push(boxGeo);
          materialsToDispose.push(watMat);

          const watMesh = new THREE.Mesh(boxGeo, watMat);
          watMesh.position.set(
            (cav.minX + cav.maxX) * 0.5,
            cav.floorY + 1.0,
            (cav.minZ + cav.maxZ) * 0.5
          );
          scene.add(watMesh);

          // Highlight rim above selected tank
          const outGeo = new THREE.EdgesGeometry(
            new THREE.BoxGeometry(wX + 0.15, Math.max(0.5, cav.wallTopY - cav.floorY + 0.15), wZ + 0.15),
            20
          );
          const outMat = new THREE.LineBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.9,
          });
          geometriesToDispose.push(outGeo);
          materialsToDispose.push(outMat);
          const outline = new THREE.LineSegments(outGeo, outMat);
          outline.position.set(
            (cav.minX + cav.maxX) * 0.5,
            (cav.floorY + cav.wallTopY) * 0.5,
            (cav.minZ + cav.maxZ) * 0.5
          );
          scene.add(outline);

          waterVolumes.push({
            cavity: cav,
            mesh: watMesh,
            mat: watMat,
            outline,
            outlineMat: outMat,
          });
        }

        // Animated 3D Fine-Bubble Aeration Plumes inside T-04 Aerotank + light mixing inside T-02 EQ
        const aeroCav =
          cavities.find((c) => c.id === "AERO") ?? cavities[2];
        const eqCav = cavities.find((c) => c.id === "EQ") ?? cavities[0];
        const BUBBLE_COUNT = 380;
        const bPos = new Float32Array(BUBBLE_COUNT * 3);
        const bSeed = new Float32Array(BUBBLE_COUNT);
        const bTankIdx = new Uint8Array(BUBBLE_COUNT); // 0: AERO (80%), 1: EQ (20%)

        const respawnBubble = (i: number, randomY: boolean) => {
          const isAero = i < BUBBLE_COUNT * 0.82;
          bTankIdx[i] = isAero ? 0 : 1;
          const cav = isAero ? aeroCav : eqCav;
          const mx = (cav.maxX - cav.minX) * 0.44;
          const mz = (cav.maxZ - cav.minZ) * 0.44;
          const cx = (cav.minX + cav.maxX) * 0.5;
          const cz = (cav.minZ + cav.maxZ) * 0.5;
          bPos[i * 3] = cx + (Math.random() * 2 - 1) * mx;
          const hSpan = Math.max(1.2, (cav.wallTopY - cav.floorY) * 0.85);
          bPos[i * 3 + 1] = cav.floorY + (randomY ? Math.random() * hSpan : 0.08);
          bPos[i * 3 + 2] = cz + (Math.random() * 2 - 1) * mz;
          bSeed[i] = 0.7 + Math.random() * 0.75;
        };
        for (let i = 0; i < BUBBLE_COUNT; i++) respawnBubble(i, true);

        const bGeo = new THREE.BufferGeometry();
        const bAttr = new THREE.BufferAttribute(bPos, 3);
        bGeo.setAttribute("position", bAttr);
        const bubbleTex = createBubbleTex(THREE);
        texturesToDispose.push(bubbleTex);
        const bMat = new THREE.PointsMaterial({
          size: 0.48,
          map: bubbleTex,
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
        });
        geometriesToDispose.push(bGeo);
        materialsToDispose.push(bMat);
        const bubblePoints = new THREE.Points(bGeo, bMat);
        scene.add(bubblePoints);

        // Orbit Camera Setup
        const orbit = {
          target: center.clone(),
          radius: fitDist,
          theta: Math.PI * 0.2,
          phi: Math.PI * 0.3,
        };
        const updateCam = () => {
          const sPhi = Math.sin(orbit.phi);
          camera.position.set(
            orbit.target.x + orbit.radius * sPhi * Math.sin(orbit.theta),
            orbit.target.y + orbit.radius * Math.cos(orbit.phi),
            orbit.target.z + orbit.radius * sPhi * Math.cos(orbit.theta)
          );
          camera.lookAt(orbit.target);
        };
        updateCam();

        camPresetRef.current = (mode) => {
          if (mode === "iso") {
            orbit.target.copy(center);
            orbit.theta = Math.PI * 0.2;
            orbit.phi = Math.PI * 0.3;
            orbit.radius = fitDist;
          } else if (mode === "nw") {
            orbit.target.copy(center);
            orbit.theta = -Math.PI * 0.78;
            orbit.phi = Math.PI * 0.32;
            orbit.radius = fitDist;
          } else if (mode === "top") {
            orbit.target.copy(center);
            orbit.theta = 0.01;
            orbit.phi = 0.05;
            orbit.radius = fitDist * 0.96;
          } else if (mode === "tanks") {
            const cxAero = (aeroCav.minX + aeroCav.maxX) * 0.5;
            orbit.target.set(cxAero - 3, (aeroCav.floorY + aeroCav.wallTopY) * 0.5, 0);
            orbit.theta = Math.PI * 0.16;
            orbit.phi = Math.PI * 0.31;
            orbit.radius = fitDist * 0.56;
          }
          updateCam();
        };

        const dom = renderer.domElement;
        let dragMode: "orbit" | "pan" | null = null;
        let lastX = 0,
          lastY = 0,
          downX = 0,
          downY = 0;

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let selectedMesh: ThreeMesh | null = null;
        let selectedOrigHex = 0x000000;

        const onContextMenu = (e: MouseEvent) => e.preventDefault();
        const onMouseDown = (e: MouseEvent) => {
          downX = lastX = e.clientX;
          downY = lastY = e.clientY;
          dragMode = e.button === 2 || e.shiftKey ? "pan" : "orbit";
        };
        const onMouseMove = (e: MouseEvent) => {
          if (!dragMode) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          if (dragMode === "orbit") {
            orbit.theta -= dx * 0.007;
            orbit.phi = Math.max(
              0.04,
              Math.min(Math.PI * 0.49, orbit.phi - dy * 0.007)
            );
          } else {
            const ps = orbit.radius * 0.0014;
            const right = new THREE.Vector3(
              Math.cos(orbit.theta),
              0,
              -Math.sin(orbit.theta)
            );
            const up = new THREE.Vector3(0, 1, 0);
            orbit.target.addScaledVector(right, -dx * ps);
            orbit.target.addScaledVector(up, dy * ps);
          }
          updateCam();
        };
        const onMouseUp = (e: MouseEvent) => {
          const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
          if (dragMode === "orbit" && moved < 5) {
            const rect = dom.getBoundingClientRect();
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(pickableMeshes, false);
            if (selectedMesh?.material.emissive) {
              selectedMesh.material.emissive.setHex(selectedOrigHex);
              selectedMesh = null;
            }
            if (hits.length > 0) {
              const hit = hits[0].object;
              selectedMesh = hit;
              selectedOrigHex = 0x000000;
              if (hit.material.emissive) hit.material.emissive.setHex(0x0ea5e9);
              const u = (hit.userData ?? {}) as unknown as InspectedElementInfo;
              setInspected({
                tag: String(u.tag || "-"),
                categoryVn: String(u.categoryVn || "-"),
                system: String(u.system || "-"),
                spec: String(u.spec || "-"),
                material: String(u.material || "-"),
              });
            } else {
              setInspected(null);
            }
          }
          dragMode = null;
        };
        const onWheel = (e: WheelEvent) => {
          e.preventDefault();
          orbit.radius = Math.max(
            6,
            Math.min(maxSpan * 2.6, orbit.radius * (e.deltaY > 0 ? 1.11 : 0.9))
          );
          updateCam();
        };
        const onResize = () => {
          if (!renderer || !container) return;
          const nw = Math.max(320, container.clientWidth);
          const nh = Math.max(260, container.clientHeight);
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };

        dom.addEventListener("contextmenu", onContextMenu);
        dom.addEventListener("mousedown", onMouseDown);
        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("mouseup", onMouseUp);
        dom.addEventListener("wheel", onWheel, { passive: false });
        window.addEventListener("resize", onResize);

        let lastTickMs = performance.now();
        let lastTagSyncMs = 0;
        let lastTagSig = "";
        let lastFrameApplied: WwtpFrame | null = null;
        let lastSelectedApplied: WwtpTankId | null = null;
        let lastWireApplied = wireModeRef.current;
        let lastCutApplied = cutModeRef.current;

        const projVec = new THREE.Vector3();

        const syncDynamicScene = (nowMs: number, dt: number) => {
          const curFrame = frameRef.current;
          const curSelected = selectedTankRef.current;

          if (lastWireApplied !== wireModeRef.current) {
            lastWireApplied = wireModeRef.current;
            for (const eo of edgeObjects) eo.visible = lastWireApplied;
          }
          if (lastCutApplied !== cutModeRef.current) {
            lastCutApplied = cutModeRef.current;
            clipPlane.constant = lastCutApplied
              ? (b.minY + b.maxY) * 0.5 + 0.65
              : b.maxY + 8;
          }

          if (curFrame !== lastFrameApplied || curSelected !== lastSelectedApplied) {
            lastFrameApplied = curFrame;
            lastSelectedApplied = curSelected;

            // Update 5 water volumes height & tint
            for (const wv of waterVolumes) {
              const tSnap = curFrame.tanks.find((t) => t.id === wv.cavity.id);
              if (!tSnap) continue;
              const maxWaterH = Math.max(0.6, wv.cavity.wallTopY - wv.cavity.floorY - 0.16);
              const hWater = maxWaterH * (tSnap.waterLevelPct / 100);
              wv.mesh.scale.set(1, hWater, 1);
              wv.mesh.position.y = wv.cavity.floorY + hWater * 0.5;
              wv.mat.color?.set(tSnap.waterHex);
              if (wv.mat.emissive) {
                wv.mat.emissive.set(tSnap.waterHex);
                wv.mat.emissiveIntensity =
                  tSnap.id === curSelected ? 0.35 : 0.16;
              }
              const isSel = wv.cavity.id === curSelected;
              wv.outlineMat.color?.setHex(
                tSnap.isExceeded ? 0xf43f5e : isSel ? 0x38bdf8 : 0x475569
              );
              wv.outlineMat.opacity = isSel ? 0.95 : tSnap.isExceeded ? 0.72 : 0.18;
            }

            // Update live SCADA pipe colors
            const airEmissive = curFrame.aerationActive ? 0x0284c7 : 0xe11d48;
            for (const m of airPipeMats) {
              if (m.emissive) {
                m.emissive.setHex(airEmissive);
                m.emissiveIntensity = curFrame.aerationActive ? 0.25 : 0.65;
              }
            }
            const outEmissive = curFrame.qcvnPass
              ? 0x10b981
              : curFrame.emergencyBypassActive
              ? 0xe11d48
              : 0xf59e0b;
            for (const m of outPipeMats) {
              if (m.emissive) {
                m.emissive.setHex(outEmissive);
                m.emissiveIntensity = 0.42;
              }
            }
            for (const m of sludgePipeMats) {
              if (m.emissive) {
                m.emissive.setHex(0xd97706);
                m.emissiveIntensity = 0.15 + (curFrame.recycleRatioPct / 400) * 0.25;
              }
            }
          }

          // Animate 3D fine-bubble aeration
          const aerIntensity = curFrame.aerationIntensity;
          bubblePoints.visible = curFrame.aerationActive;
          if (curFrame.aerationActive) {
            bMat.opacity = Math.min(0.95, 0.45 + aerIntensity * 0.45);
            for (let i = 0; i < BUBBLE_COUNT; i++) {
              const isAero = bTankIdx[i] === 0;
              const cav = isAero ? aeroCav : eqCav;
              const tSnap = curFrame.tanks.find((t) => t.id === cav.id);
              const maxWaterH = Math.max(0.6, cav.wallTopY - cav.floorY - 0.16);
              const surfaceY =
                cav.floorY +
                maxWaterH * ((tSnap ? tSnap.waterLevelPct : 82) / 100);
              const speedY = (isAero ? 2.4 * aerIntensity : 0.9) * bSeed[i];
              bPos[i * 3 + 1] += speedY * dt;
              bPos[i * 3] += Math.sin(nowMs * 0.004 + i) * 0.18 * dt;
              if (bPos[i * 3 + 1] >= surfaceY) {
                respawnBubble(i, false);
              }
            }
            bAttr.needsUpdate = true;
          }

          // Throttle DOM label projection to ~9 FPS and skip unchanged updates
          if (nowMs - lastTagSyncMs >= 110) {
            lastTagSyncMs = nowMs;
            const nextTags: ProjectedTankTag[] = cavities.map((cav) => {
              const tSnap = curFrame.tanks.find((t) => t.id === cav.id);
              projVec.set(
                (cav.minX + cav.maxX) * 0.5,
                cav.wallTopY + 1.15,
                (cav.minZ + cav.maxZ) * 0.5
              );
              projVec.project(camera);
              const leftPct = (projVec.x * 0.5 + 0.5) * 100;
              const topPct = (-projVec.y * 0.5 + 0.5) * 100;
              const visible =
                projVec.z > -1 &&
                projVec.z < 1 &&
                leftPct > 5 &&
                leftPct < 95 &&
                topPct > 8 &&
                topPct < 90;

              let metricText = "";
              if (tSnap) {
                if (tSnap.id === "EQ") metricText = `Mực ${tSnap.waterLevelPct}%`;
                else if (tSnap.id === "ANOXIC")
                  metricText = `NO3 ${tSnap.no3MgL.toFixed(1)}`;
                else if (tSnap.id === "AERO")
                  metricText = `DO ${tSnap.doMgL.toFixed(2)}`;
                else if (tSnap.id === "MBR")
                  metricText = `TMP ${curFrame.tmpKpa.toFixed(0)} kPa`;
                else metricText = `COD ${tSnap.codMgL.toFixed(0)}`;
              }

              return {
                id: cav.id,
                bimTag: cav.bimTag,
                shortName: tSnap?.shortName ?? cav.bimTag,
                metricText,
                isExceeded: tSnap?.isExceeded ?? false,
                leftPct,
                topPct,
                visible,
              };
            });
            const sig = nextTags
              .map(
                (t) =>
                  `${t.id}:${t.visible ? 1 : 0}:${Math.round(t.leftPct * 2)},${Math.round(t.topPct * 2)}:${t.isExceeded ? 1 : 0}:${t.metricText}`
              )
              .join("|");
            if (sig !== lastTagSig) {
              lastTagSig = sig;
              startTransition(() => {
                setTankTags(nextTags);
              });
            }
          }
        };

        const renderLoop = (nowMs: number) => {
          if (disposed) return;
          if (
            (typeof document !== "undefined" && document.hidden) ||
            isNavPaused()
          ) {
            lastTickMs = nowMs;
            rafId = requestAnimationFrame(renderLoop);
            return;
          }
          const dt = Math.max(0, Math.min(0.05, (nowMs - lastTickMs) / 1000));
          lastTickMs = nowMs;
          syncDynamicScene(nowMs, dt);
          renderer?.render(scene, camera);
          rafId = requestAnimationFrame(renderLoop);
        };

        syncDynamicScene(performance.now(), 0.016);
        setLoading(false);
        rafId = requestAnimationFrame(renderLoop);

        cleanup = () => {
          dom.removeEventListener("contextmenu", onContextMenu);
          dom.removeEventListener("mousedown", onMouseDown);
          window.removeEventListener("mousemove", onMouseMove);
          window.removeEventListener("mouseup", onMouseUp);
          dom.removeEventListener("wheel", onWheel);
          window.removeEventListener("resize", onResize);
          for (const g of geometriesToDispose) g.dispose();
          for (const m of materialsToDispose) m.dispose();
          for (const t of texturesToDispose) t.dispose();
        };
      })
      .catch((err) => {
        if (!disposed) {
          setLoading(false);
          setLoadErr(err instanceof Error ? err.message : "Lỗi tải BIM 3D");
        }
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanup?.();
      renderer?.dispose();
    };
  }, [bimCode]);

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden select-none">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Loading / Error State */}
      {loading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/90 text-slate-200 gap-2 text-xs">
          <div className="w-7 h-7 rounded-full border-2 border-slate-700 border-t-sky-400 animate-spin" />
          <span>Đang nạp mô hình BIM 3D thật ({bimCode})...</span>
        </div>
      )}
      {loadErr && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/90 text-rose-300 text-xs px-4 text-center">
          Không thể tải mô hình BIM 3D: {loadErr}
        </div>
      )}

      {/* Projected 3D Tank Tags (T-02..T-06) */}
      {!loading &&
        !loadErr &&
        tankTags.map((t) => {
          if (!t.visible) return null;
          const isSel = t.id === selectedTankId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTank(t.id)}
              style={{
                left: `${t.leftPct}%`,
                top: `${t.topPct}%`,
                transform: "translate(-50%, -100%)",
              }}
              className={`absolute z-10 px-2 py-1 rounded-lg border text-[10px] leading-tight font-semibold shadow-lg transition-all backdrop-blur-sm ${
                t.isExceeded
                  ? "bg-rose-950/92 border-rose-400 text-rose-100"
                  : isSel
                  ? "bg-sky-900/95 border-sky-300 text-white ring-2 ring-sky-400/50"
                  : "bg-slate-900/88 border-slate-600/80 text-slate-100 hover:border-sky-400"
              }`}
            >
              <div className="font-bold whitespace-nowrap">{t.shortName}</div>
              <div
                className={`font-mono text-[9.5px] ${
                  t.isExceeded ? "text-rose-200" : "text-sky-300"
                }`}
              >
                {t.metricText}
              </div>
            </button>
          );
        })}

      {/* Top Non-Overlapping Controls Bar */}
      <div className="absolute top-2.5 inset-x-2.5 z-10 flex flex-wrap items-start justify-between gap-1.5 pointer-events-none">
        <div className="flex flex-wrap items-center gap-1 pointer-events-auto">
          {(
            [
              { id: "iso", label: "3D ISO" },
              { id: "tanks", label: "Cận Bể" },
              { id: "top", label: "Mặt bằng" },
              { id: "nw", label: "Đối diện" },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => camPresetRef.current(c.id)}
              className="px-2 py-1 rounded-md bg-slate-900/88 hover:bg-slate-800 border border-slate-700 text-[10px] font-semibold text-slate-100 backdrop-blur-sm"
            >
              {c.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCutMode((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[10px] font-semibold backdrop-blur-sm ${
              cutMode
                ? "bg-amber-600/90 border-amber-400 text-white"
                : "bg-slate-900/88 border-slate-700 text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Scissors className="w-3 h-3" />
            Cắt bể
          </button>
          <button
            type="button"
            onClick={() => setWireMode((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[10px] font-semibold backdrop-blur-sm ${
              wireMode
                ? "bg-sky-600/90 border-sky-400 text-white"
                : "bg-slate-900/88 border-slate-700 text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Layers className="w-3 h-3" />
            Nét cạnh
          </button>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <div className="flex items-center gap-1 bg-slate-900/92 border border-slate-700 rounded-lg px-2 py-1 backdrop-blur-sm">
            <Box className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <select
              aria-label="Chọn mẫu BIM Trạm XLNT thật"
              value={bimCode}
              onChange={(e) => onChangeBimCode(e.target.value as WwtpBimCode)}
              className="bg-transparent text-[10px] font-bold text-slate-100 focus:outline-none cursor-pointer"
            >
              {WWTP_BIM_PRESETS.map((p) => (
                <option
                  key={p.code}
                  value={p.code}
                  className="bg-slate-900 text-slate-100"
                >
                  {p.shortLabel} ({p.capacityLabel})
                </option>
              ))}
            </select>
          </div>
          <Link
            href={`/thu-vien-3d?model=${bimCode}`}
            target="_blank"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900/92 hover:bg-slate-800 border border-slate-700 text-[10px] font-semibold text-sky-300 backdrop-blur-sm whitespace-nowrap"
            title="Mở trình xem BIM 3D đầy đủ ở tab mới"
          >
            BIM ↗
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Inspected BIM Object Micro-Card */}
      {inspected && (
        <div className="absolute bottom-10 right-2.5 z-10 w-60 rounded-xl bg-slate-950/92 border border-sky-500/60 p-2.5 text-[10.5px] text-slate-200 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2 pb-1 mb-1 border-b border-slate-800">
            <span className="font-mono font-bold text-sky-300 truncate">
              {inspected.tag}
            </span>
            <button
              type="button"
              onClick={() => setInspected(null)}
              className="text-slate-400 hover:text-white"
              aria-label="Đóng thông số BIM"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-0.5 leading-snug">
            <div>
              <span className="text-slate-400">Hạng mục: </span>
              <span className="font-semibold text-white">
                {inspected.categoryVn}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Hệ thống: </span>
              <span>{inspected.system}</span>
            </div>
            <div>
              <span className="text-slate-400">Thông số: </span>
              <span className="text-emerald-300">{inspected.spec}</span>
            </div>
            {inspected.material !== "-" && (
              <div>
                <span className="text-slate-400">Vật liệu: </span>
                <span>{inspected.material}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Non-Overlapping Footer Row */}
      <div className="absolute bottom-2.5 inset-x-2.5 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="px-2.5 py-1 rounded-lg bg-slate-950/88 border border-slate-700/80 text-[10px] text-slate-300 backdrop-blur-sm pointer-events-auto">
          BIM Thật LOD 300 ·{" "}
          <strong className="text-white">{sceneMeta.objects}</strong> cấu kiện ·{" "}
          <strong className="text-sky-300">
            {sceneMeta.triangles.toLocaleString("en-US")}
          </strong>{" "}
          tam giác · Kéo xoay 360° · Nhấp xem BIM
        </div>

        {frame.emergencyBypassActive && (
          <div className="px-2.5 py-1 rounded-lg bg-rose-950/95 border border-rose-400 text-[10px] font-bold text-rose-100 shadow-lg pointer-events-auto">
            CẢNH BÁO: VAN CHUYỂN HỒ SỰ CỐ ĐANG MỞ
          </div>
        )}
      </div>
    </div>
  );
}

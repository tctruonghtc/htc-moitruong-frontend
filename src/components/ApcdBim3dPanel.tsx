"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Box, ExternalLink, Layers, Scissors, X } from "lucide-react";
import { isNavPaused } from "@/lib/nav-pause";
import {
  APCD_BIM_PRESETS,
  type ApcdBimCode,
  type ApcdFrame,
  type ApcdStageId,
} from "@/lib/apcd-simulation";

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
  intersectObjects(
    objs: ThreeMesh[],
    recursive: boolean
  ): Array<{ object: ThreeMesh }>;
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
}

interface RawBimObject {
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

interface StageAnchor {
  id: ApcdStageId;
  x: number;
  y: number;
  z: number;
}

interface ProjectedStageTag {
  id: ApcdStageId;
  shortName: string;
  metricText: string;
  isExceeded: boolean;
  leftPct: number;
  topPct: number;
  visible: boolean;
}

interface InspectedInfo {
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

async function fetchApcdScene(code: ApcdBimCode): Promise<RawBimScene> {
  const cached = sceneCache.get(code);
  if (cached) return cached;
  const resp = await fetch(`/thu-vien-3d/scenes/${code}.scene.gzbin`);
  if (!resp.ok) throw new Error(`HTTP ${resp.status} loading ${code}`);
  if (typeof DecompressionStream === "function" && resp.body) {
    const decomp = resp.body.pipeThrough(new DecompressionStream("gzip"));
    const json = (await new Response(decomp).json()) as RawBimScene;
    sceneCache.set(code, json);
    return json;
  }
  throw new Error("Trình duyệt không hỗ trợ DecompressionStream gzip");
}

function bboxOf(pos: number[]): BBox3 {
  let minX = 1e9,
    maxX = -1e9,
    minY = 1e9,
    maxY = -1e9,
    minZ = 1e9,
    maxZ = -1e9;
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i];
    const y = pos[i + 1];
    const z = pos[i + 2];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function createPlumeTex(THREE: ThreeLib): ThreeTex {
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.5, "rgba(226,232,240,0.6)");
    g.addColorStop(1, "rgba(148,163,184,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
  }
  return new THREE.CanvasTexture(c);
}

interface ApcdBim3dPanelProps {
  bimCode: ApcdBimCode;
  onChangeBimCode: (code: ApcdBimCode) => void;
  frame: ApcdFrame;
  selectedStageId: ApcdStageId;
  onSelectStage: (id: ApcdStageId) => void;
}

export default function ApcdBim3dPanel({
  bimCode,
  onChangeBimCode,
  frame,
  selectedStageId,
  onSelectStage,
}: ApcdBim3dPanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<ApcdFrame>(frame);
  const selectedStageRef = useRef<ApcdStageId>(selectedStageId);
  const onSelectStageRef = useRef(onSelectStage);
  const camPresetRef = useRef<(m: "iso" | "stack" | "top" | "nw") => void>(
    () => {}
  );

  const [wireMode, setWireMode] = useState(false);
  const [cutMode, setCutMode] = useState(false);
  const wireModeRef = useRef(false);
  const cutModeRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [sceneMeta, setSceneMeta] = useState({ objects: 101, triangles: 36840 });
  const [stageTags, setStageTags] = useState<ProjectedStageTag[]>([]);
  const [inspected, setInspected] = useState<InspectedInfo | null>(null);

  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  useEffect(() => {
    selectedStageRef.current = selectedStageId;
  }, [selectedStageId]);

  useEffect(() => {
    onSelectStageRef.current = onSelectStage;
  }, [onSelectStage]);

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

    Promise.all([loadThree(), fetchApcdScene(bimCode)])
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

        const camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 400);
        scene.add(new THREE.AmbientLight(0xffffff, 0.65));
        scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 0.55));
        const dir1 = new THREE.DirectionalLight(0xfffbeb, 0.9);
        dir1.position.set(28, 50, 32);
        scene.add(dir1);
        const dir2 = new THREE.DirectionalLight(0x93c5fd, 0.45);
        dir2.position.set(-28, 30, -24);
        scene.add(dir2);

        const b = bimScene.bounds ?? {
          minX: 0,
          minY: -2,
          minZ: -6,
          maxX: 26,
          maxY: 18,
          maxZ: 3,
        };
        const center = new THREE.Vector3(
          (b.minX + b.maxX) * 0.5,
          Math.min(4.8, (b.minY + b.maxY) * 0.34),
          (b.minZ + b.maxZ) * 0.5
        );
        const spanX = Math.max(6, b.maxX - b.minX);
        const spanY = Math.max(6, b.maxY - b.minY);
        const spanZ = Math.max(6, b.maxZ - b.minZ);
        const maxSpan = Math.max(spanX, spanY, spanZ);
        const sphereR =
          Math.sqrt(spanX * spanX + spanY * spanY + spanZ * spanZ) * 0.5;
        const halfFov = ((camera.fov * 0.5) * Math.PI) / 180;
        const fitDist = (sphereR / Math.sin(halfFov)) * 0.85;

        const gridSize = Math.ceil((maxSpan * 1.45) / 5) * 5;
        const grid = new THREE.GridHelper(
          gridSize,
          Math.min(36, Math.max(12, Math.round(gridSize / 2))),
          0x1e3a8a,
          0x16243a
        );
        grid.position.set(center.x, b.minY - 0.1, center.z);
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
        const scrubWaterMats: ThreeMat[] = [];
        const cleanGasMats: ThreeMat[] = [];
        const acTowerMats: ThreeMat[] = [];

        let boxS1: BBox3 | null = null;
        let boxS2: BBox3 | null = null;
        let boxS3: BBox3 | null = null;
        let boxStack: BBox3 | null = null;

        for (const obj of bimScene.objects) {
          if (
            !obj.positions ||
            obj.positions.length < 9 ||
            !obj.indices ||
            obj.indices.length < 3
          ) {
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
          const colHex =
            obj.color_hex || (isWallOrFloor ? "#64748b" : "#94a3b8");
          const alpha = typeof obj.opacity === "number" ? obj.opacity : 1.0;

          const mat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(colHex),
            roughness: isWallOrFloor ? 0.65 : 0.4,
            metalness: isWallOrFloor ? 0.1 : 0.28,
            transparent: alpha < 0.99,
            opacity: alpha,
            side: THREE.DoubleSide,
            clippingPlanes: [clipPlane],
          });
          materialsToDispose.push(mat);

          const tagStr = obj.props?.HTC_Tag || obj.family || "";
          const mesh = new THREE.Mesh(geo, mat);
          mesh.userData = {
            tag: tagStr || "APCD Object",
            categoryVn: obj.props?.HTC_Category_VN || obj.category || "Thiết bị",
            system: obj.system || obj.category || "XLKT",
            spec: obj.props?.HTC_Capacity_Spec || obj.type || "-",
            material: obj.props?.HTC_Material_Spec || "-",
          };
          scene.add(mesh);
          pickableMeshes.push(mesh);

          if (obj.system === "HTC_Nuoc_TuanHoan_Scrubber") {
            scrubWaterMats.push(mat);
          } else if (obj.system === "HTC_KT_KhoiSach_SauXL") {
            cleanGasMats.push(mat);
          }
          if (/AC-01|AC-02|RTO|BAG/i.test(tagStr)) {
            acTowerMats.push(mat);
          }

          if (!boxS1 && /HOOD|CAP|MCYC|BAG|SCRUB-01/i.test(tagStr)) {
            boxS1 = bboxOf(obj.positions);
          }
          if (!boxS2 && /SCRUB-01|SCRUB-02/i.test(tagStr)) {
            boxS2 = bboxOf(obj.positions);
          }
          if (!boxS3 && /AC-01|AC-02|BAG/i.test(tagStr)) {
            boxS3 = bboxOf(obj.positions);
          }
          if (/STACK/i.test(tagStr)) {
            const sb = bboxOf(obj.positions);
            if (!boxStack || sb.maxY > boxStack.maxY) boxStack = sb;
          }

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

        // Fallback anchors if variant omits specific tag pattern
        const s1Anchor = boxS1
          ? {
              x: (boxS1.minX + boxS1.maxX) * 0.5,
              y: boxS1.maxY + 1.1,
              z: (boxS1.minZ + boxS1.maxZ) * 0.5,
            }
          : { x: b.minX + spanX * 0.16, y: 4.5, z: -2.4 };
        const s2Anchor = boxS2
          ? {
              x: (boxS2.minX + boxS2.maxX) * 0.5,
              y: boxS2.maxY + 1.1,
              z: (boxS2.minZ + boxS2.maxZ) * 0.5,
            }
          : { x: b.minX + spanX * 0.42, y: 7.5, z: -2.4 };
        const s3Anchor = boxS3
          ? {
              x: (boxS3.minX + boxS3.maxX) * 0.5,
              y: boxS3.maxY + 1.1,
              z: (boxS3.minZ + boxS3.maxZ) * 0.5,
            }
          : { x: b.minX + spanX * 0.65, y: 6.5, z: -2.4 };
        const stackTopX = boxStack
          ? (boxStack.minX + boxStack.maxX) * 0.5
          : b.maxX - 2.0;
        const stackTopY = boxStack ? boxStack.maxY : b.maxY;
        const stackTopZ = boxStack
          ? (boxStack.minZ + boxStack.maxZ) * 0.5
          : -2.5;

        const anchors: StageAnchor[] = [
          { id: "BAGHOUSE", ...s1Anchor },
          { id: "SCRUBBER", ...s2Anchor },
          { id: "GAC_RTO", ...s3Anchor },
          { id: "STACK", x: stackTopX, y: stackTopY - 2.0, z: stackTopZ },
        ];

        // 3D Animated Exhaust Plume rising from the real Revit Stack
        const PLUME_COUNT = 260;
        const pPos = new Float32Array(PLUME_COUNT * 3);
        const pAge = new Float32Array(PLUME_COUNT);
        const respawnPlume = (i: number, randomAge: boolean) => {
          const age = randomAge ? Math.random() : 0;
          pAge[i] = age;
          const spread = 0.25 + age * 2.2;
          pPos[i * 3] =
            stackTopX + age * 7.2 + (Math.random() - 0.5) * spread;
          pPos[i * 3 + 1] = stackTopY + age * 6.5;
          pPos[i * 3 + 2] =
            stackTopZ + age * 1.4 + (Math.random() - 0.5) * spread;
        };
        for (let i = 0; i < PLUME_COUNT; i++) respawnPlume(i, true);

        const plumeGeo = new THREE.BufferGeometry();
        const plumeAttr = new THREE.BufferAttribute(pPos, 3);
        plumeGeo.setAttribute("position", plumeAttr);
        const plumeTex = createPlumeTex(THREE);
        texturesToDispose.push(plumeTex);
        const plumeMat = new THREE.PointsMaterial({
          size: 1.55,
          map: plumeTex,
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
        });
        geometriesToDispose.push(plumeGeo);
        materialsToDispose.push(plumeMat);
        scene.add(new THREE.Points(plumeGeo, plumeMat));

        // Orbit Camera Setup
        const orbit = {
          target: center.clone(),
          radius: fitDist,
          theta: Math.PI * 0.22,
          phi: Math.PI * 0.34,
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
            orbit.theta = Math.PI * 0.22;
            orbit.phi = Math.PI * 0.34;
            orbit.radius = fitDist;
          } else if (mode === "nw") {
            orbit.target.copy(center);
            orbit.theta = -Math.PI * 0.78;
            orbit.phi = Math.PI * 0.34;
            orbit.radius = fitDist;
          } else if (mode === "top") {
            orbit.target.copy(center);
            orbit.theta = 0.01;
            orbit.phi = 0.05;
            orbit.radius = fitDist * 0.96;
          } else if (mode === "stack") {
            orbit.target.set(
              (s2Anchor.x + stackTopX) * 0.5,
              stackTopY * 0.45,
              s2Anchor.z
            );
            orbit.theta = Math.PI * 0.16;
            orbit.phi = Math.PI * 0.36;
            orbit.radius = fitDist * 0.62;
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
              selectedMesh.material.emissive.setHex(0x000000);
              selectedMesh = null;
            }
            if (hits.length > 0) {
              const hit = hits[0].object;
              selectedMesh = hit;
              if (hit.material.emissive) hit.material.emissive.setHex(0x0ea5e9);
              const u = (hit.userData ?? {}) as unknown as InspectedInfo;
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
            Math.min(maxSpan * 2.8, orbit.radius * (e.deltaY > 0 ? 1.11 : 0.9))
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
        let lastFrameApplied: ApcdFrame | null = null;
        let lastWireApplied = wireModeRef.current;
        let lastCutApplied = cutModeRef.current;
        const projVec = new THREE.Vector3();

        const syncDynamic = (nowMs: number, dt: number) => {
          const curFrame = frameRef.current;

          if (lastWireApplied !== wireModeRef.current) {
            lastWireApplied = wireModeRef.current;
            for (const eo of edgeObjects) eo.visible = lastWireApplied;
          }
          if (lastCutApplied !== cutModeRef.current) {
            lastCutApplied = cutModeRef.current;
            clipPlane.constant = lastCutApplied
              ? Math.min(4.2, (b.minY + b.maxY) * 0.35)
              : b.maxY + 8;
          }

          if (curFrame !== lastFrameApplied) {
            lastFrameApplied = curFrame;

            for (const m of scrubWaterMats) {
              if (m.emissive) {
                m.emissive.setHex(
                  curFrame.scrubberPumpActive ? 0x0284c7 : 0xe11d48
                );
                m.emissiveIntensity = curFrame.scrubberPumpActive ? 0.25 : 0.72;
              }
            }
            for (const m of cleanGasMats) {
              if (m.emissive) {
                m.emissive.setHex(curFrame.qcvnPass ? 0x10b981 : 0xf43f5e);
                m.emissiveIntensity = 0.36;
              }
            }
            for (const m of acTowerMats) {
              if (m.emissive) {
                if (curFrame.isRtoMode) {
                  m.emissive.setHex(0x14b8a6);
                  m.emissiveIntensity = 0.28;
                } else if (curFrame.breakthroughActive) {
                  m.emissive.setHex(0xe11d48);
                  m.emissiveIntensity = 0.45;
                } else {
                  m.emissive.setHex(
                    curFrame.gacSaturationPct > 65 ? 0xf59e0b : 0x0284c7
                  );
                  m.emissiveIntensity =
                    0.12 + (curFrame.gacSaturationPct / 100) * 0.25;
                }
              }
            }
            plumeMat.color?.set(curFrame.plumeHex);
            plumeMat.opacity = curFrame.qcvnPass ? 0.46 : 0.84;
          }

          // Animate stack exhaust plume drift
          const velFactor = Math.max(0.5, curFrame.gasVelMs / 14.0);
          for (let i = 0; i < PLUME_COUNT; i++) {
            pAge[i] += dt * 0.45 * velFactor;
            if (pAge[i] >= 1.0) {
              respawnPlume(i, false);
            } else {
              pPos[i * 3] += dt * 3.4 * velFactor;
              pPos[i * 3 + 1] += dt * 2.9 * (1.15 - pAge[i] * 0.45);
              pPos[i * 3 + 2] += Math.sin(nowMs * 0.003 + i) * 0.35 * dt;
            }
          }
          plumeAttr.needsUpdate = true;

          // Throttle 4 stage floating badges to ~9 FPS and skip unchanged updates
          if (nowMs - lastTagSyncMs >= 110) {
            lastTagSyncMs = nowMs;
            const nextTags: ProjectedStageTag[] = anchors.map((anc) => {
              const stSnap = curFrame.stages.find((s) => s.id === anc.id);
              projVec.set(anc.x, anc.y, anc.z);
              projVec.project(camera);
              const leftPct = (projVec.x * 0.5 + 0.5) * 100;
              const topPct = (-projVec.y * 0.5 + 0.5) * 100;
              const visible =
                projVec.z > -1 &&
                projVec.z < 1 &&
                leftPct > 6 &&
                leftPct < 94 &&
                topPct > 12 &&
                topPct < 90;
              return {
                id: anc.id,
                shortName: stSnap?.shortName ?? anc.id,
                metricText: stSnap?.metricLabel ?? "",
                isExceeded: stSnap?.isExceeded ?? false,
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
                setStageTags(nextTags);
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
          syncDynamic(nowMs, dt);
          renderer?.render(scene, camera);
          rafId = requestAnimationFrame(renderLoop);
        };

        syncDynamic(performance.now(), 0.016);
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
          setLoadErr(err instanceof Error ? err.message : "Lỗi tải BIM 3D XLKT");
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
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {loading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/90 text-slate-200 gap-2 text-xs">
          <div className="w-7 h-7 rounded-full border-2 border-slate-700 border-t-sky-400 animate-spin" />
          <span>Đang nạp mô hình BIM 3D HTXLKT thật ({bimCode})...</span>
        </div>
      )}
      {loadErr && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/90 text-rose-300 text-xs px-4 text-center">
          Không thể tải mô hình BIM 3D: {loadErr}
        </div>
      )}

      {/* Projected 3D Equipment Stage Tags */}
      {!loading &&
        !loadErr &&
        stageTags.map((t) => {
          if (!t.visible) return null;
          const isSel = t.id === selectedStageId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectStage(t.id)}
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
                className={`font-mono text-[9.5px] whitespace-nowrap ${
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
              { id: "stack", label: "Cận Tháp" },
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
            Cắt tháp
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
              aria-label="Chọn mẫu BIM HTXLKT thật"
              value={bimCode}
              onChange={(e) => onChangeBimCode(e.target.value as ApcdBimCode)}
              className="bg-transparent text-[10px] font-bold text-slate-100 focus:outline-none cursor-pointer"
            >
              {APCD_BIM_PRESETS.map((p) => (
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

      {/* Inspected BIM Object Card */}
      {inspected && (
        <div className="absolute bottom-12 right-2.5 z-10 w-60 rounded-xl bg-slate-950/92 border border-sky-500/60 p-2.5 text-[10.5px] text-slate-200 shadow-xl backdrop-blur-sm">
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

      {/* Bottom Non-Overlapping Status Footer */}
      <div className="absolute bottom-2.5 inset-x-2.5 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="px-2.5 py-1 rounded-lg bg-slate-950/88 border border-slate-700/80 text-[10px] text-slate-300 backdrop-blur-sm pointer-events-auto">
          BIM Thật LOD 300 ·{" "}
          <strong className="text-white">{sceneMeta.objects}</strong> cấu kiện ·{" "}
          <strong className="text-sky-300">
            {sceneMeta.triangles.toLocaleString("en-US")}
          </strong>{" "}
          tam giác · Kéo xoay 360° · Nhấp xem BIM
        </div>

        {!frame.qcvnPass && (
          <div className="px-2.5 py-1 rounded-lg bg-rose-950/95 border border-rose-400 text-[10px] font-bold text-rose-100 shadow-lg pointer-events-auto">
            {frame.breakthroughActive
              ? "XUYÊN THỦNG VOC — CẦN THAY THAN GAC"
              : "CẢNH BÁO: SỰ CỐ LỌC BỤI / RỬA KHÍ"}
          </div>
        )}
      </div>
    </div>
  );
}

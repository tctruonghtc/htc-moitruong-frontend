"use client";

import { useEffect, useRef, useState } from "react";
import {
  COASTAL_BOOM_INNER,
  COASTAL_BOOM_OUTER,
  COASTAL_BOUNDS,
  COASTAL_CELL_LAT,
  COASTAL_CELL_LNG,
  COASTAL_CENTER,
  COASTAL_NX,
  COASTAL_NY,
  COASTAL_SOURCE,
  COASTAL_WATER_MASK,
  COASTAL_WATER_POLYGON,
  formatCoastalValue,
  type CoastalFrame,
  type CoastalReceptor,
  type CoastalScenarioId,
  type CoastalSigmaLayer,
} from "@/lib/coastal-dispersion";

interface LeafletLayer {
  addTo(map: LeafletMap): LeafletLayer;
  remove(): void;
}
interface LeafletImageOverlay extends LeafletLayer {
  setUrl(url: string): void;
  setOpacity(op: number): void;
}
interface LeafletPolyline extends LeafletLayer {
  setLatLngs(latlngs: [number, number][]): void;
}
interface LeafletCircleMarker extends LeafletLayer {
  setStyle(style: Record<string, unknown>): void;
  setTooltipContent(content: string): void;
  bindTooltip(content: string, opts?: Record<string, unknown>): LeafletCircleMarker;
  on(ev: string, fn: () => void): LeafletCircleMarker;
}
interface LeafletMap {
  invalidateSize(): void;
  setView(center: [number, number], zoom: number): void;
  remove(): void;
}
interface LeafletLib {
  map(el: HTMLElement, opts?: Record<string, unknown>): LeafletMap;
  tileLayer(url: string, opts?: Record<string, unknown>): LeafletLayer;
  imageOverlay(
    url: string,
    bounds: [[number, number], [number, number]],
    opts?: Record<string, unknown>
  ): LeafletImageOverlay;
  polygon(latlngs: [number, number][], opts?: Record<string, unknown>): LeafletLayer;
  polyline(latlngs: [number, number][], opts?: Record<string, unknown>): LeafletPolyline;
  circleMarker(
    center: [number, number],
    opts?: Record<string, unknown>
  ): LeafletCircleMarker;
}

function loadLeaflet(): Promise<LeafletLib> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  const win = window as unknown as {
    L?: LeafletLib;
    __htcLeafletLoader?: Promise<LeafletLib>;
  };
  if (win.L) return Promise.resolve(win.L);
  if (win.__htcLeafletLoader) return win.__htcLeafletLoader;
  win.__htcLeafletLoader = new Promise<LeafletLib>((resolve, reject) => {
    if (!document.getElementById("htc-leaflet-css")) {
      const link = document.createElement("link");
      link.id = "htc-leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    const s = document.createElement("script");
    s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    s.async = true;
    s.onload = () => (win.L ? resolve(win.L) : reject(new Error("Leaflet missing")));
    s.onerror = () => reject(new Error("Failed to load Leaflet"));
    document.head.appendChild(s);
  });
  return win.__htcLeafletLoader;
}

function writeCoastalRgbaBytes(
  scenarioId: CoastalScenarioId,
  val: number,
  data: Uint8ClampedArray,
  off: number
) {
  if (scenarioId === "salinity_wedge") {
    if (val <= 10) {
      data[off] = 16;
      data[off + 1] = 185;
      data[off + 2] = 129;
      data[off + 3] = 87;
      return;
    }
    if (val <= 18) {
      const t = (val - 10) / 8;
      data[off] = 14;
      data[off + 1] = Math.round(180 - 30 * t);
      data[off + 2] = Math.round(190 + 40 * t);
      data[off + 3] = Math.round((0.42 + 0.16 * t) * 255);
      return;
    }
    if (val <= 24) {
      const t = (val - 18) / 6;
      data[off] = Math.round(30 + 60 * t);
      data[off + 1] = Math.round(145 - 65 * t);
      data[off + 2] = 245;
      data[off + 3] = Math.round((0.62 + 0.16 * t) * 255);
      return;
    }
    const t = Math.min(1, (val - 24) / 9);
    data[off] = Math.round(125 + 95 * t);
    data[off + 1] = Math.round(65 - 35 * t);
    data[off + 2] = Math.round(235 - 75 * t);
    data[off + 3] = Math.round((0.8 + 0.12 * t) * 255);
    return;
  }

  if (scenarioId === "thermal_3d") {
    if (val <= 0.18) {
      data[off] = 34;
      data[off + 1] = 211;
      data[off + 2] = 238;
      data[off + 3] = 0;
      return;
    }
    if (val <= 1.0) {
      const t = (val - 0.18) / 0.82;
      data[off] = 34;
      data[off + 1] = 211;
      data[off + 2] = 238;
      data[off + 3] = Math.round((0.2 + 0.38 * t) * 255);
      return;
    }
    if (val <= 2.0) {
      const t = (val - 1.0) / 1.0;
      data[off] = 250;
      data[off + 1] = Math.round(204 - 55 * t);
      data[off + 2] = Math.round(30 - 10 * t);
      data[off + 3] = Math.round((0.64 + 0.2 * t) * 255);
      return;
    }
    const t = Math.min(1, (val - 2.0) / 2.8);
    data[off] = Math.round(249 - 20 * t);
    data[off + 1] = Math.round(120 - 85 * t);
    data[off + 2] = 25;
    data[off + 3] = 235;
    return;
  }

  // Oil spill (oil_free / oil_neba)
  if (val <= 0.25) {
    data[off] = 250;
    data[off + 1] = 204;
    data[off + 2] = 21;
    data[off + 3] = 0;
    return;
  }
  if (val <= 2.0) {
    const t = (val - 0.25) / 1.75;
    data[off] = 250;
    data[off + 1] = 204;
    data[off + 2] = 21;
    data[off + 3] = Math.round((0.22 + 0.45 * t) * 255);
    return;
  }
  if (val <= 5.0) {
    const t = (val - 2.0) / 3.0;
    data[off] = 249;
    data[off + 1] = Math.round(150 - 45 * t);
    data[off + 2] = 22;
    data[off + 3] = Math.round((0.7 + 0.18 * t) * 255);
    return;
  }
  const t = Math.min(1, (val - 5.0) / 9.0);
  data[off] = Math.round(239 - 85 * t);
  data[off + 1] = Math.round(68 - 45 * t);
  data[off + 2] = 28;
  data[off + 3] = Math.round((0.9 + 0.06 * t) * 255);
}

const SIGMA_LABELS: Record<CoastalSigmaLayer, string> = {
  surface: "Tầng Mặt (σ = 0)",
  mid: "Tầng Giữa (σ = -0,5)",
  bottom: "Tầng Đáy (σ = -1,0)",
};

function renderCoastalOverlay(
  canvas: HTMLCanvasElement,
  gridCanvas: HTMLCanvasElement,
  gridImgData: ImageData,
  frame: CoastalFrame
): string {
  const ctx = canvas.getContext("2d");
  const gridCtx = gridCanvas.getContext("2d");
  if (!ctx || !gridCtx) return "";

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const grid = frame.grids[frame.activeSigma];
  const imgBytes = gridImgData.data;

  // Populate 60x52 grid ImageData directly in ~0.08ms (zero per-cell filter overhead)
  for (let r = 0; r < COASTAL_NY; r++) {
    const yImg = COASTAL_NY - 1 - r;
    const rowOff = r * COASTAL_NX;
    const imgRowOff = yImg * COASTAL_NX;
    for (let c = 0; c < COASTAL_NX; c++) {
      const idx = rowOff + c;
      const outOff = (imgRowOff + c) * 4;
      let val = grid[idx];
      let hasVal = COASTAL_WATER_MASK[idx] === 1;

      if (!hasVal) {
        // Borrow adjacent water neighbor so bilinear upscaling stays crisp up to shoreline clip
        if (r > 0 && COASTAL_WATER_MASK[idx - COASTAL_NX] === 1) {
          val = grid[idx - COASTAL_NX];
          hasVal = true;
        } else if (
          r < COASTAL_NY - 1 &&
          COASTAL_WATER_MASK[idx + COASTAL_NX] === 1
        ) {
          val = grid[idx + COASTAL_NX];
          hasVal = true;
        } else if (c > 0 && COASTAL_WATER_MASK[idx - 1] === 1) {
          val = grid[idx - 1];
          hasVal = true;
        } else if (c < COASTAL_NX - 1 && COASTAL_WATER_MASK[idx + 1] === 1) {
          val = grid[idx + 1];
          hasVal = true;
        }
      }

      if (!hasVal) {
        imgBytes[outOff + 3] = 0;
      } else {
        writeCoastalRgbaBytes(frame.scenarioId, val, imgBytes, outOff);
      }
    }
  }
  gridCtx.putImageData(gridImgData, 0, 0);

  const [[minLat, minLng], [maxLat, maxLng]] = COASTAL_BOUNDS;
  const toPx = (lat: number, lng: number): [number, number] => [
    ((lng - minLng) / (maxLng - minLng)) * w,
    ((maxLat - lat) / (maxLat - minLat)) * h,
  ];

  // Clip strictly inside real Ganh Rai coastline and scale in 1 hardware drawImage call
  ctx.save();
  ctx.beginPath();
  COASTAL_WATER_POLYGON.forEach(([lat, lng], idx) => {
    const [px, py] = toPx(lat, lng);
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.clip();

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(gridCanvas, 0, 0, w, h);

  const xs = new Float32Array(COASTAL_NX);
  const ys = new Float32Array(COASTAL_NY);
  for (let c = 0; c < COASTAL_NX; c++) {
    xs[c] = ((COASTAL_CELL_LNG[c] - minLng) / (maxLng - minLng)) * w;
  }
  for (let r = 0; r < COASTAL_NY; r++) {
    ys[r] = ((maxLat - COASTAL_CELL_LAT[r]) / (maxLat - minLat)) * h;
  }

  // Crisp dashed white iso-contour at threshold limitVal
  const lim = frame.limitVal;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 3]);
  ctx.beginPath();

  const interp = (
    x1: number,
    y1: number,
    v1: number,
    x2: number,
    y2: number,
    v2: number
  ): [number, number] | null => {
    if ((v1 >= lim) === (v2 >= lim)) return null;
    const t = Math.max(0, Math.min(1, (lim - v1) / (v2 - v1)));
    return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
  };

  for (let r = 0; r < COASTAL_NY - 1; r++) {
    const r0 = r * COASTAL_NX;
    const r1 = (r + 1) * COASTAL_NX;
    for (let c = 0; c < COASTAL_NX - 1; c++) {
      const i00 = r0 + c;
      const i01 = r0 + c + 1;
      const i10 = r1 + c;
      const i11 = r1 + c + 1;
      if (
        COASTAL_WATER_MASK[i00] === 0 ||
        COASTAL_WATER_MASK[i01] === 0 ||
        COASTAL_WATER_MASK[i10] === 0 ||
        COASTAL_WATER_MASK[i11] === 0
      ) {
        continue;
      }
      const v00 = grid[i00];
      const v01 = grid[i01];
      const v10 = grid[i10];
      const v11 = grid[i11];
      const pts: Array<[number, number]> = [];
      const eT = interp(xs[c], ys[r], v00, xs[c + 1], ys[r], v01);
      if (eT) pts.push(eT);
      const eR = interp(xs[c + 1], ys[r], v01, xs[c + 1], ys[r + 1], v11);
      if (eR) pts.push(eR);
      const eB = interp(xs[c + 1], ys[r + 1], v11, xs[c], ys[r + 1], v10);
      if (eB) pts.push(eB);
      const eL = interp(xs[c], ys[r + 1], v10, xs[c], ys[r], v00);
      if (eL) pts.push(eL);
      if (pts.length >= 2) {
        ctx.moveTo(pts[0][0], pts[0][1]);
        ctx.lineTo(pts[1][0], pts[1][1]);
      }
    }
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Current vector grid over open water
  const isFlood = frame.tidePhaseLabel.startsWith("Triều lên");
  const isSlack = frame.tidePhaseLabel.startsWith("Nước đứng");
  const arrowAngle = isFlood ? (-112 * Math.PI) / 180 : (68 * Math.PI) / 180;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 1.4;
  for (let r = 6; r < COASTAL_NY - 4; r += 8) {
    for (let c = 6; c < COASTAL_NX - 5; c += 8) {
      if (COASTAL_WATER_MASK[r * COASTAL_NX + c] === 0) continue;
      const cx = xs[c];
      const cy = ys[r];
      if (isSlack) {
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(arrowAngle);
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(6, 0);
        ctx.lineTo(2, -3);
        ctx.moveTo(6, 0);
        ctx.lineTo(2, 3);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  ctx.restore();
  return canvas.toDataURL("image/png");
}

interface CoastalSatelliteMapViewProps {
  frame: CoastalFrame;
  selectedReceptorId: CoastalReceptor["id"];
  onSelectReceptor: (id: CoastalReceptor["id"]) => void;
}

export default function CoastalSatelliteMapView({
  frame,
  selectedReceptorId,
  onSelectReceptor,
}: CoastalSatelliteMapViewProps) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const satRef = useRef<LeafletLayer | null>(null);
  const lblRef = useRef<LeafletLayer | null>(null);
  const streetRef = useRef<LeafletLayer | null>(null);
  const overlayRef = useRef<LeafletImageOverlay | null>(null);
  const boomInnerRef = useRef<LeafletPolyline | null>(null);
  const boomOuterRef = useRef<LeafletPolyline | null>(null);
  const markersRef = useRef<Map<string, LeafletCircleMarker>>(new Map());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridImgDataRef = useRef<ImageData | null>(null);
  const lastOverlayMsRef = useRef<number>(0);
  const lastStateKeyRef = useRef<string>("");
  const frameRef = useRef<CoastalFrame>(frame);
  const onSelectRef = useRef(onSelectReceptor);

  const [basemap, setBasemap] = useState<"satellite" | "street">("satellite");
  const [showLabels, setShowLabels] = useState(false);
  const [opacity, setOpacity] = useState(0.84);
  const [zoomPreset, setZoomPreset] = useState<"bay" | "port">("bay");
  const [ready, setReady] = useState(false);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  useEffect(() => {
    onSelectRef.current = onSelectReceptor;
  }, [onSelectReceptor]);

  useEffect(() => {
    const el = mapElRef.current;
    if (!el) return;
    let disposed = false;
    let ro: ResizeObserver | null = null;

    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 420;
    canvasRef.current = canvas;

    const gridCanvas = document.createElement("canvas");
    gridCanvas.width = COASTAL_NX;
    gridCanvas.height = COASTAL_NY;
    gridCanvasRef.current = gridCanvas;
    const gCtx = gridCanvas.getContext("2d");
    gridImgDataRef.current = gCtx
      ? gCtx.createImageData(COASTAL_NX, COASTAL_NY)
      : null;

    loadLeaflet()
      .then((L) => {
        if (disposed || !el) return;
        const map = L.map(el, {
          center: [COASTAL_CENTER.lat, COASTAL_CENTER.lng],
          zoom: 12,
          zoomControl: true,
        });
        mapRef.current = map;

        const sat = L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          { maxZoom: 18, attribution: "Esri World Imagery" }
        );
        const lbl = L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          { maxZoom: 18 }
        );
        const street = L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          { maxZoom: 18, attribution: "OpenStreetMap" }
        );
        sat.addTo(map);
        satRef.current = sat;
        lblRef.current = lbl;
        streetRef.current = street;

        L.polygon(COASTAL_WATER_POLYGON, {
          color: "#38bdf8",
          weight: 1.2,
          opacity: 0.4,
          fill: false,
        }).addTo(map);

        const curFrame = frameRef.current;
        const url = gridImgDataRef.current
          ? renderCoastalOverlay(
              canvas,
              gridCanvas,
              gridImgDataRef.current,
              curFrame
            )
          : "";
        const overlay = L.imageOverlay(url, COASTAL_BOUNDS, {
          opacity: 0.84,
          interactive: false,
        });
        overlay.addTo(map);
        overlayRef.current = overlay;

        const boomInner = L.polyline(
          curFrame.boomActive ? COASTAL_BOOM_INNER : [],
          {
            color: "#facc15",
            weight: 3.5,
            dashArray: "6 4",
            opacity: 0.95,
          }
        );
        boomInner.addTo(map);
        boomInnerRef.current = boomInner;

        const boomOuter = L.polyline(
          curFrame.boomActive ? COASTAL_BOOM_OUTER : [],
          {
            color: "#f97316",
            weight: 3.5,
            dashArray: "8 4",
            opacity: 0.95,
          }
        );
        boomOuter.addTo(map);
        boomOuterRef.current = boomOuter;

        const srcMk = L.circleMarker([COASTAL_SOURCE.lat, COASTAL_SOURCE.lng], {
          radius: 7,
          color: "#ffffff",
          weight: 2,
          fillColor: "#f97316",
          fillOpacity: 1,
        }).bindTooltip("Cầu cảng / Họng xả", {
          permanent: true,
          direction: "right",
          offset: [6, 0],
          className: "htc-coastal-tooltip",
        });
        srcMk.addTo(map);

        const dirMap: Record<CoastalReceptor["id"], string> = {
          R1: "right",
          R2: "left",
          R3: "left",
        };
        const mMap = new Map<string, LeafletCircleMarker>();
        curFrame.receptors.forEach((rec) => {
          const valStr = formatCoastalValue(curFrame.scenarioId, rec.val);
          const mk = L.circleMarker([rec.receptor.lat, rec.receptor.lng], {
            radius: 7.5,
            color: "#ffffff",
            weight: 2,
            fillColor: "#22c55e",
            fillOpacity: 0.96,
          })
            .bindTooltip(`${rec.receptor.shortName} · ${valStr}`, {
              permanent: true,
              direction: dirMap[rec.receptor.id] ?? "left",
              className: "htc-coastal-tooltip",
            })
            .on("click", () => onSelectRef.current(rec.receptor.id));
          mk.addTo(map);
          mMap.set(rec.receptor.id, mk);
        });
        markersRef.current = mMap;

        ro = new ResizeObserver(() => map.invalidateSize());
        ro.observe(el);
        setReady(true);
      })
      .catch((err) => {
        if (!disposed) setLoadErr(err instanceof Error ? err.message : "Lỗi GIS");
      });

    return () => {
      disposed = true;
      if (ro) ro.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (basemap === "satellite") {
      streetRef.current?.remove();
      satRef.current?.addTo(map);
      if (showLabels) lblRef.current?.addTo(map);
      else lblRef.current?.remove();
    } else {
      satRef.current?.remove();
      lblRef.current?.remove();
      streetRef.current?.addTo(map);
    }
  }, [basemap, showLabels, ready]);

  useEffect(() => {
    overlayRef.current?.setOpacity(opacity);
  }, [opacity]);

  useEffect(() => {
    if (
      !ready ||
      !canvasRef.current ||
      !gridCanvasRef.current ||
      !gridImgDataRef.current ||
      !overlayRef.current
    ) {
      return;
    }

    const stateKey = `${frame.scenarioId}|${frame.activeSigma}|${frame.params.riverRunoffM3s}|${frame.params.windSpeedMs}|${frame.params.windFromDeg}|${frame.params.tideRegime}|${frame.params.khM2s}|${frame.params.oilMassTons}|${frame.params.deltaTDischargeC}|${selectedReceptorId}`;
    const now = performance.now();
    const forceUpdate = stateKey !== lastStateKeyRef.current;
    if (!forceUpdate && now - lastOverlayMsRef.current < 110) {
      return;
    }
    lastStateKeyRef.current = stateKey;
    lastOverlayMsRef.current = now;

    overlayRef.current.setUrl(
      renderCoastalOverlay(
        canvasRef.current,
        gridCanvasRef.current,
        gridImgDataRef.current,
        frame
      )
    );

    boomInnerRef.current?.setLatLngs(frame.boomActive ? COASTAL_BOOM_INNER : []);
    boomOuterRef.current?.setLatLngs(frame.boomActive ? COASTAL_BOOM_OUTER : []);

    frame.receptors.forEach((rec) => {
      const mk = markersRef.current.get(rec.receptor.id);
      if (!mk) return;
      const fill =
        rec.status === "VUOT"
          ? "#ef4444"
          : rec.status === "CANH_BAO"
          ? "#f59e0b"
          : "#22c55e";
      const sel = selectedReceptorId === rec.receptor.id;
      const valStr = formatCoastalValue(frame.scenarioId, rec.val);
      mk.setStyle({ fillColor: fill, radius: sel ? 9.5 : 7.5, weight: sel ? 3 : 2 });
      mk.setTooltipContent(`${rec.receptor.shortName} · ${valStr}`);
    });
  }, [frame, ready, selectedReceptorId]);

  function handleZoomPreset(preset: "bay" | "port") {
    setZoomPreset(preset);
    if (!mapRef.current) return;
    if (preset === "bay") {
      mapRef.current.setView([COASTAL_CENTER.lat, COASTAL_CENTER.lng], 12);
    } else {
      mapRef.current.setView([COASTAL_SOURCE.lat, COASTAL_SOURCE.lng - 0.015], 13);
    }
  }

  return (
    <div className="relative isolate z-0 w-full h-full min-h-[340px] bg-slate-900 rounded-xl overflow-hidden border border-slate-700/80">
      <style>{`
        .htc-coastal-tooltip {
          background: rgba(15, 23, 42, 0.92) !important;
          color: #f8fafc !important;
          border: 1px solid rgba(148, 163, 184, 0.45) !important;
          border-radius: 6px !important;
          padding: 2px 6px !important;
          font-size: 10px !important;
          font-weight: 700 !important;
          box-shadow: 0 2px 6px rgba(0,0,0,0.4) !important;
          white-space: nowrap !important;
        }
        .htc-coastal-tooltip::before { display: none !important; }
      `}</style>

      <div ref={mapElRef} className="w-full h-full z-0" />

      {!ready && !loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-sky-200 text-xs font-semibold z-20">
          Đang tải Ảnh Vệ tinh Vịnh Gành Rái (Vũng Tàu – Cần Giờ)...
        </div>
      )}

      {loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-amber-200 text-xs p-4 text-center z-20">
          Không tải được lớp bản đồ ({loadErr}). Anh vui lòng xem Cách 1 (3D Đa tầng Sigma).
        </div>
      )}

      <div className="absolute top-2.5 right-2.5 z-[500] flex flex-col gap-1.5 items-end">
        <div className="flex items-center gap-1 bg-slate-950/88 border border-slate-700 p-1 rounded-lg backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setBasemap("satellite")}
            className={`px-2 py-1 rounded text-[11px] font-bold transition-colors ${
              basemap === "satellite"
                ? "bg-brand-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Vệ tinh
          </button>
          <button
            type="button"
            onClick={() => setBasemap("street")}
            className={`px-2 py-1 rounded text-[11px] font-bold transition-colors ${
              basemap === "street"
                ? "bg-brand-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Bản đồ
          </button>
          {basemap === "satellite" && (
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className={`px-2 py-1 rounded text-[11px] font-bold transition-colors ${
                showLabels
                  ? "bg-sky-600 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Nhãn nền
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 bg-slate-950/88 border border-slate-700 p-1 rounded-lg backdrop-blur-sm">
          <button
            type="button"
            onClick={() => handleZoomPreset("bay")}
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors ${
              zoomPreset === "bay"
                ? "bg-sky-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Toàn Vịnh (Z12)
          </button>
          <button
            type="button"
            onClick={() => handleZoomPreset("port")}
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors ${
              zoomPreset === "port"
                ? "bg-sky-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Cận Cầu cảng (Z13)
          </button>
        </div>

        <div className="bg-slate-950/88 border border-slate-700 px-2.5 py-1 rounded-lg backdrop-blur-sm text-[10.5px] text-slate-200 flex items-center gap-2">
          <span>Độ đậm:</span>
          <input
            type="range"
            min={25}
            max={96}
            value={Math.round(opacity * 100)}
            onChange={(e) => setOpacity(Number(e.target.value) / 100)}
            aria-label="Độ đậm lớp mô phỏng biển"
            className="w-16 accent-sky-400 cursor-pointer"
          />
          <span className="font-mono w-7 text-right">
            {Math.round(opacity * 100)}%
          </span>
        </div>
      </div>

      <div className="absolute bottom-2.5 left-2.5 z-[500] bg-slate-950/90 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-[10px] text-slate-200 backdrop-blur-sm min-w-[245px] max-w-[300px]">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="font-bold text-white">
            {frame.scenario.metricLabel} ({frame.scenario.unit})
          </span>
          <span className="text-sky-300 font-bold">
            {SIGMA_LABELS[frame.activeSigma]}
          </span>
        </div>
        <div
          className="h-2 rounded-sm border border-slate-600 mb-1"
          style={{
            background:
              frame.scenarioId === "salinity_wedge"
                ? "linear-gradient(90deg, #10b981 0%, #0ea5e9 38%, #4f46e5 68%, #c026d3 100%)"
                : frame.scenarioId === "thermal_3d"
                ? "linear-gradient(90deg, rgba(34,211,238,0.2) 0%, #22d3ee 28%, #facc15 62%, #ef4444 100%)"
                : "linear-gradient(90deg, rgba(250,204,21,0.2) 0%, #facc15 30%, #f97316 64%, #b91c1c 100%)",
          }}
        />
        <div className="flex justify-between text-[9px] text-slate-300">
          <span>
            {frame.scenarioId === "salinity_wedge"
              ? "Ngọt 4 PSU"
              : "Nền (0)"}
          </span>
          <span>
            Ngưỡng ({formatCoastalValue(frame.scenarioId, frame.limitVal)})
          </span>
          <span>
            {frame.scenarioId === "salinity_wedge"
              ? "Biển 33 PSU"
              : "Đỉnh vùng lõi"}
          </span>
        </div>
        <div className="mt-1 pt-1 border-t border-slate-800 text-[9px] text-slate-400 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-3.5 border-t-2 border-dashed border-white" />
            Đường bao ngưỡng
          </span>
          <span className="text-amber-300">Gió {frame.windVectorLabel}</span>
        </div>
      </div>
    </div>
  );
}

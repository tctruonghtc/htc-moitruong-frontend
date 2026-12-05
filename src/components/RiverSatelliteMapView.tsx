"use client";

import { useEffect, useRef, useState } from "react";
import {
  GRID_N,
  GRID_S,
  RIVER_BOUNDS,
  RIVER_CENTER,
  RIVER_GRID_SPINE,
  RIVER_GRID_U,
  RIVER_POLYGON_LATLNG,
  RIVER_SPINE,
  formatPollutantValue,
  localMetersToLatLng,
  sampleRiverAtKm,
  type RiverFrame,
  type RiverStation,
} from "@/lib/river-dispersion";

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
  setLatLng(latlng: [number, number]): void;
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
  polyline(
    latlngs: [number, number][],
    opts?: Record<string, unknown>
  ): LeafletPolyline;
  circleMarker(
    center: [number, number],
    opts?: Record<string, unknown>
  ): LeafletCircleMarker;
}

const OUTFALL_ZOOM_FOCUS = (() => {
  const g = sampleRiverAtKm(1.82);
  return [g.lat, g.lng] as [number, number];
})();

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

function ratioToRgba(ratio: number): string {
  // Clean water stays transparent so real Esri satellite river texture shines through
  if (ratio <= 0.06) return "rgba(14, 165, 233, 0)";
  if (ratio <= 0.35) {
    const t = (ratio - 0.06) / 0.29;
    return `rgba(34, 211, 238, ${(0.18 + 0.42 * t).toFixed(2)})`;
  }
  if (ratio <= 0.72) {
    const t = (ratio - 0.35) / 0.37;
    const r = Math.round(34 + 216 * t);
    const g = Math.round(211 - 7 * t);
    const b = Math.round(238 - 217 * t);
    return `rgba(${r}, ${g}, ${b}, ${(0.62 + 0.18 * t).toFixed(2)})`;
  }
  if (ratio <= 1.0) {
    const t = (ratio - 0.72) / 0.28;
    const r = 250;
    const g = Math.round(204 - 89 * t);
    const b = Math.round(21 + t);
    return `rgba(${r}, ${g}, ${b}, ${(0.82 + 0.09 * t).toFixed(2)})`;
  }
  if (ratio <= 2.2) {
    const t = (ratio - 1.0) / 1.2;
    const r = Math.round(249 - 10 * t);
    const g = Math.round(115 - 47 * t);
    const b = Math.round(22 + 46 * t);
    return `rgba(${r}, ${g}, ${b}, 0.94)`;
  }
  return "rgba(185, 28, 28, 0.97)";
}

interface GridPxCache {
  w: number;
  h: number;
  pxX: Float32Array;
  pxY: Float32Array;
}

function buildGridPxCache(w: number, h: number): GridPxCache {
  const [[minLat, minLng], [maxLat, maxLng]] = RIVER_BOUNDS;
  const pxX = new Float32Array(GRID_S * GRID_N);
  const pxY = new Float32Array(GRID_S * GRID_N);

  for (let i = 0; i < GRID_S; i++) {
    const sp = RIVER_GRID_SPINE[i];
    for (let j = 0; j < GRID_N; j++) {
      const u = RIVER_GRID_U[j];
      const wx = sp.xEastM + sp.nxEast * sp.halfWidthM * u;
      const wy = sp.yNorthM + sp.nyNorth * sp.halfWidthM * u;
      const [lat, lng] = localMetersToLatLng(wx, wy);
      const idx = i * GRID_N + j;
      pxX[idx] = ((lng - minLng) / (maxLng - minLng)) * w;
      pxY[idx] = ((maxLat - lat) / (maxLat - minLat)) * h;
    }
  }
  return { w, h, pxX, pxY };
}

function renderClippedRiverOverlay(
  canvas: HTMLCanvasElement,
  plumeCanvas: HTMLCanvasElement,
  frame: RiverFrame,
  pxCache: GridPxCache,
  plumePxCache: GridPxCache
): string {
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const pctx = plumeCanvas.getContext("2d");
  const pw = plumeCanvas.width;
  const ph = plumeCanvas.height;

  const [[minLat, minLng], [maxLat, maxLng]] = RIVER_BOUNDS;
  const toPx = (lat: number, lng: number): [number, number] => [
    ((lng - minLng) / (maxLng - minLng)) * w,
    ((maxLat - lat) / (maxLat - minLat)) * h,
  ];

  const { grid, bgConc, limitConc } = frame;
  const denom = Math.max(1e-6, limitConc - bgConc);

  if (pctx) {
    pctx.clearRect(0, 0, pw, ph);
    const { pxX: pX, pxY: pY } = plumePxCache;
    for (let i = 0; i < GRID_S - 1; i++) {
      const r0 = i * GRID_N;
      const r1 = (i + 1) * GRID_N;
      for (let j = 0; j < GRID_N - 1; j++) {
        const idx00 = r0 + j;
        const idx10 = r1 + j;
        const idx01 = r0 + j + 1;
        const idx11 = r1 + j + 1;
        const avg =
          0.25 * (grid[idx00] + grid[idx10] + grid[idx01] + grid[idx11]);
        const ratio = (avg - bgConc) / denom;
        if (ratio <= 0.06) continue;

        pctx.fillStyle = ratioToRgba(ratio);
        pctx.beginPath();
        pctx.moveTo(pX[idx00], pY[idx00]);
        pctx.lineTo(pX[idx10], pY[idx10]);
        pctx.lineTo(pX[idx11], pY[idx11]);
        pctx.lineTo(pX[idx01], pY[idx01]);
        pctx.closePath();
        pctx.fill();
      }
    }
  }

  // Clip strictly inside the real river polygon so pollutant NEVER bleeds onto land
  ctx.save();
  ctx.beginPath();
  RIVER_POLYGON_LATLNG.forEach(([lat, lng], idx) => {
    const [px, py] = toPx(lat, lng);
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.clip();

  if (pctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(plumeCanvas, 0, 0, w, h);
  }

  const { pxX, pxY } = pxCache;

  // Crisp dashed white iso-contour at QCVN Mức B (ratio = 1.0)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = 1.7;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();

  const interpEdge = (
    idxA: number,
    idxB: number,
    vA: number,
    vB: number
  ): [number, number] | null => {
    const aOver = vA >= limitConc;
    const bOver = vB >= limitConc;
    if (aOver === bOver) return null;
    const t = Math.max(0, Math.min(1, (limitConc - vA) / (vB - vA)));
    return [
      pxX[idxA] + (pxX[idxB] - pxX[idxA]) * t,
      pxY[idxA] + (pxY[idxB] - pxY[idxA]) * t,
    ];
  };

  for (let i = 0; i < GRID_S - 1; i++) {
    const r0 = i * GRID_N;
    const r1 = (i + 1) * GRID_N;
    for (let j = 0; j < GRID_N - 1; j++) {
      const i00 = r0 + j;
      const i01 = r0 + j + 1;
      const i11 = r1 + j + 1;
      const i10 = r1 + j;
      const v00 = grid[i00];
      const v01 = grid[i01];
      const v11 = grid[i11];
      const v10 = grid[i10];

      const crossings: Array<[number, number]> = [];
      const eTop = interpEdge(i00, i01, v00, v01);
      if (eTop) crossings.push(eTop);
      const eRight = interpEdge(i01, i11, v01, v11);
      if (eRight) crossings.push(eRight);
      const eBot = interpEdge(i11, i10, v11, v10);
      if (eBot) crossings.push(eBot);
      const eLeft = interpEdge(i10, i00, v10, v00);
      if (eLeft) crossings.push(eLeft);

      if (crossings.length >= 2) {
        ctx.moveTo(crossings[0][0], crossings[0][1]);
        ctx.lineTo(crossings[1][0], crossings[1][1]);
        if (crossings.length === 4) {
          ctx.moveTo(crossings[2][0], crossings[2][1]);
          ctx.lineTo(crossings[3][0], crossings[3][1]);
        }
      }
    }
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp directional flow arrows along river centerline
  const v = frame.velocityMs;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = 2.2;
  for (let k = 3; k < RIVER_SPINE.length - 2; k += 3) {
    const p = RIVER_SPINE[k];
    const [cx, cy] = toPx(p.lat, p.lng);
    if (Math.abs(v) <= 0.04) {
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.stroke();
      continue;
    }
    const dir = v >= 0 ? 1 : -1;
    const pNext =
      RIVER_SPINE[Math.min(RIVER_SPINE.length - 1, Math.max(0, k + dir))];
    const [nx, ny] = toPx(pNext.lat, pNext.lng);
    const ang = Math.atan2(ny - cy, nx - cx);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.lineTo(2.5, -4.5);
    ctx.moveTo(8, 0);
    ctx.lineTo(2.5, 4.5);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
  return canvas.toDataURL("image/png");
}

interface RiverSatelliteMapViewProps {
  frame: RiverFrame;
  selectedStationId: RiverStation["id"];
  onSelectStation: (id: RiverStation["id"]) => void;
}

export default function RiverSatelliteMapView({
  frame,
  selectedStationId,
  onSelectStation,
}: RiverSatelliteMapViewProps) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const satRef = useRef<LeafletLayer | null>(null);
  const lblRef = useRef<LeafletLayer | null>(null);
  const streetRef = useRef<LeafletLayer | null>(null);
  const overlayRef = useRef<LeafletImageOverlay | null>(null);
  const outfallMarkerRef = useRef<LeafletCircleMarker | null>(null);
  const diffuserLineRef = useRef<LeafletPolyline | null>(null);
  const markersRef = useRef<Map<string, LeafletCircleMarker>>(new Map());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const plumeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pxCacheRef = useRef<GridPxCache | null>(null);
  const plumePxCacheRef = useRef<GridPxCache | null>(null);
  const lastOverlayMsRef = useRef(0);
  const lastStateKeyRef = useRef("");
  const onSelectRef = useRef(onSelectStation);

  const [basemap, setBasemap] = useState<"satellite" | "street">("satellite");
  const [showLabels, setShowLabels] = useState(false);
  const [opacity, setOpacity] = useState(0.86);
  const [zoomPreset, setZoomPreset] = useState<"outfall" | "reach">("outfall");
  const [ready, setReady] = useState(false);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelectStation;
  }, [onSelectStation]);

  useEffect(() => {
    const el = mapElRef.current;
    if (!el) return;
    let disposed = false;
    let ro: ResizeObserver | null = null;

    const canvas = document.createElement("canvas");
    canvas.width = 360;
    canvas.height = 700;
    canvasRef.current = canvas;
    const pxCache = buildGridPxCache(canvas.width, canvas.height);
    pxCacheRef.current = pxCache;

    const plumeCanvas = document.createElement("canvas");
    plumeCanvas.width = 180;
    plumeCanvas.height = 350;
    plumeCanvasRef.current = plumeCanvas;
    const plumePxCache = buildGridPxCache(plumeCanvas.width, plumeCanvas.height);
    plumePxCacheRef.current = plumePxCache;

    loadLeaflet()
      .then((L) => {
        if (disposed || !el) return;
        const map = L.map(el, {
          center: OUTFALL_ZOOM_FOCUS,
          zoom: 15,
          zoomControl: true,
        });
        mapRef.current = map;

        const sat = L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          { maxZoom: 19, attribution: "Esri World Imagery" }
        );
        const lbl = L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          { maxZoom: 19 }
        );
        const street = L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          { maxZoom: 19, attribution: "OpenStreetMap" }
        );
        sat.addTo(map);
        satRef.current = sat;
        lblRef.current = lbl;
        streetRef.current = street;

        L.polygon(RIVER_POLYGON_LATLNG, {
          color: "#7dd3fc",
          weight: 1.2,
          opacity: 0.5,
          fill: false,
        }).addTo(map);

        const url = renderClippedRiverOverlay(
          canvas,
          plumeCanvas,
          frame,
          pxCache,
          plumePxCache
        );
        const overlay = L.imageOverlay(url, RIVER_BOUNDS, {
          opacity: 0.86,
          interactive: false,
        });
        overlay.addTo(map);
        overlayRef.current = overlay;

        // Diffuser line across mid-channel (visible in diffuser mode)
        const diffLine = L.polyline(
          frame.params.dischargeMode === "diffuser" ? frame.diffuserLatLngs : [],
          {
            color: "#38bdf8",
            weight: 4,
            dashArray: "5 4",
            opacity: 0.95,
          }
        );
        diffLine.addTo(map);
        diffuserLineRef.current = diffLine;

        const outfallMarker = L.circleMarker(frame.outfallLatLng, {
          radius: 7,
          color: "#ffffff",
          weight: 2,
          fillColor:
            frame.params.dischargeMode === "diffuser" ? "#0284c7" : "#f97316",
          fillOpacity: 1,
        }).bindTooltip(
          frame.params.dischargeMode === "diffuser"
            ? "Bộ khuếch tán giữa sông"
            : "Cửa xả ven bờ Đông",
          {
            permanent: true,
            direction: "right",
            offset: [6, 0],
            className: "htc-river-tooltip",
          }
        );
        outfallMarker.addTo(map);
        outfallMarkerRef.current = outfallMarker;

        const dirMap: Record<RiverStation["id"], string> = {
          S1: "left",
          S2: "left",
          S3: "right",
        };
        const mMap = new Map<string, LeafletCircleMarker>();
        frame.stations.forEach((st) => {
          const valStr = formatPollutantValue(frame.params.pollutant, st.conc);
          const mk = L.circleMarker([st.station.lat, st.station.lng], {
            radius: 7.5,
            color: "#ffffff",
            weight: 2,
            fillColor: "#22c55e",
            fillOpacity: 0.96,
          })
            .bindTooltip(`${st.station.shortName} · ${valStr}`, {
              permanent: true,
              direction: dirMap[st.station.id] ?? "left",
              className: "htc-river-tooltip",
            })
            .on("click", () => onSelectRef.current(st.station.id));
          mk.addTo(map);
          mMap.set(st.station.id, mk);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      !plumeCanvasRef.current ||
      !overlayRef.current ||
      !pxCacheRef.current ||
      !plumePxCacheRef.current
    )
      return;

    const p = frame.params;
    const stateKey = `${frame.scenarioId}|${p.pollutant}|${p.dischargeMode}|${p.dyM2s}|${p.dxM2s}|${p.kdPerDay}|${p.tideRegime}|${p.qDischargeM3d}|${p.cDischarge}|${selectedStationId}`;
    const now = performance.now();
    const forceUpdate = stateKey !== lastStateKeyRef.current;
    if (!forceUpdate && now - lastOverlayMsRef.current < 110) {
      return;
    }
    lastStateKeyRef.current = stateKey;
    lastOverlayMsRef.current = now;

    overlayRef.current.setUrl(
      renderClippedRiverOverlay(
        canvasRef.current,
        plumeCanvasRef.current,
        frame,
        pxCacheRef.current,
        plumePxCacheRef.current
      )
    );

    const isDiff = frame.params.dischargeMode === "diffuser";
    diffuserLineRef.current?.setLatLngs(isDiff ? frame.diffuserLatLngs : []);
    if (outfallMarkerRef.current) {
      outfallMarkerRef.current.setLatLng(frame.outfallLatLng);
      outfallMarkerRef.current.setStyle({
        fillColor: isDiff ? "#0284c7" : "#f97316",
      });
      outfallMarkerRef.current.setTooltipContent(
        isDiff ? "Bộ khuếch tán giữa sông" : "Cửa xả ven bờ Đông"
      );
    }

    frame.stations.forEach((st) => {
      const mk = markersRef.current.get(st.station.id);
      if (!mk) return;
      const fill =
        st.status === "VUOT"
          ? "#ef4444"
          : st.status === "CANH_BAO"
          ? "#f59e0b"
          : "#22c55e";
      const sel = selectedStationId === st.station.id;
      const valStr = formatPollutantValue(frame.params.pollutant, st.conc);
      mk.setStyle({ fillColor: fill, radius: sel ? 9.5 : 7.5, weight: sel ? 3 : 2 });
      mk.setTooltipContent(`${st.station.shortName} · ${valStr}`);
    });
  }, [frame, ready, selectedStationId]);

  function handleZoomPreset(preset: "outfall" | "reach") {
    setZoomPreset(preset);
    if (!mapRef.current) return;
    if (preset === "outfall") {
      mapRef.current.setView(OUTFALL_ZOOM_FOCUS, 15);
    } else {
      mapRef.current.setView([RIVER_CENTER.lat, RIVER_CENTER.lng], 14);
    }
  }

  return (
    <div className="relative isolate z-0 w-full h-full min-h-[340px] bg-slate-900 rounded-xl overflow-hidden border border-slate-700/80">
      <style>{`
        .htc-river-tooltip {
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
        .htc-river-tooltip::before { display: none !important; }
      `}</style>

      <div ref={mapElRef} className="w-full h-full z-0" />

      {!ready && !loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-sky-200 text-xs font-semibold z-20">
          Đang tải Ảnh Vệ tinh Sông thực tế (Z15)...
        </div>
      )}

      {loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-amber-200 text-xs p-4 text-center z-20">
          Không tải được lớp bản đồ ({loadErr}). Anh vui lòng xem Cách 1 (3D Dòng sông).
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
            onClick={() => handleZoomPreset("outfall")}
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors ${
              zoomPreset === "outfall"
                ? "bg-sky-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Cận cửa xả (Z15)
          </button>
          <button
            type="button"
            onClick={() => handleZoomPreset("reach")}
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors ${
              zoomPreset === "reach"
                ? "bg-sky-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Toàn tuyến 5 km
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
            aria-label="Độ đậm lớp ô nhiễm sông"
            className="w-16 accent-sky-400 cursor-pointer"
          />
          <span className="font-mono w-7 text-right">
            {Math.round(opacity * 100)}%
          </span>
        </div>
      </div>

      <div className="absolute bottom-2.5 left-2.5 z-[500] bg-slate-950/90 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-[10px] text-slate-200 backdrop-blur-sm min-w-[235px] max-w-[290px]">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="font-bold text-white">
            {frame.pollutantMeta.label} 2D ({frame.pollutantMeta.unit})
          </span>
          <span className="text-sky-300 font-semibold">{frame.tidePhaseLabel}</span>
        </div>
        <div
          className="h-2 rounded-sm border border-slate-600 mb-1"
          style={{
            background:
              "linear-gradient(90deg, rgba(14,165,233,0.18) 0%, #22d3ee 28%, #facc15 58%, #f97316 78%, #ef4444 100%)",
          }}
        />
        <div className="flex justify-between text-[9px] text-slate-300">
          <span>Nền ({formatPollutantValue(frame.params.pollutant, frame.bgConc)})</span>
          <span>
            Mức B ({formatPollutantValue(frame.params.pollutant, frame.limitConc)})
          </span>
          <span>
            &gt;2× ({formatPollutantValue(frame.params.pollutant, frame.limitConc * 2)})
          </span>
        </div>
        <div className="mt-1 pt-1 border-t border-slate-800 text-[9px] text-slate-400 flex items-center gap-1.5">
          <span className="inline-block w-4 border-t-2 border-dashed border-white" />
          <span>Đường bao vùng vượt QCVN (Mức B)</span>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  FLOOD_BASIN_MASK,
  FLOOD_BOUNDS,
  FLOOD_CENTER,
  FLOOD_NX,
  FLOOD_NY,
} from "@/lib/flood-dem";
import {
  FLOOD_CELL_LAT,
  FLOOD_CELL_LNG,
  HTC_PUMP_STATION,
  HTC_RETENTION_POLYGON,
  type FloodDisplayMode,
  type FloodFrame,
  type FloodHotspot,
} from "@/lib/flood-dispersion";

interface LeafletLayer {
  addTo(map: LeafletMap): LeafletLayer;
  remove(): void;
}
interface LeafletImageOverlay extends LeafletLayer {
  setUrl(url: string): void;
  setOpacity(op: number): void;
}
interface LeafletPolygon extends LeafletLayer {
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
  polygon(latlngs: [number, number][], opts?: Record<string, unknown>): LeafletPolygon;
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

function writeFloodRgbaBytes(
  mode: FloodDisplayMode,
  d: number,
  hCode: number,
  data: Uint8ClampedArray,
  off: number
) {
  if (d <= 0.04) {
    data[off] = 56;
    data[off + 1] = 189;
    data[off + 2] = 248;
    data[off + 3] = 0;
    return;
  }

  if (mode === "hazard") {
    // H1=teal, H2=yellow, H3=orange, H4=red, H5=violet-crimson
    if (hCode <= 1) {
      data[off] = 20;
      data[off + 1] = 184;
      data[off + 2] = 166;
      data[off + 3] = 148;
      return;
    }
    if (hCode === 2) {
      data[off] = 250;
      data[off + 1] = 204;
      data[off + 2] = 21;
      data[off + 3] = 190;
      return;
    }
    if (hCode === 3) {
      data[off] = 249;
      data[off + 1] = 115;
      data[off + 2] = 22;
      data[off + 3] = 215;
      return;
    }
    if (hCode === 4) {
      data[off] = 239;
      data[off + 1] = 68;
      data[off + 2] = 68;
      data[off + 3] = 235;
      return;
    }
    data[off] = 168;
    data[off + 1] = 35;
    data[off + 2] = 160;
    data[off + 3] = 245;
    return;
  }

  // Depth mode (m)
  if (d <= 0.3) {
    const t = (d - 0.04) / 0.26;
    data[off] = Math.round(56 - 42 * t);
    data[off + 1] = Math.round(189 - 24 * t);
    data[off + 2] = Math.round(248 - 15 * t);
    data[off + 3] = Math.round((0.36 + 0.32 * t) * 255);
    return;
  }
  if (d <= 0.65) {
    const t = (d - 0.3) / 0.35;
    data[off] = Math.round(14 + 236 * t);
    data[off + 1] = Math.round(165 + 25 * t);
    data[off + 2] = Math.round(233 - 210 * t);
    data[off + 3] = Math.round((0.7 + 0.14 * t) * 255);
    return;
  }
  if (d <= 1.05) {
    const t = (d - 0.65) / 0.4;
    data[off] = 249;
    data[off + 1] = Math.round(190 - 115 * t);
    data[off + 2] = 25;
    data[off + 3] = 232;
    return;
  }
  const t = Math.min(1, (d - 1.05) / 0.5);
  data[off] = Math.round(242 - 60 * t);
  data[off + 1] = Math.round(68 - 42 * t);
  data[off + 2] = Math.round(45 + 30 * t);
  data[off + 3] = 244;
}

function renderFloodOverlay(
  canvas: HTMLCanvasElement,
  gridCanvas: HTMLCanvasElement,
  gridImgData: ImageData,
  frame: FloodFrame
): string {
  const ctx = canvas.getContext("2d");
  const gridCtx = gridCanvas.getContext("2d");
  if (!ctx || !gridCtx) return "";

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const imgBytes = gridImgData.data;
  const { depthGrid, hazardCodeGrid, displayMode } = frame;

  for (let r = 0; r < FLOOD_NY; r++) {
    const yImg = FLOOD_NY - 1 - r;
    const rowOff = r * FLOOD_NX;
    const imgRowOff = yImg * FLOOD_NX;
    for (let c = 0; c < FLOOD_NX; c++) {
      const idx = rowOff + c;
      const outOff = (imgRowOff + c) * 4;
      if (FLOOD_BASIN_MASK[idx] === 0) {
        imgBytes[outOff] = 56;
        imgBytes[outOff + 1] = 189;
        imgBytes[outOff + 2] = 248;
        imgBytes[outOff + 3] = 0;
      } else {
        writeFloodRgbaBytes(
          displayMode,
          depthGrid[idx],
          hazardCodeGrid[idx],
          imgBytes,
          outOff
        );
      }
    }
  }
  gridCtx.putImageData(gridImgData, 0, 0);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(gridCanvas, 0, 0, w, h);

  const [[minLat, minLng], [maxLat, maxLng]] = FLOOD_BOUNDS;
  const xs = new Float32Array(FLOOD_NX);
  const ys = new Float32Array(FLOOD_NY);
  for (let c = 0; c < FLOOD_NX; c++) {
    xs[c] = ((FLOOD_CELL_LNG[c] - minLng) / (maxLng - minLng)) * w;
  }
  for (let r = 0; r < FLOOD_NY; r++) {
    ys[r] = ((maxLat - FLOOD_CELL_LAT[r]) / (maxLat - minLat)) * h;
  }

  // Dashed white 0.30m vehicle-safety iso-contour
  const lim = 0.3;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 3]);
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

  for (let r = 0; r < FLOOD_NY - 1; r++) {
    const r0 = r * FLOOD_NX;
    const r1 = (r + 1) * FLOOD_NX;
    for (let c = 0; c < FLOOD_NX - 1; c++) {
      const i00 = r0 + c;
      const i01 = r0 + c + 1;
      const i10 = r1 + c;
      const i11 = r1 + c + 1;
      if (
        FLOOD_BASIN_MASK[i00] === 0 &&
        FLOOD_BASIN_MASK[i01] === 0 &&
        FLOOD_BASIN_MASK[i10] === 0 &&
        FLOOD_BASIN_MASK[i11] === 0
      ) {
        continue;
      }
      const v00 = depthGrid[i00];
      const v01 = depthGrid[i01];
      const v10 = depthGrid[i10];
      const v11 = depthGrid[i11];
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

  // Overland drainage / backflow velocity chevrons inside flooded zones
  const tideBackflow =
    !frame.mitigationActive && frame.riverTideM > 1.38 && frame.hour <= 5.0;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 1.4;
  for (let r = 4; r < FLOOD_NY - 4; r += 5) {
    for (let c = 4; c < FLOOD_NX - 4; c += 5) {
      const idx = r * FLOOD_NX + c;
      if (FLOOD_BASIN_MASK[idx] === 0 || depthGrid[idx] < 0.14) continue;
      const cx = xs[c];
      const cy = ys[r];
      // Points outward toward river NNW (-115 deg) during drainage, or SE (+65 deg) during tidal backflow
      const ang = ((tideBackflow ? 65 : -115) * Math.PI) / 180;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(5, 0);
      ctx.lineTo(1.5, -2.8);
      ctx.moveTo(5, 0);
      ctx.lineTo(1.5, 2.8);
      ctx.stroke();
      ctx.restore();
    }
  }

  return canvas.toDataURL("image/png");
}

interface FloodSatelliteMapViewProps {
  frame: FloodFrame;
  selectedHotspotId: FloodHotspot["id"];
  onSelectHotspot: (id: FloodHotspot["id"]) => void;
}

export default function FloodSatelliteMapView({
  frame,
  selectedHotspotId,
  onSelectHotspot,
}: FloodSatelliteMapViewProps) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const satRef = useRef<LeafletLayer | null>(null);
  const lblRef = useRef<LeafletLayer | null>(null);
  const streetRef = useRef<LeafletLayer | null>(null);
  const overlayRef = useRef<LeafletImageOverlay | null>(null);
  const pondPolyRef = useRef<LeafletPolygon | null>(null);
  const pumpMarkerRef = useRef<LeafletCircleMarker | null>(null);
  const markersRef = useRef<Map<string, LeafletCircleMarker>>(new Map());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridImgDataRef = useRef<ImageData | null>(null);
  const lastOverlayMsRef = useRef<number>(0);
  const lastStateKeyRef = useRef<string>("");
  const frameRef = useRef<FloodFrame>(frame);
  const onSelectRef = useRef(onSelectHotspot);

  const [basemap, setBasemap] = useState<"satellite" | "street">("satellite");
  const [showLabels, setShowLabels] = useState(false);
  const [opacity, setOpacity] = useState(0.82);
  const [zoomPreset, setZoomPreset] = useState<"td" | "wide">("td");
  const [ready, setReady] = useState(false);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  useEffect(() => {
    onSelectRef.current = onSelectHotspot;
  }, [onSelectHotspot]);

  useEffect(() => {
    const el = mapElRef.current;
    if (!el) return;
    let disposed = false;
    let ro: ResizeObserver | null = null;

    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 408;
    canvasRef.current = canvas;

    const gridCanvas = document.createElement("canvas");
    gridCanvas.width = FLOOD_NX;
    gridCanvas.height = FLOOD_NY;
    gridCanvasRef.current = gridCanvas;
    const gCtx = gridCanvas.getContext("2d");
    gridImgDataRef.current = gCtx
      ? gCtx.createImageData(FLOOD_NX, FLOOD_NY)
      : null;

    loadLeaflet()
      .then((L) => {
        if (disposed || !el) return;
        const map = L.map(el, {
          center: [FLOOD_CENTER.lat, FLOOD_CENTER.lng],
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

        const curFrame = frameRef.current;
        const url = gridImgDataRef.current
          ? renderFloodOverlay(
              canvas,
              gridCanvas,
              gridImgDataRef.current,
              curFrame
            )
          : "";
        const overlay = L.imageOverlay(url, FLOOD_BOUNDS, {
          opacity: 0.82,
          interactive: false,
        });
        overlay.addTo(map);
        overlayRef.current = overlay;

        // HTC Retention Pond & Pump Station (visible when mitigation active)
        const pondPoly = L.polygon(
          curFrame.mitigationActive ? HTC_RETENTION_POLYGON : [],
          {
            color: "#34d399",
            weight: 2.5,
            fillColor: "#10b981",
            fillOpacity: 0.45,
          }
        );
        pondPoly.addTo(map);
        pondPolyRef.current = pondPoly;

        const pumpMk = L.circleMarker(
          [HTC_PUMP_STATION.lat, HTC_PUMP_STATION.lng],
          {
            radius: 6.5,
            color: "#ffffff",
            weight: 2,
            fillColor: "#10b981",
            fillOpacity: 1,
          }
        ).bindTooltip("Hồ điều hòa & Trạm bơm HTC", {
          permanent: true,
          direction: "top",
          className: "htc-flood-tooltip",
        });
        if (curFrame.mitigationActive) {
          pumpMk.addTo(map);
        }
        pumpMarkerRef.current = pumpMk;

        const dirMap: Record<FloodHotspot["id"], string> = {
          P1: "left",
          P2: "right",
          P3: "bottom",
        };
        const mMap = new Map<string, LeafletCircleMarker>();
        curFrame.hotspots.forEach((hs) => {
          const mk = L.circleMarker([hs.hotspot.lat, hs.hotspot.lng], {
            radius: 7.5,
            color: "#ffffff",
            weight: 2,
            fillColor: "#22c55e",
            fillOpacity: 0.96,
          })
            .bindTooltip(
              `${hs.hotspot.shortName} · ${hs.depthM.toFixed(2)}m`,
              {
                permanent: true,
                direction: dirMap[hs.hotspot.id] ?? "left",
                className: "htc-flood-tooltip",
              }
            )
            .on("click", () => onSelectRef.current(hs.hotspot.id));
          mk.addTo(map);
          mMap.set(hs.hotspot.id, mk);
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

    const stateKey = `${frame.scenarioId}|${frame.displayMode}|${frame.params.rainfallTotalMm}|${frame.params.peakTideM}|${frame.params.runoffCoeff}|${frame.params.retentionHa}|${frame.params.pumpCapacityM3s}|${selectedHotspotId}`;
    const now = performance.now();
    const forceUpdate = stateKey !== lastStateKeyRef.current;
    if (!forceUpdate && now - lastOverlayMsRef.current < 110) {
      return;
    }
    lastStateKeyRef.current = stateKey;
    lastOverlayMsRef.current = now;

    overlayRef.current.setUrl(
      renderFloodOverlay(
        canvasRef.current,
        gridCanvasRef.current,
        gridImgDataRef.current,
        frame
      )
    );

    const hasPond = frame.params.retentionHa > 0.2;
    pondPolyRef.current?.setLatLngs(hasPond ? HTC_RETENTION_POLYGON : []);
    if (pumpMarkerRef.current && mapRef.current) {
      if (frame.mitigationActive) {
        pumpMarkerRef.current.addTo(mapRef.current);
      } else {
        pumpMarkerRef.current.remove();
      }
    }

    frame.hotspots.forEach((hs) => {
      const mk = markersRef.current.get(hs.hotspot.id);
      if (!mk) return;
      const fill =
        hs.status === "VUOT"
          ? "#ef4444"
          : hs.status === "CANH_BAO"
          ? "#f59e0b"
          : "#22c55e";
      const sel = selectedHotspotId === hs.hotspot.id;
      mk.setStyle({ fillColor: fill, radius: sel ? 9.5 : 7.5, weight: sel ? 3 : 2 });
      mk.setTooltipContent(
        `${hs.hotspot.shortName} · ${hs.depthM.toFixed(2)}m (${hs.hazard === "NONE" ? "Khô" : hs.hazard})`
      );
    });
  }, [frame, ready, selectedHotspotId]);

  function handleZoomPreset(preset: "td" | "wide") {
    setZoomPreset(preset);
    if (!mapRef.current) return;
    mapRef.current.setView(
      [FLOOD_CENTER.lat, FLOOD_CENTER.lng],
      preset === "td" ? 15 : 14
    );
  }

  return (
    <div className="relative isolate z-0 w-full h-full min-h-[340px] bg-slate-900 rounded-xl overflow-hidden border border-slate-700/80">
      <style>{`
        .htc-flood-tooltip {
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
        .htc-flood-tooltip::before { display: none !important; }
      `}</style>

      <div ref={mapElRef} className="w-full h-full z-0" />

      {!ready && !loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-sky-200 text-xs font-semibold z-20">
          Đang tải Ảnh Vệ tinh Thảo Điền – Sông Sài Gòn (Z15)...
        </div>
      )}

      {loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-amber-200 text-xs p-4 text-center z-20">
          Không tải được lớp bản đồ ({loadErr}). Anh vui lòng xem Cách 1 (3D Địa hình Ngập).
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
            onClick={() => handleZoomPreset("td")}
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors ${
              zoomPreset === "td"
                ? "bg-sky-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Cận Thảo Điền (Z15)
          </button>
          <button
            type="button"
            onClick={() => handleZoomPreset("wide")}
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors ${
              zoomPreset === "wide"
                ? "bg-sky-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Toàn khu (Z14)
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
            aria-label="Độ đậm lớp ngập lụt"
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
            {frame.displayMode === "hazard"
              ? "Phân cấp Nguy hiểm (D×V)"
              : "Độ sâu ngập (m)"}
          </span>
          <span className="text-sky-300 font-semibold">
            Triều +{frame.riverTideM.toFixed(2)} m
          </span>
        </div>
        <div
          className="h-2 rounded-sm border border-slate-600 mb-1"
          style={{
            background:
              frame.displayMode === "hazard"
                ? "linear-gradient(90deg, #14b8a6 0%, #facc15 35%, #f97316 62%, #ef4444 82%, #a823a0 100%)"
                : "linear-gradient(90deg, #38bdf8 0%, #0ea5e9 30%, #facc15 55%, #f97316 80%, #b62a2d 100%)",
          }}
        />
        <div className="flex justify-between text-[9px] text-slate-300">
          {frame.displayMode === "hazard" ? (
            <>
              <span>H1 An toàn</span>
              <span>H2</span>
              <span>H3 Xe nổi</span>
              <span>H4–H5</span>
            </>
          ) : (
            <>
              <span>&lt;0,15 m</span>
              <span>0,30 m</span>
              <span>0,65 m</span>
              <span>&gt;1,1 m</span>
            </>
          )}
        </div>
        <div className="mt-1 pt-1 border-t border-slate-800 text-[9px] text-slate-400 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-3.5 border-t-2 border-dashed border-white" />
            Ranh giới ngập &gt; 0,30 m
          </span>
          <span className="text-sky-300">
            Mưa: {Math.round(frame.rainfallMmH)} mm/h
          </span>
        </div>
      </div>
    </div>
  );
}

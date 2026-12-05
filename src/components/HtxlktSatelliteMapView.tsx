"use client";

import { useEffect, useRef, useState } from "react";
import {
  GRID_EXTENT_M,
  GRID_N,
  HTXLKT_SCENARIOS,
  SITE_CENTER,
  metersToLatLng,
  type DispersionFrame,
  type HtxlktReceptor,
} from "@/lib/htxlkt-dispersion";

interface LeafletLayer {
  addTo(map: LeafletMap): LeafletLayer;
  remove(): void;
}
interface LeafletTileLayer extends LeafletLayer {
  setZIndex(z: number): void;
}
interface LeafletImageOverlay extends LeafletLayer {
  setUrl(url: string): void;
  setOpacity(op: number): void;
}
interface LeafletCircleMarker extends LeafletLayer {
  setStyle(style: Record<string, unknown>): void;
  setTooltipContent(content: string): void;
  bindTooltip(content: string, opts?: Record<string, unknown>): LeafletCircleMarker;
  on(ev: string, fn: () => void): LeafletCircleMarker;
}
interface LeafletPolyline extends LeafletLayer {
  setLatLngs(latlngs: [number, number][]): void;
}
interface LeafletMap {
  setView(center: [number, number], zoom: number): LeafletMap;
  invalidateSize(): void;
  remove(): void;
}
interface LeafletNamespace {
  map(el: HTMLElement, opts?: Record<string, unknown>): LeafletMap;
  tileLayer(url: string, opts?: Record<string, unknown>): LeafletTileLayer;
  imageOverlay(url: string, bounds: [[number, number], [number, number]], opts?: Record<string, unknown>): LeafletImageOverlay;
  circle(center: [number, number], opts?: Record<string, unknown>): LeafletLayer;
  circleMarker(center: [number, number], opts?: Record<string, unknown>): LeafletCircleMarker;
  polyline(latlngs: [number, number][], opts?: Record<string, unknown>): LeafletPolyline;
}

declare global {
  interface Window {
    L?: LeafletNamespace;
    __htcLeafletLoader?: Promise<LeafletNamespace>;
  }
}

function loadLeaflet(): Promise<LeafletNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("SSR"));
  }
  if (window.L) return Promise.resolve(window.L);
  if (window.__htcLeafletLoader) return window.__htcLeafletLoader;

  window.__htcLeafletLoader = new Promise<LeafletNamespace>((resolve, reject) => {
    const cssId = "htc-leaflet-css";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => {
      if (window.L) resolve(window.L);
      else reject(new Error("Leaflet not found"));
    };
    script.onerror = () => reject(new Error("Failed to load Leaflet"));
    document.head.appendChild(script);
  });
  return window.__htcLeafletLoader;
}

function concColorRgba(c: number, qcvnLimit: number, isAloha: boolean): [number, number, number, number] {
  const bg = isAloha ? 10 : 30;
  const net = Math.max(0, c - bg);
  if (net < 5) return [0, 0, 0, 0];

  const ratio = c / qcvnLimit;
  if (ratio < 0.25) {
    const t = Math.min(1, net / 45);
    return [56, 189, 248, Math.round(55 + 65 * t)];
  }
  if (ratio < 0.6) {
    const t = (ratio - 0.25) / 0.35;
    return [
      Math.round(56 + (250 - 56) * t),
      Math.round(189 + (204 - 189) * t),
      Math.round(248 + (21 - 248) * t),
      Math.round(125 + 65 * t),
    ];
  }
  if (ratio < 1.0) {
    const t = (ratio - 0.6) / 0.4;
    return [
      Math.round(250 + (249 - 250) * t),
      Math.round(204 + (115 - 204) * t),
      Math.round(21 + (22 - 21) * t),
      Math.round(190 + 40 * t),
    ];
  }
  const t = Math.min(1, (ratio - 1.0) / 0.6);
  return [
    Math.round(239 - 65 * t),
    Math.round(68 - 48 * t),
    Math.round(68 - 40 * t),
    Math.round(230 + 20 * t),
  ];
}

function renderPlumeOverlayUrl(
  canvas: HTMLCanvasElement,
  gridCanvas: HTMLCanvasElement,
  gridImgData: ImageData,
  frame: DispersionFrame,
  qcvnLimit: number
): string {
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const size = canvas.width;
  ctx.clearRect(0, 0, size, size);

  const gCtx = gridCanvas.getContext("2d");
  if (gCtx) {
    const isAloha = frame.scenarioId === "aloha_leak";
    const data = gridImgData.data;
    for (let i = 0; i < GRID_N * GRID_N; i++) {
      const [r, g, b, a] = concColorRgba(frame.grid[i], qcvnLimit, isAloha);
      const off = i * 4;
      data[off] = r;
      data[off + 1] = g;
      data[off + 2] = b;
      data[off + 3] = a;
    }
    gCtx.putImageData(gridImgData, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(gridCanvas, 0, 0, size, size);
    ctx.restore();
  }

  if (frame.alohaRadii) {
    const pxPerM = size / (GRID_EXTENT_M * 2);
    const rings = [
      { r: frame.alohaRadii.aegl1M, color: "#facc15", lbl: "AEGL-1" },
      { r: frame.alohaRadii.aegl2M, color: "#fb923c", lbl: "AEGL-2" },
      { r: frame.alohaRadii.aegl3M, color: "#ef4444", lbl: "AEGL-3" },
    ];
    rings.forEach((rg) => {
      const rPx = rg.r * pxPerM;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, rPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw crisp pill badge at top of each ring so AEGL-1/2/3 never overlap
      const lx = size * 0.5;
      const ly = Math.max(12, size * 0.5 - rPx);
      ctx.font = "bold 9.5px 'Segoe UI', Arial, sans-serif";
      const tw = ctx.measureText(rg.lbl).width;
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(lx - tw * 0.5 - 5, ly - 7, tw + 10, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(rg.lbl, lx - tw * 0.5, ly + 3.5);
    });
  }

  return canvas.toDataURL("image/png");
}

interface HtxlktSatelliteMapViewProps {
  frame: DispersionFrame;
  selectedReceptorId: HtxlktReceptor["id"] | null;
  onSelectReceptor: (id: HtxlktReceptor["id"]) => void;
}

export default function HtxlktSatelliteMapView({
  frame,
  selectedReceptorId,
  onSelectReceptor,
}: HtxlktSatelliteMapViewProps) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapObjRef = useRef<LeafletMap | null>(null);
  const satLayerRef = useRef<LeafletTileLayer | null>(null);
  const labelsLayerRef = useRef<LeafletTileLayer | null>(null);
  const streetLayerRef = useRef<LeafletTileLayer | null>(null);
  const overlayRef = useRef<LeafletImageOverlay | null>(null);
  const windLineRef = useRef<LeafletPolyline | null>(null);
  const receptorMarkersRef = useRef<Map<string, LeafletCircleMarker>>(new Map());
  const plumeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridImgDataRef = useRef<ImageData | null>(null);
  const lastOverlayMsRef = useRef(0);
  const lastStateKeyRef = useRef("");
  const onSelectRef = useRef(onSelectReceptor);

  const [basemap, setBasemap] = useState<"satellite" | "street">("satellite");
  const [showPlaceLabels, setShowPlaceLabels] = useState(false);
  const [opacity, setOpacity] = useState(0.78);
  const [ready, setReady] = useState(false);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelectReceptor;
  }, [onSelectReceptor]);

  useEffect(() => {
    const el = mapElRef.current;
    if (!el) return;

    let disposed = false;
    let ro: ResizeObserver | null = null;

    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 240;
    plumeCanvasRef.current = canvas;

    const gridCanvas = document.createElement("canvas");
    gridCanvas.width = GRID_N;
    gridCanvas.height = GRID_N;
    gridCanvasRef.current = gridCanvas;
    const gCtx = gridCanvas.getContext("2d");
    gridImgDataRef.current = gCtx
      ? gCtx.createImageData(GRID_N, GRID_N)
      : null;

    loadLeaflet()
      .then((L) => {
        if (disposed || !el) return;

        const map = L.map(el, {
          center: [SITE_CENTER.lat, SITE_CENTER.lng],
          zoom: 15,
          zoomControl: true,
        });
        mapObjRef.current = map;

        const satLayer = L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          { maxZoom: 19, attribution: "Esri World Imagery" }
        );
        const labelsLayer = L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          { maxZoom: 19 }
        );
        const streetLayer = L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          { maxZoom: 19, attribution: "OpenStreetMap" }
        );

        satLayer.addTo(map);
        satLayerRef.current = satLayer;
        labelsLayerRef.current = labelsLayer;
        streetLayerRef.current = streetLayer;

        // 500m & 1000m distance rings
        [500, 1000].forEach((rM) => {
          L.circle([SITE_CENTER.lat, SITE_CENTER.lng], {
            radius: rM,
            color: "#7dd3fc",
            weight: 1.2,
            dashArray: "5 5",
            fill: false,
          }).addTo(map);
        });

        // Georeferenced AERMOD Heatmap Overlay
        const sw = metersToLatLng(-GRID_EXTENT_M, -GRID_EXTENT_M);
        const ne = metersToLatLng(GRID_EXTENT_M, GRID_EXTENT_M);
        const initScen =
          HTXLKT_SCENARIOS.find((s) => s.id === frame.scenarioId) ??
          HTXLKT_SCENARIOS[0];
        const initUrl = gridImgDataRef.current
          ? renderPlumeOverlayUrl(
              canvas,
              gridCanvas,
              gridImgDataRef.current,
              frame,
              initScen.qcvnLimit
            )
          : "";
        const overlay = L.imageOverlay(initUrl, [sw, ne], {
          opacity: 0.78,
          interactive: false,
        });
        overlay.addTo(map);
        overlayRef.current = overlay;

        // Wind direction vector line from stack
        const windEnd = metersToLatLng(
          Math.sin((frame.met.windToDeg * Math.PI) / 180) * 750,
          Math.cos((frame.met.windToDeg * Math.PI) / 180) * 750
        );
        const windLine = L.polyline(
          [[SITE_CENTER.lat, SITE_CENTER.lng], windEnd],
          { color: "#38bdf8", weight: 2.5, dashArray: "6 5" }
        );
        windLine.addTo(map);
        windLineRef.current = windLine;

        // Stack Marker
        L.circleMarker([SITE_CENTER.lat, SITE_CENTER.lng], {
          radius: 7,
          color: "#ffffff",
          weight: 2,
          fillColor: "#f97316",
          fillOpacity: 1,
        })
          .bindTooltip("Ống khói HTXLKT", {
            permanent: false,
            className: "htc-map-tooltip",
          })
          .addTo(map);

        // Sensitive Receptor Markers with smart non-overlapping directions
        const dirMap: Record<HtxlktReceptor["id"], string> = {
          R1: "right",
          R2: "left",
          R3: "bottom",
        };
        const markerMap = new Map<string, LeafletCircleMarker>();
        frame.receptors.forEach((rec) => {
          const pos = metersToLatLng(rec.receptor.x, rec.receptor.y);
          const mk = L.circleMarker(pos, {
            radius: 8,
            color: "#ffffff",
            weight: 2,
            fillColor: "#22c55e",
            fillOpacity: 0.95,
          })
            .bindTooltip(
              `${rec.receptor.shortName} · ${rec.conc.toFixed(0)}`,
              {
                permanent: true,
                direction: dirMap[rec.receptor.id] ?? "top",
                offset: [0, 0],
                className: "htc-map-tooltip",
              }
            )
            .on("click", () => onSelectRef.current(rec.receptor.id));
          mk.addTo(map);
          markerMap.set(rec.receptor.id, mk);
        });
        receptorMarkersRef.current = markerMap;

        ro = new ResizeObserver(() => {
          map.invalidateSize();
        });
        ro.observe(el);

        setReady(true);
      })
      .catch((err) => {
        if (!disposed) {
          setLoadErr(err instanceof Error ? err.message : "Lỗi tải bản đồ GIS");
        }
      });

    return () => {
      disposed = true;
      if (ro) ro.disconnect();
      if (mapObjRef.current) {
        mapObjRef.current.remove();
        mapObjRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch basemap & optional place labels
  useEffect(() => {
    const map = mapObjRef.current;
    if (!map || !ready) return;
    if (basemap === "satellite") {
      streetLayerRef.current?.remove();
      satLayerRef.current?.addTo(map);
      if (showPlaceLabels) labelsLayerRef.current?.addTo(map);
      else labelsLayerRef.current?.remove();
    } else {
      satLayerRef.current?.remove();
      labelsLayerRef.current?.remove();
      streetLayerRef.current?.addTo(map);
    }
  }, [basemap, showPlaceLabels, ready]);

  // Update overlay opacity
  useEffect(() => {
    overlayRef.current?.setOpacity(opacity);
  }, [opacity]);

  // Update live AERMOD grid overlay, wind vector, and receptor markers on each frame
  useEffect(() => {
    if (
      !ready ||
      !plumeCanvasRef.current ||
      !gridCanvasRef.current ||
      !gridImgDataRef.current ||
      !overlayRef.current
    )
      return;

    const stateKey = `${frame.scenarioId}|${selectedReceptorId ?? ""}`;
    const now = performance.now();
    const forceUpdate = stateKey !== lastStateKeyRef.current;
    if (!forceUpdate && now - lastOverlayMsRef.current < 110) {
      return;
    }
    lastStateKeyRef.current = stateKey;
    lastOverlayMsRef.current = now;

    const scen =
      HTXLKT_SCENARIOS.find((s) => s.id === frame.scenarioId) ??
      HTXLKT_SCENARIOS[0];
    const url = renderPlumeOverlayUrl(
      plumeCanvasRef.current,
      gridCanvasRef.current,
      gridImgDataRef.current,
      frame,
      scen.qcvnLimit
    );
    overlayRef.current.setUrl(url);

    const windEnd = metersToLatLng(
      Math.sin((frame.met.windToDeg * Math.PI) / 180) * 750,
      Math.cos((frame.met.windToDeg * Math.PI) / 180) * 750
    );
    windLineRef.current?.setLatLngs([[SITE_CENTER.lat, SITE_CENTER.lng], windEnd]);

    frame.receptors.forEach((rec) => {
      const mk = receptorMarkersRef.current.get(rec.receptor.id);
      if (!mk) return;
      const fill =
        rec.status === "VUOT"
          ? "#ef4444"
          : rec.status === "CANH_BAO"
          ? "#f59e0b"
          : "#22c55e";
      const isSelected = selectedReceptorId === rec.receptor.id;
      mk.setStyle({
        fillColor: fill,
        radius: isSelected ? 10 : 8,
        weight: isSelected ? 3 : 2,
      });
      mk.setTooltipContent(
        `${rec.receptor.shortName} · ${rec.conc.toFixed(0)}`
      );
    });
  }, [frame, ready, selectedReceptorId]);

  return (
    <div className="relative isolate z-0 w-full h-full min-h-[340px] bg-slate-900 rounded-xl overflow-hidden border border-slate-700/80">
      <style>{`
        .htc-map-tooltip {
          background: rgba(15, 23, 42, 0.9) !important;
          color: #f8fafc !important;
          border: 1px solid rgba(148, 163, 184, 0.45) !important;
          border-radius: 6px !important;
          padding: 2px 6px !important;
          font-size: 10px !important;
          font-weight: 700 !important;
          box-shadow: 0 2px 6px rgba(0,0,0,0.4) !important;
          white-space: nowrap !important;
        }
        .htc-map-tooltip::before {
          display: none !important;
        }
      `}</style>

      <div ref={mapElRef} className="w-full h-full z-0" />

      {!ready && !loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-sky-200 text-xs font-semibold z-20">
          Đang tải Bản đồ Vệ tinh &amp; Lưới nồng độ AERMOD...
        </div>
      )}

      {loadErr && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-amber-200 text-xs p-4 text-center z-20">
          Không tải được lớp nền bản đồ trực tuyến ({loadErr}). Anh vui lòng dùng Cách 1 (3D Cột khói WebGL) hoạt động offline 100%.
        </div>
      )}

      {/* Top-right Map Controls (Basemap, Labels & Opacity) */}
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
              onClick={() => setShowPlaceLabels((v) => !v)}
              className={`px-2 py-1 rounded text-[11px] font-bold transition-colors ${
                showPlaceLabels
                  ? "bg-sky-600 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Nhãn nền
            </button>
          )}
        </div>

        <div className="bg-slate-950/88 border border-slate-700 px-2.5 py-1 rounded-lg backdrop-blur-sm text-[10.5px] text-slate-200 flex items-center gap-2">
          <span>Độ đậm:</span>
          <input
            type="range"
            min={20}
            max={95}
            value={Math.round(opacity * 100)}
            onChange={(e) => setOpacity(Number(e.target.value) / 100)}
            aria-label="Độ đậm lớp mô phỏng khí thải"
            className="w-16 accent-sky-400 cursor-pointer"
          />
          <span className="font-mono w-7 text-right">{Math.round(opacity * 100)}%</span>
        </div>
      </div>

      {/* Bottom-left Wind Arrow & Color Scale Legend */}
      <div className="absolute bottom-2.5 left-2.5 z-[500] bg-slate-950/88 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-[10px] text-slate-200 backdrop-blur-sm max-w-[265px]">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="font-bold text-white">Nồng độ GLC (µg/m³)</span>
          <span className="text-sky-300 font-semibold">
            Gió {frame.met.windDirLabel} {frame.met.windSpeedMs.toFixed(1)} m/s
          </span>
        </div>
        <div
          className="h-2 rounded-sm border border-slate-600 mb-1"
          style={{
            background:
              "linear-gradient(90deg, #38bdf8 0%, #facc15 35%, #f97316 68%, #ef4444 100%)",
          }}
        />
        <div className="flex justify-between text-[9px] text-slate-400">
          <span>Nền 30</span>
          <span>50% (175)</span>
          <span>100% (350)</span>
          <span>&gt; 500</span>
        </div>
      </div>
    </div>
  );
}

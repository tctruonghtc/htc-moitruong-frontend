"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  CheckCircle2,
  CloudRain,
  Columns2,
  Droplets,
  Layers,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import Flood3dTerrainView from "@/components/Flood3dTerrainView";
import FloodSatelliteMapView from "@/components/FloodSatelliteMapView";
import { attachNavPauseListener, isNavPaused } from "@/lib/nav-pause";
import {
  FLOOD_SCENARIOS,
  computeFlood12hCurves,
  evaluateFloodFrame,
  getDefaultFloodParams,
  type FloodDisplayMode,
  type FloodExpertParams,
  type FloodHotspot,
  type FloodScenarioId,
} from "@/lib/flood-dispersion";

type ViewMode = "3d" | "map" | "split";
type ChartTab = "12h" | "hazard";

export default function FloodCompareStudio() {
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [chartTab, setChartTab] = useState<ChartTab>("12h");
  const [scenarioId, setScenarioId] =
    useState<FloodScenarioId>("rain_50yr_tide");
  const [displayMode, setDisplayMode] = useState<FloodDisplayMode>("depth");
  const [params, setParams] = useState<FloodExpertParams>(() =>
    getDefaultFloodParams("rain_50yr_tide")
  );
  const [showExpertDrawer, setShowExpertDrawer] = useState<boolean>(false);
  const [hour, setHour] = useState<number>(3.2);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2 | 4>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedHotspotId, setSelectedHotspotId] =
    useState<FloodHotspot["id"]>("P1");

  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    let tid: number | null = null;
    try {
      const p = new URLSearchParams(window.location.search);
      const scParam = p.get("sc") as FloodScenarioId | null;
      const modeParam = p.get("mode") as ViewMode | null;
      const visParam = p.get("vis") as FloodDisplayMode | null;
      const hParam = p.get("h");
      const fsParam = p.get("fs");
      const expertParam = p.get("expert");
      const playParam = p.get("play");

      const validSc =
        scParam && FLOOD_SCENARIOS.some((s) => s.id === scParam)
          ? scParam
          : null;
      const validVis =
        visParam === "depth" || visParam === "hazard" ? visParam : null;

      if (
        validSc ||
        modeParam ||
        validVis ||
        hParam !== null ||
        fsParam === "1" ||
        expertParam === "1" ||
        playParam === "0"
      ) {
        tid = window.setTimeout(() => {
          const targetSc = validSc ?? "rain_50yr_tide";
          if (validSc) {
            setScenarioId(targetSc);
            setParams(getDefaultFloodParams(targetSc));
          }
          if (validVis) setDisplayMode(validVis);
          if (
            modeParam &&
            (modeParam === "3d" || modeParam === "map" || modeParam === "split")
          ) {
            setViewMode(modeParam);
          }
          if (fsParam === "1") setIsFullscreen(true);
          if (expertParam === "1") setShowExpertDrawer(true);
          if (playParam === "0") setIsPlaying(false);
          if (hParam !== null) {
            const parsedH = Number(hParam);
            if (Number.isFinite(parsedH) && parsedH >= 0 && parsedH <= 12) {
              setHour(parsedH);
            }
          }
        }, 0);
      }
    } catch {
      // ignore
    }
    return () => {
      if (tid !== null) window.clearTimeout(tid);
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen]);

  useEffect(() => {
    if (!isPlaying) {
      lastTickRef.current = null;
      return;
    }
    attachNavPauseListener();
    let rafId = 0;
    const step = (now: number) => {
      if ((typeof document !== "undefined" && document.hidden) || isNavPaused()) {
        lastTickRef.current = null;
        rafId = requestAnimationFrame(step);
        return;
      }
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      } else {
        const dt = (now - lastTickRef.current) / 1000;
        if (dt >= 0.085) {
          const stepDt = Math.min(0.18, dt);
          lastTickRef.current = now;
          startTransition(() => {
            setHour((prev) => {
              const next = prev + stepDt * 0.65 * speed;
              return next >= 12 ? 0 : next;
            });
          });
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed]);

  const scenario =
    FLOOD_SCENARIOS.find((s) => s.id === scenarioId) ?? FLOOD_SCENARIOS[0];

  const frame = useMemo(
    () => evaluateFloodFrame(scenarioId, hour, displayMode, params),
    [scenarioId, hour, displayMode, params]
  );

  const curves = useMemo(
    () => computeFlood12hCurves(scenarioId, params),
    [scenarioId, params]
  );

  const selectedHotspot =
    frame.hotspots.find((h) => h.hotspot.id === selectedHotspotId) ??
    frame.hotspots[0];

  const selectedCurve =
    selectedHotspotId === "P1"
      ? curves.p1Depth
      : selectedHotspotId === "P2"
      ? curves.p2Depth
      : curves.p3Depth;

  const defParams = useMemo(
    () => getDefaultFloodParams(scenarioId),
    [scenarioId]
  );
  const isCustomParams =
    params.rainfallTotalMm !== defParams.rainfallTotalMm ||
    Math.abs(params.peakTideM - defParams.peakTideM) > 0.01 ||
    Math.abs(params.runoffCoeff - defParams.runoffCoeff) > 0.01 ||
    Math.abs(params.retentionHa - defParams.retentionHa) > 0.05 ||
    Math.abs(params.pumpCapacityM3s - defParams.pumpCapacityM3s) > 0.1;

  const overallExceed = frame.maxDepthM > 0.3 || frame.areaOver30Ha > 0;
  const overallWarn = !overallExceed && frame.maxDepthM > 0.15;

  function selectScenario(id: FloodScenarioId) {
    setScenarioId(id);
    setParams(getDefaultFloodParams(id));
    setHour(id === "climate_2050" ? 3.8 : 3.2);
    setIsPlaying(true);
  }

  function renderChart(dark: boolean) {
    if (chartTab === "hazard") {
      const items = [
        {
          lbl: "H1 · An toàn (<0,2m)",
          ha: frame.hazardBreakdown.h1Ha,
          cls: "bg-teal-500",
        },
        {
          lbl: "H2 · Cẩn trọng xe gầm thấp",
          ha: frame.hazardBreakdown.h2Ha,
          cls: "bg-yellow-400",
        },
        {
          lbl: "H3 · Nguy hiểm ô tô con",
          ha: frame.hazardBreakdown.h3Ha,
          cls: "bg-orange-500",
        },
        {
          lbl: "H4 · Nguy hiểm cao (>0,7m)",
          ha: frame.hazardBreakdown.h4Ha,
          cls: "bg-rose-500",
        },
        {
          lbl: "H5 · Cực kỳ nguy hiểm",
          ha: frame.hazardBreakdown.h5Ha,
          cls: "bg-fuchsia-600",
        },
      ];
      const maxHa = Math.max(25, ...items.map((x) => x.ha));

      return (
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[10.5px]">
              <button
                type="button"
                onClick={() => setChartTab("12h")}
                className="px-2 py-0.5 rounded text-slate-300 hover:text-white font-semibold"
              >
                Mưa &amp; Ngập 12h
              </button>
              <button
                type="button"
                onClick={() => setChartTab("hazard")}
                className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold"
              >
                Phân cấp Nguy hiểm H1–H5
              </button>
            </div>
            <span
              className={`text-[11px] font-mono font-bold ${
                dark ? "text-sky-300" : "text-brand-700"
              }`}
            >
              {frame.timeLabel}
            </span>
          </div>

          <div
            className={`rounded-xl border p-3 space-y-2 ${
              dark
                ? "bg-slate-950 border-slate-800"
                : "bg-slate-50 border-slate-200"
            }`}
          >
            {items.map((it) => (
              <div key={it.lbl} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span
                    className={`font-semibold ${
                      dark ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    {it.lbl}
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      dark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {it.ha.toFixed(1)} ha
                  </span>
                </div>
                <div
                  className={`h-2 rounded-full overflow-hidden ${
                    dark ? "bg-slate-800" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`h-full ${it.cls} transition-all duration-150`}
                    style={{ width: `${Math.min(100, (it.ha / maxHa) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 12h Hyetograph (inverted rain bars from top) + Hydrograph depth curves
    const cw = 440;
    const ch = 152;
    const padL = 36;
    const padR = 12;
    const padT = 10;
    const padB = 22;
    const iw = cw - padL - padR;
    const ih = ch - padT - padB;

    const dMax = Math.max(0.6, ...curves.maxDepthM, 1.55);
    const rainMax = Math.max(160, ...curves.rainMmH);
    const toX = (h: number) => padL + (h / 12) * iw;
    const toYDepth = (d: number) =>
      padT + ih - (Math.min(dMax, d) / dMax) * ih * 0.72;
    const rainBarH = (r: number) => (Math.min(rainMax, r) / rainMax) * ih * 0.3;

    const maxPath = curves.maxDepthM
      .map(
        (d, i) =>
          `${i === 0 ? "M" : "L"} ${toX(curves.hours[i]).toFixed(1)} ${toYDepth(
            d
          ).toFixed(1)}`
      )
      .join(" ");
    const hsPath = selectedCurve
      .map(
        (d, i) =>
          `${i === 0 ? "M" : "L"} ${toX(curves.hours[i]).toFixed(1)} ${toYDepth(
            d
          ).toFixed(1)}`
      )
      .join(" ");

    const limY = toYDepth(0.3);
    const playheadX = toX(frame.hour);

    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[10.5px]">
            <button
              type="button"
              onClick={() => setChartTab("12h")}
              className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold"
            >
              Mưa &amp; Ngập 12h
            </button>
            <button
              type="button"
              onClick={() => setChartTab("hazard")}
              className="px-2 py-0.5 rounded text-slate-300 hover:text-white font-semibold"
            >
              Phân cấp Nguy hiểm H1–H5
            </button>
          </div>
          <span
            className={`text-[11px] font-mono font-bold ${
              dark ? "text-sky-300" : "text-brand-700"
            }`}
          >
            {frame.timeLabel}
          </span>
        </div>

        <svg
          viewBox={`0 0 ${cw} ${ch}`}
          className={`w-full h-auto cursor-pointer select-none rounded-xl border ${
            dark
              ? "bg-slate-950 border-slate-800"
              : "bg-slate-50 border-slate-200"
          }`}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const rx = ((e.clientX - rect.left) / rect.width) * cw;
            const clickedH = Math.max(0, Math.min(12, ((rx - padL) / iw) * 12));
            setIsPlaying(false);
            setHour(clickedH);
          }}
        >
          {/* Inverted Rainfall Hyetograph Bars from top */}
          {curves.rainMmH.map((r, i) => {
            const bh = rainBarH(r);
            if (bh < 0.5) return null;
            return (
              <rect
                key={i}
                x={toX(curves.hours[i]) - 5}
                y={padT}
                width={10}
                height={bh}
                rx={1.5}
                fill={dark ? "rgba(56,189,248,0.35)" : "rgba(14,165,233,0.28)"}
              />
            );
          })}

          {[0, 0.5, 1].map((f) => {
            const y = padT + ih - f * ih * 0.72;
            return (
              <g key={f}>
                <line
                  x1={padL}
                  y1={y}
                  x2={cw - padR}
                  y2={y}
                  stroke={dark ? "#1e293b" : "#e2e8f0"}
                  strokeDasharray="3 3"
                />
                <text
                  x={4}
                  y={y + 3}
                  fontSize="9"
                  fill={dark ? "#94a3b8" : "#64748b"}
                >
                  {(dMax * f).toFixed(1)}m
                </text>
              </g>
            );
          })}

          <line
            x1={padL}
            y1={limY}
            x2={cw - padR}
            y2={limY}
            stroke="#ef4444"
            strokeWidth="1.5"
            strokeDasharray="5 3"
          />
          <text
            x={cw - padR - 4}
            y={limY - 4}
            textAnchor="end"
            fontSize="8.5"
            fontWeight="700"
            fill="#f87171"
          >
            Ngưỡng giao thông (0,30 m)
          </text>

          <path d={maxPath} fill="none" stroke="#38bdf8" strokeWidth="2.2" />
          <path d={hsPath} fill="none" stroke="#22c55e" strokeWidth="2.2" />

          <line
            x1={playheadX}
            y1={padT}
            x2={playheadX}
            y2={padT + ih}
            stroke={dark ? "#f8fafc" : "#0f172a"}
            strokeWidth="1.4"
          />
          <circle
            cx={playheadX}
            cy={toYDepth(frame.maxDepthM)}
            r="3.8"
            fill="#38bdf8"
            stroke="#fff"
            strokeWidth="1.3"
          />
          <circle
            cx={playheadX}
            cy={toYDepth(selectedHotspot.depthM)}
            r="3.8"
            fill="#22c55e"
            stroke="#fff"
            strokeWidth="1.3"
          />

          {[0, 3, 6, 9, 12].map((hh) => (
            <text
              key={hh}
              x={toX(hh)}
              y={ch - 6}
              textAnchor="middle"
              fontSize="9.5"
              fill={dark ? "#94a3b8" : "#64748b"}
            >
              {String(hh).padStart(2, "0")}h
            </text>
          ))}
        </svg>

        <div
          className={`flex flex-wrap items-center gap-3 text-[10.5px] mt-1.5 ${
            dark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2 bg-sky-400/50 inline-block rounded-sm" /> Mưa (mm/h)
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-sky-400 inline-block" /> Đỉnh ngập
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-emerald-500 inline-block" />{" "}
            {selectedHotspot.hotspot.shortName}
          </span>
        </div>
      </div>
    );
  }

  function renderHotspotsList(dark: boolean) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-xs font-bold flex items-center gap-1.5 ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            <Droplets className="w-3.5 h-3.5 text-brand-500 shrink-0" />
            {dark
              ? "3 Điểm Ngập Trọng yếu (Nhấp xem)"
              : "3 Trục Đường Trọng yếu Thảo Điền (Nhấp xem biểu đồ)"}
          </span>
          <span
            className={`text-[10.5px] shrink-0 ${
              dark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Triều +{frame.riverTideM.toFixed(2)} m
          </span>
        </div>

        <div className="space-y-1.5">
          {frame.hotspots.map((r) => {
            const selected = r.hotspot.id === selectedHotspotId;
            const pct = Math.min(100, (r.depthM / 1.2) * 100);
            const barColor =
              r.status === "VUOT"
                ? "bg-rose-500"
                : r.status === "CANH_BAO"
                ? "bg-amber-500"
                : "bg-emerald-500";
            const badgeCls =
              r.status === "VUOT"
                ? "bg-rose-600 text-white"
                : r.status === "CANH_BAO"
                ? "bg-amber-500 text-slate-950"
                : "bg-emerald-600 text-white";
            return (
              <button
                key={r.hotspot.id}
                type="button"
                onClick={() => setSelectedHotspotId(r.hotspot.id)}
                className={`w-full p-2.5 rounded-xl border text-left transition-all ${
                  dark
                    ? selected
                      ? "bg-slate-800 border-brand-400"
                      : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                    : selected
                    ? "bg-brand-50/70 border-brand-500"
                    : "bg-slate-50 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-xs font-bold truncate ${
                      dark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {r.hotspot.name}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-xs font-extrabold ${
                        dark ? "text-sky-300" : "text-slate-900"
                      }`}
                    >
                      {r.depthM.toFixed(2)}m · V={r.velMs.toFixed(2)}m/s
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold ${badgeCls}`}
                    >
                      {r.hazard === "NONE" ? "KHÔ" : r.hazard}
                    </span>
                  </div>
                </div>
                <div
                  className={`h-1.5 rounded-full overflow-hidden ${
                    dark ? "bg-slate-800" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`h-full ${barColor} transition-all duration-150`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function renderDisplayAndExpertRow() {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 mr-0.5">
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            Lớp phân tích 2D:
          </span>
          {(
            [
              { id: "depth" as const, lbl: "Độ sâu Ngập D (m)" },
              { id: "hazard" as const, lbl: "Nguy hiểm H1–H6 (D×V)" },
            ] as const
          ).map((dm) => {
            const active = displayMode === dm.id;
            return (
              <button
                key={dm.id}
                type="button"
                onClick={() => setDisplayMode(dm.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  active
                    ? "bg-sky-600 text-white ring-1 ring-sky-400 shadow"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
              >
                {dm.lbl}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowExpertDrawer((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all ${
            showExpertDrawer
              ? "bg-amber-500 text-slate-950 border-amber-300 shadow"
              : "bg-slate-800 text-slate-200 border-slate-700 hover:border-slate-500"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Tham số Ngập lụt 2D (Mưa, Triều, LID, Hồ, Bơm)</span>
          {isCustomParams && !showExpertDrawer && (
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          )}
        </button>
      </div>
    );
  }

  function renderExpertDrawer() {
    if (!showExpertDrawer) return null;
    return (
      <div className="bg-slate-950/92 border border-slate-700/80 rounded-xl p-3 space-y-2.5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-800">
          <div className="text-[11px] text-slate-300">
            <b className="text-sky-300">
              Hiệu chỉnh Thủy văn &amp; Giải pháp Thoát nước 2D (HEC-RAS / SWMM)
            </b>
            {" · "}
            <span>
              Tổng lượng mưa:{" "}
              <b className="text-amber-300">
                {Math.round(frame.rainfallCumMm)} / {params.rainfallTotalMm} mm
              </b>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setParams(getDefaultFloodParams(scenarioId))}
            className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[10.5px] font-bold text-slate-200 border border-slate-700"
          >
            Đặt lại mặc định
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-[11px]">
          {/* 1. Rainfall */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">Tổng mưa 3h</span>
              <span className="font-mono font-bold text-sky-300">
                {params.rainfallTotalMm} mm
              </span>
            </div>
            <input
              type="range"
              min={60}
              max={260}
              step={5}
              value={params.rainfallTotalMm}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  rainfallTotalMm: Number(e.target.value),
                }))
              }
              aria-label="Tổng lượng mưa 3 giờ"
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>60 mm</span>
              <span>260 mm</span>
            </div>
          </div>

          {/* 2. Peak Tide */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">Đỉnh Triều SG</span>
              <span className="font-mono font-bold text-sky-300">
                +{params.peakTideM.toFixed(2)} m
              </span>
            </div>
            <input
              type="range"
              min={0.8}
              max={2.2}
              step={0.05}
              value={params.peakTideM}
              onChange={(e) =>
                setParams((p) => ({ ...p, peakTideM: Number(e.target.value) }))
              }
              aria-label="Đỉnh triều sông Sài Gòn"
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>+0,80 m</span>
              <span>+2,20 m</span>
            </div>
          </div>

          {/* 3. Runoff Coeff (LID) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">Bề mặt thấm LID</span>
              <span className="font-mono font-bold text-emerald-300">
                C = {params.runoffCoeff.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.45}
              max={0.92}
              step={0.02}
              value={params.runoffCoeff}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  runoffCoeff: Number(e.target.value),
                }))
              }
              aria-label="Hệ số dòng chảy C (bề mặt thấm LID)"
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>0,45 (Thấm LID)</span>
              <span>0,92 (Bê tông)</span>
            </div>
          </div>

          {/* 4. Retention Pond */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">Hồ Điều hòa</span>
              <span className="font-mono font-bold text-emerald-300">
                {params.retentionHa.toFixed(1)} ha
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={5}
              step={0.2}
              value={params.retentionHa}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  retentionHa: Number(e.target.value),
                }))
              }
              aria-label="Diện tích hồ điều hòa"
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>0 ha</span>
              <span>5,0 ha</span>
            </div>
          </div>

          {/* 5. Forced Pump */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">Trạm bơm cưỡng bức</span>
              <span className="font-mono font-bold text-amber-300">
                {params.pumpCapacityM3s.toFixed(1)} m³/s
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={8}
              step={0.5}
              value={params.pumpCapacityM3s}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  pumpCapacityM3s: Number(e.target.value),
                }))
              }
              aria-label="Công suất trạm bơm cưỡng bức"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>Tự chảy</span>
              <span>8,0 m³/s</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderTransportBar(compact: boolean) {
    return (
      <div
        className={`bg-slate-950/90 border border-slate-800 rounded-xl ${
          compact ? "px-3 py-2" : "p-3"
        } flex flex-col gap-2 text-white`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-xs font-bold transition-colors"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" /> Tạm dừng
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" /> Chạy 12h
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setHour(0);
              setIsPlaying(true);
            }}
            title="Đặt lại 00:00"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <div className="flex-1 min-w-[160px] flex items-center gap-2.5">
            <span className="font-mono text-sm font-extrabold text-sky-300 w-14">
              {frame.timeLabel}
            </span>
            <input
              type="range"
              min={0}
              max={12}
              step={0.05}
              value={frame.hour}
              onChange={(e) => {
                setIsPlaying(false);
                setHour(Number(e.target.value));
              }}
              aria-label="Thanh thời gian 12 giờ diễn biến ngập"
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg">
            {([0.5, 1, 2, 4] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`px-2 py-1 rounded text-[11px] font-bold transition-colors ${
                  speed === sp
                    ? "bg-sky-500 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 font-semibold">Mốc trận mưa:</span>
            {[
              { h: 1.35, lbl: "01:20 Đỉnh mưa" },
              { h: 3.2, lbl: "03:15 Đỉnh ngập + Triều" },
              { h: 6.0, lbl: "06:00 Bắt đầu rút" },
              { h: 10.0, lbl: "10:00 Tiêu thoát" },
            ].map((jp) => (
              <button
                key={jp.h}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setHour(jp.h);
                }}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                {jp.lbl}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-slate-300">
            <span className="inline-flex items-center gap-1">
              <CloudRain className="w-3.5 h-3.5 text-sky-400" />
              Cường độ mưa: <b className="text-white">{Math.round(frame.rainfallMmH)} mm/h</b>
            </span>
            <span>
              Triều Sài Gòn: <b className="text-white">+{frame.riverTideM.toFixed(2)} m</b>
            </span>
          </div>
        </div>
      </div>
    );
  }

  function renderKpiStrip() {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div
          className={`rounded-xl px-3 py-1.5 border ${
            overallExceed
              ? "bg-rose-950/70 border-rose-500/60 text-rose-200"
              : overallWarn
              ? "bg-amber-950/70 border-amber-500/60 text-amber-200"
              : "bg-slate-950/80 border-slate-700/80 text-white"
          }`}
        >
          <div className="text-[10px] text-slate-400">Độ sâu cực đại</div>
          <div className="text-sm font-extrabold">
            {frame.maxDepthM.toFixed(2)}{" "}
            <span className="text-[10px] font-normal">m</span>
          </div>
        </div>

        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">Diện tích &gt; 0,30 m</div>
          <div
            className={`text-sm font-extrabold ${
              frame.areaOver30Ha > 10
                ? "text-rose-400"
                : frame.areaOver30Ha > 0
                ? "text-amber-300"
                : "text-emerald-400"
            }`}
          >
            {frame.areaOver30Ha.toFixed(1)}{" "}
            <span className="text-[10px] font-normal text-slate-300">ha</span>
          </div>
        </div>

        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">Cấp Nguy hiểm</div>
          <div
            className={`text-sm font-extrabold ${
              frame.worstHazard === "H4" || frame.worstHazard === "H5"
                ? "text-rose-400"
                : frame.worstHazard === "H3"
                ? "text-amber-400"
                : "text-emerald-400"
            }`}
          >
            {frame.worstHazard === "NONE" ? "An toàn" : frame.worstHazard}
            <span className="text-[10px] font-normal text-slate-300">
              {" "}
              · Vmax {frame.maxVelMs.toFixed(2)} m/s
            </span>
          </div>
        </div>

        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">Mưa &amp; Triều SG</div>
          <div className="text-xs font-extrabold text-sky-300 truncate pt-0.5">
            {Math.round(frame.rainfallMmH)} mm/h · +{frame.riverTideM.toFixed(2)}m
          </div>
        </div>
      </div>
    );
  }

  function renderModeButtons(dark: boolean) {
    return (
      <div
        className={`flex flex-wrap items-center gap-1 p-1 rounded-xl ${
          dark ? "bg-slate-800" : "bg-slate-100"
        }`}
      >
        {(
          [
            {
              id: "3d" as const,
              icon: Box,
              lbl: "Cách 1 · 3D Địa hình Ngập",
              activeCls: "bg-brand-600 text-white shadow",
            },
            {
              id: "map" as const,
              icon: MapIcon,
              lbl: "Cách 2 · Vệ tinh Thảo Điền",
              activeCls: "bg-accent-600 text-white shadow",
            },
            {
              id: "split" as const,
              icon: Columns2,
              lbl: "Cách 3 · Song song",
              activeCls: dark
                ? "bg-emerald-600 text-white shadow"
                : "bg-slate-900 text-white shadow",
            },
          ]
        ).map((m) => {
          const Icon = m.icon;
          const active = viewMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                active
                  ? m.activeCls
                  : dark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-700 hover:bg-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {m.lbl}
            </button>
          );
        })}
      </div>
    );
  }

  function renderScenarioPills() {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {FLOOD_SCENARIOS.map((sc) => {
          const active = sc.id === scenarioId;
          const dot =
            sc.id === "rain_10yr" || sc.id === "htc_mitigation"
              ? "bg-emerald-400"
              : sc.id === "rain_50yr_tide"
              ? "bg-amber-400"
              : "bg-rose-400";
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => selectScenario(sc.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                active
                  ? "bg-brand-600 text-white ring-1 ring-brand-400 shadow"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${dot}`} />
              <span>{sc.shortName}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-950 text-white p-2.5 sm:p-3 flex flex-col gap-2 overflow-hidden">
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 flex flex-col gap-1.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="shrink-0">
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-brand-300">
                  CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC
                </div>
                <div className="text-xs font-extrabold">
                  Ngập lụt 2D/3D Thảo Điền · {scenario.shortName}
                </div>
              </div>
              {renderModeButtons(true)}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {renderScenarioPills()}
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold shadow shrink-0 whitespace-nowrap"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                Thoát (Esc)
              </button>
            </div>
          </div>
          {renderDisplayAndExpertRow()}
          {renderExpertDrawer()}
        </div>

        <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-2.5">
          <div
            className={`flex-1 min-h-0 grid gap-2.5 ${
              viewMode === "split"
                ? "grid-cols-1 md:grid-cols-2"
                : "grid-cols-1"
            }`}
          >
            {(viewMode === "3d" || viewMode === "split") && (
              <div className="min-h-[240px] h-full">
                <Flood3dTerrainView
                  frame={frame}
                  selectedHotspotId={selectedHotspotId}
                  onSelectHotspot={setSelectedHotspotId}
                />
              </div>
            )}
            {(viewMode === "map" || viewMode === "split") && (
              <div className="min-h-[240px] h-full">
                <FloodSatelliteMapView
                  frame={frame}
                  selectedHotspotId={selectedHotspotId}
                  onSelectHotspot={setSelectedHotspotId}
                />
              </div>
            )}
          </div>

          <aside className="w-full lg:w-[345px] shrink-0 bg-slate-900/95 border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2.5 overflow-y-auto">
            {renderKpiStrip()}
            {renderChart(true)}
            {renderHotspotsList(true)}
            <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5 text-[11px] text-slate-300 leading-relaxed">
              <b className="text-brand-300">Nhận định HTC: </b>
              {scenario.engineeringNote}
            </div>
          </aside>
        </div>

        <div className="shrink-0">{renderTransportBar(true)}</div>
      </div>
    );
  }

  return (
    <section className="py-5 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 px-3.5 py-2.5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Link
              href="/mo-phong"
              className="inline-flex items-center gap-1 text-brand-700 hover:underline font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Trung tâm Mô phỏng 4D
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-bold">
              Ngập lụt 2D/3D Đô thị &amp; BĐKH
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 justify-between lg:justify-end">
            {renderModeButtons(false)}
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-700 hover:to-accent-700 text-white text-xs font-bold shadow transition-all"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Trình chiếu Toàn màn hình
            </button>
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl p-3 border border-slate-800 shadow-xl space-y-2.5">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
            {renderScenarioPills()}
            <div className="xl:min-w-[440px]">{renderKpiStrip()}</div>
          </div>

          {renderDisplayAndExpertRow()}
          {renderExpertDrawer()}

          {viewMode === "split" ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="h-[400px]">
                <Flood3dTerrainView
                  frame={frame}
                  selectedHotspotId={selectedHotspotId}
                  onSelectHotspot={setSelectedHotspotId}
                />
              </div>
              <div className="h-[400px]">
                <FloodSatelliteMapView
                  frame={frame}
                  selectedHotspotId={selectedHotspotId}
                  onSelectHotspot={setSelectedHotspotId}
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-8 h-[460px]">
                {viewMode === "3d" ? (
                  <Flood3dTerrainView
                    frame={frame}
                    selectedHotspotId={selectedHotspotId}
                    onSelectHotspot={setSelectedHotspotId}
                  />
                ) : (
                  <FloodSatelliteMapView
                    frame={frame}
                    selectedHotspotId={selectedHotspotId}
                    onSelectHotspot={setSelectedHotspotId}
                  />
                )}
              </div>
              <div className="lg:col-span-4 bg-slate-950/75 border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2.5 lg:h-[460px] overflow-y-auto">
                {renderChart(true)}
                {renderHotspotsList(true)}
              </div>
            </div>
          )}

          {renderTransportBar(false)}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {viewMode === "split" ? (
            <>
              <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3">
                {renderChart(false)}
                <div className="rounded-xl bg-brand-50/80 border border-brand-100 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
                  {overallExceed ? (
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  ) : overallWarn ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <b className="text-slate-900">{scenario.name}: </b>
                    {scenario.engineeringNote}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3">
                {renderHotspotsList(false)}
                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <Link
                    href="/mo-phong/bien"
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    ← Xem Biển 3D Sigma
                  </Link>
                  <Link
                    href="/lien-he"
                    className="px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold transition-colors"
                  >
                    Đặt Chạy HEC-RAS 2D / MIKE 21 Cho Dự án
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="lg:col-span-12 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  {overallExceed ? (
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                  ) : overallWarn ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  {scenario.name}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {scenario.summary}
                </p>
                <p className="text-xs text-brand-800 font-medium">
                  {scenario.engineeringNote}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs">
                <Link
                  href="/mo-phong/bien"
                  className="font-semibold text-brand-700 hover:underline"
                >
                  ← Biển 3D Sigma
                </Link>
                <Link
                  href="/lien-he"
                  className="px-4 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold transition-colors"
                >
                  Đặt Chạy HEC-RAS 2D Cho Dự án
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

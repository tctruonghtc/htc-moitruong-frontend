"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Box,
  CheckCircle2,
  Columns2,
  Compass,
  Gauge,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Wind,
} from "lucide-react";
import Htxlkt3dPlumeView from "@/components/Htxlkt3dPlumeView";
import HtxlktSatelliteMapView from "@/components/HtxlktSatelliteMapView";
import { attachNavPauseListener, isNavPaused } from "@/lib/nav-pause";
import {
  HTXLKT_SCENARIOS,
  computeScenario24hCurves,
  evaluateDispersionFrame,
  type HtxlktReceptor,
  type HtxlktScenarioId,
} from "@/lib/htxlkt-dispersion";

type ViewMode = "3d" | "map" | "split";

export default function HtxlktCompareStudio() {
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [scenarioId, setScenarioId] = useState<HtxlktScenarioId>("apcd_fault");
  const [hour, setHour] = useState<number>(10.5);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2 | 4>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedReceptorId, setSelectedReceptorId] =
    useState<HtxlktReceptor["id"]>("R1");

  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    let tid: number | null = null;
    try {
      const p = new URLSearchParams(window.location.search);
      const sc = p.get("sc") as HtxlktScenarioId | null;
      const mode = p.get("mode") as ViewMode | null;
      const fs = p.get("fs");
      if (sc && HTXLKT_SCENARIOS.some((s) => s.id === sc)) {
        tid = window.setTimeout(() => setScenarioId(sc), 0);
      }
      if (mode && (mode === "3d" || mode === "map" || mode === "split")) {
        window.setTimeout(() => setViewMode(mode), 0);
      }
      if (fs === "1") {
        window.setTimeout(() => setIsFullscreen(true), 0);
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
              const next = prev + stepDt * 1.2 * speed;
              return next >= 24 ? next - 24 : next;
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
    HTXLKT_SCENARIOS.find((s) => s.id === scenarioId) ?? HTXLKT_SCENARIOS[0];

  const frame = useMemo(
    () => evaluateDispersionFrame(scenarioId, hour),
    [scenarioId, hour]
  );

  const curves = useMemo(
    () => computeScenario24hCurves(scenarioId),
    [scenarioId]
  );

  const selectedRecReading =
    frame.receptors.find((r) => r.receptor.id === selectedReceptorId) ??
    frame.receptors[0];

  const selectedRecCurve =
    selectedReceptorId === "R1"
      ? curves.r1
      : selectedReceptorId === "R2"
      ? curves.r2
      : curves.r3;

  // SVG 24h Chart math
  const cw = 440;
  const ch = 152;
  const padL = 36;
  const padR = 10;
  const padT = 14;
  const padB = 22;
  const iw = cw - padL - padR;
  const ih = ch - padT - padB;
  const yMax = Math.max(420, ...curves.maxGlc, scenario.qcvnLimit * 1.18);
  const toX = (h: number) => padL + (h / 23) * iw;
  const toY = (v: number) => padT + ih - (Math.min(yMax, v) / yMax) * ih;

  const maxGlcPath = curves.maxGlc
    .map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`)
    .join(" ");
  const recPath = selectedRecCurve
    .map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`)
    .join(" ");
  const limitY = toY(scenario.qcvnLimit);
  const playheadX = padL + (Math.min(23.99, frame.hour) / 23.99) * iw;

  const overallExceed = frame.maxGlc > scenario.qcvnLimit;
  const overallWarn = !overallExceed && frame.maxGlc > scenario.qcvnLimit * 0.7;

  function selectScenario(id: HtxlktScenarioId) {
    setScenarioId(id);
    if (id === "apcd_fault") setHour(8.5);
    else if (id === "gac_breakthrough") setHour(5.5);
    else if (id === "aloha_leak") setHour(7.5);
    else setHour(9.5);
    setIsPlaying(true);
  }

  function renderChart(dark: boolean) {
    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className={`text-xs font-bold flex items-center gap-1.5 ${dark ? "text-white" : "text-slate-900"}`}>
            <Activity className="w-3.5 h-3.5 text-sky-400" />
            Diễn biến 24h · {selectedRecReading.receptor.shortName}
          </span>
          <span className={`text-[11px] font-mono font-bold ${dark ? "text-sky-300" : "text-brand-700"}`}>
            {frame.timeLabel}
          </span>
        </div>

        <svg
          viewBox={`0 0 ${cw} ${ch}`}
          className={`w-full h-auto cursor-pointer select-none rounded-xl border ${
            dark ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"
          }`}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const rx = ((e.clientX - rect.left) / rect.width) * cw;
            const h = Math.max(0, Math.min(23.9, ((rx - padL) / iw) * 24));
            setIsPlaying(false);
            setHour(h);
          }}
        >
          {[0, 0.5, 1].map((f) => {
            const y = padT + ih * (1 - f);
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
                <text x={4} y={y + 3} fontSize="9.5" fill={dark ? "#94a3b8" : "#64748b"}>
                  {Math.round(yMax * f)}
                </text>
              </g>
            );
          })}

          <line
            x1={padL}
            y1={limitY}
            x2={cw - padR}
            y2={limitY}
            stroke="#ef4444"
            strokeWidth="1.5"
            strokeDasharray="5 3"
          />
          <text
            x={cw - padR - 4}
            y={limitY - 4}
            textAnchor="end"
            fontSize="9"
            fontWeight="700"
            fill="#f87171"
          >
            QCVN 05:2023 (350)
          </text>

          <path d={maxGlcPath} fill="none" stroke="#38bdf8" strokeWidth="2.3" />
          <path d={recPath} fill="none" stroke="#22c55e" strokeWidth="2.2" />

          <line
            x1={playheadX}
            y1={padT}
            x2={playheadX}
            y2={padT + ih}
            stroke={dark ? "#f8fafc" : "#0f172a"}
            strokeWidth="1.4"
          />
          <circle cx={playheadX} cy={toY(frame.maxGlc)} r="3.8" fill="#38bdf8" stroke="#fff" strokeWidth="1.3" />
          <circle cx={playheadX} cy={toY(selectedRecReading.conc)} r="3.8" fill="#22c55e" stroke="#fff" strokeWidth="1.3" />

          {[0, 6, 12, 18, 23].map((h) => (
            <text
              key={h}
              x={toX(h)}
              y={ch - 6}
              textAnchor="middle"
              fontSize="9.5"
              fill={dark ? "#94a3b8" : "#64748b"}
            >
              {String(h).padStart(2, "0")}h
            </text>
          ))}
        </svg>

        <div className={`flex flex-wrap items-center gap-3 text-[10.5px] mt-1.5 ${dark ? "text-slate-300" : "text-slate-600"}`}>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-sky-400 inline-block" /> GLC Cực đại
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-emerald-500 inline-block" /> {selectedRecReading.receptor.shortName}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-rose-500 inline-block" /> Ngưỡng 350 µg/m³
          </span>
        </div>
      </div>
    );
  }

  function renderReceptorsList(dark: boolean) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className={`text-xs font-bold flex items-center gap-1.5 ${dark ? "text-white" : "text-slate-900"}`}>
            <Gauge className="w-3.5 h-3.5 text-brand-500" />
            3 Điểm Nhạy cảm (Nhấp xem biểu đồ)
          </span>
          <span className={`text-[10.5px] ${dark ? "text-slate-400" : "text-slate-500"}`}>
            Lớp {frame.met.stability}
          </span>
        </div>

        <div className="space-y-1.5">
          {frame.receptors.map((r) => {
            const selected = r.receptor.id === selectedReceptorId;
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
                key={r.receptor.id}
                type="button"
                onClick={() => setSelectedReceptorId(r.receptor.id)}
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
                  <span className={`text-xs font-bold truncate ${dark ? "text-white" : "text-slate-900"}`}>
                    {r.receptor.name}
                    <span className={`ml-1.5 font-normal text-[10.5px] ${dark ? "text-slate-400" : "text-slate-500"}`}>
                      ({r.receptor.distM}m · {r.receptor.bearingLabel})
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`text-xs font-extrabold ${dark ? "text-sky-300" : "text-slate-900"}`}>
                      {r.conc.toFixed(1)} µg/m³
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold ${badgeCls}`}>
                      {r.status === "VUOT" ? "VƯỢT" : r.status === "CANH_BAO" ? "CẢNH BÁO" : "ĐẠT"}
                    </span>
                  </div>
                </div>
                <div className={`h-1.5 rounded-full overflow-hidden ${dark ? "bg-slate-800" : "bg-slate-200"}`}>
                  <div
                    className={`h-full ${barColor} transition-all duration-150`}
                    style={{ width: `${Math.min(100, r.pctQcvn)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function renderTransportBar(compact: boolean) {
    return (
      <div className={`bg-slate-950/90 border border-slate-800 rounded-xl ${compact ? "px-3 py-2" : "p-3"} flex flex-col gap-2 text-white`}>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-xs font-bold transition-colors"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Tạm dừng
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Chạy Time-lapse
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
            <span className="font-mono text-sm font-extrabold text-sky-300 w-12">
              {frame.timeLabel}
            </span>
            <input
              type="range"
              min={0}
              max={23.95}
              step={0.05}
              value={frame.hour}
              onChange={(e) => {
                setIsPlaying(false);
                setHour(Number(e.target.value));
              }}
              aria-label="Thanh thời gian 24 giờ"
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
            <span className="text-slate-400 font-semibold">Mốc khí tượng:</span>
            {[
              { h: 5, lbl: "05h Nghịch nhiệt (F)" },
              { h: 10.5, lbl: "10h30 Cao điểm" },
              { h: 12.5, lbl: "12h30 Đối lưu (A)" },
              { h: 20, lbl: "20h Gió tối" },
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
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              Gió: <b className="text-white">{frame.met.windDirLabel}</b> ({frame.met.windSpeedMs.toFixed(1)} m/s)
            </span>
            <span className="inline-flex items-center gap-1">
              <Wind className="w-3.5 h-3.5 text-emerald-400" />
              Ổn định: <b className="text-white">{frame.met.stability}</b>
            </span>
            <span>
              Trộn: <b className="text-white">{Math.round(frame.met.mixingHeightM)} m</b>
            </span>
          </div>
        </div>
      </div>
    );
  }

  function renderKpiStrip(compact: boolean) {
    return (
      <div className={`grid grid-cols-2 sm:grid-cols-4 gap-2 ${compact ? "" : ""}`}>
        <div
          className={`rounded-xl px-3 py-1.5 border ${
            overallExceed
              ? "bg-rose-950/70 border-rose-500/60 text-rose-200"
              : overallWarn
              ? "bg-amber-950/70 border-amber-500/60 text-amber-200"
              : "bg-slate-950/80 border-slate-700/80 text-white"
          }`}
        >
          <div className="text-[10px] text-slate-400">GLC Cực đại</div>
          <div className="text-sm font-extrabold">
            {frame.maxGlc.toFixed(1)} <span className="text-[10px] font-normal">µg/m³</span>
          </div>
        </div>
        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">So QCVN 05:2023</div>
          <div className={`text-sm font-extrabold ${overallExceed ? "text-rose-400" : "text-emerald-400"}`}>
            {frame.maxPctQcvn.toFixed(0)}%
          </div>
        </div>
        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">Vùng vượt chuẩn</div>
          <div className={`text-sm font-extrabold ${frame.exceedAreaHa > 0 ? "text-rose-400" : "text-white"}`}>
            {frame.exceedAreaHa.toFixed(1)} ha
          </div>
        </div>
        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">Hiệu suất HTXLKT</div>
          <div className="text-sm font-extrabold text-sky-300">
            {frame.apcdEfficiencyPct.toFixed(0)}%
          </div>
        </div>
      </div>
    );
  }

  function renderModeButtons(dark: boolean) {
    return (
      <div className={`flex flex-wrap items-center gap-1 p-1 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-100"}`}>
        {(
          [
            { id: "3d" as const, icon: Box, lbl: "Cách 1 · 3D Cột khói", activeCls: "bg-brand-600 text-white shadow" },
            { id: "map" as const, icon: MapIcon, lbl: "Cách 2 · Bản đồ Vệ tinh", activeCls: "bg-accent-600 text-white shadow" },
            { id: "split" as const, icon: Columns2, lbl: "Cách 3 · Song song", activeCls: dark ? "bg-emerald-600 text-white shadow" : "bg-slate-900 text-white shadow" },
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
        {HTXLKT_SCENARIOS.map((sc) => {
          const active = sc.id === scenarioId;
          const dot =
            sc.id === "normal"
              ? "bg-emerald-400"
              : sc.id === "low_stack" || sc.id === "gac_breakthrough"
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

  // ==================== PHƯƠNG ÁN B: FULLSCREEN SCADA COCKPIT ====================
  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-950 text-white p-2.5 sm:p-3 flex flex-col gap-2.5 overflow-hidden">
        {/* Top Fullscreen Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 flex-wrap">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-brand-300">
                CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC
              </div>
              <div className="text-xs sm:text-sm font-extrabold">
                Time-Lapse HTXLKT · {scenario.shortName}
              </div>
            </div>
            {renderModeButtons(true)}
            {renderScenarioPills()}
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold shadow"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            Thoát Toàn màn hình (Esc)
          </button>
        </div>

        {/* Middle Fullscreen Viewport + Right Telemetry */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-2.5">
          <div
            className={`flex-1 min-h-0 grid gap-2.5 ${
              viewMode === "split" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {(viewMode === "3d" || viewMode === "split") && (
              <div className="min-h-[260px] h-full">
                <Htxlkt3dPlumeView
                  frame={frame}
                  selectedReceptorId={selectedReceptorId}
                  onSelectReceptor={setSelectedReceptorId}
                />
              </div>
            )}
            {(viewMode === "map" || viewMode === "split") && (
              <div className="min-h-[260px] h-full">
                <HtxlktSatelliteMapView
                  frame={frame}
                  selectedReceptorId={selectedReceptorId}
                  onSelectReceptor={setSelectedReceptorId}
                />
              </div>
            )}
          </div>

          <aside className="w-full lg:w-[340px] shrink-0 bg-slate-900/95 border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2.5 overflow-y-auto">
            {renderKpiStrip(true)}
            {renderChart(true)}
            {renderReceptorsList(true)}
            <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5 text-[11px] text-slate-300 leading-relaxed">
              <b className="text-brand-300">Nhận định HTC: </b>
              {scenario.engineeringNote}
            </div>
          </aside>
        </div>

        {/* Bottom Transport Bar */}
        <div className="shrink-0">{renderTransportBar(true)}</div>
      </div>
    );
  }

  // ==================== PHƯƠNG ÁN A: BALANCED ALL-IN-ONE WEB COCKPIT ====================
  return (
    <section className="py-5 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        {/* Compact Toolbar: Breadcrumb + 3 Modes + Fullscreen Button */}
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
            <span className="text-slate-900 font-bold">Time-lapse HTXLKT</span>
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

        {/* Main Dark Command Cockpit */}
        <div className="bg-slate-900 rounded-2xl p-3 border border-slate-800 shadow-xl space-y-2.5">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
            {renderScenarioPills()}
            <div className="xl:min-w-[440px]">{renderKpiStrip(true)}</div>
          </div>

          {viewMode === "split" ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="h-[390px]">
                <Htxlkt3dPlumeView
                  frame={frame}
                  selectedReceptorId={selectedReceptorId}
                  onSelectReceptor={setSelectedReceptorId}
                />
              </div>
              <div className="h-[390px]">
                <HtxlktSatelliteMapView
                  frame={frame}
                  selectedReceptorId={selectedReceptorId}
                  onSelectReceptor={setSelectedReceptorId}
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-8 h-[450px]">
                {viewMode === "3d" ? (
                  <Htxlkt3dPlumeView
                    frame={frame}
                    selectedReceptorId={selectedReceptorId}
                    onSelectReceptor={setSelectedReceptorId}
                  />
                ) : (
                  <HtxlktSatelliteMapView
                    frame={frame}
                    selectedReceptorId={selectedReceptorId}
                    onSelectReceptor={setSelectedReceptorId}
                  />
                )}
              </div>
              <div className="lg:col-span-4 bg-slate-950/75 border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2.5 lg:h-[450px] overflow-y-auto">
                {renderChart(true)}
                {renderReceptorsList(true)}
              </div>
            </div>
          )}

          {renderTransportBar(false)}
        </div>

        {/* Balanced 50/50 Analytics Section Below */}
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
                {renderReceptorsList(false)}

                {frame.alohaRadii && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-900 grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white rounded-lg p-1.5 border border-rose-200">
                      <div className="text-[10px] font-bold text-rose-700">AEGL-3 (Đỏ)</div>
                      <div className="font-extrabold">{frame.alohaRadii.aegl3M} m</div>
                    </div>
                    <div className="bg-white rounded-lg p-1.5 border border-amber-200">
                      <div className="text-[10px] font-bold text-amber-700">AEGL-2 (Cam)</div>
                      <div className="font-extrabold">{frame.alohaRadii.aegl2M} m</div>
                    </div>
                    <div className="bg-white rounded-lg p-1.5 border border-yellow-200">
                      <div className="text-[10px] font-bold text-yellow-700">AEGL-1 (Vàng)</div>
                      <div className="font-extrabold">{frame.alohaRadii.aegl1M} m</div>
                    </div>
                  </div>
                )}

                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <Link href="/thu-vien-3d" className="font-semibold text-brand-700 hover:underline">
                    → Xem 13 Mô hình 3D Công trình XLKT
                  </Link>
                  <Link
                    href="/lien-he"
                    className="px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold transition-colors"
                  >
                    Đặt Chạy AERMOD Cho Dự án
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
                <p className="text-xs text-slate-600 leading-relaxed">{scenario.summary}</p>
                <p className="text-xs text-brand-800 font-medium">{scenario.engineeringNote}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs">
                <Link href="/thu-vien-3d" className="font-semibold text-brand-700 hover:underline">
                  → Thư viện 3D XLKT
                </Link>
                <Link
                  href="/lien-he"
                  className="px-4 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold transition-colors"
                >
                  Đặt Chạy AERMOD Cho Dự án
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Anchor,
  ArrowLeft,
  Box,
  CheckCircle2,
  Columns2,
  Compass,
  Layers,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Waves,
} from "lucide-react";
import Coastal3dSigmaView from "@/components/Coastal3dSigmaView";
import CoastalSatelliteMapView from "@/components/CoastalSatelliteMapView";
import { attachNavPauseListener, isNavPaused } from "@/lib/nav-pause";
import {
  COASTAL_SCENARIOS,
  computeCoastal72hCurves,
  evaluateCoastalFrame,
  formatCoastalDirection,
  formatCoastalValue,
  getDefaultCoastalParams,
  type CoastalExpertParams,
  type CoastalReceptor,
  type CoastalScenarioId,
  type CoastalSigmaLayer,
  type CoastalTideRegime,
} from "@/lib/coastal-dispersion";

type ViewMode = "3d" | "map" | "split";
type ChartTab = "72h" | "sigma";

export default function CoastalCompareStudio() {
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [chartTab, setChartTab] = useState<ChartTab>("72h");
  const [scenarioId, setScenarioId] = useState<CoastalScenarioId>("oil_free");
  const [activeSigma, setActiveSigma] = useState<CoastalSigmaLayer>("surface");
  const [params, setParams] = useState<CoastalExpertParams>(() =>
    getDefaultCoastalParams("oil_free")
  );
  const [showExpertDrawer, setShowExpertDrawer] = useState<boolean>(false);
  const [hour, setHour] = useState<number>(24);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2 | 4>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedReceptorId, setSelectedReceptorId] =
    useState<CoastalReceptor["id"]>("R2");

  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    let tid: number | null = null;
    try {
      const p = new URLSearchParams(window.location.search);
      const scParam = p.get("sc") as CoastalScenarioId | null;
      const modeParam = p.get("mode") as ViewMode | null;
      const sigmaParam = p.get("sigma") as CoastalSigmaLayer | null;
      const hParam = p.get("h");
      const fsParam = p.get("fs");
      const expertParam = p.get("expert");
      const playParam = p.get("play");

      const validSc =
        scParam && COASTAL_SCENARIOS.some((s) => s.id === scParam)
          ? scParam
          : null;
      const validSigma =
        sigmaParam === "surface" ||
        sigmaParam === "mid" ||
        sigmaParam === "bottom"
          ? sigmaParam
          : null;

      if (
        validSc ||
        modeParam ||
        validSigma ||
        hParam !== null ||
        fsParam === "1" ||
        expertParam === "1" ||
        playParam === "0"
      ) {
        tid = window.setTimeout(() => {
          const targetSc = validSc ?? "oil_free";
          if (validSc) {
            setScenarioId(targetSc);
            setParams(getDefaultCoastalParams(targetSc));
          }
          if (validSigma) setActiveSigma(validSigma);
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
            if (Number.isFinite(parsedH) && parsedH >= 0 && parsedH <= 72) {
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
              const next = prev + stepDt * 2.8 * speed;
              return next >= 72 ? 0 : next;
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
    COASTAL_SCENARIOS.find((s) => s.id === scenarioId) ?? COASTAL_SCENARIOS[0];

  const frame = useMemo(
    () => evaluateCoastalFrame(scenarioId, hour, activeSigma, params),
    [scenarioId, hour, activeSigma, params]
  );

  const curves = useMemo(
    () => computeCoastal72hCurves(scenarioId, activeSigma, params),
    [scenarioId, activeSigma, params]
  );

  const selectedReceptor =
    frame.receptors.find((r) => r.receptor.id === selectedReceptorId) ??
    frame.receptors[1];

  const selectedCurve =
    selectedReceptorId === "R1"
      ? curves.r1Val
      : selectedReceptorId === "R2"
      ? curves.r2Val
      : curves.r3Val;

  const defParams = useMemo(
    () => getDefaultCoastalParams(scenarioId),
    [scenarioId]
  );
  const isCustomParams =
    Math.abs(params.windSpeedMs - defParams.windSpeedMs) > 0.1 ||
    params.windFromDeg !== defParams.windFromDeg ||
    params.tideRegime !== defParams.tideRegime ||
    params.khM2s !== defParams.khM2s ||
    params.oilMassTons !== defParams.oilMassTons ||
    params.deltaTDischargeC !== defParams.deltaTDischargeC ||
    params.riverRunoffM3s !== defParams.riverRunoffM3s;

  const overallExceed =
    scenarioId !== "salinity_wedge" && frame.maxVal > frame.limitVal;
  const overallWarn =
    scenarioId === "salinity_wedge" ||
    (!overallExceed && frame.maxVal > frame.limitVal * 0.72);

  function selectScenario(id: CoastalScenarioId) {
    setScenarioId(id);
    setParams(getDefaultCoastalParams(id));
    if (id === "salinity_wedge") {
      setActiveSigma("bottom");
      setHour(18);
    } else {
      setActiveSigma("surface");
      setHour(id === "thermal_3d" ? 20 : 24);
    }
    setIsPlaying(true);
  }

  function renderChart(dark: boolean) {
    if (chartTab === "sigma") {
      const peakMax = Math.max(
        frame.limitVal * 1.1,
        frame.layerPeaks.surface,
        frame.layerPeaks.mid,
        frame.layerPeaks.bottom
      );
      const layers: Array<{
        key: CoastalSigmaLayer;
        label: string;
        peak: number;
        recVal: number;
      }> = [
        {
          key: "surface",
          label: "Tầng Mặt (σ = 0)",
          peak: frame.layerPeaks.surface,
          recVal: selectedReceptor.surfaceVal,
        },
        {
          key: "mid",
          label: "Tầng Giữa (σ = -0,5)",
          peak: frame.layerPeaks.mid,
          recVal: selectedReceptor.midVal,
        },
        {
          key: "bottom",
          label: "Tầng Đáy (σ = -1,0)",
          peak: frame.layerPeaks.bottom,
          recVal: selectedReceptor.bottomVal,
        },
      ];

      return (
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[10.5px]">
              <button
                type="button"
                onClick={() => setChartTab("72h")}
                className="px-2 py-0.5 rounded text-slate-300 hover:text-white font-semibold"
              >
                Diễn biến 72h
              </button>
              <button
                type="button"
                onClick={() => setChartTab("sigma")}
                className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold"
              >
                Phân tầng 3 Tầng Sigma
              </button>
            </div>
            <span
              className={`text-[11px] font-mono font-bold ${
                dark ? "text-sky-300" : "text-brand-700"
              }`}
            >
              {frame.elapsedLabel}
            </span>
          </div>

          <div
            className={`rounded-xl border p-3 space-y-2.5 ${
              dark
                ? "bg-slate-950 border-slate-800"
                : "bg-slate-50 border-slate-200"
            }`}
          >
            {layers.map((ly) => {
              const isAct = ly.key === activeSigma;
              const pctPeak = Math.min(100, (ly.peak / peakMax) * 100);
              const pctRec = Math.min(100, (ly.recVal / peakMax) * 100);
              return (
                <button
                  key={ly.key}
                  type="button"
                  onClick={() => setActiveSigma(ly.key)}
                  className={`w-full text-left p-2 rounded-lg border transition-all ${
                    isAct
                      ? dark
                        ? "bg-slate-900 border-sky-500/70"
                        : "bg-sky-50 border-sky-400"
                      : dark
                      ? "bg-slate-900/40 border-slate-800 hover:border-slate-700"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                    <span className={dark ? "text-white" : "text-slate-900"}>
                      {ly.label}
                    </span>
                    <span className={dark ? "text-sky-300" : "text-brand-700"}>
                      Đỉnh {formatCoastalValue(scenarioId, ly.peak)} ·{" "}
                      {selectedReceptor.receptor.shortName}{" "}
                      {formatCoastalValue(scenarioId, ly.recVal)}{" "}
                      {scenario.unit}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div
                      className={`h-2 rounded-full overflow-hidden ${
                        dark ? "bg-slate-800" : "bg-slate-200"
                      }`}
                    >
                      <div
                        className="h-full bg-gradient-to-r from-sky-500 to-orange-500"
                        style={{ width: `${pctPeak}%` }}
                      />
                    </div>
                    <div
                      className={`h-1.5 rounded-full overflow-hidden ${
                        dark ? "bg-slate-800" : "bg-slate-200"
                      }`}
                    >
                      <div
                        className="h-full bg-emerald-400"
                        style={{ width: `${pctRec}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div
            className={`flex flex-wrap items-center gap-3 text-[10.5px] mt-1.5 ${
              dark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-1.5 bg-orange-400 inline-block rounded-sm" />{" "}
              Cực đại theo tầng
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-1.5 bg-emerald-400 inline-block rounded-sm" />{" "}
              Tại {selectedReceptor.receptor.shortName}
            </span>
          </div>
        </div>
      );
    }

    const cw = 440;
    const ch = 152;
    const padL = 36;
    const padR = 12;
    const padT = 14;
    const padB = 22;
    const iw = cw - padL - padR;
    const ih = ch - padT - padB;

    const yMax = Math.max(frame.limitVal * 1.35, ...curves.maxVal);
    const toX = (h: number) => padL + (h / 72) * iw;
    const toY = (v: number) => padT + ih - (Math.min(yMax, v) / yMax) * ih;
    const maxPath = curves.maxVal
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${toX(curves.hours[i]).toFixed(1)} ${toY(
            v
          ).toFixed(1)}`
      )
      .join(" ");
    const recPath = selectedCurve
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${toX(curves.hours[i]).toFixed(1)} ${toY(
            v
          ).toFixed(1)}`
      )
      .join(" ");
    const limY = toY(frame.limitVal);
    const playheadX = toX(frame.hour);

    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[10.5px]">
            <button
              type="button"
              onClick={() => setChartTab("72h")}
              className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold"
            >
              Diễn biến 72h
            </button>
            <button
              type="button"
              onClick={() => setChartTab("sigma")}
              className="px-2 py-0.5 rounded text-slate-300 hover:text-white font-semibold"
            >
              Phân tầng 3 Tầng Sigma
            </button>
          </div>
          <span
            className={`text-[11px] font-mono font-bold ${
              dark ? "text-sky-300" : "text-brand-700"
            }`}
          >
            {frame.elapsedLabel}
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
            const clickedH = Math.max(0, Math.min(72, ((rx - padL) / iw) * 72));
            setIsPlaying(false);
            setHour(clickedH);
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
                <text
                  x={4}
                  y={y + 3}
                  fontSize="9"
                  fill={dark ? "#94a3b8" : "#64748b"}
                >
                  {formatCoastalValue(scenarioId, yMax * f)}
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
            y={Math.max(padT + 10, limY - 4)}
            textAnchor="end"
            fontSize="8.5"
            fontWeight="700"
            fill="#f87171"
          >
            {scenario.limitLabel}
          </text>

          <path d={maxPath} fill="none" stroke="#38bdf8" strokeWidth="2.2" />
          <path d={recPath} fill="none" stroke="#22c55e" strokeWidth="2.2" />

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
            cy={toY(frame.maxVal)}
            r="3.8"
            fill="#38bdf8"
            stroke="#fff"
            strokeWidth="1.3"
          />
          <circle
            cx={playheadX}
            cy={toY(selectedReceptor.val)}
            r="3.8"
            fill="#22c55e"
            stroke="#fff"
            strokeWidth="1.3"
          />

          {[0, 18, 36, 54, 72].map((hh) => (
            <text
              key={hh}
              x={toX(hh)}
              y={ch - 6}
              textAnchor="middle"
              fontSize="9.5"
              fill={dark ? "#94a3b8" : "#64748b"}
            >
              {hh}h
            </text>
          ))}
        </svg>

        <div
          className={`flex flex-wrap items-center gap-3 text-[10.5px] mt-1.5 ${
            dark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-sky-400 inline-block" /> Đỉnh tầng đang xem
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-emerald-500 inline-block" />{" "}
            {selectedReceptor.receptor.shortName}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-rose-500 inline-block" /> Ngưỡng{" "}
            {formatCoastalValue(scenarioId, frame.limitVal)} {scenario.unit}
          </span>
        </div>
      </div>
    );
  }

  function renderReceptorsList(dark: boolean) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-xs font-bold flex items-center gap-1.5 ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            <Anchor className="w-3.5 h-3.5 text-brand-500 shrink-0" />
            {dark
              ? "3 Vùng Nhạy cảm (Nhấp xem)"
              : "3 Vùng Nhạy cảm Ven biển Gành Rái (Nhấp xem biểu đồ)"}
          </span>
          <span
            className={`text-[10.5px] shrink-0 ${
              dark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {activeSigma === "surface"
              ? "Tầng Mặt"
              : activeSigma === "mid"
              ? "Tầng Giữa"
              : "Tầng Đáy"}
          </span>
        </div>

        <div className="space-y-1.5">
          {frame.receptors.map((r) => {
            const selected = r.receptor.id === selectedReceptorId;
            const pct = Math.min(100, (r.val / frame.limitVal) * 100);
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
            const valStr = formatCoastalValue(scenarioId, r.val);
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
                  <span
                    className={`text-xs font-bold truncate ${
                      dark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {r.receptor.name}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-xs font-extrabold ${
                        dark ? "text-sky-300" : "text-slate-900"
                      }`}
                    >
                      {valStr} {scenario.unit}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold ${badgeCls}`}
                    >
                      {r.status === "VUOT"
                        ? "VƯỢT"
                        : r.status === "CANH_BAO"
                        ? "CẢNH BÁO"
                        : "ĐẠT"}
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

  function renderSigmaAndExpertRow() {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 mr-0.5">
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            Tầng độ sâu 3D Sigma:
          </span>
          {(
            [
              { id: "surface" as const, lbl: "Tầng Mặt (σ = 0)" },
              { id: "mid" as const, lbl: "Tầng Giữa (σ = -0,5)" },
              { id: "bottom" as const, lbl: "Tầng Đáy (σ = -1,0)" },
            ] as const
          ).map((ly) => {
            const active = activeSigma === ly.id;
            return (
              <button
                key={ly.id}
                type="button"
                onClick={() => setActiveSigma(ly.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  active
                    ? "bg-sky-600 text-white ring-1 ring-sky-400 shadow"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
              >
                {ly.lbl}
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
          <span>Tham số Biển 3D (Gió, Triều, Kh, Nguồn)</span>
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
              Tham số Thủy động lực Biển – Cửa sông 3D (Delft3D FM / EFDC+)
            </b>
            {" · "}
            <span>
              Chênh Mặt–Đáy:{" "}
              <b className="text-amber-300">
                {formatCoastalValue(scenarioId, frame.stratificationDelta)}{" "}
                {scenario.unit}
              </b>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setParams(getDefaultCoastalParams(scenarioId))}
            className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[10.5px] font-bold text-slate-200 border border-slate-700"
          >
            Đặt lại mặc định
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-[11px]">
          {/* 1. Wind Speed */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">Tốc độ Gió</span>
              <span className="font-mono font-bold text-sky-300">
                {params.windSpeedMs.toFixed(1)} m/s
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={15}
              step={0.5}
              value={params.windSpeedMs}
              onChange={(e) =>
                setParams((p) => ({ ...p, windSpeedMs: Number(e.target.value) }))
              }
              aria-label="Tốc độ gió mặt biển"
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>0 m/s</span>
              <span>15 m/s</span>
            </div>
          </div>

          {/* 2. Wind Direction */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">Hướng Gió thổi từ</span>
              <span className="font-mono font-bold text-sky-300">
                {formatCoastalDirection(params.windFromDeg)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={355}
              step={5}
              value={params.windFromDeg}
              onChange={(e) =>
                setParams((p) => ({ ...p, windFromDeg: Number(e.target.value) }))
              }
              aria-label="Hướng gió"
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="grid grid-cols-4 gap-1 mt-1">
              {(
                [
                  [135, "ĐN"],
                  [45, "ĐB"],
                  [225, "TN"],
                  [180, "N"],
                ] as const
              ).map(([deg, lbl]) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setParams((p) => ({ ...p, windFromDeg: deg }))}
                  className={`py-0.5 rounded text-[9.5px] font-bold ${
                    params.windFromDeg === deg
                      ? "bg-sky-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Tide Regime */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">Thủy triều Biển</span>
              <span className="font-mono font-bold text-sky-300">
                {frame.currentSpeedMs.toFixed(2)} m/s
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ["neap", "Kém"],
                  ["mean", "TB"],
                  ["spring", "Cường"],
                ] as Array<[CoastalTideRegime, string]>
              ).map(([tr, lbl]) => (
                <button
                  key={tr}
                  type="button"
                  onClick={() => setParams((p) => ({ ...p, tideRegime: tr }))}
                  className={`py-1 rounded font-bold text-[10.5px] transition-colors ${
                    params.tideRegime === tr
                      ? "bg-sky-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Kh Diffusivity */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">
                Khuếch tán K<sub>h</sub>
              </span>
              <span className="font-mono font-bold text-emerald-300">
                {params.khM2s} m²/s
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={40}
              step={1}
              value={params.khM2s}
              onChange={(e) =>
                setParams((p) => ({ ...p, khM2s: Number(e.target.value) }))
              }
              aria-label="Hệ số khuếch tán rối ngang Kh"
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>2 m²/s</span>
              <span>40 m²/s</span>
            </div>
          </div>

          {/* 5. Scenario-Specific Source/Runoff */}
          {scenarioId === "salinity_wedge" ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-300 font-semibold">
                  Lưu lượng ngọt Q
                </span>
                <span className="font-mono font-bold text-amber-300">
                  {params.riverRunoffM3s.toLocaleString("vi-VN")} m³/s
                </span>
              </div>
              <input
                type="range"
                min={150}
                max={2500}
                step={50}
                value={params.riverRunoffM3s}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    riverRunoffM3s: Number(e.target.value),
                  }))
                }
                aria-label="Lưu lượng nước ngọt thượng nguồn"
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex justify-between text-[9.5px] text-slate-400">
                <span>150 (Mùa khô)</span>
                <span>2.500 (Lũ)</span>
              </div>
            </div>
          ) : scenarioId === "thermal_3d" ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-300 font-semibold">
                  Chênh nhiệt xả ΔT
                </span>
                <span className="font-mono font-bold text-rose-300">
                  +{params.deltaTDischargeC.toFixed(1)} °C
                </span>
              </div>
              <input
                type="range"
                min={3}
                max={12}
                step={0.5}
                value={params.deltaTDischargeC}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    deltaTDischargeC: Number(e.target.value),
                  }))
                }
                aria-label="Chênh nhiệt độ nước làm mát tại họng xả"
                className="w-full accent-rose-400 cursor-pointer"
              />
              <div className="flex justify-between text-[9.5px] text-slate-400">
                <span>+3,0°C</span>
                <span>+12,0°C</span>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-300 font-semibold">
                  Lượng dầu tràn
                </span>
                <span className="font-mono font-bold text-rose-300">
                  {params.oilMassTons} tấn
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={1000}
                step={25}
                value={params.oilMassTons}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    oilMassTons: Number(e.target.value),
                  }))
                }
                aria-label="Khối lượng dầu tràn"
                className="w-full accent-rose-400 cursor-pointer"
              />
              <div className="flex justify-between text-[9.5px] text-slate-400">
                <span>50 tấn</span>
                <span>1.000 tấn</span>
              </div>
            </div>
          )}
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
                <Play className="w-3.5 h-3.5 fill-current" /> Chạy 72h
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setHour(0);
              setIsPlaying(true);
            }}
            title="Đặt lại T+0h"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <div className="flex-1 min-w-[160px] flex items-center gap-2.5">
            <span className="font-mono text-xs sm:text-sm font-extrabold text-sky-300 w-24 shrink-0">
              {frame.elapsedLabel}
            </span>
            <input
              type="range"
              min={0}
              max={72}
              step={0.25}
              value={frame.hour}
              onChange={(e) => {
                setIsPlaying(false);
                setHour(Number(e.target.value));
              }}
              aria-label="Thanh thời gian 72 giờ mô phỏng biển"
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
            <span className="text-slate-400 font-semibold">Mốc thời gian 3 ngày:</span>
            {[
              { h: 3, lbl: "T+3h Khởi phát / Phao NEBA" },
              { h: 18, lbl: "T+18h Đỉnh triều N1" },
              { h: 36, lbl: "T+36h Lan rộng N2" },
              { h: 60, lbl: "T+60h Ổn định N3" },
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
              <Waves className="w-3.5 h-3.5 text-sky-400" />
              Dòng tầng đang xem: <b className="text-white">{frame.currentSpeedMs.toFixed(2)} m/s</b>
            </span>
            <span className="inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              Gió: <b className="text-white">{frame.windVectorLabel}</b>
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
          <div className="text-[10px] text-slate-400">
            Cực đại ({activeSigma === "surface" ? "Mặt" : activeSigma === "mid" ? "Giữa" : "Đáy"})
          </div>
          <div className="text-sm font-extrabold">
            {formatCoastalValue(scenarioId, frame.maxVal)}{" "}
            <span className="text-[10px] font-normal">{scenario.unit}</span>
          </div>
        </div>

        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">Diện tích vượt ngưỡng</div>
          <div
            className={`text-sm font-extrabold ${
              frame.affectedAreaHa > 80
                ? "text-rose-400"
                : frame.affectedAreaHa > 0
                ? "text-amber-300"
                : "text-emerald-400"
            }`}
          >
            {frame.affectedAreaHa.toFixed(1)}{" "}
            <span className="text-[10px] font-normal text-slate-300">ha</span>
          </div>
        </div>

        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">Phân tầng Mặt – Đáy</div>
          <div className="text-sm font-extrabold text-sky-300">
            {scenarioId === "salinity_wedge" ? "ΔS " : "Δ "}
            {formatCoastalValue(scenarioId, frame.stratificationDelta)}{" "}
            <span className="text-[10px] font-normal text-slate-300">
              {scenario.unit}
            </span>
          </div>
        </div>

        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">Thời gian · Triều</div>
          <div className="text-xs font-extrabold text-sky-200 truncate pt-0.5">
            {frame.timeLabel}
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
              lbl: "Cách 1 · 3D Đa tầng Sigma",
              activeCls: "bg-brand-600 text-white shadow",
            },
            {
              id: "map" as const,
              icon: MapIcon,
              lbl: "Cách 2 · Vệ tinh Gành Rái",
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
        {COASTAL_SCENARIOS.map((sc) => {
          const active = sc.id === scenarioId;
          const dot =
            sc.id === "oil_free"
              ? "bg-rose-400"
              : sc.id === "oil_neba"
              ? "bg-amber-400"
              : sc.id === "thermal_3d"
              ? "bg-emerald-400"
              : "bg-sky-400";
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
                  Biển &amp; Cửa sông 3D Sigma · {scenario.shortName}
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
          {renderSigmaAndExpertRow()}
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
                <Coastal3dSigmaView
                  frame={frame}
                  selectedReceptorId={selectedReceptorId}
                  onSelectReceptor={setSelectedReceptorId}
                />
              </div>
            )}
            {(viewMode === "map" || viewMode === "split") && (
              <div className="min-h-[240px] h-full">
                <CoastalSatelliteMapView
                  frame={frame}
                  selectedReceptorId={selectedReceptorId}
                  onSelectReceptor={setSelectedReceptorId}
                />
              </div>
            )}
          </div>

          <aside className="w-full lg:w-[345px] shrink-0 bg-slate-900/95 border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2.5 overflow-y-auto">
            {renderKpiStrip()}
            {renderChart(true)}
            {renderReceptorsList(true)}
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
              Cửa sông &amp; Biển 3D Sigma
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

          {renderSigmaAndExpertRow()}
          {renderExpertDrawer()}

          {viewMode === "split" ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="h-[400px]">
                <Coastal3dSigmaView
                  frame={frame}
                  selectedReceptorId={selectedReceptorId}
                  onSelectReceptor={setSelectedReceptorId}
                />
              </div>
              <div className="h-[400px]">
                <CoastalSatelliteMapView
                  frame={frame}
                  selectedReceptorId={selectedReceptorId}
                  onSelectReceptor={setSelectedReceptorId}
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-8 h-[460px]">
                {viewMode === "3d" ? (
                  <Coastal3dSigmaView
                    frame={frame}
                    selectedReceptorId={selectedReceptorId}
                    onSelectReceptor={setSelectedReceptorId}
                  />
                ) : (
                  <CoastalSatelliteMapView
                    frame={frame}
                    selectedReceptorId={selectedReceptorId}
                    onSelectReceptor={setSelectedReceptorId}
                  />
                )}
              </div>
              <div className="lg:col-span-4 bg-slate-950/75 border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2.5 lg:h-[460px] overflow-y-auto">
                {renderChart(true)}
                {renderReceptorsList(true)}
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
                {renderReceptorsList(false)}
                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <Link
                    href="/mo-phong/song"
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    ← Xem Lan truyền Sông 2D
                  </Link>
                  <Link
                    href="/lien-he"
                    className="px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold transition-colors"
                  >
                    Đặt Chạy Delft3D / EFDC+ Cho Dự án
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
                  href="/mo-phong/song"
                  className="font-semibold text-brand-700 hover:underline"
                >
                  ← Lan truyền Sông 2D
                </Link>
                <Link
                  href="/lien-he"
                  className="px-4 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold transition-colors"
                >
                  Đặt Chạy Delft3D Cho Dự án
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

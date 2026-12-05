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
  Cpu,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Wind,
  Zap,
} from "lucide-react";
import ApcdBim3dPanel from "@/components/ApcdBim3dPanel";
import ApcdScadaCfdView, {
  type ApcdInternalView,
} from "@/components/ApcdScadaCfdView";
import { attachNavPauseListener, isNavPaused } from "@/lib/nav-pause";
import {
  APCD_BIM_PRESETS,
  APCD_SCENARIOS,
  QCVN_PM_B,
  QCVN_SO2_B,
  QCVN_VOC_B,
  computeApcd140hCurves,
  evaluateApcdFrame,
  getDefaultApcdParams,
  type ApcdBimCode,
  type ApcdExpertParams,
  type ApcdScenarioId,
  type ApcdStageId,
} from "@/lib/apcd-simulation";

type ViewMode = "3d" | "scada" | "split";
type ChartTab = "140h" | "dp";

export default function ApcdCompareStudio() {
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [chartTab, setChartTab] = useState<ChartTab>("140h");
  const [scadaSubView, setScadaSubView] =
    useState<ApcdInternalView>("process");
  const [scenarioId, setScenarioId] = useState<ApcdScenarioId>("normal");
  const [bimCode, setBimCode] = useState<ApcdBimCode>("HTC-TPL-AIR-09");
  const [params, setParams] = useState<ApcdExpertParams>(() =>
    getDefaultApcdParams("normal")
  );
  const [showExpertDrawer, setShowExpertDrawer] = useState<boolean>(false);
  const [hour, setHour] = useState<number>(48);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2 | 4>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedStageId, setSelectedStageId] =
    useState<ApcdStageId>("GAC_RTO");

  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    let tid: number | null = null;
    try {
      const p = new URLSearchParams(window.location.search);
      const scParam = p.get("sc") as ApcdScenarioId | null;
      const modeParam = p.get("mode") as ViewMode | null;
      const bimParam = p.get("bim") as ApcdBimCode | null;
      const visParam = p.get("vis") as ApcdInternalView | null;
      const hParam = p.get("h");
      const fsParam = p.get("fs");
      const expertParam = p.get("expert");
      const playParam = p.get("play");

      const validSc =
        scParam && APCD_SCENARIOS.some((s) => s.id === scParam) ? scParam : null;
      const validBim =
        bimParam && APCD_BIM_PRESETS.some((b) => b.code === bimParam)
          ? bimParam
          : null;

      if (
        validSc ||
        modeParam ||
        validBim ||
        visParam ||
        hParam !== null ||
        fsParam === "1" ||
        expertParam === "1" ||
        playParam === "0"
      ) {
        tid = window.setTimeout(() => {
          const targetSc = validSc ?? "normal";
          if (validSc) {
            setScenarioId(targetSc);
            setParams(getDefaultApcdParams(targetSc));
          }
          if (validBim) setBimCode(validBim);
          if (visParam === "process" || visParam === "cfd") {
            setScadaSubView(visParam);
          }
          if (
            modeParam &&
            (modeParam === "3d" || modeParam === "scada" || modeParam === "split")
          ) {
            setViewMode(modeParam);
          }
          if (fsParam === "1") setIsFullscreen(true);
          if (expertParam === "1") setShowExpertDrawer(true);
          if (playParam === "0") setIsPlaying(false);
          if (hParam !== null) {
            const parsedH = Number(hParam);
            if (Number.isFinite(parsedH) && parsedH >= 0 && parsedH <= 140) {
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
              const next = prev + stepDt * 6.5 * speed;
              return next >= 140 ? 0 : next;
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
    APCD_SCENARIOS.find((s) => s.id === scenarioId) ?? APCD_SCENARIOS[0];
  const activePreset =
    APCD_BIM_PRESETS.find((b) => b.code === bimCode) ?? APCD_BIM_PRESETS[0];

  const frame = useMemo(
    () => evaluateApcdFrame(scenarioId, hour, params),
    [scenarioId, hour, params]
  );

  const curves = useMemo(
    () => computeApcd140hCurves(scenarioId, params),
    [scenarioId, params]
  );

  const selectedStage =
    frame.stages.find((s) => s.id === selectedStageId) ?? frame.stages[2];

  const defParams = useMemo(
    () => getDefaultApcdParams(scenarioId),
    [scenarioId]
  );

  const isCustomParams =
    params.flowNm3h !== defParams.flowNm3h ||
    params.rhPct !== defParams.rhPct ||
    params.vocInMgNm3 !== defParams.vocInMgNm3 ||
    params.so2InMgNm3 !== defParams.so2InMgNm3 ||
    params.pmInMgNm3 !== defParams.pmInMgNm3 ||
    Math.abs(params.gacBedDepthM - defParams.gacBedDepthM) > 0.05;

  function selectScenario(id: ApcdScenarioId) {
    setScenarioId(id);
    setParams(getDefaultApcdParams(id));
    setHour(id === "gac_breakthrough" ? 72 : id === "scrubber_fault" ? 50 : 48);
    setIsPlaying(true);
  }

  function renderChart(dark: boolean) {
    if (chartTab === "dp") {
      const maxDp = Math.max(1500, ...frame.stages.slice(0, 3).map((s) => s.dpPa));
      return (
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[10.5px]">
              <button
                type="button"
                onClick={() => setChartTab("140h")}
                className="px-2 py-0.5 rounded text-slate-300 hover:text-white font-semibold"
              >
                Xuyên thủng 140h · VOC · SO2 · PM
              </button>
              <button
                type="button"
                onClick={() => setChartTab("dp")}
                className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold"
              >
                Tổn thất Áp suất ΔP &amp; Hiệu suất
              </button>
            </div>
            <span
              className={`text-[11px] font-mono font-bold ${
                dark ? "text-sky-300" : "text-brand-700"
              }`}
            >
              Tổng ΔP: {frame.totalDpPa} Pa
            </span>
          </div>

          <div
            className={`rounded-xl border p-3 space-y-2.5 ${
              dark
                ? "bg-slate-950 border-slate-800"
                : "bg-slate-50 border-slate-200"
            }`}
          >
            {frame.stages.slice(0, 3).map((st) => (
              <div key={st.id} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span
                    className={`font-semibold ${
                      dark ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    {st.code} · {st.name}
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      st.isExceeded
                        ? "text-rose-400"
                        : dark
                        ? "text-white"
                        : "text-slate-900"
                    }`}
                  >
                    ΔP {st.dpPa} Pa · Hiệu suất {st.effPct}%
                  </span>
                </div>
                <div
                  className={`h-2 rounded-full overflow-hidden ${
                    dark ? "bg-slate-800" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`h-full transition-all duration-150 ${
                      st.isExceeded ? "bg-rose-500" : "bg-sky-500"
                    }`}
                    style={{
                      width: `${Math.min(100, (st.dpPa / maxDp) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 140h Breakthrough & Emission Curve
    const cw = 440;
    const ch = 152;
    const padL = 36;
    const padR = 12;
    const padT = 12;
    const padB = 22;
    const iw = cw - padL - padR;
    const ih = ch - padT - padB;

    const yMax = Math.max(
      260,
      ...curves.vocOut,
      ...curves.so2Out
    );
    const toX = (h: number) => padL + (h / 140) * iw;
    const toY = (v: number) => padT + ih - (Math.min(yMax, v) / yMax) * ih;

    const vocPath = curves.vocOut
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${toX(curves.hours[i]).toFixed(1)} ${toY(
            v
          ).toFixed(1)}`
      )
      .join(" ");
    const so2Path = curves.so2Out
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${toX(curves.hours[i]).toFixed(1)} ${toY(
            v
          ).toFixed(1)}`
      )
      .join(" ");
    const pmPath = curves.pmOut
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${toX(curves.hours[i]).toFixed(1)} ${toY(
            v
          ).toFixed(1)}`
      )
      .join(" ");

    const qcvnVocY = toY(QCVN_VOC_B);
    const curX = toX(hour);

    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[10.5px]">
            <button
              type="button"
              onClick={() => setChartTab("140h")}
              className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold"
            >
              Xuyên thủng 140h · VOC · SO2 · PM
            </button>
            <button
              type="button"
              onClick={() => setChartTab("dp")}
              className="px-2 py-0.5 rounded text-slate-300 hover:text-white font-semibold"
            >
              Tổn thất Áp suất ΔP &amp; Hiệu suất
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
          className={`w-full rounded-xl border ${
            dark
              ? "bg-slate-950 border-slate-800"
              : "bg-slate-50 border-slate-200"
          }`}
        >
          {[0.25, 0.5, 0.75].map((f) => {
            const yy = padT + ih * f;
            return (
              <line
                key={f}
                x1={padL}
                y1={yy}
                x2={cw - padR}
                y2={yy}
                stroke={dark ? "#1e293b" : "#e2e8f0"}
                strokeDasharray="3 3"
              />
            );
          })}

          {scenarioId === "scrubber_fault" && (
            <rect
              x={toX(24)}
              y={padT}
              width={toX(78) - toX(24)}
              height={ih}
              fill="rgba(244, 63, 94, 0.14)"
            />
          )}

          {/* QCVN 19:2024 VOC = 150 mg/Nm³ */}
          <line
            x1={padL}
            y1={qcvnVocY}
            x2={cw - padR}
            y2={qcvnVocY}
            stroke="#ef4444"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text
            x={padL + 4}
            y={qcvnVocY - 3}
            fontSize="8.5"
            fontWeight="700"
            fill="#f87171"
          >
            Ngưỡng VOC QCVN ({QCVN_VOC_B} mg/Nm³)
          </text>

          <path d={pmPath} fill="none" stroke="#f472b6" strokeWidth="1.8" />
          <path d={so2Path} fill="none" stroke="#38bdf8" strokeWidth="2.0" />
          <path d={vocPath} fill="none" stroke="#2dd4bf" strokeWidth="2.4" />

          <line
            x1={curX}
            y1={padT}
            x2={curX}
            y2={padT + ih}
            stroke={dark ? "#f8fafc" : "#0f172a"}
            strokeWidth="1.4"
          />
          <circle
            cx={curX}
            cy={toY(frame.vocOutMgNm3)}
            r="3.8"
            fill="#2dd4bf"
            stroke="#0f172a"
            strokeWidth="1.5"
          />
          <circle
            cx={curX}
            cy={toY(frame.so2OutMgNm3)}
            r="3.4"
            fill="#38bdf8"
            stroke="#0f172a"
            strokeWidth="1.4"
          />

          <text
            x={padL - 4}
            y={padT + 8}
            textAnchor="end"
            fontSize="8.5"
            fill={dark ? "#94a3b8" : "#64748b"}
          >
            {Math.round(yMax)}
          </text>
          <text
            x={padL - 4}
            y={padT + ih}
            textAnchor="end"
            fontSize="8.5"
            fill={dark ? "#94a3b8" : "#64748b"}
          >
            0
          </text>

          {[0, 35, 70, 105, 140].map((hTick) => (
            <text
              key={hTick}
              x={toX(hTick)}
              y={ch - 6}
              textAnchor="middle"
              fontSize="8.5"
              fill={dark ? "#94a3b8" : "#64748b"}
            >
              {hTick}h
            </text>
          ))}
        </svg>

        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[10.5px]">
          <span className="inline-flex items-center gap-1 text-teal-400 font-semibold">
            <span className="w-2.5 h-0.5 bg-teal-400 inline-block" /> VOC ({frame.vocOutMgNm3})
          </span>
          <span className="inline-flex items-center gap-1 text-sky-400 font-semibold">
            <span className="w-2.5 h-0.5 bg-sky-400 inline-block" /> SO2 ({frame.so2OutMgNm3})
          </span>
          <span className="inline-flex items-center gap-1 text-pink-400 font-semibold">
            <span className="w-2.5 h-0.5 bg-pink-400 inline-block" /> Bụi PM ({frame.pmOutMgNm3})
          </span>
        </div>
      </div>
    );
  }

  function renderStageList(dark: boolean) {
    return (
      <div className="space-y-2">
        {frame.stages.map((s) => {
          const isSel = selectedStageId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedStageId(s.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                isSel
                  ? dark
                    ? "bg-sky-950/70 border-sky-400"
                    : "bg-sky-50 border-brand-500 shadow-sm"
                  : dark
                  ? "bg-slate-900/70 border-slate-800 hover:border-slate-700"
                  : "bg-slate-50 border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="min-w-0">
                <div
                  className={`text-xs font-bold truncate ${
                    dark ? "text-white" : "text-slate-900"
                  }`}
                >
                  {s.code} · {s.name}
                </div>
                <div
                  className={`text-[10.5px] ${
                    dark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {s.metricLabel} · ΔP {s.dpPa} Pa
                </div>
              </div>
              <span
                className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  s.isExceeded
                    ? "bg-rose-500/20 border-rose-400/50 text-rose-400"
                    : "bg-emerald-500/15 border-emerald-400/40 text-emerald-500"
                }`}
              >
                {s.statusLabel}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  function renderExpertDrawer(dark: boolean) {
    if (!showExpertDrawer) return null;
    const labelCls = dark ? "text-slate-200" : "text-slate-700";
    const subCls = dark ? "text-slate-400" : "text-slate-500";
    return (
      <div
        className={`rounded-2xl border p-3.5 ${
          dark
            ? "bg-slate-900/95 border-slate-700 text-slate-100"
            : "bg-white border-slate-200 shadow-sm text-slate-900"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-700/30">
          <div className="flex items-center gap-2 text-xs font-bold">
            <SlidersHorizontal className="w-4 h-4 text-sky-400" />
            <span>
              Tham số Chuyên gia HTXLKT (OpenFOAM CFD · USEPA PSDM · Cantera · PHREEQC)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setParams(getDefaultApcdParams(scenarioId))}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-semibold"
          >
            Khôi phục mặc định
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 text-xs">
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>Lưu lượng Q</span>
              <span className="font-mono text-sky-400">
                {params.flowNm3h.toLocaleString("vi-VN")} Nm³/h
              </span>
            </div>
            <input
              type="range"
              min={5000}
              max={45000}
              step={1000}
              value={params.flowNm3h}
              onChange={(e) =>
                setParams((p) => ({ ...p, flowNm3h: Number(e.target.value) }))
              }
              className="w-full accent-sky-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              Vận tốc dòng CFD &amp; tải EBCT
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>Độ ẩm RH khí</span>
              <span className="font-mono text-cyan-400">{params.rhPct}%</span>
            </div>
            <input
              type="range"
              min={35}
              max={90}
              step={2}
              value={params.rhPct}
              onChange={(e) =>
                setParams((p) => ({ ...p, rhPct: Number(e.target.value) }))
              }
              className="w-full accent-cyan-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              &gt;65% gây bão hòa GAC sớm
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>VOC đầu vào</span>
              <span className="font-mono text-teal-400">
                {params.vocInMgNm3} mg/Nm³
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={900}
              step={20}
              value={params.vocInMgNm3}
              onChange={(e) =>
                setParams((p) => ({ ...p, vocInMgNm3: Number(e.target.value) }))
              }
              className="w-full accent-teal-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              Hơi dung môi Acetone/Toluen
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>SO2 đầu vào</span>
              <span className="font-mono text-amber-400">
                {params.so2InMgNm3} mg/Nm³
              </span>
            </div>
            <input
              type="range"
              min={150}
              max={1200}
              step={20}
              value={params.so2InMgNm3}
              onChange={(e) =>
                setParams((p) => ({ ...p, so2InMgNm3: Number(e.target.value) }))
              }
              className="w-full accent-amber-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              Hơi axit đầu vào tháp rửa
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>Bụi PM vào</span>
              <span className="font-mono text-pink-400">
                {params.pmInMgNm3} mg/Nm³
              </span>
            </div>
            <input
              type="range"
              min={80}
              max={1200}
              step={20}
              value={params.pmInMgNm3}
              onChange={(e) =>
                setParams((p) => ({ ...p, pmInMgNm3: Number(e.target.value) }))
              }
              className="w-full accent-pink-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              Tải bụi thô vào Baghouse
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>Chiều dày GAC</span>
              <span className="font-mono text-indigo-400">
                {params.gacBedDepthM.toFixed(1)} m
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={1.8}
              step={0.1}
              value={params.gacBedDepthM}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  gacBedDepthM: Number(e.target.value),
                }))
              }
              className="w-full accent-indigo-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              Tăng dung lượng &amp; tổn thất ΔP
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderPlaybackBar() {
    return (
      <div className="bg-slate-900 border-t border-slate-800 px-3.5 py-2.5 text-white space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" /> Tạm dừng
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" /> Chạy 140h
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setHour(0);
              setIsPlaying(true);
            }}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
            title="Về 0h than mới"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <div className="font-mono text-xs font-bold text-sky-300 w-20">
            {frame.timeLabel}
          </div>

          <input
            aria-label="Thanh thời gian mô phỏng XLKT 140 giờ"
            type="range"
            min={0}
            max={140}
            step={1}
            value={hour}
            onChange={(e) => {
              setHour(Number(e.target.value));
              setIsPlaying(false);
            }}
            className="flex-1 min-w-[140px] accent-sky-400 cursor-pointer"
          />

          <div className="flex items-center gap-1 text-[11px]">
            {([0.5, 1, 2, 4] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`px-2 py-0.5 rounded font-bold ${
                  speed === sp
                    ? "bg-sky-500 text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400">Mốc chu kỳ 140h:</span>
            {[
              { label: "06h Than mới", h: 6 },
              { label: "42h Giữa kỳ / Sự cố", h: 42 },
              { label: "78h Bão hòa GAC", h: 78 },
              { label: "135h Cuối chu kỳ", h: 135 },
            ].map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => {
                  setHour(m.h);
                  setIsPlaying(false);
                }}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span>
              <Cpu className="inline w-3.5 h-3.5 text-sky-400 mr-1" />
              Quạt hút:{" "}
              <strong className="text-white">{frame.fanPowerKw} kW</strong>
            </span>
            <span>
              <Wind className="inline w-3.5 h-3.5 text-teal-400 mr-1" />
              Bão hòa GAC:{" "}
              <strong
                className={
                  frame.breakthroughActive
                    ? "text-rose-400"
                    : "text-emerald-300"
                }
              >
                {frame.isRtoMode ? "RTO Không bão hòa" : `${frame.gacSaturationPct}%`}
              </strong>
            </span>
          </div>
        </div>
      </div>
    );
  }

  function renderViewportGrid(tallClass: string) {
    return (
      <div
        className={`grid gap-0 bg-slate-950 ${
          viewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {(viewMode === "3d" || viewMode === "split") && (
          <div
            className={`relative ${tallClass} ${
              viewMode === "split"
                ? "border-b lg:border-b-0 lg:border-r border-slate-800"
                : ""
            }`}
          >
            <ApcdBim3dPanel
              bimCode={bimCode}
              onChangeBimCode={setBimCode}
              frame={frame}
              selectedStageId={selectedStageId}
              onSelectStage={setSelectedStageId}
            />
          </div>
        )}
        {(viewMode === "scada" || viewMode === "split") && (
          <div className={`relative ${tallClass}`}>
            <ApcdScadaCfdView
              frame={frame}
              selectedStageId={selectedStageId}
              onSelectStage={setSelectedStageId}
              internalView={scadaSubView}
              onChangeInternalView={setScadaSubView}
            />
          </div>
        )}
      </div>
    );
  }

  function renderHeaderBar(darkModeFullscreen: boolean) {
    return (
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 px-3.5 py-2.5 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-white">
        <div className="flex flex-wrap items-center gap-1.5">
          {APCD_SCENARIOS.map((sc) => {
            const active = sc.id === scenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => selectScenario(sc.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                  active
                    ? "bg-emerald-500 text-slate-950 border-emerald-300 shadow"
                    : "bg-slate-800/90 text-slate-200 border-slate-700 hover:border-slate-500"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    sc.id === "scrubber_fault" || sc.id === "gac_breakthrough"
                      ? "bg-rose-500"
                      : "bg-emerald-400"
                  }`}
                />
                {sc.shortName}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="px-2.5 py-1 rounded-lg bg-slate-900/95 border border-slate-800">
            <div className="text-[10px] text-slate-400">Tổng VOC đầu ra</div>
            <div
              className={`font-mono font-extrabold ${
                frame.vocOutMgNm3 > QCVN_VOC_B
                  ? "text-rose-400"
                  : "text-teal-300"
              }`}
            >
              {frame.vocOutMgNm3.toFixed(1)} mg/Nm³
              <span className="ml-1 text-[10px] font-semibold opacity-80">
                ({frame.vocPctQcvn}%)
              </span>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-lg bg-slate-900/95 border border-slate-800">
            <div className="text-[10px] text-slate-400">SO2 đầu ra</div>
            <div
              className={`font-mono font-extrabold ${
                frame.so2OutMgNm3 > QCVN_SO2_B
                  ? "text-rose-400"
                  : "text-sky-300"
              }`}
            >
              {frame.so2OutMgNm3.toFixed(1)} mg/Nm³
              <span className="ml-1 text-[10px] font-semibold opacity-80">
                ({frame.so2PctQcvn}%)
              </span>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-lg bg-slate-900/95 border border-slate-800">
            <div className="text-[10px] text-slate-400">Bụi tổng (PM)</div>
            <div
              className={`font-mono font-extrabold ${
                frame.pmOutMgNm3 > QCVN_PM_B
                  ? "text-rose-400"
                  : "text-pink-300"
              }`}
            >
              {frame.pmOutMgNm3.toFixed(2)} mg/Nm³
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-lg bg-slate-900/95 border border-slate-800 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] text-slate-400">
                Tổn thất Áp ΔP
              </div>
              <div className="font-mono font-extrabold text-amber-300">
                {frame.totalDpPa} Pa
                {frame.dpReductionPct > 0 && (
                  <span className="ml-1 text-[10px] text-emerald-300">
                    (-{frame.dpReductionPct}%)
                  </span>
                )}
              </div>
            </div>
            {darkModeFullscreen && (
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                title="Thu nhỏ (Esc)"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-xs text-white">
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-teal-400" />
            <span className="font-extrabold">
              4D Process Twin HTXLKT — {activePreset.title}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-800 p-0.5 rounded-lg">
              {(
                [
                  { id: "3d", label: "BIM 3D" },
                  { id: "scada", label: "SCADA & CFD" },
                  { id: "split", label: "Song song" },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewMode(v.id)}
                  className={`px-2.5 py-1 rounded-md font-bold ${
                    viewMode === v.id
                      ? "bg-brand-600 text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowExpertDrawer((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 font-semibold"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
              Tham số
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white font-bold"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              Thoát (Esc)
            </button>
          </div>
        </div>

        {renderHeaderBar(true)}
        {showExpertDrawer && (
          <div className="p-2.5 bg-slate-950 border-b border-slate-800">
            {renderExpertDrawer(true)}
          </div>
        )}
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="flex-1 min-h-0">
            {renderViewportGrid("h-full min-h-[340px]")}
          </div>
          {renderPlaybackBar()}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/mo-phong"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-brand-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Trung tâm Mô phỏng
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center bg-slate-100 border border-slate-200 p-1 rounded-xl text-xs">
            {(
              [
                { id: "3d", label: "Cách 1 · BIM 3D Thật", icon: Box },
                { id: "scada", label: "Cách 2 · SCADA & CFD", icon: Activity },
                {
                  id: "split",
                  label: "Cách 3 · Song song BIM 3D + SCADA/CFD",
                  icon: Columns2,
                },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = viewMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setViewMode(m.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
                    active
                      ? "bg-brand-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className={m.id === "split" ? "hidden sm:inline" : ""}>
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowExpertDrawer((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
              showExpertDrawer || isCustomParams
                ? "bg-sky-50 border-sky-300 text-sky-800"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Tham số Vận hành
            {isCustomParams && (
              <span className="px-1.5 py-0.5 rounded-full bg-sky-600 text-white text-[10px]">
                Đã tùy chỉnh
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Trình chiếu Toàn màn hình</span>
          </button>
        </div>
      </div>

      {renderExpertDrawer(false)}

      <div className="rounded-2xl border border-slate-800 bg-slate-950 shadow-xl overflow-hidden">
        {renderHeaderBar(false)}
        {renderViewportGrid("h-[440px] lg:h-[470px]")}
        {renderPlaybackBar()}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          {renderChart(false)}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              Trạng thái 4 Cụm Thiết bị XLKT (Đồng bộ 3D)
            </h2>
            <span className="text-[11px] font-mono font-bold text-slate-500">
              {activePreset.code}
            </span>
          </div>
          {renderStageList(false)}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-8 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                frame.qcvnStatus === "KHONG_DAT"
                  ? "bg-rose-100 text-rose-800"
                  : frame.qcvnStatus === "CANH_BAO"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {frame.qcvnStatus === "KHONG_DAT" ? (
                <ShieldAlert className="w-3.5 h-3.5" />
              ) : frame.qcvnStatus === "CANH_BAO" ? (
                <AlertTriangle className="w-3.5 h-3.5" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              {frame.qcvnPass
                ? "ĐẠT QCVN 19:2024/BTNMT (CỘT B)"
                : frame.breakthroughActive
                ? "VƯỢT NGƯỠNG VOC DO XUYÊN THỦNG GAC"
                : "KHÔNG ĐẠT — SỰ CỐ THÁP RỬA / TÚI LỌC"}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {scenario.name} · Cụm đang chọn:{" "}
              <strong className="text-slate-900">
                {selectedStage.code} ({selectedStage.name})
              </strong>
            </span>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            {scenario.summary} Tại mốc{" "}
            <strong className="text-slate-900">{frame.timeLabel}</strong>, tổng
            VOC đầu ra đạt{" "}
            <strong className="text-slate-900">
              {frame.vocOutMgNm3.toFixed(1)} mg/Nm³
            </strong>
            , SO2{" "}
            <strong className="text-slate-900">
              {frame.so2OutMgNm3.toFixed(1)} mg/Nm³
            </strong>
            , bụi tổng PM{" "}
            <strong className="text-slate-900">
              {frame.pmOutMgNm3.toFixed(2)} mg/Nm³
            </strong>{" "}
            với tổng tổn thất áp suất{" "}
            <strong className="text-slate-900">{frame.totalDpPa} Pa</strong>.
          </p>

          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Zap className="inline w-3.5 h-3.5 text-emerald-600 mr-1" />
            <strong className="text-slate-800">Khuyến nghị kỹ thuật HTC:</strong>{" "}
            {scenario.recommendation}
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-2.5">
          <Link
            href={`/thu-vien-3d?model=${bimCode}`}
            target="_blank"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
          >
            <Box className="w-4 h-4 text-emerald-400" />
            Xem Mô hình BIM BOQ {bimCode}
          </Link>
          <Link
            href="/lien-he"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
          >
            Tư vấn Thiết kế &amp; Cải tạo HTXLKT HTC
          </Link>
          <p className="text-[11px] text-center text-slate-500">
            CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC
          </p>
        </div>
      </div>
    </div>
  );
}

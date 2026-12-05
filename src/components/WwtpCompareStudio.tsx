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
  Droplets,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import WwtpBim3dPanel from "@/components/WwtpBim3dPanel";
import WwtpScada4dView from "@/components/WwtpScada4dView";
import { attachNavPauseListener, isNavPaused } from "@/lib/nav-pause";
import {
  QCVN_COD_A,
  QCVN_NH4_A,
  WWTP_BIM_PRESETS,
  WWTP_SCENARIOS,
  computeWwtp24hCurves,
  evaluateWwtpFrame,
  getDefaultWwtpParams,
  type WwtpBimCode,
  type WwtpExpertParams,
  type WwtpScenarioId,
  type WwtpTankId,
} from "@/lib/wwtp-simulation";

type ViewMode = "3d" | "scada" | "split";
type ChartTab = "24h" | "stages";

export default function WwtpCompareStudio() {
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [chartTab, setChartTab] = useState<ChartTab>("24h");
  const [scenarioId, setScenarioId] = useState<WwtpScenarioId>("normal");
  const [bimCode, setBimCode] = useState<WwtpBimCode>("HTC-TPL-WT-02");
  const [params, setParams] = useState<WwtpExpertParams>(() =>
    getDefaultWwtpParams("normal")
  );
  const [showExpertDrawer, setShowExpertDrawer] = useState<boolean>(false);
  const [hour, setHour] = useState<number>(11.2);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2 | 4>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedTankId, setSelectedTankId] = useState<WwtpTankId>("AERO");

  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    let tid: number | null = null;
    try {
      const p = new URLSearchParams(window.location.search);
      const scParam = p.get("sc") as WwtpScenarioId | null;
      const modeParam = p.get("mode") as ViewMode | null;
      const bimParam = p.get("bim") as WwtpBimCode | null;
      const hParam = p.get("h");
      const fsParam = p.get("fs");
      const expertParam = p.get("expert");
      const playParam = p.get("play");

      const validSc =
        scParam && WWTP_SCENARIOS.some((s) => s.id === scParam) ? scParam : null;
      const validBim =
        bimParam && WWTP_BIM_PRESETS.some((b) => b.code === bimParam)
          ? bimParam
          : null;

      if (
        validSc ||
        modeParam ||
        validBim ||
        hParam !== null ||
        fsParam === "1" ||
        expertParam === "1" ||
        playParam === "0"
      ) {
        tid = window.setTimeout(() => {
          const targetSc = validSc ?? "normal";
          if (validSc) {
            setScenarioId(targetSc);
            setParams(getDefaultWwtpParams(targetSc));
          }
          if (validBim) setBimCode(validBim);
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
            if (Number.isFinite(parsedH) && parsedH >= 0 && parsedH <= 24) {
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
              const next = prev + stepDt * 1.15 * speed;
              return next >= 24 ? 0 : next;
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
    WWTP_SCENARIOS.find((s) => s.id === scenarioId) ?? WWTP_SCENARIOS[0];
  const activePreset =
    WWTP_BIM_PRESETS.find((b) => b.code === bimCode) ?? WWTP_BIM_PRESETS[0];

  const frame = useMemo(
    () => evaluateWwtpFrame(scenarioId, hour, params),
    [scenarioId, hour, params]
  );

  const curves = useMemo(
    () => computeWwtp24hCurves(scenarioId, params),
    [scenarioId, params]
  );

  const selectedTank =
    frame.tanks.find((t) => t.id === selectedTankId) ?? frame.tanks[2];

  const defParams = useMemo(
    () => getDefaultWwtpParams(scenarioId),
    [scenarioId]
  );

  const isCustomParams =
    params.flowM3d !== defParams.flowM3d ||
    params.codInMgL !== defParams.codInMgL ||
    params.nh4InMgL !== defParams.nh4InMgL ||
    Math.abs(params.doSetpointMgL - defParams.doSetpointMgL) > 0.05 ||
    params.mlssMgL !== defParams.mlssMgL ||
    params.recyclePct !== defParams.recyclePct;

  function selectScenario(id: WwtpScenarioId) {
    setScenarioId(id);
    setParams(getDefaultWwtpParams(id));
    setHour(id === "failure" ? 11.5 : id === "shock" ? 11.8 : 11.2);
    setIsPlaying(true);
  }

  function renderChart(dark: boolean) {
    if (chartTab === "stages") {
      const stages = [
        {
          label: "Đầu vào thô",
          cod: frame.codInMgL,
          nh4: frame.nh4InMgL,
        },
        ...frame.tanks.map((t) => ({
          label: t.bimTag,
          cod: t.codMgL,
          nh4: t.nh4MgL,
        })),
      ];
      const maxCod = Math.max(120, frame.codInMgL * 1.05);

      return (
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[10.5px]">
              <button
                type="button"
                onClick={() => setChartTab("24h")}
                className="px-2 py-0.5 rounded text-slate-300 hover:text-white font-semibold"
              >
                Diễn biến 24h COD · NH4 · DO
              </button>
              <button
                type="button"
                onClick={() => setChartTab("stages")}
                className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold"
              >
                Hồ sơ Giảm tải 5 Bể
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
            {stages.map((st) => {
              const pctW = Math.min(100, (st.cod / maxCod) * 100);
              const overCod = st.label === "T-06" && st.cod > QCVN_COD_A;
              return (
                <div key={st.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className={`font-semibold ${
                        dark ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      {st.label}
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        overCod
                          ? "text-rose-400"
                          : dark
                          ? "text-white"
                          : "text-slate-900"
                      }`}
                    >
                      COD {st.cod.toFixed(0)} mg/L · NH4 {st.nh4.toFixed(1)} mg/L
                    </span>
                  </div>
                  <div
                    className={`h-2 rounded-full overflow-hidden ${
                      dark ? "bg-slate-800" : "bg-slate-200"
                    }`}
                  >
                    <div
                      className={`h-full transition-all duration-150 ${
                        overCod ? "bg-rose-500" : "bg-sky-500"
                      }`}
                      style={{ width: `${pctW}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // 24h Dynamic Kinetics Chart (COD, NH4-N scaled, DO scaled)
    const cw = 440;
    const ch = 152;
    const padL = 36;
    const padR = 12;
    const padT = 12;
    const padB = 22;
    const iw = cw - padL - padR;
    const ih = ch - padT - padB;

    const codMax = Math.max(100, ...curves.codEff, 155);
    const toX = (h: number) => padL + (h / 24) * iw;
    const toYCod = (v: number) =>
      padT + ih - (Math.min(codMax, v) / codMax) * ih;
    const toYNh4 = (v: number) =>
      padT + ih - (Math.min(28, v) / 28) * ih;
    const toYDo = (v: number) =>
      padT + ih - (Math.min(4.2, v) / 4.2) * ih;

    const codPath = curves.codEff
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${toX(curves.hours[i]).toFixed(1)} ${toYCod(
            v
          ).toFixed(1)}`
      )
      .join(" ");

    const nh4Path = curves.nh4Eff
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${toX(curves.hours[i]).toFixed(1)} ${toYNh4(
            v
          ).toFixed(1)}`
      )
      .join(" ");

    const doPath = curves.doAero
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${toX(curves.hours[i]).toFixed(1)} ${toYDo(
            v
          ).toFixed(1)}`
      )
      .join(" ");

    const qcvnY = toYCod(QCVN_COD_A);
    const curX = toX(hour);

    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[10.5px]">
            <button
              type="button"
              onClick={() => setChartTab("24h")}
              className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold"
            >
              Diễn biến 24h COD · NH4 · DO
            </button>
            <button
              type="button"
              onClick={() => setChartTab("stages")}
              className="px-2 py-0.5 rounded text-slate-300 hover:text-white font-semibold"
            >
              Hồ sơ Giảm tải 5 Bể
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
          {/* Reference Grid Lines */}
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

          {/* Outage Window Shading for failure */}
          {scenarioId === "failure" && (
            <rect
              x={toX(9)}
              y={padT}
              width={toX(13) - toX(9)}
              height={ih}
              fill="rgba(244, 63, 94, 0.14)"
            />
          )}

          {/* QCVN 40:2025 COD = 75 mg/L */}
          <line
            x1={padL}
            y1={qcvnY}
            x2={cw - padR}
            y2={qcvnY}
            stroke="#ef4444"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text
            x={padL + 4}
            y={qcvnY - 3}
            fontSize="8.5"
            fontWeight="700"
            fill="#f87171"
          >
            QCVN Cột A ({QCVN_COD_A} mg/L)
          </text>

          {/* Curves */}
          <path d={doPath} fill="none" stroke="#34d399" strokeWidth="1.8" />
          <path d={nh4Path} fill="none" stroke="#f59e0b" strokeWidth="2.0" />
          <path d={codPath} fill="none" stroke="#38bdf8" strokeWidth="2.4" />

          {/* Current Time Cursor */}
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
            cy={toYCod(frame.effluentCodMgL)}
            r="3.8"
            fill="#38bdf8"
            stroke="#0f172a"
            strokeWidth="1.5"
          />
          <circle
            cx={curX}
            cy={toYNh4(frame.effluentNh4MgL)}
            r="3.4"
            fill="#f59e0b"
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
            {Math.round(codMax)}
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

          {[0, 6, 12, 18, 24].map((hTick) => (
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
          <span className="inline-flex items-center gap-1 text-sky-400 font-semibold">
            <span className="w-2.5 h-0.5 bg-sky-400 inline-block" /> COD đầu ra (
            {frame.effluentCodMgL.toFixed(1)})
          </span>
          <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
            <span className="w-2.5 h-0.5 bg-amber-400 inline-block" /> NH4-N (
            {frame.effluentNh4MgL.toFixed(2)})
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
            <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" /> DO Bể T-04 (
            {frame.aerotankDoMgL.toFixed(2)})
          </span>
        </div>
      </div>
    );
  }

  function renderTankList(dark: boolean) {
    return (
      <div className="space-y-1.5">
        {frame.tanks.map((t) => {
          const isSel = selectedTankId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTankId(t.id)}
              className={`w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2 ${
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
                  {t.bimTag} · {t.name}
                </div>
                <div
                  className={`text-[10.5px] ${
                    dark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  COD {t.codMgL.toFixed(0)} · NH4 {t.nh4MgL.toFixed(1)} · DO{" "}
                  {t.doMgL.toFixed(2)} · Mực {t.waterLevelPct}%
                </div>
              </div>
              <span
                className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  t.isExceeded
                    ? "bg-rose-500/20 border-rose-400/50 text-rose-400"
                    : "bg-emerald-500/15 border-emerald-400/40 text-emerald-500"
                }`}
              >
                {t.statusLabel}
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
              Tham số Chuyên gia Vận hành XLNT (BioWin 6.5 · ASM2d · PHREEQC)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setParams(getDefaultWwtpParams(scenarioId))}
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
                {params.flowM3d.toLocaleString("vi-VN")} m³/ng
              </span>
            </div>
            <input
              type="range"
              min={500}
              max={5000}
              step={100}
              value={params.flowM3d}
              onChange={(e) =>
                setParams((p) => ({ ...p, flowM3d: Number(e.target.value) }))
              }
              className="w-full accent-sky-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              Thay đổi tải thủy lực HRT
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>COD đầu vào</span>
              <span className="font-mono text-amber-400">
                {params.codInMgL} mg/L
              </span>
            </div>
            <input
              type="range"
              min={250}
              max={1600}
              step={25}
              value={params.codInMgL}
              onChange={(e) =>
                setParams((p) => ({ ...p, codInMgL: Number(e.target.value) }))
              }
              className="w-full accent-amber-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              Tải hữu cơ nguyên liệu thô
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>NH4-N đầu vào</span>
              <span className="font-mono text-orange-400">
                {params.nh4InMgL} mg/L
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={120}
              step={2}
              value={params.nh4InMgL}
              onChange={(e) =>
                setParams((p) => ({ ...p, nh4InMgL: Number(e.target.value) }))
              }
              className="w-full accent-orange-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              Nồng độ Amoni nước thải
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>DO mục tiêu T-04</span>
              <span className="font-mono text-emerald-400">
                {params.doSetpointMgL.toFixed(1)} mg/L
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={4.0}
              step={0.1}
              value={params.doSetpointMgL}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  doSetpointMgL: Number(e.target.value),
                }))
              }
              className="w-full accent-emerald-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              &lt; 1,0 làm đình trệ Nitrat hóa
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>Bùn MLSS</span>
              <span className="font-mono text-cyan-400">
                {params.mlssMgL.toLocaleString("vi-VN")} mg/L
              </span>
            </div>
            <input
              type="range"
              min={2000}
              max={8000}
              step={200}
              value={params.mlssMgL}
              onChange={(e) =>
                setParams((p) => ({ ...p, mlssMgL: Number(e.target.value) }))
              }
              className="w-full accent-cyan-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              Sinh khối bùn hoạt tính MBR
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className={labelCls}>Tuần hoàn nội R</span>
              <span className="font-mono text-indigo-400">
                {params.recyclePct}%
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={400}
              step={25}
              value={params.recyclePct}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  recyclePct: Number(e.target.value),
                }))
              }
              className="w-full accent-indigo-500"
            />
            <div className={`text-[10px] mt-0.5 ${subCls}`}>
              Điều tiết khử Nitơ tại Anoxic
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
                <Play className="w-3.5 h-3.5 fill-current" /> Chạy 24h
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
            title="Về 00:00"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <div className="font-mono text-xs font-bold text-sky-300 w-12">
            {frame.timeLabel}
          </div>

          <input
            aria-label="Thanh thời gian mô phỏng XLNT 24 giờ"
            type="range"
            min={0}
            max={24}
            step={0.1}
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
            <span className="text-slate-400">Mốc vận hành 24h:</span>
            {[
              { label: "04h Thấp điểm", h: 4.0 },
              { label: "11h Cao điểm / Sự cố", h: 11.2 },
              { label: "14h Hồi phục", h: 14.0 },
              { label: "20h Ca tối", h: 20.0 },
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
              Đầu vào:{" "}
              <strong className="text-white">
                {frame.codInMgL.toFixed(0)} mg/L
              </strong>
            </span>
            <span>
              <Droplets className="inline w-3.5 h-3.5 text-cyan-400 mr-1" />
              Đầu ra:{" "}
              <strong
                className={
                  frame.qcvnPass ? "text-emerald-300" : "text-rose-400"
                }
              >
                {frame.effluentCodMgL.toFixed(1)} mg/L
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
              viewMode === "split" ? "border-b lg:border-b-0 lg:border-r border-slate-800" : ""
            }`}
          >
            <WwtpBim3dPanel
              bimCode={bimCode}
              onChangeBimCode={setBimCode}
              frame={frame}
              selectedTankId={selectedTankId}
              onSelectTank={setSelectedTankId}
            />
          </div>
        )}
        {(viewMode === "scada" || viewMode === "split") && (
          <div className={`relative ${tallClass}`}>
            <WwtpScada4dView
              frame={frame}
              selectedTankId={selectedTankId}
              onSelectTank={setSelectedTankId}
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
          {WWTP_SCENARIOS.map((sc) => {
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
                    sc.id === "failure"
                      ? "bg-rose-500"
                      : sc.id === "shock"
                      ? "bg-amber-400"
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
            <div className="text-[10px] text-slate-400">COD đầu ra</div>
            <div
              className={`font-mono font-extrabold ${
                frame.effluentCodMgL > QCVN_COD_A
                  ? "text-rose-400"
                  : "text-sky-300"
              }`}
            >
              {frame.effluentCodMgL.toFixed(1)} mg/L
              <span className="ml-1 text-[10px] font-semibold opacity-80">
                ({frame.codPctQcvn}%)
              </span>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-lg bg-slate-900/95 border border-slate-800">
            <div className="text-[10px] text-slate-400">Amoni (NH4-N)</div>
            <div
              className={`font-mono font-extrabold ${
                frame.effluentNh4MgL > QCVN_NH4_A
                  ? "text-rose-400"
                  : "text-amber-300"
              }`}
            >
              {frame.effluentNh4MgL.toFixed(2)} mg/L
              <span className="ml-1 text-[10px] font-semibold opacity-80">
                ({frame.nh4PctQcvn}%)
              </span>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-lg bg-slate-900/95 border border-slate-800">
            <div className="text-[10px] text-slate-400">DO Aerotank T-04</div>
            <div
              className={`font-mono font-extrabold ${
                frame.aerotankDoMgL < 1.0
                  ? "text-rose-400"
                  : frame.aerotankDoMgL < 1.5
                  ? "text-amber-300"
                  : "text-emerald-300"
              }`}
            >
              {frame.aerotankDoMgL.toFixed(2)} mg/L
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-lg bg-slate-900/95 border border-slate-800 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] text-slate-400">
                {frame.emergencyBypassActive
                  ? "Van Hồ Sự Cố"
                  : "Điện thổi khí"}
              </div>
              <div
                className={`font-mono font-extrabold ${
                  frame.emergencyBypassActive
                    ? "text-rose-400"
                    : "text-emerald-300"
                }`}
              >
                {frame.emergencyBypassActive
                  ? "ĐANG MỞ 24H"
                  : `${frame.powerKwhPerM3.toFixed(2)} kWh/m³`}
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

  // Fullscreen SCADA Overlay Mode
  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-xs text-white">
          <div className="flex items-center gap-2">
            <Box className="w-4 h-4 text-emerald-400" />
            <span className="font-extrabold">
              4D Process Twin XLNT — {activePreset.title}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-800 p-0.5 rounded-lg">
              {(
                [
                  { id: "3d", label: "BIM 3D" },
                  { id: "scada", label: "SCADA 4D" },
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
      {/* Top Toolbar */}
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
                { id: "scada", label: "Cách 2 · SCADA 4D", icon: Activity },
                {
                  id: "split",
                  label: "Cách 3 · Song song BIM 3D + SCADA 4D",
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

      {/* Collapsible Expert Parameter Drawer */}
      {renderExpertDrawer(false)}

      {/* Main SCADA / BIM Window */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950 shadow-xl overflow-hidden">
        {renderHeaderBar(false)}
        {renderViewportGrid("h-[440px] lg:h-[470px]")}
        {renderPlaybackBar()}
      </div>

      {/* Analytics Row: 24h Curves / Stage Profile + Clickable 5 Tanks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          {renderChart(false)}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              Theo dõi Trạng thái 5 Bể (Nhấp chọn đồng bộ 3D)
            </h2>
            <span className="text-[11px] font-mono font-bold text-slate-500">
              {activePreset.code}
            </span>
          </div>
          {renderTankList(false)}
        </div>
      </div>

      {/* Bottom Engineering Evaluation & Recommendations */}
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
                ? "ĐẠT QCVN 40:2025/BTNMT (CỘT A)"
                : frame.emergencyBypassActive
                ? "CẢNH BÁO — VAN CHUYỂN HỒ SỰ CỐ ĐANG MỞ"
                : "VƯỢT NGƯỠNG CỤC BỘ QCVN 40:2025"}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {scenario.name} · Bể đang chọn:{" "}
              <strong className="text-slate-900">
                {selectedTank.bimTag} ({selectedTank.name})
              </strong>
            </span>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            {scenario.summary} Hiện tại lúc{" "}
            <strong className="text-slate-900">{frame.timeLabel}</strong>, COD
            đầu ra đạt{" "}
            <strong className="text-slate-900">
              {frame.effluentCodMgL.toFixed(1)} mg/L
            </strong>{" "}
            (hiệu suất {frame.codRemovalPct}%), NH4-N{" "}
            <strong className="text-slate-900">
              {frame.effluentNh4MgL.toFixed(2)} mg/L
            </strong>
            , áp suất màng TMP{" "}
            <strong className="text-slate-900">
              {frame.tmpKpa.toFixed(1)} kPa
            </strong>
            .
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
            Tư vấn Thiết kế &amp; Vận hành XLNT HTC
          </Link>
          <p className="text-[11px] text-center text-slate-500">
            CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC
          </p>
        </div>
      </div>
    </div>
  );
}

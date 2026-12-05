"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  CheckCircle2,
  Columns2,
  FlaskConical,
  Gauge,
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
import River3dChannelView from "@/components/River3dChannelView";
import RiverSatelliteMapView from "@/components/RiverSatelliteMapView";
import { attachNavPauseListener, isNavPaused } from "@/lib/nav-pause";
import {
  OUTFALL_S_KM,
  RIVER_POLLUTANTS,
  RIVER_POLLUTANT_LIST,
  RIVER_SCENARIOS,
  TOTAL_RIVER_KM,
  computeRiver24hCurves,
  evaluateRiverFrame,
  formatPollutantValue,
  getDefaultRiverParams,
  type RiverDischargeMode,
  type RiverExpertParams,
  type RiverPollutantId,
  type RiverScenarioId,
  type RiverStation,
  type RiverTideRegime,
} from "@/lib/river-dispersion";

type ViewMode = "3d" | "map" | "split";
type ChartTab = "24h" | "profile";

export default function RiverCompareStudio() {
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [chartTab, setChartTab] = useState<ChartTab>("24h");
  const [scenarioId, setScenarioId] = useState<RiverScenarioId>("raw_spill");
  const [params, setParams] = useState<RiverExpertParams>(() =>
    getDefaultRiverParams("raw_spill", "COD", "bank")
  );
  const [showExpertDrawer, setShowExpertDrawer] = useState<boolean>(false);
  const [hour, setHour] = useState<number>(7.4);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2 | 4>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedStationId, setSelectedStationId] =
    useState<RiverStation["id"]>("S2");

  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    let tid: number | null = null;
    try {
      const p = new URLSearchParams(window.location.search);
      const scParam = p.get("sc") as RiverScenarioId | null;
      const modeParam = p.get("mode") as ViewMode | null;
      const polParam = p.get("pol") as RiverPollutantId | null;
      const dmParam = p.get("dm") as RiverDischargeMode | null;
      const fsParam = p.get("fs");
      const hParam = p.get("h");
      const expertParam = p.get("expert");
      const playParam = p.get("play");

      const validSc =
        scParam && RIVER_SCENARIOS.some((s) => s.id === scParam)
          ? scParam
          : null;
      const validPol =
        polParam && polParam in RIVER_POLLUTANTS ? polParam : null;
      const validDm =
        dmParam === "bank" || dmParam === "diffuser" ? dmParam : null;

      if (
        validSc ||
        modeParam ||
        validPol ||
        validDm ||
        fsParam === "1" ||
        hParam ||
        expertParam === "1" ||
        playParam === "0"
      ) {
        tid = window.setTimeout(() => {
          const targetSc = validSc ?? "raw_spill";
          const targetPol = validPol ?? "COD";
          const targetDm = validDm ?? "bank";
          if (validSc) setScenarioId(targetSc);
          if (validSc || validPol || validDm) {
            setParams(getDefaultRiverParams(targetSc, targetPol, targetDm));
          }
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
            if (Number.isFinite(parsedH) && parsedH >= 0 && parsedH < 24) {
              setHour(parsedH);
            }
          }
        }, 0);
      }
    } catch {
      // ignore invalid URL search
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
    RIVER_SCENARIOS.find((s) => s.id === scenarioId) ?? RIVER_SCENARIOS[0];
  const pollutantMeta = RIVER_POLLUTANTS[params.pollutant];

  const frame = useMemo(
    () => evaluateRiverFrame(scenarioId, hour, params),
    [scenarioId, hour, params]
  );
  const curves = useMemo(
    () => computeRiver24hCurves(scenarioId, params),
    [scenarioId, params]
  );

  const selectedStationReading =
    frame.stations.find((s) => s.station.id === selectedStationId) ??
    frame.stations[1];

  const selectedStationCurve =
    selectedStationId === "S1"
      ? curves.s1Conc
      : selectedStationId === "S2"
      ? curves.s2Conc
      : curves.s3Conc;

  const defaultForCurrent = useMemo(
    () =>
      getDefaultRiverParams(scenarioId, params.pollutant, params.dischargeMode),
    [scenarioId, params.pollutant, params.dischargeMode]
  );

  const isCustomParams =
    Math.abs(params.dyM2s - defaultForCurrent.dyM2s) > 0.01 ||
    Math.abs(params.dxM2s - defaultForCurrent.dxM2s) > 0.5 ||
    Math.abs(params.kdPerDay - defaultForCurrent.kdPerDay) > 0.01 ||
    params.tideRegime !== defaultForCurrent.tideRegime ||
    params.qDischargeM3d !== defaultForCurrent.qDischargeM3d ||
    params.cDischarge !== defaultForCurrent.cDischarge;

  const overallExceed =
    frame.maxConc > frame.limitConc ||
    (params.pollutant !== "TDS" && frame.minDo < scenario.doMinLimit);
  const overallWarn =
    !overallExceed &&
    (frame.maxConc > frame.bgConc + 0.72 * (frame.limitConc - frame.bgConc) ||
      (params.pollutant !== "TDS" && frame.minDo < 5.25));

  function selectScenario(id: RiverScenarioId) {
    setScenarioId(id);
    const nextDef = getDefaultRiverParams(
      id,
      params.pollutant,
      params.dischargeMode
    );
    setParams((prev) => ({
      ...prev,
      tideRegime: nextDef.tideRegime,
      qDischargeM3d: nextDef.qDischargeM3d,
      cDischarge: nextDef.cDischarge,
    }));
    if (id === "raw_spill") setHour(7.4);
    else if (id === "tidal_reverse") setHour(6.2);
    else setHour(11.0);
    setIsPlaying(true);
  }

  function selectPollutant(pol: RiverPollutantId) {
    const nextDef = getDefaultRiverParams(
      scenarioId,
      pol,
      params.dischargeMode
    );
    setParams((prev) => ({
      ...prev,
      pollutant: pol,
      kdPerDay: nextDef.kdPerDay,
      cDischarge: nextDef.cDischarge,
    }));
  }

  function toggleDischargeMode(dm: RiverDischargeMode) {
    setParams((prev) => ({ ...prev, dischargeMode: dm }));
  }

  function resetExpertParams() {
    setParams(
      getDefaultRiverParams(scenarioId, params.pollutant, params.dischargeMode)
    );
  }

  function renderChart(dark: boolean) {
    const cw = 440;
    const ch = 152;
    const padL = 40;
    const padR = 12;
    const padT = 14;
    const padB = 22;
    const iw = cw - padL - padR;
    const ih = ch - padT - padB;
    const polId = params.pollutant;
    const lim = frame.limitConc;

    if (chartTab === "profile") {
      const yMax = Math.max(
        lim * 1.4,
        ...frame.profile.map((n) => n.concEastBank)
      );
      const toX = (sKm: number) => padL + (sKm / TOTAL_RIVER_KM) * iw;
      const toYVal = (c: number) =>
        padT + ih - (Math.min(yMax, c) / yMax) * ih;
      const toYDo = (d: number) => padT + ih - (Math.min(8, d) / 8) * ih;

      const bankPath = frame.profile
        .map(
          (n, i) =>
            `${i === 0 ? "M" : "L"} ${toX(n.sKm).toFixed(1)} ${toYVal(
              n.concEastBank
            ).toFixed(1)}`
        )
        .join(" ");
      const centerPath = frame.profile
        .map(
          (n, i) =>
            `${i === 0 ? "M" : "L"} ${toX(n.sKm).toFixed(1)} ${toYVal(
              n.concCenter
            ).toFixed(1)}`
        )
        .join(" ");
      const doPath = frame.profile
        .map(
          (n, i) =>
            `${i === 0 ? "M" : "L"} ${toX(n.sKm).toFixed(1)} ${toYDo(
              n.doMgL
            ).toFixed(1)}`
        )
        .join(" ");

      const outX = toX(OUTFALL_S_KM);
      const limY = toYVal(lim);

      return (
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[10.5px]">
              <button
                type="button"
                onClick={() => setChartTab("24h")}
                className="px-2 py-0.5 rounded text-slate-300 hover:text-white font-semibold"
              >
                Diễn biến 24h
              </button>
              <button
                type="button"
                onClick={() => setChartTab("profile")}
                className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold"
              >
                Mặt cắt dọc sông 5 km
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
            className={`w-full h-auto rounded-xl border ${
              dark
                ? "bg-slate-950 border-slate-800"
                : "bg-slate-50 border-slate-200"
            }`}
          >
            <line
              x1={padL}
              y1={limY}
              x2={cw - padR}
              y2={limY}
              stroke="#ef4444"
              strokeWidth="1.3"
              strokeDasharray="4 3"
            />
            <text
              x={cw - padR - 4}
              y={Math.max(padT + 10, limY - 4)}
              textAnchor="end"
              fontSize="8.5"
              fontWeight="700"
              fill="#f87171"
            >
              {pollutantMeta.limitLabel}
            </text>

            <line
              x1={outX}
              y1={padT}
              x2={outX}
              y2={padT + ih}
              stroke="#fb923c"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <text
              x={outX + 3}
              y={padT + 10}
              fontSize="8.5"
              fontWeight="700"
              fill="#fdba74"
            >
              Cửa xả
            </text>

            <path d={bankPath} fill="none" stroke="#f97316" strokeWidth="2.1" />
            <path
              d={centerPath}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.0"
            />
            <path d={doPath} fill="none" stroke="#34d399" strokeWidth="1.8" />

            {[0, 1.65, 3.35, 5.0].map((k) => (
              <text
                key={k}
                x={toX(k)}
                y={ch - 6}
                textAnchor="middle"
                fontSize="9"
                fill={dark ? "#94a3b8" : "#64748b"}
              >
                {k.toFixed(1)} km
              </text>
            ))}
          </svg>

          <div
            className={`flex flex-wrap items-center gap-3 text-[10.5px] mt-1.5 ${
              dark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-orange-400 inline-block" /> Bờ Đông
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-sky-400 inline-block" /> Giữa sông
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" /> DO (0–8 mg/L)
            </span>
          </div>
        </div>
      );
    }

    // 24h Curve view
    const yMax = Math.max(lim * 1.4, ...curves.maxConc);
    const toX = (h: number) => padL + (h / 23) * iw;
    const toY = (v: number) => padT + ih - (Math.min(yMax, v) / yMax) * ih;
    const maxPath = curves.maxConc
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`
      )
      .join(" ");
    const stPath = selectedStationCurve
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`
      )
      .join(" ");
    const limY = toY(lim);
    const playheadX = padL + (Math.min(23.99, frame.hour) / 23.99) * iw;

    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-[10.5px]">
            <button
              type="button"
              onClick={() => setChartTab("24h")}
              className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold"
            >
              Diễn biến 24h
            </button>
            <button
              type="button"
              onClick={() => setChartTab("profile")}
              className="px-2 py-0.5 rounded text-slate-300 hover:text-white font-semibold"
            >
              Mặt cắt dọc sông 5 km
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
                <text
                  x={3}
                  y={y + 3}
                  fontSize="9"
                  fill={dark ? "#94a3b8" : "#64748b"}
                >
                  {formatPollutantValue(polId, yMax * f)}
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
            {pollutantMeta.limitLabel}
          </text>

          <path d={maxPath} fill="none" stroke="#38bdf8" strokeWidth="2.2" />
          <path d={stPath} fill="none" stroke="#22c55e" strokeWidth="2.2" />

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
            cy={toY(frame.maxConc)}
            r="3.8"
            fill="#38bdf8"
            stroke="#fff"
            strokeWidth="1.3"
          />
          <circle
            cx={playheadX}
            cy={toY(selectedStationReading.conc)}
            r="3.8"
            fill="#22c55e"
            stroke="#fff"
            strokeWidth="1.3"
          />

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

        <div
          className={`flex flex-wrap items-center gap-3 text-[10.5px] mt-1.5 ${
            dark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-sky-400 inline-block" /> Đỉnh {pollutantMeta.shortLabel}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-emerald-500 inline-block" />{" "}
            {selectedStationReading.station.shortName}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-rose-500 inline-block" /> Ngưỡng{" "}
            {formatPollutantValue(polId, lim)}
          </span>
        </div>
      </div>
    );
  }

  function renderStationsList(dark: boolean) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-xs font-bold flex items-center gap-1.5 ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            <Gauge className="w-3.5 h-3.5 text-brand-500 shrink-0" />
            {dark ? "3 Điểm Quan trắc (Nhấp xem)" : "3 Điểm Quan trắc Sông (Nhấp xem biểu đồ)"}
          </span>
          <span
            className={`text-[10.5px] shrink-0 ${
              dark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Q_sông = {Math.round(frame.dischargeM3s)} m³/s
          </span>
        </div>

        <div className="space-y-1.5">
          {frame.stations.map((r) => {
            const selected = r.station.id === selectedStationId;
            const pct = Math.min(100, (r.conc / frame.limitConc) * 100);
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
            const valStr = formatPollutantValue(params.pollutant, r.conc);
            return (
              <button
                key={r.station.id}
                type="button"
                onClick={() => setSelectedStationId(r.station.id)}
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
                    {r.station.name}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-xs font-extrabold ${
                        dark ? "text-sky-300" : "text-slate-900"
                      }`}
                    >
                      {pollutantMeta.shortLabel} {valStr} · DO {r.doMgL.toFixed(1)}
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

  function renderPollutantAndModeRow() {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 mr-0.5">
            <FlaskConical className="w-3.5 h-3.5 text-sky-400" />
            Thông số:
          </span>
          {RIVER_POLLUTANT_LIST.map((pol) => {
            const active = params.pollutant === pol.id;
            return (
              <button
                key={pol.id}
                type="button"
                onClick={() => selectPollutant(pol.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  active
                    ? "bg-sky-600 text-white ring-1 ring-sky-400 shadow"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
              >
                {pol.label}
                {pol.uvDecay ? " (UV)" : ""}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg text-[11px]">
            <button
              type="button"
              onClick={() => toggleDischargeMode("bank")}
              className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                params.dischargeMode === "bank"
                  ? "bg-orange-600 text-white shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Xả ven bờ Đông
            </button>
            <button
              type="button"
              onClick={() => toggleDischargeMode("diffuser")}
              className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                params.dischargeMode === "diffuser"
                  ? "bg-sky-600 text-white shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Khuếch tán giữa sông
            </button>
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
            <span>Tham số 2D (Dy, Dx, kd, Triều, Q, C)</span>
            {isCustomParams && !showExpertDrawer && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            )}
          </button>
        </div>
      </div>
    );
  }

  function renderExpertDrawer() {
    if (!showExpertDrawer) return null;
    return (
      <div className="bg-slate-950/92 border border-slate-700/80 rounded-xl p-3 space-y-2.5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-800">
          <div className="text-[11px] text-slate-300">
            <b className="text-sky-300">Hiệu chỉnh Tham số Thủy động lực & Phát thải 2D</b>
            {" · "}
            <span>
              Tổng tải lượng xả:{" "}
              <b className="text-amber-300">{frame.massLoadDisplay}</b>
            </span>
          </div>
          <button
            type="button"
            onClick={resetExpertParams}
            className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[10.5px] font-bold text-slate-200 border border-slate-700"
          >
            Đặt lại mặc định
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-[11px]">
          {/* 1. Dy */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">
                Khuếch tán ngang D<sub>y</sub>
              </span>
              <span className="font-mono font-bold text-sky-300">
                {params.dyM2s.toFixed(2)} m²/s
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={2.5}
              step={0.05}
              value={params.dyM2s}
              onChange={(e) =>
                setParams((p) => ({ ...p, dyM2s: Number(e.target.value) }))
              }
              aria-label="Hệ số khuếch tán ngang Dy"
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>0,10 (Ôm sát bờ)</span>
              <span>2,50 (Loang ngang)</span>
            </div>
          </div>

          {/* 2. Dx */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">
                Khuếch tán dọc D<sub>x</sub>
              </span>
              <span className="font-mono font-bold text-sky-300">
                {params.dxM2s} m²/s
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={80}
              step={1}
              value={params.dxM2s}
              onChange={(e) =>
                setParams((p) => ({ ...p, dxM2s: Number(e.target.value) }))
              }
              aria-label="Hệ số khuếch tán dọc Dx"
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>5 m²/s</span>
              <span>80 m²/s</span>
            </div>
          </div>

          {/* 3. kd */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">
                Phân hủy bậc 1 k<sub>d</sub>
              </span>
              <span className="font-mono font-bold text-emerald-300">
                {params.kdPerDay.toFixed(2)} /ngày
                {pollutantMeta.uvDecay
                  ? ` (UV: ${frame.effectiveKdPerDay.toFixed(2)})`
                  : ""}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1.8}
              step={0.05}
              value={params.kdPerDay}
              onChange={(e) =>
                setParams((p) => ({ ...p, kdPerDay: Number(e.target.value) }))
              }
              aria-label="Hệ số phân hủy kd"
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>0,0 (Bảo toàn)</span>
              <span>1,80 (Phân hủy nhanh)</span>
            </div>
          </div>

          {/* 4. Tide Regime */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">
                Biên độ Thủy triều
              </span>
              <span className="font-mono font-bold text-sky-300">
                v = {frame.velocityMs.toFixed(2)} m/s
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ["neap", "Triều kém"],
                  ["mean", "Triều TB"],
                  ["spring", "Triều cường"],
                ] as Array<[RiverTideRegime, string]>
              ).map(([tr, lbl]) => (
                <button
                  key={tr}
                  type="button"
                  onClick={() =>
                    setParams((p) => ({ ...p, tideRegime: tr }))
                  }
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

          {/* 5. Q_xa */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">
                Lưu lượng xả Q<sub>xả</sub>
              </span>
              <span className="font-mono font-bold text-amber-300">
                {params.qDischargeM3d.toLocaleString("vi-VN")} m³/ngày
              </span>
            </div>
            <input
              type="range"
              min={2000}
              max={80000}
              step={1000}
              value={params.qDischargeM3d}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  qDischargeM3d: Number(e.target.value),
                }))
              }
              aria-label="Lưu lượng xả thải Q"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>2.000</span>
              <span>80.000 m³/ngày</span>
            </div>
          </div>

          {/* 6. C_xa */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-300 font-semibold">
                Nồng độ nguồn C<sub>xả</sub>
              </span>
              <span className="font-mono font-bold text-rose-300">
                {formatPollutantValue(params.pollutant, params.cDischarge)}{" "}
                {pollutantMeta.unit}
              </span>
            </div>
            <input
              type="range"
              min={pollutantMeta.cMin}
              max={pollutantMeta.cMax}
              step={pollutantMeta.cStep}
              value={params.cDischarge}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  cDischarge: Number(e.target.value),
                }))
              }
              aria-label="Nồng độ xả thải C"
              className="w-full accent-rose-400 cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-400">
              <span>
                {formatPollutantValue(params.pollutant, pollutantMeta.cMin)}
              </span>
              <span>
                {formatPollutantValue(params.pollutant, pollutantMeta.cMax)}{" "}
                {pollutantMeta.unit}
              </span>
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
                <Play className="w-3.5 h-3.5 fill-current" /> Chạy Time-lapse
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
            <span className="text-slate-400 font-semibold">Mốc thủy triều:</span>
            {[
              { h: 6.2, lbl: "06h15 Triều lên đẩy ngược" },
              { h: 9.2, lbl: "09h15 Nước đứng" },
              { h: 12.5, lbl: "12h30 Triều rút xuôi dòng" },
              { h: 18.8, lbl: "18h50 Triều tối" },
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
              Dòng chảy: <b className="text-white">{frame.tidePhaseLabel}</b> (
              {frame.velocityMs.toFixed(2)} m/s)
            </span>
            <span>
              Q<sub>sông</sub>:{" "}
              <b className="text-white">{Math.round(frame.dischargeM3s)} m³/s</b>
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
            {pollutantMeta.shortLabel} Cực đại
          </div>
          <div className="text-sm font-extrabold">
            {formatPollutantValue(params.pollutant, frame.maxConc)}{" "}
            <span className="text-[10px] font-normal">
              {pollutantMeta.unit}
            </span>
          </div>
        </div>

        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">
            DO min · QCVN 08
          </div>
          <div
            className={`text-sm font-extrabold ${
              frame.minDo < 5.0 ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {frame.minDo.toFixed(2)}{" "}
            <span className="text-[10px] font-normal text-slate-300">
              · {frame.qcvnGrade}
            </span>
          </div>
        </div>

        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">
            Bề rộng vệt / Sông
          </div>
          <div
            className={`text-sm font-extrabold ${
              frame.mixingZoneWidthPct > 33
                ? "text-rose-400"
                : "text-emerald-400"
            }`}
          >
            {frame.mixingZoneWidthPct}%{" "}
            <span className="text-[9.5px] font-normal text-slate-300">
              {frame.mixingZoneWidthPct <= 33 ? "(≤1/3 đạt)" : "(>1/3)"}
            </span>
          </div>
        </div>

        <div className="rounded-xl px-3 py-1.5 border bg-slate-950/80 border-slate-700/80 text-white">
          <div className="text-[10px] text-slate-400">Đoạn vượt Mức B</div>
          <div
            className={`text-sm font-extrabold ${
              frame.exceedLengthKm > 0 ? "text-rose-400" : "text-sky-300"
            }`}
          >
            {frame.exceedLengthKm.toFixed(2)} km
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
              lbl: "Cách 1 · 3D Dòng sông 2D",
              activeCls: "bg-brand-600 text-white shadow",
            },
            {
              id: "map" as const,
              icon: MapIcon,
              lbl: "Cách 2 · Vệ tinh 2D (Z15)",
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
        {RIVER_SCENARIOS.map((sc) => {
          const active = sc.id === scenarioId;
          const dot =
            sc.id === "dry_normal" || sc.id === "wet_quota"
              ? "bg-emerald-400"
              : sc.id === "tidal_reverse"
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
                  Lan truyền Sông 2D · {scenario.shortName} ·{" "}
                  {pollutantMeta.label}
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
          {renderPollutantAndModeRow()}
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
                <River3dChannelView
                  frame={frame}
                  selectedStationId={selectedStationId}
                  onSelectStation={setSelectedStationId}
                />
              </div>
            )}
            {(viewMode === "map" || viewMode === "split") && (
              <div className="min-h-[240px] h-full">
                <RiverSatelliteMapView
                  frame={frame}
                  selectedStationId={selectedStationId}
                  onSelectStation={setSelectedStationId}
                />
              </div>
            )}
          </div>

          <aside className="w-full lg:w-[345px] shrink-0 bg-slate-900/95 border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2.5 overflow-y-auto">
            {renderKpiStrip()}
            {renderChart(true)}
            {renderStationsList(true)}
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
              Lan truyền Ô nhiễm Sông 2D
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

          {renderPollutantAndModeRow()}
          {renderExpertDrawer()}

          {viewMode === "split" ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="h-[400px]">
                <River3dChannelView
                  frame={frame}
                  selectedStationId={selectedStationId}
                  onSelectStation={setSelectedStationId}
                />
              </div>
              <div className="h-[400px]">
                <RiverSatelliteMapView
                  frame={frame}
                  selectedStationId={selectedStationId}
                  onSelectStation={setSelectedStationId}
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-8 h-[460px]">
                {viewMode === "3d" ? (
                  <River3dChannelView
                    frame={frame}
                    selectedStationId={selectedStationId}
                    onSelectStation={setSelectedStationId}
                  />
                ) : (
                  <RiverSatelliteMapView
                    frame={frame}
                    selectedStationId={selectedStationId}
                    onSelectStation={setSelectedStationId}
                  />
                )}
              </div>
              <div className="lg:col-span-4 bg-slate-950/75 border border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-2.5 lg:h-[460px] overflow-y-auto">
                {renderChart(true)}
                {renderStationsList(true)}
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
                {renderStationsList(false)}
                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <Link
                    href="/mo-phong/htxlkt"
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    → Xem Time-Lapse Khí thải HTXLKT
                  </Link>
                  <Link
                    href="/lien-he"
                    className="px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold transition-colors"
                  >
                    Đặt Chạy MIKE+ 2D / Delft3D Cho Dự án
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
                  href="/mo-phong/htxlkt"
                  className="font-semibold text-brand-700 hover:underline"
                >
                  → Time-Lapse Khí thải
                </Link>
                <Link
                  href="/lien-he"
                  className="px-4 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold transition-colors"
                >
                  Đặt Chạy MIKE+ 2D Cho Dự án
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

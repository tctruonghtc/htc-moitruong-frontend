"use client";

import { AlertTriangle, CheckCircle2, Lightbulb, ShieldAlert } from "lucide-react";
import { interpolateSeriesAt, type SimModule, type SimScenario } from "@/data/simulations";

interface SimChartsPanelProps {
  module: SimModule;
  scenario: SimScenario;
  progress: number;
  onSeek: (p: number) => void;
}

export default function SimChartsPanel({
  module,
  scenario,
  progress,
  onSeek,
}: SimChartsPanelProps) {
  const current = interpolateSeriesAt(scenario.series, progress);
  const [m1, m2, m3] = module.metrics;

  const statusConfig =
    scenario.status === "DAT"
      ? {
          bg: "bg-emerald-50 border-emerald-200 text-emerald-900",
          badge: "bg-emerald-600 text-white",
          icon: CheckCircle2,
        }
      : scenario.status === "CANH_BAO"
      ? {
          bg: "bg-amber-50 border-amber-200 text-amber-900",
          badge: "bg-amber-600 text-white",
          icon: AlertTriangle,
        }
      : {
          bg: "bg-rose-50 border-rose-200 text-rose-900",
          badge: "bg-rose-600 text-white",
          icon: ShieldAlert,
        };

  const StatusIcon = statusConfig.icon;

  // Compute SVG polyline points for primary & secondary series
  const chartW = 360;
  const chartH = 148;
  const padL = 34;
  const padR = 10;
  const padT = 14;
  const padB = 24;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const pVals = scenario.series.map((d) => d.primary);
  const pMax = Math.max(
    ...pVals,
    m1.limit ? m1.limit * 1.15 : 0,
    1
  );
  const pMin = 0;

  const toX = (idx: number) =>
    padL + (idx / Math.max(1, scenario.series.length - 1)) * innerW;
  const toY = (v: number) =>
    padT + innerH - ((v - pMin) / Math.max(1e-6, pMax - pMin)) * innerH;

  const primaryPath = scenario.series
    .map((d, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(d.primary).toFixed(1)}`)
    .join(" ");

  const playheadX = padL + Math.max(0, Math.min(1, progress)) * innerW;
  const playheadY = toY(current.primary);

  const limitY = m1.limit !== undefined ? toY(m1.limit) : null;

  const metricValues = [
    { spec: m1, val: current.primary },
    { spec: m2, val: current.secondary },
    { spec: m3, val: current.tertiary },
  ];

  return (
    <div className="flex flex-col gap-3.5 text-sm">
      {/* Compliance Banner */}
      <div className={`rounded-xl border p-3.5 ${statusConfig.bg}`}>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusConfig.badge}`}>
            <StatusIcon className="w-3.5 h-3.5" />
            {scenario.statusLabel}
          </span>
          <span className="text-xs font-bold opacity-80">Mốc: {current.timeLabel}</span>
        </div>
        <p className="text-xs leading-relaxed opacity-90">{scenario.summary}</p>
      </div>

      {/* Live KPI Cards */}
      <div className="grid grid-cols-3 gap-2">
        {metricValues.map(({ spec, val }) => {
          const violated =
            spec.limit !== undefined &&
            (spec.limitMode === "min" ? val < spec.limit : val > spec.limit);
          return (
            <div
              key={spec.key}
              className={`rounded-xl p-2.5 border ${
                violated
                  ? "bg-rose-50/70 border-rose-300"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <div className="text-[11px] font-semibold text-slate-500 truncate">
                {spec.label}
              </div>
              <div
                className={`text-base font-extrabold mt-0.5 ${
                  violated ? "text-rose-700" : "text-slate-900"
                }`}
              >
                {val.toFixed(spec.decimals ?? 1)}
              </div>
              <div className="text-[10px] text-slate-500 flex items-center justify-between">
                <span>{spec.unit}</span>
                {spec.limit !== undefined && (
                  <span className="font-semibold">
                    {spec.limitMode === "min" ? `≥${spec.limit}` : `≤${spec.limit}`}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Synchronized SVG Time-Series Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-bold text-slate-800">
            Diễn biến {m1.label} ({m1.unit})
          </span>
          <span className="text-[11px] text-slate-500">Nhấp biểu đồ để tua nhanh</span>
        </div>

        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="w-full h-auto cursor-pointer select-none"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * chartW;
            const p = (relX - padL) / innerW;
            onSeek(Math.max(0, Math.min(1, p)));
          }}
        >
          {/* Horizontal grid lines */}
          {[0, 0.5, 1].map((f) => {
            const y = padT + innerH * (1 - f);
            const labelVal = (pMax * f).toFixed(pMax >= 20 ? 0 : 1);
            return (
              <g key={f}>
                <line
                  x1={padL}
                  y1={y}
                  x2={chartW - padR}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <text x={4} y={y + 3} fontSize="9" fill="#64748b">
                  {labelVal}
                </text>
              </g>
            );
          })}

          {/* QCVN Limit line */}
          {limitY !== null && limitY >= padT && limitY <= padT + innerH && (
            <g>
              <line
                x1={padL}
                y1={limitY}
                x2={chartW - padR}
                y2={limitY}
                stroke="#ef4444"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
              <text
                x={chartW - padR - 4}
                y={limitY - 4}
                textAnchor="end"
                fontSize="9"
                fontWeight="700"
                fill="#dc2626"
              >
                {m1.limitLabel ?? `Ngưỡng ${m1.limit}`}
              </text>
            </g>
          )}

          {/* Curve */}
          <path
            d={primaryPath}
            fill="none"
            stroke="#0284c7"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Playhead */}
          <line
            x1={playheadX}
            y1={padT}
            x2={playheadX}
            y2={padT + innerH}
            stroke="#16a34a"
            strokeWidth="1.5"
          />
          <circle
            cx={playheadX}
            cy={playheadY}
            r="4.5"
            fill="#16a34a"
            stroke="#ffffff"
            strokeWidth="1.5"
          />

          {/* X axis labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const idx = Math.round(f * (scenario.series.length - 1));
            const lbl = scenario.series[idx]?.timeLabel ?? "";
            return (
              <text
                key={f}
                x={padL + f * innerW}
                y={chartH - 6}
                textAnchor="middle"
                fontSize="9"
                fill="#64748b"
              >
                {lbl}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Insight & Recommendation */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
        <div>
          <div className="text-xs font-bold text-slate-900 mb-0.5">Phân tích Kỹ thuật</div>
          <p className="text-xs text-slate-600 leading-relaxed">{scenario.insight}</p>
        </div>
        <div className="pt-2 border-t border-slate-200/80 flex items-start gap-2">
          <Lightbulb className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-700 leading-relaxed">
            <span className="font-bold text-brand-800">Khuyến nghị HTC: </span>
            {scenario.recommendation}
          </div>
        </div>
      </div>
    </div>
  );
}

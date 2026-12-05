"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import SimVisualCanvas from "@/components/SimVisualCanvas";
import SimChartsPanel from "@/components/SimChartsPanel";
import type { SimModule } from "@/data/simulations";

interface SimStudioModalProps {
  module: SimModule;
  scenarioIndex: number;
  onScenarioChange: (idx: number) => void;
  onClose: () => void;
  onOpenCta: (module: SimModule) => void;
  onCopyLink: (code: string, scIndex: number) => void;
  copiedKey: string | null;
}

export default function SimStudioModal({
  module,
  scenarioIndex,
  onScenarioChange,
  onClose,
  onOpenCta,
  onCopyLink,
  copiedKey,
}: SimStudioModalProps) {
  const scenario =
    module.scenarios.find((s) => s.index === scenarioIndex) ??
    module.scenarios[0];

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [progress, setProgress] = useState(0.32);
  const [viewOption, setViewOption] = useState(module.subViews[0]?.id ?? "default");

  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }
    let rafId = 0;
    const tick = (now: number) => {
      if (typeof document !== "undefined" && document.hidden) {
        lastTimeRef.current = null;
        rafId = requestAnimationFrame(tick);
        return;
      }
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      } else {
        const dtSec = (now - lastTimeRef.current) / 1000;
        if (dtSec >= 0.085) {
          const stepDt = Math.min(0.18, dtSec);
          lastTimeRef.current = now;
          const cycleDuration = 14 / speed;
          startTransition(() => {
            setProgress((prev) => {
              const next = prev + stepDt / cycleDuration;
              return next >= 1 ? 0 : next;
            });
          });
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed]);

  const currentCopyKey = `${module.code}-${scenario.index}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-7xl h-[94vh] bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col">
        {/* Top Brand Bar */}
        <div className="px-4 py-3 bg-gradient-to-r from-brand-900 via-brand-800 to-accent-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-[10.5px] uppercase tracking-wider text-brand-100 font-semibold truncate">
              CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC · {module.code} · {module.qcvn}
            </div>
            <div className="text-sm sm:text-base font-bold truncate">
              {module.title}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onCopyLink(module.code, scenario.index)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
            >
              {copiedKey === currentCopyKey ? (
                <Check className="w-3.5 h-3.5 text-emerald-300" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {copiedKey === currentCopyKey ? "Đã chép link" : "Chép link kịch bản"}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng trình mô phỏng"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold transition-colors"
            >
              <X className="w-4 h-4" />
              Đóng
            </button>
          </div>
        </div>

        {/* Scenario Selector Strip */}
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {module.scenarios.map((sc) => {
              const active = sc.index === scenario.index;
              const dotColor =
                sc.status === "DAT"
                  ? "bg-emerald-400"
                  : sc.status === "CANH_BAO"
                  ? "bg-amber-400"
                  : "bg-rose-400";
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    onScenarioChange(sc.index);
                    setProgress(0.18);
                    setIsPlaying(true);
                  }}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? "bg-brand-600 text-white shadow-sm ring-1 ring-brand-400"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                  <span>{sc.shortName}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden xl:flex items-center gap-1.5">
            {module.engines.map((eng) => (
              <span
                key={eng}
                className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10.5px] font-medium text-sky-300"
              >
                {eng}
              </span>
            ))}
          </div>
        </div>

        {/* Main Studio Body */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden bg-slate-50">
          {/* Left: Interactive Canvas + Controls */}
          <div className="lg:w-[63%] flex flex-col p-3 sm:p-4 gap-3 bg-slate-950 min-h-[340px] lg:min-h-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                {module.subViews.map((sv) => (
                  <button
                    key={sv.id}
                    type="button"
                    onClick={() => setViewOption(sv.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      viewOption === sv.id
                        ? "bg-sky-500 text-white"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {sv.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-slate-400 font-medium">
                {module.scaleRef}
              </span>
            </div>

            <div className="flex-1 min-h-[260px]">
              <SimVisualCanvas
                module={module}
                scenario={scenario}
                progress={progress}
                isPlaying={isPlaying}
                viewOption={viewOption}
              />
            </div>

            {/* Transport / Playback Bar */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 flex flex-wrap items-center gap-3 text-white">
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
                    <Play className="w-3.5 h-3.5" />
                    Chạy 4D
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setProgress(0);
                  setIsPlaying(true);
                }}
                title="Chạy lại từ đầu"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <div className="flex-1 min-w-[140px] flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={1000}
                  value={Math.round(progress * 1000)}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setProgress(Number(e.target.value) / 1000);
                  }}
                  aria-label="Thanh tiến trình mô phỏng theo thời gian"
                  className="w-full accent-sky-400 cursor-pointer"
                />
                <span className="text-[11px] font-mono text-slate-300 w-10 text-right">
                  {Math.round(progress * 100)}%
                </span>
              </div>

              <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg">
                {([0.5, 1, 2] as const).map((sp) => (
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
          </div>

          {/* Right: Live Telemetry & Charts */}
          <div className="lg:w-[37%] overflow-y-auto p-4 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col justify-between gap-4">
            <SimChartsPanel
              module={module}
              scenario={scenario}
              progress={progress}
              onSeek={(p) => {
                setIsPlaying(false);
                setProgress(p);
              }}
            />

            <button
              type="button"
              onClick={() => onOpenCta(module)}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-700 hover:to-accent-700 text-white font-bold text-sm py-3 px-4 rounded-xl shadow-md transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Chạy mô phỏng bằng số liệu Dự án của bạn
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

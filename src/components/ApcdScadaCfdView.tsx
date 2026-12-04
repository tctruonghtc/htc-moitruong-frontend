"use client";

import type { ApcdFrame, ApcdStageId } from "@/lib/apcd-simulation";

export type ApcdInternalView = "process" | "cfd";

export interface ApcdScadaCfdViewProps {
  frame: ApcdFrame;
  selectedStageId: ApcdStageId;
  onSelectStage: (id: ApcdStageId) => void;
  internalView: ApcdInternalView;
  onChangeInternalView: (v: ApcdInternalView) => void;
}

export default function ApcdScadaCfdView({
  frame,
  selectedStageId,
  onSelectStage,
  internalView,
  onChangeInternalView,
}: ApcdScadaCfdViewProps) {
  const s1 = frame.stages[0];
  const s2 = frame.stages[1];
  const s3 = frame.stages[2];

  const isFault = frame.bagRuptureActive || !frame.scrubberPumpActive;
  const gacFrac = frame.gacSaturationPct / 100;

  return (
    <div className="relative w-full h-full bg-slate-950 flex flex-col justify-between overflow-hidden select-none">
      {/* Top Bar with Process <-> OpenFOAM CFD Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-800/90 bg-slate-900/80 text-[11px]">
        <div className="flex items-center gap-1 bg-slate-800/90 p-0.5 rounded-lg">
          <button
            type="button"
            onClick={() => onChangeInternalView("process")}
            className={`px-2.5 py-0.5 rounded-md font-bold transition-colors ${
              internalView === "process"
                ? "bg-brand-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Sơ đồ 4D &amp; Bão hòa GAC
          </button>
          <button
            type="button"
            onClick={() => onChangeInternalView("cfd")}
            className={`px-2.5 py-0.5 rounded-md font-bold transition-colors ${
              internalView === "cfd"
                ? "bg-sky-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Trường Vận tốc CFD 3D
          </button>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10.5px]">
          <span className="text-slate-400">
            Q khí:{" "}
            <strong className="text-sky-300">
              {frame.flowNm3h.toLocaleString("vi-VN")} Nm³/h
            </strong>
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">
            Tổng ΔP:{" "}
            <strong className="text-amber-300">{frame.totalDpPa} Pa</strong>
          </span>
        </div>
      </div>

      {/* Main SVG Viewport */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-2">
        {internalView === "process" ? (
          <svg
            viewBox="0 0 840 430"
            className="w-full h-full max-h-full"
            role="img"
            aria-label="Sơ đồ công nghệ 4D Hệ thống Xử lý Khí thải"
          >
            <defs>
              <pattern
                id="apcdGrid"
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="0.7"
                  opacity="0.55"
                />
              </pattern>
              <linearGradient id="gacBedGrad" x1="0" y1="1" x2="0" y2="0">
                <stop
                  offset="0%"
                  stopColor={frame.breakthroughActive ? "#e11d48" : "#f59e0b"}
                />
                <stop
                  offset={`${Math.max(5, frame.gacSaturationPct - 12)}%`}
                  stopColor={frame.breakthroughActive ? "#e11d48" : "#f59e0b"}
                />
                <stop
                  offset={`${Math.min(100, frame.gacSaturationPct + 8)}%`}
                  stopColor="#065f46"
                />
                <stop offset="100%" stopColor="#064e3b" />
              </linearGradient>
              <style>{`
                @keyframes apcdGasDash {
                  from { stroke-dashoffset: 32; }
                  to { stroke-dashoffset: 0; }
                }
                @keyframes apcdSprayDrop {
                  0% { transform: translateY(0px); opacity: 0.9; }
                  100% { transform: translateY(72px); opacity: 0.1; }
                }
                .gas-flow {
                  stroke-dasharray: 10 6;
                  animation: apcdGasDash 0.9s linear infinite;
                }
                .spray-drop-1 { animation: apcdSprayDrop 0.9s linear infinite; }
                .spray-drop-2 { animation: apcdSprayDrop 0.9s linear infinite 0.45s; }
              `}</style>
            </defs>

            <rect x="0" y="0" width="840" height="430" fill="#060d1a" />
            <rect x="0" y="0" width="840" height="430" fill="url(#apcdGrid)" />

            {/* Background Connecting Gas Ducts (drawn BEFORE chambers) */}
            <path
              d="M 54 190 L 700 190 L 700 240 L 770 240 L 770 72"
              fill="none"
              stroke="#1e293b"
              strokeWidth="18"
              strokeLinejoin="round"
            />
            <path
              d="M 54 190 L 700 190 L 700 240 L 770 240 L 770 72"
              fill="none"
              stroke={frame.plumeHex}
              strokeWidth="3.5"
              strokeLinejoin="round"
              className="gas-flow"
            />

            {/* NaOH Scrubber Sump Loop (drawn BEFORE boxes) */}
            <path
              d="M 380 288 L 380 356 L 298 356 L 298 118 L 336 118"
              fill="none"
              stroke={frame.scrubberPumpActive ? "#0284c7" : "#e11d48"}
              strokeWidth="4"
            />
            {frame.scrubberPumpActive && (
              <path
                d="M 380 288 L 380 356 L 298 356 L 298 118 L 336 118"
                fill="none"
                stroke="#bae6fd"
                strokeWidth="2"
                className="gas-flow"
              />
            )}

            {/* Influent Hood Box */}
            <rect
              x="12"
              y="148"
              width="52"
              height="84"
              rx="6"
              fill="#0f172a"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <text x="38" y="168" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="700">
              KHÍ THÔ
            </text>
            <text x="38" y="186" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="700">
              VOC {frame.vocInMgNm3}
            </text>
            <text x="38" y="202" textAnchor="middle" fill="#38bdf8" fontSize="9" fontWeight="700">
              SO2 {frame.so2InMgNm3}
            </text>
            <text x="38" y="218" textAnchor="middle" fill="#f472b6" fontSize="9" fontWeight="700">
              PM {frame.pmInMgNm3}
            </text>

            {/* STAGE S1: Cyclone + Baghouse PTFE */}
            <g
              onClick={() => onSelectStage("BAGHOUSE")}
              className="cursor-pointer"
            >
              <rect
                x="110"
                y="94"
                width="156"
                height="196"
                rx="8"
                fill="#0f172a"
                stroke={
                  s1.isExceeded
                    ? "#f43f5e"
                    : selectedStageId === "BAGHOUSE"
                    ? "#38bdf8"
                    : "#475569"
                }
                strokeWidth={selectedStageId === "BAGHOUSE" || s1.isExceeded ? 2.5 : 1.5}
              />
              {/* 5 Hanging PTFE Filter Bags */}
              {[0, 1, 2, 3, 4].map((bi) => {
                const broken = frame.bagRuptureActive && bi === 2;
                return (
                  <rect
                    key={bi}
                    x={126 + bi * 26}
                    y={124}
                    width="16"
                    height={broken ? 78 : 112}
                    rx="4"
                    fill={broken ? "#881337" : "#1e293b"}
                    stroke={broken ? "#fb7185" : "#94a3b8"}
                    strokeWidth="1.5"
                    strokeDasharray={broken ? "4 2" : "none"}
                  />
                );
              })}
              {frame.bagRuptureActive && (
                <g>
                  <rect
                    x="126"
                    y="192"
                    width="124"
                    height="24"
                    rx="4"
                    fill="#881337"
                    stroke="#fb7185"
                  />
                  <text
                    x="188"
                    y="208"
                    textAnchor="middle"
                    fill="#ffe4e6"
                    fontSize="10"
                    fontWeight="800"
                  >
                    RÁCH TÚI LỌC PTFE!
                  </text>
                </g>
              )}
              <rect
                x="116"
                y="66"
                width="144"
                height="22"
                rx="5"
                fill={selectedStageId === "BAGHOUSE" ? "#0284c7" : "#1e293b"}
              />
              <text
                x="188"
                y="80"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                S1 · Cyclone &amp; Túi vải PTFE
              </text>
              <rect
                x="116"
                y="296"
                width="144"
                height="38"
                rx="6"
                fill="#09111e"
                stroke={s1.isExceeded ? "#e11d48" : "#334155"}
              />
              <text
                x="188"
                y="312"
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="9.5"
                fontWeight="700"
              >
                {s1.metricLabel}
              </text>
              <text
                x="188"
                y="326"
                textAnchor="middle"
                fill={s1.isExceeded ? "#fda4af" : "#38bdf8"}
                fontSize="9"
                fontWeight="600"
              >
                {s1.statusLabel}
              </text>
            </g>

            {/* STAGE S2: Wet Scrubber NaOH (PHREEQC) */}
            <g
              onClick={() => onSelectStage("SCRUBBER")}
              className="cursor-pointer"
            >
              <rect
                x="312"
                y="94"
                width="136"
                height="196"
                rx="8"
                fill="#0f172a"
                stroke={
                  s2.isExceeded
                    ? "#f43f5e"
                    : selectedStageId === "SCRUBBER"
                    ? "#38bdf8"
                    : "#475569"
                }
                strokeWidth={selectedStageId === "SCRUBBER" || s2.isExceeded ? 2.5 : 1.5}
              />
              {/* Packing bed */}
              <rect
                x="326"
                y="196"
                width="108"
                height="52"
                rx="4"
                fill="#082f49"
                stroke="#0ea5e9"
                strokeDasharray="4 3"
              />
              <text
                x="380"
                y="225"
                textAnchor="middle"
                fill="#7dd3fc"
                fontSize="9"
                fontWeight="700"
              >
                Đệm cầu Rauschering
              </text>
              {/* Liquid spray header & drops */}
              <line
                x1="330"
                y1="118"
                x2="430"
                y2="118"
                stroke={frame.scrubberPumpActive ? "#38bdf8" : "#f43f5e"}
                strokeWidth="3.5"
              />
              {frame.scrubberPumpActive ? (
                [0, 1, 2, 3, 4].map((di) => (
                  <circle
                    key={di}
                    cx={340 + di * 20}
                    cy="126"
                    r="2.4"
                    fill="#7dd3fc"
                    className={di % 2 === 0 ? "spray-drop-1" : "spray-drop-2"}
                  />
                ))
              ) : (
                <g>
                  <rect
                    x="322"
                    y="142"
                    width="116"
                    height="24"
                    rx="4"
                    fill="#881337"
                    stroke="#fb7185"
                  />
                  <text
                    x="380"
                    y="158"
                    textAnchor="middle"
                    fill="#ffe4e6"
                    fontSize="10"
                    fontWeight="800"
                  >
                    NGƯNG BƠM PHUN!
                  </text>
                </g>
              )}

              {/* Pump Box below S2 */}
              <rect
                x="312"
                y="346"
                width="136"
                height="28"
                rx="6"
                fill={frame.scrubberPumpActive ? "#082f49" : "#4c0519"}
                stroke={frame.scrubberPumpActive ? "#38bdf8" : "#fb7185"}
              />
              <text
                x="380"
                y="364"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="9.2"
                fontWeight="700"
              >
                {frame.scrubberPumpActive
                  ? `Bơm NaOH · pH ${frame.scrubberPh.toFixed(1)}`
                  : "BƠM TUẦN HOÀN TẮC"}
              </text>

              <rect
                x="318"
                y="66"
                width="124"
                height="22"
                rx="5"
                fill={selectedStageId === "SCRUBBER" ? "#0284c7" : "#1e293b"}
              />
              <text
                x="380"
                y="80"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                S2 · Tháp rửa NaOH
              </text>
              <rect
                x="318"
                y="296"
                width="124"
                height="38"
                rx="6"
                fill="#09111e"
                stroke={s2.isExceeded ? "#e11d48" : "#334155"}
              />
              <text
                x="380"
                y="312"
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="9.5"
                fontWeight="700"
              >
                {s2.metricLabel}
              </text>
              <text
                x="380"
                y="326"
                textAnchor="middle"
                fill={s2.isExceeded ? "#fda4af" : "#38bdf8"}
                fontSize="9"
                fontWeight="600"
              >
                {s2.statusLabel}
              </text>
            </g>

            {/* STAGE S3: GAC PSDM Saturation OR Zeolite Rotor + RTO 850°C */}
            <g
              onClick={() => onSelectStage("GAC_RTO")}
              className="cursor-pointer"
            >
              <rect
                x="492"
                y="94"
                width="172"
                height="196"
                rx="8"
                fill="#0f172a"
                stroke={
                  s3.isExceeded
                    ? "#f43f5e"
                    : selectedStageId === "GAC_RTO"
                    ? "#38bdf8"
                    : "#475569"
                }
                strokeWidth={selectedStageId === "GAC_RTO" || s3.isExceeded ? 2.5 : 1.5}
              />

              {frame.isRtoMode ? (
                <g>
                  {/* Zeolite Rotor + RTO 850°C */}
                  <circle
                    cx="536"
                    cy="192"
                    r="30"
                    fill="#0f766e"
                    fillOpacity="0.45"
                    stroke="#2dd4bf"
                    strokeWidth="2.5"
                    strokeDasharray="6 3"
                  />
                  <text
                    x="536"
                    y="190"
                    textAnchor="middle"
                    fill="#99f6e4"
                    fontSize="8.5"
                    fontWeight="800"
                  >
                    ZEOLITE
                  </text>
                  <text
                    x="536"
                    y="202"
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="8"
                  >
                    Cô đặc 10×
                  </text>
                  <rect
                    x="578"
                    y="142"
                    width="74"
                    height="100"
                    rx="6"
                    fill="#431407"
                    stroke="#fb923c"
                    strokeWidth="1.8"
                  />
                  <text
                    x="615"
                    y="184"
                    textAnchor="middle"
                    fill="#fed7aa"
                    fontSize="10"
                    fontWeight="800"
                  >
                    RTO 850°C
                  </text>
                  <text
                    x="615"
                    y="200"
                    textAnchor="middle"
                    fill="#2dd4bf"
                    fontSize="8.5"
                    fontWeight="700"
                  >
                    Khử VOC 96%
                  </text>
                </g>
              ) : (
                <g>
                  {/* Dynamic Mass Transfer Zone (MTZ) inside GAC Bed */}
                  <rect
                    x="510"
                    y="128"
                    width="136"
                    height="122"
                    rx="4"
                    fill="url(#gacBedGrad)"
                    stroke="#475569"
                    strokeWidth="1.4"
                  />
                  <line
                    x1="510"
                    y1={250 - 122 * Math.min(1, gacFrac)}
                    x2="646"
                    y2={250 - 122 * Math.min(1, gacFrac)}
                    stroke="#fef08a"
                    strokeWidth="2"
                    strokeDasharray="4 2"
                  />
                  <text
                    x="578"
                    y="150"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="9"
                    fontWeight="700"
                  >
                    Sóng MTZ Than GAC ({frame.gacSaturationPct}%)
                  </text>
                  <text
                    x="578"
                    y="272"
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="8.8"
                  >
                    Ẩm RH {frame.rhPct}% · VOC {frame.vocOutMgNm3} mg/Nm³
                  </text>
                  {frame.breakthroughActive && (
                    <g>
                      <rect
                        x="514"
                        y="174"
                        width="128"
                        height="24"
                        rx="4"
                        fill="#881337"
                        stroke="#fb7185"
                      />
                      <text
                        x="578"
                        y="190"
                        textAnchor="middle"
                        fill="#ffe4e6"
                        fontSize="10"
                        fontWeight="800"
                      >
                        XUYÊN THỦNG VOC!
                      </text>
                    </g>
                  )}
                </g>
              )}

              <rect
                x="498"
                y="66"
                width="160"
                height="22"
                rx="5"
                fill={selectedStageId === "GAC_RTO" ? "#0284c7" : "#1e293b"}
              />
              <text
                x="578"
                y="80"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                {s3.shortName}
              </text>
              <rect
                x="498"
                y="296"
                width="160"
                height="38"
                rx="6"
                fill="#09111e"
                stroke={s3.isExceeded ? "#e11d48" : "#334155"}
              />
              <text
                x="578"
                y="312"
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="9.5"
                fontWeight="700"
              >
                {s3.metricLabel}
              </text>
              <text
                x="578"
                y="326"
                textAnchor="middle"
                fill={s3.isExceeded ? "#fda4af" : "#38bdf8"}
                fontSize="9"
                fontWeight="600"
              >
                {s3.statusLabel}
              </text>
            </g>

            {/* STAGE S4: VFD Fan + Stack CEMS */}
            <g
              onClick={() => onSelectStage("STACK")}
              className="cursor-pointer"
            >
              {/* Fan housing */}
              <circle
                cx="700"
                cy="240"
                r="26"
                fill="#0f172a"
                stroke="#38bdf8"
                strokeWidth="2.5"
              />
              <text
                x="700"
                y="243"
                textAnchor="middle"
                fill="#e0f2fe"
                fontSize="8.5"
                fontWeight="800"
              >
                QUẠT VFD
              </text>

              {/* Vertical Stack */}
              <rect
                x="754"
                y="72"
                width="32"
                height="182"
                rx="3"
                fill="#0f172a"
                stroke={frame.qcvnPass ? "#10b981" : "#f43f5e"}
                strokeWidth="2"
              />
              {/* Exhaust Plume above Stack */}
              <ellipse
                cx="776"
                cy="42"
                rx="38"
                ry="16"
                fill={frame.plumeHex}
                opacity="0.52"
              />

              {/* QCVN Stack Badge */}
              <rect
                x="690"
                y="296"
                width="136"
                height="48"
                rx="7"
                fill={frame.qcvnPass ? "#064e3b" : "#881337"}
                stroke={frame.qcvnPass ? "#34d399" : "#fb7185"}
              />
              <text
                x="758"
                y="314"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="9.5"
                fontWeight="800"
              >
                {frame.qcvnPass
                  ? "ĐẠT QCVN 19:2024"
                  : isFault
                  ? "SỰ CỐ BỤI / SO2"
                  : "VƯỢT NGƯỠNG VOC"}
              </text>
              <text
                x="758"
                y="331"
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="8.8"
                fontWeight="600"
              >
                VOC {frame.vocOutMgNm3} · SO2 {frame.so2OutMgNm3}
              </text>
            </g>
          </svg>
        ) : (
          /* OpenFOAM 3D CFD Velocity & Pressure Contour View */
          <svg
            viewBox="0 0 840 430"
            className="w-full h-full max-h-full"
            role="img"
            aria-label="Trường Vận tốc Dòng khí OpenFOAM CFD 3D"
          >
            <defs>
              <linearGradient id="cfdJet" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.88" />
                <stop offset="28%" stopColor="#f59e0b" stopOpacity="0.72" />
                <stop offset="65%" stopColor="#22d3ee" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.78" />
              </linearGradient>
              <linearGradient id="cfdScale" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1d4ed8" />
                <stop offset="35%" stopColor="#06b6d4" />
                <stop offset="65%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
              <style>{`
                @keyframes cfdStream {
                  from { stroke-dashoffset: 36; }
                  to { stroke-dashoffset: 0; }
                }
                .cfd-vec {
                  stroke-dasharray: 12 6;
                  animation: cfdStream 0.7s linear infinite;
                }
              `}</style>
            </defs>

            <rect x="0" y="0" width="840" height="430" fill="#070f1e" />

            {/* Mesh outlines */}
            <rect
              x="28"
              y="62"
              width="784"
              height="282"
              rx="12"
              fill="#0b1629"
              stroke="#1e3a8a"
              strokeWidth="1.5"
            />
            <text
              x="44"
              y="88"
              fill="#e2e8f0"
              fontSize="11.5"
              fontWeight="800"
            >
              OpenFOAM v2512 · Trường Vận tốc &amp; Tổn thất Áp suất ΔP dọc Hệ thống
            </text>
            <text
              x="44"
              y="105"
              fill="#94a3b8"
              fontSize="9.5"
            >
              Vận tốc ống dẫn: {frame.gasVelMs} m/s · Lưu lượng{" "}
              {frame.flowNm3h.toLocaleString("vi-VN")} Nm³/h · Độ giảm ΔP:{" "}
              {frame.totalDpPa} Pa
            </text>

            {/* Continuous CFD Chamber Profile */}
            <path
              d="M 48 188 L 130 188 L 155 128 L 285 128 L 310 188 L 350 188 L 375 122 L 495 122 L 520 188 L 560 188 L 585 132 L 710 132 L 745 188 L 792 188 L 792 232 L 745 232 L 710 288 L 585 288 L 560 232 L 520 232 L 495 294 L 375 294 L 350 232 L 310 232 L 285 288 L 155 288 L 130 232 L 48 232 Z"
              fill="url(#cfdJet)"
              opacity="0.46"
              stroke="#38bdf8"
              strokeWidth="1.6"
            />

            {/* Animated CFD Velocity Vectors across all zones */}
            {[196, 210, 224].map((yy, idx) => (
              <path
                key={idx}
                d={`M 54 ${yy} C 160 ${yy - 36 + idx * 32}, 260 ${yy + 24 - idx * 18}, 340 ${yy} C 430 ${yy - 38 + idx * 34}, 520 ${yy + 20}, 620 ${yy} C 680 ${yy - 24 + idx * 20}, 740 ${yy}, 786 ${yy}`}
                fill="none"
                stroke="#f8fafc"
                strokeWidth="1.8"
                className="cfd-vec"
              />
            ))}

            {/* Pressure Drop Nodes */}
            {[
              { x: 220, lbl: "Baghouse S1", dp: s1.dpPa, v: "1,4 m/s (qua túi)" },
              { x: 435, lbl: "Scrubber S2", dp: s2.dpPa, v: "2,1 m/s (rỗng tháp)" },
              { x: 648, lbl: frame.isRtoMode ? "Zeolite+RTO" : "Than GAC S3", dp: s3.dpPa, v: "0,42 m/s (qua lớp)" },
            ].map((z) => (
              <g key={z.lbl}>
                <rect
                  x={z.x - 62}
                  y="302"
                  width="124"
                  height="34"
                  rx="6"
                  fill="#0f172a"
                  stroke="#334155"
                />
                <text
                  x={z.x}
                  y="316"
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="9.2"
                  fontWeight="700"
                >
                  {z.lbl}: ΔP {z.dp} Pa
                </text>
                <text
                  x={z.x}
                  y="329"
                  textAnchor="middle"
                  fill="#38bdf8"
                  fontSize="8.5"
                >
                  {z.v}
                </text>
              </g>
            ))}

            {/* CFD Velocity Color Scale Bar */}
            <rect
              x="48"
              y="366"
              width="260"
              height="10"
              rx="4"
              fill="url(#cfdScale)"
            />
            <text x="48" y="392" fill="#94a3b8" fontSize="9">
              0,4 m/s (Trong tháp)
            </text>
            <text x="178" y="392" textAnchor="middle" fill="#cbd5e1" fontSize="9">
              8,5 m/s
            </text>
            <text x="308" y="392" textAnchor="end" fill="#fca5a5" fontSize="9">
              {(frame.gasVelMs * 1.25).toFixed(1)} m/s (Cổ cút)
            </text>

            {/* Right Summary Box */}
            <rect
              x="530"
              y="358"
              width="270"
              height="38"
              rx="7"
              fill={frame.isRtoMode ? "#064e3b" : "#0f172a"}
              stroke={frame.isRtoMode ? "#34d399" : "#334155"}
            />
            <text
              x="665"
              y="374"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="9.5"
              fontWeight="700"
            >
              Tổng tổn thất ΔP = {frame.totalDpPa} Pa · Công suất quạt{" "}
              {frame.fanPowerKw} kW
            </text>
            <text
              x="665"
              y="388"
              textAnchor="middle"
              fill={frame.isRtoMode ? "#a7f3d0" : "#94a3b8"}
              fontSize="8.8"
            >
              {frame.isRtoMode
                ? `Cải tạo RTO giảm ${frame.dpReductionPct}% ΔP so với cấu hình GAC dày`
                : "Phân bố dòng đồng đều, tránh xoáy chết góc tháp"}
            </text>
          </svg>
        )}
      </div>
    </div>
  );
}

"use client";

import type { WwtpFrame, WwtpTankId } from "@/lib/wwtp-simulation";

interface WwtpScada4dViewProps {
  frame: WwtpFrame;
  selectedTankId: WwtpTankId;
  onSelectTank: (id: WwtpTankId) => void;
}

const TANK_BOXES: Array<{
  id: WwtpTankId;
  x: number;
  w: number;
  y: number;
  h: number;
  tag: string;
  title: string;
}> = [
  { id: "EQ", x: 64, w: 124, y: 122, h: 168, tag: "T-02", title: "Điều hòa (EQ)" },
  { id: "ANOXIC", x: 204, w: 124, y: 122, h: 168, tag: "T-03", title: "Thiếu khí Anoxic" },
  { id: "AERO", x: 344, w: 146, y: 122, h: 168, tag: "T-04", title: "Hiếu khí Aerotank" },
  { id: "MBR", x: 506, w: 128, y: 122, h: 168, tag: "T-05", title: "Màng MBR / Lắng" },
  { id: "DISINF", x: 650, w: 112, y: 136, h: 154, tag: "T-06", title: "Khử trùng & Ra" },
];

export default function WwtpScada4dView({
  frame,
  selectedTankId,
  onSelectTank,
}: WwtpScada4dViewProps) {
  const bypass = frame.emergencyBypassActive;
  const aerActive = frame.aerationActive;
  const qcvnPass = frame.qcvnPass;

  const pipeColorMain = "#38bdf8";
  const pipeColorOut = bypass ? "#ef4444" : qcvnPass ? "#10b981" : "#f59e0b";

  return (
    <div className="relative w-full h-full bg-slate-950 flex flex-col justify-between overflow-hidden select-none">
      {/* Top SCADA Header Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/90 bg-slate-900/75 text-[11px]">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              bypass
                ? "bg-rose-500 animate-ping"
                : qcvnPass
                ? "bg-emerald-400"
                : "bg-amber-400"
            }`}
          />
          <span className="font-bold text-slate-100">
            SCADA 4D Động học BioWin · ASM2d · PHREEQC
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10.5px]">
          <span className="text-slate-400">
            Q vào:{" "}
            <strong className="text-sky-300">{frame.inflowM3h} m³/h</strong>
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">
            Hiệu suất COD:{" "}
            <strong className="text-emerald-300">{frame.codRemovalPct}%</strong>
          </span>
        </div>
      </div>

      {/* Main Responsive P&ID Cutaway SVG */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-2">
        <svg
          viewBox="0 0 840 430"
          className="w-full h-full max-h-full"
          role="img"
          aria-label="Sơ đồ công nghệ SCADA 4D Trạm Xử lý Nước thải"
        >
          <defs>
            <pattern
              id="scadaGrid"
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
            <style>{`
              @keyframes htcFlowDash {
                from { stroke-dashoffset: 28; }
                to { stroke-dashoffset: 0; }
              }
              @keyframes htcBubbleRise {
                0% { transform: translateY(0px); opacity: 0.9; }
                100% { transform: translateY(-98px); opacity: 0.05; }
              }
              @keyframes htcMixerSpin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
              .flow-anim {
                stroke-dasharray: 8 6;
                animation: htcFlowDash 1.1s linear infinite;
              }
              .flow-anim-fast {
                stroke-dasharray: 9 5;
                animation: htcFlowDash 0.65s linear infinite;
              }
              .bubble-rise-1 { animation: htcBubbleRise 1.6s linear infinite; }
              .bubble-rise-2 { animation: htcBubbleRise 2.1s linear infinite 0.55s; }
              .bubble-rise-3 { animation: htcBubbleRise 1.4s linear infinite 1.05s; }
              .mixer-spin {
                transform-origin: 266px 245px;
                animation: htcMixerSpin 1.8s linear infinite;
              }
            `}</style>
          </defs>

          <rect x="0" y="0" width="840" height="430" fill="#060d1a" />
          <rect x="0" y="0" width="840" height="430" fill="url(#scadaGrid)" />

          {/* Influent Source T-01 */}
          <rect
            x="10"
            y="148"
            width="42"
            height="68"
            rx="6"
            fill="#0f172a"
            stroke="#475569"
            strokeWidth="1.5"
          />
          <text
            x="31"
            y="168"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9"
            fontWeight="700"
          >
            T-01
          </text>
          <text
            x="31"
            y="181"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="9"
            fontWeight="700"
          >
            VÀO
          </text>
          <text
            x="31"
            y="196"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="8.5"
            fontWeight="700"
          >
            {Math.round(frame.codInMgL)}
          </text>
          <text
            x="31"
            y="207"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="7.5"
          >
            mg/L
          </text>

          {/* Influent Pipe T-01 -> T-02 */}
          <line
            x1="52"
            y1="176"
            x2="64"
            y2="176"
            stroke={pipeColorMain}
            strokeWidth="5"
          />
          <line
            x1="52"
            y1="176"
            x2="64"
            y2="176"
            stroke="#e0f2fe"
            strokeWidth="2"
            className="flow-anim-fast"
          />

          {/* Inter-tank gravity / pumped pipes */}
          {[
            { x1: 188, x2: 204, y: 176 },
            { x1: 328, x2: 344, y: 176 },
            { x1: 490, x2: 506, y: 176 },
            { x1: 634, x2: 650, y: 184 },
          ].map((p, idx) => (
            <g key={idx}>
              <line
                x1={p.x1}
                y1={p.y}
                x2={p.x2}
                y2={p.y}
                stroke="#0369a1"
                strokeWidth="6"
              />
              <line
                x1={p.x1}
                y1={p.y}
                x2={p.x2}
                y2={p.y}
                stroke="#7dd3fc"
                strokeWidth="2.2"
                className="flow-anim"
              />
            </g>
          ))}

          {/* Overhead Internal Recycle Line R (T-04 -> T-03) */}
          <path
            d="M 454 122 L 454 88 L 236 88 L 236 122"
            fill="none"
            stroke="#0284c7"
            strokeWidth="3.5"
          />
          <path
            d="M 454 122 L 454 88 L 236 88 L 236 122"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="1.8"
            className="flow-anim-fast"
          />
          <rect
            x="295"
            y="74"
            width="108"
            height="20"
            rx="5"
            fill="#0c4a6e"
            stroke="#38bdf8"
            strokeWidth="1"
          />
          <text
            x="349"
            y="87"
            textAnchor="middle"
            fill="#e0f2fe"
            fontSize="9.5"
            fontWeight="700"
          >
            Tuần hoàn nội R = {frame.recycleRatioPct}%
          </text>

          {/* Overhead Chemical Dosing PHREEQC into T-05 / T-06 */}
          <rect
            x="546"
            y="54"
            width="162"
            height="26"
            rx="6"
            fill="#1e1b4b"
            stroke="#818cf8"
            strokeWidth="1"
          />
          <text
            x="627"
            y="70"
            textAnchor="middle"
            fill="#c7d2fe"
            fontSize="9.5"
            fontWeight="700"
          >
            Hóa chất PAC / NaOCl (PHREEQC)
          </text>
          <line
            x1="585"
            y1="80"
            x2="585"
            y2="122"
            stroke="#a5b4fc"
            strokeWidth="2"
            className="flow-anim"
          />
          <line
            x1="690"
            y1="80"
            x2="690"
            y2="136"
            stroke="#a5b4fc"
            strokeWidth="2"
            className="flow-anim"
          />

          {/* Blower Cluster AB-01A/B + Underflow RAS & Emergency Bypass Pipes (Drawn BEFORE readout boxes) */}
          <g>
            {/* Underflow Sludge Return RAS (T-05 -> T-03) */}
            <path
              d="M 570 290 L 570 368 L 266 368 L 266 290"
              fill="none"
              stroke="#92400e"
              strokeWidth="3.5"
            />
            <path
              d="M 570 290 L 570 368 L 266 368 L 266 290"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.8"
              className="flow-anim"
            />
            <rect
              x="220"
              y="357"
              width="94"
              height="19"
              rx="4"
              fill="#451a03"
              stroke="#f59e0b"
              strokeWidth="1"
            />
            <text
              x="267"
              y="370"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="9"
              fontWeight="700"
            >
              Hồi lưu bùn RAS
            </text>

            {/* Air pipe to DIFF-02 */}
            <line
              x1="418"
              y1="346"
              x2="418"
              y2="290"
              stroke={aerActive ? "#0284c7" : "#e11d48"}
              strokeWidth="4"
            />
            {aerActive && (
              <line
                x1="418"
                y1="346"
                x2="418"
                y2="290"
                stroke="#e0f2fe"
                strokeWidth="2"
                className="flow-anim-fast"
              />
            )}
            <rect
              x="348"
              y="346"
              width="140"
              height="42"
              rx="8"
              fill={aerActive ? "#082f49" : "#4c0519"}
              stroke={aerActive ? "#38bdf8" : "#f43f5e"}
              strokeWidth="1.5"
            />
            <text
              x="418"
              y="364"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="9.8"
              fontWeight="800"
            >
              MÁY THỔI KHÍ AB-01A/B
            </text>
            <text
              x="418"
              y="379"
              textAnchor="middle"
              fill={aerActive ? "#7dd3fc" : "#fda4af"}
              fontSize="9.2"
              fontWeight="700"
            >
              {!aerActive
                ? "NGƯNG CẤP KHÍ (SỰ CỐ)"
                : frame.powerSavingPct > 5
                ? `AI VFD · Tiết kiệm ${frame.powerSavingPct}%`
                : `Đang chạy · DO ${frame.aerotankDoMgL.toFixed(2)} mg/L`}
            </text>
          </g>
          {/* 5 Cutaway Process Tanks */}
          {TANK_BOXES.map((box) => {
            const snap = frame.tanks.find((t) => t.id === box.id);
            const isSel = selectedTankId === box.id;
            const lvlPct = snap?.waterLevelPct ?? 80;
            const innerH = box.h - 14;
            const waterH = (innerH * lvlPct) / 100;
            const waterTopY = box.y + box.h - 4 - waterH;
            const strokeCol = snap?.isExceeded
              ? "#f43f5e"
              : isSel
              ? "#38bdf8"
              : "#475569";

            return (
              <g
                key={box.id}
                onClick={() => onSelectTank(box.id)}
                className="cursor-pointer"
              >
                {/* Concrete shell */}
                <rect
                  x={box.x}
                  y={box.y}
                  width={box.w}
                  height={box.h}
                  rx="8"
                  fill="#0f172a"
                  stroke={strokeCol}
                  strokeWidth={isSel || snap?.isExceeded ? 2.5 : 1.5}
                />

                {/* Tank Water Column */}
                <rect
                  x={box.x + 4}
                  y={waterTopY}
                  width={box.w - 8}
                  height={waterH}
                  rx="4"
                  fill={snap?.waterHex ?? "#0ea5e9"}
                  opacity="0.72"
                />
                {/* Bright water surface line */}
                <line
                  x1={box.x + 5}
                  y1={waterTopY}
                  x2={box.x + box.w - 5}
                  y2={waterTopY}
                  stroke="#e0f2fe"
                  strokeWidth="1.5"
                  opacity="0.85"
                />

                {/* Tank Internal Mechanical Details */}
                {box.id === "EQ" && (
                  <g>
                    <line
                      x1={box.x + 18}
                      y1={box.y + box.h - 12}
                      x2={box.x + box.w - 18}
                      y2={box.y + box.h - 12}
                      stroke="#94a3b8"
                      strokeWidth="3"
                    />
                    {aerActive &&
                      [0, 1, 2, 3].map((bi) => (
                        <circle
                          key={bi}
                          cx={box.x + 30 + bi * 22}
                          cy={box.y + box.h - 20}
                          r="2.2"
                          fill="#bae6fd"
                          className={
                            bi % 2 === 0 ? "bubble-rise-2" : "bubble-rise-3"
                          }
                        />
                      ))}
                  </g>
                )}

                {box.id === "ANOXIC" && (
                  <g>
                    {/* Submerged mixer shaft & impeller */}
                    <line
                      x1="266"
                      y1={box.y + 22}
                      x2="266"
                      y2="245"
                      stroke="#94a3b8"
                      strokeWidth="2.5"
                    />
                    <g className="mixer-spin">
                      <line
                        x1="246"
                        y1="245"
                        x2="286"
                        y2="245"
                        stroke="#e2e8f0"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </g>
                    <circle cx="266" cy="245" r="4" fill="#38bdf8" />
                  </g>
                )}

                {box.id === "AERO" && (
                  <g>
                    {/* Fine bubble diffuser header DIFF-02 */}
                    <line
                      x1={box.x + 16}
                      y1={box.y + box.h - 14}
                      x2={box.x + box.w - 16}
                      y2={box.y + box.h - 14}
                      stroke={aerActive ? "#38bdf8" : "#f43f5e"}
                      strokeWidth="4"
                    />
                    {aerActive ? (
                      [0, 1, 2, 3, 4, 5, 6, 7].map((bi) => (
                        <circle
                          key={bi}
                          cx={box.x + 22 + bi * 14}
                          cy={box.y + box.h - 22}
                          r={bi % 3 === 0 ? 3.2 : 2.3}
                          fill="#e0f2fe"
                          className={
                            bi % 3 === 0
                              ? "bubble-rise-1"
                              : bi % 3 === 1
                              ? "bubble-rise-2"
                              : "bubble-rise-3"
                          }
                        />
                      ))
                    ) : (
                      <g>
                        <rect
                          x={box.x + 16}
                          y={box.y + 62}
                          width={box.w - 32}
                          height="24"
                          rx="4"
                          fill="#881337"
                          stroke="#fb7185"
                        />
                        <text
                          x={box.x + box.w * 0.5}
                          y={box.y + 78}
                          textAnchor="middle"
                          fill="#ffe4e6"
                          fontSize="10"
                          fontWeight="800"
                        >
                          MẤT KHÍ (DO {frame.aerotankDoMgL.toFixed(2)})
                        </text>
                      </g>
                    )}
                  </g>
                )}

                {box.id === "MBR" && (
                  <g>
                    {/* Submerged hollow-fiber MBR cassette module */}
                    <rect
                      x={box.x + 24}
                      y={box.y + 48}
                      width={box.w - 48}
                      height="92"
                      rx="3"
                      fill="#0f172a"
                      fillOpacity="0.65"
                      stroke="#7dd3fc"
                      strokeWidth="1.5"
                    />
                    {[0, 1, 2, 3, 4].map((fi) => (
                      <line
                        key={fi}
                        x1={box.x + 34 + fi * 15}
                        y1={box.y + 54}
                        x2={box.x + 34 + fi * 15}
                        y2={box.y + 134}
                        stroke="#38bdf8"
                        strokeWidth="1.4"
                        strokeDasharray="3 2"
                      />
                    ))}
                    <rect
                      x={box.x + 18}
                      y={box.y + 150}
                      width={box.w - 36}
                      height="16"
                      rx="4"
                      fill="#082f49"
                      stroke="#38bdf8"
                      strokeWidth="0.8"
                    />
                    <text
                      x={box.x + box.w * 0.5}
                      y={box.y + 161}
                      textAnchor="middle"
                      fill="#e0f2fe"
                      fontSize="9"
                      fontWeight="700"
                    >
                      TMP: {frame.tmpKpa.toFixed(1)} kPa
                    </text>
                  </g>
                )}

                {box.id === "DISINF" && (
                  <g>
                    {/* Baffle contact channels */}
                    <line
                      x1={box.x + 38}
                      y1={box.y + 30}
                      x2={box.x + 38}
                      y2={box.y + box.h - 24}
                      stroke="#cbd5e1"
                      strokeWidth="2"
                      opacity="0.7"
                    />
                    <line
                      x1={box.x + 74}
                      y1={box.y + 52}
                      x2={box.x + 74}
                      y2={box.y + box.h - 6}
                      stroke="#cbd5e1"
                      strokeWidth="2"
                      opacity="0.7"
                    />
                  </g>
                )}

                {/* Tank Title Pill Above Tank */}
                <rect
                  x={box.x + 4}
                  y={box.y - 24}
                  width={box.w - 8}
                  height="20"
                  rx="5"
                  fill={isSel ? "#0284c7" : "#1e293b"}
                  stroke={isSel ? "#7dd3fc" : "#334155"}
                />
                <text
                  x={box.x + box.w * 0.5}
                  y={box.y - 11}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {box.tag} · {box.title}
                </text>

                {/* Live Telemetry Readout Under Tank */}
                <rect
                  x={box.x + 4}
                  y={box.y + box.h + 6}
                  width={box.w - 8}
                  height="38"
                  rx="6"
                  fill="#0f172a"
                  stroke={snap?.isExceeded ? "#e11d48" : "#334155"}
                />
                <text
                  x={box.x + box.w * 0.5}
                  y={box.y + box.h + 21}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  COD {snap?.codMgL.toFixed(0)} · NH4 {snap?.nh4MgL.toFixed(1)}
                </text>
                <text
                  x={box.x + box.w * 0.5}
                  y={box.y + box.h + 35}
                  textAnchor="middle"
                  fill={snap?.isExceeded ? "#fda4af" : "#38bdf8"}
                  fontSize="9"
                  fontWeight="600"
                >
                  {snap?.statusLabel}
                </text>
              </g>
            );
          })}

          {/* Effluent & Emergency Bypass Valve */}
          <line
            x1="762"
            y1="210"
            x2="826"
            y2="210"
            stroke={bypass ? "#334155" : pipeColorOut}
            strokeWidth="6"
          />
          {!bypass && (
            <line
              x1="762"
              y1="210"
              x2="826"
              y2="210"
              stroke="#ffffff"
              strokeWidth="2"
              className="flow-anim-fast"
            />
          )}
          <rect
            x="770"
            y="168"
            width="64"
            height="34"
            rx="6"
            fill={qcvnPass ? "#064e3b" : "#451a03"}
            stroke={qcvnPass ? "#34d399" : "#f59e0b"}
          />
          <text
            x="802"
            y="182"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="8.5"
            fontWeight="800"
          >
            {qcvnPass ? "ĐẠT CỘT A" : "VƯỢT"}
          </text>
          <text
            x="802"
            y="195"
            textAnchor="middle"
            fill={qcvnPass ? "#a7f3d0" : "#fde68a"}
            fontSize="8.5"
            fontWeight="700"
          >
            COD {frame.effluentCodMgL.toFixed(0)}
          </text>

          {/* Emergency Bypass Branch down to Ho Su Co 24h */}
          <path
            d="M 776 210 L 776 348"
            fill="none"
            stroke={bypass ? "#ef4444" : "#334155"}
            strokeWidth="5"
          />
          {bypass && (
            <path
              d="M 776 210 L 776 348"
              fill="none"
              stroke="#fecdd3"
              strokeWidth="2"
              className="flow-anim-fast"
            />
          )}
          <rect
            x="644"
            y="348"
            width="178"
            height="42"
            rx="8"
            fill={bypass ? "#881337" : "#0f172a"}
            stroke={bypass ? "#fb7185" : "#475569"}
            strokeWidth={bypass ? 2 : 1.2}
          />
          <text
            x="733"
            y="366"
            textAnchor="middle"
            fill={bypass ? "#ffffff" : "#94a3b8"}
            fontSize="10"
            fontWeight="800"
          >
            HỒ SỰ CỐ 24H ({bypass ? "ĐANG CHỨA" : "DỰ PHÒNG"})
          </text>
          <text
            x="733"
            y="381"
            textAnchor="middle"
            fill={bypass ? "#fecdd3" : "#64748b"}
            fontSize="8.8"
            fontWeight="600"
          >
            {bypass
              ? "Van liên động ĐANG MỞ — Ngăn xả ra nguồn"
              : "Van liên động ĐÓNG · Đạt QCVN 40:2025"}
          </text>
        </svg>
      </div>
    </div>
  );
}

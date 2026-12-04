"use client";

import { useEffect, useRef } from "react";
import { interpolateSeriesAt, type SimModule, type SimScenario } from "@/data/simulations";

interface SimVisualCanvasProps {
  module: SimModule;
  scenario: SimScenario;
  progress: number;
  isPlaying: boolean;
  viewOption: string;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#08121e";
  ctx.fillRect(0, 0, w, h);

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
  grad.addColorStop(0, "rgba(14, 165, 233, 0.08)");
  grad.addColorStop(1, "rgba(2, 6, 23, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 1;
  const step = 36;
  ctx.beginPath();
  for (let x = 0; x < w; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = 0; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
}

function drawLegend(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  title: string,
  stops: Array<{ color: string; label: string }>
) {
  const boxW = Math.min(340, w - 28);
  const boxH = 44;
  const x = 14;
  const y = h - boxH - 12;

  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 10px 'Segoe UI', Arial, sans-serif";
  ctx.fillText(title, x + 10, y + 14);

  const segW = (boxW - 20) / stops.length;
  stops.forEach((s, i) => {
    const sx = x + 10 + i * segW;
    ctx.fillStyle = s.color;
    ctx.fillRect(sx, y + 20, segW - 2, 7);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(s.label, sx, y + 38);
  });
}

function drawHudChip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  accent = "#38bdf8"
) {
  ctx.font = "600 11px 'Segoe UI', Arial, sans-serif";
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, tw + 20, 24, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.fillText(text, x + 10, y + 15.5);
}

export default function SimVisualCanvas({
  module,
  scenario,
  progress,
  isPlaying,
  viewOption,
}: SimVisualCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ module, scenario, progress, isPlaying, viewOption });

  useEffect(() => {
    stateRef.current = { module, scenario, progress, isPlaying, viewOption };
  }, [module, scenario, progress, isPlaying, viewOption]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    let width = 800;
    let height = 450;
    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, rect.width);
      height = Math.max(260, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    let rafId = 0;
    const startMs = performance.now();

    const renderFrame = (nowMs: number) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const { module: mod, scenario: scen, progress: prog, viewOption: subView } = stateRef.current;
      const animSec = (nowMs - startMs) / 1000;
      const val = interpolateSeriesAt(scen.series, prog);

      drawGrid(ctx, width, height);

      if (mod.visualType === "wwtp_twin") {
        drawWwtpTwin(ctx, width, height, scen, val, prog, animSec, subView);
      } else if (mod.visualType === "apcd_cfd") {
        drawApcdCfd(ctx, width, height, scen, val, prog, animSec, subView);
      } else if (mod.visualType === "river_plume") {
        drawRiverPlume(ctx, width, height, scen, val, prog, animSec, subView);
      } else if (mod.visualType === "coastal_3d") {
        drawCoastal3d(ctx, width, height, scen, val, prog, animSec, subView);
      } else if (mod.visualType === "air_dispersion") {
        drawAirDispersion(ctx, width, height, scen, val, prog, animSec, subView);
      } else {
        drawFlood2d(ctx, width, height, scen, val, prog, animSec, subView);
      }

      // Top-left live time & status HUD
      const badgeColor =
        scen.status === "DAT" ? "#22c55e" : scen.status === "CANH_BAO" ? "#f59e0b" : "#ef4444";
      drawHudChip(ctx, 14, 12, `Mốc thời gian: ${val.timeLabel} · ${scen.shortName}`, badgeColor);

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[300px] bg-[#08121e] rounded-xl overflow-hidden border border-slate-700/70">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}

type ValPoint = ReturnType<typeof interpolateSeriesAt>;

function drawWwtpTwin(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scen: SimScenario,
  val: ValPoint,
  prog: number,
  animSec: number,
  subView: string
) {
  const padX = Math.max(24, w * 0.05);
  const usableW = w - padX * 2;
  const tankY = h * 0.3;
  const tankH = Math.min(150, h * 0.36);
  const gap = Math.max(12, usableW * 0.025);
  const tankW = (usableW - gap * 4) / 5;

  const isFailure = scen.visualMode === "failure";
  const isShock = scen.visualMode === "shock";
  const isOpt = scen.visualMode === "optimized";
  const inEventWindow = (isFailure || isShock) && prog > 0.28 && prog < 0.78;
  const blowerOff = isFailure && prog > 0.34 && prog < 0.64;

  const tanks = [
    { name: "1. Điều hòa", sub: "San tải Q", fill: inEventWindow ? 0.88 : 0.68, color: "#0ea5e9", cod: isShock && inEventWindow ? 980 : 620 },
    { name: "2. Anoxic", sub: "Khử Nitrat", fill: 0.78, color: "#0284c7", cod: isShock && inEventWindow ? 460 : 280 },
    { name: "3. Aerotank MBR", sub: blowerOff ? "MẤT SỤC KHÍ!" : `DO ${val.tertiary.toFixed(2)} mg/L`, fill: 0.82, color: blowerOff ? "#ef4444" : isOpt ? "#10b981" : "#06b6d4", cod: Math.round(val.primary * 1.4) },
    { name: "4. Lắng / Màng", sub: "Tách bùn", fill: 0.74, color: inEventWindow && isFailure ? "#f59e0b" : "#14b8a6", cod: Math.round(val.primary * 1.1) },
    { name: "5. Đầu ra", sub: val.primary <= 75 ? "Đạt Cột A" : "Vượt Cột A", fill: 0.68, color: val.primary <= 75 ? "#22c55e" : "#ef4444", cod: Math.round(val.primary) },
  ];

  // Connecting pipes + animated flow pulses
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const x1 = padX + i * (tankW + gap) + tankW;
    const x2 = x1 + gap;
    const py = tankY + tankH * 0.42;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.beginPath();
    ctx.moveTo(x1, py);
    ctx.lineTo(x2, py);
    ctx.stroke();

    const dotX = x1 + ((animSec * 40) % gap);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(dotX, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // RAS Recycle line from tank 4 to tank 2
  const rasX4 = padX + 3 * (tankW + gap) + tankW * 0.5;
  const rasX2 = padX + 1 * (tankW + gap) + tankW * 0.5;
  const rasY = tankY + tankH + 22;
  ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(rasX4, tankY + tankH);
  ctx.lineTo(rasX4, rasY);
  ctx.lineTo(rasX2, rasY);
  ctx.lineTo(rasX2, tankY + tankH);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "600 10px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Tuần hoàn bùn RAS / Nội tuần hoàn R=250%", (rasX2 + rasX4) * 0.5 - 105, rasY + 14);

  tanks.forEach((tk, idx) => {
    const tx = padX + idx * (tankW + gap);
    // Tank shell
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = idx === 2 && blowerOff ? "#ef4444" : "rgba(148, 163, 184, 0.45)";
    ctx.lineWidth = idx === 2 && blowerOff ? 2 : 1.2;
    ctx.beginPath();
    ctx.roundRect(tx, tankY, tankW, tankH, 6);
    ctx.fill();
    ctx.stroke();

    // Water fill with wave
    const waterH = tankH * tk.fill;
    const wy = tankY + tankH - waterH;
    const grad = ctx.createLinearGradient(0, wy, 0, tankY + tankH);
    grad.addColorStop(0, tk.color + "aa");
    grad.addColorStop(1, tk.color + "33");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(tx + 2, tankY + tankH - 2);
    for (let sx = 0; sx <= tankW - 4; sx += 8) {
      const wave = Math.sin(animSec * 3 + sx * 0.08 + idx) * 2.2;
      ctx.lineTo(tx + 2 + sx, wy + wave);
    }
    ctx.lineTo(tx + tankW - 2, tankY + tankH - 2);
    ctx.closePath();
    ctx.fill();

    // Bubbles in Aerotank (idx 2) unless blowerOff
    if (idx === 2 && !blowerOff) {
      for (let b = 0; b < 14; b++) {
        const bx = tx + 10 + ((b * 17) % Math.max(12, tankW - 20));
        const by = tankY + tankH - 8 - (((animSec * (isOpt ? 34 : 26) + b * 23) % (waterH - 12)));
        ctx.fillStyle = "rgba(224, 242, 254, 0.72)";
        ctx.beginPath();
        ctx.arc(bx, by, 2 + (b % 2), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Labels
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 11.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(tk.name, tx + 6, tankY - 22);
    ctx.fillStyle = idx === 2 && blowerOff ? "#fca5a5" : "#94a3b8";
    ctx.font = "600 10px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(tk.sub, tx + 6, tankY - 8);

    // Subview profile bar overlay
    if (subView === "profile") {
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = "700 12px 'Segoe UI', Arial, sans-serif";
      ctx.fillText(`COD ~${tk.cod}`, tx + 8, tankY + tankH * 0.55);
    }
  });

  // Outlet KPI callout
  const outX = padX + 4 * (tankW + gap);
  const outOk = val.primary <= 75 && val.secondary <= 5;
  drawHudChip(
    ctx,
    Math.max(14, outX - 30),
    tankY + tankH + 40,
    `Đầu ra: COD ${val.primary.toFixed(1)} | NH4 ${val.secondary.toFixed(2)} mg/L`,
    outOk ? "#22c55e" : "#ef4444"
  );

  drawLegend(ctx, w, h, "Trạng thái sinh học & tuân thủ QCVN 40:2025", [
    { color: "#10b981", label: "Ổn định cao" },
    { color: "#06b6d4", label: "Bình thường" },
    { color: "#f59e0b", label: "Sốc tải" },
    { color: "#ef4444", label: "Mất khí/Vượt" },
  ]);
}

function drawApcdCfd(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scen: SimScenario,
  val: ValPoint,
  prog: number,
  animSec: number,
  subView: string
) {
  const padX = Math.max(24, w * 0.05);
  const usableW = w - padX * 2;
  const cy = h * 0.46;
  const unitW = Math.min(130, usableW * 0.17);
  const gap = (usableW - unitW * 4.4) / 4;

  const isFault = scen.visualMode === "fault" && prog > 0.18 && prog < 0.62;
  const isBreak = scen.visualMode === "breakthrough";
  const isOpt = scen.visualMode === "optimized";
  const vocRatio = clamp(val.primary / 150, 0, 1.3);

  const units = [
    { name: "1. Cyclone", desc: "Tách bụi thô", color: "#38bdf8", h: 110 },
    { name: "2. Túi lọc PTFE", desc: isFault ? "RÁCH TÚI LỌC!" : "Giữ 99,9% bụi", color: isFault ? "#ef4444" : "#22c55e", h: 120 },
    { name: "3. Tháp Rửa", desc: isFault ? "NGƯNG BƠM NaOH" : "Hấp thụ SO2/HCl", color: isFault ? "#ef4444" : "#0ea5e9", h: 132 },
    { name: isOpt ? "4. Rotor + RTO" : "4. Hấp phụ GAC", desc: isOpt ? "Đốt nhiệt 850°C" : isBreak ? `Bão hòa ${Math.min(100, Math.round(prog * 180))}%` : "Hấp phụ VOC", color: isOpt ? "#10b981" : vocRatio > 0.9 ? "#ef4444" : "#f59e0b", h: 124 },
  ];

  // Duct backbone
  ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(padX - 10, cy);
  ctx.lineTo(w - padX, cy);
  ctx.stroke();

  // Animated gas particles along duct
  for (let i = 0; i < 30; i++) {
    const px = padX + ((animSec * 90 + i * 32) % Math.max(100, usableW));
    const ratio = (px - padX) / Math.max(1, usableW);
    const py = cy + Math.sin(animSec * 5 + i) * (subView === "cfd" ? 12 : 4);
    ctx.fillStyle =
      ratio < 0.25
        ? "#94a3b8"
        : ratio < 0.55
        ? isFault
          ? "#ef4444"
          : "#38bdf8"
        : val.primary > 150
        ? "#f97316"
        : "#2dd4bf";
    ctx.beginPath();
    ctx.arc(px, py, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  units.forEach((u, idx) => {
    const ux = padX + idx * (unitW + gap);
    const uy = cy - u.h * 0.5;
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.strokeStyle = u.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(ux, uy, unitW, u.h, 8);
    ctx.fill();
    ctx.stroke();

    // CFD internal contour or packing graphic
    if (subView === "cfd") {
      const cfdGrad = ctx.createLinearGradient(ux, uy + u.h, ux + unitW, uy);
      cfdGrad.addColorStop(0, "rgba(56, 189, 248, 0.15)");
      cfdGrad.addColorStop(0.5, isOpt && idx === 3 ? "rgba(249, 115, 22, 0.55)" : "rgba(45, 212, 191, 0.35)");
      cfdGrad.addColorStop(1, u.color + "55");
      ctx.fillStyle = cfdGrad;
      ctx.fillRect(ux + 4, uy + 4, unitW - 8, u.h - 8);
    } else if (idx === 3 && !isOpt) {
      // GAC saturation fill
      const sat = clamp(isBreak ? prog * 2.2 : prog * 0.45, 0.08, 1);
      ctx.fillStyle = sat > 0.85 ? "rgba(239, 68, 68, 0.45)" : "rgba(245, 158, 11, 0.35)";
      ctx.fillRect(ux + 6, uy + u.h - (u.h - 14) * sat - 6, unitW - 12, (u.h - 14) * sat);
    } else if (idx === 2 && !isFault) {
      // Scrubber spray animation
      for (let d = 0; d < 8; d++) {
        const dx = ux + 14 + ((d * 19) % Math.max(12, unitW - 28));
        const dy = uy + 14 + ((animSec * 45 + d * 15) % (u.h - 28));
        ctx.fillStyle = "rgba(56, 189, 248, 0.7)";
        ctx.beginPath();
        ctx.arc(dx, dy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 11.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(u.name, ux + 6, uy - 18);
    ctx.fillStyle = u.color;
    ctx.font = "600 10px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(u.desc, ux + 6, uy - 5);
  });

  // Stack at far right
  const sx = w - padX - 24;
  ctx.fillStyle = "#334155";
  ctx.fillRect(sx, cy - 86, 20, 92);
  const plumeOk = val.primary <= 150 && val.secondary <= 250 && val.tertiary <= 30;
  for (let p = 0; p < 10; p++) {
    const t = ((animSec * 0.7 + p * 0.1) % 1);
    ctx.fillStyle = plumeOk ? `rgba(45, 212, 191, ${(1 - t) * 0.45})` : `rgba(239, 68, 68, ${(1 - t) * 0.65})`;
    ctx.beginPath();
    ctx.arc(sx + 10 + t * 55, cy - 92 - t * 40, 7 + t * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHudChip(
    ctx,
    w - 295,
    12,
    `Ống khói: VOC ${val.primary.toFixed(1)} | SO2 ${val.secondary.toFixed(1)} mg/Nm³`,
    plumeOk ? "#22c55e" : "#ef4444"
  );

  drawLegend(ctx, w, h, "Kiểm soát tải khí & bão hòa vật liệu", [
    { color: "#22c55e", label: "Đạt QCVN 19" },
    { color: "#38bdf8", label: "Rửa khí sạch" },
    { color: "#f59e0b", label: "Bão hòa dần" },
    { color: "#ef4444", label: "Xuyên thủng/Sự cố" },
  ]);
}

function drawRiverPlume(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scen: SimScenario,
  val: ValPoint,
  prog: number,
  animSec: number,
  subView: string
) {
  if (subView === "profile") {
    // Longitudinal DO sag & COD decay chart along 0..12 km
    const px = 54;
    const py = 56;
    const pw = w - 90;
    const ph = h - 130;

    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(px, py, pw, ph);

    // QCVN DO limit line (5.0 mg/L on 0..8 scale)
    const doLimitY = py + ph * (1 - 5.0 / 8.0);
    ctx.strokeStyle = "rgba(239, 68, 68, 0.7)";
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(px, doLimitY);
    ctx.lineTo(px + pw, doLimitY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fca5a5";
    ctx.font = "600 10px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("Ngưỡng DO tối thiểu QCVN 08:2023 (5,0 mg/L)", px + 8, doLimitY - 6);

    // Draw DO sag curve along river
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.beginPath();
    const sagDepth = 6.1 - val.secondary;
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const doVal = 6.1 - sagDepth * Math.exp(-Math.pow((u - 0.32) / 0.22, 2));
      const x = px + u * pw;
      const y = py + ph * (1 - clamp(doVal / 8.0, 0.05, 0.96));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Intake marker at +5.2 km (u = 0.43)
    const ix = px + 0.43 * pw;
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ix, py);
    ctx.lineTo(ix, py + ph);
    ctx.stroke();
    ctx.fillStyle = "#fde68a";
    ctx.fillText("Trạm cấp nước (+5,2 km)", ix + 6, py + 16);

    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("0 km (Điểm xả)", px, py + ph + 16);
    ctx.fillText("+12 km (Hạ lưu)", px + pw - 85, py + ph + 16);
    drawLegend(ctx, w, h, "Mặt cắt dọc sông (DO Sag)", [
      { color: "#34d399", label: "Đường cong DO" },
      { color: "#ef4444", label: "Ngưỡng 5,0 mg/L" },
      { color: "#f59e0b", label: "Trạm cấp nước" },
    ]);
    return;
  }

  // 2D River corridor plan view
  const riverY = (x: number) => h * 0.5 + Math.sin(x * 0.008) * (h * 0.12);
  const riverHalfW = Math.min(58, h * 0.14);

  ctx.beginPath();
  for (let x = 0; x <= w; x += 12) {
    const y = riverY(x) - riverHalfW;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let x = w; x >= 0; x -= 12) {
    ctx.lineTo(x, riverY(x) + riverHalfW);
  }
  ctx.closePath();
  ctx.fillStyle = "#0c2d48";
  ctx.fill();
  ctx.strokeStyle = "#1e6091";
  ctx.lineWidth = 2;
  ctx.stroke();

  const isTidal = scen.visualMode === "tidal";
  const tidalBack = isTidal && (Math.sin(prog * Math.PI * 4) > 0.15);
  const flowDir = tidalBack ? -1 : 1;

  // River flow arrows
  for (let i = 0; i < 14; i++) {
    const ax = ((animSec * 45 * flowDir + i * (w / 14)) % w + w) % w;
    const ay = riverY(ax);
    ctx.strokeStyle = "rgba(125, 211, 252, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ax - 8 * flowDir, ay);
    ctx.lineTo(ax + 8 * flowDir, ay);
    ctx.lineTo(ax + 3 * flowDir, ay - 4);
    ctx.moveTo(ax + 8 * flowDir, ay);
    ctx.lineTo(ax + 3 * flowDir, ay + 4);
    ctx.stroke();
  }

  // Outfall point
  const outX = w * 0.28;
  const outY = riverY(outX) - riverHalfW + 4;

  // Dynamic plume
  const plumeLen =
    scen.visualMode === "spill"
      ? w * (0.2 + 0.52 * clamp(prog * 1.4, 0.1, 1))
      : tidalBack
      ? -w * 0.18
      : w * (0.22 + 0.16 * scen.severity);
  const plumeGrad = ctx.createLinearGradient(outX, outY, outX + plumeLen, riverY(outX + plumeLen));
  const coreColor =
    val.primary > 30 ? "rgba(239, 68, 68, 0.85)" : val.primary > 15 ? "rgba(245, 158, 11, 0.78)" : "rgba(56, 189, 248, 0.65)";
  plumeGrad.addColorStop(0, coreColor);
  plumeGrad.addColorStop(0.55, "rgba(245, 158, 11, 0.35)");
  plumeGrad.addColorStop(1, "rgba(14, 165, 233, 0)");

  ctx.fillStyle = plumeGrad;
  ctx.beginPath();
  ctx.ellipse(
    outX + plumeLen * 0.48,
    riverY(outX + plumeLen * 0.45) - riverHalfW * 0.2,
    Math.abs(plumeLen * 0.54),
    riverHalfW * (0.55 + 0.3 * scen.severity),
    0.05,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Outfall & Intake markers
  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.arc(outX, outY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fed7aa";
  ctx.font = "700 11px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Điểm xả thải (0 km)", outX - 42, outY - 14);

  const intakeX = w * 0.74;
  const intakeY = riverY(intakeX) - riverHalfW;
  ctx.fillStyle = "#22c55e";
  ctx.beginPath();
  ctx.arc(intakeX, intakeY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#bbf7d0";
  ctx.fillText("Trạm cấp nước (+5,2 km)", intakeX - 60, intakeY - 14);

  drawHudChip(
    ctx,
    w - 285,
    12,
    `COD: ${val.primary.toFixed(1)} mg/L · DO: ${val.secondary.toFixed(2)} mg/L`,
    val.secondary >= 5.0 && val.primary <= 15 ? "#22c55e" : "#ef4444"
  );

  drawLegend(ctx, w, h, tidalBack ? "PHA TRIỀU LÊN (ĐẨY NGƯỢC)" : "Vệt lan truyền chất ô nhiễm", [
    { color: "#0ea5e9", label: "Nền sạch" },
    { color: "#38bdf8", label: "Pha loãng" },
    { color: "#f59e0b", label: "Cảnh báo" },
    { color: "#ef4444", label: "Vượt chuẩn" },
  ]);
}

function drawCoastal3d(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scen: SimScenario,
  val: ValPoint,
  prog: number,
  animSec: number,
  subView: string
) {
  // Coastline on left/top-left
  const seaGrad = ctx.createLinearGradient(0, 0, w, h);
  seaGrad.addColorStop(0, "#0b2545");
  seaGrad.addColorStop(1, "#061529");
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 0, w, h);

  // Coastal land polygon
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.34, 0);
  ctx.quadraticCurveTo(w * 0.25, h * 0.35, w * 0.18, h * 0.55);
  ctx.quadraticCurveTo(w * 0.1, h * 0.78, 0, h * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ecological zone on upper-right coast
  ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
  ctx.strokeStyle = "rgba(52, 211, 153, 0.6)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.ellipse(w * 0.72, h * 0.25, 68, 34, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#6ee7b7";
  ctx.font = "600 10.5px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Vùng nuôi trồng & Bảo tồn", w * 0.64, h * 0.25);

  // Sigma layer multiplier
  const isOil = scen.visualMode === "oil_free" || scen.visualMode === "oil_contained";
  const isSalinity = scen.visualMode === "salinity";
  const layerFactor =
    subView === "surface" ? (isSalinity ? 0.65 : 1.0) : subView === "mid" ? 0.72 : isSalinity ? 1.15 : 0.32;

  const srcX = w * 0.24;
  const srcY = h * 0.48;

  // Tidal vector field
  for (let gx = w * 0.32; gx < w - 30; gx += 58) {
    for (let gy = 50; gy < h - 56; gy += 52) {
      const phase = animSec * 1.4 + gx * 0.01;
      const vx = Math.cos(phase * 0.4) * 12 + 8;
      const vy = Math.sin(phase * 0.4) * 6 - 4;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + vx, gy + vy);
      ctx.stroke();
    }
  }

  // Evolving 3D plume
  const reach =
    scen.visualMode === "oil_free"
      ? (0.2 + 0.52 * prog) * layerFactor
      : scen.visualMode === "oil_contained"
      ? 0.22 * layerFactor
      : 0.34 * layerFactor;

  const cx = srcX + w * reach * 0.65;
  const cy = srcY - h * reach * 0.28;
  const rx = Math.max(28, w * reach * 0.55);
  const ry = Math.max(20, h * reach * 0.36);

  const pGrad = ctx.createRadialGradient(srcX + rx * 0.25, srcY, 6, cx, cy, rx);
  if (isOil) {
    pGrad.addColorStop(0, "rgba(239, 68, 68, 0.85)");
    pGrad.addColorStop(0.5, "rgba(245, 158, 11, 0.52)");
    pGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
  } else if (scen.visualMode === "thermal") {
    pGrad.addColorStop(0, "rgba(249, 115, 22, 0.85)");
    pGrad.addColorStop(0.55, "rgba(250, 204, 21, 0.42)");
    pGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
  } else {
    pGrad.addColorStop(0, "rgba(56, 189, 248, 0.82)");
    pGrad.addColorStop(0.6, "rgba(167, 139, 250, 0.42)");
    pGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
  }

  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Containment boom for NEBA scenario
  if (scen.visualMode === "oil_contained") {
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.arc(srcX + 24, srcY - 8, 68, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fef08a";
    ctx.font = "700 10.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("Phao quây 2 lớp NEBA", srcX + 76, srcY + 54);
  }

  // Port / Outfall label
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.arc(srcX, srcY, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "700 11px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Cảng / Miệng xả", srcX - 95, srcY + 4);

  const layerTitle = subView === "surface" ? "Tầng Mặt (k=3)" : subView === "mid" ? "Tầng Giữa (k=2)" : "Tầng Đáy (k=1)";
  drawHudChip(
    ctx,
    w - 285,
    12,
    `${layerTitle} · ${val.primary.toFixed(2)} ${isOil ? "mg/L" : "Δ°C/‰"}`,
    scen.status === "DAT" ? "#22c55e" : "#f59e0b"
  );

  drawLegend(ctx, w, h, `Mô phỏng 3D Sigma — ${layerTitle}`, [
    { color: "#0b2545", label: "Nước nền" },
    { color: "#38bdf8", label: "Nhẹ / Mặn" },
    { color: "#f59e0b", label: "Trung bình" },
    { color: "#ef4444", label: "Đỉnh nồng độ" },
  ]);
}

function drawAirDispersion(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scen: SimScenario,
  val: ValPoint,
  prog: number,
  animSec: number,
  subView: string
) {
  const stackX = w * 0.28;
  const stackY = h * 0.56;

  // Distance rings (500m, 1000m)
  [85, 170].forEach((r, idx) => {
    ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(stackX, stackY, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#64748b";
    ctx.font = "10px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(idx === 0 ? "500 m" : "1.000 m", stackX + r - 18, stackY - 6);
  });

  const isAloha = scen.visualMode === "aloha";
  const isFailure = scen.visualMode === "apcd_fail";
  const windAngle =
    scen.visualMode === "normal_ne" ? 0.55 : -0.32 + Math.sin(prog * Math.PI * 2) * 0.12;

  // Animated wind streamlines
  for (let i = 0; i < 16; i++) {
    const t = ((animSec * 0.35 + i * 0.08) % 1);
    const sx = w * 0.1 + t * w * 0.8;
    const sy = h * 0.18 + ((i * 53) % (h * 0.65));
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(windAngle) * 28, sy + Math.sin(windAngle) * 28);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(stackX, stackY);
  ctx.rotate(windAngle);

  if (isAloha) {
    // 3 AEGL zones
    const scale = 0.55 + 0.55 * clamp(prog * 1.6, 0.15, 1);
    const zones = [
      { rx: 210 * scale, ry: 58 * scale, color: "rgba(250, 204, 21, 0.25)", stroke: "#facc15", label: "AEGL-1" },
      { rx: 125 * scale, ry: 36 * scale, color: "rgba(249, 115, 22, 0.42)", stroke: "#fb923c", label: "AEGL-2" },
      { rx: 64 * scale, ry: 20 * scale, color: "rgba(239, 68, 68, 0.68)", stroke: "#ef4444", label: "AEGL-3" },
    ];
    zones.forEach((z) => {
      ctx.fillStyle = z.color;
      ctx.strokeStyle = z.stroke;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(z.rx * 0.82, 0, z.rx, z.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else {
    const intensity = clamp(val.primary / 350, 0.18, 1.3);
    const len = 140 + 170 * clamp(intensity, 0.25, 1);
    const wid = 36 + 44 * intensity;
    const pGrad = ctx.createRadialGradient(len * 0.28, 0, 8, len * 0.45, 0, len * 0.62);
    if (isFailure && prog > 0.25 && prog < 0.72) {
      pGrad.addColorStop(0, "rgba(239, 68, 68, 0.85)");
      pGrad.addColorStop(0.5, "rgba(245, 158, 11, 0.52)");
      pGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
    } else {
      pGrad.addColorStop(0, "rgba(245, 158, 11, 0.65)");
      pGrad.addColorStop(0.5, "rgba(56, 189, 248, 0.35)");
      pGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
    }
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.ellipse(len * 0.48, 0, len * 0.55, wid, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Receptors
  const receptors = [
    { x: w * 0.62, y: h * 0.38, name: "Khu dân cư" },
    { x: w * 0.76, y: h * 0.52, name: "Trường học" },
    { x: w * 0.56, y: h * 0.72, name: "Bệnh viện" },
  ];
  receptors.forEach((r) => {
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(r.x, r.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 10.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(r.name, r.x + 8, r.y + 4);
  });

  // Stack origin
  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.arc(stackX, stackY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fed7aa";
  ctx.font = "700 11px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Nguồn phát thải / Bồn chứa", stackX - 65, stackY + 20);

  if (subView === "windrose") {
    const rx = w - 68;
    const ry = 95;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.beginPath();
    ctx.arc(rx, ry, 36, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI) / 4;
      const len = k === 7 || k === 3 ? 32 : 16;
      ctx.strokeStyle = k === 7 ? "#38bdf8" : "#64748b";
      ctx.lineWidth = k === 7 ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + Math.cos(ang) * len, ry + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 10px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("Hoa gió", rx - 18, ry + 50);
  }

  drawHudChip(
    ctx,
    w - 280,
    12,
    isAloha ? `Bán kính AEGL-1: ${Math.round(val.tertiary)} m` : `SO2 Max: ${val.primary.toFixed(1)} µg/m³`,
    val.primary <= 350 && !isAloha ? "#22c55e" : "#ef4444"
  );

  drawLegend(ctx, w, h, isAloha ? "Vành đai sự cố hóa chất ALOHA" : "Nồng độ phát tán QCVN 05:2023", [
    { color: "#38bdf8", label: "An toàn" },
    { color: "#facc15", label: isAloha ? "AEGL-1" : "Trung bình" },
    { color: "#fb923c", label: isAloha ? "AEGL-2" : "Cận ngưỡng" },
    { color: "#ef4444", label: isAloha ? "AEGL-3" : "Vượt QCVN" },
  ]);
}

function drawFlood2d(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scen: SimScenario,
  val: ValPoint,
  _prog: number,
  animSec: number,
  subView: string
) {
  const depthNorm = clamp(val.primary / 1.5, 0, 1);
  const isMitigated = scen.visualMode === "mitigated";
  const isHazard = subView === "hazard";

  // Catchment road & blocks
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.56);
  ctx.lineTo(w, h * 0.44);
  ctx.moveTo(w * 0.48, 0);
  ctx.lineTo(w * 0.52, h);
  ctx.stroke();

  // Main drainage canal at bottom
  ctx.fillStyle = "#0c4a6e";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.8);
  ctx.quadraticCurveTo(w * 0.5, h * 0.72, w, h * 0.82);
  ctx.lineTo(w, h * 0.89);
  ctx.quadraticCurveTo(w * 0.5, h * 0.79, 0, h * 0.87);
  ctx.closePath();
  ctx.fill();

  // Retention lake if mitigated
  if (isMitigated) {
    ctx.fillStyle = "rgba(16, 185, 129, 0.32)";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(w * 0.65, h * 0.24, 110, 68, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#a7f3d0";
    ctx.font = "700 10.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("Hồ điều hòa 3,2 ha + LID", w * 0.65 + 4, h * 0.24 - 7);
  }

  // Flood basins (2 low-lying areas)
  const zones = [
    { cx: w * 0.36, cy: h * 0.5, baseR: 135 },
    { cx: w * 0.62, cy: h * 0.56, baseR: 105 },
  ];
  zones.forEach((z, idx) => {
    const r = z.baseR * (0.28 + 0.85 * depthNorm) * (idx === 1 && isMitigated ? 0.35 : 1);
    if (r < 12) return;
    const fGrad = ctx.createRadialGradient(z.cx, z.cy, 6, z.cx, z.cy, r);
    if (isHazard && depthNorm > 0.4) {
      fGrad.addColorStop(0, "rgba(239, 68, 68, 0.85)");
      fGrad.addColorStop(0.5, "rgba(245, 158, 11, 0.58)");
      fGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
    } else {
      fGrad.addColorStop(0, depthNorm > 0.55 ? "rgba(239, 68, 68, 0.72)" : "rgba(14, 165, 233, 0.78)");
      fGrad.addColorStop(0.55, "rgba(56, 189, 248, 0.42)");
      fGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
    }
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.ellipse(z.cx, z.cy, r * 1.25, r * 0.78, -0.1, 0, Math.PI * 2);
    ctx.fill();
  });

  // Animated rainfall streaks proportional to val.tertiary (mm/h)
  const drops = Math.round(clamp(val.tertiary * 0.6, 0, 55));
  ctx.strokeStyle = "rgba(147, 197, 253, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let d = 0; d < drops; d++) {
    const rx = ((d * 97 + animSec * 120) % w);
    const ry = ((d * 61 + animSec * 360) % h);
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 12);
  }
  ctx.stroke();

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 10.5px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Trục giao thông chính", w * 0.14, h * 0.52);
  ctx.fillText("Kênh tiêu thoát hạ lưu", w * 0.44, h * 0.75);

  drawHudChip(
    ctx,
    w - 285,
    12,
    `Độ sâu Max: ${val.primary.toFixed(2)} m · Ngập >0,3m: ${val.secondary.toFixed(1)} ha`,
    val.primary <= 0.3 ? "#22c55e" : "#ef4444"
  );

  drawLegend(ctx, w, h, isHazard ? "Phân cấp nguy hiểm D×V (H1–H6)" : "Độ sâu ngập bề mặt (m)", [
    { color: "#38bdf8", label: isHazard ? "H1 An toàn" : "0,1–0,3 m" },
    { color: "#0284c7", label: isHazard ? "H2 Lưu ý" : "0,3–0,6 m" },
    { color: "#f59e0b", label: isHazard ? "H3 Xe nhỏ" : "0,6–1,0 m" },
    { color: "#ef4444", label: isHazard ? "H4+ Nguy hiểm" : "> 1,0 m" },
  ]);
}

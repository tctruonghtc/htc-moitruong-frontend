export type ApcdScenarioId =
  | "normal"
  | "gac_breakthrough"
  | "scrubber_fault"
  | "rto_retrofit";

export type ApcdStageId = "BAGHOUSE" | "SCRUBBER" | "GAC_RTO" | "STACK";

export type ApcdBimCode =
  | "HTC-TPL-AIR-09"
  | "HTC-TPL-AIR-03"
  | "HTC-TPL-AIR-06"
  | "HTC-TPL-AIR-13";

export const QCVN_VOC_B = 150; // QCVN 19:2024/BTNMT Cột B (mg/Nm³)
export const QCVN_SO2_B = 250; // mg/Nm³
export const QCVN_PM_B = 30; // mg/Nm³

export interface ApcdBimPreset {
  code: ApcdBimCode;
  shortLabel: string;
  title: string;
  capacityLabel: string;
  objects: number;
  triangles: number;
}

export const APCD_BIM_PRESETS: ApcdBimPreset[] = [
  {
    code: "HTC-TPL-AIR-09",
    shortLabel: "AIR-09 · Hóa chất 2 cấp + GAC",
    title: "Hệ thống Hấp thụ Hơi Axit 2 cấp Ca(OH)2/NaOH & Than hoạt tính VOC",
    capacityLabel: "44.000 Nm³/h",
    objects: 101,
    triangles: 36840,
  },
  {
    code: "HTC-TPL-AIR-03",
    shortLabel: "AIR-03 · Thủy sản Rửa ướt + AC",
    title: "Hệ thống XLKT & Khử mùi Chế biến Thủy sản (Rửa ướt đa cấp + Carbon)",
    capacityLabel: "40.000 Nm³/h",
    objects: 88,
    triangles: 30494,
  },
  {
    code: "HTC-TPL-AIR-06",
    shortLabel: "AIR-06 · In ấn VOC + RTO/NCG",
    title: "Hệ thống Xử lý Hơi dung môi VOC In ấn & Khí không ngưng NCG",
    capacityLabel: "41.000 Nm³/h",
    objects: 73,
    triangles: 25928,
  },
  {
    code: "HTC-TPL-AIR-13",
    shortLabel: "AIR-13 · Biomass Cyclone + Túi vải",
    title: "Hệ thống Lọc bụi Gỗ 2 tuyến & Khí thải Lò hơi Biomass Công suất lớn",
    capacityLabel: "370.000 Nm³/h",
    objects: 105,
    triangles: 43823,
  },
];

export interface ApcdScenarioMeta {
  id: ApcdScenarioId;
  index: number;
  shortName: string;
  name: string;
  badge: string;
  summary: string;
  recommendation: string;
}

export const APCD_SCENARIOS: ApcdScenarioMeta[] = [
  {
    id: "normal",
    index: 1,
    shortName: "1. Thiết kế 100%",
    name: "Vận hành Thiết kế 100% (Than Hoạt Tính Mới)",
    badge: "Chuẩn thiết kế",
    summary:
      "Hệ thống chạy ổn định 18.000 Nm³/h trong điều kiện tách ẩm tốt (RH 50%): Cyclone + Lọc túi PTFE giữ 99,99% bụi (0,05 mg/Nm³), tháp rửa NaOH khử SO2 đạt 63,8 mg/Nm³ và tháp GAC giữ tổng VOC < 48 mg/Nm³ suốt 140 giờ.",
    recommendation:
      "Theo dõi chênh áp túi vải (480–850 Pa) và duy trì pH dung dịch kiềm NaOH tuần hoàn 8,5–9,5.",
  },
  {
    id: "gac_breakthrough",
    index: 2,
    shortName: "2. Xuyên thủng GAC",
    name: "Bão hòa Than Hoạt Tính & Ẩm cao (RH 78%)",
    badge: "Cảnh báo vật liệu",
    summary:
      "Độ ẩm khí sau tháp rửa ướt lên tới RH 78% gây ngưng tụ mao quản trong lỗ xốp carbon, làm hụt 34% dung lượng hấp phụ và tạo hiện tượng đẩy bật (roll-up) Acetone/MEK qua ngưỡng 150 mg/Nm³ chỉ sau ~20 giờ.",
    recommendation:
      "Lắp bộ tách ẩm Demister + bộ gia nhiệt tăng nhiệt dòng khí lên ~45°C (RH < 50%) trước tháp GAC, hoặc nâng cấp Zeolite Rotor + RTO.",
  },
  {
    id: "scrubber_fault",
    index: 3,
    shortName: "3. Sự cố Rửa khí",
    name: "Sự cố Ngưng Bơm Tháp Rửa & Rách Túi Lọc (24h–78h)",
    badge: "Sự cố kép",
    summary:
      "Giả lập tắc béc phun / nhảy rơ-le bơm tuần hoàn tháp rửa NaOH trong khung giờ 24h–78h kết hợp rách 1 cụm túi vải PTFE: SO2 vọt lên 295 mg/Nm³ và bụi PM tăng lên 88,4 mg/Nm³ vượt chuẩn QCVN 19:2024.",
    recommendation:
      "Trang bị cảm biến lưu lượng ống đẩy tuần hoàn liên động bơm dự phòng và đầu đo bụi/chênh áp sau Baghouse báo động tụt ΔP đột ngột.",
  },
  {
    id: "rto_retrofit",
    index: 4,
    shortName: "4. Cải tạo RTO",
    name: "Cải tạo Tối ưu: PTFE + Zeolite Rotor + RTO 850°C",
    badge: "Đề xuất HTC",
    summary:
      "Thay thế lớp than GAC dày bằng Zeolite Rotor cô đặc 10× kết hợp buồng đốt nhiệt hoàn lưu RTO 850°C (Cantera) và đệm tháp rửa tổn thất thấp: VOC giữ ổn định ~18,7 mg/Nm³ bất chấp độ ẩm và tổng ΔP giảm 62%.",
    recommendation:
      "Giải pháp bền vững cho dây chuyền sơn, bao bì, hóa chất phát sinh VOC liên tục — giảm mạnh chi phí thay than & tiêu hủy CTNH.",
  },
];

export interface ApcdExpertParams {
  flowNm3h: number; // 5000..45000
  rhPct: number; // 35..90
  vocInMgNm3: number; // 100..900
  so2InMgNm3: number; // 150..1200
  pmInMgNm3: number; // 80..1200
  gacBedDepthM: number; // 0.4..1.8
}

export function getDefaultApcdParams(id: ApcdScenarioId): ApcdExpertParams {
  if (id === "gac_breakthrough") {
    return {
      flowNm3h: 18000,
      rhPct: 78,
      vocInMgNm3: 450,
      so2InMgNm3: 560,
      pmInMgNm3: 450,
      gacBedDepthM: 0.9,
    };
  }
  if (id === "rto_retrofit") {
    return {
      flowNm3h: 18000,
      rhPct: 72,
      vocInMgNm3: 450,
      so2InMgNm3: 560,
      pmInMgNm3: 450,
      gacBedDepthM: 1.0,
    };
  }
  return {
    flowNm3h: 18000,
    rhPct: 50,
    vocInMgNm3: 420,
    so2InMgNm3: 560,
    pmInMgNm3: 450,
    gacBedDepthM: 1.0,
  };
}

export interface ApcdStageSnapshot {
  id: ApcdStageId;
  code: string;
  name: string;
  shortName: string;
  dpPa: number;
  effPct: number;
  metricLabel: string;
  statusLabel: string;
  isExceeded: boolean;
}

export interface ApcdFrame {
  scenarioId: ApcdScenarioId;
  hour: number;
  timeLabel: string;
  flowNm3h: number;
  gasVelMs: number;
  rhPct: number;
  vocInMgNm3: number;
  so2InMgNm3: number;
  pmInMgNm3: number;
  vocOutMgNm3: number;
  so2OutMgNm3: number;
  pmOutMgNm3: number;
  gacSaturationPct: number;
  totalDpPa: number;
  dpReductionPct: number;
  scrubberPh: number;
  fanPowerKw: number;
  scrubberPumpActive: boolean;
  bagRuptureActive: boolean;
  isRtoMode: boolean;
  breakthroughActive: boolean;
  qcvnPass: boolean;
  qcvnStatus: "DAT" | "CANH_BAO" | "KHONG_DAT";
  vocPctQcvn: number;
  so2PctQcvn: number;
  pmPctQcvn: number;
  plumeHex: string;
  stages: ApcdStageSnapshot[];
}

export interface Apcd140hCurves {
  hours: number[];
  vocOut: number[];
  so2Out: number[];
  pmOut: number[];
  gacSatPct: number[];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function gaussian(x: number, center: number, width: number): number {
  return Math.exp(-Math.pow((x - center) / width, 2));
}

export function evaluateApcdFrame(
  scenarioId: ApcdScenarioId,
  hour: number,
  params: ApcdExpertParams
): ApcdFrame {
  const h = clamp(hour, 0, 140);
  const flowRatio = params.flowNm3h / 18000;
  const gasVelMs = Math.round(14.2 * flowRatio * 10) / 10;

  const inFaultWindow = scenarioId === "scrubber_fault" && h >= 24 && h <= 78;
  const faultPulse =
    scenarioId === "scrubber_fault" ? gaussian(h, 50, 21) : 0;
  const scrubberPumpActive = !inFaultWindow;
  const bagRuptureActive = inFaultWindow;
  const isRtoMode = scenarioId === "rto_retrofit";

  // 1. Cyclone + Baghouse PTFE (S1)
  const bagEff = inFaultWindow
    ? 0.805 + 0.04 * (1 - faultPulse)
    : 0.99988;
  const pmOutRaw = params.pmInMgNm3 * (1 - bagEff);
  const pmOut = Math.round(Math.max(0.03, pmOutRaw) * 100) / 100;
  const bagDpPa = isRtoMode
    ? Math.round(420 * Math.pow(flowRatio, 1.4))
    : inFaultWindow
    ? Math.round(210 * Math.pow(flowRatio, 1.4))
    : Math.round(760 * Math.pow(flowRatio, 1.4));

  // 2. Wet Scrubber NaOH + PHREEQC (S2)
  const ph = inFaultWindow ? 5.2 : isRtoMode ? 9.1 : 8.8;
  const scrubEff = inFaultWindow
    ? 0.47 - 0.06 * faultPulse
    : isRtoMode
    ? 0.925
    : 0.886;
  const so2Out =
    Math.round(
      clamp(
        params.so2InMgNm3 * (1 - scrubEff) * (0.94 + 0.08 * flowRatio) +
          (inFaultWindow ? 12 * faultPulse : 0),
        12,
        650
      ) * 10
    ) / 10;
  const scrubDpPa = isRtoMode
    ? Math.round(310 * Math.pow(flowRatio, 1.3))
    : inFaultWindow
    ? Math.round(180 * Math.pow(flowRatio, 1.3))
    : Math.round(690 * Math.pow(flowRatio, 1.3));

  // 3. USEPA PSDM GAC Adsorption Wave vs Zeolite+RTO 850°C (S3)
  const rhPenalty = clamp(1 - Math.max(0, params.rhPct - 55) * 0.0155, 0.34, 1.0);
  const bedCapacityHours =
    195 * params.gacBedDepthM * (420 / Math.max(100, params.vocInMgNm3)) * (1 / Math.max(0.4, flowRatio)) * rhPenalty;

  const t50 = clamp(bedCapacityHours * 0.56, 8, 220);
  const waveSteepness = 0.095 + Math.max(0, (params.rhPct - 58) * 0.004);
  const gacSaturationPct = isRtoMode
    ? 14
    : Math.round(clamp((h / Math.max(12, t50 * 1.15)) * 100, 3, 100));

  let vocOut = 18.7;
  if (isRtoMode) {
    // Cantera 850°C RTO thermal destruction: independent of RH
    vocOut = params.vocInMgNm3 * 0.041 + 1.5 * Math.sin(h * 0.09);
  } else {
    const breakFrac = 1 / (1 + Math.exp(-waveSteepness * (h - t50)));
    const rollupBoost =
      params.rhPct >= 70
        ? 1.0 + 0.16 * gaussian(h, t50 + 18, 24)
        : 1.0;
    const baseBreak = 12.0 + params.vocInMgNm3 * 0.415 * breakFrac * rollupBoost;
    const faultBypass = inFaultWindow ? 38 * faultPulse : 0;
    vocOut = baseBreak + faultBypass;
  }
  vocOut = Math.round(clamp(vocOut, 6, 650) * 10) / 10;

  const gacDpPa = isRtoMode
    ? Math.round(260 * Math.pow(flowRatio, 1.2))
    : Math.round(
        1190 * params.gacBedDepthM * Math.pow(flowRatio, 1.35) *
          (1 + (gacSaturationPct / 100) * 0.14)
      );

  const totalDpPa = bagDpPa + scrubDpPa + gacDpPa;
  const baselineDp = 2640;
  const dpReductionPct = isRtoMode
    ? Math.round(((baselineDp - totalDpPa) / baselineDp) * 100)
    : 0;

  const fanPowerKw =
    Math.round(
      ((params.flowNm3h / 3600) * (totalDpPa / 1000) * 1.48 + 4.5) * 10
    ) / 10;

  const vocExceed = vocOut > QCVN_VOC_B;
  const so2Exceed = so2Out > QCVN_SO2_B;
  const pmExceed = pmOut > QCVN_PM_B;
  const qcvnPass = !vocExceed && !so2Exceed && !pmExceed;

  const breakthroughActive = !isRtoMode && vocExceed;
  const qcvnStatus: ApcdFrame["qcvnStatus"] =
    so2Exceed || pmExceed || vocExceed
      ? "KHONG_DAT"
      : vocOut > 120 || so2Out > 200
      ? "CANH_BAO"
      : "DAT";

  const plumeHex =
    pmExceed || so2Exceed
      ? "#f97316"
      : vocExceed
      ? "#eab308"
      : isRtoMode
      ? "#2dd4bf"
      : "#38bdf8";

  const stages: ApcdStageSnapshot[] = [
    {
      id: "BAGHOUSE",
      code: "S1",
      name: "Cyclone & Lọc túi PTFE",
      shortName: "S1 Lọc bụi",
      dpPa: bagDpPa,
      effPct: Math.round(bagEff * 1000) / 10,
      metricLabel: `PM ${pmOut.toFixed(2)} mg/Nm³`,
      statusLabel: bagRuptureActive ? "RÁCH TÚI LỌC" : `ΔP ${bagDpPa} Pa`,
      isExceeded: bagRuptureActive || pmExceed,
    },
    {
      id: "SCRUBBER",
      code: "S2",
      name: "Tháp rửa NaOH (PHREEQC)",
      shortName: "S2 Tháp rửa",
      dpPa: scrubDpPa,
      effPct: Math.round(scrubEff * 1000) / 10,
      metricLabel: `SO2 ${so2Out.toFixed(1)} mg/Nm³`,
      statusLabel: !scrubberPumpActive
        ? "NGƯNG BƠM PHUN"
        : `pH ${ph.toFixed(1)} · Tưới ướt`,
      isExceeded: !scrubberPumpActive || so2Exceed,
    },
    {
      id: "GAC_RTO",
      code: "S3",
      name: isRtoMode
        ? "Zeolite Rotor + RTO 850°C"
        : "Tháp Hấp phụ GAC (PSDM)",
      shortName: isRtoMode ? "S3 Zeolite/RTO" : "S3 Than GAC",
      dpPa: gacDpPa,
      effPct:
        Math.round(
          ((params.vocInMgNm3 - vocOut) / Math.max(1, params.vocInMgNm3)) * 1000
        ) / 10,
      metricLabel: isRtoMode
        ? `VOC ${vocOut.toFixed(1)} mg/Nm³`
        : `Bão hòa ${gacSaturationPct}%`,
      statusLabel: isRtoMode
        ? "Đốt 850°C · Khử 96%"
        : breakthroughActive
        ? "XUYÊN THỦNG VOC"
        : `RH ${params.rhPct}% · Còn tải`,
      isExceeded: breakthroughActive,
    },
    {
      id: "STACK",
      code: "S4",
      name: "Quạt ly tâm & Ống khói CEMS",
      shortName: "S4 Ống khói",
      dpPa: totalDpPa,
      effPct: isRtoMode ? 96 : Math.max(40, 100 - gacSaturationPct * 0.45),
      metricLabel: `${fanPowerKw} kW · ${gasVelMs} m/s`,
      statusLabel: qcvnPass ? "ĐẠT QCVN 19:2024" : "VƯỢT NGƯỠNG XẢ",
      isExceeded: !qcvnPass,
    },
  ];

  return {
    scenarioId,
    hour: h,
    timeLabel: `${h.toFixed(0)}h / 140h`,
    flowNm3h: params.flowNm3h,
    gasVelMs,
    rhPct: params.rhPct,
    vocInMgNm3: params.vocInMgNm3,
    so2InMgNm3: params.so2InMgNm3,
    pmInMgNm3: params.pmInMgNm3,
    vocOutMgNm3: vocOut,
    so2OutMgNm3: so2Out,
    pmOutMgNm3: pmOut,
    gacSaturationPct,
    totalDpPa,
    dpReductionPct,
    scrubberPh: ph,
    fanPowerKw,
    scrubberPumpActive,
    bagRuptureActive,
    isRtoMode,
    breakthroughActive,
    qcvnPass,
    qcvnStatus,
    vocPctQcvn: Math.round((vocOut / QCVN_VOC_B) * 100),
    so2PctQcvn: Math.round((so2Out / QCVN_SO2_B) * 100),
    pmPctQcvn: Math.round((pmOut / QCVN_PM_B) * 100),
    plumeHex,
    stages,
  };
}

export function computeApcd140hCurves(
  scenarioId: ApcdScenarioId,
  params: ApcdExpertParams
): Apcd140hCurves {
  const hours: number[] = [];
  const vocOut: number[] = [];
  const so2Out: number[] = [];
  const pmOut: number[] = [];
  const gacSatPct: number[] = [];
  for (let i = 0; i <= 56; i++) {
    const h = i * 2.5;
    const f = evaluateApcdFrame(scenarioId, h, params);
    hours.push(h);
    vocOut.push(f.vocOutMgNm3);
    so2Out.push(f.so2OutMgNm3);
    pmOut.push(f.pmOutMgNm3);
    gacSatPct.push(f.gacSaturationPct);
  }
  return { hours, vocOut, so2Out, pmOut, gacSatPct };
}

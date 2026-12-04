export type WwtpScenarioId = "normal" | "shock" | "failure" | "optimized";

export type WwtpTankId = "EQ" | "ANOXIC" | "AERO" | "MBR" | "DISINF";

export type WwtpBimCode =
  | "HTC-TPL-WT-02"
  | "HTC-TPL-WT-05"
  | "HTC-TPL-WT-10"
  | "HTC-TPL-WT-13";

export const QCVN_COD_A = 75; // QCVN 40:2025/BTNMT Cột A (mg/L)
export const QCVN_NH4_A = 5; // mg/L
export const QCVN_TSS_A = 50; // mg/L
export const QCVN_TN_A = 20; // mg/L

export interface WwtpBimPreset {
  code: WwtpBimCode;
  shortLabel: string;
  title: string;
  capacityLabel: string;
  techLabel: string;
  objects: number;
  triangles: number;
}

export const WWTP_BIM_PRESETS: WwtpBimPreset[] = [
  {
    code: "HTC-TPL-WT-02",
    shortLabel: "WT-02 · Đô thị MBR",
    title: "Trạm XLNT Khu Đô thị & Nghỉ dưỡng Sinh thái (AAO + MBR)",
    capacityLabel: "2.000 m³/ngày",
    techLabel: "Điều hòa → Anoxic → Aerotank MBR → Khử trùng",
    objects: 172,
    triangles: 68140,
  },
  {
    code: "HTC-TPL-WT-05",
    shortLabel: "WT-05 · Dệt nhuộm",
    title: "Trạm XLNT Nhà máy Dệt nhuộm (Fenton + AAO + UF-RO)",
    capacityLabel: "2.000 m³/ngày",
    techLabel: "Điều hòa → Anoxic → Aerotank → Fenton / Màng UF-RO",
    objects: 172,
    triangles: 68140,
  },
  {
    code: "HTC-TPL-WT-10",
    shortLabel: "WT-10 · Bia & Đồ uống",
    title: "Trạm XLNT Nhà máy Bia & Nước giải khát (Kỵ khí IC + MBBR)",
    capacityLabel: "3.500 m³/ngày",
    techLabel: "Điều hòa → Kỵ khí/Anoxic → Aerotank MBBR → Lắng & Khử trùng",
    objects: 172,
    triangles: 68140,
  },
  {
    code: "HTC-TPL-WT-13",
    shortLabel: "WT-13 · Chế biến Gỗ",
    title: "Trạm XLNT & Sơn nước Ngành Chế biến Gỗ (Keo tụ + AAO-MBBR)",
    capacityLabel: "2.370 m³/ngày",
    techLabel: "Keo tụ Điều hòa → Anoxic → MBBR → Lắng & Khử trùng",
    objects: 172,
    triangles: 68140,
  },
];

export interface WwtpScenarioMeta {
  id: WwtpScenarioId;
  index: number;
  shortName: string;
  name: string;
  badge: string;
  summary: string;
  recommendation: string;
}

export const WWTP_SCENARIOS: WwtpScenarioMeta[] = [
  {
    id: "normal",
    index: 1,
    shortName: "1. Chuẩn 100%",
    name: "Vận hành Chuẩn 100% Công suất",
    badge: "Chuẩn thiết kế",
    summary:
      "Lưu lượng 2.000 m³/ngày dao động theo 2 ca sản xuất; bể Điều hòa T-02 san bằng tải, DO Aerotank T-04 duy trì ổn định 2,0–2,4 mg/L giúp nitrat hóa & khử COD đạt QCVN 40:2025/BTNMT Cột A.",
    recommendation:
      "Duy trì tỷ số tuần hoàn nội R = 250%, MLSS 4.800–5.200 mg/L và ngưỡng DO tối thiểu 1,8 mg/L ở cuối ngăn hiếu khí T-04.",
  },
  {
    id: "shock",
    index: 2,
    shortName: "2. Sốc tải +150%",
    name: "Giờ Cao điểm & Sốc tải +150% (08h–15h)",
    badge: "Quá tải cục bộ",
    summary:
      "Từ 08:00 đến 15:00 tiếp nhận dòng thải sản xuất đậm đặc (+150% tải COD & NH4-N), mực nước bể Điều hòa T-02 dâng tới 92% và DO suy giảm nhanh dưới tải oxy.",
    recommendation:
      "Kích hoạt bơm biến tần điều hòa lưu lượng, chạy dự phòng máy thổi khí AB-01B và châm PAC hỗ trợ tách keo tụ trước màng MBR.",
  },
  {
    id: "failure",
    index: 3,
    shortName: "3. Mất khí 4h",
    name: "Sự cố Ngưng Máy thổi khí 4 Giờ (09h–13h)",
    badge: "Sự cố thiết bị",
    summary:
      "Sụt áp làm ngưng cụm máy thổi khí AB-01A/B từ 09:00 đến 13:00: DO bể Aerotank T-04 tụt về 0,30 mg/L, bùn mất hoạt tính hiếu khí, nước đầu ra vượt ngưỡng buộc phải chuyển hướng sang Hồ sự cố 24h.",
    recommendation:
      "Liên động van điện đầu ra tự động chuyển dòng sang Hồ sự cố khi DO < 0,8 mg/L hoặc COD online > 70 mg/L, lắp cụm dự phòng nóng (N+1).",
  },
  {
    id: "optimized",
    index: 4,
    shortName: "4. Tối ưu AI",
    name: "Tối ưu AI — Điều khiển DO Cascade & PHREEQC",
    badge: "Đề xuất HTC",
    summary:
      "Áp dụng vòng điều khiển DO Cascade theo cảm biến NH4/NO3 trực tuyến và tối ưu liều lượng PAC/Cacbon bằng PHREEQC: nước sau xử lý đạt sâu Cột A, đồng thời tiết kiệm 18,4% điện năng thổi khí.",
    recommendation:
      "Khuyến nghị tích hợp SCADA AI-DO VFD & châm hóa chất thích nghi vào hồ sơ GPMT/VHTN giúp giảm chi phí vận hành và tránh sốc tải.",
  },
];

export interface WwtpExpertParams {
  flowM3d: number; // 500..5000 m³/ngày
  codInMgL: number; // 250..1600 mg/L
  nh4InMgL: number; // 20..120 mg/L
  doSetpointMgL: number; // 0.4..4.0 mg/L
  mlssMgL: number; // 2000..8000 mg/L
  recyclePct: number; // 100..400 %
}

export function getDefaultWwtpParams(id: WwtpScenarioId): WwtpExpertParams {
  if (id === "optimized") {
    return {
      flowM3d: 2000,
      codInMgL: 580,
      nh4InMgL: 52,
      doSetpointMgL: 2.3,
      mlssMgL: 5400,
      recyclePct: 300,
    };
  }
  if (id === "shock") {
    return {
      flowM3d: 2500,
      codInMgL: 680,
      nh4InMgL: 62,
      doSetpointMgL: 1.9,
      mlssMgL: 4800,
      recyclePct: 250,
    };
  }
  return {
    flowM3d: 2000,
    codInMgL: 580,
    nh4InMgL: 52,
    doSetpointMgL: 2.2,
    mlssMgL: 5000,
    recyclePct: 250,
  };
}

export interface WwtpTankSnapshot {
  id: WwtpTankId;
  bimTag: string;
  name: string;
  shortName: string;
  codMgL: number;
  nh4MgL: number;
  no3MgL: number;
  doMgL: number;
  tssMgL: number;
  waterLevelPct: number; // 45..96 %
  waterHex: string;
  statusLabel: string;
  isExceeded: boolean;
}

export interface WwtpFrame {
  scenarioId: WwtpScenarioId;
  hour: number;
  timeLabel: string;
  inflowM3h: number;
  codInMgL: number;
  nh4InMgL: number;
  effluentCodMgL: number;
  effluentNh4MgL: number;
  effluentNo3MgL: number;
  effluentTnMgL: number;
  effluentTssMgL: number;
  aerotankDoMgL: number;
  tmpKpa: number;
  powerKwhPerM3: number;
  powerSavingPct: number;
  codRemovalPct: number;
  nh4RemovalPct: number;
  aerationActive: boolean;
  aerationIntensity: number; // 0..1.2
  mixerActive: boolean;
  recycleRatioPct: number;
  shockActive: boolean;
  emergencyBypassActive: boolean;
  qcvnPass: boolean;
  qcvnStatus: "DAT" | "CANH_BAO" | "KHONG_DAT";
  codPctQcvn: number;
  nh4PctQcvn: number;
  tanks: WwtpTankSnapshot[];
}

export interface Wwtp24hCurves {
  hours: number[];
  codEff: number[];
  nh4Eff: number[];
  doAero: number[];
  inflowM3h: number[];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function gaussian(x: number, center: number, width: number): number {
  return Math.exp(-Math.pow((x - center) / width, 2));
}

export function formatHour24(hour: number): string {
  const wrapped = ((hour % 24) + 24) % 24;
  const hh = Math.floor(wrapped);
  const mm = Math.floor((wrapped - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function waterHexFromQuality(
  tankId: WwtpTankId,
  cod: number,
  nh4: number,
  failureActive: boolean
): string {
  if (tankId === "EQ") return "#786246";
  if (tankId === "ANOXIC") return "#6b5a3e";
  if (tankId === "AERO") {
    return failureActive ? "#57412b" : "#8b693c";
  }
  if (tankId === "MBR") {
    if (cod > 105 || nh4 > 14) return "#b45309";
    if (cod > 75 || nh4 > 5) return "#38bdf8";
    return "#22d3ee";
  }
  // DISINF / outlet
  if (cod > 110 || nh4 > 14) return "#b45309";
  if (cod > QCVN_COD_A || nh4 > QCVN_NH4_A) return "#eab308";
  return "#06b6d4";
}

export function evaluateWwtpFrame(
  scenarioId: WwtpScenarioId,
  hour: number,
  params: WwtpExpertParams
): WwtpFrame {
  const h = clamp(hour, 0, 24);
  const flowFactor =
    0.72 + 0.36 * gaussian(h, 11.2, 4.2) + 0.18 * gaussian(h, 18.8, 3.2);

  const shockPulse =
    scenarioId === "shock"
      ? 1.0 + 0.42 * gaussian(h, 11.8, 2.5)
      : 1.0 + 0.1 * gaussian(h, 11.5, 3.8);

  const failureSeverity =
    scenarioId === "failure"
      ? h >= 9 && h <= 13
        ? 1.0
        : h > 13 && h < 19.5
        ? Math.exp(-(h - 13) / 2.2)
        : 0
      : 0;

  const blowerStopped = scenarioId === "failure" && h >= 9.0 && h <= 13.0;

  const inflowM3h = (params.flowM3d / 24) * flowFactor;
  const loadRatio = params.flowM3d / 2000;
  const rawCodIn = params.codInMgL * (0.88 + 0.14 * flowFactor) * shockPulse;
  const rawNh4In = params.nh4InMgL * (0.9 + 0.12 * flowFactor) * shockPulse;

  // Dynamic aerotank DO accounting for oxygen demand vs blower capacity
  const baseDo =
    scenarioId === "optimized"
      ? Math.max(2.05, params.doSetpointMgL)
      : params.doSetpointMgL;
  const o2DemandPenalty =
    (shockPulse - 1.0) * 1.9 + Math.max(0, loadRatio - 1.0) * 0.55;

  let aerotankDo = baseDo - o2DemandPenalty;
  if (blowerStopped) {
    const outageProg = clamp((h - 9.0) / 0.7, 0, 1);
    aerotankDo = baseDo - (baseDo - 0.3) * outageProg;
  } else if (failureSeverity > 0) {
    aerotankDo = 0.3 + (baseDo - 0.3) * (1 - failureSeverity * 0.7);
  }
  aerotankDo = clamp(aerotankDo, 0.28, 4.2);

  // Tank 1: T-02 Điều hòa (EQ)
  const eqCod = rawCodIn * (0.93 - 0.03 * (1 - Math.min(1, loadRatio)));
  const eqNh4 = rawNh4In * 0.98;
  const eqNo3 = 0.5;
  const eqLevelPct = clamp(
    58 +
      14 * flowFactor +
      (scenarioId === "shock" ? 20 * gaussian(h, 11.8, 2.5) : 0) +
      (loadRatio - 1) * 11,
    46,
    95
  );

  // Tank 2: T-03 Anoxic (Dilution by R recycle + Denitrification)
  const rFrac = params.recyclePct / 100;
  const denitEff =
    clamp(0.54 + 0.12 * Math.min(rFrac, 3.5), 0.45, 0.9) *
    (1 - 0.28 * failureSeverity);
  const anoxicCod =
    eqCod * (0.48 - (scenarioId === "optimized" ? 0.06 : 0)) +
    (shockPulse - 1) * 65;
  const anoxicNh4 = eqNh4 / (1 + 0.55 * rFrac) + 0.8;
  const anoxicNo3 = clamp(
    (3.8 * rFrac * (1 - denitEff)) / (1 + 0.45 * rFrac),
    0.7,
    12
  );

  // Tank 3: T-04 Aerotank (ASM2d biological COD + Nitrification Monod kinetics)
  const mlssFactor = clamp(params.mlssMgL / 5000, 0.45, 1.5);
  const hrtFactor = clamp(1.0 / Math.max(0.45, loadRatio), 0.5, 1.5);
  const monodDo = aerotankDo / (0.28 + aerotankDo);
  const monodCodDo = aerotankDo / (0.14 + aerotankDo);

  const codBioRemoval = clamp(
    (0.8 + 0.06 * Math.log(mlssFactor * hrtFactor + 1)) *
      monodCodDo *
      (1 - 0.44 * failureSeverity),
    0.26,
    0.92
  );
  const aeroCod = Math.max(
    38,
    anoxicCod * (1 - codBioRemoval) +
      (scenarioId === "shock" ? 26 * gaussian(h, 12.0, 2.4) : 0) +
      (scenarioId === "failure" ? 58 * failureSeverity : 0)
  );

  const nitrifEff = clamp(
    0.91 *
      Math.pow(monodDo, 1.35) *
      clamp(0.82 + 0.22 * mlssFactor, 0.68, 1.1) *
      clamp(0.85 + 0.18 * hrtFactor, 0.68, 1.08) *
      (1 - 0.72 * failureSeverity) *
      (scenarioId === "shock" ? 0.84 : 1.0),
    0.1,
    0.975
  );
  const aeroNh4 = Math.max(
    0.35,
    anoxicNh4 * (1 - nitrifEff) + (scenarioId === "shock" ? 3.2 * gaussian(h, 12.0, 2.4) : 0)
  );
  const aeroNo3 = clamp(
    (anoxicNh4 - aeroNh4) * 0.42 + (scenarioId === "optimized" ? 1.4 : 3.0),
    1.2,
    22
  );

  // Tank 4: T-05 Màng MBR / Lắng + PHREEQC Coagulation
  const phreeqcGain = scenarioId === "optimized" ? 0.78 : 0.89;
  const mbrCod = Math.max(
    30,
    aeroCod * (blowerStopped ? 0.96 : phreeqcGain) + (blowerStopped ? 10 : 0)
  );
  const mbrNh4 = Math.max(
    0.3,
    aeroNh4 * (blowerStopped ? 0.98 : scenarioId === "optimized" ? 0.58 : 0.84)
  );
  const mbrNo3 = aeroNo3 * 0.96;
  const mbrTss = clamp(
    blowerStopped
      ? 24 + 32 * failureSeverity
      : scenarioId === "shock"
      ? 12 + 10 * gaussian(h, 12.2, 2.2)
      : scenarioId === "optimized"
      ? 3.8
      : 5.8,
    2,
    80
  );
  const tmpKpa = clamp(
    14.5 +
      7.5 * loadRatio +
      (scenarioId === "shock" ? 14 * (shockPulse - 1) : 0) +
      (blowerStopped ? 17 : 0) -
      (scenarioId === "optimized" ? 3.4 : 0),
    8,
    55
  );

  // Tank 5: T-06 Khử trùng & Đầu ra
  const outCod =
    Math.round(
      Math.max(28, mbrCod * (scenarioId === "optimized" ? 0.88 : 0.95)) * 10
    ) / 10;
  const outNh4 =
    Math.round(
      Math.max(0.28, mbrNh4 * (scenarioId === "optimized" ? 0.75 : 0.92)) * 100
    ) / 100;
  const outNo3 = Math.round(mbrNo3 * 0.95 * 10) / 10;
  const outTn = Math.round((outNh4 + outNo3 + 1.2) * 10) / 10;
  const outTss = Math.round(Math.max(2.0, mbrTss * 0.85) * 10) / 10;

  const qcvnPass = outCod <= QCVN_COD_A && outNh4 <= QCVN_NH4_A;
  // Emergency bypass activates in major breakdown (> 110 mg/L COD or > 14 mg/L NH4)
  const emergencyBypassActive =
    outCod > QCVN_COD_A * 1.45 || outNh4 > QCVN_NH4_A * 2.8;

  const qcvnStatus: WwtpFrame["qcvnStatus"] = emergencyBypassActive
    ? "KHONG_DAT"
    : !qcvnPass
    ? "CANH_BAO"
    : "DAT";

  // Energy consumption (kWh/m³)
  const blowerAirFactor = blowerStopped
    ? 0.16
    : scenarioId === "optimized"
    ? 0.67 * (0.75 + 0.25 * (params.doSetpointMgL / 2.2))
    : 0.98 * (0.75 + 0.25 * (params.doSetpointMgL / 2.2)) * (0.9 + 0.1 * shockPulse);
  const powerKwhPerM3 =
    Math.round(
      (0.34 + 0.6 * blowerAirFactor + 0.04 * (params.recyclePct / 250)) * 100
    ) / 100;
  const baselinePower = 0.98;
  const powerSavingPct =
    Math.round(((baselinePower - powerKwhPerM3) / baselinePower) * 1000) / 10;

  const aerationActive = !blowerStopped && aerotankDo > 0.42;
  const aerationIntensity = blowerStopped
    ? 0
    : clamp(
        (aerotankDo / 2.4) * (scenarioId === "optimized" ? 0.85 : 1.0),
        0.2,
        1.2
      );

  const tanks: WwtpTankSnapshot[] = [
    {
      id: "EQ",
      bimTag: "T-02",
      name: "Bể Điều hòa (EQ)",
      shortName: "T-02 Điều hòa",
      codMgL: Math.round(eqCod * 10) / 10,
      nh4MgL: Math.round(eqNh4 * 10) / 10,
      no3MgL: eqNo3,
      doMgL: 0.4,
      tssMgL: Math.round((190 + 55 * shockPulse) * 10) / 10,
      waterLevelPct: Math.round(eqLevelPct),
      waterHex: waterHexFromQuality("EQ", eqCod, eqNh4, false),
      statusLabel: eqLevelPct > 86 ? "Mực cao" : "Ổn định",
      isExceeded: eqLevelPct > 90,
    },
    {
      id: "ANOXIC",
      bimTag: "T-03",
      name: "Bể Thiếu khí (Anoxic)",
      shortName: "T-03 Anoxic",
      codMgL: Math.round(anoxicCod * 10) / 10,
      nh4MgL: Math.round(anoxicNh4 * 10) / 10,
      no3MgL: Math.round(anoxicNo3 * 10) / 10,
      doMgL: 0.25,
      tssMgL: Math.round(params.mlssMgL * 0.85),
      waterLevelPct: Math.round(clamp(82 + (loadRatio - 1) * 5, 72, 92)),
      waterHex: waterHexFromQuality("ANOXIC", anoxicCod, anoxicNh4, false),
      statusLabel: `Khử Nitrat R=${params.recyclePct}%`,
      isExceeded: false,
    },
    {
      id: "AERO",
      bimTag: "T-04",
      name: "Bể Hiếu khí (Aerotank)",
      shortName: "T-04 Aerotank",
      codMgL: Math.round(aeroCod * 10) / 10,
      nh4MgL: Math.round(aeroNh4 * 100) / 100,
      no3MgL: Math.round(aeroNo3 * 10) / 10,
      doMgL: Math.round(aerotankDo * 100) / 100,
      tssMgL: params.mlssMgL,
      waterLevelPct: Math.round(clamp(84 + (loadRatio - 1) * 5, 74, 93)),
      waterHex: waterHexFromQuality(
        "AERO",
        aeroCod,
        aeroNh4,
        blowerStopped || failureSeverity > 0.35
      ),
      statusLabel: blowerStopped
        ? "MẤT KHÍ 0,30"
        : aerotankDo < 1.25
        ? "Thiếu oxy DO"
        : `DO ${aerotankDo.toFixed(1)} mg/L`,
      isExceeded: blowerStopped || aerotankDo < 1.15,
    },
    {
      id: "MBR",
      bimTag: "T-05",
      name: "Bể Màng MBR / Lắng",
      shortName: "T-05 MBR/Lắng",
      codMgL: Math.round(mbrCod * 10) / 10,
      nh4MgL: Math.round(mbrNh4 * 100) / 100,
      no3MgL: Math.round(mbrNo3 * 10) / 10,
      doMgL: Math.round(Math.max(0.3, aerotankDo * 0.72) * 100) / 100,
      tssMgL: Math.round(mbrTss * 10) / 10,
      waterLevelPct: Math.round(clamp(81 + (tmpKpa - 20) * 0.25, 72, 92)),
      waterHex: waterHexFromQuality("MBR", mbrCod, mbrNh4, false),
      statusLabel: `TMP ${tmpKpa.toFixed(0)} kPa`,
      isExceeded: tmpKpa > 36,
    },
    {
      id: "DISINF",
      bimTag: "T-06",
      name: "Bể Khử trùng & Đầu ra",
      shortName: "T-06 Đầu ra",
      codMgL: outCod,
      nh4MgL: outNh4,
      no3MgL: outNo3,
      doMgL: Math.round(Math.max(0.5, aerotankDo * 0.78) * 100) / 100,
      tssMgL: outTss,
      waterLevelPct: emergencyBypassActive ? 89 : 76,
      waterHex: waterHexFromQuality("DISINF", outCod, outNh4, false),
      statusLabel: qcvnPass
        ? "ĐẠT Cột A"
        : emergencyBypassActive
        ? "HỒ SỰ CỐ"
        : "VƯỢT Cột A",
      isExceeded: !qcvnPass,
    },
  ];

  return {
    scenarioId,
    hour: h,
    timeLabel: formatHour24(h),
    inflowM3h: Math.round(inflowM3h * 10) / 10,
    codInMgL: Math.round(rawCodIn * 10) / 10,
    nh4InMgL: Math.round(rawNh4In * 10) / 10,
    effluentCodMgL: outCod,
    effluentNh4MgL: outNh4,
    effluentNo3MgL: outNo3,
    effluentTnMgL: outTn,
    effluentTssMgL: outTss,
    aerotankDoMgL: Math.round(aerotankDo * 100) / 100,
    tmpKpa: Math.round(tmpKpa * 10) / 10,
    powerKwhPerM3,
    powerSavingPct,
    codRemovalPct:
      Math.round(((rawCodIn - outCod) / Math.max(1, rawCodIn)) * 1000) / 10,
    nh4RemovalPct:
      Math.round(((rawNh4In - outNh4) / Math.max(1, rawNh4In)) * 1000) / 10,
    aerationActive,
    aerationIntensity,
    mixerActive: true,
    recycleRatioPct: params.recyclePct,
    shockActive: scenarioId === "shock" && h >= 8 && h <= 15,
    emergencyBypassActive,
    qcvnPass,
    qcvnStatus,
    codPctQcvn: Math.round((outCod / QCVN_COD_A) * 100),
    nh4PctQcvn: Math.round((outNh4 / QCVN_NH4_A) * 100),
    tanks,
  };
}

export function computeWwtp24hCurves(
  scenarioId: WwtpScenarioId,
  params: WwtpExpertParams
): Wwtp24hCurves {
  const hours: number[] = [];
  const codEff: number[] = [];
  const nh4Eff: number[] = [];
  const doAero: number[] = [];
  const inflowM3h: number[] = [];
  for (let i = 0; i <= 48; i++) {
    const h = i * 0.5;
    const f = evaluateWwtpFrame(scenarioId, h, params);
    hours.push(h);
    codEff.push(f.effluentCodMgL);
    nh4Eff.push(f.effluentNh4MgL);
    doAero.push(f.aerotankDoMgL);
    inflowM3h.push(f.inflowM3h);
  }
  return { hours, codEff, nh4Eff, doAero, inflowM3h };
}

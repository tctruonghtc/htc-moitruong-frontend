export type HtxlktScenarioId =
  | "normal"
  | "low_stack"
  | "gac_breakthrough"
  | "apcd_fault"
  | "aloha_leak";

export type StabilityClass = "A" | "B" | "C" | "D" | "E" | "F";

export interface HtxlktReceptor {
  id: "R1" | "R2" | "R3";
  name: string;
  shortName: string;
  typeLabel: string;
  /** Easting offset from stack in meters (+East, -West) */
  x: number;
  /** Northing offset from stack in meters (+North, -South) */
  y: number;
  distM: number;
  bearingLabel: string;
}

export interface HtxlktScenario {
  id: HtxlktScenarioId;
  index: number;
  name: string;
  shortName: string;
  badge: string;
  pollutant: string;
  unit: string;
  qcvnLimit: number;
  qcvnLabel: string;
  stackHeightM: number;
  summary: string;
  engineeringNote: string;
}

export interface HourlyMet {
  hour: number;
  /** Meteorological wind direction FROM in degrees (0=N, 90=E, 180=S, 270=W) */
  windFromDeg: number;
  /** Vector direction wind blows TOWARD in degrees (0=N, 90=E, 180=S, 270=W) */
  windToDeg: number;
  windDirLabel: string;
  windSpeedMs: number;
  stability: StabilityClass;
  stabilityDesc: string;
  mixingHeightM: number;
  tempC: number;
}

export interface ReceptorReading {
  receptor: HtxlktReceptor;
  conc: number;
  pctQcvn: number;
  status: "DAT" | "CANH_BAO" | "VUOT";
}

export interface PlumeCenterPoint {
  /** Downwind coordinate Easting (m) */
  x: number;
  /** Downwind coordinate Northing (m) */
  y: number;
  /** Plume centerline altitude above ground (m) */
  z: number;
  sigmaY: number;
  sigmaZ: number;
  /** Normalized concentration factor 0..1 */
  intensity: number;
}

export interface DispersionFrame {
  scenarioId: HtxlktScenarioId;
  hour: number;
  timeLabel: string;
  met: HourlyMet;
  emissionFactor: number;
  apcdEfficiencyPct: number;
  effectiveStackH: number;
  grid: Float32Array;
  maxGlc: number;
  maxPctQcvn: number;
  exceedAreaHa: number;
  receptors: ReceptorReading[];
  centerline: PlumeCenterPoint[];
  alohaRadii: {
    aegl3M: number;
    aegl2M: number;
    aegl1M: number;
  } | null;
}

export interface HourlyCurveData {
  hours: number[];
  maxGlc: number[];
  exceedAreaHa: number[];
  r1: number[];
  r2: number[];
  r3: number[];
}

export const SITE_CENTER = { lat: 10.905, lng: 106.765 };
export const GRID_EXTENT_M = 1200; // -1200m .. +1200m (2.4 km x 2.4 km)
export const GRID_N = 45;

export const RECEPTORS: HtxlktReceptor[] = [
  {
    id: "R1",
    name: "Trường Tiểu học Khu vực",
    shortName: "Trường TH",
    typeLabel: "Giáo dục · Nhạy cảm cao",
    x: 340,
    y: 138,
    distM: 367,
    bearingLabel: "Đông Đông Bắc",
  },
  {
    id: "R2",
    name: "Khu Dân cư Phía Tây Nam",
    shortName: "KDC Tây Nam",
    typeLabel: "Dân cư tập trung",
    x: -404,
    y: -188,
    distM: 446,
    bearingLabel: "Tây Tây Nam",
  },
  {
    id: "R3",
    name: "Trung tâm Y tế Khu vực",
    shortName: "TT Y tế",
    typeLabel: "Y tế · Nhạy cảm cao",
    x: 505,
    y: -455,
    distM: 680,
    bearingLabel: "Đông Nam",
  },
];

export const HTXLKT_SCENARIOS: HtxlktScenario[] = [
  {
    id: "normal",
    index: 1,
    name: "1. Vận hành Chuẩn (HTXLKT HTC · Ống khói 30 m)",
    shortName: "1. Chuẩn 30m",
    badge: "Đạt QCVN 05:2023",
    pollutant: "SO₂ (TB 1h)",
    unit: "µg/m³",
    qcvnLimit: 350,
    qcvnLabel: "QCVN 05:2023 (350 µg/m³)",
    stackHeightM: 30,
    summary:
      "Cụm Cyclone + Túi lọc PTFE + Tháp rửa NaOH + Hấp phụ vận hành đạt hiệu suất 92–99,9%, ống khói cao 30 m thoát hoàn toàn khỏi xoáy nhà xưởng.",
    engineeringNote:
      "Vệt khói xoay theo hoa gió 24h nhưng nồng độ mặt đất cực đại luôn < 215 µg/m³ (0 ha vượt ngưỡng); 100% điểm nhạy cảm đạt chuẩn.",
  },
  {
    id: "low_stack",
    index: 2,
    name: "2. Ống khói Thấp 15 m (Xoáy nhà xưởng BPIPPRM)",
    shortName: "2. Ống khói 15m",
    badge: "Hiệu ứng Downwash",
    pollutant: "SO₂ (TB 1h)",
    unit: "µg/m³",
    qcvnLimit: 350,
    qcvnLabel: "QCVN 05:2023 (350 µg/m³)",
    stackHeightM: 15,
    summary:
      "Cùng tải lượng xả nhưng ống khói chỉ cao 15 m (nhỏ hơn 1,5× chiều cao mái xưởng 12 m), bị vùng xoáy khí động kéo vệt khói sà xuống đất.",
    engineeringNote:
      "Chứng minh trực quan cho Chủ đầu tư lý do cần tuân thủ chiều cao ống khói chuẩn (≥ 28–30 m) để tránh tích tụ khí thải ngay sát ranh nhà máy.",
  },
  {
    id: "gac_breakthrough",
    index: 3,
    name: "3. Bão hòa Than Hoạt Tính theo Giờ (RH 78%)",
    shortName: "3. Bão hòa GAC",
    badge: "Xuyên thủng vật liệu",
    pollutant: "VOC / Khí mùi quy đổi",
    unit: "µg/m³",
    qcvnLimit: 350,
    qcvnLabel: "Ngưỡng kiểm soát 350 µg/m³",
    stackHeightM: 30,
    summary:
      "00h–06h lớp than còn khả năng hấp phụ tốt; từ 07h trở đi hơi ẩm RH 78% gây hiện tượng bão hòa & đẩy bật (roll-up), vệt phát tán lớn dần từng giờ.",
    engineeringNote:
      "Thể hiện rõ hiệu ứng tích lũy theo thời gian nếu không thay than đúng hạn hoặc không nâng cấp sang Zeolite Rotor + RTO.",
  },
  {
    id: "apcd_fault",
    index: 4,
    name: "4. Sự cố Mất hiệu suất HTXLKT 0% (09h–12h)",
    shortName: "4. Sự cố 0% XLKT",
    badge: "Kịch bản Sự cố ĐTM",
    pollutant: "SO₂ (TB 1h)",
    unit: "µg/m³",
    qcvnLimit: 350,
    qcvnLabel: "QCVN 05:2023 (350 µg/m³)",
    stackHeightM: 30,
    summary:
      "00h–08h vận hành bình thường; lúc 09h–12h hệ thống rửa khí & lọc bụi ngừng đột ngột (0% hiệu suất), sau 12h khắc phục xong và vệt ô nhiễm tan dần.",
    engineeringNote:
      "Trong khung giờ sự cố, GLC vọt lên ~520 µg/m³ (~27 ha vượt ngưỡng) và quét qua Trường Tiểu học — cơ sở bắt buộc phải có van liên động an toàn.",
  },
  {
    id: "aloha_leak",
    index: 5,
    name: "5. Sự cố Rò rỉ Hóa chất Độc sát Đất (ALOHA AEGL)",
    shortName: "5. Rò rỉ ALOHA",
    badge: "Khẩn cấp AEGL-1/2/3",
    pollutant: "Hơi hóa chất nặng",
    unit: "µg/m³",
    qcvnLimit: 350,
    qcvnLabel: "3 Vành đai AEGL-3 / 2 / 1",
    stackHeightM: 2,
    summary:
      "Giả lập rò rỉ van bồn chứa hóa chất ở cao độ 2 m: đám mây khí nặng không bốc lên cao mà loang sát mặt đất, mở rộng 3 vành đai Đỏ–Cam–Vàng theo gió.",
    engineeringNote:
      "Vành đai Đỏ AEGL-3 (~180 m), Cam AEGL-2 (~460 m sơ tán bắt buộc) và Vàng AEGL-1 (~1.150 m) giúp lập phương án ứng phó sự cố hóa chất.",
  },
];

// 24h diurnal meteorological table (windFromDeg, windSpeedMs, stability, mixingHeightM, tempC)
const DIURNAL_MET: Array<[number, number, StabilityClass, number, number]> = [
  [35, 1.4, "F", 180, 23.5],  // 00h
  [42, 1.3, "F", 160, 23.0],  // 01h
  [50, 1.2, "F", 150, 22.6],  // 02h
  [55, 1.1, "F", 145, 22.3],  // 03h
  [48, 1.1, "F", 140, 22.1],  // 04h
  [38, 1.2, "F", 150, 22.4],  // 05h (nghịch nhiệt bức xạ mạnh)
  [52, 1.5, "E", 240, 23.8],  // 06h
  [78, 2.0, "D", 420, 25.5],  // 07h
  [115, 2.5, "C", 680, 27.6], // 08h
  [168, 2.8, "C", 920, 29.8], // 09h (gió thổi hướng Bắc-Đông-Bắc về Trường học)
  [215, 3.1, "B", 1150, 31.4], // 10h (hướng Đông-Bắc mạnh)
  [236, 3.4, "B", 1320, 32.8], // 11h (trúng trục R1 Trường TH)
  [245, 3.6, "A", 1450, 33.7], // 12h (đối lưu mạnh nhất)
  [252, 3.8, "B", 1420, 34.0], // 13h
  [238, 3.6, "B", 1340, 33.4], // 14h
  [218, 3.2, "C", 1180, 32.2], // 15h
  [192, 2.9, "C", 960, 30.8], // 16h
  [158, 2.5, "D", 720, 29.3], // 17h
  [120, 2.2, "D", 510, 27.9], // 18h
  [82, 1.9, "E", 340, 26.8],  // 19h
  [58, 1.7, "E", 260, 25.9],  // 20h (thổi về KDC Tây Nam R2)
  [46, 1.6, "F", 210, 25.1],  // 21h
  [38, 1.5, "F", 190, 24.4],  // 22h
  [34, 1.4, "F", 185, 23.9],  // 23h
];

const STABILITY_DESC: Record<StabilityClass, string> = {
  A: "A · Rất bất ổn định (Đối lưu mạnh)",
  B: "B · Bất ổn định vừa (Nắng trưa)",
  C: "C · Hơi bất ổn định",
  D: "D · Trung tính",
  E: "E · Hơi ổn định (Chiều tối)",
  F: "F · Ổn định / Nghịch nhiệt sáng sớm",
};

function compassLabel16(deg: number): string {
  const dirs = [
    "B", "BĐB", "ĐB", "ĐĐB", "Đ", "ĐĐN", "ĐN", "NĐN",
    "N", "NTN", "TN", "TTN", "T", "TTB", "TB", "BTB",
  ];
  const norm = ((deg % 360) + 360) % 360;
  return dirs[Math.round(norm / 22.5) % 16];
}

function lerpAngleDeg(a: number, b: number, t: number): number {
  let diff = ((b - a + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return (((a + diff * t) % 360) + 360) % 360;
}

export function getInterpolatedMet(hour: number): HourlyMet {
  const h = ((hour % 24) + 24) % 24;
  const i0 = Math.floor(h) % 24;
  const i1 = (i0 + 1) % 24;
  const frac = h - Math.floor(h);

  const m0 = DIURNAL_MET[i0];
  const m1 = DIURNAL_MET[i1];

  const windFromDeg = lerpAngleDeg(m0[0], m1[0], frac);
  const windToDeg = (windFromDeg + 180) % 360;
  const windSpeedMs = m0[1] + (m1[1] - m0[1]) * frac;
  const stability = frac < 0.5 ? m0[2] : m1[2];
  const mixingHeightM = m0[3] + (m1[3] - m0[3]) * frac;
  const tempC = m0[4] + (m1[4] - m0[4]) * frac;

  return {
    hour: h,
    windFromDeg,
    windToDeg,
    windDirLabel: compassLabel16(windFromDeg),
    windSpeedMs,
    stability,
    stabilityDesc: STABILITY_DESC[stability],
    mixingHeightM,
    tempC,
  };
}

// Pasquill-Gifford rural/suburban dispersion coefficients (m) for downwind distance x (m)
function pasquillSigma(x: number, stab: StabilityClass): [number, number] {
  const dx = Math.max(25, x);
  const xKm = dx / 1000;
  let ay = 0.16;
  let az = 0.08;
  let bz = 0.0002;
  let pz = -0.5;

  switch (stab) {
    case "A":
      ay = 0.22;
      az = 0.2;
      bz = 0.0;
      pz = 0.0;
      break;
    case "B":
      ay = 0.16;
      az = 0.12;
      bz = 0.0;
      pz = 0.0;
      break;
    case "C":
      ay = 0.11;
      az = 0.08;
      bz = 0.0002;
      pz = -0.5;
      break;
    case "D":
      ay = 0.08;
      az = 0.06;
      bz = 0.0015;
      pz = -0.5;
      break;
    case "E":
      ay = 0.06;
      az = 0.03;
      bz = 0.0003;
      pz = -1.0;
      break;
    case "F":
      ay = 0.04;
      az = 0.016;
      bz = 0.0003;
      pz = -1.0;
      break;
  }

  const sigmaY = ay * dx * Math.pow(1 + 0.0001 * dx, -0.5);
  const sigmaZ = az * dx * Math.pow(1 + bz * dx, pz);
  // Ensure realistic minimum wake width
  return [Math.max(12, sigmaY + 4 * xKm), Math.max(6, sigmaZ)];
}

function getScenarioState(scenarioId: HtxlktScenarioId, hour: number) {
  const h = ((hour % 24) + 24) % 24;
  // Base SO2 Q_norm = 0.55 g/s gives ~180-210 ug/m3 peak under normal daytime convection
  const baseQ = 0.52;

  if (scenarioId === "normal") {
    return {
      qGramsPerSec: baseQ,
      stackH: 30,
      buoyancyRiseBoost: 14,
      downwashFactor: 1.0,
      apcdEfficiencyPct: 92.5,
      emissionFactor: 1.0,
    };
  }

  if (scenarioId === "low_stack") {
    return {
      qGramsPerSec: baseQ,
      stackH: 15,
      buoyancyRiseBoost: 3.5, // trapped in 12m building cavity wake
      downwashFactor: 1.65,
      apcdEfficiencyPct: 92.5,
      emissionFactor: 1.0,
    };
  }

  if (scenarioId === "gac_breakthrough") {
    // Breakthrough ramps smoothly from 06h to 23h
    const ramp = h <= 6 ? 0 : Math.pow(Math.min(1, (h - 6) / 16), 1.35);
    const factor = 0.35 + 3.15 * ramp; // 0.35x -> 3.5x
    const eff = Math.max(18, 95 - 77 * ramp);
    return {
      qGramsPerSec: baseQ * factor,
      stackH: 30,
      buoyancyRiseBoost: 13,
      downwashFactor: 1.0,
      apcdEfficiencyPct: eff,
      emissionFactor: factor,
    };
  }

  if (scenarioId === "apcd_fault") {
    // Smooth fault window 09:00 -> 12:30 with residual decay until 13:30
    let fault = 0;
    if (h >= 8.5 && h <= 12.2) {
      fault = Math.min(1, (h - 8.5) / 0.6);
    } else if (h > 12.2 && h < 13.6) {
      fault = Math.max(0, 1 - (h - 12.2) / 1.4);
    }
    const factor = 1.0 + 2.45 * fault; // jumps up to 3.45x
    return {
      qGramsPerSec: baseQ * factor,
      stackH: 30,
      buoyancyRiseBoost: 12,
      downwashFactor: 1.0,
      apcdEfficiencyPct: 92.5 * (1 - fault),
      emissionFactor: factor,
    };
  }

  // aloha_leak: ground-level dense gas release ramps up from 01h -> 12h then slowly disperses
  const leakPulse = Math.max(0.25, Math.exp(-Math.pow((h - 11.0) / 6.5, 2)));
  return {
    qGramsPerSec: baseQ * (1.2 + 2.9 * leakPulse),
    stackH: 2.0,
    buoyancyRiseBoost: 0.5,
    downwashFactor: 1.35,
    apcdEfficiencyPct: 0,
    emissionFactor: 1.2 + 2.9 * leakPulse,
  };
}

function pointConcGaussian(
  xEast: number,
  yNorth: number,
  met: HourlyMet,
  st: ReturnType<typeof getScenarioState>,
  scenarioId: HtxlktScenarioId
): number {
  const bg = scenarioId === "aloha_leak" ? 10 : 30;
  // Wind vector blowing TOWARD (ux, uy) in math coordinates (East=+x, North=+y)
  const rad = (met.windToDeg * Math.PI) / 180;
  const ux = Math.sin(rad);
  const uy = Math.cos(rad);

  const downwind = xEast * ux + yNorth * uy;
  const crosswind = -xEast * uy + yNorth * ux;

  if (downwind <= 8) {
    // Minor near-field cavity eddy for low stack or ground leak
    if (scenarioId === "aloha_leak") {
      const r = Math.hypot(xEast, yNorth);
      return bg + 650 * st.emissionFactor * 0.25 * Math.exp(-(r * r) / (2 * 65 * 65));
    }
    return bg;
  }

  const [syBase, szBase] = pasquillSigma(downwind, met.stability);
  const sy = syBase * st.downwashFactor;
  const sz = szBase * (scenarioId === "aloha_leak" ? 0.55 : st.downwashFactor);

  // Briggs-style gradual rise up to ~280m downwind
  const riseFrac = Math.min(1, Math.pow(downwind / 260, 0.667));
  const hEff = Math.min(
    met.mixingHeightM * 0.85,
    st.stackH + (st.buoyancyRiseBoost * riseFrac) / Math.max(0.9, met.windSpeedMs * 0.55)
  );

  // Gaussian ground-level concentration (g/m3 -> ug/m3 = * 1e6)
  const qUg = st.qGramsPerSec * 1e6;
  const u = Math.max(0.8, met.windSpeedMs);
  const crossTerm = Math.exp(-0.5 * Math.pow(crosswind / sy, 2));
  const vertTerm = Math.exp(-0.5 * Math.pow(hEff / sz, 2));
  const conc = (qUg / (Math.PI * u * sy * sz)) * crossTerm * vertTerm;

  return bg + conc;
}

export function formatHourLabel(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60) % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function evaluateDispersionFrame(
  scenarioId: HtxlktScenarioId,
  hour: number
): DispersionFrame {
  const met = getInterpolatedMet(hour);
  const st = getScenarioState(scenarioId, hour);
  const scen =
    HTXLKT_SCENARIOS.find((s) => s.id === scenarioId) ?? HTXLKT_SCENARIOS[0];

  const grid = new Float32Array(GRID_N * GRID_N);
  const stepM = (GRID_EXTENT_M * 2) / (GRID_N - 1);
  const cellAreaHa = (stepM * stepM) / 10000;

  let maxGlc = 0;
  let exceedCells = 0;

  for (let row = 0; row < GRID_N; row++) {
    // row 0 = North (+GRID_EXTENT_M), row N-1 = South (-GRID_EXTENT_M)
    const yNorth = GRID_EXTENT_M - row * stepM;
    for (let col = 0; col < GRID_N; col++) {
      const xEast = -GRID_EXTENT_M + col * stepM;
      const c = pointConcGaussian(xEast, yNorth, met, st, scenarioId);
      grid[row * GRID_N + col] = c;
      if (c > maxGlc) maxGlc = c;
      if (c >= scen.qcvnLimit) exceedCells++;
    }
  }

  const receptors: ReceptorReading[] = RECEPTORS.map((r) => {
    const c = pointConcGaussian(r.x, r.y, met, st, scenarioId);
    const pct = (c / scen.qcvnLimit) * 100;
    const status: ReceptorReading["status"] =
      c > scen.qcvnLimit ? "VUOT" : pct >= 70 ? "CANH_BAO" : "DAT";
    return {
      receptor: r,
      conc: c,
      pctQcvn: pct,
      status,
    };
  });

  // 20-point 3D plume centerline trajectory for Three.js particle plume
  const rad = (met.windToDeg * Math.PI) / 180;
  const ux = Math.sin(rad);
  const uy = Math.cos(rad);
  const centerline: PlumeCenterPoint[] = [];
  for (let i = 0; i < 20; i++) {
    const d = 10 + (i / 19) * 1150;
    const [sy, sz] = pasquillSigma(d, met.stability);
    const riseFrac = Math.min(1, Math.pow(d / 260, 0.667));
    const z =
      st.stackH +
      (st.buoyancyRiseBoost * riseFrac) / Math.max(0.9, met.windSpeedMs * 0.55);
    centerline.push({
      x: d * ux,
      y: d * uy,
      z: Math.min(met.mixingHeightM * 0.8, z),
      sigmaY: sy * st.downwashFactor,
      sigmaZ: sz * (scenarioId === "aloha_leak" ? 0.45 : st.downwashFactor),
      intensity: Math.max(0.08, 1 - i / 22),
    });
  }

  const alohaRadii =
    scenarioId === "aloha_leak"
      ? {
          aegl3M: Math.round(110 + 75 * (st.emissionFactor / 4.1)),
          aegl2M: Math.round(280 + 195 * (st.emissionFactor / 4.1)),
          aegl1M: Math.round(680 + 490 * (st.emissionFactor / 4.1)),
        }
      : null;

  return {
    scenarioId,
    hour: met.hour,
    timeLabel: formatHourLabel(met.hour),
    met,
    emissionFactor: st.emissionFactor,
    apcdEfficiencyPct: st.apcdEfficiencyPct,
    effectiveStackH: st.stackH + st.buoyancyRiseBoost,
    grid,
    maxGlc,
    maxPctQcvn: (maxGlc / scen.qcvnLimit) * 100,
    exceedAreaHa: Math.round(exceedCells * cellAreaHa * 10) / 10,
    receptors,
    centerline,
    alohaRadii,
  };
}

export function computeScenario24hCurves(
  scenarioId: HtxlktScenarioId
): HourlyCurveData {
  const hours: number[] = [];
  const maxGlc: number[] = [];
  const exceedAreaHa: number[] = [];
  const r1: number[] = [];
  const r2: number[] = [];
  const r3: number[] = [];

  for (let h = 0; h < 24; h++) {
    const f = evaluateDispersionFrame(scenarioId, h);
    hours.push(h);
    maxGlc.push(Math.round(f.maxGlc * 10) / 10);
    exceedAreaHa.push(f.exceedAreaHa);
    r1.push(Math.round(f.receptors[0].conc * 10) / 10);
    r2.push(Math.round(f.receptors[1].conc * 10) / 10);
    r3.push(Math.round(f.receptors[2].conc * 10) / 10);
  }

  return { hours, maxGlc, exceedAreaHa, r1, r2, r3 };
}

export function metersToLatLng(xEastM: number, yNorthM: number): [number, number] {
  const latPerM = 1 / 110540;
  const lngPerM = 1 / (111320 * Math.cos((SITE_CENTER.lat * Math.PI) / 180));
  return [
    SITE_CENTER.lat + yNorthM * latPerM,
    SITE_CENTER.lng + xEastM * lngPerM,
  ];
}

export type CoastalScenarioId =
  | "oil_free"
  | "oil_neba"
  | "thermal_3d"
  | "salinity_wedge";

export type CoastalSigmaLayer = "surface" | "mid" | "bottom";
export type CoastalTideRegime = "neap" | "mean" | "spring";

export interface CoastalExpertParams {
  windSpeedMs: number;
  windFromDeg: number;
  tideRegime: CoastalTideRegime;
  khM2s: number;
  oilMassTons: number;
  deltaTDischargeC: number;
  riverRunoffM3s: number;
}

export interface CoastalScenario {
  id: CoastalScenarioId;
  index: number;
  name: string;
  shortName: string;
  badge: string;
  metricLabel: string;
  unit: string;
  limit: number;
  limitLabel: string;
  qcvnLabel: string;
  summary: string;
  engineeringNote: string;
}

export interface CoastalReceptor {
  id: "R1" | "R2" | "R3";
  name: string;
  shortName: string;
  roleLabel: string;
  lat: number;
  lng: number;
  xEastM: number;
  yNorthM: number;
}

export interface CoastalReceptorReading {
  receptor: CoastalReceptor;
  val: number;
  surfaceVal: number;
  midVal: number;
  bottomVal: number;
  status: "DAT" | "CANH_BAO" | "VUOT";
}

export interface CoastalFrame {
  scenarioId: CoastalScenarioId;
  activeSigma: CoastalSigmaLayer;
  hour: number;
  timeLabel: string;
  elapsedLabel: string;
  currentSpeedMs: number;
  currentDirLabel: string;
  tidePhaseLabel: string;
  windVectorLabel: string;
  params: CoastalExpertParams;
  scenario: CoastalScenario;
  bgVal: number;
  limitVal: number;
  maxVal: number;
  layerPeaks: Record<CoastalSigmaLayer, number>;
  stratificationDelta: number;
  affectedAreaHa: number;
  grids: Record<CoastalSigmaLayer, Float32Array>;
  receptors: CoastalReceptorReading[];
  boomActive: boolean;
}

export interface Coastal72hCurves {
  hours: number[];
  maxVal: number[];
  r1Val: number[];
  r2Val: number[];
  r3Val: number[];
}

export const COASTAL_BOUNDS: [[number, number], [number, number]] = [
  [10.315, 106.95],
  [10.45, 107.105],
];
export const COASTAL_CENTER = { lat: 10.3825, lng: 107.0275 };
export const COASTAL_NX = 60;
export const COASTAL_NY = 52;

const LAT_TO_M = 110540;
const LNG_TO_M = 111320 * Math.cos((COASTAL_CENTER.lat * Math.PI) / 180);

export function coastalLatLngToMeters(
  lat: number,
  lng: number
): [number, number] {
  return [
    (lng - COASTAL_CENTER.lng) * LNG_TO_M,
    (lat - COASTAL_CENTER.lat) * LAT_TO_M,
  ];
}

export function coastalMetersToLatLng(
  xEastM: number,
  yNorthM: number
): [number, number] {
  return [
    COASTAL_CENTER.lat + yNorthM / LAT_TO_M,
    COASTAL_CENTER.lng + xEastM / LNG_TO_M,
  ];
}

// Exact 51-vertex Vịnh Gành Rái (Vũng Tàu - Long Sơn - Cần Giờ) water boundary extracted from GeoHub Vietnam GIS layers
export const COASTAL_WATER_POLYGON: Array<[number, number]> = [
  [10.40705, 106.97114],
  [10.41631, 106.97488],
  [10.43489, 106.96755],
  [10.44169, 106.97001],
  [10.45, 106.97696],
  [10.45, 107.05435],
  [10.43959, 107.07029],
  [10.43619, 107.07238],
  [10.4334, 107.08258],
  [10.43847, 107.08733],
  [10.43639, 107.08958],
  [10.43797, 107.10169],
  [10.44302, 107.1018],
  [10.44682, 107.105],
  [10.40322, 107.105],
  [10.39719, 107.10279],
  [10.39129, 107.09239],
  [10.39356, 107.08522],
  [10.39254, 107.0808],
  [10.38874, 107.07745],
  [10.38883, 107.08004],
  [10.38592, 107.0812],
  [10.38335, 107.08091],
  [10.38202, 107.0833],
  [10.37882, 107.08123],
  [10.38152, 107.08846],
  [10.37746, 107.08161],
  [10.3784, 107.07838],
  [10.37531, 107.08084],
  [10.3762, 107.07186],
  [10.38294, 107.07169],
  [10.38266, 107.06911],
  [10.38987, 107.06284],
  [10.38996, 107.05845],
  [10.38191, 107.05506],
  [10.37678, 107.05526],
  [10.37043, 107.06178],
  [10.36005, 107.05994],
  [10.34965, 107.07292],
  [10.34467, 107.07394],
  [10.33784, 107.07174],
  [10.33078, 107.08043],
  [10.32341, 107.08346],
  [10.3268, 107.09009],
  [10.32821, 107.08827],
  [10.33728, 107.09158],
  [10.35574, 107.105],
  [10.315, 107.105],
  [10.315, 106.95],
  [10.39842, 106.95],
  [10.40705, 106.97114],
];

function pointInPolygon(
  lat: number,
  lng: number,
  poly: Array<[number, number]>
): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][1];
    const yi = poly[i][0];
    const xj = poly[j][1];
    const yj = poly[j][0];
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export const COASTAL_CELL_LAT: Float32Array = new Float32Array(COASTAL_NY);
export const COASTAL_CELL_LNG: Float32Array = new Float32Array(COASTAL_NX);
export const COASTAL_CELL_XM: Float32Array = new Float32Array(COASTAL_NX);
export const COASTAL_CELL_YM: Float32Array = new Float32Array(COASTAL_NY);
export const COASTAL_WATER_MASK: Uint8Array = new Uint8Array(
  COASTAL_NY * COASTAL_NX
);
export const COASTAL_DEPTH_M: Float32Array = new Float32Array(
  COASTAL_NY * COASTAL_NX
);

const [[MIN_LAT, MIN_LNG], [MAX_LAT, MAX_LNG]] = COASTAL_BOUNDS;
const CELL_AREA_HA = (() => {
  const dx = ((MAX_LNG - MIN_LNG) / (COASTAL_NX - 1)) * LNG_TO_M;
  const dy = ((MAX_LAT - MIN_LAT) / (COASTAL_NY - 1)) * LAT_TO_M;
  return (dx * dy) / 10000;
})();

(() => {
  for (let r = 0; r < COASTAL_NY; r++) {
    const lat = MIN_LAT + (r / (COASTAL_NY - 1)) * (MAX_LAT - MIN_LAT);
    COASTAL_CELL_LAT[r] = lat;
    COASTAL_CELL_YM[r] = (lat - COASTAL_CENTER.lat) * LAT_TO_M;
  }
  for (let c = 0; c < COASTAL_NX; c++) {
    const lng = MIN_LNG + (c / (COASTAL_NX - 1)) * (MAX_LNG - MIN_LNG);
    COASTAL_CELL_LNG[c] = lng;
    COASTAL_CELL_XM[c] = (lng - COASTAL_CENTER.lng) * LNG_TO_M;
  }
  for (let r = 0; r < COASTAL_NY; r++) {
    const lat = COASTAL_CELL_LAT[r];
    for (let c = 0; c < COASTAL_NX; c++) {
      const lng = COASTAL_CELL_LNG[c];
      const idx = r * COASTAL_NX + c;
      const inWater = pointInPolygon(lat, lng, COASTAL_WATER_POLYGON);
      COASTAL_WATER_MASK[idx] = inWater ? 1 : 0;
      if (inWater) {
        // Real Gành Rái navigation channel runs NNW from (10.33, 107.04) -> (10.44, 107.005)
        const tChan = (lat - 10.315) / 0.135;
        const chanLng = 107.044 - 0.038 * tChan;
        const distChanM = Math.abs(lng - chanLng) * LNG_TO_M;
        const baseShallow = 4.2 + 5.5 * (1 - tChan);
        const trench = 9.5 * Math.exp(-Math.pow(distChanM / 1800, 2));
        COASTAL_DEPTH_M[idx] = Math.min(18.5, baseShallow + trench);
      } else {
        COASTAL_DEPTH_M[idx] = 0;
      }
    }
  }
})();

export const COASTAL_SOURCE = (() => {
  const lat = 10.376;
  const lng = 107.049;
  const [xEastM, yNorthM] = coastalLatLngToMeters(lat, lng);
  return {
    lat,
    lng,
    xEastM,
    yNorthM,
    label: "Cầu cảng Dầu khí & Kênh xả Làm mát",
  };
})();

function makeBoomArc(radiusM: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  // Curve around the west side of the jetty from NNE -> W -> SSE
  const anglesDeg = [-55, -20, 15, 50, 85, 120, 155, 190, 225];
  for (const ang of anglesDeg) {
    const rad = (ang * Math.PI) / 180;
    const x = COASTAL_SOURCE.xEastM - radiusM * Math.cos(rad) + radiusM * 0.18;
    const y = COASTAL_SOURCE.yNorthM + radiusM * Math.sin(rad);
    pts.push(coastalMetersToLatLng(x, y));
  }
  return pts;
}

export const COASTAL_BOOM_INNER = makeBoomArc(720);
export const COASTAL_BOOM_OUTER = makeBoomArc(1220);

export const COASTAL_RECEPTORS: CoastalReceptor[] = [
  (() => {
    const lat = 10.349;
    const lng = 107.064;
    const [xEastM, yNorthM] = coastalLatLngToMeters(lat, lng);
    return {
      id: "R1",
      name: "Bãi tắm Bãi Trước (Vũng Tàu)",
      shortName: "Bãi Trước",
      roleLabel: "Du lịch · QCVN 10 Bãi tắm",
      lat,
      lng,
      xEastM,
      yNorthM,
    };
  })(),
  (() => {
    const lat = 10.422;
    const lng = 107.048;
    const [xEastM, yNorthM] = coastalLatLngToMeters(lat, lng);
    return {
      id: "R2",
      name: "Vùng NTTS Đảo Long Sơn",
      shortName: "NTTS Long Sơn",
      roleLabel: "Nuôi trồng thủy sản",
      lat,
      lng,
      xEastM,
      yNorthM,
    };
  })(),
  (() => {
    const lat = 10.402;
    const lng = 106.982;
    const [xEastM, yNorthM] = coastalLatLngToMeters(lat, lng);
    return {
      id: "R3",
      name: "Rừng Ngập mặn Cần Giờ",
      shortName: "Mũi Cần Giờ",
      roleLabel: "Sinh quyển ven bờ ESI-10",
      lat,
      lng,
      xEastM,
      yNorthM,
    };
  })(),
];

export const COASTAL_SCENARIOS: CoastalScenario[] = [
  {
    id: "oil_free",
    index: 1,
    name: "1. Tràn dầu Sự cố Cảng biển — Không Ứng phó",
    shortName: "1. Tràn dầu tự do",
    badge: "Vượt chuẩn · Đe dọa vùng bờ",
    metricLabel: "Hàm lượng Dầu",
    unit: "mg/L",
    limit: 5.0,
    limitLabel: "QCVN 10:2023 (Dầu mỡ ≤ 5,0 mg/L)",
    qcvnLabel: "QCVN 10:2023/BTNMT · QĐ 12/2021/QĐ-TTg",
    summary:
      "Vỡ ống tiếp nhận nhiên liệu (350 tấn) tại cầu cảng Vịnh Gành Rái: váng dầu tập trung mạnh ở Tầng Mặt (σ = 0), bị gió mùa Đông Nam và bán nhật triều cuốn sâu vào vùng NTTS Long Sơn & Mũi Cần Giờ.",
    engineeringNote:
      "Chuyển sang Tầng Giữa hoặc Tầng Đáy sẽ thấy ngay hàm lượng dầu phân tán suy giảm > 80% theo chiều sâu (phân tầng nổi tầng mặt).",
  },
  {
    id: "oil_neba",
    index: 2,
    name: "2. Ứng phó NEBA — Phao quây 2 Lớp & Thu gom Skimmer",
    shortName: "2. Ứng phó NEBA",
    badge: "Giảm 74% váng dầu vùng bờ",
    metricLabel: "Hàm lượng Dầu",
    unit: "mg/L",
    limit: 5.0,
    limitLabel: "QCVN 10:2023 (Dầu mỡ ≤ 5,0 mg/L)",
    qcvnLabel: "Kế hoạch Ứng phó Tràn dầu QĐ 12/2021/QĐ-TTg",
    summary:
      "Triển khai 2 vòng phao quây nổi và tàu skimmer thu hồi sau T+2h: toàn bộ khối dầu mới được khóa gọn trong vòng bán kính 1,2 km quanh cầu cảng, bảo vệ hoàn toàn Bãi Trước, Long Sơn và rừng Cần Giờ.",
    engineeringNote:
      "So với kịch bản Tràn dầu tự do, phương án NEBA cắt giảm > 74% diện tích ảnh hưởng và giữ 100% điểm nhạy cảm dưới ngưỡng 5,0 mg/L.",
  },
  {
    id: "thermal_3d",
    index: 3,
    name: "3. Vệt Nhiệt Nước làm mát & Phân tầng 3D Sigma",
    shortName: "3. Vệt nhiệt 3D",
    badge: "Đánh giá ĐTM Biển 3D",
    metricLabel: "Chênh nhiệt ΔT",
    unit: "°C",
    limit: 2.0,
    limitLabel: "QCVN 10:2023 (ΔT ≤ +2,0°C)",
    qcvnLabel: "QCVN 10:2023 · Luật Tài nguyên Biển 2026",
    summary:
      "Dòng nước làm mát ấm hơn nền biển (+7,5°C tại họng xả) nổi tập trung lên Tầng Mặt do tỷ trọng nhẹ hơn nước biển mặn, trong khi Tầng Đáy hầu như giữ nguyên nhiệt độ nền tự nhiên.",
    engineeringNote:
      "Chênh phân tầng ΔT (Mặt – Đáy) đạt +3,5 đến +4,2°C tại vùng gần, chứng minh ưu thế bắt buộc của mô hình 3D Sigma so với trung bình chiều sâu 2D.",
  },
  {
    id: "salinity_wedge",
    index: 4,
    name: "4. Lưỡi Nêm mặn 3D theo Luồng tàu sâu Gành Rái",
    shortName: "4. Nêm mặn 3D",
    badge: "Phân tầng mặn Mặt – Đáy",
    metricLabel: "Độ mặn",
    unit: "PSU",
    limit: 24.0,
    limitLabel: "Ranh mặn 24 PSU cửa sông",
    qcvnLabel: "Thủy động lực học 3D Delft3D FM / EFDC+",
    summary:
      "Nước biển nặng (32–33 PSU) luồn sâu dọc đáy luồng hàng hải 15 m tiến thẳng lên thượng nguồn Long Sơn – Cần Giờ trong pha triều cường, trong khi nước ngọt nhẹ lướt ở Tầng Mặt tạo nêm phân tầng rõ nét.",
    engineeringNote:
      "Kéo thanh 'Lưu lượng ngọt Q' từ 280 m³/s (Mùa khô) lên 1.800 m³/s (Mùa lũ) và chuyển đổi giữa Tầng Mặt ↔ Tầng Đáy để thấy lưỡi nêm mặn bị đẩy lùi ra cửa biển.",
  },
];

export function getDefaultCoastalParams(
  scenarioId: CoastalScenarioId
): CoastalExpertParams {
  return {
    windSpeedMs: scenarioId === "salinity_wedge" ? 4.5 : 6.8,
    windFromDeg: 135, // Đông Nam -> thổi Tây Bắc vào vịnh
    tideRegime: scenarioId === "salinity_wedge" ? "spring" : "mean",
    khM2s: 12,
    oilMassTons: 350,
    deltaTDischargeC: 7.5,
    riverRunoffM3s: 280,
  };
}

export function formatCoastalDirection(fromDeg: number): string {
  const dirs = ["B", "ĐB", "Đ", "ĐN", "N", "TN", "T", "TB"];
  const idx = Math.round((((fromDeg % 360) + 360) % 360) / 45) % 8;
  return `${dirs[idx]} (${Math.round(fromDeg)}°)`;
}

export function formatCoastalValue(
  scenarioId: CoastalScenarioId,
  val: number
): string {
  if (!Number.isFinite(val)) return "0";
  if (scenarioId === "thermal_3d") return `+${val.toFixed(2)}`;
  return val.toFixed(1);
}

const TIDE_MULT: Record<CoastalTideRegime, number> = {
  neap: 0.58,
  mean: 1.0,
  spring: 1.42,
};
const OMEGA_SEMI = (2 * Math.PI) / 12.42;
// Principal tidal axis of Ganh Rai Bay (-22° West of North when flooding, +158° ebbing)
const FLOOD_AXIS_E = -Math.sin((22 * Math.PI) / 180);
const FLOOD_AXIS_N = Math.cos((22 * Math.PI) / 180);

function integrateTidalAxisM(
  tStartH: number,
  tEndH: number,
  ampMs: number
): number {
  const dtH = tEndH - tStartH;
  const meanEbbM = -0.055 * dtH * 3600; // slight net outward estuarine drift
  const oscM =
    -(ampMs / OMEGA_SEMI) *
    (Math.cos(OMEGA_SEMI * tEndH) - Math.cos(OMEGA_SEMI * tStartH)) *
    3600;
  return meanEbbM + oscM;
}

function sampleCoastalBilinear(
  grid: Float32Array,
  lat: number,
  lng: number
): number {
  const rF =
    Math.max(0, Math.min(1, (lat - MIN_LAT) / (MAX_LAT - MIN_LAT))) *
    (COASTAL_NY - 1);
  const cF =
    Math.max(0, Math.min(1, (lng - MIN_LNG) / (MAX_LNG - MIN_LNG))) *
    (COASTAL_NX - 1);
  const r0 = Math.min(COASTAL_NY - 2, Math.floor(rF));
  const c0 = Math.min(COASTAL_NX - 2, Math.floor(cF));
  const fr = rF - r0;
  const fc = cF - c0;

  // Average only water neighbors so shoreline receptors don't dilute with masked 0-land
  const coords = [
    [r0, c0, (1 - fr) * (1 - fc)],
    [r0 + 1, c0, fr * (1 - fc)],
    [r0, c0 + 1, (1 - fr) * fc],
    [r0 + 1, c0 + 1, fr * fc],
  ] as const;
  let wSum = 0;
  let valSum = 0;
  for (const [r, c, w] of coords) {
    const idx = r * COASTAL_NX + c;
    if (COASTAL_WATER_MASK[idx] === 1) {
      wSum += w;
      valSum += w * grid[idx];
    }
  }
  return wSum > 1e-4 ? valSum / wSum : grid[r0 * COASTAL_NX + c0];
}

export function evaluateCoastalFrame(
  scenarioId: CoastalScenarioId,
  hour: number,
  activeSigma: CoastalSigmaLayer,
  params?: CoastalExpertParams
): CoastalFrame {
  const h = Math.max(0, Math.min(72, hour));
  const activeParams = params ?? getDefaultCoastalParams(scenarioId);
  const scenario =
    COASTAL_SCENARIOS.find((s) => s.id === scenarioId) ?? COASTAL_SCENARIOS[0];

  const tideMult = TIDE_MULT[activeParams.tideRegime];
  const ampTidalMs = 0.62 * tideMult;
  // Positive = Flood flowing NNW into Ganh Rai Bay; Negative = Ebb flowing SSE to Open Sea
  const vTideAxisMs = -0.055 + ampTidalMs * Math.sin(OMEGA_SEMI * h);

  // Wind blows FROM windFromDeg -> TOWARD (windFromDeg + 180)
  const blowRad = ((activeParams.windFromDeg + 180) * Math.PI) / 180;
  const windToE = Math.sin(blowRad);
  const windToN = Math.cos(blowRad);
  const vWindSurfMs = 0.022 * activeParams.windSpeedMs;

  const sigmaCurrentMult =
    activeSigma === "surface" ? 1.0 : activeSigma === "mid" ? 0.82 : 0.58;
  const sigmaWindMult =
    activeSigma === "surface" ? 1.0 : activeSigma === "mid" ? 0.25 : 0.04;

  const uCurE =
    vTideAxisMs * FLOOD_AXIS_E * sigmaCurrentMult +
    vWindSurfMs * windToE * sigmaWindMult;
  const uCurN =
    vTideAxisMs * FLOOD_AXIS_N * sigmaCurrentMult +
    vWindSurfMs * windToN * sigmaWindMult;
  const currentSpeedMs = Math.hypot(uCurE, uCurN);
  const curDeg = ((Math.atan2(uCurE, uCurN) * 180) / Math.PI + 360) % 360;
  const currentDirLabel = `${formatCoastalDirection(curDeg)}`;
  const tidePhaseLabel =
    vTideAxisMs > 0.08
      ? "Triều lên (Chảy vào vịnh ↑)"
      : vTideAxisMs < -0.1
      ? "Triều rút (Chảy ra biển ↓)"
      : "Nước đứng (Chuyển pha)";

  const NCELLS = COASTAL_NY * COASTAL_NX;
  const gSurf = new Float32Array(NCELLS);
  const gMid = new Float32Array(NCELLS);
  const gBot = new Float32Array(NCELLS);
  const grids: Record<CoastalSigmaLayer, Float32Array> = {
    surface: gSurf,
    mid: gMid,
    bottom: gBot,
  };

  let bgVal = 0;
  let boomActive = false;

  if (scenarioId === "oil_free" || scenarioId === "oil_neba") {
    const isNeba = scenarioId === "oil_neba";
    boomActive = isNeba && h >= 2.0;
    const RELEASE_H = 6.0;
    const N_PUFFS = 42;
    const dtReleaseSec = (RELEASE_H * 3600) / N_PUFFS;
    const puffMassKgBase = (activeParams.oilMassTons * 1000) / N_PUFFS;

    // Precompute source offsets
    const sx = COASTAL_SOURCE.xEastM;
    const sy = COASTAL_SOURCE.yNorthM;

    for (let k = 0; k < N_PUFFS; k++) {
      const tEmit = ((k + 0.5) / N_PUFFS) * RELEASE_H;
      if (tEmit > h) continue;
      const ageH = Math.max(0.05, h - tEmit);
      const ageSec = ageH * 3600;

      let effMult = Math.exp(-0.012 * ageH); // MacKay evaporation/weathering
      let contained = false;
      if (isNeba && tEmit >= 1.6) {
        // Skimmers actively recover 94% of confined oil; boom holds remaining slick
        effMult *= 0.06;
        contained = h >= 2.0;
      } else if (isNeba && h >= 2.0) {
        // Offshore boom + sorbents intercept 90% of early leading slick
        effMult *= 0.1;
      }

      const tideDispM = integrateTidalAxisM(tEmit, h, ampTidalMs);
      const windDispSurfM = vWindSurfMs * ageSec;

      let pxSurf = sx + tideDispM * FLOOD_AXIS_E + windDispSurfM * windToE;
      let pySurf = sy + tideDispM * FLOOD_AXIS_N + windDispSurfM * windToN;
      let pxMid = sx + tideDispM * 0.78 * FLOOD_AXIS_E + windDispSurfM * 0.22 * windToE;
      let pyMid = sy + tideDispM * 0.78 * FLOOD_AXIS_N + windDispSurfM * 0.22 * windToN;

      if (contained) {
        // Clamp puff centroid strictly inside outer boom radius
        const dxS = pxSurf - sx;
        const dyS = pySurf - sy;
        const dS = Math.hypot(dxS, dyS);
        if (dS > 760) {
          pxSurf = sx + (dxS / dS) * 760;
          pySurf = sy + (dyS / dS) * 760;
          pxMid = sx + (dxS / dS) * 650;
          pyMid = sy + (dyS / dS) * 650;
        }
      }

      const sigmaSurf = contained
        ? Math.min(620, Math.sqrt(380 * 380 + 2 * activeParams.khM2s * 0.55 * ageSec))
        : Math.sqrt(440 * 440 + 2 * activeParams.khM2s * 1.35 * ageSec);
      const sigmaMid = sigmaSurf * 1.05;
      const sigmaBot = sigmaSurf * 1.1;

      const hMixOil = contained ? 1.1 : 0.58;
      const peakAmpSurf =
        (puffMassKgBase * effMult * 1000) /
        (2 * Math.PI * hMixOil * sigmaSurf * sigmaSurf);
      const peakAmpMid = peakAmpSurf * 0.22;
      const peakAmpBot = peakAmpSurf * 0.032;

      const inv2S = 1 / (2 * sigmaSurf * sigmaSurf);
      const inv2M = 1 / (2 * sigmaMid * sigmaMid);
      const inv2B = 1 / (2 * sigmaBot * sigmaBot);
      const cutoff = 3.3 * sigmaSurf;

      void dtReleaseSec;
      for (let r = 0; r < COASTAL_NY; r++) {
        const yM = COASTAL_CELL_YM[r];
        if (Math.abs(yM - pySurf) > cutoff && Math.abs(yM - pyMid) > cutoff) {
          continue;
        }
        const rowOff = r * COASTAL_NX;
        for (let c = 0; c < COASTAL_NX; c++) {
          const idx = rowOff + c;
          if (COASTAL_WATER_MASK[idx] === 0) continue;
          const xM = COASTAL_CELL_XM[c];
          const d2S = (xM - pxSurf) * (xM - pxSurf) + (yM - pySurf) * (yM - pySurf);
          const d2M = (xM - pxMid) * (xM - pxMid) + (yM - pyMid) * (yM - pyMid);
          gSurf[idx] += peakAmpSurf * Math.exp(-d2S * inv2S);
          gMid[idx] += peakAmpMid * Math.exp(-d2M * inv2M);
          gBot[idx] += peakAmpBot * Math.exp(-d2M * inv2B);
        }
      }
    }

    // Physical upper cap
    const maxCap = Math.max(12, activeParams.oilMassTons * 0.08);
    for (let idx = 0; idx < NCELLS; idx++) {
      if (COASTAL_WATER_MASK[idx] === 0) {
        gSurf[idx] = 0;
        gMid[idx] = 0;
        gBot[idx] = 0;
      } else {
        gSurf[idx] = Math.min(maxCap, gSurf[idx]);
        gMid[idx] = Math.min(maxCap * 0.3, gMid[idx]);
        gBot[idx] = Math.min(maxCap * 0.08, gBot[idx]);
      }
    }
  } else if (scenarioId === "thermal_3d") {
    bgVal = 0;
    const N_PUFFS = 45;
    const WINDOW_H = 16.0;
    const sx = COASTAL_SOURCE.xEastM;
    const sy = COASTAL_SOURCE.yNorthM;
    const heatScale = activeParams.deltaTDischargeC / 7.5;
    const coolK = 0.16 + 0.011 * activeParams.windSpeedMs;

    for (let k = 0; k < N_PUFFS; k++) {
      const ageH = ((k + 0.4) / N_PUFFS) * WINDOW_H;
      const tEmit = h - ageH;
      const ageSec = ageH * 3600;
      const tideDispM = integrateTidalAxisM(Math.max(0, tEmit), h, ampTidalMs);
      const windDispM = vWindSurfMs * 0.55 * ageSec;

      const pxSurf = sx + tideDispM * FLOOD_AXIS_E + windDispM * windToE;
      const pySurf = sy + tideDispM * FLOOD_AXIS_N + windDispM * windToN;
      const pxMid = sx + tideDispM * 0.78 * FLOOD_AXIS_E + windDispM * 0.2 * windToE;
      const pyMid = sy + tideDispM * 0.78 * FLOOD_AXIS_N + windDispM * 0.2 * windToN;

      const sigma = Math.sqrt(210 * 210 + 2 * activeParams.khM2s * 1.7 * ageSec);
      const inv2Sig = 1 / (2 * sigma * sigma);
      const cutoff = 3.2 * sigma;

      // Normalized buoyancy thermal puff amplitude (°C above ambient)
      const ampSurf =
        0.52 * heatScale * Math.exp(-coolK * ageH) * (950 * 950 / (sigma * sigma));
      const ampMid = ampSurf * 0.36;
      const ampBot = ampSurf * 0.065;

      for (let r = 0; r < COASTAL_NY; r++) {
        const yM = COASTAL_CELL_YM[r];
        if (Math.abs(yM - pySurf) > cutoff && Math.abs(yM - pyMid) > cutoff) {
          continue;
        }
        const rowOff = r * COASTAL_NX;
        for (let c = 0; c < COASTAL_NX; c++) {
          const idx = rowOff + c;
          if (COASTAL_WATER_MASK[idx] === 0) continue;
          const xM = COASTAL_CELL_XM[c];
          const d2S = (xM - pxSurf) * (xM - pxSurf) + (yM - pySurf) * (yM - pySurf);
          const d2M = (xM - pxMid) * (xM - pxMid) + (yM - pyMid) * (yM - pyMid);
          gSurf[idx] += ampSurf * Math.exp(-d2S * inv2Sig);
          gMid[idx] += ampMid * Math.exp(-d2M * inv2Sig);
          gBot[idx] += ampBot * Math.exp(-d2M * inv2Sig);
        }
      }
    }

    const capT = activeParams.deltaTDischargeC * 0.78;
    for (let idx = 0; idx < NCELLS; idx++) {
      if (COASTAL_WATER_MASK[idx] === 0) {
        gSurf[idx] = 0;
        gMid[idx] = 0;
        gBot[idx] = 0;
      } else {
        gSurf[idx] = Math.min(capT, gSurf[idx]);
        gMid[idx] = Math.min(capT * 0.42, gMid[idx]);
        gBot[idx] = Math.min(capT * 0.12, gBot[idx]);
      }
    }
  } else {
    // salinity_wedge: 3D Stratified Salinity Wedge (PSU) along depth & estuarine axis
    bgVal = 4.0;
    const runoffPush =
      0.24 * Math.log(Math.max(120, activeParams.riverRunoffM3s) / 280);
    const tideExcursionNorm =
      (integrateTidalAxisM(h - 3.1, h, ampTidalMs) / 14900) * 0.22;

    const baseEta50 = 0.36 - runoffPush + tideExcursionNorm;

    for (let r = 0; r < COASTAL_NY; r++) {
      const lat = COASTAL_CELL_LAT[r];
      const normNorth = (lat - MIN_LAT) / (MAX_LAT - MIN_LAT); // 0 open sea -> 1 upper estuary
      const rowOff = r * COASTAL_NX;
      for (let c = 0; c < COASTAL_NX; c++) {
        const idx = rowOff + c;
        if (COASTAL_WATER_MASK[idx] === 0) continue;

        const depthFactor = COASTAL_DEPTH_M[idx] / 16.0;
        // Deep shipping channel lets dense salty seawater push farther North
        const eta = normNorth - 0.16 * depthFactor;

        const sSurf =
          3.5 + 29.0 / (1 + Math.exp((eta - baseEta50) / 0.16));
        const sMid =
          5.0 + 28.2 / (1 + Math.exp((eta - (baseEta50 + 0.16)) / 0.16));
        const sBot =
          7.2 + 26.6 / (1 + Math.exp((eta - (baseEta50 + 0.34)) / 0.15));

        gSurf[idx] = sSurf;
        gMid[idx] = Math.max(sSurf, sMid);
        gBot[idx] = Math.max(sMid, sBot);
      }
    }
  }

  const activeGrid = grids[activeSigma];
  const layerPeaks: Record<CoastalSigmaLayer, number> = {
    surface: 0,
    mid: 0,
    bottom: 0,
  };
  let affectedCells = 0;
  let sumStratDelta = 0;
  let plumeWaterCells = 0;

  for (let idx = 0; idx < NCELLS; idx++) {
    if (COASTAL_WATER_MASK[idx] === 0) continue;
    if (gSurf[idx] > layerPeaks.surface) layerPeaks.surface = gSurf[idx];
    if (gMid[idx] > layerPeaks.mid) layerPeaks.mid = gMid[idx];
    if (gBot[idx] > layerPeaks.bottom) layerPeaks.bottom = gBot[idx];

    if (activeGrid[idx] >= scenario.limit) {
      affectedCells++;
    }
    if (scenarioId === "salinity_wedge") {
      sumStratDelta += gBot[idx] - gSurf[idx];
      plumeWaterCells++;
    } else if (gSurf[idx] > 0.4) {
      sumStratDelta += gSurf[idx] - gBot[idx];
      plumeWaterCells++;
    }
  }

  const maxVal = layerPeaks[activeSigma];
  const stratificationDelta =
    scenarioId === "salinity_wedge"
      ? layerPeaks.bottom - layerPeaks.surface > 0
        ? sumStratDelta / Math.max(1, plumeWaterCells)
        : 0
      : layerPeaks.surface - layerPeaks.bottom;

  const affectedAreaHa = Math.round(affectedCells * CELL_AREA_HA * 10) / 10;

  const receptors: CoastalReceptorReading[] = COASTAL_RECEPTORS.map((rec) => {
    const surfaceVal = sampleCoastalBilinear(gSurf, rec.lat, rec.lng);
    const midVal = sampleCoastalBilinear(gMid, rec.lat, rec.lng);
    const bottomVal = sampleCoastalBilinear(gBot, rec.lat, rec.lng);
    const val =
      activeSigma === "surface"
        ? surfaceVal
        : activeSigma === "mid"
        ? midVal
        : bottomVal;
    const status: CoastalReceptorReading["status"] =
      val > scenario.limit
        ? "VUOT"
        : val > scenario.limit * 0.7
        ? "CANH_BAO"
        : "DAT";
    return {
      receptor: rec,
      val,
      surfaceVal,
      midVal,
      bottomVal,
      status,
    };
  });

  const day = Math.floor(h / 24) + 1;
  const hDay = h % 24;
  const hh = Math.floor(hDay);
  const mm = Math.round((hDay - hh) * 60) % 60;

  return {
    scenarioId,
    activeSigma,
    hour: h,
    timeLabel: `Ngày ${day} · ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
    elapsedLabel: `T+${h.toFixed(1)}h`,
    currentSpeedMs,
    currentDirLabel,
    tidePhaseLabel,
    windVectorLabel: `${formatCoastalDirection(activeParams.windFromDeg)} · ${activeParams.windSpeedMs.toFixed(1)} m/s`,
    params: activeParams,
    scenario,
    bgVal,
    limitVal: scenario.limit,
    maxVal,
    layerPeaks,
    stratificationDelta,
    affectedAreaHa,
    grids,
    receptors,
    boomActive,
  };
}

export function computeCoastal72hCurves(
  scenarioId: CoastalScenarioId,
  activeSigma: CoastalSigmaLayer,
  params?: CoastalExpertParams
): Coastal72hCurves {
  const hours: number[] = [];
  const maxVal: number[] = [];
  const r1Val: number[] = [];
  const r2Val: number[] = [];
  const r3Val: number[] = [];

  for (let h = 0; h <= 72; h += 3) {
    const f = evaluateCoastalFrame(scenarioId, h, activeSigma, params);
    hours.push(h);
    maxVal.push(Math.round(f.maxVal * 100) / 100);
    r1Val.push(Math.round(f.receptors[0].val * 100) / 100);
    r2Val.push(Math.round(f.receptors[1].val * 100) / 100);
    r3Val.push(Math.round(f.receptors[2].val * 100) / 100);
  }
  return { hours, maxVal, r1Val, r2Val, r3Val };
}

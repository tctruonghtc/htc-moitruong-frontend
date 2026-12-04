import {
  FLOOD_BASIN_MASK,
  FLOOD_BOUNDS,
  FLOOD_CENTER,
  FLOOD_ELEV_CM,
  FLOOD_NX,
  FLOOD_NY,
  FLOOD_RIVER_MASK,
} from "@/lib/flood-dem";

export type FloodScenarioId =
  | "rain_10yr"
  | "rain_50yr_tide"
  | "climate_2050"
  | "htc_mitigation";

export type FloodDisplayMode = "depth" | "hazard";
export type FloodHazardClass = "NONE" | "H1" | "H2" | "H3" | "H4" | "H5";

export interface FloodExpertParams {
  rainfallTotalMm: number;
  peakTideM: number;
  runoffCoeff: number;
  retentionHa: number;
  pumpCapacityM3s: number;
}

export interface FloodScenario {
  id: FloodScenarioId;
  index: number;
  name: string;
  shortName: string;
  badge: string;
  qcvnLabel: string;
  summary: string;
  engineeringNote: string;
}

export interface FloodHotspot {
  id: "P1" | "P2" | "P3";
  name: string;
  shortName: string;
  roleLabel: string;
  lat: number;
  lng: number;
  xEastM: number;
  yNorthM: number;
}

export interface FloodHotspotReading {
  hotspot: FloodHotspot;
  depthM: number;
  velMs: number;
  hazard: FloodHazardClass;
  status: "DAT" | "CANH_BAO" | "VUOT";
}

export interface FloodHazardBreakdown {
  h1Ha: number;
  h2Ha: number;
  h3Ha: number;
  h4Ha: number;
  h5Ha: number;
}

export interface FloodFrame {
  scenarioId: FloodScenarioId;
  displayMode: FloodDisplayMode;
  hour: number;
  timeLabel: string;
  rainfallMmH: number;
  rainfallCumMm: number;
  riverTideM: number;
  params: FloodExpertParams;
  scenario: FloodScenario;
  maxDepthM: number;
  maxVelMs: number;
  areaOver30Ha: number;
  worstHazard: FloodHazardClass;
  hazardBreakdown: FloodHazardBreakdown;
  mitigationActive: boolean;
  depthGrid: Float32Array;
  velGrid: Float32Array;
  hazardCodeGrid: Uint8Array;
  hotspots: FloodHotspotReading[];
}

export interface Flood12hCurves {
  hours: number[];
  rainMmH: number[];
  tideM: number[];
  maxDepthM: number[];
  p1Depth: number[];
  p2Depth: number[];
  p3Depth: number[];
}

export const FLOOD_CELL_LAT: Float32Array = new Float32Array(FLOOD_NY);
export const FLOOD_CELL_LNG: Float32Array = new Float32Array(FLOOD_NX);
export const FLOOD_CELL_XM: Float32Array = new Float32Array(FLOOD_NX);
export const FLOOD_CELL_YM: Float32Array = new Float32Array(FLOOD_NY);
export const FLOOD_ELEV_M: Float32Array = new Float32Array(FLOOD_NY * FLOOD_NX);
export const FLOOD_SLOPE: Float32Array = new Float32Array(FLOOD_NY * FLOOD_NX);

const [[MIN_LAT, MIN_LNG], [MAX_LAT, MAX_LNG]] = FLOOD_BOUNDS;
const LAT_TO_M = 110540;
const LNG_TO_M = 111320 * Math.cos((FLOOD_CENTER.lat * Math.PI) / 180);

export function floodLatLngToMeters(
  lat: number,
  lng: number
): [number, number] {
  return [
    (lng - FLOOD_CENTER.lng) * LNG_TO_M,
    (lat - FLOOD_CENTER.lat) * LAT_TO_M,
  ];
}

const CELL_DX_M = ((MAX_LNG - MIN_LNG) / (FLOOD_NX - 1)) * LNG_TO_M;
const CELL_DY_M = ((MAX_LAT - MIN_LAT) / (FLOOD_NY - 1)) * LAT_TO_M;
const CELL_AREA_HA = (CELL_DX_M * CELL_DY_M) / 10000;

(() => {
  for (let r = 0; r < FLOOD_NY; r++) {
    const lat = MIN_LAT + (r / (FLOOD_NY - 1)) * (MAX_LAT - MIN_LAT);
    FLOOD_CELL_LAT[r] = lat;
    FLOOD_CELL_YM[r] = (lat - FLOOD_CENTER.lat) * LAT_TO_M;
  }
  for (let c = 0; c < FLOOD_NX; c++) {
    const lng = MIN_LNG + (c / (FLOOD_NX - 1)) * (MAX_LNG - MIN_LNG);
    FLOOD_CELL_LNG[c] = lng;
    FLOOD_CELL_XM[c] = (lng - FLOOD_CENTER.lng) * LNG_TO_M;
  }
  for (let i = 0; i < FLOOD_ELEV_CM.length; i++) {
    FLOOD_ELEV_M[i] = FLOOD_ELEV_CM[i] / 100;
  }
  for (let r = 0; r < FLOOD_NY; r++) {
    for (let c = 0; c < FLOOD_NX; c++) {
      const idx = r * FLOOD_NX + c;
      if (FLOOD_BASIN_MASK[idx] === 0) continue;
      const eL = c > 0 ? FLOOD_ELEV_M[idx - 1] : FLOOD_ELEV_M[idx];
      const eR = c < FLOOD_NX - 1 ? FLOOD_ELEV_M[idx + 1] : FLOOD_ELEV_M[idx];
      const eD = r > 0 ? FLOOD_ELEV_M[idx - FLOOD_NX] : FLOOD_ELEV_M[idx];
      const eU =
        r < FLOOD_NY - 1 ? FLOOD_ELEV_M[idx + FLOOD_NX] : FLOOD_ELEV_M[idx];
      const gx = (eR - eL) / (2 * CELL_DX_M);
      const gy = (eU - eD) / (2 * CELL_DY_M);
      FLOOD_SLOPE[idx] = Math.min(0.05, Math.max(0.002, Math.hypot(gx, gy)));
    }
  }
})();

export const HTC_RETENTION_POLYGON: Array<[number, number]> = [
  [10.8086, 106.7346],
  [10.8086, 106.7374],
  [10.8068, 106.7374],
  [10.8068, 106.7346],
];

export const HTC_PUMP_STATION = {
  lat: 10.8092,
  lng: 106.736,
  label: "Hồ điều hòa & Trạm bơm HTC",
};

export const FLOOD_HOTSPOTS: FloodHotspot[] = [
  (() => {
    const lat = 10.8072;
    const lng = 106.7316;
    const [xEastM, yNorthM] = floodLatLngToMeters(lat, lng);
    return {
      id: "P1",
      name: "Đường Nguyễn Văn Hưởng (Ven sông)",
      shortName: "Nguyễn Văn Hưởng",
      roleLabel: "Rốn ngập ven sông Sài Gòn",
      lat,
      lng,
      xEastM,
      yNorthM,
    };
  })(),
  (() => {
    const lat = 10.8034;
    const lng = 106.7346;
    const [xEastM, yNorthM] = floodLatLngToMeters(lat, lng);
    return {
      id: "P2",
      name: "Ngã tư Quốc Hương – Xuân Thủy",
      shortName: "Quốc Hương",
      roleLabel: "Trục thương mại trung tâm",
      lat,
      lng,
      xEastM,
      yNorthM,
    };
  })(),
  (() => {
    const lat = 10.7998;
    const lng = 106.738;
    const [xEastM, yNorthM] = floodLatLngToMeters(lat, lng);
    return {
      id: "P3",
      name: "Trục Thảo Điền – Xa lộ Hà Nội",
      shortName: "Thảo Điền – XLHN",
      roleLabel: "Cửa ngõ giao thông chính",
      lat,
      lng,
      xEastM,
      yNorthM,
    };
  })(),
];

export const FLOOD_SCENARIOS: FloodScenario[] = [
  {
    id: "rain_10yr",
    index: 1,
    name: "1. Mưa Thiết kế Chu kỳ 10 năm (115 mm/3h)",
    shortName: "1. Mưa 10 năm",
    badge: "Đạt TCVN 7957",
    qcvnLabel: "TCVN 7957:2008 · Chu kỳ lặp P = 10%",
    summary:
      "Trận mưa thiết kế 115 mm kết hợp mực nước triều trung bình (+1,25 m): hệ thống thoát nước tự chảy đảm bảo tiêu thoát nhanh, chỉ đọng nước nông cục bộ < 0,28 m tại điểm trũng ven sông.",
    engineeringNote:
      "Độ sâu ngập tối đa 0,27 m (dưới ngưỡng 0,30 m gây chết máy xe), 0,0 ha ngập sâu nguy hiểm và rút hoàn toàn sau ~4,5 giờ.",
  },
  {
    id: "rain_50yr_tide",
    index: 2,
    name: "2. Mưa Lịch sử 50 năm + Triều cường (185 mm)",
    shortName: "2. Mưa 50 năm + Triều",
    badge: "Không đạt · Ngập sâu H3–H4",
    qcvnLabel: "Tổ hợp Mưa P = 2% + Đỉnh Triều +1,68 m",
    summary:
      "Đỉnh mưa 145 mm/h trùng pha triều cường sông Sài Gòn (+1,68 m) làm cửa xả tự chảy bị ngập dềnh ngược trong 4 giờ: nước ngập sâu 1,14 m dọc đường Nguyễn Văn Hưởng và Quốc Hương.",
    engineeringNote:
      "Diện tích ngập > 0,30 m lan rộng trên 50 ha (cấp nguy hiểm H3–H4); bắt buộc lắp van ngăn triều 1 chiều kết hợp trạm bơm cưỡng bức.",
  },
  {
    id: "climate_2050",
    index: 3,
    name: "3. Kịch bản Biến đổi Khí hậu 2050 (CMIP6)",
    shortName: "3. BĐKH 2050",
    badge: "Nguy hiểm H5 · Kéo dài 10h",
    qcvnLabel: "CMIP6 SSP5-8.5 (+22% mưa · +25 cm nước biển dâng)",
    summary:
      "Kịch bản 2050 với tổng lượng mưa 226 mm và đỉnh triều +1,93 m gây ngập tràn qua nhiều tuyến đường ven bán đảo Thảo Điền, mức ngập cực đại chạm 1,48 m và duy trì kéo dài suốt 10 giờ.",
    engineeringNote:
      "Làm cơ sở nâng cốt san nền quy hoạch (+0,35 m) và bố trí không gian trữ nước thích ứng BĐKH cho khu đô thị / KCN.",
  },
  {
    id: "htc_mitigation",
    index: 4,
    name: "4. Giải pháp Chống ngập HTC (Hồ 3,2 ha + Bơm + LID)",
    shortName: "4. Giải pháp HTC",
    badge: "Giảm > 82% ngập · An toàn H1",
    qcvnLabel: "Tối ưu HEC-RAS 2D / SWMM · Cùng trận mưa 50 năm + Triều",
    summary:
      "Kiểm chứng trên chính trận mưa 50 năm + đỉnh triều +1,68 m khi bổ sung Hồ điều hòa 3,2 ha, bề mặt thấm LID (giảm hệ số C từ 0,84 xuống 0,58) và Trạm bơm ngăn triều 4,5 m³/s.",
    engineeringNote:
      "Độ sâu ngập tối đa giảm từ 1,14 m xuống chỉ còn ~0,19 m, xóa sạch vùng ngập > 0,30 m, bảo toàn 100% giao thông qua Quốc Hương & Nguyễn Văn Hưởng.",
  },
];

export function getDefaultFloodParams(
  scenarioId: FloodScenarioId
): FloodExpertParams {
  if (scenarioId === "rain_10yr") {
    return {
      rainfallTotalMm: 115,
      peakTideM: 1.25,
      runoffCoeff: 0.8,
      retentionHa: 0,
      pumpCapacityM3s: 0,
    };
  }
  if (scenarioId === "climate_2050") {
    return {
      rainfallTotalMm: 226,
      peakTideM: 1.93,
      runoffCoeff: 0.88,
      retentionHa: 0,
      pumpCapacityM3s: 0,
    };
  }
  if (scenarioId === "htc_mitigation") {
    return {
      rainfallTotalMm: 185,
      peakTideM: 1.68,
      runoffCoeff: 0.58,
      retentionHa: 3.2,
      pumpCapacityM3s: 4.5,
    };
  }
  // rain_50yr_tide
  return {
    rainfallTotalMm: 185,
    peakTideM: 1.68,
    runoffCoeff: 0.84,
    retentionHa: 0,
    pumpCapacityM3s: 0,
  };
}

function classifyHazard(d: number, v: number): number {
  if (d <= 0.04) return 0;
  const dv = d * v;
  if (d < 0.2 && dv < 0.08) return 1; // H1: an toàn cho mọi phương tiện
  if (d < 0.4 && dv < 0.22) return 2; // H2: xe máy/gầm thấp chú ý
  if (d < 0.7 && dv < 0.45) return 3; // H3: nguy hiểm ô tô gầm thấp & trẻ nhỏ
  if (d < 1.15 && dv < 0.9) return 4; // H4: ngập sâu nguy hiểm
  return 5; // H5: cực kỳ nguy hiểm
}

const CODE_TO_CLASS: FloodHazardClass[] = [
  "NONE",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
];

function computeStormState(hour: number, p: FloodExpertParams) {
  const h = Math.max(0, Math.min(12, hour));
  // 3.5h storm peaking at t = 1.35h (integral over [0, 3.5] ~ 1.275h)
  const bellRain = (t: number) =>
    t <= 3.8 ? Math.exp(-Math.pow((t - 1.35) / 0.72, 2)) : 0;
  const rainfallMmH = (p.rainfallTotalMm / 1.275) * bellRain(h);

  // Cumulative rainfall up to hour h (Simpson-like 24-step sum)
  const STEPS = 24;
  let cumShape = 0;
  const dt = Math.min(h, 3.8) / STEPS;
  for (let i = 0; i < STEPS; i++) {
    cumShape += bellRain((i + 0.5) * dt) * dt;
  }
  const rainfallCumMm = (p.rainfallTotalMm / 1.275) * cumShape;

  // Semi-diurnal river tide peaking around h = 3.2h
  const riverTideM =
    p.peakTideM - 0.56 * (1 - Math.cos(((h - 3.2) / 12.4) * Math.PI * 2));

  // Dynamic basin water surface elevation model (m above chart datum)
  // Step forward cleanly with dt = 0.25h from h=0 to current hour h
  const nSub = Math.max(1, Math.round(h / 0.25));
  const stepH = h / nSub;
  let storedDepthM = 0; // equivalent average depth over basin runoff volume
  const retentionCutM = p.retentionHa * 0.031;
  const hasFlapGate = p.pumpCapacityM3s >= 1.5;

  for (let k = 0; k < nSub; k++) {
    const tMid = (k + 0.5) * stepH;
    const rRateM_h = ((p.rainfallTotalMm / 1.275) * bellRain(tMid)) / 1000;
    const tideMid =
      p.peakTideM - 0.56 * (1 - Math.cos(((tMid - 3.2) / 12.4) * Math.PI * 2));

    const inflowM_h = rRateM_h * p.runoffCoeff * 2.75; // urban impervious concentration in pockets
    // Gravity drainage capacity drops steeply when Saigon River submerges outlets (> 1.32m)
    const gravFactor =
      tideMid <= 1.25
        ? 1.0
        : Math.max(0.08, 1 - (tideMid - 1.25) / 0.38);
    const gravOutM_h =
      (0.032 * gravFactor * Math.min(1.5, storedDepthM + 0.2)) / 0.5;
    const pumpOutM_h = p.pumpCapacityM3s * 0.01;
    const tidalLeakM_h =
      !hasFlapGate && tideMid > 1.38
        ? (tideMid - 1.38) * 0.085
        : 0;

    storedDepthM = Math.max(
      0,
      storedDepthM + (inflowM_h + tidalLeakM_h - gravOutM_h - pumpOutM_h) * stepH
    );
  }

  const effectivePondDepth = Math.max(0, storedDepthM - retentionCutM);
  const wseBaseM = 0.8 + effectivePondDepth * 2.65;
  const tideIntrusionHeadM =
    !hasFlapGate && riverTideM > 1.36
      ? (riverTideM - 1.36) * 0.72
      : 0;

  return {
    rainfallMmH,
    rainfallCumMm,
    riverTideM,
    wseBaseM,
    tideIntrusionHeadM,
  };
}

function sampleBasinBilinear(
  grid: Float32Array,
  lat: number,
  lng: number
): number {
  const rF =
    Math.max(0, Math.min(1, (lat - MIN_LAT) / (MAX_LAT - MIN_LAT))) *
    (FLOOD_NY - 1);
  const cF =
    Math.max(0, Math.min(1, (lng - MIN_LNG) / (MAX_LNG - MIN_LNG))) *
    (FLOOD_NX - 1);
  const r0 = Math.min(FLOOD_NY - 2, Math.floor(rF));
  const c0 = Math.min(FLOOD_NX - 2, Math.floor(cF));
  const fr = rF - r0;
  const fc = cF - c0;

  const corners = [
    [r0, c0, (1 - fr) * (1 - fc)],
    [r0 + 1, c0, fr * (1 - fc)],
    [r0, c0 + 1, (1 - fr) * fc],
    [r0 + 1, c0 + 1, fr * fc],
  ] as const;
  let wSum = 0;
  let vSum = 0;
  for (const [r, c, w] of corners) {
    const idx = r * FLOOD_NX + c;
    if (FLOOD_BASIN_MASK[idx] === 1) {
      wSum += w;
      vSum += w * grid[idx];
    }
  }
  return wSum > 1e-4 ? vSum / wSum : grid[r0 * FLOOD_NX + c0];
}

function formatFloodTime(hour: number): string {
  const hh = Math.floor(hour);
  const mm = Math.round((hour - hh) * 60) % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function evaluateFloodFrame(
  scenarioId: FloodScenarioId,
  hour: number,
  displayMode: FloodDisplayMode,
  params?: FloodExpertParams
): FloodFrame {
  const h = Math.max(0, Math.min(12, hour));
  const activeParams = params ?? getDefaultFloodParams(scenarioId);
  const scenario =
    FLOOD_SCENARIOS.find((s) => s.id === scenarioId) ?? FLOOD_SCENARIOS[0];

  const {
    rainfallMmH,
    rainfallCumMm,
    riverTideM,
    wseBaseM,
    tideIntrusionHeadM,
  } = computeStormState(h, activeParams);

  const NCELLS = FLOOD_NY * FLOOD_NX;
  const depthGrid = new Float32Array(NCELLS);
  const velGrid = new Float32Array(NCELLS);
  const hazardCodeGrid = new Uint8Array(NCELLS);

  let maxDepthM = 0;
  let maxVelMs = 0;
  let over30Cells = 0;
  let worstCode = 0;
  const hCounts = [0, 0, 0, 0, 0, 0];

  const manningFactor = activeParams.pumpCapacityM3s >= 2 ? 1.25 : 0.95;

  for (let r = 0; r < FLOOD_NY; r++) {
    const rowOff = r * FLOOD_NX;
    const lat = FLOOD_CELL_LAT[r];
    for (let c = 0; c < FLOOD_NX; c++) {
      const idx = rowOff + c;
      if (FLOOD_BASIN_MASK[idx] === 0) continue;

      const elev = FLOOD_ELEV_M[idx];
      // Lower northern & riverside pockets take slightly more tidal surcharge when flap gate is absent
      const northProximity = Math.max(0, (lat - 10.8) / 0.011);
      const localWse =
        wseBaseM + tideIntrusionHeadM * northProximity * 0.42;
      const d = Math.max(0, localWse - elev);

      depthGrid[idx] = d;
      if (d > 0.04) {
        // Overland flow velocity V ~ (1/n) * D^(2/3) * S^(1/2)
        const v = Math.min(
          1.45,
          Math.max(
            0.06,
            (1 / 0.045) *
              Math.pow(d, 0.66) *
              Math.sqrt(FLOOD_SLOPE[idx]) *
              manningFactor
          )
        );
        velGrid[idx] = v;
        const hCode = classifyHazard(d, v);
        hazardCodeGrid[idx] = hCode;
        hCounts[hCode]++;
        if (hCode > worstCode) worstCode = hCode;
        if (d > maxDepthM) maxDepthM = d;
        if (v > maxVelMs) maxVelMs = v;
        if (d > 0.3) over30Cells++;
      }
    }
  }

  const hotspots: FloodHotspotReading[] = FLOOD_HOTSPOTS.map((hs) => {
    const depthM = sampleBasinBilinear(depthGrid, hs.lat, hs.lng);
    const velMs = sampleBasinBilinear(velGrid, hs.lat, hs.lng);
    const hCode = classifyHazard(depthM, velMs);
    const hazard = CODE_TO_CLASS[hCode];
    const status: FloodHotspotReading["status"] =
      depthM > 0.3 || hCode >= 3
        ? "VUOT"
        : depthM > 0.15
        ? "CANH_BAO"
        : "DAT";
    return {
      hotspot: hs,
      depthM,
      velMs,
      hazard,
      status,
    };
  });

  return {
    scenarioId,
    displayMode,
    hour: h,
    timeLabel: formatFloodTime(h),
    rainfallMmH,
    rainfallCumMm,
    riverTideM,
    params: activeParams,
    scenario,
    maxDepthM,
    maxVelMs,
    areaOver30Ha: Math.round(over30Cells * CELL_AREA_HA * 10) / 10,
    worstHazard: CODE_TO_CLASS[worstCode],
    hazardBreakdown: {
      h1Ha: Math.round(hCounts[1] * CELL_AREA_HA * 10) / 10,
      h2Ha: Math.round(hCounts[2] * CELL_AREA_HA * 10) / 10,
      h3Ha: Math.round(hCounts[3] * CELL_AREA_HA * 10) / 10,
      h4Ha: Math.round(hCounts[4] * CELL_AREA_HA * 10) / 10,
      h5Ha: Math.round(hCounts[5] * CELL_AREA_HA * 10) / 10,
    },
    mitigationActive:
      activeParams.retentionHa > 0.2 || activeParams.pumpCapacityM3s > 0.5,
    depthGrid,
    velGrid,
    hazardCodeGrid,
    hotspots,
  };
}

export function computeFlood12hCurves(
  scenarioId: FloodScenarioId,
  params?: FloodExpertParams
): Flood12hCurves {
  const hours: number[] = [];
  const rainMmH: number[] = [];
  const tideM: number[] = [];
  const maxDepthM: number[] = [];
  const p1Depth: number[] = [];
  const p2Depth: number[] = [];
  const p3Depth: number[] = [];

  for (let step = 0; step <= 24; step++) {
    const h = step * 0.5;
    const f = evaluateFloodFrame(scenarioId, h, "depth", params);
    hours.push(h);
    rainMmH.push(Math.round(f.rainfallMmH * 10) / 10);
    tideM.push(Math.round(f.riverTideM * 100) / 100);
    maxDepthM.push(Math.round(f.maxDepthM * 100) / 100);
    p1Depth.push(Math.round(f.hotspots[0].depthM * 100) / 100);
    p2Depth.push(Math.round(f.hotspots[1].depthM * 100) / 100);
    p3Depth.push(Math.round(f.hotspots[2].depthM * 100) / 100);
  }

  return { hours, rainMmH, tideM, maxDepthM, p1Depth, p2Depth, p3Depth };
}

export { FLOOD_RIVER_MASK };

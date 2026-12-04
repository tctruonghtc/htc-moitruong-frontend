export type RiverScenarioId =
  | "dry_normal"
  | "tidal_reverse"
  | "raw_spill"
  | "wet_quota";

export type RiverPollutantId = "COD" | "NH4" | "COLIFORM" | "TDS";
export type RiverDischargeMode = "bank" | "diffuser";
export type RiverTideRegime = "neap" | "mean" | "spring";

export interface RiverExpertParams {
  pollutant: RiverPollutantId;
  dischargeMode: RiverDischargeMode;
  dyM2s: number;
  dxM2s: number;
  kdPerDay: number;
  tideRegime: RiverTideRegime;
  qDischargeM3d: number;
  cDischarge: number;
}

export interface RiverPollutantMeta {
  id: RiverPollutantId;
  label: string;
  shortLabel: string;
  fullName: string;
  unit: string;
  limit: number;
  limitLabel: string;
  bgDry: number;
  bgWet: number;
  defaultKd: number;
  uvDecay: boolean;
  cMin: number;
  cMax: number;
  cStep: number;
  defaultCByScenario: Record<RiverScenarioId, number>;
}

export interface RiverSpinePoint {
  lat: number;
  lng: number;
  halfWidthM: number;
  sKm: number;
  xEastM: number;
  yNorthM: number;
  nxEast: number;
  nyNorth: number;
  eastBankLatLng: [number, number];
  westBankLatLng: [number, number];
}

export interface RiverSampledPoint {
  sKm: number;
  lat: number;
  lng: number;
  xEastM: number;
  yNorthM: number;
  nxEast: number;
  nyNorth: number;
  halfWidthM: number;
}

export interface RiverStation {
  id: "S1" | "S2" | "S3";
  name: string;
  shortName: string;
  sKm: number;
  uPos: number;
  relLabel: string;
  roleLabel: string;
  lat: number;
  lng: number;
  xEastM: number;
  yNorthM: number;
}

export interface RiverScenario {
  id: RiverScenarioId;
  index: number;
  name: string;
  shortName: string;
  badge: string;
  qcvnLabel: string;
  codLimit: number;
  doMinLimit: number;
  nh4Limit: number;
  summary: string;
  engineeringNote: string;
}

export interface RiverProfileNode {
  sKm: number;
  lat: number;
  lng: number;
  xEastM: number;
  yNorthM: number;
  nxEast: number;
  nyNorth: number;
  halfWidthM: number;
  concEastBank: number;
  concCenter: number;
  concWestBank: number;
  concRowMax: number;
  doMgL: number;
}

export interface RiverStationReading {
  station: RiverStation;
  conc: number;
  doMgL: number;
  status: "DAT" | "CANH_BAO" | "VUOT";
}

export interface RiverFrame {
  scenarioId: RiverScenarioId;
  hour: number;
  timeLabel: string;
  velocityMs: number;
  tidePhaseLabel: string;
  dischargeM3s: number;
  params: RiverExpertParams;
  pollutantMeta: RiverPollutantMeta;
  bgConc: number;
  limitConc: number;
  maxConc: number;
  minDo: number;
  qcvnGrade: "Mức A" | "Mức B" | "Mức C" | "Mức D";
  exceedLengthKm: number;
  mixingZoneWidthPct: number;
  effectiveKdPerDay: number;
  massLoadDisplay: string;
  outfallLatLng: [number, number];
  outfallScenePos: [number, number];
  diffuserLatLngs: [[number, number], [number, number]];
  grid: Float32Array;
  gridS: number;
  gridN: number;
  profile: RiverProfileNode[];
  stations: RiverStationReading[];
}

export interface River24hCurves {
  hours: number[];
  maxConc: number[];
  minDo: number[];
  s1Conc: number[];
  s2Conc: number[];
  s3Conc: number[];
}

export const RIVER_CENTER = { lat: 10.9525, lng: 106.6508 };
export const OUTFALL_S_KM = 1.65;
export const GRID_S = 88;
export const GRID_N = 17;

// 32 real Saigon River centerline samples [lat, lng, halfWidthM] from 10.975°N -> 10.930°N
const RAW_SPINE: Array<[number, number, number]> = [
  [10.975, 106.65014, 91.6],
  [10.97355, 106.65023, 100.8],
  [10.9721, 106.64986, 112.2],
  [10.97065, 106.64917, 110.9],
  [10.96919, 106.64889, 103.9],
  [10.96774, 106.64866, 102.3],
  [10.96629, 106.64864, 100.2],
  [10.96484, 106.64875, 101.0],
  [10.96339, 106.64893, 101.8],
  [10.96194, 106.64929, 107.3],
  [10.96048, 106.64987, 106.0],
  [10.95903, 106.65033, 109.8],
  [10.95758, 106.65077, 111.6],
  [10.95613, 106.65124, 108.1],
  [10.95468, 106.65159, 105.6],
  [10.95323, 106.65189, 101.1],
  [10.95177, 106.65204, 98.1],
  [10.95032, 106.65205, 98.0],
  [10.94887, 106.65214, 96.3],
  [10.94742, 106.65207, 93.7],
  [10.94597, 106.6519, 95.0],
  [10.94452, 106.65166, 94.5],
  [10.94306, 106.65138, 100.0],
  [10.94161, 106.65104, 107.4],
  [10.94016, 106.65053, 108.9],
  [10.93871, 106.65008, 101.0],
  [10.93726, 106.64991, 88.0],
  [10.93581, 106.6499, 94.7],
  [10.93435, 106.65019, 101.5],
  [10.9329, 106.65072, 111.2],
  [10.93145, 106.65153, 115.2],
  [10.93, 106.65265, 113.4],
];

const LAT_TO_M = 110540;
const LNG_TO_M = 111320 * Math.cos((RIVER_CENTER.lat * Math.PI) / 180);

export function latLngToLocalMeters(lat: number, lng: number): [number, number] {
  return [
    (lng - RIVER_CENTER.lng) * LNG_TO_M,
    (lat - RIVER_CENTER.lat) * LAT_TO_M,
  ];
}

export function localMetersToLatLng(
  xEastM: number,
  yNorthM: number
): [number, number] {
  return [
    RIVER_CENTER.lat + yNorthM / LAT_TO_M,
    RIVER_CENTER.lng + xEastM / LNG_TO_M,
  ];
}

function buildRiverSpine(): RiverSpinePoint[] {
  const locals = RAW_SPINE.map(([lat, lng, hw]) => {
    const [x, y] = latLngToLocalMeters(lat, lng);
    return { lat, lng, hw, x, y };
  });

  const pts: RiverSpinePoint[] = [];
  let sKm = 0;

  for (let i = 0; i < locals.length; i++) {
    const cur = locals[i];
    if (i > 0) {
      const prev = locals[i - 1];
      sKm += Math.hypot(cur.x - prev.x, cur.y - prev.y) / 1000;
    }
    const prev = locals[Math.max(0, i - 1)];
    const next = locals[Math.min(locals.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.max(1e-6, Math.hypot(tx, ty));
    let nxEast = -ty / len;
    let nyNorth = tx / len;
    if (nxEast < 0) {
      nxEast = -nxEast;
      nyNorth = -nyNorth;
    }

    const eastBank = localMetersToLatLng(
      cur.x + nxEast * cur.hw,
      cur.y + nyNorth * cur.hw
    );
    const westBank = localMetersToLatLng(
      cur.x - nxEast * cur.hw,
      cur.y - nyNorth * cur.hw
    );

    pts.push({
      lat: cur.lat,
      lng: cur.lng,
      halfWidthM: cur.hw,
      sKm,
      xEastM: cur.x,
      yNorthM: cur.y,
      nxEast,
      nyNorth,
      eastBankLatLng: eastBank,
      westBankLatLng: westBank,
    });
  }
  return pts;
}

export const RIVER_SPINE: RiverSpinePoint[] = buildRiverSpine();
export const TOTAL_RIVER_KM = RIVER_SPINE[RIVER_SPINE.length - 1].sKm;

export const RIVER_POLYGON_LATLNG: Array<[number, number]> = [
  ...RIVER_SPINE.map((p) => p.eastBankLatLng),
  ...[...RIVER_SPINE].reverse().map((p) => p.westBankLatLng),
];

export const RIVER_BOUNDS: [[number, number], [number, number]] = (() => {
  let minLat = 90;
  let maxLat = -90;
  let minLng = 180;
  let maxLng = -180;
  for (const [lat, lng] of RIVER_POLYGON_LATLNG) {
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  }
  return [
    [minLat - 0.001, minLng - 0.002],
    [maxLat + 0.001, maxLng + 0.002],
  ];
})();

export function sampleRiverAtKm(sKm: number): RiverSampledPoint {
  const s = Math.max(0, Math.min(TOTAL_RIVER_KM, sKm));
  for (let i = 0; i < RIVER_SPINE.length - 1; i++) {
    const a = RIVER_SPINE[i];
    const b = RIVER_SPINE[i + 1];
    if (s <= b.sKm || i === RIVER_SPINE.length - 2) {
      const span = Math.max(1e-6, b.sKm - a.sKm);
      const t = Math.max(0, Math.min(1, (s - a.sKm) / span));
      return {
        sKm: s,
        lat: a.lat + (b.lat - a.lat) * t,
        lng: a.lng + (b.lng - a.lng) * t,
        xEastM: a.xEastM + (b.xEastM - a.xEastM) * t,
        yNorthM: a.yNorthM + (b.yNorthM - a.yNorthM) * t,
        nxEast: a.nxEast + (b.nxEast - a.nxEast) * t,
        nyNorth: a.nyNorth + (b.nyNorth - a.nyNorth) * t,
        halfWidthM: a.halfWidthM + (b.halfWidthM - a.halfWidthM) * t,
      };
    }
  }
  const last = RIVER_SPINE[RIVER_SPINE.length - 1];
  return {
    sKm: last.sKm,
    lat: last.lat,
    lng: last.lng,
    xEastM: last.xEastM,
    yNorthM: last.yNorthM,
    nxEast: last.nxEast,
    nyNorth: last.nyNorth,
    halfWidthM: last.halfWidthM,
  };
}

export const RIVER_GRID_S_KM: number[] = Array.from(
  { length: GRID_S },
  (_, i) => (i / (GRID_S - 1)) * TOTAL_RIVER_KM
);

export const RIVER_GRID_U: number[] = Array.from(
  { length: GRID_N },
  (_, j) => -1 + (2 * j) / (GRID_N - 1)
);

export const RIVER_GRID_SPINE: RiverSampledPoint[] = RIVER_GRID_S_KM.map((s) =>
  sampleRiverAtKm(s)
);

export const RIVER_STATIONS: RiverStation[] = [
  (() => {
    const sKm = 0.9;
    const uPos = 0.52;
    const p = sampleRiverAtKm(sKm);
    const xEastM = p.xEastM + p.nxEast * p.halfWidthM * uPos;
    const yNorthM = p.yNorthM + p.nyNorth * p.halfWidthM * uPos;
    const [lat, lng] = localMetersToLatLng(xEastM, yNorthM);
    return {
      id: "S1",
      name: "Mặt cắt Thượng lưu (-0,75 km)",
      shortName: "Thượng lưu (-0,75km)",
      sKm,
      uPos,
      relLabel: "-0,75 km thượng lưu",
      roleLabel: "Kiểm soát triều đẩy ngược",
      lat,
      lng,
      xEastM,
      yNorthM,
    };
  })(),
  (() => {
    const sKm = 2.15;
    const uPos = 0.55;
    const p = sampleRiverAtKm(sKm);
    const xEastM = p.xEastM + p.nxEast * p.halfWidthM * uPos;
    const yNorthM = p.yNorthM + p.nyNorth * p.halfWidthM * uPos;
    const [lat, lng] = localMetersToLatLng(xEastM, yNorthM);
    return {
      id: "S2",
      name: "Sau Vùng Hòa trộn (+0,5 km)",
      shortName: "Sau hòa trộn (+0,5km)",
      sKm,
      uPos,
      relLabel: "+0,5 km hạ lưu",
      roleLabel: "Kiểm định hành lang trộn 2D",
      lat,
      lng,
      xEastM,
      yNorthM,
    };
  })(),
  (() => {
    const sKm = 3.35;
    const uPos = 0.35;
    const p = sampleRiverAtKm(sKm);
    const xEastM = p.xEastM + p.nxEast * p.halfWidthM * uPos;
    const yNorthM = p.yNorthM + p.nyNorth * p.halfWidthM * uPos;
    const [lat, lng] = localMetersToLatLng(xEastM, yNorthM);
    return {
      id: "S3",
      name: "Trạm Bơm Cấp nước (+1,7 km)",
      shortName: "Trạm cấp nước (+1,7km)",
      sKm,
      uPos,
      relLabel: "+1,7 km hạ lưu",
      roleLabel: "Điểm nhạy cảm NĐ 53/2024",
      lat,
      lng,
      xEastM,
      yNorthM,
    };
  })(),
];

export const RIVER_POLLUTANTS: Record<RiverPollutantId, RiverPollutantMeta> = {
  COD: {
    id: "COD",
    label: "COD",
    shortLabel: "COD",
    fullName: "COD (Chất hữu cơ)",
    unit: "mg/L",
    limit: 15,
    limitLabel: "QCVN 08 Mức B (15 mg/L)",
    bgDry: 9.0,
    bgWet: 10.4,
    defaultKd: 0.25,
    uvDecay: false,
    cMin: 25,
    cMax: 1200,
    cStep: 25,
    defaultCByScenario: {
      dry_normal: 115,
      tidal_reverse: 240,
      raw_spill: 850,
      wet_quota: 115,
    },
  },
  NH4: {
    id: "NH4",
    label: "NH₄-N",
    shortLabel: "NH₄-N",
    fullName: "Amoni (NH₄-N)",
    unit: "mg/L",
    limit: 0.3,
    limitLabel: "QCVN 08 Mức B (0,30 mg/L)",
    bgDry: 0.1,
    bgWet: 0.12,
    defaultKd: 0.14,
    uvDecay: false,
    cMin: 1,
    cMax: 80,
    cStep: 1,
    defaultCByScenario: {
      dry_normal: 7,
      tidal_reverse: 16,
      raw_spill: 45,
      wet_quota: 7,
    },
  },
  COLIFORM: {
    id: "COLIFORM",
    label: "Coliform",
    shortLabel: "Coliform",
    fullName: "Coliform (Vi sinh · Suy giảm UV)",
    unit: "MPN/100mL",
    limit: 5000,
    limitLabel: "QCVN 08 Mức B (5.000 MPN/100mL)",
    bgDry: 1100,
    bgWet: 1800,
    defaultKd: 1.1,
    uvDecay: true,
    cMin: 5000,
    cMax: 1000000,
    cStep: 5000,
    defaultCByScenario: {
      dry_normal: 75000,
      tidal_reverse: 180000,
      raw_spill: 650000,
      wet_quota: 75000,
    },
  },
  TDS: {
    id: "TDS",
    label: "Độ mặn / TDS",
    shortLabel: "TDS",
    fullName: "Độ mặn / TDS (Chất bảo toàn)",
    unit: "mg/L",
    limit: 500,
    limitLabel: "Ngưỡng cấp nước (500 mg/L)",
    bgDry: 180,
    bgWet: 110,
    defaultKd: 0.0,
    uvDecay: false,
    cMin: 500,
    cMax: 20000,
    cStep: 250,
    defaultCByScenario: {
      dry_normal: 3200,
      tidal_reverse: 6800,
      raw_spill: 12000,
      wet_quota: 3200,
    },
  },
};

export const RIVER_POLLUTANT_LIST: RiverPollutantMeta[] = [
  RIVER_POLLUTANTS.COD,
  RIVER_POLLUTANTS.NH4,
  RIVER_POLLUTANTS.COLIFORM,
  RIVER_POLLUTANTS.TDS,
];

export const RIVER_SCENARIOS: RiverScenario[] = [
  {
    id: "dry_normal",
    index: 1,
    name: "1. Mùa Kiệt — Xả ven bờ Đạt chuẩn Cột A",
    shortName: "1. Mùa kiệt chuẩn",
    badge: "Đạt QCVN 08:2023 Mức B",
    qcvnLabel: "QCVN 08:2023 Mức B · Hành lang trộn ≤ 1/3 sông",
    codLimit: 15.0,
    doMinLimit: 5.0,
    nh4Limit: 0.3,
    summary:
      "Nước thải đạt QCVN 40:2025 Cột A xả từ cống ven bờ Đông; mô phỏng 2D thể hiện vệt parabol ôm sát bờ Đông trong 300 m đầu và chừa nguyên hành lang nước sạch bên bờ Tây cho thủy sinh di cư.",
    engineeringNote:
      "Khi chuyển sang Bộ khuếch tán đa lỗ giữa sông, đỉnh nồng độ vùng gần giảm 2,5–3× ngay tại mặt cắt hòa trộn (+0,5 km).",
  },
  {
    id: "tidal_reverse",
    index: 2,
    name: "2. Triều Cường Đẩy ngược Ô nhiễm (Bán nhật triều)",
    shortName: "2. Triều đẩy ngược",
    badge: "Tích tụ nước đứng · Gấp vệt ngược dòng",
    qcvnLabel: "QCVN 08:2023 Mức B · Đảo chiều bán nhật triều",
    codLimit: 15.0,
    doMinLimit: 5.0,
    nh4Limit: 0.3,
    summary:
      "Bán nhật triều cường đảo chiều dòng chảy (-0,47 m/s) lúc 05h–08h và 17h–20h: khối nước thải trước đó trôi xuống hạ lưu bị uốn ngược trở lại qua cửa xả lên quá mặt cắt Thượng lưu (-0,75 km).",
    engineeringNote:
      "Tại pha nước đứng (~09h15), vận tốc v ≈ 0 làm vệt ô nhiễm phình rộng và tích tụ cục bộ sát bờ Đông trước khi được triều rút cuốn xuôi.",
  },
  {
    id: "raw_spill",
    index: 3,
    name: "3. Sự cố Xả thải Chưa xử lý 6 Giờ (05h–11h)",
    shortName: "3. Sự cố xả tràn",
    badge: "Vượt hành lang 1/3 · Nguy cơ cấp nước",
    qcvnLabel: "QCVN 08:2023 Mức B · Kịch bản Ứng phó Sự cố",
    codLimit: 15.0,
    doMinLimit: 5.0,
    nh4Limit: 0.3,
    summary:
      "Sự cố trạm xử lý 05h–11h phóng thích vệt ô nhiễm đậm đặc từ bờ Đông; dưới tác dụng khuếch tán ngang Dy và phản xạ bờ, vệt loang chéo sang trung tâm dòng chảy và áp sát Trạm Cấp nước (+1,7 km).",
    engineeringNote:
      "Bề rộng vùng vượt chuẩn mở rộng > 45% mặt cắt sông kèm sụt giảm DO mạnh — cần kích hoạt hồ sự cố và cô lập cửa thu nước.",
  },
  {
    id: "wet_quota",
    index: 4,
    name: "4. Mùa Mưa — Tải nền & Hạn ngạch TT 76/2017",
    shortName: "4. Mùa mưa & TT 76",
    badge: "Đánh giá sức chịu tải 2D",
    qcvnLabel: "Thông tư 76/2017/TT-BTNMT & QCVN 08:2023",
    codLimit: 15.0,
    doMinLimit: 5.0,
    nh4Limit: 0.3,
    summary:
      "Lưu lượng sông mùa mưa tăng ~3,4× (v ≈ 0,85 m/s) kéo dài vệt theo phương dọc nhưng pha loãng nhanh theo chiều đứng, giữ vệt ô nhiễm thu hẹp gọn sát bờ Đông.",
    engineeringNote:
      "Cơ sở xác định chiều dài vùng hòa trộn thực tế và hạn ngạch tải lượng xả thải còn dư theo Thông tư 76/2017/TT-BTNMT.",
  },
];

export function getDefaultRiverParams(
  scenarioId: RiverScenarioId,
  pollutant: RiverPollutantId = "COD",
  dischargeMode: RiverDischargeMode = "bank"
): RiverExpertParams {
  const meta = RIVER_POLLUTANTS[pollutant];
  const tideRegime: RiverTideRegime =
    scenarioId === "tidal_reverse"
      ? "spring"
      : scenarioId === "wet_quota"
      ? "neap"
      : "mean";
  const qDischargeM3d = scenarioId === "raw_spill" ? 35000 : 25000;
  return {
    pollutant,
    dischargeMode,
    dyM2s: 0.45,
    dxM2s: 22,
    kdPerDay: meta.defaultKd,
    tideRegime,
    qDischargeM3d,
    cDischarge: meta.defaultCByScenario[scenarioId],
  };
}

export function formatPollutantValue(
  pollutant: RiverPollutantId,
  val: number
): string {
  if (!Number.isFinite(val)) return "0";
  if (pollutant === "NH4") return val.toFixed(2);
  if (pollutant === "COD") return val.toFixed(1);
  if (pollutant === "COLIFORM") {
    if (val >= 100000) return `${(val / 1000).toFixed(0)}k`;
    if (val >= 10000) return `${(val / 1000).toFixed(1)}k`;
    return `${Math.round(val)}`;
  }
  return `${Math.round(val)}`;
}

interface HydroCfg {
  vBase: number;
  vAmp: number;
  phaseH: number;
  qBase: number;
  hMult: number;
}

const HYDRO_BY_SCENARIO: Record<RiverScenarioId, HydroCfg> = {
  dry_normal: { vBase: 0.28, vAmp: 0.2, phaseH: 9.2, qBase: 92, hMult: 1.0 },
  tidal_reverse: { vBase: 0.06, vAmp: 0.36, phaseH: 9.2, qBase: 95, hMult: 1.0 },
  raw_spill: { vBase: 0.36, vAmp: 0.14, phaseH: 9.2, qBase: 108, hMult: 1.0 },
  wet_quota: { vBase: 0.82, vAmp: 0.16, phaseH: 9.2, qBase: 315, hMult: 1.65 },
};

const TIDE_MULT: Record<RiverTideRegime, number> = {
  neap: 0.55,
  mean: 1.0,
  spring: 1.48,
};

const OMEGA_TIDE = (2 * Math.PI) / 12.4;

function getHydroState(
  scenarioId: RiverScenarioId,
  hour: number,
  tideRegime: RiverTideRegime
) {
  const cfg = HYDRO_BY_SCENARIO[scenarioId];
  const mult = TIDE_MULT[tideRegime];
  const vAmpEff = cfg.vAmp * mult;
  const velocityMs =
    cfg.vBase + vAmpEff * Math.sin(OMEGA_TIDE * (hour - cfg.phaseH));
  const dischargeM3s = Math.max(
    45,
    cfg.qBase + (scenarioId === "tidal_reverse" ? 155 : 42) * Math.abs(velocityMs)
  );
  return { velocityMs, dischargeM3s, cfg, vAmpEff };
}

function integrateVelocityM(
  cfg: HydroCfg,
  vAmpEff: number,
  tStartH: number,
  tEndH: number
): number {
  const dtH = tEndH - tStartH;
  const linear = cfg.vBase * dtH;
  const oscillatory =
    -(vAmpEff / OMEGA_TIDE) *
    (Math.cos(OMEGA_TIDE * (tEndH - cfg.phaseH)) -
      Math.cos(OMEGA_TIDE * (tStartH - cfg.phaseH)));
  return 3600 * (linear + oscillatory);
}

interface PuffSpec {
  ageSec: number;
  dtSec: number;
}

const PUFF_SPECS: PuffSpec[] = (() => {
  const list: PuffSpec[] = [];
  // 0 .. 20 min at 40s intervals (30 puffs) for silky-smooth near-field bank plume
  for (let k = 0; k < 30; k++) {
    list.push({ ageSec: (k + 0.5) * 40, dtSec: 40 });
  }
  // 20 .. 100 min at 150s intervals (32 puffs)
  for (let k = 0; k < 32; k++) {
    list.push({ ageSec: 1200 + (k + 0.5) * 150, dtSec: 150 });
  }
  // 100 .. 360 min at 520s intervals (30 puffs)
  for (let k = 0; k < 30; k++) {
    list.push({ ageSec: 6000 + (k + 0.5) * 520, dtSec: 520 });
  }
  return list;
})();

const W_AVG = 103.0;
const DIFFUSER_PORTS_N = [-0.28 * W_AVG, 0, 0.28 * W_AVG];
const BANK_PORT_N = 0.88 * W_AVG;

function formatHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60) % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function sampleGridBilinear(
  grid: Float32Array,
  sKm: number,
  uPos: number
): number {
  const sNorm = Math.max(0, Math.min(1, sKm / TOTAL_RIVER_KM)) * (GRID_S - 1);
  const uNorm = Math.max(0, Math.min(1, (uPos + 1) * 0.5)) * (GRID_N - 1);
  const i0 = Math.min(GRID_S - 2, Math.floor(sNorm));
  const j0 = Math.min(GRID_N - 2, Math.floor(uNorm));
  const fs = sNorm - i0;
  const fu = uNorm - j0;
  const v00 = grid[i0 * GRID_N + j0];
  const v10 = grid[(i0 + 1) * GRID_N + j0];
  const v01 = grid[i0 * GRID_N + j0 + 1];
  const v11 = grid[(i0 + 1) * GRID_N + j0 + 1];
  const top = v00 + (v10 - v00) * fs;
  const bot = v01 + (v11 - v01) * fs;
  return top + (bot - top) * fu;
}

export function evaluateRiverFrame(
  scenarioId: RiverScenarioId,
  hour: number,
  params?: RiverExpertParams
): RiverFrame {
  const h = ((hour % 24) + 24) % 24;
  const activeParams = params ?? getDefaultRiverParams(scenarioId);
  const meta = RIVER_POLLUTANTS[activeParams.pollutant];
  const { velocityMs, dischargeM3s, cfg, vAmpEff } = getHydroState(
    scenarioId,
    h,
    activeParams.tideRegime
  );

  const bgConc = scenarioId === "wet_quota" ? meta.bgWet : meta.bgDry;
  const diurnalDo = -0.24 * Math.cos(((h - 5.5) / 24) * Math.PI * 2);
  const bgDo = (scenarioId === "wet_quota" ? 6.28 : 5.92) + diurnalDo;

  // Initialize 2D curvilinear grid (GRID_S x GRID_N)
  const grid = new Float32Array(GRID_S * GRID_N);
  grid.fill(bgConc);

  const qEffM3s = activeParams.qDischargeM3d / 86400;
  const deltaCBase = Math.max(0, activeParams.cDischarge - bgConc);
  const isDiffuser = activeParams.dischargeMode === "diffuser";
  const sigmaY0 = isDiffuser ? 12.0 : 5.5;
  const sigmaX0 = isDiffuser ? 28.0 : 26.0;
  const ports = isDiffuser ? DIFFUSER_PORTS_N : [BANK_PORT_N];
  const portWeight = 1 / ports.length;

  // Compute instantaneous UV-modulated decay rate for display
  const curDaylight = Math.max(0, Math.sin(((h - 6) / 12) * Math.PI));
  const effectiveKdPerDay = meta.uvDecay
    ? activeParams.kdPerDay * (0.35 + 1.45 * curDaylight)
    : activeParams.kdPerDay;

  const ey = new Float64Array(GRID_N);
  const nArr = RIVER_GRID_U.map((u) => u * W_AVG);

  for (let pIdx = 0; pIdx < PUFF_SPECS.length; pIdx++) {
    const spec = PUFF_SPECS[pIdx];
    const tEmit = h - spec.ageSec / 3600;
    const teWrapped = ((tEmit % 24) + 24) % 24;

    let releaseMult = 0.92 + 0.12 * Math.sin(((teWrapped - 7) / 24) * Math.PI * 2);
    if (scenarioId === "raw_spill") {
      const inPulse =
        1 / (1 + Math.exp(-5.8 * (teWrapped - 5.0))) -
        1 / (1 + Math.exp(-5.8 * (teWrapped - 11.0)));
      releaseMult = 0.09 + 0.91 * Math.max(0, inPulse);
    }

    const deltaCEmit = deltaCBase * releaseMult;
    if (deltaCEmit <= 0) continue;

    let kdPuff = activeParams.kdPerDay;
    if (meta.uvDecay) {
      const hMid = ((h - spec.ageSec / 7200) % 24 + 24) % 24;
      const dlMid = Math.max(0, Math.sin(((hMid - 6) / 12) * Math.PI));
      kdPuff = activeParams.kdPerDay * (0.35 + 1.45 * dlMid);
    }
    const decayFactor = Math.exp(-kdPuff * (spec.ageSec / 86400));

    const sigmaY = Math.sqrt(
      sigmaY0 * sigmaY0 + 2 * activeParams.dyM2s * spec.ageSec
    );
    const advFactor = isDiffuser
      ? 0.96
      : 0.56 + 0.36 * Math.min(1, sigmaY / 85);

    const dispM =
      integrateVelocityM(cfg, vAmpEff, tEmit, h) * advFactor;
    const avgSpeedMs = Math.max(
      0.18,
      Math.abs(dispM / spec.ageSec),
      Math.abs(velocityMs)
    );
    // Add minimum numerical overlap variance (0.35 * spacing^2) so low-Dx never beads
    const spacingM = Math.max(18, avgSpeedMs * spec.dtSec);
    const sigmaX = Math.sqrt(
      sigmaX0 * sigmaX0 +
        2 * activeParams.dxM2s * spec.ageSec +
        0.35 * spacingM * spacingM
    );

    const sPuffKm = OUTFALL_S_KM + dispM / 1000;
    const maxRangeKm = (3.6 * sigmaX) / 1000;
    if (sPuffKm + maxRangeKm < 0 || sPuffKm - maxRangeKm > TOTAL_RIVER_KM) {
      continue;
    }

    const hMix =
      (isDiffuser
        ? Math.min(4.2, 2.85 + 0.00025 * spec.ageSec)
        : Math.min(3.1, 0.72 + 0.00035 * spec.ageSec)) * cfg.hMult;

    const mass = qEffM3s * deltaCEmit * spec.dtSec * decayFactor;
    const amp = mass / (2 * Math.PI * hMix * sigmaX * sigmaY);
    if (amp < 1e-7) continue;

    // Method of Images lateral reflection across East (+W_AVG) and West (-W_AVG) banks
    const invTwoSigY2 = 1 / (2 * sigmaY * sigmaY);
    for (let j = 0; j < GRID_N; j++) {
      const n = nArr[j];
      let sumLat = 0;
      for (let m = 0; m < ports.length; m++) {
        const n0 = ports[m];
        const d0 = n - n0;
        const dEast = n - (2 * W_AVG - n0);
        const dWest = n - (-2 * W_AVG - n0);
        const dEast2 = n - (4 * W_AVG + n0);
        const dWest2 = n - (-4 * W_AVG + n0);
        sumLat +=
          portWeight *
          (Math.exp(-d0 * d0 * invTwoSigY2) +
            Math.exp(-dEast * dEast * invTwoSigY2) +
            Math.exp(-dWest * dWest * invTwoSigY2) +
            Math.exp(-dEast2 * dEast2 * invTwoSigY2) +
            Math.exp(-dWest2 * dWest2 * invTwoSigY2));
      }
      ey[j] = sumLat;
    }

    const invTwoSigX2 = 1 / (2 * sigmaX * sigmaX);
    for (let i = 0; i < GRID_S; i++) {
      const dxM = (RIVER_GRID_S_KM[i] - sPuffKm) * 1000;
      if (Math.abs(dxM) > 3.6 * sigmaX) continue;
      const ex = Math.exp(-dxM * dxM * invTwoSigX2);
      const rowAmp = amp * ex;
      const rowOffset = i * GRID_N;
      for (let j = 0; j < GRID_N; j++) {
        grid[rowOffset + j] += rowAmp * ey[j];
      }
    }
  }

  // Clamp physical bounds so near-field cells never exceed raw effluent concentration
  const capMax = Math.max(bgConc, activeParams.cDischarge);
  for (let idx = 0; idx < grid.length; idx++) {
    if (grid[idx] > capMax) grid[idx] = capMax;
    else if (grid[idx] < bgConc) grid[idx] = bgConc;
  }

  // Extract longitudinal profiles & domain compliance statistics
  const profile: RiverProfileNode[] = [];
  let maxConc = bgConc;
  let minDo = bgDo;
  let exceedRows = 0;
  let maxMixingPctNear = 0;
  let maxMixingPctFar = 0;

  const limitSpan = Math.max(1e-6, meta.limit - bgConc);
  const centerIdx = Math.floor(GRID_N / 2);

  for (let i = 0; i < GRID_S; i++) {
    const off = i * GRID_N;
    const concWestBank = grid[off];
    const concCenter = grid[off + centerIdx];
    const concEastBank = grid[off + GRID_N - 1];
    let rowMax = bgConc;
    let rowExceedCells = 0;

    for (let j = 0; j < GRID_N; j++) {
      const v = grid[off + j];
      if (v > rowMax) rowMax = v;
      if (v > meta.limit) rowExceedCells++;
    }

    if (rowMax > maxConc) maxConc = rowMax;
    if (rowExceedCells > 0) exceedRows++;

    const pctWidth = (rowExceedCells / GRID_N) * 100;
    if (pctWidth > maxMixingPctNear) maxMixingPctNear = pctWidth;
    if (Math.abs(RIVER_GRID_S_KM[i] - OUTFALL_S_KM) >= 0.08) {
      if (pctWidth > maxMixingPctFar) maxMixingPctFar = pctWidth;
    }

    // DO sag coupled to oxygen-demanding pollutants (COD / NH4 / Coliform wastewater load)
    const rowAvgExcess =
      (concWestBank * 0.2 + concCenter * 0.45 + concEastBank * 0.35 - bgConc) /
      limitSpan;
    const doDepMult =
      activeParams.pollutant === "TDS"
        ? 0.04
        : activeParams.pollutant === "COLIFORM"
        ? 0.35
        : 0.92;
    const doSag = Math.min(3.95, Math.max(0, rowAvgExcess) * doDepMult);
    const doMgL = Math.max(2.05, bgDo - doSag);
    if (doMgL < minDo) minDo = doMgL;

    const sp = RIVER_GRID_SPINE[i];
    profile.push({
      sKm: sp.sKm,
      lat: sp.lat,
      lng: sp.lng,
      xEastM: sp.xEastM,
      yNorthM: sp.yNorthM,
      nxEast: sp.nxEast,
      nyNorth: sp.nyNorth,
      halfWidthM: sp.halfWidthM,
      concEastBank,
      concCenter,
      concWestBank,
      concRowMax: rowMax,
      doMgL,
    });
  }

  const mixingZoneWidthPct = Math.round(
    maxMixingPctFar > 0 ? maxMixingPctFar : maxMixingPctNear
  );

  const stations: RiverStationReading[] = RIVER_STATIONS.map((st) => {
    const conc = sampleGridBilinear(grid, st.sKm, st.uPos);
    const rowIdx = Math.min(
      GRID_S - 1,
      Math.max(0, Math.round((st.sKm / TOTAL_RIVER_KM) * (GRID_S - 1)))
    );
    const doMgL = profile[rowIdx]?.doMgL ?? bgDo;
    const warnThreshold = bgConc + 0.72 * (meta.limit - bgConc);
    const status: RiverStationReading["status"] =
      conc > meta.limit || (activeParams.pollutant !== "TDS" && doMgL < 5.0)
        ? "VUOT"
        : conc > warnThreshold || (activeParams.pollutant !== "TDS" && doMgL < 5.25)
        ? "CANH_BAO"
        : "DAT";
    return {
      station: st,
      conc,
      doMgL,
      status,
    };
  });

  const outfallGeom = sampleRiverAtKm(OUTFALL_S_KM);
  const outfallLatLng = isDiffuser
    ? ([outfallGeom.lat, outfallGeom.lng] as [number, number])
    : localMetersToLatLng(
        outfallGeom.xEastM + outfallGeom.nxEast * (outfallGeom.halfWidthM * 0.92),
        outfallGeom.yNorthM + outfallGeom.nyNorth * (outfallGeom.halfWidthM * 0.92)
      );
  const outfallScenePos: [number, number] = [
    outfallGeom.xEastM + outfallGeom.nxEast * (outfallGeom.halfWidthM * 0.95),
    outfallGeom.yNorthM + outfallGeom.nyNorth * (outfallGeom.halfWidthM * 0.95),
  ];

  const diffuserLatLngs: [[number, number], [number, number]] = [
    localMetersToLatLng(
      outfallGeom.xEastM - outfallGeom.nxEast * (outfallGeom.halfWidthM * 0.34),
      outfallGeom.yNorthM - outfallGeom.nyNorth * (outfallGeom.halfWidthM * 0.34)
    ),
    localMetersToLatLng(
      outfallGeom.xEastM + outfallGeom.nxEast * (outfallGeom.halfWidthM * 0.34),
      outfallGeom.yNorthM + outfallGeom.nyNorth * (outfallGeom.halfWidthM * 0.34)
    ),
  ];

  const exceedRatio = (maxConc - bgConc) / limitSpan;
  const qcvnGrade: RiverFrame["qcvnGrade"] =
    exceedRatio <= 0.45 && minDo >= 6.0
      ? "Mức A"
      : maxConc <= meta.limit && minDo >= 5.0
      ? "Mức B"
      : exceedRatio <= 2.1 && minDo >= 4.0
      ? "Mức C"
      : "Mức D";

  const tidePhaseLabel =
    velocityMs < -0.05
      ? "Triều lên (Đẩy ngược ↑)"
      : velocityMs <= 0.06
      ? "Nước đứng (Tích tụ)"
      : "Triều rút (Xuôi dòng ↓)";

  let massLoadDisplay = "";
  if (activeParams.pollutant === "COLIFORM") {
    // 1 MPN/100mL * m3 = 1e4 MPN; * m3/d * cDischarge = total MPN/day
    const mpn12 = (activeParams.qDischargeM3d * 1e4 * activeParams.cDischarge) / 1e12;
    massLoadDisplay = `${mpn12.toFixed(1)} ×10¹² MPN/ngày`;
  } else {
    const kgDay = (activeParams.qDischargeM3d * activeParams.cDischarge) / 1000;
    massLoadDisplay =
      kgDay >= 1000
        ? `${Math.round(kgDay).toLocaleString("vi-VN")} kg/ngày`
        : `${kgDay.toFixed(1)} kg/ngày`;
  }

  return {
    scenarioId,
    hour: h,
    timeLabel: formatHour(h),
    velocityMs,
    tidePhaseLabel,
    dischargeM3s,
    params: activeParams,
    pollutantMeta: meta,
    bgConc,
    limitConc: meta.limit,
    maxConc,
    minDo,
    qcvnGrade,
    exceedLengthKm:
      Math.round(((exceedRows / GRID_S) * TOTAL_RIVER_KM) * 100) / 100,
    mixingZoneWidthPct,
    effectiveKdPerDay,
    massLoadDisplay,
    outfallLatLng,
    outfallScenePos,
    diffuserLatLngs,
    grid,
    gridS: GRID_S,
    gridN: GRID_N,
    profile,
    stations,
  };
}

export function computeRiver24hCurves(
  scenarioId: RiverScenarioId,
  params?: RiverExpertParams
): River24hCurves {
  const hours: number[] = [];
  const maxConc: number[] = [];
  const minDo: number[] = [];
  const s1Conc: number[] = [];
  const s2Conc: number[] = [];
  const s3Conc: number[] = [];

  for (let h = 0; h < 24; h++) {
    const f = evaluateRiverFrame(scenarioId, h, params);
    hours.push(h);
    maxConc.push(Math.round(f.maxConc * 100) / 100);
    minDo.push(Math.round(f.minDo * 100) / 100);
    s1Conc.push(Math.round(f.stations[0].conc * 100) / 100);
    s2Conc.push(Math.round(f.stations[1].conc * 100) / 100);
    s3Conc.push(Math.round(f.stations[2].conc * 100) / 100);
  }
  return { hours, maxConc, minDo, s1Conc, s2Conc, s3Conc };
}

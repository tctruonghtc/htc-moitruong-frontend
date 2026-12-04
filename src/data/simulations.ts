export type SimDomain = "PROCESS" | "WATER" | "AIR" | "FLOOD";

export type SimVisualType =
  | "wwtp_twin"
  | "apcd_cfd"
  | "river_plume"
  | "coastal_3d"
  | "air_dispersion"
  | "flood_2d";

export type SimStatus = "DAT" | "CANH_BAO" | "KHONG_DAT";

export interface SimMetricSpec {
  key: "primary" | "secondary" | "tertiary";
  label: string;
  unit: string;
  color: string;
  limit?: number;
  limitMode?: "max" | "min"; // max: value <= limit; min: value >= limit
  limitLabel?: string;
  decimals?: number;
}

export interface SimDataPoint {
  step: number;
  timeLabel: string;
  primary: number;
  secondary: number;
  tertiary: number;
}

export interface SimScenario {
  id: string;
  index: number;
  name: string;
  shortName: string;
  badge: string;
  status: SimStatus;
  statusLabel: string;
  summary: string;
  insight: string;
  recommendation: string;
  /** Visual intensity factor (0..1+) used by Canvas engine */
  severity: number;
  /** Scenario-specific visual mode hint */
  visualMode: string;
  series: SimDataPoint[];
}

export interface SimSubView {
  id: string;
  label: string;
}

export interface SimModule {
  code: string;
  domain: SimDomain;
  domainLabel: string;
  visualType: SimVisualType;
  title: string;
  subtitle: string;
  description: string;
  engines: string[];
  qcvn: string;
  scaleRef: string;
  timeHorizon: string;
  metrics: [SimMetricSpec, SimMetricSpec, SimMetricSpec];
  subViews: SimSubView[];
  scenarios: SimScenario[];
}

export const SIMULATION_DOMAINS: Array<{
  code: SimDomain | "ALL";
  label: string;
  short: string;
}> = [
  { code: "ALL", label: "Tất cả (6)", short: "Tất cả" },
  { code: "PROCESS", label: "Hiệu suất XLNT & XLKT (2)", short: "XLNT & XLKT" },
  { code: "WATER", label: "Ô nhiễm Nước Sông & Biển (2)", short: "Nước & Biển" },
  { code: "AIR", label: "Phát tán Khí thải & Sự cố (1)", short: "Không khí" },
  { code: "FLOOD", label: "Ngập lụt 2D/3D & BĐKH (1)", short: "Ngập lụt" },
];

function buildSeries(
  labels: string[],
  pFn: (t: number, i: number) => number,
  sFn: (t: number, i: number) => number,
  tFn: (t: number, i: number) => number,
  decimals = [1, 2, 1]
): SimDataPoint[] {
  const n = labels.length;
  return labels.map((timeLabel, i) => {
    const t = n > 1 ? i / (n - 1) : 0;
    const f0 = Math.pow(10, decimals[0] ?? 1);
    const f1 = Math.pow(10, decimals[1] ?? 2);
    const f2 = Math.pow(10, decimals[2] ?? 1);
    return {
      step: i,
      timeLabel,
      primary: Math.round(pFn(t, i) * f0) / f0,
      secondary: Math.round(sFn(t, i) * f1) / f1,
      tertiary: Math.round(tFn(t, i) * f2) / f2,
    };
  });
}

const HOURS_24 = [
  "00h", "01h", "02h", "03h", "04h", "05h", "06h", "07h",
  "08h", "09h", "10h", "11h", "12h", "13h", "14h", "15h",
  "16h", "17h", "18h", "19h", "20h", "21h", "22h", "24h",
];

const HOURS_140_GAC = [
  "0h", "6h", "12h", "18h", "24h", "30h", "36h", "42h",
  "48h", "54h", "60h", "66h", "72h", "78h", "84h", "90h",
  "96h", "102h", "108h", "114h", "120h", "126h", "132h", "140h",
];

const DAYS_14 = [
  "N0", "N0.5", "N1", "N1.5", "N2", "N2.5", "N3", "N4",
  "N5", "N6", "N7", "N8", "N9", "N10", "N11", "N12",
  "N13", "N14", "N15", "N16", "N17", "N18", "N19", "N20",
];

const HOURS_12_FLOOD = [
  "00:00", "00:30", "01:00", "01:30", "02:00", "02:30", "03:00", "03:30",
  "04:00", "04:30", "05:00", "05:30", "06:00", "06:30", "07:00", "07:30",
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "12:00",
];

const bell = (t: number, center: number, width: number) =>
  Math.exp(-Math.pow((t - center) / width, 2));

export const SIMULATION_MODULES: SimModule[] = [
  {
    code: "HTC-SIM-WWTP-01",
    domain: "PROCESS",
    domainLabel: "Hiệu suất XLNT 4D",
    visualType: "wwtp_twin",
    title: "Đánh giá Hiệu suất Trạm XLNT Theo Thời gian (4D Process Twin)",
    subtitle: "Chuỗi bể Điều hòa → Anoxic → Aerotank MBR → Lắng & Khử trùng",
    description:
      "Mô phỏng động học bùn hoạt tính ASM2d theo chu kỳ ngày – đêm, kiểm thử sốc tải, sự cố mất khí và tối ưu điều khiển DO/hóa chất đạt QCVN 40:2025/BTNMT.",
    engines: ["BioWin 6.5 (ASDM)", "DHI WEST 2026", "QSDsan ASM2d", "PHREEQC"],
    qcvn: "QCVN 40:2025/BTNMT (Cột A)",
    scaleRef: "Công suất tham chiếu 2.000 m³/ngày",
    timeHorizon: "Chu kỳ vận hành 24 giờ liên tục",
    metrics: [
      {
        key: "primary",
        label: "COD đầu ra",
        unit: "mg/L",
        color: "#38bdf8",
        limit: 75,
        limitMode: "max",
        limitLabel: "Ngưỡng Cột A (75 mg/L)",
        decimals: 1,
      },
      {
        key: "secondary",
        label: "Amoni (NH4-N)",
        unit: "mg/L",
        color: "#f59e0b",
        limit: 5,
        limitMode: "max",
        limitLabel: "Ngưỡng NH4-N (5 mg/L)",
        decimals: 2,
      },
      {
        key: "tertiary",
        label: "DO bể Aerotank",
        unit: "mg/L",
        color: "#34d399",
        decimals: 2,
      },
    ],
    subViews: [
      { id: "process", label: "Sơ đồ Dòng chảy 4D" },
      { id: "profile", label: "Phân tầng Nồng độ" },
    ],
    scenarios: [
      {
        id: "normal",
        index: 1,
        name: "Vận hành Chuẩn 100% Công suất",
        shortName: "1. Chuẩn 100%",
        badge: "Chuẩn thiết kế",
        status: "DAT",
        statusLabel: "ĐẠT QCVN 40:2025 Cột A",
        summary:
          "Lưu lượng 2.000 m³/ngày dao động theo ca sản xuất; bể điều hòa san bằng tải, DO duy trì ổn định 2,0–2,4 mg/L giúp nitrat hóa hoàn toàn.",
        insight:
          "COD đầu ra dao động 61,5–64,8 mg/L (luôn dưới ngưỡng 75 mg/L). NH4-N đỉnh giờ cao điểm chỉ 3,85 mg/L và nhanh chóng hạ về < 1,2 mg/L.",
        recommendation:
          "Duy trì tỷ số tuần hoàn nội R = 250%, MLSS 4.800–5.200 mg/L và kiểm soát DO tối thiểu 1,8 mg/L tại cuối ngăn hiếu khí.",
        severity: 0.2,
        visualMode: "normal",
        series: buildSeries(
          HOURS_24,
          (t) => 61.8 + 2.8 * bell(t, 0.48, 0.2) + 1.4 * bell(t, 0.75, 0.14),
          (t) => 0.95 + 2.9 * bell(t, 0.45, 0.16) + 1.1 * bell(t, 0.78, 0.12),
          (t) => 2.35 - 0.42 * bell(t, 0.45, 0.18),
          [1, 2, 2]
        ),
      },
      {
        id: "shock",
        index: 2,
        name: "Giờ Cao điểm & Sốc tải +150%",
        shortName: "2. Sốc tải +150%",
        badge: "Quá tải cục bộ",
        status: "CANH_BAO",
        statusLabel: "CẢNH BÁO VƯỢT NGƯỠNG",
        summary:
          "Từ 08h đến 15h tiếp nhận dòng thải sản xuất đậm đặc (+150% tải COD & Nitơ), khiến bể điều hòa dâng cao và oxy hòa tan suy giảm nhanh.",
        insight:
          "COD chạm 92,4 mg/L (vượt Cột A 23%) và NH4-N vọt lên 11,4 mg/L trong 5 giờ cao điểm do tốc độ nitrat hóa không kịp theo tải.",
        recommendation:
          "Kích hoạt bơm biến tần tuần hoàn bùn RAS, chạy dự phòng máy thổi khí số 2 và bổ sung chế phẩm tăng cường vi sinh chịu tải cao.",
        severity: 0.65,
        visualMode: "shock",
        series: buildSeries(
          HOURS_24,
          (t) => 63.5 + 29.0 * bell(t, 0.52, 0.18),
          (t) => 1.3 + 10.1 * bell(t, 0.54, 0.18),
          (t) => 2.2 - 1.25 * bell(t, 0.5, 0.19),
          [1, 2, 2]
        ),
      },
      {
        id: "failure",
        index: 3,
        name: "Sự cố Ngưng Máy thổi khí 4 Giờ",
        shortName: "3. Mất khí 4h",
        badge: "Sự cố thiết bị",
        status: "KHONG_DAT",
        statusLabel: "KHÔNG ĐẠT — CẦN KÍCH HOẠT HỒ SỰ CỐ",
        summary:
          "Giả lập sụt áp / ngưng cụm thổi khí từ 09h đến 13h: DO bể Aerotank tụt về 0,32 mg/L, bùn lắng kém và nước đầu ra mất ổn định nghiêm trọng.",
        insight:
          "COD tăng vọt lên 148,5 mg/L, NH4-N chạm 22,6 mg/L và phải mất thêm 7 giờ sau khi cấp khí lại hệ vi sinh mới hồi phục.",
        recommendation:
          "Thiết kế liên động van tự động chuyển hướng sang Hồ sự cố dung tích ≥ 24h lưu lượng và lắp máy thổi khí dự phòng nóng (N+1).",
        severity: 1.0,
        visualMode: "failure",
        series: buildSeries(
          HOURS_24,
          (t) => 64.0 + 84.5 * bell(t, 0.58, 0.16),
          (t) => 1.2 + 21.4 * bell(t, 0.6, 0.17),
          (t) => Math.max(0.32, 2.3 - 1.98 * bell(t, 0.48, 0.12)),
          [1, 2, 2]
        ),
      },
      {
        id: "optimized",
        index: 4,
        name: "Tối ưu AI — Điều khiển DO & Hóa chất",
        shortName: "4. Tối ưu AI",
        badge: "Đề xuất HTC",
        status: "DAT",
        statusLabel: "ĐẠT SÂU · TIẾT KIỆM 18,4% ĐIỆN NĂNG",
        summary:
          "Áp dụng thuật toán điều khiển DO cascade theo cảm biến NH4/NO3 trực tuyến và tối ưu liều lượng PAC/Polymer dựa trên mô hình hóa PHREEQC.",
        insight:
          "COD đầu ra giảm sâu còn 45,2–48,9 mg/L, NH4-N ổn định < 0,85 mg/L suốt 24h, đồng thời cắt giảm 18,4% điện năng sục khí & 22% chi phí hóa chất.",
        recommendation:
          "Phương án khuyến nghị đưa vào hồ sơ thiết kế & nâng cấp vận hành tự động hóa cho chủ đầu tư (hoàn vốn nâng cấp < 14 tháng).",
        severity: 0.1,
        visualMode: "optimized",
        series: buildSeries(
          HOURS_24,
          (t) => 45.4 + 3.4 * bell(t, 0.5, 0.22),
          (t) => 0.48 + 0.37 * bell(t, 0.48, 0.18),
          (t) => 2.15 + 0.18 * Math.sin(t * Math.PI * 2),
          [1, 2, 2]
        ),
      },
    ],
  },
  {
    code: "HTC-SIM-APCD-01",
    domain: "PROCESS",
    domainLabel: "Hiệu suất XLKT & CFD",
    visualType: "apcd_cfd",
    title: "Mô phỏng Hiệu suất HTXLKT, CFD 3D & Bão hòa Than Hoạt Tính",
    subtitle: "Cyclone → Lọc bụi Túi vải → Tháp rửa Scrubber → Hấp phụ GAC / RTO",
    description:
      "Theo dõi tổn thất áp suất, phân bố trường dòng khí 3D CFD, nguy cơ ngập lụt tháp rửa (PHREEQC) và đường cong xuyên thủng than hoạt tính (PSDM).",
    engines: ["OpenFOAM v2512", "DWSIM", "Cantera", "USEPA PSDM", "PHREEQC"],
    qcvn: "QCVN 19:2024/BTNMT (Cột B)",
    scaleRef: "Lưu lượng 18.000 Nm³/h · Bụi + Hơi axit + VOC",
    timeHorizon: "Chu kỳ vận hành 140 giờ liên tục",
    metrics: [
      {
        key: "primary",
        label: "Tổng VOC đầu ra",
        unit: "mg/Nm³",
        color: "#2dd4bf",
        limit: 150,
        limitMode: "max",
        limitLabel: "Ngưỡng VOC Cột B (150 mg/Nm³)",
        decimals: 1,
      },
      {
        key: "secondary",
        label: "SO2 đầu ra",
        unit: "mg/Nm³",
        color: "#38bdf8",
        limit: 250,
        limitMode: "max",
        limitLabel: "Ngưỡng SO2 (250 mg/Nm³)",
        decimals: 1,
      },
      {
        key: "tertiary",
        label: "Bụi tổng (PM)",
        unit: "mg/Nm³",
        color: "#f472b6",
        limit: 30,
        limitMode: "max",
        decimals: 2,
      },
    ],
    subViews: [
      { id: "flow", label: "Dây chuyền & Đường cong" },
      { id: "cfd", label: "Trường Dòng Khí CFD" },
    ],
    scenarios: [
      {
        id: "normal",
        index: 1,
        name: "Vận hành Thiết kế 100% (Than Mới)",
        shortName: "1. Thiết kế 100%",
        badge: "Chuẩn thiết kế",
        status: "DAT",
        statusLabel: "ĐẠT QCVN 19:2024 Cột B",
        summary:
          "Hệ thống chạy đủ tải 18.000 Nm³/h trong điều kiện khô ráo (RH < 55%): lọc túi PTFE giữ 99,9% bụi, tháp rửa NaOH trung hòa SO2/HCl ổn định.",
        insight:
          "Bụi đầu ra chỉ 0,05 mg/Nm³, SO2 đạt 63,8 mg/Nm³ (25,5% ngưỡng), tổng VOC giữ dưới 48 mg/Nm³ trong giai đoạn đầu chu kỳ.",
        recommendation:
          "Ghi nhận chênh áp qua túi lọc (480–850 Pa) và pH dung dịch tuần hoàn (8,5–9,5) để duy trì hiệu suất hấp thụ.",
        severity: 0.2,
        visualMode: "normal",
        series: buildSeries(
          HOURS_140_GAC,
          (t) => 12.0 + 36.0 * Math.pow(t, 1.5),
          (t) => 61.5 + 3.5 * Math.sin(t * Math.PI * 3),
          () => 0.05,
          [1, 1, 2]
        ),
      },
      {
        id: "gac_breakthrough",
        index: 2,
        name: "Bão hòa Than Hoạt Tính & Ẩm cao RH 78%",
        shortName: "2. Xuyên thủng GAC",
        badge: "Cảnh báo vật liệu",
        status: "KHONG_DAT",
        statusLabel: "VƯỢT NGƯỠNG VOC DO ROLL-UP ACETONE",
        summary:
          "Độ ẩm khí sau tháp rửa đạt RH 78% làm giảm 34% dung lượng hấp phụ của than hoạt tính, gây hiện tượng đẩy bật (roll-up) Acetone sau chỉ ~3 giờ.",
        insight:
          "Nồng độ VOC xuyên thủng tăng vọt qua mốc 150 mg/Nm³ và đạt đỉnh 184,8 mg/Nm³ (vượt chuẩn), kéo theo phát sinh CTNH 12 01 04* rất lớn.",
        recommendation:
          "Bổ sung bộ tách ẩm + gia nhiệt giảm RH < 50% trước tháp GAC, hoặc chuyển sang Zeolite Rotor + RTO đối với dòng khí ẩm chứa VOC nhẹ.",
        severity: 0.85,
        visualMode: "breakthrough",
        series: buildSeries(
          HOURS_140_GAC,
          (t) => 184.8 / (1 + Math.exp(-18 * (t - 0.14))),
          (t) => 63.8 + 8.0 * t,
          () => 0.05,
          [1, 1, 2]
        ),
      },
      {
        id: "scrubber_fault",
        index: 3,
        name: "Sự cố Ngưng Bơm Tháp Rửa & Rách Túi lọc",
        shortName: "3. Sự cố Rửa khí",
        badge: "Sự cố kép",
        status: "KHONG_DAT",
        statusLabel: "KHÔNG ĐẠT — BỤI & SO2 VƯỢT CHUẨN",
        summary:
          "Giả lập sự cố tắc béc phun / ngưng bơm tuần hoàn tháp rửa từ giờ 24–78 kết hợp rách 1 cụm túi lọc vải.",
        insight:
          "SO2 đầu ra lập tức tăng lên 295 mg/Nm³ (vượt 250 mg/Nm³) và bụi tăng lên 88,4 mg/Nm³ cho đến khi dừng dây chuyền thay túi.",
        recommendation:
          "Lắp cảm biến lưu lượng dung dịch tuần hoàn và máy đo bụi liên tục sau Baghouse để báo động ngay khi ΔP tụt bất thường.",
        severity: 1.0,
        visualMode: "fault",
        series: buildSeries(
          HOURS_140_GAC,
          (t) => 42.0 + 45.0 * bell(t, 0.36, 0.18),
          (t) => 64.0 + 231.0 * bell(t, 0.35, 0.15),
          (t) => 0.05 + 88.35 * bell(t, 0.36, 0.14),
          [1, 1, 2]
        ),
      },
      {
        id: "rto_retrofit",
        index: 4,
        name: "Cải tạo Tối ưu: PTFE + Zeolite Rotor + RTO 850°C",
        shortName: "4. Cải tạo RTO",
        badge: "Đề xuất HTC",
        status: "DAT",
        statusLabel: "ĐẠT CỘT A · GIẢM 87% PHÁT THẢI KNK",
        summary:
          "Thay tháp than hoạt tính đơn bằng Zeolite Rotor cô đặc 10× kết hợp buồng đốt nhiệt hoàn lưu RTO 850°C (Cantera) & nâng cấp đệm tháp rửa.",
        insight:
          "VOC đầu ra duy trì ổn định 18,7 mg/Nm³ suốt 140 giờ (không phụ thuộc độ ẩm), tổng tổn thất áp giảm 62% (từ 26.400 Pa còn 9.896 Pa).",
        recommendation:
          "Giải pháp tối ưu cho nhà máy sơn, dung môi, hóa chất phát sinh VOC liên tục — giảm mạnh chi phí thay than & tiêu hủy CTNH.",
        severity: 0.1,
        visualMode: "optimized",
        series: buildSeries(
          HOURS_140_GAC,
          (t) => 17.5 + 1.5 * Math.sin(t * Math.PI * 4),
          (t) => 42.0 + 2.2 * Math.cos(t * Math.PI * 3),
          () => 0.04,
          [1, 1, 2]
        ),
      },
    ],
  },
  {
    code: "HTC-SIM-WATER-RIVER",
    domain: "WATER",
    domainLabel: "Lan truyền Sông",
    visualType: "river_plume",
    title: "Mô phỏng Lan truyền Chất ô nhiễm trên Sông & Sức chịu tải (1D/2D)",
    subtitle: "Vệt xả thải theo dòng chảy – thủy triều & Đánh giá Hạn ngạch TT 76/2017",
    description:
      "Mô phỏng diễn biến COD, NH4-N và độ võng DO dọc tuyến sông hạ lưu điểm xả; xác định vùng pha loãng và khoảng cách an toàn tới trạm cấp nước.",
    engines: ["DHI MIKE+ 2026 (ECO Lab)", "US EPA WASP 8.5", "QUAL2K", "ArcSWAT"],
    qcvn: "QCVN 08:2023/BTNMT · Thông tư 76/2017/TT-BTNMT",
    scaleRef: "Đoạn sông dài 12 km · Điểm nhạy cảm Trạm cấp nước (+5,2 km)",
    timeHorizon: "Theo dõi diễn biến 24 giờ theo chu kỳ triều",
    metrics: [
      {
        key: "primary",
        label: "COD tại +1,5 km",
        unit: "mg/L",
        color: "#38bdf8",
        limit: 15,
        limitMode: "max",
        limitLabel: "QCVN 08:2023 Mức B (15 mg/L)",
        decimals: 1,
      },
      {
        key: "secondary",
        label: "DO tại điểm võng",
        unit: "mg/L",
        color: "#34d399",
        limit: 5.0,
        limitMode: "min",
        limitLabel: "DO tối thiểu Mức B (≥ 5,0 mg/L)",
        decimals: 2,
      },
      {
        key: "tertiary",
        label: "NH4-N tại +1,5 km",
        unit: "mg/L",
        color: "#f59e0b",
        limit: 0.3,
        limitMode: "max",
        decimals: 2,
      },
    ],
    subViews: [
      { id: "plan", label: "Bản đồ Vệt Xả thải 2D" },
      { id: "profile", label: "Mặt cắt Dọc Sông (DO Sag)" },
    ],
    scenarios: [
      {
        id: "dry_compliant",
        index: 1,
        name: "Mùa Kiệt — Xả thải Đạt chuẩn Cột A",
        shortName: "1. Mùa kiệt chuẩn",
        badge: "Kịch bản nền",
        status: "DAT",
        statusLabel: "ĐẠT QCVN 08:2023 MỨC B",
        summary:
          "Nước thải sau trạm đạt QCVN 40:2025 Cột A xả vào sông trong kỳ dòng chảy tối thiểu mùa kiệt; vệt hòa trộn hoàn toàn sau 380 m.",
        insight:
          "COD ngoài vùng pha loãng đạt 10,8–12,4 mg/L (< 15 mg/L), DO tại điểm võng giữ ở mức 5,45–5,82 mg/L, an toàn cho trạm cấp nước hạ lưu.",
        recommendation:
          "Cửa xả đặt ngập dưới mực nước thấp nhất và bổ sung bộ khuếch tán đa lỗ giúp rút ngắn 45% chiều dài vùng pha loãng.",
        severity: 0.2,
        visualMode: "normal",
        series: buildSeries(
          HOURS_24,
          (t) => 11.2 + 1.2 * Math.sin(t * Math.PI * 2),
          (t) => 5.65 - 0.2 * Math.sin(t * Math.PI * 2),
          (t) => 0.18 + 0.04 * Math.sin(t * Math.PI * 2),
          [1, 2, 2]
        ),
      },
      {
        id: "tidal_reversal",
        index: 2,
        name: "Triều Cường Đẩy ngược Vệt Ô nhiễm",
        shortName: "2. Triều đẩy ngược",
        badge: "Đặc thù vùng triều",
        status: "CANH_BAO",
        statusLabel: "CẢNH BÁO TÍCH TỤ KHI TRIỀU LÊN",
        summary:
          "Khi triều cường đạt đỉnh (06h–10h và 18h–22h), dòng chảy đổi chiều đẩy ngược khối nước xả thải lên thượng lưu 2,4 km và tạo vùng tích tụ cục bộ.",
        insight:
          "COD tại mặt cắt kiểm soát tăng cục bộ lên 17,6 mg/L vào pha nước đứng; DO hạ xuống sát ngưỡng 4,78 mg/L trước khi triều rút.",
        recommendation:
          "Lập quy trình xả thải theo pha triều rút (ebb-tide discharge) hoặc giữ nước trong hồ đệm 4 giờ qua đỉnh triều.",
        severity: 0.62,
        visualMode: "tidal",
        series: buildSeries(
          HOURS_24,
          (t) => 11.8 + 5.8 * (bell(t, 0.3, 0.12) + bell(t, 0.78, 0.12)),
          (t) => 5.6 - 0.85 * (bell(t, 0.32, 0.14) + bell(t, 0.8, 0.14)),
          (t) => 0.2 + 0.22 * (bell(t, 0.3, 0.12) + bell(t, 0.78, 0.12)),
          [1, 2, 2]
        ),
      },
      {
        id: "raw_spill",
        index: 3,
        name: "Sự cố Xả thải Chưa xử lý 6 Giờ",
        shortName: "3. Sự cố xả tràn",
        badge: "Sự cố môi trường",
        status: "KHONG_DAT",
        statusLabel: "KHÔNG ĐẠT — NGUY CƠ HẠ LƯU",
        summary:
          "Mô phỏng trạm xử lý mất kiểm soát từ 04h–10h làm vệt ô nhiễm COD > 150 mg/L trôi dọc sông và chạm điểm lấy nước tại +5,2 km sau 5,5 giờ.",
        insight:
          "DO tụt sâu xuống 2,15 mg/L (thiếu oxy nghiêm trọng cho thủy sinh), NH4-N vượt 4,8 mg/L và phải mất 14 giờ nước sông mới tự làm sạch.",
        recommendation:
          "Thiết lập ngưỡng cảnh báo sớm quan trắc tự động + phương án đóng cửa lấy nước trạm cấp nước hạ lưu kịp thời trong 60 phút đầu.",
        severity: 1.0,
        visualMode: "spill",
        series: buildSeries(
          HOURS_24,
          (t) => 12.0 + 142.0 * bell(t, 0.42, 0.17),
          (t) => Math.max(2.15, 5.7 - 3.55 * bell(t, 0.48, 0.2)),
          (t) => 0.22 + 4.58 * bell(t, 0.42, 0.17),
          [1, 2, 2]
        ),
      },
      {
        id: "wet_load_quota",
        index: 4,
        name: "Mùa Mưa — Tải Nguồn diện & Hạn ngạch TT 76",
        shortName: "4. Mùa mưa & TT76",
        badge: "Quản lý lưu vực",
        status: "DAT",
        statusLabel: "ĐẠT · CÒN DƯ HẠN NGẠCH TIẾP NHẬN",
        summary:
          "Kết hợp lưu lượng chảy tràn nông nghiệp/đô thị từ SWAT+ vào MIKE+ ECO Lab: lưu lượng sông tăng 4,2× giúp pha loãng nhanh dù tải nguồn diện tăng.",
        insight:
          "COD duy trì 11,0–13,6 mg/L, DO phục hồi mạnh lên 6,25 mg/L nhờ tái sục khí bề mặt; xác định chính xác hạn ngạch tiếp nhận COD còn dư của đoạn sông.",
        recommendation:
          "Sử dụng làm bằng chứng khoa học định lượng trong hồ sơ xin cấp phép xả thải & đánh giá khả năng tiếp nhận nguồn nước theo Luật TNN 2023.",
        severity: 0.25,
        visualMode: "rain",
        series: buildSeries(
          HOURS_24,
          (t) => 11.0 + 2.6 * bell(t, 0.55, 0.28),
          (t) => 6.05 + 0.3 * Math.sin(t * Math.PI),
          (t) => 0.19 + 0.07 * bell(t, 0.55, 0.28),
          [1, 2, 2]
        ),
      },
    ],
  },
  {
    code: "HTC-SIM-WATER-SEA",
    domain: "WATER",
    domainLabel: "Cửa sông & Biển 3D",
    visualType: "coastal_3d",
    title: "Lan truyền Tràn dầu, Vệt Nhiệt & Xâm nhập Mặn Biển – Hồ (3D Sigma)",
    subtitle: "Thủy động lực học 3D đa tầng (Tầng mặt · Tầng giữa · Tầng đáy)",
    description:
      "Chuyển đổi giữa 3 tầng độ sâu Sigma để quan sát váng dầu nổi, vệt nước làm mát tăng nhiệt và lưỡi nêm mặn dưới tác động gió – sóng – thủy triều.",
    engines: ["Delft3D FM (D-Flow + SWAN + DELWAQ + PART)", "DSI EFDC+ 12.5"],
    qcvn: "QCVN 10:2023/BTNMT · QĐ 12/2021/QĐ-TTg · Luật Biển 2026",
    scaleRef: "Vùng vịnh & cửa biển 12 × 18 km · 3–5 tầng Sigma",
    timeHorizon: "Mô phỏng diễn biến 20 ngày liên tục",
    metrics: [
      {
        key: "primary",
        label: "Nồng độ Dầu / Nhiệt dư",
        unit: "mg/L",
        color: "#fb923c",
        limit: 5,
        limitMode: "max",
        limitLabel: "Ngưỡng QCVN 10:2023 (5,0 mg/L)",
        decimals: 2,
      },
      {
        key: "secondary",
        label: "Độ mặn cửa sông",
        unit: "PSU (‰)",
        color: "#38bdf8",
        decimals: 1,
      },
      {
        key: "tertiary",
        label: "Diện tích vệt ảnh hưởng",
        unit: "ha",
        color: "#a78bfa",
        decimals: 1,
      },
    ],
    subViews: [
      { id: "surface", label: "Tầng Mặt (Surface)" },
      { id: "mid", label: "Tầng Giữa (Mid)" },
      { id: "bottom", label: "Tầng Đáy (Bottom)" },
    ],
    scenarios: [
      {
        id: "oil_unmitigated",
        index: 1,
        name: "Tràn dầu Sự cố Cảng biển — Không Ứng phó",
        shortName: "1. Tràn dầu tự do",
        badge: "Kịch bản xấu nhất",
        status: "KHONG_DAT",
        statusLabel: "VƯỢT CHUẨN · ĐE DỌA VÙNG BỜ",
        summary:
          "Vỡ ống tiếp nhận nhiên liệu tại cầu cảng làm phát tán vệt dầu theo dòng triều và gió Đông Nam, lan rộng nhanh trên tầng mặt trong 72 giờ đầu.",
        insight:
          "Nồng độ dầu đạt đỉnh 14,44 mg/L (vượt QCVN 10:2023 gần 3×), diện tích vệt lan tới 186 ha và áp sát khu vực bảo tồn sinh thái ven bờ.",
        recommendation:
          "Cần kích hoạt Kế hoạch ứng phó sự cố tràn dầu theo QĐ 12/2021/QĐ-TTg ngay trong 2 giờ vàng đầu tiên.",
        severity: 1.0,
        visualMode: "oil_free",
        series: buildSeries(
          DAYS_14,
          (t) => 14.44 * bell(t, 0.24, 0.26) + 1.4 * (1 - t),
          (t) => 30.6 + 0.45 * Math.sin(t * Math.PI * 3),
          (t) => 186.0 * (1 - Math.exp(-5.2 * t)) * (1 - 0.25 * t),
          [2, 1, 1]
        ),
      },
      {
        id: "oil_neba",
        index: 2,
        name: "Tràn dầu + Quây phao & Thu gom Khẩn cấp (NEBA)",
        shortName: "2. Ứng phó NEBA",
        badge: "Kiểm soát sự cố",
        status: "CANH_BAO",
        statusLabel: "GIẢM 73,8% VÁNG DẦU TIẾP CẬN BỜ",
        summary:
          "Triển khai 2 lớp phao quây dầu kết hợp skimmer thu hồi trong 2,5 giờ sau sự cố trên mô hình Delft3D-PART (oil_opt=111).",
        insight:
          "Lượng váng dầu nổi thoát ra ngoài giảm 73,79%, nồng độ đỉnh hạ còn 4,35 mg/L và vệt lan được khóa gọn trong 42 ha quanh vùng cảng.",
        recommendation:
          "Bố trí sẵn phao quây 450 m và tàu ứng trực tại cầu cảng giúp bảo vệ hoàn toàn bãi tắm và vùng nuôi trồng thủy sản lân cận.",
        severity: 0.4,
        visualMode: "oil_contained",
        series: buildSeries(
          DAYS_14,
          (t) => 4.35 * bell(t, 0.16, 0.16) + 0.35 * (1 - t),
          (t) => 30.5 + 0.4 * Math.sin(t * Math.PI * 3),
          (t) => 42.0 * bell(t, 0.25, 0.25) + 8.0 * (1 - t),
          [2, 1, 1]
        ),
      },
      {
        id: "thermal_plume",
        index: 3,
        name: "Vệt Nhiệt Nước làm mát & Phân tầng 3D",
        shortName: "3. Vệt nhiệt 3D",
        badge: "Đánh giá ĐTM biển",
        status: "DAT",
        statusLabel: "ĐẠT QCVN 10:2023 NGOÀI VÙNG PHA LOÃNG",
        summary:
          "Mô phỏng 3D sự nổi tầng mặt của dòng nước làm mát (+4,45°C so với nền biển) đồng thời theo dõi nêm mặn nặng chìm ở tầng đáy.",
        insight:
          "Chênh nhiệt tầng mặt giảm nhanh từ +4,45°C xuống < +1,5°C ngoài bán kính 600 m nhờ đối lưu triều; tầng đáy hầu như không bị gia nhiệt.",
        recommendation:
          "Bố trí kênh xả mặt hướng ra luồng nước sâu kết hợp đê hướng dòng để đạt tuân thủ 100% Luật Tài nguyên Môi trường Biển 2026.",
        severity: 0.3,
        visualMode: "thermal",
        series: buildSeries(
          DAYS_14,
          (t) => 2.8 + 1.65 * Math.sin(t * Math.PI * 4),
          (t) => 31.2 + 1.1 * Math.cos(t * Math.PI * 3),
          (t) => 28.5 + 9.0 * Math.sin(t * Math.PI * 2),
          [2, 1, 1]
        ),
      },
      {
        id: "salinity_dry_wet",
        index: 4,
        name: "Xâm nhập Mặn Mùa khô vs. Đẩy mặn Mùa lũ",
        shortName: "4. Nêm mặn 3D",
        badge: "Tài nguyên nước",
        status: "CANH_BAO",
        statusLabel: "RANH MẶN 4‰ VÀO SÂU 63 KM MÙA KHÔ",
        summary:
          "Đối chiếu lưới 3D tầng đáy và tầng mặt: mùa kiệt lưu lượng thượng nguồn thấp làm lưỡi nêm mặn xâm nhập sâu tới 63 km, trong khi mùa lũ bị đẩy ra 18 km.",
        insight:
          "Độ mặn tầng đáy luôn cao hơn tầng mặt 2,5–4,2 PSU vào kỳ nước ròng, chứng minh giá trị của mô phỏng 3D thay cho mô hình 1D bình quân.",
        recommendation:
          "Dùng làm cơ sở quy hoạch cống ngăn mặn và tính toán lịch vận hành lấy nước ngọt vùng cửa sông – ĐBSCL.",
        severity: 0.55,
        visualMode: "salinity",
        series: buildSeries(
          DAYS_14,
          (t) => 1.8 + 1.4 * Math.sin(t * Math.PI * 2),
          (t) => 28.5 - 16.0 * Math.max(0, t - 0.45),
          (t) => 63.0 - 45.0 * Math.max(0, t - 0.45),
          [2, 1, 1]
        ),
      },
    ],
  },
  {
    code: "HTC-SIM-AIR-01",
    domain: "AIR",
    domainLabel: "Phát tán Không khí",
    visualType: "air_dispersion",
    title: "Phát tán Ô nhiễm Không khí, Mùi & Khoanh vùng Sự cố Hóa chất",
    subtitle: "Vệt khói 2D/3D trên nền hoa gió · Kiểm định điểm nhạy cảm & AEGL-1/2/3",
    description:
      "Tính toán nồng độ cực đại giờ/ngày (SO2, NOx, PM2.5, mùi) tại các điểm dân cư, trường học lân cận theo AERMOD và bán kính sơ tán ALOHA khi xảy ra sự cố.",
    engines: ["US EPA AERMOD v26135", "BPIPPRM", "CALPUFF", "ALOHA", "QGIS 4.2.3"],
    qcvn: "QCVN 05:2023/BTNMT · Ngưỡng AEGL-1/2/3",
    scaleRef: "Lưới thụ thể 10 × 10 km · 3 điểm nhạy cảm (Dân cư, Trường học, Bệnh viện)",
    timeHorizon: "Theo dõi 24 giờ biến thiên khí tượng",
    metrics: [
      {
        key: "primary",
        label: "SO2 trung bình 1h (Max)",
        unit: "µg/m³",
        color: "#38bdf8",
        limit: 350,
        limitMode: "max",
        limitLabel: "QCVN 05:2023 TB 1h (350 µg/m³)",
        decimals: 1,
      },
      {
        key: "secondary",
        label: "PM2.5 tại Khu dân cư",
        unit: "µg/m³",
        color: "#f59e0b",
        limit: 50,
        limitMode: "max",
        limitLabel: "PM2.5 TB 24h (50 µg/m³)",
        decimals: 1,
      },
      {
        key: "tertiary",
        label: "Khoảng cách đỉnh nồng độ",
        unit: "m",
        color: "#34d399",
        decimals: 0,
      },
    ],
    subViews: [
      { id: "plume", label: "Bản đồ Vệt Phát tán" },
      { id: "windrose", label: "Hoa gió & Điểm nhạy cảm" },
    ],
    scenarios: [
      {
        id: "normal_ne",
        index: 1,
        name: "Vận hành Bình thường — Gió mùa Đông Bắc",
        shortName: "1. Bình thường ĐB",
        badge: "Chuẩn vận hành",
        status: "DAT",
        statusLabel: "ĐẠT QCVN 05:2023 TẠI 100% ĐIỂM",
        summary:
          "Ống khói cao 28 m phát tán trong điều kiện gió Đông Bắc 3,2 m/s, hệ thống xử lý khí thải hoạt động bình thường.",
        insight:
          "Nồng độ SO2 đóng góp cực đại chỉ 28,4 µg/m³ tại khoảng cách 420 m (đạt 8,1% giới hạn QCVN 05:2023), khu dân cư gần nhất chỉ nhận 11,2 µg/m³.",
        recommendation:
          "Chiều cao ống khói 28 m đủ vượt hiệu ứng xoáy lốc nhà xưởng (BPIPPRM); đảm bảo an toàn khoảng cách hành lang môi trường.",
        severity: 0.2,
        visualMode: "normal_ne",
        series: buildSeries(
          HOURS_24,
          (t) => 18.0 + 10.4 * bell(t, 0.45, 0.22),
          (t) => 22.0 + 5.2 * bell(t, 0.42, 0.25),
          (t) => 420 + 60 * Math.sin(t * Math.PI * 2),
          [1, 1, 0]
        ),
      },
      {
        id: "inversion_sw",
        index: 2,
        name: "Gió Tây Nam & Nghịch nhiệt Sáng sớm (Lớp F)",
        shortName: "2. Nghịch nhiệt F",
        badge: "Khí tượng bất lợi",
        status: "CANH_BAO",
        statusLabel: "ĐẠT NHƯNG CẦN GIÁM SÁT KHUNG 05H–08H",
        summary:
          "Từ 05h–08h sáng xuất hiện lớp nghịch nhiệt bức xạ (độ ổn định Pasquill F, gió yếu 1,1 m/s) thổi về phía Khu dân cư phía Đông Bắc.",
        insight:
          "Vệt khói ít khuếch tán theo phương đứng khiến nồng độ SO2 tăng gấp 4,2× (lên 118 µg/m³) nhưng vẫn dưới ngưỡng 350 µg/m³.",
        recommendation:
          "Tránh thực hiện công đoạn đốt khởi động hoặc hoàn nguyên nhiệt vào khung giờ gió lặng 05h–07h sáng.",
        severity: 0.52,
        visualMode: "inversion_sw",
        series: buildSeries(
          HOURS_24,
          (t) => 24.0 + 94.0 * bell(t, 0.28, 0.14),
          (t) => 24.0 + 21.0 * bell(t, 0.28, 0.15),
          (t) => 680 - 240 * bell(t, 0.28, 0.14),
          [1, 1, 0]
        ),
      },
      {
        id: "apcd_failure",
        index: 3,
        name: "Sự cố Mất hiệu suất XLKT (0%) trong 3 Giờ",
        shortName: "3. Sự cố XLKT 0%",
        badge: "ĐTM — Kịch bản sự cố",
        status: "KHONG_DAT",
        statusLabel: "KHÔNG ĐẠT — VƯỢT QCVN 05:2023 GẤP 2,6×",
        summary:
          "Giả lập hệ thống xử lý khí thải ngừng đột ngột từ 10h–13h, toàn bộ tải lượng thô thoát thẳng ra ống khói.",
        insight:
          "SO2 cực đại giờ chạm 912 µg/m³ (vượt 350 µg/m³ gấp 2,6×) và PM2.5 tại khu dân cư đạt 86 µg/m³.",
        recommendation:
          "Bắt buộc lắp van chuyển nhánh khẩn cấp liên động dừng lò/dây chuyền trong 3 phút khi quạt hoặc bơm tháp rửa gặp sự cố.",
        severity: 0.9,
        visualMode: "apcd_fail",
        series: buildSeries(
          HOURS_24,
          (t) => 26.0 + 886.0 * bell(t, 0.48, 0.13),
          (t) => 24.0 + 62.0 * bell(t, 0.48, 0.14),
          (t) => 380 + 180 * bell(t, 0.48, 0.14),
          [1, 1, 0]
        ),
      },
      {
        id: "aloha_leak",
        index: 4,
        name: "Sự cố Rò rỉ Bồn Hóa chất Độc (ALOHA AEGL)",
        shortName: "4. Rò rỉ ALOHA",
        badge: "Ứng phó khẩn cấp",
        status: "KHONG_DAT",
        statusLabel: "KHOANH VÙNG SƠ TÁN KHẨN CẤP 460–1.150 M",
        summary:
          "Mô phỏng vỡ van bồn chứa hóa chất/NH3/Clo lỏng theo mô hình khí nặng ALOHA: tự động vẽ 3 vành đai cảnh báo Đỏ (AEGL-3), Cam (AEGL-2) và Vàng (AEGL-1).",
        insight:
          "Bán kính nguy hiểm tính mạng AEGL-3 đạt 180 m, vùng cần sơ tán bắt buộc AEGL-2 đạt 460 m và vùng kích ứng AEGL-1 kéo dài 1.150 m theo hướng gió.",
        recommendation:
          "Khoanh vùng đê bao bồn chứa + màn phun sương nước trung hòa tự động ngay quanh cụm bồn hóa chất để cắt 65% bán kính AEGL-2.",
        severity: 1.0,
        visualMode: "aloha",
        series: buildSeries(
          HOURS_24,
          (t) => 15.0 + 1250.0 * bell(t, 0.35, 0.15),
          (t) => 20.0 + 110.0 * bell(t, 0.35, 0.16),
          (t) => 180 + 970 * bell(t, 0.35, 0.18),
          [1, 1, 0]
        ),
      },
    ],
  },
  {
    code: "HTC-SIM-FLOOD-01",
    domain: "FLOOD",
    domainLabel: "Ngập lụt 2D/3D",
    visualType: "flood_2d",
    title: "Mô phỏng Diễn biến Ngập lụt 2D/3D, Thoát nước Đô thị & BĐKH",
    subtitle: "Lan truyền độ sâu ngập (D), vận tốc (V) & Phân cấp nguy hiểm D×V (H1–H6)",
    description:
      "Tái hiện quá trình dâng – rút ngập theo trận mưa thiết kế, tổ hợp mưa lịch sử + triều cường, kịch bản BĐKH 2050 và hiệu quả giải pháp hồ điều hòa / LID.",
    engines: ["HEC-RAS 2D", "DHI MIKE 21 FM (GPU)", "SFINCS 2D", "Aquaveo SMS", "SWMM 5.2"],
    qcvn: "TCVN 7957:2008 · Kịch bản CMIP6 · Phân cấp H1–H6",
    scaleRef: "Lưu vực Đô thị / KCN 185 ha · Lưới 2D độ phân giải 5 m",
    timeHorizon: "Trận mưa 3 giờ & theo dõi tiêu thoát 12 giờ",
    metrics: [
      {
        key: "primary",
        label: "Độ sâu ngập cực đại",
        unit: "m",
        color: "#38bdf8",
        limit: 0.3,
        limitMode: "max",
        limitLabel: "Ngưỡng giao thông an toàn (0,30 m)",
        decimals: 2,
      },
      {
        key: "secondary",
        label: "Diện tích ngập > 0,3 m",
        unit: "ha",
        color: "#f59e0b",
        decimals: 1,
      },
      {
        key: "tertiary",
        label: "Cường độ mưa",
        unit: "mm/h",
        color: "#60a5fa",
        decimals: 1,
      },
    ],
    subViews: [
      { id: "depth", label: "Bản đồ Độ sâu Ngập (D)" },
      { id: "hazard", label: "Phân cấp Nguy hiểm (D×V)" },
    ],
    scenarios: [
      {
        id: "rain_10yr",
        index: 1,
        name: "Mưa Thiết kế Chu kỳ 10 năm (115 mm/3h)",
        shortName: "1. Mưa 10 năm",
        badge: "Chuẩn TCVN 7957",
        status: "DAT",
        statusLabel: "ĐẠT · NGẬP CỤC BỘ RÚT SAU 2,5H",
        summary:
          "Trận mưa thiết kế P = 10% (115 mm trong 3 giờ) trong điều kiện triều trung bình; hệ thống cống chính thoát kịp phần lớn lưu lượng.",
        insight:
          "Độ sâu ngập cực đại tại điểm trũng đạt 0,27 m (dưới ngưỡng 0,30 m gây chết máy xe), diện tích ngập nhẹ 4,8 ha và tiêu thoát hết sau 2,5 giờ.",
        recommendation:
          "Đảm bảo nạo vét định kỳ các tuyến cống thu gom và giữ cao độ san nền tối thiểu theo cốt quy hoạch.",
        severity: 0.25,
        visualMode: "rain10",
        series: buildSeries(
          HOURS_12_FLOOD,
          (t) => 0.27 * bell(t, 0.28, 0.16),
          (t) => 4.8 * bell(t, 0.28, 0.16),
          (t) => 52.0 * bell(t, 0.16, 0.1),
          [2, 1, 1]
        ),
      },
      {
        id: "rain_50yr_tide",
        index: 2,
        name: "Mưa Lịch sử 50 năm + Triều cường (185 mm/3h)",
        shortName: "2. Mưa 50 năm + Triều",
        badge: "Tổ hợp bất lợi",
        status: "KHONG_DAT",
        statusLabel: "KHÔNG ĐẠT · 42,6 HA NGẬP SÂU (H3–H4)",
        summary:
          "Mưa lớn trùng pha đỉnh triều +1,68 m khiến cửa xả bị dềnh nước ngược, không tự chảy trong gần 4 giờ.",
        insight:
          "Độ sâu ngập chạm 1,15 m tại trục giao thông chính và nhà xưởng cốt thấp; 42,6 ha rơi vào vùng nguy hiểm H3–H4 (không an toàn cho ô tô & người đi bộ).",
        recommendation:
          "Cần bổ sung van ngăn triều 1 chiều tại tất cả cửa xả và trạm bơm cưỡng bức công suất 4,5 m³/s.",
        severity: 0.85,
        visualMode: "rain50",
        series: buildSeries(
          HOURS_12_FLOOD,
          (t) => 1.15 * bell(t, 0.42, 0.26),
          (t) => 42.6 * bell(t, 0.42, 0.26),
          (t) => 86.0 * bell(t, 0.18, 0.11),
          [2, 1, 1]
        ),
      },
      {
        id: "climate_2050",
        index: 3,
        name: "Kịch bản BĐKH 2050 (CMIP6 SSP5-8.5)",
        shortName: "3. BĐKH 2050",
        badge: "Tầm nhìn 2050",
        status: "KHONG_DAT",
        statusLabel: "NGUY HIỂM · NGẬP KÉO DÀI 9,5 GIỜ",
        summary:
          "Áp dụng hệ số mưa cực đoan tăng +22% và mực nước biển dâng +25 cm theo kịch bản CMIP6 cho quy hoạch dài hạn.",
        insight:
          "Độ sâu cực đại lên 1,48 m, vùng ngập lan rộng 61,8 ha (chiếm 33,4% diện tích lưu vực) và nước rút rất chậm do nền triều cao.",
        recommendation:
          "Nâng cốt san nền dự án mới thêm +0,35 m so với chuẩn hiện tại và dành tối thiểu 6% quỹ đất cho không gian trữ nước.",
        severity: 1.0,
        visualMode: "climate",
        series: buildSeries(
          HOURS_12_FLOOD,
          (t) => 1.48 * bell(t, 0.48, 0.34),
          (t) => 61.8 * bell(t, 0.48, 0.34),
          (t) => 104.0 * bell(t, 0.2, 0.12),
          [2, 1, 1]
        ),
      },
      {
        id: "htc_mitigation",
        index: 4,
        name: "Sau Giải pháp Chống ngập HTC (Hồ Điều hòa + LID)",
        shortName: "4. Giải pháp HTC",
        badge: "Đề xuất HTC",
        status: "DAT",
        statusLabel: "ĐẠT · GIẢM 84,5% DIỆN TÍCH NGẬP",
        summary:
          "Kiểm chứng trên cùng trận mưa 50 năm + triều cường khi áp dụng đồng bộ: Hồ điều hòa 3,2 ha + Cống bậc thang Optuna + Bề mặt thấm LID.",
        insight:
          "Độ sâu ngập tối đa hạ từ 1,15 m xuống chỉ còn 0,18 m (giảm 84,3%), vùng nguy hiểm H3+ bằng 0 ha, giao thông thông suốt 100%.",
        recommendation:
          "Tối ưu chi phí đầu tư hạ tầng thoát nước (tiết kiệm ~14% kích thước cống hạ lưu nhờ cắt đỉnh lũ tại hồ điều hòa).",
        severity: 0.12,
        visualMode: "mitigated",
        series: buildSeries(
          HOURS_12_FLOOD,
          (t) => 0.18 * bell(t, 0.3, 0.18),
          (t) => 1.2 * bell(t, 0.3, 0.18),
          (t) => 86.0 * bell(t, 0.18, 0.11),
          [2, 1, 1]
        ),
      },
    ],
  },
];

export function interpolateSeriesAt(series: SimDataPoint[], progress: number): {
  timeLabel: string;
  primary: number;
  secondary: number;
  tertiary: number;
} {
  if (!series.length) {
    return { timeLabel: "00h", primary: 0, secondary: 0, tertiary: 0 };
  }
  const p = Math.max(0, Math.min(1, progress));
  const f = p * (series.length - 1);
  const idx = Math.floor(f);
  const next = Math.min(series.length - 1, idx + 1);
  const frac = f - idx;
  const a = series[idx];
  const b = series[next];
  return {
    timeLabel: frac < 0.5 ? a.timeLabel : b.timeLabel,
    primary: a.primary + (b.primary - a.primary) * frac,
    secondary: a.secondary + (b.secondary - a.secondary) * frac,
    tertiary: a.tertiary + (b.tertiary - a.tertiary) * frac,
  };
}

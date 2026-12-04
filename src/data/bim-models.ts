// Auto-generated from Web_Public_Showroom_HTC/nextjs_bundle/bim-models.json
export interface BimBoqSummary {
  objects: number;
  btct_m3: number;
  pipe_m: number;
  duct_m: number;
  duct_kg: number;
}

export interface BimModelCard {
  code: string;
  sector_order: number;
  sector_code: string;
  sector_name: string;
  domain: "WWTP" | "APCD";
  title: string;
  capacity: string;
  tech: string;
  qcvn: string;
  clashes: number;
  scales: number[];
  thumb: string;
  viewer: string;
  boq_summary?: BimBoqSummary;
}

export interface BimSector {
  code: string;
  name: string;
}

export const BIM_SECTORS: BimSector[] = [
  {
    "code": "MED",
    "name": "Y tế & Bệnh viện"
  },
  {
    "code": "RE",
    "name": "Bất động sản, Đô thị & Du lịch"
  },
  {
    "code": "SEA",
    "name": "Chế biến Thủy sản"
  },
  {
    "code": "AGR",
    "name": "Chăn nuôi Trang trại"
  },
  {
    "code": "TEX",
    "name": "Dệt may & Nhuộm"
  },
  {
    "code": "PAP",
    "name": "Giấy, Bao bì & In ấn"
  },
  {
    "code": "STEEL",
    "name": "Luyện kim & Cán kéo Thép"
  },
  {
    "code": "CEM",
    "name": "Xi măng & Vật liệu Xây dựng"
  },
  {
    "code": "CHE",
    "name": "Hóa chất & Phân bón"
  },
  {
    "code": "BEV",
    "name": "Bia, Rượu & Nước giải khát"
  },
  {
    "code": "PHARM",
    "name": "Dược phẩm & Mỹ phẩm"
  },
  {
    "code": "RUB",
    "name": "Cao su & Lốp xe"
  },
  {
    "code": "WOOD",
    "name": "Chế biến Gỗ & Nội thất"
  }
];

export const BIM_MODELS: BimModelCard[] = [
  {
    "code": "HTC-TPL-WT-01",
    "sector_order": 1,
    "sector_code": "MED",
    "sector_name": "Y tế & Bệnh viện",
    "domain": "WWTP",
    "title": "Trạm XLNT Bệnh viện & Cơ sở Y tế (MBR + Ozone/Javen)",
    "capacity": "160 m³/ngày.đêm",
    "tech": "MBR màng vi lọc tải chìm + Khử trùng Ozone/Javen",
    "qcvn": "QCVN 28:2010/BTNMT -> QCVN 40:2025/BTNMT",
    "clashes": 0,
    "scales": [
      175,
      125,
      200,
      100
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-01.webp",
    "viewer": "viewers/HTC-TPL-WT-01_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 131.1,
      "pipe_m": 93.5,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-01",
    "sector_order": 1,
    "sector_code": "MED",
    "sector_name": "Y tế & Bệnh viện",
    "domain": "APCD",
    "title": "Hệ thống XLKT Lò đốt & Khử mùi Trạm Y tế (Tháp hấp thụ + Carbon)",
    "capacity": "20.000 Nm³/h",
    "tech": "Tháp hấp thụ kiềm loãng + Than hoạt tính khử khí H2S, NH3",
    "qcvn": "QCVN 19:2024/BTNMT & QCVN 02:2012",
    "clashes": 0,
    "scales": [
      150,
      300,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-01.webp",
    "viewer": "viewers/HTC-TPL-AIR-01_3d.html",
    "boq_summary": {
      "objects": 55,
      "btct_m3": 50.2,
      "pipe_m": 12.0,
      "duct_m": 23.8,
      "duct_kg": 1557.0
    }
  },
  {
    "code": "HTC-TPL-WT-02",
    "sector_order": 2,
    "sector_code": "RE",
    "sector_name": "Bất động sản, Đô thị & Du lịch",
    "domain": "WWTP",
    "title": "Trạm XLNT Khu Đô thị & Nghỉ dưỡng Sinh thái (AAO + MBR)",
    "capacity": "2.000 m³/ngày.đêm",
    "tech": "Trạm XLNT ngầm hợp khối MBR đô thị cao cấp",
    "qcvn": "QCVN 14:2025/BTNMT (Cột A/B)",
    "clashes": 0,
    "scales": [
      350,
      350,
      350,
      250
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-02.webp",
    "viewer": "viewers/HTC-TPL-WT-02_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 461.0,
      "pipe_m": 260.5,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-02",
    "sector_order": 2,
    "sector_code": "RE",
    "sector_name": "Bất động sản, Đô thị & Du lịch",
    "domain": "APCD",
    "title": "Hệ thống Thông gió Tầng hầm & Xử lý Khói xả Máy phát (Carbon + Dập muội)",
    "capacity": "35.000 Nm³/h",
    "tech": "Hệ thống thông gió hút khí thải tầng hầm kèm Tháp than hoạt tính xử lý khí xả máy phát điện",
    "qcvn": "QCVN 19:2024/BTNMT",
    "clashes": 0,
    "scales": [
      175,
      300,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-02.webp",
    "viewer": "viewers/HTC-TPL-AIR-02_3d.html",
    "boq_summary": {
      "objects": 80,
      "btct_m3": 107.7,
      "pipe_m": 12.0,
      "duct_m": 50.9,
      "duct_kg": 2968.0
    }
  },
  {
    "code": "HTC-TPL-WT-03",
    "sector_order": 3,
    "sector_code": "SEA",
    "sector_name": "Chế biến Thủy sản",
    "domain": "WWTP",
    "title": "Trạm XLNT Chế biến Thủy sản (DAF + Hóa lý + Sinh học)",
    "capacity": "150 m³/ngày.đêm",
    "tech": "Tuyển nổi siêu nông DAF tách mỡ kết hợp AAO & MBBR thủy sản",
    "qcvn": "QCVN 11-MT:2015 -> QCVN 40:2025/BTNMT",
    "clashes": 0,
    "scales": [
      175,
      175,
      225,
      150
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-03.webp",
    "viewer": "viewers/HTC-TPL-WT-03_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 212.7,
      "pipe_m": 145.5,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-03",
    "sector_order": 3,
    "sector_code": "SEA",
    "sector_name": "Chế biến Thủy sản",
    "domain": "APCD",
    "title": "Hệ thống XLKT & Khử mùi Chế biến Thủy sản (Rửa ướt đa cấp + Carbon)",
    "capacity": "40.000 Nm³/h (8.000 + 32.000)",
    "tech": "Tháp hấp thụ ướt 3 cấp rửa khí khử mùi Triethylamine và H2S xưởng chế biến bột cá",
    "qcvn": "QCVN 19:2024/BTNMT (Mùi hữu cơ/NH3/H2S)",
    "clashes": 0,
    "scales": [
      150,
      300,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-03.webp",
    "viewer": "viewers/HTC-TPL-AIR-03_3d.html",
    "boq_summary": {
      "objects": 88,
      "btct_m3": 68.1,
      "pipe_m": 24.4,
      "duct_m": 36.6,
      "duct_kg": 1750.0
    }
  },
  {
    "code": "HTC-TPL-WT-04",
    "sector_order": 4,
    "sector_code": "AGR",
    "sector_name": "Chăn nuôi Trang trại",
    "domain": "WWTP",
    "title": "Hệ thống Biogas HDPE & XLNT Trang trại Chăn nuôi (Nitơ cao)",
    "capacity": "30 m³/ngày.đêm",
    "tech": "Chuỗi Hầm Biogas HDPE công nghiệp + Máy ép phân + Bể MBBR Nitơ cao",
    "qcvn": "QCVN 62-MT:2016 -> QCVN 40:2025/BTNMT",
    "clashes": 0,
    "scales": [
      225,
      175,
      250,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-04.webp",
    "viewer": "viewers/HTC-TPL-WT-04_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 255.8,
      "pipe_m": 156.3,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-04",
    "sector_order": 4,
    "sector_code": "AGR",
    "sector_name": "Chăn nuôi Trang trại",
    "domain": "APCD",
    "title": "Hệ thống Hút áp âm & Bể Lọc Sinh học Biofilter Khử mùi Trang trại",
    "capacity": "13.200 Nm³/h",
    "tech": "Hệ thống Quạt hút áp âm làm mát Cooling Pad kết hợp Tháp lọc sinh học Biofilter khử mùi chuồng trại",
    "qcvn": "QCVN 19:2024/BTNMT (Biofilter mùi chuồng trại)",
    "clashes": 0,
    "scales": [
      150,
      300,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-04.webp",
    "viewer": "viewers/HTC-TPL-AIR-04_3d.html",
    "boq_summary": {
      "objects": 63,
      "btct_m3": 83.5,
      "pipe_m": 26.7,
      "duct_m": 22.8,
      "duct_kg": 1197.0
    }
  },
  {
    "code": "HTC-TPL-WT-05",
    "sector_order": 5,
    "sector_code": "TEX",
    "sector_name": "Dệt may & Nhuộm",
    "domain": "WWTP",
    "title": "Trạm XLNT Nhà máy Dệt nhuộm (Hóa lý Fenton + Sinh học + Lọc màu)",
    "capacity": "2.000 m³/ngày.đêm",
    "tech": "Oxy hóa bậc cao Fenton phản ứng kết hợp Tuyến màng lọc UF-RO ZLD tái sử dụng",
    "qcvn": "QCVN 13-MT:2015 -> QCVN 40:2025/BTNMT",
    "clashes": 0,
    "scales": [
      350,
      350,
      350,
      250
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-05.webp",
    "viewer": "viewers/HTC-TPL-WT-05_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 516.5,
      "pipe_m": 269.9,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-05",
    "sector_order": 5,
    "sector_code": "TEX",
    "sector_name": "Dệt may & Nhuộm",
    "domain": "APCD",
    "title": "Hệ thống XLKT Lò hơi & Khói dầu Máy định hình Stenter Dệt nhuộm",
    "capacity": "100.000 Nm³/h (70.000 + 30.000)",
    "tech": "Hệ thống Lọc tĩnh điện ướt ESP thu hồi khói dầu máy định hình nhiệt Stenter dệt nhuộm",
    "qcvn": "QCVN 19:2024/BTNMT (Khói dầu Stenter + Lò hơi)",
    "clashes": 0,
    "scales": [
      200,
      300,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-05.webp",
    "viewer": "viewers/HTC-TPL-AIR-05_3d.html",
    "boq_summary": {
      "objects": 81,
      "btct_m3": 76.5,
      "pipe_m": 14.4,
      "duct_m": 31.9,
      "duct_kg": 3686.0
    }
  },
  {
    "code": "HTC-TPL-WT-06",
    "sector_order": 6,
    "sector_code": "PAP",
    "sector_name": "Giấy, Bao bì & In ấn",
    "domain": "WWTP",
    "title": "Trạm XLNT Ngành Giấy, Bao bì & In ấn (DAF + Kỵ khí + Sinh học)",
    "capacity": "50 m³/ngày.đêm",
    "tech": "Tuyển nổi siêu nông Krofta DAF thu hồi bột giấy + Tháp kỵ khí tải trọng cao IC Reactor",
    "qcvn": "QCVN 12-MT:2015 -> QCVN 40:2025/BTNMT",
    "clashes": 0,
    "scales": [
      125,
      125,
      150,
      90
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-06.webp",
    "viewer": "viewers/HTC-TPL-WT-06_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 58.5,
      "pipe_m": 57.6,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-06",
    "sector_order": 6,
    "sector_code": "PAP",
    "sector_name": "Giấy, Bao bì & In ấn",
    "domain": "APCD",
    "title": "Hệ thống Xử lý Hơi dung môi VOC In ấn & Khí không ngưng NCG Ngành Giấy",
    "capacity": "41.000 Nm³/h (35.000 + 6.000)",
    "tech": "Buồng thiêu hủy nhiệt NCG ở nhiệt độ >900°C xử lý khí không ngưng TRS (H2S, MeSH, DMS) nhà máy bột giấy",
    "qcvn": "QCVN 19:2024/BTNMT (RTO / NCG >900°C)",
    "clashes": 0,
    "scales": [
      200,
      300,
      200
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-06.webp",
    "viewer": "viewers/HTC-TPL-AIR-06_3d.html",
    "boq_summary": {
      "objects": 73,
      "btct_m3": 78.1,
      "pipe_m": 11.4,
      "duct_m": 36.9,
      "duct_kg": 2078.0
    }
  },
  {
    "code": "HTC-TPL-WT-07",
    "sector_order": 7,
    "sector_code": "STEEL",
    "sector_name": "Luyện kim & Cán kéo Thép",
    "domain": "WWTP",
    "title": "Trạm XLNT Nhà máy Thép & Mạ kẽm (Tách dầu + Hóa lý kết tủa)",
    "capacity": "240 m³/ngày.đêm",
    "tech": "Hệ thống bay hơi tái sinh Axit HCl & Trung hòa kết tủa hydroxit sắt",
    "qcvn": "QCVN 40:2025/BTNMT",
    "clashes": 0,
    "scales": [
      200,
      200,
      250,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-07.webp",
    "viewer": "viewers/HTC-TPL-WT-07_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 246.4,
      "pipe_m": 167.7,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-07",
    "sector_order": 7,
    "sector_code": "STEEL",
    "sector_name": "Luyện kim & Cán kéo Thép",
    "domain": "APCD",
    "title": "Hệ thống Lọc bụi Túi vải chịu nhiệt & Tháp rửa Khí axit Luyện cán Thép",
    "capacity": "360.000 Nm³/h (220.000 + 140.000)",
    "tech": "Dàn lọc bụi túi vải chịu nhiệt Nomex/PTFE hút áp âm nóc lò điện hồ quang EAF",
    "qcvn": "QCVN 19:2024 & QCVN 51:2017/BTNMT (EAF/ESP)",
    "clashes": 0,
    "scales": [
      200,
      300,
      200
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-07.webp",
    "viewer": "viewers/HTC-TPL-AIR-07_3d.html",
    "boq_summary": {
      "objects": 83,
      "btct_m3": 93.2,
      "pipe_m": 12.3,
      "duct_m": 31.6,
      "duct_kg": 4717.0
    }
  },
  {
    "code": "HTC-TPL-WT-08",
    "sector_order": 8,
    "sector_code": "CEM",
    "sector_name": "Xi măng & Vật liệu Xây dựng",
    "domain": "WWTP",
    "title": "Hệ thống Xử lý & Tuần hoàn Nước làm mát Ngành Vật liệu Xây dựng",
    "capacity": "100 m³/ngày.đêm",
    "tech": "Hố lắng cặn 3 ngăn + Trung hòa kiềm tuần hoàn khép kín làm mát nghiền Clinker",
    "qcvn": "QCVN 40:2025/BTNMT (Tuần hoàn ZLD)",
    "clashes": 0,
    "scales": [
      125,
      125,
      175,
      100
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-08.webp",
    "viewer": "viewers/HTC-TPL-WT-08_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 75.4,
      "pipe_m": 68.4,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-08",
    "sector_order": 8,
    "sector_code": "CEM",
    "sector_name": "Xi măng & Vật liệu Xây dựng",
    "domain": "APCD",
    "title": "Hệ thống Khử NOx SNCR & 03 Khoang Lọc bụi Công nghiệp Xi măng",
    "capacity": "380.000 Nm³/h",
    "tech": "Khử NOx nhiệt độ cao SNCR kết hợp lọc tĩnh điện ESP 4 trường lò Clinker 1.450°C",
    "qcvn": "QCVN 23:2009 & QCVN 19:2024/BTNMT",
    "clashes": 0,
    "scales": [
      200,
      300,
      200
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-08.webp",
    "viewer": "viewers/HTC-TPL-AIR-08_3d.html",
    "boq_summary": {
      "objects": 73,
      "btct_m3": 154.1,
      "pipe_m": 0,
      "duct_m": 46.1,
      "duct_kg": 7824.0
    }
  },
  {
    "code": "HTC-TPL-WT-09",
    "sector_order": 9,
    "sector_code": "CHE",
    "sector_name": "Hóa chất & Phân bón",
    "domain": "WWTP",
    "title": "Trạm XLNT Nhà máy Hóa chất & Phân bón (Stripping + Sinh học)",
    "capacity": "578 m³/ngày.đêm",
    "tech": "Tháp Stripping tách Amoni tải cao + Anoxic/Aerotank sinh học đa bậc",
    "qcvn": "QCVN 40:2025/BTNMT",
    "clashes": 0,
    "scales": [
      225,
      200,
      250,
      150
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-09.webp",
    "viewer": "viewers/HTC-TPL-WT-09_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 302.9,
      "pipe_m": 156.2,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-09",
    "sector_order": 9,
    "sector_code": "CHE",
    "sector_name": "Hóa chất & Phân bón",
    "domain": "APCD",
    "title": "Hệ thống Hấp thụ Hơi Axit 2 cấp Ca(OH)2/NaOH & Than hoạt tính VOC",
    "capacity": "44.000 Nm³/h (24.000 + 20.000)",
    "tech": "Tháp hấp thụ ướt 2 cấp bằng sữa vôi Ca(OH)2 khử SO2, SO3 và hơi axit HF",
    "qcvn": "QCVN 19:2024 & QCVN 21:2009/BTNMT",
    "clashes": 0,
    "scales": [
      150,
      300,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-09.webp",
    "viewer": "viewers/HTC-TPL-AIR-09_3d.html",
    "boq_summary": {
      "objects": 101,
      "btct_m3": 104.2,
      "pipe_m": 24.4,
      "duct_m": 41.7,
      "duct_kg": 3573.0
    }
  },
  {
    "code": "HTC-TPL-WT-10",
    "sector_order": 10,
    "sector_code": "BEV",
    "sector_name": "Bia, Rượu & Nước giải khát",
    "domain": "WWTP",
    "title": "Trạm XLNT Nhà máy Bia & Nước giải khát (Tháp Kỵ khí IC + MBBR)",
    "capacity": "3.500 m³/ngày.đêm",
    "tech": "Tháp kỵ khí tải cao IC (Internal Circulation) tuần hoàn nội bộ thu hồi Biogas CH4",
    "qcvn": "QCVN 40:2025/BTNMT (Kỵ khí IC/UASB + Hiếu khí)",
    "clashes": 0,
    "scales": [
      350,
      350,
      350,
      250
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-10.webp",
    "viewer": "viewers/HTC-TPL-WT-10_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 537.6,
      "pipe_m": 266.1,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-10",
    "sector_order": 10,
    "sector_code": "BEV",
    "sector_name": "Bia, Rượu & Nước giải khát",
    "domain": "APCD",
    "title": "Hệ thống Thu hồi & Tinh sạch Khí CO2 Thực phẩm 99.99% Ngành Bia",
    "capacity": "2.500 Nm³/h",
    "tech": "Hệ thống thu hồi, nén và hóa lỏng CO2 tinh khiết thực phẩm 99.99% từ lên men bia",
    "qcvn": "QCVN 19:2024/BTNMT (Thu hồi CO2 / Lò hơi)",
    "clashes": 0,
    "scales": [
      150,
      300,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-10.webp",
    "viewer": "viewers/HTC-TPL-AIR-10_3d.html",
    "boq_summary": {
      "objects": 54,
      "btct_m3": 33.2,
      "pipe_m": 12.0,
      "duct_m": 20.4,
      "duct_kg": 429.0
    }
  },
  {
    "code": "HTC-TPL-WT-11",
    "sector_order": 11,
    "sector_code": "PHARM",
    "sector_name": "Dược phẩm & Mỹ phẩm",
    "domain": "WWTP",
    "title": "Trạm XLNT Ngành Dược phẩm & Mỹ phẩm GMP (AOP/Fenton + MBR)",
    "capacity": "100 m³/ngày.đêm",
    "tech": "Oxy hóa nâng cao Fenton bậc cao bẻ gãy mạch vòng kháng sinh và dược chất bền vững",
    "qcvn": "QCVN 40:2025/BTNMT (Fenton/Ozone + MBR)",
    "clashes": 0,
    "scales": [
      150,
      125,
      200,
      150
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-11.webp",
    "viewer": "viewers/HTC-TPL-WT-11_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 126.4,
      "pipe_m": 109.9,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-11",
    "sector_order": 11,
    "sector_code": "PHARM",
    "sector_name": "Dược phẩm & Mỹ phẩm",
    "domain": "APCD",
    "title": "Hệ thống XLKT & Lọc bụi Phòng sạch HEPA H14 Xưởng Dược GMP",
    "capacity": "30.000 Nm³/h (12.000 + 18.000)",
    "tech": "Hệ thống HVAC phòng sạch chuẩn EU-GMP màng lọc HEPA H14 áp suất dương",
    "qcvn": "QCVN 19:2024/BTNMT (RTO dung môi / HEPA)",
    "clashes": 0,
    "scales": [
      200,
      300,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-11.webp",
    "viewer": "viewers/HTC-TPL-AIR-11_3d.html",
    "boq_summary": {
      "objects": 75,
      "btct_m3": 77.2,
      "pipe_m": 12.3,
      "duct_m": 39.2,
      "duct_kg": 2121.0
    }
  },
  {
    "code": "HTC-TPL-WT-12",
    "sector_order": 12,
    "sector_code": "RUB",
    "sector_name": "Cao su & Lốp xe",
    "domain": "WWTP",
    "title": "Trạm XLNT Chế biến Cao su & Lốp xe (Kỵ khí Biogas + Hiếu khí)",
    "capacity": "40 m³/ngày.đêm",
    "tech": "Chuỗi hồ Biogas kỵ khí màng HDPE 80.000 m3 phát điện 1.2 MW chế biến mủ cao su",
    "qcvn": "QCVN 01-MT:2015 -> QCVN 40:2025/BTNMT",
    "clashes": 0,
    "scales": [
      125,
      125,
      150,
      90
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-12.webp",
    "viewer": "viewers/HTC-TPL-WT-12_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 64.6,
      "pipe_m": 64.3,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-12",
    "sector_order": 12,
    "sector_code": "RUB",
    "sector_name": "Cao su & Lốp xe",
    "domain": "APCD",
    "title": "Hệ thống Tách khói dầu Banbury & Khử mùi Lưu hóa Cao su 4 cấp",
    "capacity": "36.000 Nm³/h",
    "tech": "Lọc tĩnh điện ướt ESP thu hồi khói dầu dẻo hóa máy luyện kín Banbury và lưu hóa lốp",
    "qcvn": "QCVN 19:2024/BTNMT (ESP khói dầu / De-SOx)",
    "clashes": 0,
    "scales": [
      150,
      300,
      175
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-12.webp",
    "viewer": "viewers/HTC-TPL-AIR-12_3d.html",
    "boq_summary": {
      "objects": 54,
      "btct_m3": 56.3,
      "pipe_m": 12.3,
      "duct_m": 23.8,
      "duct_kg": 2833.0
    }
  },
  {
    "code": "HTC-TPL-WT-13",
    "sector_order": 13,
    "sector_code": "WOOD",
    "sector_name": "Chế biến Gỗ & Nội thất",
    "domain": "WWTP",
    "title": "Trạm XLNT & Sơn nước Ngành Chế biến Gỗ (Keo tụ + AAO-MBBR)",
    "capacity": "2.370 m³/ngày.đêm",
    "tech": "Keo tụ tạo bông tách sơn/keo kết hợp Sinh học AAO–MBBR & Lọc áp lực",
    "qcvn": "QCVN 14:2025 & QCVN 40:2025/BTNMT (Sinh hoạt + Keo/Sơn)",
    "clashes": 0,
    "scales": [
      225,
      225,
      300,
      150
    ],
    "thumb": "assets/thumbs/HTC-TPL-WT-13.webp",
    "viewer": "viewers/HTC-TPL-WT-13_3d.html",
    "boq_summary": {
      "objects": 172,
      "btct_m3": 382.4,
      "pipe_m": 174.4,
      "duct_m": 0,
      "duct_kg": 0
    }
  },
  {
    "code": "HTC-TPL-AIR-13",
    "sector_order": 13,
    "sector_code": "WOOD",
    "sector_name": "Chế biến Gỗ & Nội thất",
    "domain": "APCD",
    "title": "Hệ thống Lọc bụi Gỗ 2 tuyến & Khí thải Lò hơi Biomass Công suất lớn",
    "capacity": "370.000 Nm³/h (70.000 + 300.000)",
    "tech": "Túi vải rũ khí nén (Pulse Jet Baghouse) + Cyclone chùm",
    "qcvn": "QCVN 19:2024/BTNMT (Cyclone + Túi vải + Tháp sơn/Lò hơi)",
    "clashes": 0,
    "scales": [
      225,
      300,
      200
    ],
    "thumb": "assets/thumbs/HTC-TPL-AIR-13.webp",
    "viewer": "viewers/HTC-TPL-AIR-13_3d.html",
    "boq_summary": {
      "objects": 105,
      "btct_m3": 131.9,
      "pipe_m": 14.9,
      "duct_m": 44.4,
      "duct_kg": 5789.0
    }
  }
];

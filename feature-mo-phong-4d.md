# Trung tâm Mô phỏng Môi trường & Công trình 4D (/mo-phong)
type: feature

## Tổng quan
Trang trình diễn mô phỏng động 4D trên nền Web (`HTML5 Canvas 2D High-DPI` + biểu đồ SVG đồng bộ thời gian) tại route `/mo-phong` thuộc website **Công ty TNHH Tài nguyên và Môi trường HTC**.

## 6 Chuyên đề & 24 Kịch bản Chuẩn
1. **HTC-SIM-WWTP-01** — Hiệu suất Trạm XLNT theo thời gian (`BioWin 6.5 ASDM`, `DHI WEST 2026`, `QSDsan ASM2d`, `PHREEQC`): Chuẩn 100%, Sốc tải +150%, Ngưng máy thổi khí 4h, Tối ưu AI DO Cascade (`QCVN 40:2025/BTNMT`).
2. **HTC-SIM-APCD-01** — Hiệu suất HTXLKT, CFD 3D & Bão hòa Than Hoạt Tính (`OpenFOAM v2512`, `DWSIM`, `Cantera`, `USEPA PSDM`, `PHREEQC`): Thiết kế 100%, Xuyên thủng GAC do RH 78% / Roll-up Acetone, Sự cố tháp rửa & túi lọc, Cải tạo Zeolite Rotor + RTO 850°C (`QCVN 19:2024/BTNMT`).
3. **HTC-SIM-WATER-RIVER** — Lan truyền Chất ô nhiễm trên Sông & Sức chịu tải (`DHI MIKE+ 2026 ECO Lab`, `US EPA WASP 8.5`, `QUAL2K`, `ArcSWAT`): Mùa kiệt đạt chuẩn, Triều cường đẩy ngược, Sự cố xả tràn, Mùa mưa & hạn ngạch `Thông tư 76/2017/TT-BTNMT` (`QCVN 08:2023/BTNMT`).
4. **HTC-SIM-WATER-SEA** — Lan truyền Tràn dầu, Vệt Nhiệt & Nêm mặn 3D Sigma (`Delft3D FM`, `DSI EFDC+ 12.5`): Tràn dầu không ứng phó, Ứng phó NEBA giảm 73,8% váng dầu, Vệt nhiệt +4,45°C 3D, Xâm nhập mặn mùa khô vs. mùa lũ (`QCVN 10:2023/BTNMT`, `QĐ 12/2021/QĐ-TTg`, `Luật Biển 2026`).
5. **HTC-SIM-AIR-01** — Phát tán Ô nhiễm Không khí & Sự cố Hóa chất (`AERMOD v26135`, `BPIPPRM`, `CALPUFF`, `ALOHA`, `QGIS 4.2.3`): Gió Đông Bắc bình thường, Nghịch nhiệt lớp F, Sự cố XLKT 0%, Khoanh vùng AEGL-1/2/3 (`QCVN 05:2023/BTNMT`).
6. **HTC-SIM-FLOOD-01** — Diễn biến Ngập lụt 2D/3D & BĐKH (`HEC-RAS 2D`, `DHI MIKE 21 FM`, `SFINCS 2D`, `Aquaveo SMS`, `SWMM 5.2`): Mưa 10 năm, Mưa 50 năm + Triều cường, BĐKH 2050 CMIP6, Sau Giải pháp Hồ điều hòa + LID giảm 84,5% ngập (`TCVN 7957:2008`, `D×V H1–H6`).

## Kiến trúc
- Zero external chart/3D bloat: sử dụng `src/data/simulations.ts`, `src/components/SimVisualCanvas.tsx`, `src/components/SimChartsPanel.tsx`, `src/components/SimStudioModal.tsx`, `src/components/SimShowroomClient.tsx`, và `src/app/mo-phong/page.tsx`.
- Hỗ trợ deep-link trực tiếp kịch bản qua query string `/mo-phong?sim=HTC-SIM-...&sc=1..4` và ẩn danh hoàn toàn dữ liệu khách hàng.

## Phòng Thí nghiệm Time-Lapse HTXLKT (/mo-phong/htxlkt)
- Bộ tính vật lý 24 giờ (`src/lib/htxlkt-dispersion.ts`) dùng Briggs plume rise, hệ số khuếch tán Pasquill-Gifford ($\sigma_y, \sigma_z$), hiệu ứng xoáy nhà xưởng BPIPPRM và vùng AEGL-1/2/3 ALOHA.
- Hỗ trợ so sánh trực tiếp **3 chế độ trình diễn** trong `src/components/HtxlktCompareStudio.tsx`:
  - **Cách 1 (`Htxlkt3dPlumeView.tsx`)**: Cảnh quan 3D Three.js xoay 360° với cột khói hạt động, chiều cao ống khói biến thiên (30m vs 15m), ánh sáng ngày/đêm và bản đồ nhiệt mặt đất 3D.
  - **Cách 2 (`HtxlktSatelliteMapView.tsx`)**: Bản đồ Vệ tinh Esri / OpenStreetMap (Leaflet) phủ lưới nồng độ AERMOD đồng bộ địa lý + vector gió + điểm nhạy cảm bấm xem biểu đồ 24h.
  - **Cách 3**: Chế độ song song 2 màn hình 3D + Vệ tinh chạy cùng 1 đồng hồ 24 giờ qua 5 kịch bản (Chuẩn 30m, Ống khói 15m, Bão hòa GAC, Sự cố 0% XLKT, Rò rỉ ALOHA).

## Mô phỏng Lan truyền Ô nhiễm Sông Thực địa (/mo-phong/song)
- Dùng tim sông & đường bờ thực tế trích xuất từ HTC GeoHub (5 km vùng triều Hệ thống Sông Sài Gòn – Đồng Nai, `src/lib/river-dispersion.ts`).
- **Cách 1 (`River3dChannelView.tsx`)**: Bề mặt lòng sông cong 3D tô màu theo COD hai bờ + dòng hạt chuyển động xuôi/ngược theo pha triều (`velocityMs`).
- **Cách 2 (`RiverSatelliteMapView.tsx`)**: Lớp phủ COD/DO cắt gọn chính xác theo đa giác lòng sông thật trên Ảnh Vệ tinh Esri (không tràn lên bờ).
- **Cách 3 (`RiverCompareStudio.tsx`)**: Buồng lái cân đối + chế độ Toàn màn hình 100%, chuyển đổi giữa biểu đồ 24 giờ & mặt cắt dọc 5 km (`DO Sag`).

## 4 Chuyên đề Thực địa & Quy trình 4D Bổ sung (/mo-phong/bien, /ngap-lut, /xlnt, /xlkt)
- **Cửa sông & Biển 3D Sigma (`/mo-phong/bien`)**: Ranh nước Vịnh Gành Rái thực tế (GeoHub), 3 tầng độ sâu Sigma (Mặt `σ=0`, Giữa `σ=-0,5`, Đáy `σ=-1,0`), 4 kịch bản 72h (Tràn dầu tự do, Ứng phó NEBA, Vệt nhiệt 3D, Nêm mặn 3D) với bộ vẽ `ImageData` siêu nhẹ & 5 thanh trượt tham số chuyên gia.
- **Ngập lụt 2D/3D Đô thị & BĐKH (`/mo-phong/ngap-lut`)**: Địa hình DEM thực tế Thảo Điền – Sông Sài Gòn (`52×44`, `216,2 ha`), 4 kịch bản 12h (Mưa 10 năm, Mưa 50 năm + Triều, BĐKH 2050, Giải pháp HTC hồ điều hòa/LID/trạm bơm), phân cấp nguy hiểm H1–H6 (`D×V`) & 3D nước dâng.
- **Trạm XLNT 4D Process Twin (`/mo-phong/xlnt`)**: Nhúng trực tiếp mô hình BIM 3D LOD 300 thật (`HTC-TPL-WT-02/05/10/13.scene.gzbin`) đồng bộ sơ đồ SCADA 4D (5 bể + Van Hồ sự cố 24h) & động học BioWin/ASM2d/PHREEQC (`QCVN 40:2025/BTNMT`).
- **HTXLKT, CFD 3D & Bão hòa Than Hoạt Tính (`/mo-phong/xlkt`)**: Nhúng mô hình BIM 3D LOD 300 thật (`HTC-TPL-AIR-09/03/06/13.scene.gzbin`), vệt khói 3D, SCADA 4D bão hòa MTZ/Zeolite+RTO 850°C, bản đồ vận tốc OpenFOAM CFD & đường cong xuyên thủng 140h (`QCVN 19:2024/BTNMT`).
- **Hoàn thiện `/mo-phong`**: 6 ảnh thu nhỏ WebP thực tế (`public/mo-phong/thumbs/`), banner 3×2 cân đối dẫn thẳng tới cả 6 phòng thí nghiệm và đầy đủ route trong `sitemap.ts`.

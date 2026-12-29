Trên các đoạn sông chịu ảnh hưởng mạnh của thủy triều như đoạn sông Sài Gòn dài **13,818 km** (**km 79,953–93,771**, khu vực Thủ Dầu Một – TP. Hồ Chí Minh), việc chỉ đọc nồng độ tầng mặt hoặc trung bình theo chiều sâu có thể làm sai lệch đánh giá hiệu quả giảm ô nhiễm khi cửa xả thay đổi từ bờ nông ra đáy lòng sâu. Báo cáo **HTC-SCI-03C** (nhánh học thuật tiếng Việt, phiên bản **1.0**, **61 trang** gồm **49 trang A4** và **12 bản vẽ A3**) áp dụng mô hình ba chiều **EFDC+ 12.5** với **25 kịch bản** (**41 lượt tính 120 giờ**, xuất tệp nhị phân từng phút) để định lượng tác động của xử lý tải lượng và cấu hình xả thải trên cửa sổ ổn định **`h24–120`** (**97 mốc giờ**).

> Trang này cung cấp bản tóm tắt quản lý và đường dẫn tải **PDF ghép tiếng Việt PB05**. Nội dung đang trong giai đoạn **chuẩn bị phát hành** (chưa cấp DOI, chưa đăng ký Zenodo).

## Câu hỏi quản lý và bối cảnh đoạn sông Sài Gòn

Nghiên cứu trả lời bốn câu hỏi trực tiếp cho công tác quản lý và lập kế hoạch quan trắc:

1. Mô hình EFDC+ 12.5 3D có đủ tin cậy để so sánh tương đối giữa các kịch bản xả hay không?
2. Đọc nồng độ tầng mặt có đại diện được cho tầng đáy và toàn cột nước khi đổi cấu hình cửa xả từ bờ mặt sang đáy lòng sâu không?
3. Nên ưu tiên giảm tải lượng tại nguồn hay chỉ hạ miệng xả xuống đáy sông tại vị trí bờ nông?
4. Độ bền số học theo bước thời gian, số lớp đứng và dữ liệu nào cần đo bổ sung tiếp theo?

Đoạn sông được mô phỏng bằng lưới cong **1.090 ô ướt** (`14 × 113`, hệ quy chiếu **VN-2000 TP.HCM**, kinh tuyến trục `105°45′`) với năm vị trí theo dõi gồm **Thủ Dầu Một (TDM)**, **S1**, ô xả bờ Đông **ĐX-01** (`I=12, J=32`, cao độ đáy `belv = −3,93 m`), **S2** (xuôi `500 m`) và **S3** (xuôi `1,7 km`).

## Phương pháp mô hình hóa EFDC+ 12.5 3D và ma trận kịch bản

Mô hình chạy ở chế độ thủy tĩnh đẳng mật độ (`BSC = 0`, `cwq = 0`, đóng rối Mellor–Yamada 2.5), tách riêng từng lượt cho hai kênh chất chỉ thị suy giảm bậc một **ΔCOD** và **ΔNH₄** (giữ nguyên đơn vị trung tính **mg/L**, không quy đổi `1,286×`) để tránh lỗi bỏ qua chất thứ hai khi tích hợp đồng thời. Khóa thẻ `ZBRADJ = 0,0` tránh cộng đôi độ nhám đáy vật lý; `z₀` chuẩn kỳ `P1` là `0,003215 m` (tương ứng `n = 0,030` tại `KC = 3`, `H = 10,501 m`).

- **Lưu lượng xả thiết kế:** `qser.inp = 0,046300 m³/s` (`≈ 4.000,32 m³/ngày`).
- **Tầng đứng sigma:** So sánh `KC = 3, 5, 7` lớp nhưng giữ nguyên cùng dải cấp nguồn đáy `[0, 1/3]` và mặt `[2/3, 1]`.
- **Phân nhóm kịch bản:** Đối chứng thủy lực `H01–H04` (P1 hiệu chỉnh, P2 đối chiếu tách biệt), nền mùa khô `B01 (Dry)` tách riêng khỏi ma trận tham chiếu `B02–B05 (Ref)`, đường phân tách hình học `X` (`B02 → X01 → X03 → F02`) và nhóm độ nhạy bước thời gian `Δt = 5,0 s` vs `2,5 s`.

## Kết quả chính theo tầng nước và khoảng cách

Ngay sát ô xả **ĐX-01** (`I=12, J=32`), chuyển từ xả cao sát bờ mặt (**B02**) sang xả thấp qua năm ô cửa đáy (**B05**) cho thấy hiệu quả giảm **ΔCOD** thay đổi rõ rệt theo chiều sâu (xem **hình tương tác phía trên** và bản vẽ **KT-06**):

| Dải chiều sâu tại ĐX-01 (`h24–120`) | B02 (mg/L) | B05 (mg/L) | Chênh 2 đỉnh (mg/L) | Đỉnh chênh đồng giờ (mg/L) | Giảm (%) |
|---|---:|---:|---:|---:|---:|
| **Dải mặt `[2/3, 1]`** | 0,454222 (`h28`) | 0,023562 (`h50`) | 0,430660 | 0,434981 (`h28`) | **94,81%** |
| **Trung bình cột nước (DA)** | 0,276804 (`h73`) | 0,026622 (`h50`) | 0,250182 | 0,270406 (`h73`) | **90,38%** |
| **Dải đáy `[0, 1/3]`** | 0,169203 (`h73`) | 0,030245 (`h50`) | 0,138958 | 0,161714 (`h73`) | **82,12%** |

*Ghi chú: Đỉnh riêng của B02 và B05 xảy ra ở các giờ khác nhau (`h28`, `h50`, `h73`). Tỷ lệ giảm tính từ số chưa làm tròn (dải đáy `82,1249%`).*

- **Phóng đại hiệu quả tầng mặt:** Đọc riêng tầng mặt tại ĐX-01 phóng đại hiệu quả giảm ở tầng đáy thêm **`12,7` điểm phần trăm** (`94,81% − 82,12% = 12,69` điểm %).
- **Hai phương án khác đồng thời tải và cấu hình:** B02 và B05 khác nhau cả về tải lượng và cấu hình xả, nên không quy toàn bộ mức giảm cho riêng một nguyên nhân.
- **Cực đại không gian:** Trên 97 mẫu giờ dịch từ `(12, 32, K=3, h28)` sang `(9, 32, K=1, h53; −88,81%)`; quét 1 phút cho `0,5190 → 0,0517 mg/L` (`−90,03%`).
- **Đảo dấu tại S2 (xuôi `500 m`):** Cấu hình xả đảo dấu tác động trên DA (`−0,95%`) và tầng đáy (đỉnh đáy `P = −7,67%`; trung bình đáy `P = −27,68%`), riêng đỉnh mặt `P = +6,15%`. Tại S2, **giảm tải lượng chiếm trên `93%` hiệu quả**.
- **Cảnh báo hạ riêng miệng xả tại bờ nông:** Hạ riêng miệng xả xuống đáy tại ô bờ nông ĐX-01 (`B02 → X01`, `belv = −3,93 m`) làm đỉnh đáy riêng `h24–120` **tăng `+175%`** (`0,169 h73 → 0,466 h28`; riêng tại `h28` tăng `+268%`, `0,127 → 0,466 mg/L`). Chỉ khi đưa ra lòng sâu `I=8` (`X03`, `belv = −14,02 m`) đỉnh đáy mới giảm còn `0,052 mg/L`.

## Độ bền số học và điều kiện kiểm chứng

- **Cân bằng thể tích và khối lượng:** Dư nước `0,00037–0,00443%`; dư biên mở B01 là `1,1839%` (COD) và `1,1863%` (NH₄), B02 là `0,9292%` (COD) và `0,9298%` (NH₄). Đối chứng hậu xử lý thể tích kiểm soát trong `J = 4..110` chỉ `0,0038%` (B01) và `0,0139%` (B02). Toàn bộ 41 lượt tính có **`0` ô-giờ âm** và kiểm độc lập đạt **`624/624`**.
- **Độ nhạy bước thời gian (`Δt = 5,0 s` vs `2,5 s`):** Sai khác `0,003–0,451%` trên 320 chỉ tiêu (đỉnh tối đa `0,388%`; **`0` đảo hạng**).
- **Độ nhạy số lớp đứng sigma:** Lưới `KC = 5` và `KC = 7` ổn định theo tiêu chí sàng lọc (`0/160` vượt ngưỡng); lưới `KC = 3` cao hơn `+10,37%` ở đỉnh mặt ĐX-01 B02.
- **Thủy động lực:** Cả bốn ca `H01–H04` mang sai lệch hệ thống mực nước âm (`−0,216` đến `−0,247 m`) tại trạm Thủ Dầu Một; riêng `P2` vượt ngưỡng `|bias| > 0,20 m` nên chưa công nhận kiểm định thủy lực đầy đủ.

## Giới hạn khoa học và ưu tiên khảo sát thực địa

Kết quả chỉ phản ánh **số gia nồng độ mô phỏng** của hai kênh chất chỉ thị suy giảm bậc một đẳng mật độ trên 5 trạm và 96 giờ. Báo cáo **không** suy thành nồng độ toàn sông, oxy hòa tan (`DO`), mức tuân thủ quy chuẩn `QCVN`, độ an toàn cửa thu nước hay thay thế quan trắc thực địa.

Ba ưu tiên khảo sát tiếp theo:

1. Đo lưu lượng và phân bố vận tốc theo chiều sâu (**ADCP**) tại TDM, S1, ĐX-01 và S2 kèm chuẩn hóa mốc cao độ thước đo nhằm khử sai lệch hệ thống `−0,22` đến `−0,25 m`.
2. Tổ chức quan trắc đồng giờ đa tầng (mặt, giữa, đáy) cho COD, NH₄⁺-N, nhiệt độ và độ dẫn điện để hiệu chỉnh trực tiếp tham số trộn đứng.
3. Xác nhận hồ sơ nguồn về cơ sở nitơ (`NH₄-N` hay `NH₄⁺`) và khảo sát cao độ thực tế của các công trình khai thác nước mặt trước khi chuyển sang bài toán đánh giá rủi ro cửa thu.

## Khả năng tiếp cận dữ liệu, bản quyền và trích dẫn

Nghiên cứu kết hợp dữ liệu nền mở (**OpenStreetMap** — giấy phép ODbL, **Copernicus DEM GLO-30**, tài liệu **EFDC+ 12** và văn bản quy phạm pháp luật công khai) với dữ liệu quan trắc mực nước tham chiếu tại Thủ Dầu Một (tháng 04/2020) và kịch bản xả điểm tổng hợp. Theo chính sách **PA2**, tám tệp chuỗi mực nước và điều kiện biên tham chiếu đầu vào được lưu trữ nội bộ và **không phân phối công khai** trên website hay gói tải kèm.

**Giấy phép công bố:** **`CC BY-NC-ND 4.0`** (Ghi công – Phi thương mại – Không phái sinh, toàn văn pháp lý tại [creativecommons.org/licenses/by-nc-nd/4.0/legalcode](https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode)) **chỉ áp dụng cho nội dung báo cáo do CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC thực hiện**. Quyền đối với hình ảnh, dữ liệu và tài liệu của bên thứ ba thuộc chủ sở hữu tương ứng; giấy phép báo cáo **không** cấp quyền sử dụng hoặc tái phân phối đối với dữ liệu nguồn.

**Trích dẫn đề nghị (theo Trang 2 PB05):** Trương Công Trường (2026). *Ảnh hưởng của xử lý và cấu hình xả đến phân bố theo chiều sâu của số gia COD và amoni trên sông Sài Gòn bằng mô hình EFDC+ 3D*. HTC-SCI-03C, Trung tâm Nghiên cứu Khoa học và Công nghệ — Công ty TNHH Tài nguyên và Môi trường HTC, Thành phố Hồ Chí Minh.

**Tệp tải công khai duy nhất:** `HTC-SCI-03C.pdf` (bản ghép tiếng Việt PB05, 61 trang = 49 A4 + 12 A3). Tác giả: **Trương Công Trường** · **ORCID:** `0009-0005-6682-1391`. Không bao gồm tệp DOCX, bản vẽ A3 rời, video, mã tính hay dữ liệu thô. Trạng thái phát hành chính thức và mã DOI sẽ được cập nhật sau khi hoàn tất thủ tục phê duyệt phát hành.

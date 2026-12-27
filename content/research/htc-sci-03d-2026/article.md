Khi quản lý nguồn xả nước thải công nghiệp vào sông chịu triều, một câu hỏi thực tiễn là nên ưu tiên **nâng cấp xử lý tại nguồn** hay **thay đổi cấu hình cửa xả phân phối** để giảm tác động đến oxy hòa tan (**DO**) và amoni (**NH₄-N**). Trong nghiên cứu **HTC-SCI-03D**, mô hình **D-Flow FM** ghép ngoại tuyến một chiều với **DELWAQ v7.1** hai chiều (trung bình theo chiều sâu, bật động học nitrat hóa Michaelis–Menten **`SWVnNit = 1`**) trên đoạn sông Sài Gòn dài **13,82 km** (**km 79,953–93,771**) đã thực thi **37 kịch bản mô phỏng** để tách bạch riêng biệt tác động xử lý (**T**), cấu hình xả (**P**) và tương tác (**I**) tại cùng tổng lưu lượng xả thiết kế **4.000 m³/ngày**.

Toàn bộ ấn phẩm **56 trang tiếng Việt** (**47 trang A4** và **9 tờ bản vẽ kỹ thuật A3** `HH-01..03`, `KT-01..06`) phát hành theo giấy phép **CC BY-NC-ND 4.0** trên nền bản đồ mở OpenStreetMap (ODbL).

## Miền nghiên cứu, hệ tọa độ và dữ liệu đầu vào

Đoạn sông nghiên cứu dài **13,82 km** đi qua khu vực Thủ Dầu Một – Thuận An, được rời rạc hóa trên lưới phi cấu trúc lai gồm **1.150 ô ướt** (`1.144` tứ giác và `6` tam giác, diện tích mặt thoáng `2.486.416,71 m²`, cạnh tương đương `√A` từ `19,98` đến `66,96 m`, trung vị `48,37 m`). Toàn bộ hình học lưới, năm vị trí theo dõi (**Thủ Dầu Một** km `82,7739`, **S1** km `89,8849`, **ĐX-01** km `90,6281`, **S2** km `91,1299`, **S3** km `92,4187`) và cửa xả đều sử dụng hệ tọa độ **VN-2000 TP.HCM** (kinh tuyến trục `105°45'`, `k = 0,9999`), tránh sai lệch `81,9 km` khi gắn nhầm mã `EPSG:3405`.

Biên thượng lưu cấp lưu lượng `Q(t)` có dấu tại km `80,271` (gồm `49/121` mốc triều lên âm ở kỳ `P1/Dry` và `47/121` mốc âm ở kỳ `Ref`), còn biên hạ lưu cấp chuỗi mực nước `H(t)` tại `11` vị trí nút biên trên **121 mốc giờ** (`0–432.000 s`). Mọi chỉ tiêu định lượng được đánh giá trên cửa sổ **`h24–120`** (`97` mốc giờ sau giai đoạn khởi động `24` giờ).

## Thiết kế thí nghiệm nhân tố 2×2 và tách biên tải thải

Tại cùng lưu lượng thiết kế `4.000 m³/ngày` (`24/24 giờ`), nghiên cứu xét hai mức xử lý giả định — mức cao (**CBOD₅ 45 mg/L**, **NH₄-N 8 mg N/L**, tương ứng `180 kg CBOD₅/ngày` và `32 kg N/ngày`) và mức thấp (**CBOD₅ 25 mg/L**, **NH₄-N 4 mg N/L**, tương ứng `100 kg CBOD₅/ngày` và `16 kg N/ngày`) — kết hợp với hai cấu hình cửa xả: **một cửa ven bờ Đông ĐX-01** (`đoạn 1068`) và **cụm năm cửa phân phối** ánh xạ vào **bốn đoạn DELWAQ** (`378`, `493`, `608`, `723` theo tỷ lệ `20 / 20 / 40 / 20 %`, trong đó `P3 ≡ P4` cùng rơi vào ô `607` / đoạn `608`).

Để tránh bơm trùng tải hữu cơ và amoni qua các biên nguồn nước bên của D-Flow FM (biên âm `−21` đến `−25`), toàn bộ `33` ca chất lượng nước đều đặt nồng độ trên biên phụ bằng **`0`** và chỉ nạp tải thải một lần tại khối tải tường minh của DELWAQ. Đồng thời, công tắc `SwOXYDem = 0` và `EffCOD_Cr = 0,0` ngăn việc tính trùng nhu cầu oxy do carbon giữa `CBOD₅` và biến số gia `COD_Cr`.

## Hiệu chỉnh thủy lực và hiện tượng đảo chiều dòng triều

Nhóm `H` gồm bốn ca thủy lực (`H01–H04`) dùng chuỗi mực nước đối chứng tháng 4/2020 tại trạm Thủ Dầu Một (`n = 97` mốc giờ, `h24–120`). Hệ số nhám Manning **`n = 0,025 s/m^(1/3)`** (`H02`) cho sai số `RMSE` nhỏ nhất trên kỳ hiệu chỉnh `P1` và được khóa nguyên vẹn trước khi chạy đối chiếu chéo `H04` trên kỳ `P2`.

| Mã ca | Kỳ | Manning `n` (s/m¹/³) | Bias (m) | MAE (m) | RMSE (m) | NSE | Lệch đỉnh / chân (h) |
|---|---|---:|---:|---:|---:|---:|---:|
| `H01` | P1 | 0,030 | −0,22190 | 0,26916 | 0,29838 | 0,80802 | 0 / −25 |
| **`H02` (khóa)** | P1 | **0,025** | −0,22941 | 0,26203 | **0,29026** | **0,81831** | 0 / −25 |
| `H03` | P1 | 0,035 | −0,21419 | 0,28032 | 0,31213 | 0,78991 | 0 / −25 |
| `H04` | P2 | 0,025 | −0,20325 | 0,24016 | 0,26857 | 0,83288 | 0 / −24 |

Tỷ lệ `RMSE_P2 / RMSE_P1 = 0,925 ≤ 1,25`, tuy nhiên giá trị `|bias|` trên cả `P1` và `P2` đều vượt nhẹ ngưỡng `0,20 m` (lệch `3,25 mm` ở `P2`); báo cáo công bố minh bạch sai số này và không tự bù mực nước. Trong bộ `Ref` (`1` cửa), vận tốc dọc sông tại **ĐX-01** đổi dấu **`15` lần trong `96` giờ** (dao động `−0,5777` đến `+0,6671 m/s`), phản ánh rõ cơ chế triều lên đưa nước thải quay ngược qua vùng cửa xả.

## Bảo toàn khối lượng và ngân sách oxy – nitơ toàn miền 1.150 ô

Toàn bộ `8` bộ trao đổi `HYD` khép cân bằng thể tích nước với sai số `≤ 1,43×10⁻⁷ %`, và `33/33` ca `DELWAQ` khép cân bằng năm chất (`OXY`, `CBOD₅`, `NH₄-N`, `NO₃-N`, `COD_Cr`) với sai số **`≤ 0,0013 %`** (cực đại `0,001282 %` ở `DH-F02 COD_Cr`; nhóm `T/G` `≤ 0,001263 %`), không phát sinh bất kỳ giá trị âm thô nào `< −10⁻⁶ mg/L`. Cực tiểu toàn miền (`33 ca × 121 h × 1.150 ô`) đạt `DO = 3,9608 mg/L` (`DL-F02`, `h120`, ô `6`), `CBOD₅ = 1,7763 mg/L`, `NH₄-N = 0,3715 mg N/L` và `NO₃-N = 0,3920 mg N/L` (thông lượng khử nitrat bằng `0`).

| Kịch bản (1.150 ô, 120 h) | Oxy hóa CBOD₅ (tấn O₂) | Nitrat hóa MM (tấn O₂) | SOD đáy (tấn O₂) | Tái thông khí* (tấn O₂) | NH₄-N chuyển hóa (tấn N) |
|---|---:|---:|---:|---:|---:|
| `B01` (nền Dry) | −82,48 (53,3 %) | −61,05 (39,5 %) | −11,10 (7,2 %) | +68,08 (+44,0 %) | 13,36 |
| `B02` (nền Ref) | −91,18 (53,8 %) | −67,35 (39,7 %) | −11,10 (6,5 %) | +60,97 (+35,9 %) | 14,73 |
| **`F02` (cao, 1 cửa, Ref)** | **−91,23 (53,8 %)** | **−67,37 (39,7 %)** | **−11,10 (6,5 %)** | **+60,97 (+35,9 %)** | **14,74** |
| `F05` (thấp, 5 cửa, Ref) | −91,20 (53,8 %) | −67,36 (39,7 %) | −11,10 (6,5 %) | +60,97 (+35,9 %) | 14,74 |

*Ghi chú: Tái thông khí suy từ hiệu số giữa thông lượng oxy ròng và ba thành phần tiêu thụ (`4,5710 g O₂/g N`). Tổng tiêu thụ oxy của `F02` đạt `169.695,15 kg O₂` (`169,70 tấn O₂`), tăng nhẹ `+67,51 kg O₂` so với nền `B02`.*

## Phân rã nhân tố 2×2 (T, P, I) và đảo thứ hạng cận – xa trường

Kết quả ghép cặp trực tiếp với cùng nền `Ref` (`F02–F05` so với `B02`) đáp ứng chính xác đồng nhất thức **`T + P = a − d`** (sai số `< 10⁻¹²`) và làm lộ rõ hiện tượng **đảo thứ hạng theo không gian**:

| Trạm | DO · T (mg/L) | DO · P (mg/L) | DO · I (mg/L) | NH₄ · T (mg N/L) | NH₄ · P (mg N/L) | NH₄ · I (mg N/L) | Thứ hạng số thô NH₄ |
|---|---:|---:|---:|---:|---:|---:|---|
| `TDM` | +0,00010 | +0,00000 | +0,00000 | +0,00018 | +0,00000 | +0,00000 | `F02 > F03 > F04 > F05` |
| `S1` | +0,00037 | +0,00000 | +0,00000 | +0,00097 | +0,00000 | +0,00000 | `F02 > F03 > F04 > F05` |
| **`ĐX-01`** | +0,00011 | +0,00314 | −0,00009 | **+0,00342** | **+0,00547** | **+0,00396** | **`F02 > F04 > F03 > F05`** |
| **`S2`** | +0,00035 | +0,00001 | +0,00000 | **+0,00107** | +0,00000 | +0,00000 | `F02 > F03 > F04 > F05` |
| `S3` | +0,00041 | +0,00000 | +0,00000 | +0,00088 | −0,00000 | −0,00000 | `F03 > F02 > F05 > F04` (đồng hạng theo ε) |

- **Tại cận trường ĐX-01:** Hiệu ứng cấu hình xả (`P = +0,00547 mg N/L`) lớn hơn xử lý tại nguồn (`T = +0,00342 mg N/L`), kèm tương tác dương lớn (`I = +0,00396 mg N/L`). Đổi sang cụm phân phối giúp hạ đỉnh `ΔNH₄-N` từ `0,01017` xuống `0,00272 mg N/L` (**−73,3 %** ở `F03`) và xuống `0,00127 mg N/L` (**−87,5 %** ở `F05`).
- **Tại xa trường (`TDM, S1, S2, S3`):** Hiệu ứng cấu hình suy giảm về gần `0` (`|P| ≤ 3,2×10⁻⁶ mg N/L`). Giảm tải danh nghĩa N **`50 %`** (`32 → 16 kg N/ngày`) hạ đỉnh `ΔNH₄-N` **`53,3 %`** tại **S2** (`0,00202 → 0,00094 mg N/L`, `T = +0,00107 > ε_NH4 = 0,001 mg N/L`), trong khi tại `TDM`, `S1` và `S3` (`|F03 − F02| = 4,35×10⁻⁶`, đồng hạng theo `ε`), `T` nằm dưới `ε_NH4`. Toàn bộ chênh lệch `DO` đều nhỏ hơn ngưỡng `ε_DO = 0,01 mg/L` ở quy mô trung bình theo chiều sâu.

## Độ nhạy số học (T, G), tham số vật lý (D, S, N, R) và hàm ý quản lý

Tám phép thử bước thời gian (**nhóm T**: `DELWAQ 5` vs `10` phút cho `F02–F05`; **nhóm G**: `HYD 30` vs `60` phút cho `B02, F02, F05`) đều không phát sinh cảnh báo theo tiêu chí `max(5 % |Y_gốc|, ε)`: sai khác lớn nhất là `|ΔDO| = 0,000033`, `|ΔNH₄| = 0,000123` (nhóm `T`) và `0,000231`, `0,000485` (nhóm `G`).

Mười tám ca độ nhạy vật lý (`D = 2/8 m²/s`, `fSOD ×0,8/×1,2`, `RcNit20 ×0,8`, `KLRear ×0,8`) chỉ ra hai cơ chế tách biệt rõ rệt:

- **Đỉnh vết ô nhiễm cận trường (`F02` tại ĐX-01)** bị chi phối mạnh bởi **hệ số phân tán ngang `D`**: hạ `D` xuống `2 m²/s` làm tăng đỉnh `ΔNH₄-N` thêm `+0,00746 mg N/L`, nâng `D` lên `8 m²/s` giảm đỉnh `−0,00399 mg N/L`.
- **Nền oxy tối thiểu (`B02` không tải)** bị chi phối bởi **tái thông khí (`R`)** và **nitrat hóa (`N`)**: giảm `KLRear` `20 %` làm tụt `DO_min` thêm `−0,0630 mg/L` (ĐX-01) / `−0,0572 mg/L` (S2) và giảm thông lượng tái khí `−19,17 %`; giảm `RcNit20` `20 %` làm tăng `DO_min` thêm `+0,0425 mg/L` (ĐX-01) / `+0,0456 mg/L` (S2) và giảm thông lượng nitrat hóa `−19,36 %`.

**Hàm ý quản lý:** Trong phạm vi các kịch bản đã xét, đổi từ xả bờ sang cụm phân phối là biện pháp hữu hiệu để làm phẳng đỉnh nồng độ cục bộ ngay cận trường ĐX-01, còn **nâng cấp xử lý tại nguồn** là giải pháp nền tảng ưu tiên để giảm trực tiếp tổng tải lượng đưa vào toàn đoạn sông. Trước khi dùng làm căn cứ thiết kế chi tiết hoặc cấp phép thực tế, cần bổ sung chuỗi quan trắc đồng bộ mực nước – lưu lượng ADCP – chất lượng nước theo pha triều và đo hệ số khuếch tán ngang tại hiện trường.

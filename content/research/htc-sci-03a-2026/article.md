Khi đánh giá một phương án giảm thiểu ô nhiễm cho nguồn xả ven bờ trên sông chịu triều, câu hỏi thường gặp là liệu một chỉ tiêu giảm mạnh có kéo theo cải thiện đồng đều cho mọi chỉ tiêu còn lại hay không. Trong nghiên cứu **HTC-SCI-03A (Phiên bản 2.0)**, mô hình hai chiều **MIKE 21 FM** ghép nối **ECO Lab** trên đoạn sông Sài Gòn dài **13,82 km** cho thấy câu trả lời phụ thuộc chặt chẽ vào vị trí, thời điểm triều và độ phân giải lưới: tổ hợp giảm tải kết hợp năm cửa xả (**KB5**) hạ đỉnh gia tăng amoni (**ΔNH₄**) tới **85,20%** trên lưới trung bình **L2** và **90,08%** trên lưới mịn **L3**, nhưng mức giảm oxy hòa tan cực đại toàn miền (**min ΔDO**) lại đảo thứ hạng giữa hai cấp lưới.

Toàn bộ bộ hồ sơ **70 trang tiếng Việt + 70 trang tiếng Anh** (mỗi bản gồm 54 trang A4 và 16 tờ bản vẽ kỹ thuật A3 tích hợp GIS–BIM–MIKE) đã được phản biện độc lập, tự tính kiểm chứng trực tiếp từ tệp kết quả thô `.dfsu`/`.m21fm`/log MIKE và phát hành song ngữ công khai trên Zenodo (**DOI: 10.5281/zenodo.25203115**, giấy phép **CC BY-NC-ND 4.0**).

## Bối cảnh đoạn sông 13,82 km và kiểm chứng lịch thủy lực

Đoạn sông nghiên cứu trải dài **13,82 km** (từ lý trình **km 79,953** đến **km 93,771**, khu vực Thủ Dầu Một – Thuận An), chịu chế độ bán nhật triều khiến dòng chảy đảo chiều liên tục qua từng con nước. Do khối nước thải đã xả xuống hạ lưu có thể quay trở lại quanh cửa xả **DX-01** khi triều lên, đỉnh nồng độ amoni và cực tiểu oxy hòa tan không nhất thiết xuất hiện cùng thời điểm hay cùng vị trí.

Một kiểm chứng quan trọng của phiên bản 2.0 là **đính chính lịch dữ liệu thủy lực**. Khi đối chiếu trực tiếp cực trị mực nước tại bốn trạm (Thủ Dầu Một, Phú An, Nhà Bè và Biên Hòa) trong biên độ 5 cm, tỷ lệ khớp theo lịch **tháng 4/2020** đạt **287/299 cực trị (95,99%)**, trong khi theo lịch tháng 4/2021 chỉ đạt **6/259 (2,32%)**. Vì vậy, nghiên cứu tách bạch hoàn toàn: chuỗi mực nước đối chứng thuộc **tháng 4/2020**, còn các mẫu quan trắc chất lượng nước công khai **tháng 4/2021** (`matched_hourly = 0`) chỉ dùng làm dải tham khảo nền chứ chưa đủ căn cứ để hiệu chỉnh động chất lượng nước theo giờ.

Tại trạm Thủ Dầu Một trước khi dịch pha (97 cặp giờ, cố định Manning `n = 0,030`), sai lệch trung bình **Bias** đạt **−20,78 cm** ở kỳ `P1` và **−16,27 cm** ở kỳ `P2`, **RMSE** tương ứng **38,11 cm** và **36,22 cm**, độ trễ pha **+1 giờ** (hệ số tương quan gốc `0,8960` và `0,8833`; sau dịch pha `+1 giờ` đạt `0,9584` và `0,9640`).

## Cấu tạo cụm cửa xả BIM và quy đổi nguồn trên lưới 2D

Để nối liền thiết kế kỹ thuật với mô hình thủy lực – chất lượng nước, tuyến ống xả **4.000 m³/ngày** được dựng trong **Revit 2027 (LOD 350)** gồm 14 đoạn ống tổng chiều dài **50,25 m**, buồng đồng hồ lưu lượng `DN400`, hố lấy mẫu `DN65`, hệ thống quan trắc tự động `WEMS`, van điều khiển `SN-MOV-01` và ống phân phối `DN400` gắn **8 họng khuếch tán Duckbill `DN150`** trên 5 khối neo bê tông cốt thép.

Khi đưa vào mô hình 2D trung bình theo chiều sâu, khoảng cách thực giữa 8 họng nhỏ hơn kích thước phần tử tính toán vùng gần. Vì thế, nghiên cứu quy đổi cụm cửa xả trong kịch bản **KB5** thành **5 vị trí nguồn** rơi vào **4 ô lưới** trên cả `L2` (`2.190` phần tử) và `L3` (`3.684` phần tử). Ranh giới quy đổi này được công bố rõ vì nó quyết định giới hạn diễn giải: **KB5** đồng thời hạ tải đầu vào và phân bố nguồn ra nhiều cửa, nên không thể quy toàn bộ phần trăm giảm đỉnh cho riêng số lượng họng xả.

## Ghép nối MIKE 21 FM – ECO Lab và cơ chế tiêu thụ oxy

Hệ mô hình giải đồng thời thủy động lực hai chiều (`MIKE 21 FM`) với **21 quá trình sinh hóa** trong `ECO Lab` (`WQnutrients_saigon.ecolab`), theo dõi bảy biến trạng thái chính gồm ba thành phần BOD (hòa tan, lơ lửng, đáy), `PO4`, `NH4`, `NO3` và `DO`. Trên nền **Dry** (`30,0 °C`) và **Ref** (`30,4 °C`), bước thời gian thủy lực thích ứng trung bình đạt **0,756621 s** (`L2`, `CFL = 0,799919`) và **0,587273 s** (`L3`, `CFL = 0,799815`), tách biệt hoàn toàn với bước tích phân `AD/ECO Lab` trong phép thử độ nhạy `dt15`.

Kết quả tích phân 96 giờ sau giai đoạn khởi động (`h24–h120`) cho thấy tiêu hao oxy nền bị chi phối mạnh bởi quá trình **nitrat hóa**: **213.356,3 kg O₂** ở `Dry` (**66,01%** tổng tiêu thụ) và **289.051,1 kg O₂** ở `Ref` (**67,32%**). Đứng thứ hai là phân hủy BOD hòa tan (**85.815,0** và **111.757,3 kg O₂**), tiếp theo là nhu cầu oxy đáy `SOD` (**17.090,1** và **19.933,4 kg O₂**).

## Sổ cân bằng khối lượng oxy khép kín

Trước khi so sánh kịch bản, nghiên cứu kiểm tra chặt chẽ tính bảo toàn khối lượng của bộ giải bằng sổ tích phân oxy theo đúng bốn thành phần: chênh lệch trữ lượng (`h120 − h24`), vận chuyển ròng qua biên, nguồn điểm và tổng phản ứng sinh hóa ròng.

| Thành phần cân bằng (kg O₂, h24–h120) | Nền Dry (30,0 °C) | Nền Ref (30,4 °C) |
|---|---:|---:|
| Trữ lượng đầu kỳ `h24` | 11.482,09 | 17.503,51 |
| Trữ lượng cuối kỳ `h120` | 17.844,01 | 26.945,85 |
| Vận chuyển ròng qua biên | 259.105,96 | 363.305,95 |
| Nguồn thải điểm | 1.103,03 | 1.103,03 |
| Phản ứng sinh hóa ròng | −253.847,09 | −354.966,70 |
| **Phần dư khép kín** | **+0,02054** | **+0,04788** |

Mức phần dư nằm dưới **0,000007%** tổng trị tuyệt đối các dòng cân bằng. Đây là bằng chứng trực tiếp cho thấy số học mô hình được bảo toàn khép kín, dù nghiên cứu nhấn mạnh rõ rằng **bảo toàn số học không đồng nghĩa với tái hiện tuyệt đối nồng độ thực địa** khi chưa có dữ liệu đo đồng bộ theo giờ.

## Cơ chế tái sinh amoni nội sinh qua thử nghiệm Y06 và Y08

Kiểm tra tệp cấu hình `.m21fm` và bảng quá trình `ECO Lab` làm lộ rõ một giả thiết có ảnh hưởng lớn: cả ba hệ số giải phóng amoni từ phân hủy BOD (`y2d`, `y2s`, `y2b`) đều mang giá trị mặc định **0,30 g N/g BOD**, cùng hằng số nitrat hóa `k4(30 °C) = 1,046/ngày`. Để tránh diễn giải sai nguồn gốc amoni nền, nghiên cứu thực hiện hai ca chạy thử độ nhạy trực tiếp trên nền `Dry` với bước lưu 15 phút: **`Y06`** (`0,06 g N/g BOD`) và **`Y08`** (`0,08 g N/g BOD`).

Khi hạ đồng thời ba hệ số từ `0,30` xuống `0,06`, lượng nitơ tái sinh nội sinh giảm mạnh gần năm lần (từ **27.463,7** xuống **5.653,2 kg N**), kéo theo `NH₄` trung bình miền giảm **−0,08034 mg/L** (`0,83111 → 0,75077 mg/L`) và `DO` trung bình tăng **+0,02337 mg/L** (`0,68717 → 0,71054 mg/L`). Tuy vậy, lượng oxy dùng cho nitrat hóa vẫn vượt **203 tấn O₂** (**64,29%** tổng tiêu thụ) và phần thể tích theo thời gian có `DO < 0,5 mg/L` vẫn chiếm **45,67%**. Do đó, riêng việc thay đổi giả thiết tái sinh `N` không đủ để giải thích toàn bộ tình trạng thiếu oxy nền và cũng chưa đủ cơ sở để chọn một hệ số thấp hơn làm tham số hiệu chỉnh.

## Đối chứng KB2 với KB5 và hiện tượng đảo thứ hạng DO theo lưới

Khi ghép cặp trực tiếp với cùng nền **Ref** (`30,4 °C`) qua 97 mốc giờ (`h24–h120`), phương án **KB5** (xả cải thiện tải, 5 cửa nguồn) giảm mạnh đỉnh gia tăng **ΔNH₄** so với **KB2** (xả 1 cửa ven bờ): giảm **85,20%** trên **L2** (`0,075051 → 0,011104 mg/L`) và **90,08%** trên **L3** (`0,114315 → 0,011343 mg/L`). Đỉnh tăng **ΔBOD** cũng giảm tương ứng từ `0,431647` xuống `0,030337 mg/L` (`L2`) và từ `0,667069` xuống `0,035623 mg/L` (`L3`).

Tuy nhiên, bức tranh về oxy hòa tan lại đòi hỏi diễn giải thận trọng hơn nhiều. Trên lưới **L2**, cực tiểu toàn miền `min ΔDO` của `KB2` (**−0,013253 mg/L**, `h27`, ô `1568`) giảm ít hơn `KB5` (**−0,015099 mg/L**, `h27`, ô `1548`). Sang lưới mịn **L3**, thứ hạng đảo ngược: `KB2` giảm sâu hơn (**−0,024036 mg/L**, `h113`, ô `773`) so với `KB5` (**−0,017169 mg/L**, `h88`, ô `779`). Tại hai điểm quan trắc cố định, tín hiệu cũng tách biệt rõ:

- Tại cửa xả **DX-01**, `DO` của `KB5` thấp hơn `KB2` ở cả **97/97 mốc giờ** trên cả hai lưới (mức chênh trung bình rất nhỏ cỡ `−0,002569` đến `−0,003870 mg/L`, không giờ nào đảo dấu).
- Tại điểm hạ lưu **S2**, chênh lệch `D = KB5 − KB2` rất nhỏ (`RMS ≈ 0,000400 mg/L`), dao động quanh giá trị không và có **12 giờ đảo dấu** khi chuyển từ `L2` sang `L3`.

Kết quả này cho thấy việc lựa chọn phương án công trình ven sông không thể chỉ dựa vào một con số cực trị đơn lẻ toàn miền. Trước khi áp dụng cho thiết kế hoặc hồ sơ cấp phép thực tế, cần triển khai chương trình quan trắc đồng bộ mực nước – lưu lượng – chất lượng nước theo pha triều tại cả hai phía cửa xả để xác định tải nền, tách riêng tác dụng của hình học cửa khuếch tán ở cùng mức tải và kiểm chứng độ nhạy theo điều kiện biên `DO`.

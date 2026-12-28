---
type: feature
---

# Nghiên cứu khoa học

Chuyên mục /nghien-cuu-khoa-hoc liên kết từ chân trang và sitemap. Giữ cố định /nghien-cuu-khoa-hoc/htc-sci-02c-2026 theo QR. Chỉ có bài giới thiệu và biểu đồ CSS từ số liệu HTC. Không đưa toàn văn hay dữ liệu nguồn vào thư mục public.

## Bìa và hình kỹ thuật từ 28/12/2026

Dùng `ResearchCover` cho thẻ bài và đầu bài. Bìa nêu chủ đề, kết quả và điều kiện áp dụng. Hình nét là ký hiệu minh họa. Dữ liệu mô phỏng và bản vẽ vẫn nằm trong bài và hộp xem hình. Người đọc có thể chuyển hình, dùng phím mũi tên, vuốt ngang, mở ảnh gốc hoặc đóng bằng Escape.

Khi thêm bài, đối chiếu với bản đã công bố và thêm dòng theo slug vào `src/lib/research-covers.json` theo thứ tự chủ đề, kết quả, diễn giải, điều kiện, mã biểu tượng. Chạy `node scripts/render-research-covers.mjs` từ thư mục gốc với sharp và phông Arial. Kiểm tra chữ, dấu, đơn vị và phạm vi trên khung 320 px. Lưu PNG 1200 × 630 tương ứng tại `public/research-covers/` cùng thay đổi JSON. Bài chưa có bìa riêng dùng ảnh danh mục.

Khi kiểm tra trên điện thoại, đo cả cạnh phải của tiêu đề và tóm tắt, thử mở bản vẽ và đối chiếu og:image cùng twitter:image. Giữ đường dẫn bài, PDF và DOI ổn định.

## Hình kết quả trong bài từ 28/12/2026

`OperationsFigure.tsx` ánh xạ theo slug và hiện sau dải số liệu nổi bật. Liên kết `#hinh-ket-qua` đưa người đọc đến hình trên 01A và 02C. Dùng CSS theo bề rộng khung trong `StudyFigure.module.css`. Giữ `figure[data-study]` để nút liên hệ tránh vùng dữ liệu. Khi kiểm tra, cuộn qua cả mép dưới của hình và thử lại nút liên hệ.

Tệp trong `public/research-figures` lấy từ bản HTML được duyệt, SHA-256 `5b16bd148c03fdf98525253c105c23e34c57b3f3e87ee10f5c91125c5a22615c`. Đối chiếu Bảng 8.7 của 02C và chuỗi `dynamic_31day_cip_shock_ode` của 01A khi thay dữ liệu. Đổi số phải cập nhật cả nhãn ảnh, mô tả thay thế, đơn vị và nội dung tương tác. Không gán vị trí thực địa cho phối cảnh thiết bị.

## Bản đồ và phối cảnh về nước · 28/12/2026

OperationsFigure chọn AmmoniumFigure cho 03D và ContactTankFigure cho 01C, cùng điểm đến #hinh-ket-qua. ResearchBrief dùng CodFigure cho 03B. WaterFigure.module.css giới hạn kiểu theo khung, bao gồm lề tiêu đề ở bài song ngữ. Khi sửa hãy kiểm tra điều hướng dưới thanh đầu trang và nút liên hệ nổi.

Hai bản đồ dùng dữ liệu VN-2000 của từng nghiên cứu. Phối cảnh đáy sông lấy lưới FM của 03D để định vị, không thay lưới tính 03B. Các lớp và mặt cắt tĩnh ở public/research-figures. Không thêm nền đường phố lệch đường bờ lưới. Khi đổi dữ liệu 01C phải đồng bộ đường thu hồi, thời điểm từ tâm xung và các lát cắt cao độ 1,75 m.

## Bốn hình giai đoạn 4 · 28/12/2026

FieldFigures.tsx chứa PhosphorusFigure, PressureFigure, ScrubberFigure và MeshFigure. OperationsFigure chọn thành phần theo slug. WaterFigure.module.css dùng lớp science để giới hạn kiểu của hình mới. Các tệp nền và nhãn dùng chung thư mục public/research-figures. Giữ lớp nhãn cùng tỷ lệ với ảnh gốc.

Khi sửa, kiểm tra cả bốn cặp lưới và chỉ tiêu MIKE, các số liệu sau khi đổi tải SO₂ và trạng thái phun, cùng ngày lấy mẫu với cột được chọn. Kiểm tra đường dẫn trực tiếp, nút liên hệ, chú giải và các bài đã đăng trước đó.

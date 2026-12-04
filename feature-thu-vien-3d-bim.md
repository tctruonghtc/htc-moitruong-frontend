# Thư viện 3D BIM 26 Mẫu Công trình (/thu-vien-3d)
type: feature

## Tổng quan
Trang giới thiệu 26 mô hình 3D WebGL (13 công trình Xử lý Nước thải + 13 công trình Xử lý Khí thải) thuộc 13 ngành công nghiệp trọng điểm của Công ty TNHH Tài nguyên và Môi trường HTC tại route `/thu-vien-3d`.

## Kiến trúc tối ưu hiệu năng & bảo mật
- Toàn bộ asset tĩnh đặt tại `public/thu-vien-3d/` (~8,72 MB tổng dung lượng):
  - `three.min.js`: dùng chung 1 bản Three.js r128 cho tất cả 26 mô hình.
  - `viewer.html`: trình xem 3D dùng chung hỗ trợ tham số `?code=HTC-TPL-...` (allowlist regex chặt chẽ), chế độ `?embed=1`, đọc tệp nén `scenes/*.scene.gzbin` bằng `DecompressionStream('gzip')`, hỗ trợ thu gọn HUD trên màn hình di động.
  - `scenes/*.scene.gzbin`: 26 tệp hình học 3D đã làm tròn 3 chữ số thập phân, nén gzip mức 9 và đã kiểm tra ẩn danh hoàn toàn (không lộ tên khách hàng hay mã hồ sơ nội bộ).
  - `thumbs/*.webp`: 26 ảnh thu nhỏ WebP chất lượng cao.
  - `og-thu-vien-3d.png`: ảnh Open Graph 1200×630 cho chia sẻ mạng xã hội / Zalo.
- Route `/thu-vien-3d` hỗ trợ deep-link trực tiếp từng mô hình qua `?model=HTC-TPL-...` và CTA đa kênh (Zalo `0965.151.040`, Hotline `0965.151.040`, Email `moitruonghtc@gmail.com`).

# Project Log

> Chronological record of everything that happened in this project — setups, code changes, ingests, and features.

Format: `## [YYYY-MM-DD] <action> | <title>`

---

## [2026-07-14] init | Project initialized

- Applied Tolaria LLM-maintained wiki pattern to the HTC Website project.
- Created `index.md`, `log.md`, `AGENTS.md`.

## [2026-07-14] ingest | Ingested moitruonghtc.com

- Scraped homepage of `https://moitruonghtc.com`.
- Created `entity-moitruonghtc.md` to document the company info and services.
- Identified as a WordPress site for environmental consulting.

## [2026-07-14] access | Thiết lập SSH & WP-CLI

- Đã lấy username cPanel là `setmvcsl` và thông tin server `ghf56-22143.azdigihost.com`.
- Đã dùng `browser-harness` tự động tạo khóa SSH, đẩy lên và Authorize trên cPanel.
- Kết nối SSH thành công và kiểm tra lệnh `wp-cli` hoạt động tốt trên thư mục `public_html`.

## [2026-07-14] init | Khởi tạo Headless Frontend (Next.js)

- Chốt phương án thiết kế giao diện bằng code thuần (Headless WordPress).
- Tạo `concept-headless-wordpress.md` để ghi chú kiến trúc.
- Chạy lệnh khởi tạo dự án Next.js tại thư mục `frontend/`.

## [2026-07-14] dev | Chốt giao diện Trang Chủ Next.js

- Xây dựng giao diện trang chủ với TailwindCSS, Glassmorphism, tone màu xanh môi trường.
- Người dùng đã xem trước qua localhost:3000 và phê duyệt giao diện.
- Chuẩn bị bước tích hợp REST API để kéo dữ liệu từ WordPress backend.

## [2026-07-14] ops | Chốt phương án triển khai Vercel + AZDIGI

- Quyết định giữ AZDIGI làm Backend API (tên miền `api.moitruonghtc.com`).
- Triển khai Next.js Frontend lên Vercel (tên miền chính `moitruonghtc.com`).
- Đã commit mã nguồn Next.js cục bộ, chuẩn bị đẩy lên GitHub/Vercel.

## [2026-07-14] release | Đưa giao diện Headless Next.js lên Vercel

- Mã nguồn đã được đẩy lên GitHub repository: `htc-moitruong-frontend`.
- Đã kết nối và tự động xuất bản (deploy) thành công trên hệ thống máy chủ toàn cầu của Vercel.
- Giao diện mới giờ đây đã được đưa lên môi trường mạng thực tế, tự động kéo tin tức từ WP-API.

## [2026-07-14] release | Cấu hình DNS và Go Live

- Cập nhật DNS Cloudflare thành công: Trỏ `moitruonghtc.com` sang Vercel và `api.moitruonghtc.com` về AZDIGI.
- Thực hiện Database Search & Replace trên AZDIGI qua SSH để đổi URL WordPress sang `api.moitruonghtc.com` thành công (246 replacements).
- Cập nhật frontend Next.js trỏ endpoint API về `https://api.moitruonghtc.com/wp-json/` và hoàn tất quá trình go live.

## [2026-07-15] handover | Agent succession

- Thêm `handover-agent-guide.md` (kiến trúc Headless, SSH, ràng buộc browser-harness, lock AI SDK).

## [2026-07-15] dev | Static pages + shell + SEO

- Clone repo local: `/Users/phuongthao/Projects/htc-moitruong-frontend`.
- Component: `Header` (mobile nav), `Footer`, `PageHero`; config `src/lib/site.ts`.
- Routes: `/gioi-thieu`, `/lien-he`, `/dich-vu`, `/dich-vu/[slug]` (3 dịch vụ SSG).
- Homepage / news: dùng Header-Footer chung; CTA link thật.
- SEO: metadata root + OG, `robots.ts`, `sitemap.ts`, `next.config` remotePatterns.
- AI: pin `ai@3.4.15`, gỡ deps `@ai-sdk/react`/`@ai-sdk/google` top-level; sửa `VIETAPI_KEY` + copy widget; `.env.example`.
- Verify: `npm run build` thành công (13 routes).
- Docs: `feature-static-pages-shell.md`, session summary.

## [2026-12-04] feat | Ra mắt Thư viện 26 Mẫu Công trình 3D BIM (/thu-vien-3d)

- Bổ sung asset tĩnh nén `.scene.gzbin` (~8,72 MB tổng), `three.min.js` & `viewer.html` dùng chung tại `public/thu-vien-3d/`.
- Tạo route `/thu-vien-3d`, `src/components/BimShowroomClient.tsx`, `src/data/bim-models.ts`, cập nhật Header/Footer/Trang chủ/Liên hệ/Sitemap và ghi nhận `moitruonghtc@gmail.com` + `0965.151.040`.

## [2026-12-04] feat | Tích hợp Multi-Zone Tra cứu Loại hình Hồ sơ Môi trường (/tracuu)

- Cấu hình Vercel Rewrites (`/tracuu`, `/tracuu/:path*`, `/api/tracuu/:path*`) tới `https://tracuu-app.moitruonghtc.com`.
- Cập nhật Header, Footer, `sitemap.ts` và bổ sung ảnh dự phòng `public/vietqr-truong.jpg`.

## [2026-12-29] feat | Triển khai trang nghiên cứu HTC-SCI-03C (/nghien-cuu-khoa-hoc/htc-sci-03c-2026)

- Mốc trước triển khai: `57145ef70626a5d85d1a0bfbaeda720e47f1f1e2` (`main`).
- Bổ sung `content/research/htc-sci-03c-2026/` (`meta.json`, `article.md`, `images/1.webp..6.webp` từ PB05 A3 `GIS-01`, `GIS-02`, `MH-02`, `KT-03`, `KT-05`, `KT-06`).
- Bổ sung bìa chia sẻ `1200×630` (`src/lib/research-covers.json`, `public/research-covers/htc-sci-03c-2026.png`) và hình tương tác kênh C `DepthStratificationFigure` (`SaigonFigure.tsx`, `OperationsFigure.tsx`, `WaterFigure.module.css`).
- Liên kết tải công khai duy nhất PDF ghép tiếng Việt PB05 trên R2 (`https://files.moitruonghtc.com/nghien-cuu/HTC-SCI-03C.pdf`, `9.124.174` B, 61 tr., SHA-256 `fdf25107169ee57f0fbc64127ff1270b37e8fc85ef207ea3282198d807812824`).
- Giữ nguyên nhãn trung tính `ΔNH₄ (mg/L)` và áp dụng PA2 (8 tệp nguồn `review_PA2_rights` không đưa lên kho web hay R2); chưa gắn DOI (`zenodoDoi: null`), chưa phát hành chính thức.

## [2026-12-04] feat | Ra mắt Trung tâm Mô phỏng Môi trường & Công trình 4D (/mo-phong)

- Xây dựng `src/data/simulations.ts` (6 chuyên đề, 24 kịch bản chuẩn QCVN cho XLNT 4D, XLKT & CFD, Nước sông, Cửa sông/Biển 3D, Không khí/ALOHA, Ngập lụt 2D/3D).
- Xây dựng `SimVisualCanvas.tsx` (HTML5 Canvas 2D High-DPI 60 FPS), `SimChartsPanel.tsx`, `SimStudioModal.tsx`, `SimShowroomClient.tsx` và route `/mo-phong`.
- Đấu nối vào `Header.tsx`, `Footer.tsx`, `sitemap.ts`, trang chủ `/` và cập nhật wiki `feature-mo-phong-4d.md`.
- Bổ sung **Phòng Thí nghiệm Time-Lapse HTXLKT (`/mo-phong/htxlkt`)** cho phép chuyển đổi & so sánh cả 3 chế độ (Cách 1: 3D Cột khói Three.js 360°; Cách 2: Bản đồ Vệ tinh AERMOD GIS; Cách 3: Song song đồng bộ) qua 5 kịch bản 24 giờ.
- Bổ sung **Mô phỏng Lan truyền Ô nhiễm Sông Thực địa (`/mo-phong/song`)** trên nền lòng sông & Ảnh Vệ tinh thực tế (3 chế độ + 4 kịch bản triều cường/sự cố/TT76) và đấu nối trực tiếp từ trang `/mo-phong`.

## [2026-12-05] feat | Hoàn thiện đủ 6/6 Phòng Thí nghiệm 4D Thực địa & BIM Process Twin (/mo-phong)

- Bổ sung `/mo-phong/bien` (3D Sigma Vịnh Gành Rái 72h: Tràn dầu, NEBA, Vệt nhiệt, Nêm mặn 3D), `/mo-phong/ngap-lut` (DEM Thảo Điền – Sông Sài Gòn 12h: Độ sâu D & Nguy hiểm H1–H6), `/mo-phong/xlnt` (BIM 3D LOD 300 `WT-*` + SCADA BioWin 24h) và `/mo-phong/xlkt` (BIM 3D LOD 300 `AIR-*` + OpenFOAM CFD & PSDM 140h).
- Chụp 6 ảnh thu nhỏ WebP thực tế vào `public/mo-phong/thumbs/`, thiết kế lại banner 3×2 cân đối và cập nhật đầy đủ 6 route vào `src/app/sitemap.ts`.

- [Ngày 23/12/2026 · HTC-SCI-02C](session-summary-2026-12-23-02c.md)


## 24/12/2026 · XLNT · PA1

[01A](content/research/htc-sci-01a-2026/article.md) · [01B](content/research/htc-sci-01b-2026/article.md) · [01C](content/research/htc-sci-01c-2026/article.md)

Đã xuất bản **01A / 01B / 01C (PA1_Final)** với Trang 2 hợp nhất, Phụ lục A sạch 2 mã QR + ghi chú thẩm quyền (`NQ 66.19/2026/NQ-CP`, `QĐ 2996/QĐ-UBND`), PDF trên Cloudflare R2 và DOI Zenodo mới (`10.5281/zenodo.25586850`, `25586852`, `25586854`). Thay thế 3 bản ghi cũ đã thu hồi (`25586185`, `25586189`, `25586200`).

## 25/12/2026 · Nâng cấp giao diện Nghiên cứu khoa học, đồng bộ 01A–02C & phát hành 03A v2.0

- Nâng cấp giao diện `/nghien-cuu-khoa-hoc` và `/nghien-cuu-khoa-hoc/[slug]` (`ResearchListClient.tsx`, `ResearchArticleClient.tsx`, `Saigon03aInteractivePanel.tsx`, `research-types.ts`).
- Áp dụng nội dung đã kiểm chứng Đợt 1 (`web.patch`) cho `HTC-SCI-01A/01B/01C/02A/02B/02C` và đồng bộ `pdfPages` thực tế (`43/45/46/77/84/78` tr.) cùng `license: CC BY-NC-ND 4.0` (`01B` R5.1 đã vá `Bảng 5.2 = 27 °C` trên R2 live).
- Công bố `HTC-SCI-03A v2.0` (`70` tr. VI + `70` tr. EN, Zenodo DOI `10.5281/zenodo.25203115`).

## 26/12/2026 · Gắn 6 bản Preprint tiếng Anh (`VI · EN`) cho `HTC-SCI-01A–02C`

- Mở cho phép `https://files.moitruonghtc.com/nghien-cuu/${code}_Preprint_EN.pdf` trong `src/lib/research.ts`.
- Gắn `pdfEnUrl` cho cả 6 nghiên cứu `01A–02C` (nâng tổng số hồ sơ song ngữ `VI · EN` trên website lên **`7/7`** cùng `03A v2.0`).

## 26/12/2026 · Nâng cấp toàn diện `01A–02C` ngang chuẩn `03A` (Mức 2)

- Phối hợp 3 Hermes Worker (`xpl-daily`) + kiểm toán trực tiếp trên 6 PDF gốc (đính chính bảng 9.7 tr.47 của `02C`: `H1-719` NPV `−8,06 / −0,58`, `H2-647` `−3,57 / +3,49` triệu VND).
- Bổ sung `author` (`Trung tâm Nghiên cứu Khoa học và Công nghệ — HTC`, ORCID `0009-0005-6682-1391`), `version` (`v1.0` cho `01A/01C/02A/02B/02C`, `v1.1` cho `01B` R5.1), 4 thẻ KPI `highlights`, hộp `limitations`, `tag`/`afterSection` hình, bảng tóm tắt Markdown trong `article.md`.
- Bổ sung 3 ảnh bìa A3 sạch PA1 (`cover.webp`: `02A HH-02`, `02B HH-04`, `02C KT-03`) và 2 component tương tác `Bo01WwtpInteractivePanel.tsx` + `Bo02ApcdInteractivePanel.tsx` cho đủ **7/7 nghiên cứu**.

## 26/12/2026 · Carousel nhiều ảnh bìa A3 (`coverSlides`) cho cả 7/7 nghiên cứu

- Trích 21 tờ bản vẽ A3 sạch PA1 (`1600×1132` WebP) cho `01A–02C` (ghép thành bộ 4 ảnh bìa đồng đều cùng `cover.webp` của Bộ 02 và 4 tờ `1..4.webp` của `03A`; đổi ảnh mở đầu của `01A/01B/01C` lần lượt sang `NT-01/NT-02/NT-03`).
- Bổ sung `coverSlides?: ResearchFigure[]` trong `src/lib/research-types.ts`, kiểm hợp lệ trong `src/lib/research.ts`, đồng bộ asset qua `scripts/sync-research.mjs`.
- Triển khai carousel cross-fade (`5,5s`, dừng khi hover/focus/lightbox, tôn trọng `prefers-reduced-motion`, vuốt mobile, nút `<`/`>`, chấm tròn, bộ đếm `1/4`, lightbox riêng cho bộ bìa) trên `ResearchArticleClient.tsx` và bản chuyển thủ công gọn gàng trên thẻ `ResearchListClient.tsx`.

## 27/12/2026 · Phát hành chính thức HTC-SCI-03D (D-Flow FM ghép DELWAQ 2D sông Sài Gòn)

- Đăng tải bản PDF chính thức `HTC-SCI-03D.pdf` (`56 tr. = 47 A4 + 9 A3`, SHA-256 `cf022db4f8ea5cd5236cb4734c518b46e6b142c2c0dad26fb64ccbeadf8a39ba`) lên Cloudflare R2 (`https://files.moitruonghtc.com/nghien-cuu/HTC-SCI-03D.pdf`).
- Bổ sung `content/research/htc-sci-03d-2026/{meta.json, article.md, images/1..6.webp}` (`6` tờ A3 `1600×1132` WebP: `HH-01`, `HH-03`, `KT-01`, `KT-03`, `KT-05`, `KT-06`; carousel bìa 4 ảnh).
- Route động `/nghien-cuu-khoa-hoc/htc-sci-03d-2026` khớp URL mã QR in tại trang 2.

## 27/12/2026 · DOI báo cáo tiếng Việt 03D

Thêm DOI phiên bản [10.5281/zenodo.25688265](https://doi.org/10.5281/zenodo.25688265) vào dữ liệu bài 03D để cập nhật nút Zenodo, APA và BibTeX. Nhãn của 03D chỉ nêu báo cáo PDF. Giữ nguyên liên kết tải trên R2 và QR. [Đối chiếu](session-summary-2026-12-27-03d-doi.md)

## [2026-12-27] Research preprints

HTC-SCI-03B · R1 · CC BY 4.0 · [HTC](https://www.moitruonghtc.com/nghien-cuu-khoa-hoc/htc-sci-03b-2026) · SHA-256 bba74d99798cb53c453b17f1bfce2878198d9d5bfad9aa1b903deb496dae7df0

## [2026-12-27] Research preprints

HTC-SCI-03B · R1 · 10.5281/zenodo.25691210

## [2026-12-27] Research preprints

HTC-SCI-07A · R1 · CC BY 4.0 · [HTC](https://www.moitruonghtc.com/nghien-cuu-khoa-hoc/htc-sci-07a-2026) · SHA-256 430711f137470dd2a4bb4999fc17f78f9577ab92ab540302ff8fe19a6c3abe20

## [2026-12-27] Research preprints

HTC-SCI-07A · R1 · 10.5281/zenodo.25691369

## [2026-12-28] develop | Chuẩn hóa bố cục nghiên cứu trên điện thoại

Sửa tràn cột, tách ảnh bìa và hình kỹ thuật, thống nhất ảnh chia sẻ cho 10 bài và danh mục. [Tóm tắt và kiểm thử](session-summary-2026-12-28-research-mobile.md).

## [2026-12-28] develop | Hình tương tác trong ba bài nghiên cứu

Tích hợp phối cảnh 02C, 01A và bản đồ Nhà Bè 07A trong trang bài. [Phạm vi và kiểm tra](session-summary-2026-12-28-web-study-figures.md).

## [2026-12-28] develop | Hình kết quả về nước

Tích hợp bản đồ, phối cảnh và đường thu hồi vào 03B, 03D và 01C. [Phạm vi và kiểm tra](session-summary-2026-12-28-water-figures.md).

## [2026-12-28] develop | Bốn hình tương tác giai đoạn 4

Tích hợp biểu đồ quan trắc, hai phối cảnh xử lý khí và bản đồ so sánh lưới. [Phạm vi và kiểm tra](session-summary-2026-12-28-field-figures.md).

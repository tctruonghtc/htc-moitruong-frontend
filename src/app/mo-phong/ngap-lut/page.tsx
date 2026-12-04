import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloodCompareStudio from "@/components/FloodCompareStudio";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mô phỏng Ngập lụt 2D/3D Đô thị, Thoát nước & BĐKH (3 Chế độ)",
  description:
    "Mô phỏng lan truyền độ sâu ngập D, vận tốc dòng tràn và phân cấp nguy hiểm H1–H6 (D×V) trên nền địa hình DEM thực tế Thảo Điền – Sông Sài Gòn theo HEC-RAS 2D, MIKE 21 FM & SWMM — Công ty TNHH Tài nguyên và Môi trường HTC.",
  openGraph: {
    title: "Mô phỏng Ngập lụt 2D/3D Đô thị & BĐKH | HTC Môi Trường",
    description:
      "4 kịch bản: Mưa 10 năm, Mưa 50 năm + Triều cường, BĐKH CMIP6 2050 và Giải pháp Hồ điều hòa + LID + Trạm bơm HTC.",
    url: `${siteConfig.url}/mo-phong/ngap-lut`,
    type: "website",
  },
  alternates: {
    canonical: `${siteConfig.url}/mo-phong/ngap-lut`,
  },
};

export default function FloodTimeLapsePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Header />
      <section className="pt-22 pb-4 bg-gradient-to-r from-brand-900 via-slate-900 to-accent-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
              THỦY LỰC NGẬP LỤT 2D/3D · HEC-RAS 2D · MIKE 21 FM · SWMM 5.2
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Diễn biến Ngập lụt 2D/3D, Nguy hiểm H1–H6 &amp; Giải pháp Hồ điều hòa
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md">
            Địa hình DEM thực tế Bán đảo Thảo Điền – Sông Sài Gòn — Công ty TNHH Tài nguyên và Môi trường HTC.
          </p>
        </div>
      </section>
      <FloodCompareStudio />
      <Footer />
    </main>
  );
}

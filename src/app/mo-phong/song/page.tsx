import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RiverCompareStudio from "@/components/RiverCompareStudio";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mô phỏng 2D Lan truyền Chất ô nhiễm trên Sông & Sức chịu tải (3 Chế độ)",
  description:
    "Mô phỏng thủy động lực học 2D bình lưu – khuếch tán COD, NH4-N, Coliform (UV) và độ mặn TDS từ điểm xả ven bờ hoặc bộ khuếch tán trên đoạn sông vùng triều Hệ thống Sông Sài Gòn – Đồng Nai — Công ty TNHH Tài nguyên và Môi trường HTC.",
  openGraph: {
    title: "Mô phỏng Lan truyền Chất ô nhiễm Sông 2D/4D | HTC Môi Trường",
    description:
      "2D Advection–Dispersion với cửa xả ven bờ, đảo chiều bán nhật triều, bộ thông số Dy/Dx/kd/Q/C và chế độ 3D + Vệ tinh Z15 đồng bộ.",
    url: `${siteConfig.url}/mo-phong/song`,
    type: "website",
  },
  alternates: {
    canonical: `${siteConfig.url}/mo-phong/song`,
  },
};

export default function RiverTimeLapsePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Header />
      <section className="pt-22 pb-4 bg-gradient-to-r from-brand-900 via-slate-900 to-accent-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
              MÔ PHỎNG 2D ADVECTION–DISPERSION · COD · NH₄-N · COLIFORM · TDS
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Lan truyền Ô nhiễm Sông 2D từ Điểm xả Ven bờ (Lòng sông Thực địa)
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md">
            Đoạn sông vùng triều Hệ thống Sông Sài Gòn – Đồng Nai — Công ty TNHH Tài nguyên và Môi trường HTC.
          </p>
        </div>
      </section>
      <RiverCompareStudio />
      <Footer />
    </main>
  );
}

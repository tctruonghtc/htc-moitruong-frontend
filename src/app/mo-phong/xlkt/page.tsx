import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ApcdCompareStudio from "@/components/ApcdCompareStudio";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title:
    "Mô phỏng Hiệu suất HTXLKT, CFD 3D & Bão hòa Than Hoạt Tính (BIM 3D + PSDM)",
  description:
    "Mô phỏng OpenFOAM CFD, tháp rửa NaOH (PHREEQC), xuyên thủng than hoạt tính (USEPA PSDM) và buồng đốt RTO 850°C (Cantera) kết hợp đồng bộ mô hình BIM 3D LOD 300 thực tế của Công ty TNHH Tài nguyên và Môi trường HTC.",
  openGraph: {
    title:
      "4D Process Twin HTXLKT & CFD 3D | Công ty TNHH Tài nguyên và Môi trường HTC",
    description:
      "4 kịch bản 140 giờ: Thiết kế 100%, Xuyên thủng GAC do ẩm cao, Sự cố tháp rửa/túi lọc và Cải tạo Zeolite Rotor + RTO.",
    url: `${siteConfig.url}/mo-phong/xlkt`,
    type: "website",
  },
  alternates: {
    canonical: `${siteConfig.url}/mo-phong/xlkt`,
  },
};

export default function ApcdProcessTwinPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Header />
      <section className="pt-22 pb-4 bg-gradient-to-r from-brand-900 via-slate-900 to-accent-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
              4D PROCESS TWIN HTXLKT · OPENFOAM CFD · USEPA PSDM · CANTERA · BIM LOD 300
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Mô phỏng Hiệu suất HTXLKT, CFD 3D &amp; Bão hòa Than Hoạt Tính
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md">
            Mô hình BIM 3D thực tế tích hợp động học QCVN 19:2024/BTNMT — Công ty TNHH Tài nguyên và Môi trường HTC.
          </p>
        </div>
      </section>
      <ApcdCompareStudio />
      <Footer />
    </main>
  );
}

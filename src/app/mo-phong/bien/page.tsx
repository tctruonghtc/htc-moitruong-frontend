import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CoastalCompareStudio from "@/components/CoastalCompareStudio";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mô phỏng 3D Sigma Tràn dầu, Vệt nhiệt & Xâm nhập mặn Cửa biển (3 Chế độ)",
  description:
    "Mô phỏng thủy động lực học 3D đa tầng Sigma (Tầng Mặt · Tầng Giữa · Tầng Đáy) tại Vịnh Gành Rái – Vũng Tàu – Cần Giờ cho tràn dầu NEBA, vệt nhiệt nước làm mát và lưỡi nêm mặn theo Delft3D FM & EFDC+ — Công ty TNHH Tài nguyên và Môi trường HTC.",
  openGraph: {
    title: "Mô phỏng Biển & Cửa sông 3D Sigma | HTC Môi Trường",
    description:
      "4 kịch bản: Tràn dầu tự do, Phao quây NEBA 2 lớp, Vệt nhiệt làm mát 3D, Nêm mặn 3D trên nền ảnh vệ tinh Vịnh Gành Rái.",
    url: `${siteConfig.url}/mo-phong/bien`,
    type: "website",
  },
  alternates: {
    canonical: `${siteConfig.url}/mo-phong/bien`,
  },
};

export default function CoastalTimeLapsePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Header />
      <section className="pt-22 pb-4 bg-gradient-to-r from-brand-900 via-slate-900 to-accent-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
              THỦY ĐỘNG LỰC HỌC BIỂN 3D SIGMA · DELFT3D FM + EFDC+ 12.5
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Tràn dầu NEBA, Vệt nhiệt &amp; Nêm mặn 3D Vịnh Gành Rái
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md">
            Cửa biển Vũng Tàu – Cần Giờ (3 tầng Mặt · Giữa · Đáy) — Công ty TNHH Tài nguyên và Môi trường HTC.
          </p>
        </div>
      </section>
      <CoastalCompareStudio />
      <Footer />
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HtxlktCompareStudio from "@/components/HtxlktCompareStudio";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Time-Lapse Mô phỏng Lan truyền Khí thải HTXLKT (3 Chế độ)",
  description:
    "So sánh trực tiếp 3 chế độ trình diễn Time-lapse 24 giờ lan truyền ô nhiễm không khí HTXLKT: Cảnh quan 3D cột khói WebGL, Bản đồ Vệ tinh AERMOD và Song song đồng bộ — Công ty TNHH Tài nguyên và Môi trường HTC.",
  openGraph: {
    title: "Time-Lapse Lan truyền Khí thải HTXLKT | HTC Môi Trường",
    description:
      "5 kịch bản HTXLKT theo giờ (Chuẩn 30m, Ống khói 15m, Bão hòa than hoạt tính, Sự cố 0% XLKT, Rò rỉ ALOHA) với 3 chế độ hiển thị trực quan.",
    url: `${siteConfig.url}/mo-phong/htxlkt`,
    type: "website",
  },
  alternates: {
    canonical: `${siteConfig.url}/mo-phong/htxlkt`,
  },
};

export default function HtxlktTimeLapsePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Header />
      <section className="pt-22 pb-4 bg-gradient-to-r from-brand-900 via-slate-900 to-accent-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-brand-300">
              PHÒNG THÍ NGHIỆM TIME-LAPSE HTXLKT · AERMOD + BPIPPRM + ALOHA
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Mô phỏng Time-Lapse Lan truyền Khí thải theo 5 Kịch bản
            </h1>
          </div>
          <div className="flex flex-col md:items-end gap-2 max-w-md">
            <p className="text-xs sm:text-sm text-slate-300 md:text-right">
              Chế độ buồng lái hợp nhất &amp; trình chiếu toàn màn hình — Công ty TNHH Tài nguyên và Môi trường HTC.
            </p>
            <Link
              href="/nghien-cuu-khoa-hoc"
              className="inline-flex items-center gap-1.5 w-fit rounded-full border border-white/25 bg-white/10 hover:bg-white/20 px-3.5 py-1.5 text-xs font-semibold text-teal-100 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Đọc báo cáo khoa học XLKT (02A · 02B · 02C)
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
      <HtxlktCompareStudio />
      <Footer />
    </main>
  );
}

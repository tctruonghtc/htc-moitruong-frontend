import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WwtpCompareStudio from "@/components/WwtpCompareStudio";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mô phỏng 4D Process Twin Trạm Xử lý Nước thải (BIM 3D + SCADA BioWin)",
  description:
    "Mô phỏng động học bùn hoạt tính ASM2d, BioWin 6.5 & PHREEQC theo chu kỳ 24 giờ kết hợp đồng bộ mô hình BIM 3D Revit LOD 300 thực tế của Công ty TNHH Tài nguyên và Môi trường HTC.",
  openGraph: {
    title: "4D Process Twin Trạm XLNT | Công ty TNHH Tài nguyên và Môi trường HTC",
    description:
      "4 kịch bản vận hành 24h: Chuẩn 100%, Sốc tải +150%, Sự cố mất khí 4h (kích hoạt Hồ sự cố) và Tối ưu AI DO Cascade.",
    url: `${siteConfig.url}/mo-phong/xlnt`,
    type: "website",
  },
  alternates: {
    canonical: `${siteConfig.url}/mo-phong/xlnt`,
  },
};

export default function WwtpProcessTwinPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Header />
      <section className="pt-22 pb-4 bg-gradient-to-r from-brand-900 via-slate-900 to-accent-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              4D PROCESS TWIN XLNT · BIOWIN 6.5 · ASM2D · PHREEQC · BIM LOD 300
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Đánh giá Hiệu suất Trạm Xử lý Nước thải 4D (BIM 3D + SCADA 24h)
            </h1>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs sm:text-sm text-slate-300 max-w-md">
              Mô hình BIM 3D thực tế tích hợp động học QCVN 40:2025/BTNMT — Công ty TNHH Tài nguyên và Môi trường HTC.
            </p>
            <Link
              href="/nghien-cuu-khoa-hoc"
              className="inline-flex items-center gap-1.5 w-fit rounded-full border border-white/25 bg-white/10 hover:bg-white/20 px-3.5 py-1.5 text-xs font-semibold text-teal-100 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Đọc báo cáo khoa học XLNT (01A · 01B · 01C)
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
      <WwtpCompareStudio />
      <Footer />
    </main>
  );
}

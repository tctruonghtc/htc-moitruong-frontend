import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import BimShowroomClient from "@/components/BimShowroomClient";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Thư viện 26 Mẫu Công trình 3D BIM XLNT & XLKT",
  description:
    "Khám phá 26 mô hình BIM 3D chuẩn LOD 300 cho hệ thống xử lý nước thải (XLNT) và xử lý khí thải (XLKT) trên 13 ngành công nghiệp — Công ty TNHH Tài nguyên và Môi trường HTC.",
  openGraph: {
    title: "Thư viện 26 Mẫu Công trình 3D BIM XLNT & XLKT | HTC Môi Trường",
    description:
      "Xoay 360° trực quan 26 công trình xử lý nước thải & khí thải chuẩn QCVN, 0 va chạm kỹ thuật.",
    url: `${siteConfig.url}/thu-vien-3d`,
    type: "website",
    images: [
      {
        url: "/thu-vien-3d/og-thu-vien-3d.png",
        width: 1200,
        height: 630,
        alt: "Thư viện 26 Mẫu Công trình 3D BIM HTC Môi Trường",
      },
    ],
  },
  alternates: {
    canonical: `${siteConfig.url}/thu-vien-3d`,
  },
};

export default function ThuVien3dPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Thư viện 26 Mẫu Công trình 3D BIM Xử lý Nước thải & Khí thải",
    description: metadata.description,
    url: `${siteConfig.url}/thu-vien-3d`,
    publisher: {
      "@type": "Organization",
      name: siteConfig.legalName,
      url: siteConfig.url,
      telephone: "+84965151040",
      email: siteConfig.email,
      address: siteConfig.address,
    },
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <PageHero
        eyebrow="BIM 3D LOD 300 · 13 NGÀNH CÔNG NGHIỆP TRỌNG ĐIỂM"
        title="Thư viện 26 Mẫu Công trình 3D Xử lý Nước thải & Khí thải"
        description="Trải nghiệm mô hình 3D xoay 360° trực quan, cắt lớp mặt bằng và kiểm tra khối lượng thi công (0 va chạm MEP & kết cấu) do Công ty TNHH Tài nguyên và Môi trường HTC thiết kế."
        ctaHref="#thu-vien-grid"
        ctaLabel="Khám phá 26 Mô hình 3D"
      />
      <BimShowroomClient />
      <Footer />
    </main>
  );
}

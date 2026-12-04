import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import SimShowroomClient from "@/components/SimShowroomClient";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Trung tâm Mô phỏng Môi trường & Công trình 4D",
  description:
    "Trải nghiệm mô phỏng động 4D hiệu suất trạm XLNT/XLKT theo thời gian, lan truyền chất ô nhiễm nước sông & biển, phát tán không khí sự cố và ngập lụt 2D/3D — Công ty TNHH Tài nguyên và Môi trường HTC.",
  openGraph: {
    title: "Trung tâm Mô phỏng Môi trường & Công trình 4D | HTC Môi Trường",
    description:
      "6 chuyên đề mô phỏng động (BioWin, WEST, Delft3D FM, MIKE+, AERMOD, HEC-RAS 2D) với 24 kịch bản chuẩn QCVN của Công ty TNHH Tài nguyên và Môi trường HTC.",
    url: `${siteConfig.url}/mo-phong`,
    type: "website",
    images: [
      {
        url: "/thu-vien-3d/og-thu-vien-3d.png",
        width: 1200,
        height: 630,
        alt: "Trung tâm Mô phỏng Môi trường 4D HTC",
      },
    ],
  },
  alternates: {
    canonical: `${siteConfig.url}/mo-phong`,
  },
};

export default function MoPhongPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Trung tâm Mô phỏng Môi trường & Công trình 4D",
    description: metadata.description,
    url: `${siteConfig.url}/mo-phong`,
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
        eyebrow="MÔ PHỎNG ĐỘNG 4D · BẢN SAO SỐ MÔI TRƯỜNG"
        title="Trung tâm Mô phỏng Hiệu suất & Lan truyền Ô nhiễm 4D"
        description="Trình diễn trực quan diễn biến vận hành trạm xử lý nước thải – khí thải theo thời gian, lan truyền chất ô nhiễm sông – biển 3D, phát tán không khí & ngập lụt đô thị theo các bộ giải chuẩn quốc tế của Công ty TNHH Tài nguyên và Môi trường HTC."
        ctaHref="#mo-phong-grid"
        ctaLabel="Khám phá 6 Mô hình Mô phỏng 4D"
      />
      <SimShowroomClient />
      <Footer />
    </main>
  );
}

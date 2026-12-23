import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const title = "Nghiên cứu khoa học";
const description = "Các nghiên cứu của HTC về công nghệ và môi trường dành cho doanh nghiệp.";
const url = "https://www.moitruonghtc.com/nghien-cuu-khoa-hoc";
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, locale: "vi_VN", type: "website" },
  twitter: { card: "summary", title, description },
};

export default function Page() {
  return (
    <>
      <Header />
      <main className="bg-white text-slate-800 pt-32 pb-20 md:pt-40">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <p className="text-brand-800 font-bold">HTC · KHOA HỌC VÀ CÔNG NGHỆ</p>
          <h1 className="my-5 text-4xl font-bold md:text-5xl">{title}</h1>
          <Link href="/nghien-cuu-khoa-hoc/htc-sci-02c-2026" className="block rounded-2xl p-7 mt-10 border border-brand-200 bg-brand-50 hover:shadow-lg focus-visible:outline-2">
            <p className="text-brand-800 font-semibold">HTC-SCI-02C · Tháng 12/2026</p>
            <h2 className="text-2xl font-bold my-4">Mô hình hóa và tối ưu hóa thông gió thu gom khí thải trong buồng sơn</h2>
            <p className="leading-7">Vì sao lưu lượng hút toàn buồng chỉ giảm 2,8% trong khi một vùng giảm đến 30% trong mô phỏng? Tìm hiểu cách kiểm tra từng vùng hút và đánh giá hiệu quả đầu tư trước khi cải tạo.</p>
            <span className="block mt-5 text-brand-800 font-bold">Đọc bài giới thiệu →</span>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}

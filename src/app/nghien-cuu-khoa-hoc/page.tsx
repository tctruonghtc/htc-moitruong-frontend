import { studies } from "@/lib/research"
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
          {studies().map(s=><Link key={s.slug} href={"/nghien-cuu-khoa-hoc/"+s.slug} className="block rounded-2xl p-7 mt-10 border border-brand-200 bg-brand-50 hover:shadow-lg focus-visible:outline-2">
            <p className="text-brand-800 font-semibold">{s.code} · {s.year}</p>
            <h2 className="text-2xl font-bold my-4">{s.title}</h2>
            <p className="leading-7">{s.summary}</p>
            <span className="block mt-5 text-brand-800 font-bold">Đọc bài giới thiệu →</span>
          </Link>)}
        </div>
      </main>
      <Footer />
    </>
  );
}

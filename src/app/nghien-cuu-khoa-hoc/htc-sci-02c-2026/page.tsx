import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const title = "Mô hình hóa và tối ưu hóa thông gió thu gom khí thải trong buồng sơn";
const description = "Nghiên cứu HTC tại buồng sơn B3-02 cho thấy vì sao cần đo từng vùng hút và kiểm tra điện thực tế trước khi quyết định cải tạo.";
const url = "https://www.moitruonghtc.com/nghien-cuu-khoa-hoc/htc-sci-02c-2026";
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, locale: "vi_VN", type: "article" },
  twitter: { card: "summary", title, description },
};

export default function Page() {
  return (
    <>
      <Header />
      <main className="bg-white text-slate-800 pt-32 pb-20 md:pt-40">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"headline": "Mô hình hóa và tối ưu hóa thông gió thu gom khí thải trong buồng sơn", "description": "Nghiên cứu HTC tại buồng sơn B3-02 cho thấy vì sao cần đo từng vùng hút và kiểm tra điện thực tế trước khi quyết định cải tạo.", "url": "https://www.moitruonghtc.com/nghien-cuu-khoa-hoc/htc-sci-02c-2026", "identifier": "HTC-SCI-02C", "inLanguage": "vi", "publisher": {"@type": "Organization", "name": "CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC"}, "@context": "https://schema.org", "@type": "Article"}) }} />
          <article className="text-lg leading-relaxed" lang="vi">
          <header><small><Link className="underline text-brand-800" href="/nghien-cuu-khoa-hoc">Nghiên cứu khoa học</Link> &nbsp; / &nbsp; HTC-SCI-02C &nbsp; · &nbsp; 12/2026</small>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight mt-5 mb-6 text-slate-900">{title}</h1>
          <p className="my-3">Quạt vẫn chạy và tổng lượng khí hút gần như cũ. Liệu vùng trước mặt người vận hành có còn được hút đều?</p></header>
          <section className="my-10"><h2 className="text-2xl font-bold leading-tight mb-4">Khi số đo tổng che khuất một vùng hút yếu</h2>
          <p className="my-3">HTC kết hợp mô hình mạng quạt với mô phỏng dòng khí ba chiều tại buồng sơn B3-02. Nghiên cứu so sánh hai giả thiết về khoang hút phía sau màng lọc. Ở H1, các vùng dùng chung một khoang. Ở H2, vách kín tách các vùng. Cần kiểm tra vách tại chỗ để biết giả thiết nào phù hợp.</p>
          <figure className="bg-slate-50 border border-slate-200 my-7 p-6 rounded-xl"><figcaption className="font-semibold">Mức giảm lưu lượng trong cùng một kịch bản tăng sức cản màng lọc ở H1</figcaption>
          <p className="my-3">Toàn buồng <strong className="float-right text-teal-800">2,8%</strong></p><div className="bg-slate-200 my-3 rounded overflow-hidden" aria-hidden="true"><i className="block h-3 bg-teal-700 w-[9.3333%]"></i></div>
          <p className="my-3">Vùng thứ nhất <strong className="float-right text-teal-800">30,0%</strong></p><div className="bg-slate-200 my-3 rounded overflow-hidden" aria-hidden="true"><i className="block h-3 bg-teal-700 w-full"></i></div>
          <small>Thang đo từ 0 đến 30%. Kết quả mô phỏng, nguồn HTC-SCI-02C, Chương 2 và Chương 8.</small></figure>
          <p className="my-3">Nếu chỉ theo dõi lưu lượng tổng, đội vận hành có thể bỏ qua vùng cần kiểm tra màng lọc trước tiên.</p></section>
          <section className="my-10"><h2 className="text-2xl font-bold leading-tight mb-4">Tiền điện tiết kiệm có đủ bù vốn?</h2>
          <p className="my-3">Với vốn 10 triệu đồng và chi phí bảo dưỡng tăng 500.000 đồng mỗi năm, cả bốn phương án đều có giá trị hiện tại ròng âm khi chỉ tính lợi ích tiết kiệm điện. Chẳng hạn, H1-575 có thời gian hoàn vốn đơn 9,34 năm nhưng vẫn thiếu 2,81 triệu đồng khi quy dòng tiền 10 năm về hiện tại.</p>
          <p className="my-3">Phép tính ở Bảng 9.4 giả định chiết khấu 8%/năm, 4.000 giờ vận hành mỗi năm, hiệu suất tổng 50% trước và sau cải tạo và giá điện bình quân 1.837,8 đồng/kWh. Kết quả có thể thay đổi theo tải, giá điện và chi phí thực tế.</p></section>
          <section className="my-10"><h2 className="text-2xl font-bold leading-tight mb-4">Ba việc nên làm trước khi chọn phương án</h2>
          <ol className="list-decimal pl-6 space-y-3"><li>Kiểm tra vách ngăn và đường rò khí giữa các vùng.</li><li>Đo đồng thời lưu lượng ba nhánh, chênh áp, tốc độ quạt và công suất điện trước và sau vệ sinh ở cùng tải.</li><li>Tính lại dòng tiền theo hóa đơn, báo giá và nhật ký dừng máy. Chỉ cộng lợi ích có căn cứ.</li></ol></section>
          <aside className="p-6 border-l-4 border-teal-700 bg-teal-50"><h2 className="text-2xl font-bold leading-tight mb-4">Giới hạn khi áp dụng</h2><p className="my-3">Mô phỏng chỉ xét khí sạch ở nhiệt độ không đổi, chưa xét giọt sơn, hơi dung môi hoặc người di chuyển. Một số ca lưới mịn chưa ổn định. Chưa xác lập được mức bất định theo ba lưới và chưa kiểm chứng bằng đo đồng bộ tại hiện trường. Kết quả giúp lập kế hoạch khảo sát, chưa đủ để chọn thiết bị, nghiệm thu hoặc cam kết hiệu suất.</p></aside>
          <footer className="mt-10 pt-6 text-sm text-slate-600 border-t border-slate-200">Trung tâm Nghiên cứu Khoa học và Công nghệ HTC (2026). <cite>{title}</cite>. HTC-SCI-02C, Thành phố Hồ Chí Minh.<p className="my-3">CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC</p></footer></article>
        </div>
      </main>
      <Footer />
    </>
  );
}

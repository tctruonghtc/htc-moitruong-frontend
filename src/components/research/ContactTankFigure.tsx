'use client'

import Image from 'next/image'
import { useState } from 'react'
import s from './WaterFigure.module.css'
import common from './StudyFigure.module.css'

const slices = [
  { time: '34,1', recovered: '5,2%', file: 'tracer-34.png' },
  { time: '68,9', recovered: '27,6%', file: 'tracer-69.png' },
  { time: '138,4', recovered: '62,9%', file: 'tracer-138.png' },
]

export default function ContactTankFigure() {
  const [index, setIndex] = useState<number | null>(null)
  const selected = index === null ? null : slices[index]
  return (
    <>
      <figure className={s.frame} data-study="01C" id="hinh-ket-qua">
        <div className={s.meta}>HTC-SCI-01C · Bể tiếp xúc<span>Mô phỏng dòng chảy 3D · G1</span></div>
        <h2>Sau 40,4 phút, 10% chất chỉ thị đã qua cửa ra</h2>
        <p className={s.lead}>Thời gian lưu danh định là 139,1 phút. Nếu chỉ lấy thể tích nước chia cho lưu lượng, người vận hành sẽ bỏ qua phần đi qua bể sớm.</p>
        <div className={s.grid + ' ' + s.tankgrid}>
          <div>
            <div className={s.scene}>
              <Image src="/research-figures/contact-tank.webp" alt="Bể có một vách ngăn dọc, đường ống vào và ra ở cùng một đầu." width={2220} height={1500} unoptimized />
              <span className={s.pin + ' ' + s.in}>Vào</span>
              <span className={s.pin + ' ' + s.out}>Ra</span>
              <span className={s.pin + ' ' + s.turn}>Khe quay</span>
            </div>
            <p className={s.caption}>Phối cảnh minh họa bể 6 × 4,85 m, chiều sâu nước 3,5 m. Vách dài 5 m tạo khe quay 1 m ở cuối bể. Màu nước trong phối cảnh chỉ để nhận diện mặt nước.</p>
          </div>
          <div className={s.rtd}>
            <h3>Chất chỉ thị qua cửa ra</h3>
            <Image src="/research-figures/tracer-curve.svg" width={620} height={322} alt="Đường thu hồi tích lũy đạt 10% sau 40,4 phút và 63,2% sau 139,1 phút." unoptimized />
            <p><b className={s.key + ' ' + s.orange}>40,4 phút</b> · T₁₀<br />Thời điểm thu hồi tích lũy đạt 10%.</p>
            <p><b className={s.key}>139,1 phút</b> · V/Q<br />Với 96,6 m³ nước và lưu lượng 1.000 m³/ngày, đến mốc danh định đã thu hồi khoảng 63,2%.</p>
            <div className={s.call}>Cần thử chất chỉ thị tại bể thực để xác nhận thời gian tiếp xúc. Kết quả này chưa cho biết hiệu quả khử trùng.</div>
          </div>
        </div>
        <div className={s.block + ' ' + s.slices}>
          {slices.map((slice,i) => (
            <div key={slice.time} className={s.slice + (i === index ? ' ' + s.chosen : '')}>
              <Image src={'/research-figures/' + slice.file} alt={'Nồng độ chất chỉ thị tại ' + slice.time + ' phút'} width={480} height={390} unoptimized />
              <b>{slice.time} phút</b><span>{slice.recovered}</span>
            </div>
          ))}
          <div className={s.read}>
            <h3>Nồng độ chất chỉ thị trong bể</h3>
            <p>Mặt cắt nằm ngang ở cao độ 1,75 m. Các tỷ lệ dưới hình là phần tích lũy đã qua cửa ra.</p>
            <div className={s.scale} />
            <div className={s.legend}><span>0</span><span className={s.fine}>s · không thứ nguyên</span><span>0,03</span></div>
            <div className={s.switch} role="group" aria-label="Phóng to mặt cắt theo thời gian">
              {slices.map((slice,i) => (
                <button type="button" key={slice.time} data-slice={i} aria-pressed={index === i}
                  onClick={() => setIndex(index === i ? null : i)}>{slice.time} phút</button>
              ))}
            </div>
          </div>
        </div>
        <div aria-live="polite">
          {selected && <div className={s.magnify}>
            <Image src={'/research-figures/' + selected.file} alt="Mặt cắt chất chỉ thị phóng to" width={480} height={390} unoptimized />
            <div>
              <h3>{selected.time} phút · Đã thu hồi {selected.recovered}</h3>
              <p>Nhìn từ trên xuống, cửa vào ở phía dưới bên trái, cửa ra ở phía trên bên trái. Dải trắng giữa bể là vách ngăn. Cả ba thời điểm dùng chung một thang màu.</p>
              <p className={s.fine}>Chọn lại thời điểm đang xem để thu hình.</p>
            </div>
          </div>}
        </div>
        <figcaption className={s.source}><strong>01C · G1 L3 · 63.271 ô lưới</strong>Thời gian tính từ tâm xung chất chỉ thị · Có ngoại suy phần đuôi đường thu hồi.</figcaption>
      </figure>
      <details className={common.details}>
        <summary>Cách đọc đường thu hồi và ba mặt cắt</summary>
        <p>Đường thu hồi cho biết phần chất chỉ thị đã qua cửa ra theo thời gian. Ba mặt cắt cho biết chất chỉ thị còn phân bố ở đâu trong bể tại từng thời điểm lưu kết quả. Chọn từng mốc để phóng to.</p>
      </details>
    </>
  )
}

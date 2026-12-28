'use client'

import Image from 'next/image'
import { useState } from 'react'
import s from './StudyFigure.module.css'

// October 2020, EN-1 R1. Release at the upstream boundary, margin at Nhà Bè.
const scenarios = [
  { release: 100, margin: -0.58, vi: 'Nồng độ amoni mô phỏng vượt ngưỡng sàng lọc 0,3 mg N/L.', en: 'Simulated ammonium exceeds the screening benchmark of 0.3 mg N/L.' },
  { release: 200, margin: 0.11, vi: 'Nồng độ mô phỏng 0,2985 mg N/L đã sát ngưỡng 0,3 mg N/L.', en: 'The simulated concentration of 0.2985 mg N/L is close to the 0.3 mg N/L benchmark.' },
  { release: 300, margin: 0.90, vi: 'Kết quả dương tại mặt cắt Nhà Bè trong tháng 10/2020, với ngưỡng 0,3 mg N/L.', en: 'The October 2020 margin is positive at Nhà Bè for the 0.3 mg N/L benchmark.' },
  { release: 400, margin: 1.79, vi: 'Đây là giá trị cao nhất trong bốn kịch bản đã thử với ngưỡng 0,3 mg N/L.', en: 'This is the largest margin of the four scenarios tested at the 0.3 mg N/L benchmark.' },
]

const axis = (n: number) => (n + 0.8) * 100 / 2.8

export default function NhaBeFigure({ lang }: { lang: 'vi' | 'en' }) {
  const vi = lang === 'vi'
  const [active, select] = useState(scenarios[1])
  const unit = vi ? 'tấn N/ngày' : 't N/day'
  const signed = (value: number) => {
    const magnitude = Math.abs(value).toFixed(2)
    return (value < 0 ? '−' : '+') + (vi ? magnitude.replace('.', ',') : magnitude)
  }

  return (
    <div className={s.preprint}>
      <figure id={`nha-be-${lang}`} data-study="07A" className={s.frame}>
        <div className={s.title}>
          <div className={s.eyebrow}>HTC-SCI-07A · Nhà Bè · {vi ? 'Tháng 10/2020' : 'October 2020'} · Preprint EN-1 R1</div>
          <h2>{vi ? 'Phần tải lượng amoni còn lại đổi dấu giữa hai mức xả hồ 100 và 200 m³/s' : 'The ammonium load margin changes sign between releases of 100 and 200 m³/s'}</h2>
        </div>
        <div className={s.river}>
          <div className={s.map}>
            <Image src={`/research-figures/nha-be-${lang}.svg`} unoptimized width={720} height={620}
              alt={vi ? 'Mặt cắt Nhà Bè, lý trình 4.232,60 m, dưới hợp lưu sông Sài Gòn và sông Đồng Nai.' : 'Nhà Bè section at chainage 4,232.60 m, downstream of the Saigon and Dong Nai confluence.'} />
          </div>
          <div className={s.chart}>
            <h3>{vi ? 'Phần tải lượng còn lại tại Nhà Bè' : 'Load margin at Nhà Bè'}</h3>
            <p>{vi ? 'Chọn một mức xả giả định tại hồ Phước Hòa.' : 'Select a hypothetical Phước Hòa release.'}</p>
            <div className={s.unit} aria-hidden="true"><span>m³/s</span><i style={{ marginLeft: `${axis(0)}%` }}>0</i><span>{unit}</span></div>
            {scenarios.map(row => (
              <button key={row.release} type="button" className={s.row} aria-pressed={active === row}
                aria-label={`${row.release} m³/s, ${signed(row.margin)} ${unit}`} onClick={() => select(row)}>
                <b>{row.release}</b>
                <span className={s.track}>
                  <i style={{ left: `${axis(0)}%` }} />
                  <span style={{ left: `${axis(Math.min(row.margin, 0))}%`, width: `${Math.abs(axis(row.margin) - axis(0))}%` }} />
                </span>
                <strong>{signed(row.margin)}</strong>
              </button>
            ))}
            <div className={s.read} aria-live="polite" aria-atomic="true">
              <b>{active.release} m³/s · {signed(active.margin)} {unit}.</b>{' '}{active[lang]}
            </div>
          </div>
        </div>
        <div className={s.caution}>
          {vi ? (
            <><b>Dấu âm</b> ứng với nồng độ vượt ngưỡng 0,3 mg N/L. <b>Dấu dương</b> ứng với nồng độ dưới ngưỡng. Với mức xả 200 m³/s, mô hình cho vượt ngưỡng ở 1/4 điểm đối chiếu. Quan trắc ghi nhận vượt ở cả 4 điểm. Kết quả không xác định lượng được phép xả thêm.</>
          ) : (
            <><b>Negative</b> means above the 0.3 mg N/L benchmark. <b>Positive</b> means below it. At 200 m³/s, the model showed an exceedance at one of four shared sites. Observations exceeded the benchmark at all four. These results do not establish discharge entitlements.</>
          )}
        </div>
        <figcaption>{vi ? '07A · Mạng sông 07A, 112 nhánh · WGS 84 / UTM 48N · Nét sông biểu thị tim tuyến. So sánh bốn kịch bản, mỗi kịch bản 744 giờ. Chỉ dùng để sàng lọc.' : '07A · 112-branch model network · WGS 84 / UTM 48N · Lines represent river centrelines. Four scenarios of 744 hours each. For screening only.'}</figcaption>
      </figure>
      <details>
        <summary>{vi ? 'Vị trí, cách tính và giới hạn suy rộng' : 'Location, calculation and scope'}</summary>
        <p>{vi ? 'Mặt cắt đích ở lý trình 4.232,60 m. Các thanh dùng nồng độ ở nút gần nhất, lý trình 4.232,57 m. Giá trị dựa trên chênh lệch giữa ngưỡng và nồng độ trung bình, tính theo lưu lượng thuần tại mặt cắt. Cả ba cách chọn vị trí nồng độ đều cho khoảng giá trị đi qua 0. Vị trí và thời gian quan trắc có khác biệt với mô hình. Không dùng hình này để chọn chế độ vận hành hồ.' : 'The target section is at chainage 4,232.60 m. Bars use the nearest concentration node at 4,232.57 m. The margin uses the benchmark minus the mean concentration and the net flow at the section. The range crosses zero under all three sampling conventions. Observation times and locations differ from the model. This comparison does not prescribe reservoir operation.'}</p>
      </details>
    </div>
  )
}

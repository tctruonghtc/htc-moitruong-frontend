'use client'

import { PhosphorusFigure, PressureFigure, ScrubberFigure, MeshFigure } from './FieldFigures'
import { AmmoniumFigure, DepthStratificationFigure } from './SaigonFigure'
import ContactTankFigure from './ContactTankFigure'
import Image from 'next/image'
import { useState } from 'react'
import s from './StudyFigure.module.css'

const figures = {
  'htc-sci-01b-2026': { code: '01B', link: 'Xem 8 đợt đo phốt pho', Component: PhosphorusFigure },
  'htc-sci-02a-2026': { code: '02A', link: 'So sánh hai mặt lấy áp', Component: PressureFigure },
  'htc-sci-02b-2026': { code: '02B', link: 'Xem nước cấp và sulfate', Component: ScrubberFigure },
  'htc-sci-03a-2026': { code: '03A', link: 'So sánh hai lưới trên bản đồ', Component: MeshFigure },
  'htc-sci-03c-2026': { code: '03C', link: 'Xem phân bố ΔCOD theo tầng nước', Component: DepthStratificationFigure },
  'htc-sci-03d-2026': { code: '03D', link: 'Xem địa hình đáy sông và mức giảm amoni', Component: AmmoniumFigure },
  'htc-sci-01c-2026': { code: '01C', link: 'Xem phối cảnh bể và thời gian lưu', Component: ContactTankFigure },
  'htc-sci-02c-2026': {
    code: '02C',
    link: 'Xem ba vùng hút',
    asset: 'booth',
    alt: 'Khoang chung H1 trên chín ô lọc. Ba ô đầu màu cam là vùng tăng sức cản.',
  },
  'htc-sci-01a-2026': {
    code: '01A',
    link: 'Xem điện và oxy tại trạm',
    asset: 'plant',
    alt: 'Trạm xử lý nước thải nhà máy bia. Máy thổi khí bên trái nối với bể hiếu khí ở giữa trạm.',
  },
} as const

export function figureFor(slug: string) {
  return Object.hasOwn(figures, slug) ? figures[slug as keyof typeof figures] : null
}

type Props = { figure: (typeof figures)[keyof typeof figures] }

function BoothData() {
  return (
    <>
      <div className={s.twin}>
        <div>
          <div className={s.eyebrow}>HTC-SCI-02C · Thông gió buồng sơn</div>
          <h2>Lưu lượng vùng đầu giảm 30%, toàn buồng chỉ giảm 2,8%</h2>
          <p className={s.sub}>Khi sức cản màng vùng 1 tăng gấp đôi, lưu lượng ở đó giảm từ <b>3,016 xuống 2,112 m³/s</b>.</p>
        </div>
        <div>
          <div className={s.bars}>
            <span>Vùng 1</span><span className={s.rail}><i /></span><b>−30,0%</b>
            <span>Toàn buồng</span><span className={s.rail}><i style={{ width: `${100 * 2.8 / 30}%` }} /></span><b>−2,8%</b>
            <span className={s.axis}><span>0</span><span>Mức giảm</span><span>30%</span></span>
          </div>
          <p className={s.note}>Mỗi tỷ lệ so với lưu lượng ban đầu của chính phần đó. <b>Đo đồng thời cả ba vùng</b> trước khi quyết định bảo trì.</p>
        </div>
      </div>
      <figcaption>02C · Bảng 8.7 và cấu hình H1 · 7.380 ô lưới · Mô phỏng khí sạch. Màu cam chỉ vùng tăng sức cản. Chưa đánh giá phơi nhiễm.</figcaption>
    </>
  )
}

function OxygenData() {
  return (
    <>
      <div className={s.twin}>
        <div>
          <div className={s.eyebrow}>HTC-SCI-01A · Nước thải nhà máy bia</div>
          <h2>Giảm 26,41% điện toàn trạm, cần theo dõi oxy khi tải tăng</h2>
          <p className={s.sub}>Khi chuyển từ chạy cố định sang biến tần, điện giảm từ <b>1.603,20 xuống 1.179,84 kWh/ngày</b>. Oxy trung bình giảm từ 4,118 xuống 1,918 mg/L.</p>
        </div>
        <div className={s.curve}>
          <h3>Oxy hòa tan trong 31 ngày (mg/L)</h3>
          <div className={s.legend}><span>Cố định</span><span>Biến tần</span><span>Vệ sinh dây chuyền</span></div>
          <Image src="/research-figures/oxygen.svg" unoptimized width={530} height={172}
            alt="Oxy hòa tan theo giờ. Trong đợt vệ sinh từ ngày 14 đến 16,5, hai đường cùng hạ tới khoảng 0,90 mg/L." />
        </div>
      </div>
      <figcaption>01A · 1.000 m³/ngày · 745 mốc mô phỏng theo giờ. Ngày 16,5, oxy xuống gần 0,90 mg/L ở cả hai chế độ. Cần đo điện và oxy cùng lúc khi tải tăng. Vị trí thiết bị mang tính minh họa.</figcaption>
    </>
  )
}

export default function OperationsFigure({ figure }: Props) {
  const [labels, setLabels] = useState(true)
  const [minimum, setMinimum] = useState(false)
  if ('Component' in figure) {
    const { Component } = figure
    return (
      <div className="mx-auto mt-9 max-w-7xl px-3 sm:px-6 md:px-10">
        <Component />
      </div>
    )
  }
  const booth = figure.code === '02C'
  return (
    <div className="mx-auto mt-9 max-w-7xl px-3 sm:px-6 md:px-10">
      <figure id="hinh-ket-qua" data-study={figure.code} className={s.frame}>
        <div className={s.scene}>
          <Image src={`/research-figures/${figure.asset}.webp`} width={2100} height={1050} alt={figure.alt} unoptimized />
          {booth ? labels && (
            <>
              <span className={s.common}>Khoang chung H1</span>
              <span className={s.zone1}>Vùng 1</span>
              <span className={s.zone2}>Vùng 2</span>
              <span className={s.zone3}>Vùng 3</span>
            </>
          ) : (
            <>
              <svg viewBox="0 0 1000 500" aria-hidden="true" stroke="white" strokeWidth="3">
                <path d="M78 238V90M534 308V430" fill="none" />
                <circle cx="78" cy="238" r="9" fill="#00aba0" />
                <circle cx="534" cy="308" r="9" fill="#f3a522" />
              </svg>
              <div aria-live="polite" aria-atomic="true">
                <div className={s.fan}>Máy thổi khí<span>{minimum ? 'Ngày 16,5 · Cùng 55 kW' : 'TB  55 → 37,36 kW'}</span></div>
                <div className={s.oxygen}>Oxy tại bể hiếu khí<span>{minimum ? 'Ngày 16,5 · ≈ 0,90 mg/L' : 'TB  4,118 → 1,918 mg/L'}</span></div>
              </div>
            </>
          )}
        </div>
        <div className={s.controls}>
          {booth ? (
            <button type="button" onClick={() => setLabels(!labels)}>{labels ? 'Ẩn' : 'Hiện'} nhãn phối cảnh</button>
          ) : (
            <>
              <button type="button" aria-pressed={!minimum} onClick={() => setMinimum(false)}>Trung bình 31 ngày</button>
              <button type="button" aria-pressed={minimum} onClick={() => setMinimum(true)}>Ngày 16,5</button>
            </>
          )}
        </div>
        {booth ? <BoothData /> : <OxygenData />}
      </figure>
      <details className={s.details}>
        <summary>{booth ? 'Cách đọc cấu hình và số liệu' : 'Phạm vi so sánh và mốc oxy thấp nhất'}</summary>
        {booth ? (
          <p>Mô hình H1 giả định ba vùng thông nhau. Cần xác minh vách và độ kín tại chỗ. Phối cảnh dựa trên tỷ lệ bản vẽ B3-02, có cắt mở khoang và lược bớt đường ống. Màu các ô biểu thị nhóm màng. Cần đối chiếu số đo theo vùng và từng tuyến ống trong cùng chế độ vận hành.</p>
        ) : (
          <p>Phụ tải toàn trạm gồm 11,8 kW cố định. Điện toàn trạm giảm 423,36 kWh/ngày. Riêng điện thổi khí giảm 32,07%. Giờ 396, công suất thổi khí của cả hai kịch bản đều đạt 55 kW. Oxy hòa tan ở chế độ cố định đạt 0,897 mg/L và ở chế độ biến tần đạt 0,904 mg/L. Đối chiếu thêm chất lượng nước ở các chu kỳ có tải tương đương trước khi thay đổi cách điều khiển. Kích thước danh định theo NT-01, đường ống và bố trí minh họa.</p>
        )}
      </details>
    </div>
  )
}

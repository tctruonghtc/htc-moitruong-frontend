'use client'

import Image from 'next/image'
import { useState, type ReactNode } from 'react'
import common from './StudyFigure.module.css'
import s from './WaterFigure.module.css'

const fmt = (value: number) => value.toFixed(2).replace('.', ',')

function Options({ label, values, value, onChange, dates = false }: {
  label: string
  values: string[]
  value: number
  onChange: (index: number) => void
  dates?: boolean
}) {
  return (
    <div role="group" aria-label={label} className={dates ? s.picker : s.switch}>
      {values.map((text, i) => (
        <button type="button" key={text} aria-pressed={value === i} onClick={() => onChange(i)}>{text}</button>
      ))}
    </div>
  )
}

function Scene({ file, alt }: { file: 'plant' | 'cyclone' | 'scrubber', alt: string }) {
  const width = file === 'plant' ? 2100 : 1860
  const height = file === 'plant' ? 1050 : file === 'cyclone' ? 1500 : 1537
  const labels = file === 'plant' ? 'plant-p' : file
  return (
    <div className={s.photo}>
      <Image src={'/research-figures/' + file + '.webp'} alt={alt} width={width} height={height} unoptimized />
      <Image src={'/research-figures/' + labels + '-labels.svg'} alt="" width={width} height={height} unoptimized />
    </div>
  )
}

function Meter({ title, value, max, tone }: { title: string, value: number, max: number, tone?: 'rise' | 'after' }) {
  return (
    <div className={s.meter + (tone ? ' ' + s[tone] : '')}>
      <div>{title}</div>
      <span aria-hidden="true"><i style={{width: 100 * value / max + '%'}} /></span>
      <b>{fmt(value)}</b>
    </div>
  )
}

function Result({ code, help, children }: { code: string, help: string, children: ReactNode }) {
  return (
    <>
      <figure id="hinh-ket-qua" data-study={code} className={s.frame + ' ' + s.science}>
        {children}
      </figure>
      <details className={common.details}>
        <summary>Cách đọc hình và phạm vi so sánh</summary>
        <p>{help}</p>
      </details>
    </>
  )
}

// 01B, Table 3.2. Same-day samples at the inlet and outlet.
const samples = [
  ['21/03/24', 6.02, 3.13], ['21/06/24', 6.83, 3.19], ['20/09/24', 4.25, 1.39], ['03/12/24', 5.40, 1.96],
  ['20/03/25', 6.20, 1.27], ['25/06/25', 11.10, 2.50], ['03/10/25', 7.49, 1.59], ['16/12/25', 10.60, 1.04],
] as const

function PhosphorusChart({ selected }: { selected: number }) {
  return (
    <svg viewBox="0 0 620 320" role="img" aria-label="Tổng phốt pho NT2 từ 1,04 đến 3,19 mg P/L. Ba mẫu trên mốc 2 vào tháng 3 và tháng 6 năm 2024, tháng 6 năm 2025." fontFamily="Segoe UI, Arial, sans-serif" fontSize={19} textAnchor="middle" fill="#12384a">
      {[0,1,2,3].map(t => (
        <g key={t} transform={'translate(0 ' + (237 - 60 * t) + ')'}>
          <path d="M38 0H614" stroke="#c0d1d4" />
          <text x="19" y="6">{t}</text>
        </g>
      ))}
      {samples.map(([day,,outlet], i) => {
        const barTop = 237 - outlet * 60
        const labelInside = barTop - 10 > 117 && barTop - 10 < 138
        return (
        <g key={day} transform={'translate(' + (72 + i * 71) + ' 0)'}>
          {selected === i && <rect x="-32" y="5" width="64" height="266" rx="7" fill="#dfecee" />}
          <g fill={outlet > 2 ? '#ae4517' : '#006358'}>
            <rect x="-22" y={barTop} width="44" height={60 * outlet} rx="4" />
            <text y={labelInside ? barTop + 27 : barTop - 10}
              fill={labelInside ? '#fff' : undefined}
              fontSize={labelInside ? 18 : 20} fontWeight="700">{fmt(outlet)}</text>
          </g>
          <text y="262">{day.slice(3,5)}</text>
        </g>
        )
      })}
      <path d="M38 117H614" stroke="#7a421d" strokeDasharray="7 5" strokeWidth="2.6" />
      <path d="M320 248V306" stroke="#b3cdd1" strokeWidth="2" />
      <text x="176" y="298" fontWeight="650">2024</text><text x="458" y="298" fontWeight="650">2025</text>
    </svg>
  )
}

export function PhosphorusFigure() {
  const [day, setDay] = useState(1)
  const [, inlet, outlet] = samples[day]
  return (
    <Result code="01B" help="Chọn ngày lấy mẫu để xem hai nồng độ NT1 và NT2. Cột được tô nền ứng với mẫu NT2 của ngày đã chọn. Mốc 2 mg P/L là mục tiêu thử của nghiên cứu.">
      <div className={s.meta}>HTC-SCI-01B · Nước thải nhà máy bia<span>Quan trắc · 2024–2025</span></div>
      <h2>Ba trong tám mẫu đầu ra có tổng phốt pho trên 2 mg P/L</h2>
      <p className={s.lead}>Nếu đặt mục tiêu 2 mg P/L, cần tìm hiểu ba đợt có nồng độ cao trước khi quyết định châm hóa chất liên tục. Đây là mốc khảo sát của nghiên cứu.</p>
      <div className={s.grid}><div>
      <Scene file="plant" alt="Trạm xử lý nước thải với bể hiếu khí và bể lắng II." />
      <p className={s.caption}>Phối cảnh minh họa trạm công suất thiết kế 1.000 m³/ngày. NT1 ở đầu vào và NT2 ở đầu ra trước điểm đấu nối. Hình chỉ minh họa các công đoạn.</p>
      <div className={s.block}><h3>Đối chiếu hai mẫu cùng ngày</h3>
      <Options dates label="Ngày lấy mẫu" values={samples.map(row => row[0])} value={day} onChange={setDay} />
      <div className={s.flow} aria-live="polite"><div>Đầu vào · NT1<strong>{fmt(inlet)} mg P/L</strong></div><span>→</span><div>Đầu ra · NT2<strong>{fmt(outlet)} mg P/L</strong></div></div>
      <p className={s.caption}>Không tính hiệu suất từ cặp mẫu này vì nước cần thời gian đi qua các bể.</p>
      </div></div>
      <div>
      <h3>Tổng phốt pho ở đầu ra NT2<span className={s.unitline}>mg P/L · Mỗi cột là một lần lấy mẫu</span></h3>
      <div className={s.chart}><PhosphorusChart selected={day} /></div>
      <div className={s.keyrow}><b className={s.orange}><i className={s.stamp}></i>Trên 2 mg P/L</b><b className={s.green}><i className={s.stamp}></i>Đến 2 mg P/L</b></div>
      <div className={s.block}><h3>Trước khi chọn hóa chất</h3>
      <p className={s.info}>Tổng phốt pho gồm phần hòa tan và phần đi cùng cặn. Tám mẫu chưa cho biết phần nào chiếm ưu thế khi nồng độ tăng.</p>
      <p className={s.call}><b>Nên kiểm tra gì?</b>Đo đồng thời tổng phốt pho, phốt phát hòa tan và chất rắn. Thử keo tụ theo mẻ, có mẫu không châm để đối chiếu khả năng giữ bông cặn.</p>
      </div></div></div>
      <figcaption className={s.source}><strong>01B · Bảng 3.2 · Trang 11</strong>Không dùng mốc khảo sát để kết luận vi phạm hoặc ấn định liều châm.</figcaption>
    </Result>
  )
}

// 02A, Table 8.6, spray test at 1–2 s. Totals are independently rounded.
const pressures = [
  { mode: 'Khô', tower: 48.97, common: 793.90, end: 927.88, note: 'Tháp khô là mốc so sánh. Hai ca ướt có cùng chế độ phun trong giây đầu.' },
  { mode: 'Ngắt sau 1 s', tower: 57.66, common: 802.60, end: 936.57, note: 'Ngắt sau giây đầu, chênh áp vẫn cao hơn tháp khô 8,69 Pa do còn nước chuyển động.' },
  { mode: 'Phun tiếp', tower: 66.30, common: 811.24, end: 945.21, note: 'Phun tiếp làm chênh áp tăng 17,33 Pa so với tháp khô và 8,64 Pa so với khi ngắt sau giây đầu.' },
]

export function PressureFigure() {
  const [mode, setMode] = useState(2)
  const pressure = pressures[mode]
  return (
    <Result code="02A" help="Chọn chế độ phun để so hai tổng trong cùng một điều kiện. Ở bảng riêng của tháp, đọc theo ba chế độ của cùng giây thứ hai. Hai biểu đồ dùng thang khác nhau.">
      <div className={s.meta}>HTC-SCI-02A · Khí thải lò hơi đốt gỗ<span>Mô phỏng dòng khí · Tải P3</span></div>
      <h2>Muốn biết tác động của phun nước, cần giữ cố định mặt lấy áp</h2>
      <p className={s.lead}>Đổi mặt lấy áp trên cyclone làm tổng chênh áp tĩnh khác 133,98 Pa. Riêng tại tháp, phun liên tục làm chênh áp tăng 17,33 Pa so với tháp khô trong giây thứ hai.</p>
      <div className={s.grid}><div><Scene file="cyclone" alt="Cyclone C3 nối với tháp rửa. Mặt chung và cuối ống nối được đánh dấu trên ống thoát đứng." />
      <p className={s.caption}>Phối cảnh minh họa hai mặt lấy áp của cyclone C3. Vòng cam ở mặt chung, vòng xanh ở cuối ống nối. Hai mặt thuộc cùng đường khí ra.</p>
      <div className={s.flow}><div>Qua cyclone · 130 °C<strong>10.000 m³/h</strong></div><span>→</span><div>Vào tháp · 65 °C<strong>8.387,7 m³/h</strong></div></div>
      <p className={s.caption}>Quy đổi cùng khối lượng khí khô và áp suất tuyệt đối.</p>
      </div><div>
      <div className={s.tools}>Chế độ tháp · Giây thứ hai<Options label="Chế độ tháp" values={pressures.map(row => row.mode)} value={mode} onChange={setMode} /></div>
      <div className={s.figfield}><h3>Tổng chênh áp tĩnh của cyclone và tháp<span className={s.unitline}>Pa · So sánh hai mặt lấy áp khi giữ cùng chế độ phun</span></h3>
      <div aria-live="polite">
              <Meter title="Mặt chung" value={pressure.common} max={1000} tone="rise" />
              <Meter title="Cuối ống nối" value={pressure.end} max={1000} tone="after" />
            </div>
      <div className={s.cue}><b className={s.orange}>+133,98 Pa</b><span>khi tính đến hết ống nối</span></div>
      <p className={s.caption}>Chênh lệch tính từ số gốc của C3. Trừ các tổng đã làm tròn có thể lệch 0,01 Pa.</p></div>
      <div className={s.block}><h3>Riêng tại tháp rửa<span className={s.unitline}>Pa · Ba chế độ dùng cùng thang đo</span></h3>
      {pressures.map((p, i) => (
              <Meter key={p.mode} title={i ? p.mode : 'Tháp khô'} value={p.tower} max={70} tone={i === 2 ? 'rise' : i === 1 ? 'after' : undefined} />
            ))}
      <p className={s.info} aria-live="polite">{pressure.note}</p></div>
      <p className={s.call}><b>Khi đo tại hiện trường</b>Đánh dấu mặt lấy áp, ghi lưu lượng, nhiệt độ và thời gian kể từ khi bật hoặc ngắt phun.</p>
      </div></div>
      <figcaption className={s.source}><strong>02A · Bảng 8.1 và 8.6 · Trang 34, 37</strong>Tổng mô phỏng chưa gồm đường ống thực, bộ tách ẩm và điều kiện xả. Chưa đủ để chọn quạt.</figcaption>
    </Result>
  )
}

// 02B, Table 8.3.1, sulfate immediately before draining.
const loads = [
  { inlet: 75, continuous: 0.70, weekly: 6.54, note: 'Ca thử 75 mg/m³ nằm trong giới hạn lưu huỳnh của gỗ K4. Nồng độ đầu vào cần được đo tại cơ sở.' },
  { inlet: 250, continuous: 2.33, weekly: 21.79, note: 'Ca thử độc lập 250 mg/m³ vượt giới hạn 90,4 mg/m³ suy từ lưu huỳnh trong gỗ K4. Chỉ dùng để khảo sát độ nhạy.' },
]

export function ScrubberFigure() {
  const [index, setIndex] = useState(0)
  const load = loads[index]
  const ratio = (load.weekly / load.continuous).toFixed(1).replace('.', ',')
  return (
    <Result code="02B" help="Chọn tải SO₂ để xem nồng độ sulfate trước khi thay nước. Lượng nước cấp đã tính cả lần cấp lại 3,5 m³. Tải 250 mg/m³ chỉ dùng để thử độ nhạy.">
      <div className={s.meta}>HTC-SCI-02B · Tháp rửa khí<span>Mô hình hóa học · K4 · 168 giờ</span></div>
      <h2>Xả theo tuần tiết kiệm nước cấp, nhưng sulfate tích tụ nhiều hơn</h2>
      <p className={s.lead}>Ở tải thử 75 mg SO₂/m³ khí khô, lượng nước cấp giảm 21,70 m³ mỗi tuần khi chuyển từ xả liên tục sang thay nước cuối tuần. Nồng độ sulfate trước khi thay nước cao gấp khoảng 9,3 lần.</p>
      <div className={s.grid}><div>
      <Scene file="scrubber" alt="Bể 3,5 m³, bơm tuần hoàn lên vòi phun và hai đường nước cấp bù, xả đáy riêng." />
      <p className={s.caption}>Phối cảnh minh họa tháp Ø1,30 m, cao 5 m và bể 3,5 m³. Bơm đưa nước lên vòi phun, nước hồi về bể. Nước cấp bù và nước xả đi qua hai đường riêng.</p>
      <div className={s.flow}><div>Xả liên tục<strong>0,15 m³/h</strong></div><span>hoặc</span><div>Thay cuối tuần<strong>3,5 m³</strong></div></div>
      </div><div>
      <div className={s.tools}>SO₂ đầu vào · Khí khô ở 25 °C<Options label="SO₂ đầu vào" values={loads.map(row => row.inlet + ' mg/m³')} value={index} onChange={setIndex} /></div>
      <p className={s.fine} aria-live="polite">{load.note}</p>
      <div className={s.block}><h3>Nước cấp trong tuần<span className={s.unitline}>m³/tuần · Tính cả nước cấp lại sau khi tháo bể</span></h3>
      <Meter title="Xả liên tục" value={35.18} max={36} />
            <Meter title="Xả tuần" value={13.48} max={36} tone="after" /><div className={s.cue}><b className={s.green}>Giảm 61,7%</b><span>so với xả liên tục</span></div></div>
      <div className={s.block}><h3>Sulfate trong bể ở cuối tuần<span className={s.unitline}>mmol/L · Trước khi tháo nước ở giờ 168</span></h3>
      <div aria-live="polite">
              <Meter title="Xả liên tục" value={load.continuous} max={22} />
              <Meter title="Xả tuần" value={load.weekly} max={22} tone="rise" />
              <div className={s.cue}><b className={s.orange}>Gấp {ratio} lần</b><span>so với xả liên tục</span></div>
            </div></div>
      <p className={s.call}><b>Trước khi đổi lịch xả</b>Đo SO₂ đầu vào, lượng nước cấp và sulfate ngay trước lúc tháo bể. Kiểm tra khả năng tiếp nhận nước xả tập trung.</p>
      </div></div>
      <figcaption className={s.source}><strong>02B · Bảng 8.3.1, 8.3.2 và 8.3.5 · Trang 39–43</strong>Giữ pH 6,5 · 3 L nước phun/m³ khí thực · Lưu lượng tuần hoàn khác lượng nước cấp bù.</figcaption>
    </Result>
  )
}

// 03A v2.0, Table 8.4. Solver cell IDs refer to the result files.
const river = [
  { label: 'L2', do: ['−0,013253', '−0,015099', 'KB5'], nh4: ['0,075051', '0,011104', '85,20%'],
    location: ['KB2 ở ô 1568, giờ 27. KB5 ở ô 1548, giờ 27.', 'KB2 ở ô 1547, giờ 110. KB5 ở ô 1543, giờ 64.'] },
  { label: 'L3', do: ['−0,024036', '−0,017169', 'KB2'], nh4: ['0,114315', '0,011343', '90,08%'],
    location: ['KB2 ở ô 773, giờ 113. KB5 ở ô 779, giờ 88.', 'KB2 ở ô 1082, giờ 50. KB5 ở ô 731, giờ 64.'] },
]

function Comparison({ mesh, ammonia = false }: { mesh: number, ammonia?: boolean }) {
  return (
    <table aria-label={ammonia ? 'Đỉnh tăng amoni theo lưới' : 'Cực tiểu thay đổi oxy theo lưới'}>
      <thead><tr><th>Lưới</th><th>KB2</th><th>KB5</th><th>{ammonia ? 'Giảm' : 'Giảm sâu hơn'}</th></tr></thead>
      <tbody>
        {river.map((entry,i) => {
          const [a,b,summary] = ammonia ? entry.nh4 : entry.do
          return <tr key={entry.label} className={mesh === i ? s.selected : undefined}>
            <td>{entry.label}</td><td>{a}</td><td>{b}</td><td><b>{summary}</b></td>
          </tr>
        })}
      </tbody>
    </table>
  )
}

export function MeshFigure() {
  const [mesh, setMesh] = useState(0)
  const [metric, setMetric] = useState(0)
  const grid = river[mesh].label
  const description = (metric ? 'Đỉnh amoni tăng thêm' : 'Mức giảm oxy sâu nhất') + ' trên ' + grid + '. ' + river[mesh].location[metric]
  return (
    <Result code="03A" help="Chọn lưới và chỉ tiêu để xem giờ và ô xuất hiện cực trị. ĐX-01 trên bản đồ oxy là tâm ô tham chiếu của mô hình. Màu xanh của sông thể hiện miền lưới, không biểu thị nồng độ.">
      <div className={s.meta}>HTC-SCI-03A · Sông Sài Gòn<span>MIKE 21 FM + ECO Lab · Phiên bản 2.0</span></div>
      <h2>Đỉnh amoni giảm trên cả hai lưới, còn mức giảm oxy đổi thứ hạng</h2>
      <p className={s.lead}>KB2 xả qua một cửa ven bờ. KB5 vừa giảm tải amoni từ 32 xuống 16 kg/ngày vừa phân bố qua năm cửa. Cần kiểm tra riêng mức suy giảm oxy hòa tan khi so sánh hai phương án.</p>
      <div className={s.grid + ' ' + s.river}><div>
      <div className={s.tools}><Options label="Lưới mô hình" values={['L2 · Vừa', 'L3 · Mịn']} value={mesh} onChange={setMesh} />
              <Options label="Chỉ tiêu" values={['Oxy', 'Amoni']} value={metric} onChange={setMetric} /></div>
      <div className={s.map}><Image src={'/research-figures/mike-' + grid.toLowerCase() + (metric ? 'nh4' : 'do') + '.svg'}
                alt={description} width={640} height={572} unoptimized /></div>
      <div className={s.keyrow}><b className={s.orange}><i className={s.stamp}></i>KB2 · Một cửa</b><b className={s.green}><i className={s.stamp}></i>KB5 · Năm cửa, giảm tải</b></div>
      <p className={s.caption} aria-live="polite">{description}</p>
      <p className={s.caption}>Trích đoạn lưới trong hệ VN-2000, EPSG:9210. Các chấm chỉ tâm ô có cực trị trong mô hình. Bản đồ dùng để đọc kết quả, không dùng định vị thi công.</p>
      </div><div>
      <h3>Đỉnh amoni tăng thêm so với nền<span className={s.unitline}>Max ΔNH₄ · mg/L · Cực đại toàn miền</span></h3>
      <Comparison mesh={mesh} ammonia />
      <div className={s.block}><h3>Phương án nào làm oxy hòa tan giảm sâu hơn?<span className={s.unitline}>Min ΔDO · mg/L · Số càng âm, mức giảm so với nền càng sâu</span></h3>
      <Comparison mesh={mesh} />
      <p className={s.info} aria-live="polite">{mesh ? 'Trên L3, KB2 làm oxy giảm sâu hơn KB5. Hai cực tiểu xuất hiện cách nhau 25 giờ.' : 'Trên L2, KB5 làm oxy giảm sâu hơn KB2. Hai cực tiểu cùng ở giờ 27 nhưng khác ô.'}</p></div>
      <div className={s.call}><b>Điều có thể kết luận</b>KB5 giảm đỉnh amoni trên cả hai lưới. Với oxy, cần xem cả vị trí, thời điểm và độ mịn lưới trước khi chọn phương án.</div>
      <p className={s.caption}>Từng cực trị có thể xuất hiện ở ô và giờ khác nhau. Đây là mức thay đổi so với nền tương ứng, không phải nồng độ tuyệt đối.</p>
      </div></div>
      <figcaption className={s.source}><strong>03A · Bảng 8.4 và F.4 · Trang 36, 53</strong>97 mốc giờ từ giờ 24 đến 120 · Nền Ref 30,4 °C · Chưa hiệu chỉnh động chất lượng nước theo giờ.</figcaption>
    </Result>
  )
}

'use client'

import Image from 'next/image'
import { useState } from 'react'
import s from './WaterFigure.module.css'
import common from './StudyFigure.module.css'

type Locale = 'vi' | 'en'
const sites = ['ĐX-01', 'S1', 'S2', 'S3']
// Layout and load shares of the change in the hourly peak, in the order above.
const shares = [
  [[59.05, 40.95], [0.26, 99.74], [0.29, 99.71], [-0.45, 100.45]],
  [[59.51, 40.49], [-0.08, 100.08], [0.60, 99.40], [-0.19, 100.19]],
]

function RiverView({ lang, detail }: { lang: Locale, detail: boolean }) {
  const [bed, setBed] = useState(detail)
  const vi = lang === 'vi'
  const gis = vi ? 'Bản đồ GIS' : 'GIS map'
  const relief = vi ? 'Lòng sông 3D' : '3D riverbed'
  const file = bed ? 'saigon-bed-' + lang : detail ? 'outfalls' : 'saigon-cod-' + lang
  const alt = bed
    ? vi ? 'Đáy sông tại ĐX-01, bốn ô nhận tải giữa sông và ô S2.' : 'Riverbed at DX-01, four mid-channel receiving cells and S2.'
    : detail ? 'ĐX-01 bên bờ đông, cụm cửa xả giữa sông và điểm S2.'
      : vi ? 'Từ S1 qua ĐX-01 đến S2 và S3 trên sông Sài Gòn.' : 'Saigon River from S1 past DX-01 to S2 and S3.'
  return (
    <div>
      <div className={s.tools}>
        {detail ? 'Khu vực cửa xả' : vi ? 'Vị trí đánh giá' : 'Study sites'}
        <div className={s.switch}>
          {(detail ? [true, false] : [false, true]).map(isBed => (
            <button key={String(isBed)} type="button" data-view={isBed ? 'bed' : 'gis'} aria-pressed={bed === isBed}
              onClick={() => setBed(isBed)}>{isBed ? relief : gis}</button>
          ))}
        </div>
      </div>
      <Image className={s.map} src={'/research-figures/' + file + '.svg'} alt={alt} width={660} height={610} unoptimized />
      <p className={s.caption} aria-live="polite">
        {bed ? vi
          ? 'Đáy sông theo lưới FM của 03D. Bốn ô vàng nhận tải từ năm cửa xả. Ô xanh sáng đánh dấu S2. Màu nền thể hiện cao độ đáy.'
          : 'Riverbed from the 03D FM grid. Four yellow cells receive five outlets. Bright green marks S2. Blue shading shows bed elevation.'
          : vi ? (detail ? 'S2 cách ĐX-01 khoảng 500 m theo lý trình. Hai cửa xả trùng vị trí trong mô hình.' :
            'Khoảng cách theo lý trình, lấy ĐX-01 làm mốc. Dòng chảy có thể đảo chiều theo triều.') + ' Lưới mô hình · VN-2000, kinh tuyến trục 105°45′.'
          : 'Distances along the river are relative to DX-01. Tides can reverse the flow. Model grid · VN-2000, central meridian 105°45′.'}
      </p>
    </div>
  )
}

export function CodFigure({ lang }: { lang: Locale }) {
  const [step, setStep] = useState(0)
  const vi = lang === 'vi'
  const pct = (x: number) => x.toFixed(2).replace('.', vi ? ',' : '.').replace('-', '−') + '%'
  const [layout, load] = shares[step][0]
  return (
    <>
      <figure className={s.frame} data-study="03B" id={'sai-gon-' + lang}>
        <div className={s.meta}>HTC-SCI-03B · {vi ? 'Sông Sài Gòn' : 'Saigon River'}<span>{vi ? 'Mô phỏng 96 giờ' : '96-hour simulation'} · COD</span></div>
        <h2>{vi ? 'Đổi bố trí xả tác động rõ nhất ở điểm ven bờ' : 'Outfall layout matters most near the bank'}</h2>
        <p className={s.lead}>{vi ? 'Tại ĐX-01, hơn một nửa mức giảm đỉnh COD tăng thêm theo giờ đến từ việc đổi bố trí cửa xả. Tại S1, S2 và S3, phần giảm gần như hoàn toàn đến từ giảm tải lượng.' :
          'At DX-01, changing the layout accounts for more than half of the reduction in peak hourly excess COD. At S1, S2 and S3, almost all of the reduction comes from lowering the load.'}</p>
        <div className={s.grid}>
          <RiverView lang={lang} detail={false} />
          <div>
            <div className={s.tools}>{vi ? 'Bước tính' : 'Time step'}
              <div className={s.switch}>
                {(vi ? ['7,5 phút', '15 phút'] : ['7.5 min', '15 min']).map((v,i) =>
                  <button key={v} type="button" data-step={i} aria-pressed={i === step} onClick={() => setStep(i)}>{v}</button>)}
              </div>
            </div>
            <h3>{vi ? 'Điều gì tạo nên mức giảm tại ĐX-01?' : 'What accounts for the decrease at DX-01?'}</h3>
            <div className={s.bar} aria-live="polite" aria-atomic="true">
              <div style={{width: layout + '%'}}>{pct(layout)}</div><div>{pct(load)}</div>
            </div>
            <div className={s.legend}><span className={s.orange}>{vi ? 'Đổi bố trí cửa xả' : 'Layout change'}</span><span className={s.green}>{vi ? 'Giảm tải lượng' : 'Load reduction'}</span></div>
            <p className={s.call}>{vi ? 'So sánh một cửa ven bờ với năm cửa giữa sông ở hai mức tải. Mô hình phân tải của năm cửa vào bốn ô lưới.' :
              'The model compares one bank outlet with five mid-channel outlets at two loads. Four grid cells receive the five outlets.'}</p>
            <div className={s.block}>
              <h3>{vi ? 'Tỷ phần đóng góp tại từng điểm' : 'Contribution at each site'}</h3>
              <table>
                <thead><tr><th>{vi ? 'Điểm' : 'Site'}</th><th>{vi ? 'Đổi bố trí' : 'Layout'}</th><th>{vi ? 'Giảm tải' : 'Load'}</th></tr></thead>
                <tbody>{shares[step].map(([a,b],i) =>
                  <tr key={sites[i]}><td>{vi ? sites[i] : sites[i].replace('Đ','D')}</td><td>{pct(a)}</td><td>{pct(b)}</td></tr>)}</tbody>
              </table>
              <p className={s.fine}>{vi ? 'Tổng hai phần bằng 100% mức giảm tại mỗi điểm. Nếu một yếu tố làm đỉnh tăng nhẹ, tỷ phần của nó âm và phần kia vượt 100%.' :
                'The shares sum to 100% at each site. When one factor raises the peak slightly, its share is negative and the other exceeds 100%.'}</p>
            </div>
          </div>
        </div>
        <figcaption className={s.source}><strong>03B · Preprint EN-1 R1</strong>{vi ? 'Tỷ phần chỉ giải thích mức giảm của phần COD tăng thêm do xả.' : 'Shares refer to the decrease in the discharge-related COD increment.'}</figcaption>
      </figure>
      <details className={common.details}>
        <summary>{vi ? 'Cách đọc hai bước tính và phối cảnh' : 'Reading the time steps and the 3D view'}</summary>
        <p>{vi ? 'Đổi bước tính để xem kết quả nhạy đến đâu với khoảng thời gian tính toán. Mỗi tỷ phần là đóng góp trung bình khi thay đổi một yếu tố ở hai mức của yếu tố còn lại. Phối cảnh dùng lưới 03D để định vị khu vực. Các tỷ phần lấy từ 03B.' :
          'Switch time steps to check numerical sensitivity. Each share averages the effect of varying one factor at both levels of the other. The 3D view uses the 03D grid for orientation. The shares come from 03B.'}</p>
      </details>
    </>
  )
}

const comparisons = [
  { location: 'ĐX-01 · Ven bờ', rate: '73,3%', action: 'Chuyển từ một cửa ven bờ sang năm cửa giữa sông, giữ tải 32 kg N/ngày.', scenario: 'F03', before: 0.01016882062, after: 0.00271648169 },
  { location: 'S2 · Cách 500 m theo lý trình', rate: '53,3%', action: 'Giảm tải từ 32 xuống 16 kg N/ngày, giữ một cửa xả ven bờ.', scenario: 'F04', before: 0.00201514363, after: 0.00094068050 },
]

export function AmmoniumFigure() {
  return (
    <>
      <figure className={s.frame} data-study="03D" id="hinh-ket-qua">
        <div className={s.meta}>HTC-SCI-03D · Sông Sài Gòn<span>Mô phỏng 2D · Amoni</span></div>
        <h2>Gần bờ, xem vị trí xả. Tại S2, kiểm tra tải lượng.</h2>
        <p className={s.lead}>Cùng xuất phát từ một cửa xả ven bờ với tải 32 kg N/ngày, mô hình thử riêng từng biện pháp và theo dõi đỉnh amoni tăng thêm so với nền.</p>
        <div className={s.grid}>
          <RiverView lang="vi" detail />
          <div>
            <h3 className={s.metric}>Đỉnh amoni tăng thêm ở từng điểm<span className={s.unit}>ΔNH₄-N so với nền B02 · mg N/L · Cùng thang đo</span></h3>
            {comparisons.map(row => (
              <div key={row.scenario} className={s.result}>
                <div className={s.charthead}><h3>{row.location}</h3><strong>Giảm {row.rate}</strong></div>
                <p>{row.action}</p>
                {[row.before, row.after].map((value,i) => (
                  <div key={value} className={s.row + (i ? '' : ' ' + s.base)}>
                    <small>{i ? row.scenario : 'F02'}</small>
                    <span><i style={{width: (100 * value / 0.011) + '%'}} /></span>
                    <b>{value.toFixed(5).replace('.', ',')}</b>
                  </div>
                ))}
              </div>
            ))}
            <p className={s.call}><b>Đọc từng cặp tại cùng một điểm.</b>Hai tỷ lệ ứng với hai vị trí và hai biện pháp khác nhau nên không dùng để xếp hạng hiệu quả.</p>
          </div>
        </div>
        <figcaption className={s.source}><strong>03D · v1.0 · KT-05 · 4.000 m³/ngày</strong>Trung bình theo chiều sâu · 97 mốc giờ từ giờ 24 đến 120 · Tỷ lệ tính trước khi làm tròn.</figcaption>
      </figure>
      <details className={common.details}>
        <summary>Cách đọc phối cảnh và các kịch bản</summary>
        <p>Phối cảnh phóng đại chiều đứng để nhìn rõ địa hình đáy. Mô hình tính nồng độ trung bình theo chiều sâu. B02 là nền dùng để tính phần tăng thêm. F02 là phương án một cửa xả ven bờ dùng để so sánh lần lượt với F03 và F04.</p>
      </details>
    </>
  )
}

const depthLayers = [
  {
    key: 'surface',
    label: 'Tầng mặt [2/3, 1]',
    shortLabel: 'Mặt',
    b02: 0.454222,
    b02Hour: 'h28',
    b05: 0.023562,
    b05Hour: 'h50',
    diffPeaks: '0,430660',
    syncDiff: '0,434981 (h28)',
    reduction: '94,81%',
    note: 'Đỉnh B02 ở ô bờ mặt (I=12, J=32, K=3, h28). So với tầng đáy, tỷ lệ giảm ở tầng mặt lớn hơn 12,69 điểm phần trăm (≈ 12,7 điểm %).',
  },
  {
    key: 'da',
    label: 'Trung bình cột (DA)',
    shortLabel: 'DA',
    b02: 0.276804,
    b02Hour: 'h73',
    b05: 0.026622,
    b05Hour: 'h50',
    diffPeaks: '0,250182',
    syncDiff: '0,270406 (h73)',
    reduction: '90,38%',
    note: 'Trung bình có trọng số theo bề dày ướt của cả cột nước sigma tại ĐX-01. Mức giảm nằm giữa tầng mặt và tầng đáy (lệch mặt 4,43 điểm %).',
  },
  {
    key: 'bottom',
    label: 'Tầng đáy [0, 1/3]',
    shortLabel: 'Đáy',
    b02: 0.169203,
    b02Hour: 'h73',
    b05: 0.030245,
    b05Hour: 'h50',
    diffPeaks: '0,138958',
    syncDiff: '0,161714 (h73)',
    reduction: '82,12%',
    note: 'Tính từ số chưa làm tròn (82,1249%). Ở B05, đỉnh tầng đáy cao hơn đỉnh tầng mặt nhưng vẫn thấp hơn rất nhiều so với B02.',
  },
] as const

const fmtMg = (v: number) => v.toFixed(5).replace('.', ',')

export function DepthStratificationFigure() {
  const [selectedKey, setSelectedKey] = useState<(typeof depthLayers)[number]['key']>('surface')
  const active = depthLayers.find((d) => d.key === selectedKey) ?? depthLayers[0]
  const scaleMax = 0.46

  return (
    <>
      <figure className={s.frame} data-study="03C" id="hinh-ket-qua">
        <div className={s.meta}>
          HTC-SCI-03C · Sông Sài Gòn
          <span>EFDC+ 12.5 3D · h24–120 (97 mốc giờ)</span>
        </div>
        <h2>Đọc riêng tầng mặt phóng đại hiệu quả giảm ở tầng đáy khoảng 12,7 điểm phần trăm</h2>
        <p className={s.lead}>
          Tại sát ô xả ĐX-01 (I=12, J=32), so đỉnh riêng ΔCOD của phương án xả bờ mặt tải cao (B02) với phương án xả năm ô cửa đáy tải thấp (B05) trong cửa sổ ổn định h24–120.
        </p>

        <div className={s.tools}>
          Chọn dải chiều sâu cần nổi bật
          <div className={s.switch}>
            {depthLayers.map((layer) => (
              <button
                key={layer.key}
                type="button"
                data-layer={layer.key}
                aria-pressed={selectedKey === layer.key}
                onClick={() => setSelectedKey(layer.key)}
              >
                {layer.shortLabel === 'DA' ? 'Trung bình (DA)' : `Tầng ${layer.shortLabel.toLowerCase()}`}
              </button>
            ))}
          </div>
        </div>

        <div className={s.grid}>
          <div>
            {depthLayers.map((layer) => {
              const isSelected = layer.key === selectedKey
              return (
                <div
                  key={layer.key}
                  className={`${s.layerCard} ${isSelected ? s.layerCardActive : ''}`}
                >
                  <div className={s.layerHead}>
                    <h3>{layer.label}</h3>
                    <strong>Giảm {layer.reduction}</strong>
                  </div>
                  <div className={`${s.depthRow} ${s.depthBase}`}>
                    <small>B02</small>
                    <span><i style={{ width: `${(100 * layer.b02) / scaleMax}%` }} /></span>
                    <b>{fmtMg(layer.b02)}</b>
                  </div>
                  <div className={s.depthRow}>
                    <small>B05</small>
                    <span><i style={{ width: `${Math.max(1.5, (100 * layer.b05) / scaleMax)}%` }} /></span>
                    <b>{fmtMg(layer.b05)}</b>
                  </div>
                  <p className={s.layerMeta}>
                    Giờ đỉnh riêng: B02 ({layer.b02Hour}) · B05 ({layer.b05Hour}) · Đơn vị: mg/L · Cùng thang 0–0,46 mg/L
                  </p>
                </div>
              )
            })}
          </div>

          <div className={s.depthSummary} aria-live="polite" aria-atomic="true">
            <h3>{active.label} · Giảm {active.reduction}</h3>
            <p className={s.layerMeta}>
              B02: <b>{fmtMg(active.b02)} mg/L</b> ({active.b02Hour}) → B05: <b>{fmtMg(active.b05)} mg/L</b> ({active.b05Hour})
            </p>
            <p className={s.layerMeta}>
              Chênh 2 đỉnh riêng: <b>{active.diffPeaks} mg/L</b> · Đỉnh chênh đồng giờ: <b>{active.syncDiff} mg/L</b>
            </p>
            <p>{active.note}</p>
            <span className={s.depthGap}>Chênh mặt–đáy: 94,81% − 82,12% ≈ 12,7 điểm %</span>

            <div className={s.depthTableWrap}>
              <table className={s.depthTable}>
                <thead>
                  <tr>
                    <th>Tầng</th>
                    <th>B02</th>
                    <th>B05</th>
                    <th>Giảm</th>
                  </tr>
                </thead>
                <tbody>
                  {depthLayers.map((layer) => (
                    <tr key={layer.key} className={layer.key === selectedKey ? s.depthRowActive : undefined}>
                      <td>{layer.shortLabel}</td>
                      <td>{layer.b02.toFixed(4).replace('.', ',')} ({layer.b02Hour})</td>
                      <td>{layer.b05.toFixed(4).replace('.', ',')} ({layer.b05Hour})</td>
                      <td>{layer.reduction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className={s.call}>
              <b>Ranh giới đọc số liệu</b>
              Đỉnh riêng B02 và B05 có thể rơi vào giờ khác nhau. Đây là số gia mô phỏng ΔCOD; hai phương án khác đồng thời tải lượng và cấu hình xả. Không suy thành nồng độ toàn sông, đạt quy chuẩn hay an toàn cửa thu.
            </p>
          </div>
        </div>

        <figcaption className={s.source}>
          <strong>03C · v1.0 · PB05 tr.6 &amp; KT-06</strong>
          Số gia mô phỏng đẳng mật độ (cwq = 0), ΔNH₄ giữ đơn vị trung tính mg/L · Tỷ lệ tính từ số chưa làm tròn.
        </figcaption>
      </figure>
      <details className={common.details}>
        <summary>Cách đọc đỉnh riêng, đỉnh đồng giờ và ranh giới mô phỏng</summary>
        <p>
          Dải mặt [2/3, 1], trung bình cột nước ướt (DA) và dải đáy [0, 1/3] được tính thống nhất trên cùng cửa sổ h24–120 (97 mốc giờ).
          B02 (một cửa bờ mặt, tải cao) và B05 (năm ô cửa đáy, tải thấp) khác nhau cả về tải lượng và cấu hình xả nên không quy toàn bộ mức giảm 82,12–94,81% cho riêng một yếu tố.
          Các con số không đại diện cho quan trắc thực địa, oxy hòa tan (DO), mức tuân thủ QCVN hay an toàn khai thác nước mặt.
        </p>
      </details>
    </>
  )
}

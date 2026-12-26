'use client'

import { useState } from 'react'
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Gauge,
  Layers,
  Scale,
  Sliders,
  Wind,
  Zap,
} from 'lucide-react'

type Bo01Mode = 'wwtp-01a' | 'wwtp-01b' | 'wwtp-01c'

export interface Bo01WwtpInteractivePanelProps {
  mode: Bo01Mode
}

const fmtVi = (n: number, digits = 2) =>
  n.toLocaleString('vi-VN', { minimumFractionDigits: digits, maximumFractionDigits: digits })

const barWidth = (value: number, max: number) => `${Math.max((value / max) * 100, 2)}%`

const SHELL_CLASS =
  'my-10 overflow-hidden rounded-2xl border border-cyan-200 bg-gradient-to-br from-slate-900 via-slate-900 to-accent-900 text-white shadow-xl'

/* ------------------------------------------------------------------ */
/* 01A — Điện năng thổi khí VFD & kiểm định mô hình                    */
/* ------------------------------------------------------------------ */

type BlowerScope = 'blower' | 'station'

const BLOWER_KW = { fixed: 55, vfd: 37.36 }

const BLOWER: Record<
  BlowerScope,
  {
    label: string
    fixedKwh: number
    vfdKwh: number
    savingKwh: number
    cut: string
    cutNote: string
  }
> = {
  blower: {
    label: 'Chỉ máy thổi (1.320 kWh/ngđ)',
    fixedKwh: 1320,
    vfdKwh: 896.64,
    savingKwh: 423.36,
    cut: '−32,07%',
    cutNote: 'trên nền 1.320 kWh/ngđ của riêng máy thổi',
  },
  station: {
    label: 'Toàn trạm (+11,8 kW phụ trợ)',
    fixedKwh: 1603.2,
    vfdKwh: 1179.84,
    savingKwh: 423.36,
    cut: '−26,41%',
    cutNote: 'trên nền 1.603,20 kWh/ngđ đã gồm 11,8 kW phụ trợ',
  },
}

const AUDIT = {
  rmseModel: 22.72,
  rmseReference: 18.18,
  nse: -0.676,
  daysCalendar: 641,
  daysSheet: 635,
  sobolN: 2048,
  sobolSamples: 18432,
}

function Wwtp01aPanel() {
  const [tab, setTab] = useState<'energy' | 'audit'>('energy')
  const [scope, setScope] = useState<BlowerScope>('blower')

  const b = BLOWER[scope]

  return (
    <section aria-label="Bảng khám phá số liệu tương tác HTC-SCI-01A" className={SHELL_CLASS}>
      <div className="border-b border-white/10 px-6 py-5 md:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Activity className="h-3.5 w-3.5" />
              Bảng khám phá số liệu trực tiếp · HTC-SCI-01A
            </p>
            <h3 className="mt-1 text-xl font-bold text-white">
              Điện năng thổi khí VFD &amp; kiểm định – độ nhạy mô hình
            </h3>
          </div>
          <div className="inline-flex rounded-xl bg-white/10 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => setTab('energy')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'energy' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Zap className="h-4 w-4" />
              Điện năng thổi khí
            </button>
            <button
              type="button"
              onClick={() => setTab('audit')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'audit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Scale className="h-4 w-4" />
              Kiểm định &amp; Sobol
            </button>
          </div>
        </div>
      </div>

      {tab === 'energy' ? (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl border border-white/15 bg-white/5 p-1">
              {(['blower', 'station'] as BlowerScope[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setScope(k)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    scope === k ? 'bg-emerald-500 text-white shadow' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  {BLOWER[k].label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-300">
              Cố định <span className="font-mono text-slate-100">55 kW</span> ↔ VFD{' '}
              <span className="font-mono text-slate-100">37,36 kW</span>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">Công suất trục · chạy cố định</p>
              <p className="mt-1.5 text-2xl font-bold text-white">{fmtVi(BLOWER_KW.fixed, 0)} kW</p>
              <p className="mt-2 text-[11px] text-slate-400">Không điều chỉnh tần số</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">Công suất trục · chạy VFD</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-300">{fmtVi(BLOWER_KW.vfd)} kW</p>
              <p className="mt-2 text-[11px] text-slate-400">Biến tần, bám tải thổi khí</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <Gauge className="h-3.5 w-3.5" /> Điện năng tiết kiệm
              </p>
              <p className="mt-1.5 text-2xl font-bold text-amber-300">
                {fmtVi(b.savingKwh)} <span className="text-sm font-semibold">kWh/ngày</span>
              </p>
              <p className="mt-2 text-[11px] text-slate-400">
                {fmtVi(BLOWER_KW.fixed - BLOWER_KW.vfd)} kW × 24 giờ
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Điện năng máy thổi theo ngày
              </p>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                Giảm {b.cut} · {b.cutNote}
              </span>
            </div>

            <div className="mt-4 grid gap-3 text-sm">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                  <span className="whitespace-nowrap">Cố định (55 kW)</span>
                  <span className="whitespace-nowrap font-mono">{fmtVi(b.fixedKwh)} kWh/ngđ</span>
                </div>
                <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                  <div
                    className="h-2.5 rounded-full bg-slate-300 transition-all duration-300"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                  <span className="whitespace-nowrap">VFD (37,36 kW)</span>
                  <span className="whitespace-nowrap font-mono">{fmtVi(b.vfdKwh)} kWh/ngđ</span>
                </div>
                <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                  <div
                    className="h-2.5 rounded-full bg-emerald-400 transition-all duration-300"
                    style={{ width: barWidth(b.vfdKwh, b.fixedKwh) }}
                  />
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-300">
              Mức tiết kiệm tuyệt đối giữ nguyên <span className="font-mono text-amber-200">423,36 kWh/ngày</span>{' '}
              ở cả hai cách tính; phần trăm chỉ đổi khi đổi mẫu số (riêng máy thổi hay toàn trạm).
            </p>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              <strong className="text-white">Ghi chú DO:</strong> khi hạ tải thổi khí bằng VFD, DO trung bình giảm từ{' '}
              <span className="font-mono text-amber-200">4,118</span> xuống{' '}
              <span className="font-mono text-amber-200">1,918 mg/L</span>. Tiết kiệm điện phải đi kèm theo dõi DO để
              không đánh mất điều kiện nitrat hóa.
            </span>
          </div>
        </div>
      ) : (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              Kiểm định ngoài mẫu · chỉ số phù hợp · cấu trúc cấu phần mô hình
            </p>
            <p className="text-xs text-slate-300">
              Mẫu kiểm định: <span className="font-mono text-cyan-200">{fmtVi(AUDIT.daysCalendar, 0)}</span> ngày lịch
              mô phỏng · <span className="font-mono text-cyan-200">{fmtVi(AUDIT.daysSheet, 0)}</span> ngày trên phiếu
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">RMSE COD ngoài mẫu</p>
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                  Mô hình kém hơn mốc tham chiếu
                </span>
              </div>
              <div className="mt-3 grid gap-3 text-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">Mô hình</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(AUDIT.rmseModel)} mg/L</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-amber-400 transition-all duration-300"
                      style={{ width: barWidth(AUDIT.rmseModel, 25) }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">Giá trị TB năm trước (mốc tham chiếu)</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(AUDIT.rmseReference)} mg/L</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-cyan-400 transition-all duration-300"
                      style={{ width: barWidth(AUDIT.rmseReference, 25) }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Nash–Sutcliffe (NSE)</p>
              <p className="mt-1.5 text-3xl font-bold text-rose-300">−{Math.abs(AUDIT.nse).toFixed(3).replace('.', ',')}</p>
              <div className="mt-3 h-2.5 rounded-full bg-white/10">
                <div
                  className="h-2.5 rounded-full bg-rose-400 transition-all duration-300"
                  style={{ width: barWidth(Math.abs(AUDIT.nse), 1) }}
                />
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                NSE âm vì RMSE mô hình (<span className="font-mono text-slate-100">{fmtVi(AUDIT.rmseModel)} mg/L</span>)
                vượt RMSE của mốc tham chiếu (<span className="font-mono text-slate-100">{fmtVi(AUDIT.rmseReference)} mg/L</span>
                ), tức mô hình không tốt hơn giá trị trung bình năm trước.
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Độ phủ ngày mô phỏng</p>
              <div className="mt-3 grid gap-3 text-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">Ngày lịch mô phỏng</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(AUDIT.daysCalendar, 0)} ngày</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-violet-400 transition-all duration-300"
                      style={{ width: barWidth(AUDIT.daysCalendar, 700) }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">Ngày có trên phiếu</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(AUDIT.daysSheet, 0)} ngày</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-sky-400 transition-all duration-300"
                      style={{ width: barWidth(AUDIT.daysSheet, 700) }}
                    />
                  </div>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Lệch <span className="font-mono text-slate-100">{AUDIT.daysCalendar - AUDIT.daysSheet}</span> ngày lịch
                mô phỏng không có trên phiếu — hai đại lượng phải luôn báo cáo tách bạch.
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Phân tích độ nhạy toàn cục Sobol
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-white/5 px-3 py-2.5">
                  <p className="text-[11px] text-slate-300">Cỡ mẫu cơ sở N</p>
                  <p className="mt-0.5 text-2xl font-bold text-cyan-300">{fmtVi(AUDIT.sobolN, 0)}</p>
                </div>
                <div className="rounded-lg bg-white/5 px-3 py-2.5">
                  <p className="text-[11px] text-slate-300">Tổng lượt mẫu</p>
                  <p className="mt-0.5 text-2xl font-bold text-emerald-300">{fmtVi(AUDIT.sobolSamples, 0)}</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Bộ chỉ số Sobol được sinh trên <span className="font-mono text-slate-100">N = 2.048</span> điểm cơ sở, mở
                rộng thành <span className="font-mono text-slate-100">18.432</span> mẫu mô hình.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-emerald-500/10 px-4 py-3 text-xs leading-relaxed text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>
              Kết quả kiểm định được báo cáo nguyên trạng: RMSE ngoài mẫu{' '}
              <span className="font-mono">22,72 mg/L</span> so với{' '}
              <span className="font-mono">18,18 mg/L</span> của giá trị trung bình năm trước, NSE{' '}
              <span className="font-mono">−0,676</span> — không đổi mốc đối chiếu để làm đẹp chỉ số.
            </span>
          </div>
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 01B — Thứ hạng hóa chất (500 bộ) & kiềm / thất thoát bông           */
/* ------------------------------------------------------------------ */

type NHypothesis = 'removal' | 'conversion'

const N_BRANCH: Record<NHypothesis, { label: string; short: string }> = {
  removal: { label: 'Tách N', short: 'tách N' },
  conversion: { label: 'Chuyển hóa N', short: 'chuyển hóa N' },
}

const CHEM_STEPS: {
  key: string
  label: string
  detail: string
  pac: Record<NHypothesis, number>
  fe: Record<NHypothesis, number>
}[] = [
  {
    key: 'base',
    label: 'Nền',
    detail: '500 bộ tham số, CO₂ cố định',
    pac: { removal: 500, conversion: 500 },
    fe: { removal: 127, conversion: 124 },
  },
  {
    key: 'al',
    label: 'Thêm lọc Al ≤ 0,2 mg/L',
    detail: 'Loại bộ tham số vượt giới hạn Al',
    pac: { removal: 438, conversion: 443 },
    fe: { removal: 127, conversion: 124 },
  },
  {
    key: 'logk',
    label: 'Đổi log K Variscite (−22,07 → −21,00)',
    detail: 'Cùng điều kiện lọc Al',
    pac: { removal: 151, conversion: 156 },
    fe: { removal: 127, conversion: 124 },
  },
  {
    key: 'double',
    label: 'Đổi kép log K + HFO (0,20 → 0,50)',
    detail: 'Bước đảo chiều thứ hạng',
    pac: { removal: 151, conversion: 156 },
    fe: { removal: 398, conversion: 387 },
  },
]

const ALK = [
  { key: 'n314', load: '31,4 mg N/L', at50: 95.65, at83: 83.52 },
  { key: 'n35', load: '35 mg N/L', at50: 69.17, at83: 57.04 },
]

const FLOC = {
  tempC: 27,
  lossPct: 5,
  tpBefore: 1.977,
  tpAfter: 2.038,
  chargeErrorPct: 0.03421,
  chargeBatches: 5702,
}

function Wwtp01bPanel() {
  const [tab, setTab] = useState<'chem' | 'alk'>('chem')
  const [nBranch, setNBranch] = useState<NHypothesis>('removal')

  return (
    <section aria-label="Bảng khám phá số liệu tương tác HTC-SCI-01B" className={SHELL_CLASS}>
      <div className="border-b border-white/10 px-6 py-5 md:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Activity className="h-3.5 w-3.5" />
              Bảng khám phá số liệu trực tiếp · HTC-SCI-01B
            </p>
            <h3 className="mt-1 text-xl font-bold text-white">
              Thứ hạng hóa chất keo tụ &amp; cân bằng kiềm – thất thoát bông
            </h3>
          </div>
          <div className="inline-flex rounded-xl bg-white/10 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => setTab('chem')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'chem' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <FlaskConical className="h-4 w-4" />
              Thứ hạng hóa chất
            </button>
            <button
              type="button"
              onClick={() => setTab('alk')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'alk' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Droplets className="h-4 w-4" />
              Kiềm &amp; thất thoát bông
            </button>
          </div>
        </div>
      </div>

      {tab === 'chem' ? (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-white/15 bg-white/5 p-1">
              {(['removal', 'conversion'] as NHypothesis[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setNBranch(k)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                    nBranch === k ? 'bg-emerald-500 text-white shadow' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  {N_BRANCH[k].label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-300">
              <span className="font-mono text-cyan-200">500</span> bộ tham số · CO₂ cố định · PAC{' '}
              <span className="font-mono text-cyan-200">10 mg/L</span> so với FeCl₃{' '}
              <span className="font-mono text-cyan-200">160 mg/L</span>
            </p>
          </div>

          <div className="grid gap-4">
            {CHEM_STEPS.map((step, index) => {
              const pacVal = step.pac[nBranch]
              const feVal = step.fe[nBranch]
              const prev = index > 0 ? CHEM_STEPS[index - 1] : null
              const flipped = prev !== null && feVal > pacVal && prev.fe[nBranch] <= prev.pac[nBranch]

              return (
                <div
                  key={step.key}
                  className={`rounded-xl border p-4 md:p-5 ${
                    flipped ? 'border-amber-300/40 bg-amber-500/10' : 'border-white/10 bg-white/5'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-200">{step.label}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">{step.detail}</p>
                    </div>
                    {flipped ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Đảo chiều: FeCl₃ vượt PAC
                      </span>
                    ) : (
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-slate-200">
                        {feVal > pacVal ? 'FeCl₃ nhiều hơn' : 'PAC nhiều hơn'}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 grid gap-3 text-sm">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                        <span className="whitespace-nowrap">PAC 10 mg/L</span>
                        <span className="whitespace-nowrap font-mono">
                          {fmtVi(pacVal, 0)} bộ đạt ({((pacVal / 500) * 100).toFixed(1).replace('.', ',')}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                        <div
                          className="h-2.5 rounded-full bg-cyan-400 transition-all duration-300"
                          style={{ width: barWidth(pacVal, 500) }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                        <span className="whitespace-nowrap">FeCl₃ 160 mg/L</span>
                        <span className="whitespace-nowrap font-mono">
                          {fmtVi(feVal, 0)} bộ đạt ({((feVal / 500) * 100).toFixed(1).replace('.', ',')}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                        <div
                          className="h-2.5 rounded-full bg-violet-400 transition-all duration-300"
                          style={{ width: barWidth(feVal, 500) }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              {nBranch === 'conversion' ? (
                <>
                  <strong className="text-white">Điểm đảo chiều:</strong>{' '}
                  <span className="font-mono text-amber-200">265</span> cặp chuyển từ nhóm “chỉ PAC đạt” sang nhóm “chỉ
                  FeCl₃ đạt” ở nhánh chuyển hóa N khi đổi kép log K + HFO (0,20 → 0,50). Thứ hạng{' '}
                  <span className="font-mono text-amber-200">151</span> so với{' '}
                  <span className="font-mono text-amber-200">398</span> đảo hoàn toàn so với bước lọc trước đó.
                </>
              ) : (
                <>
                  <strong className="text-white">Điểm đảo chiều:</strong> ở nhánh tách N, sau khi đổi kép log K + HFO
                  (0,20 → 0,50) FeCl₃ vượt lên <span className="font-mono text-amber-200">398</span> bộ so với{' '}
                  <span className="font-mono text-amber-200">151</span> bộ của PAC; còn ở nhánh chuyển hóa N,{' '}
                  <span className="font-mono text-amber-200">265</span> cặp tham số đổi chiều từ “chỉ PAC đạt” sang
                  “chỉ FeCl₃ đạt”.
                </>
              )}
            </span>
          </div>
        </div>
      ) : (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300">
                PAC B = 83,3%
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-300">
                giả định cũ: 50%
              </span>
            </div>
            <p className="text-xs text-slate-300">Tiêu thụ kiềm dư theo tải N · đơn vị mg CaCO₃/L</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {ALK.map((row) => {
              const drop = row.at50 - row.at83
              return (
                <div key={row.key} className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                      Kiềm dư tại tải {row.load}
                    </p>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-cyan-200">
                      chênh {fmtVi(drop)} mg CaCO₃/L
                    </span>
                  </div>
                  <div className="mt-3 grid gap-3 text-sm">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                        <span className="whitespace-nowrap">Ở 50%</span>
                        <span className="whitespace-nowrap font-mono">{fmtVi(row.at50)} mg CaCO₃/L</span>
                      </div>
                      <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                        <div
                          className="h-2.5 rounded-full bg-slate-300 transition-all duration-300"
                          style={{ width: barWidth(row.at50, 100) }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                        <span className="whitespace-nowrap">Ở 83,3% (PAC B)</span>
                        <span className="whitespace-nowrap font-mono">{fmtVi(row.at83)} mg CaCO₃/L</span>
                      </div>
                      <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                        <div
                          className="h-2.5 rounded-full bg-emerald-400 transition-all duration-300"
                          style={{ width: barWidth(row.at83, 100) }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Thất thoát bông P ở {FLOC.tempC} °C
                </p>
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                  mất {FLOC.lossPct}% bông → TP tăng
                </span>
              </div>
              <div className="mt-3 grid gap-3 text-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">TP không thất thoát</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(FLOC.tpBefore, 3)} mg P/L</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-cyan-400 transition-all duration-300"
                      style={{ width: barWidth(FLOC.tpBefore, 2.1) }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">TP khi mất {FLOC.lossPct}% bông P</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(FLOC.tpAfter, 3)} mg P/L</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-amber-400 transition-all duration-300"
                      style={{ width: barWidth(FLOC.tpAfter, 2.1) }}
                    />
                  </div>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Chỉ <span className="font-mono text-slate-100">5%</span> bông P trôi theo nước đã đủ đẩy TP từ{' '}
                <span className="font-mono text-slate-100">{fmtVi(FLOC.tpBefore, 3)}</span> lên{' '}
                <span className="font-mono text-amber-200">{fmtVi(FLOC.tpAfter, 3)} mg P/L</span>.
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Sai số cân bằng điện tích cực đại
              </p>
              <p className="mt-1.5 text-3xl font-bold text-emerald-300">0,03421%</p>
              <div className="mt-3 h-2.5 rounded-full bg-white/10">
                <div
                  className="h-2.5 rounded-full bg-emerald-400 transition-all duration-300"
                  style={{ width: barWidth(FLOC.chargeErrorPct, 0.1) }}
                />
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                Đo trên <span className="font-mono text-slate-100">{fmtVi(FLOC.chargeBatches, 0)}</span> mẻ nền; thanh
                chiếu thang 0,1%. Sai số dưới 0,035% được xem là đủ chặt để tin các cân bằng hóa học trong mô hình.
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-300">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono">
                  n = {fmtVi(FLOC.chargeBatches, 0)} mẻ nền
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono">max |Δ| = 0,03421%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 01C — Quy ước W vs X & lưới / cửa vào                               */
/* ------------------------------------------------------------------ */

type FlowCase = 'grid' | 'gate'

const FLOW: Record<
  FlowCase,
  {
    label: string
    max: number
    wLabel: string
    xLabel: string
    w: number
    x: number
    wText: string
    xText: string
    extraTitle: string
    extraText: string
    note: string
  }
> = {
  grid: {
    label: 'G1–L3 (lưới nền)',
    max: 100,
    wLabel: 'Thu hồi theo quy ước W',
    xLabel: 'Thu hồi theo quy ước X',
    w: 97.64,
    x: 99.49,
    wText: '97,64%',
    xText: '99,49%',
    extraTitle: 't_TB / T',
    extraText: '0,950 → 1,014',
    note: 'Trên lưới nền G1–L3, đổi quy ước từ W sang X nâng thu hồi từ 97,64% lên 99,49% và kéo t_TB/T từ 0,950 vượt lên 1,014 — quá ngưỡng 1,0 chỉ xuất hiện dưới quy ước X.',
  },
  gate: {
    label: 'R8–L3 (cửa 0,50 m)',
    max: 1,
    wLabel: 'Giá trị quy ước W',
    xLabel: 'Giá trị quy ước X',
    w: 0.4996,
    x: 0.5003,
    wText: '0,4996',
    xText: '0,5003',
    extraTitle: 'Vách chiếm chỗ',
    extraText: '4,97 m³',
    note: 'Khi mở cửa 0,50 m (R8–L3), hai quy ước gần như trùng nhau: W = 0,4996 so với X = 0,5003; phần vách chiếm 4,97 m³ giải thích phần lệch còn lại.',
  },
}

const GRID_LEVELS = [
  { key: 'L1', value: 0.2576 },
  { key: 'L2', value: 0.3209 },
  { key: 'L3', value: 0.2905 },
  { key: 'L4', value: 0.3088 },
]

const PULSE = { mean: 0.2999, band: 0.0217 }

function Wwtp01cPanel() {
  const [tab, setTab] = useState<'conv' | 'grid'>('conv')
  const [flowCase, setFlowCase] = useState<FlowCase>('grid')

  const f = FLOW[flowCase]

  return (
    <section aria-label="Bảng khám phá số liệu tương tác HTC-SCI-01C" className={SHELL_CLASS}>
      <div className="border-b border-white/10 px-6 py-5 md:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Activity className="h-3.5 w-3.5" />
              Bảng khám phá số liệu trực tiếp · HTC-SCI-01C
            </p>
            <h3 className="mt-1 text-xl font-bold text-white">
              Quy ước thể tích W vs X &amp; lưới chắn – cửa vào DN150
            </h3>
          </div>
          <div className="inline-flex rounded-xl bg-white/10 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => setTab('conv')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'conv' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
              Quy ước W vs X
            </button>
            <button
              type="button"
              onClick={() => setTab('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Wind className="h-4 w-4" />
              Lưới &amp; cửa vào
            </button>
          </div>
        </div>
      </div>

      {tab === 'conv' ? (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl border border-white/15 bg-white/5 p-1">
              {(['grid', 'gate'] as FlowCase[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFlowCase(k)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    flowCase === k ? 'bg-cyan-500 text-white shadow' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  {FLOW[k].label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-300">
              Thời gian lưu thủy lực <span className="font-mono text-cyan-200">T ≈ 139 phút</span>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">{f.wLabel}</p>
              <p className="mt-1.5 text-2xl font-bold text-white">{f.wText}</p>
              <div className="mt-2 h-2.5 rounded-full bg-white/10">
                <div
                  className="h-2.5 rounded-full bg-sky-400 transition-all duration-300"
                  style={{ width: barWidth(f.w, f.max) }}
                />
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">{f.xLabel}</p>
              <p className="mt-1.5 text-2xl font-bold text-cyan-300">{f.xText}</p>
              <div className="mt-2 h-2.5 rounded-full bg-white/10">
                <div
                  className="h-2.5 rounded-full bg-cyan-300 transition-all duration-300"
                  style={{ width: barWidth(f.x, f.max) }}
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-xs text-slate-300">
              {f.extraTitle}: <span className="font-mono text-white">{f.extraText}</span>
            </p>
            <p className="text-xs text-slate-300">
              Thời gian lưu <span className="font-mono text-white">T ≈ 139 phút</span> giữ nguyên ở cả hai quy ước
            </p>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-slate-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>{f.note}</span>
          </div>
        </div>
      ) : (
        <div className="p-6 md:p-7">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-300">
                  <BarChart3 className="h-3.5 w-3.5" />
                  Bốn cấp lưới G1
                </p>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-cyan-200">L1–L4</span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 text-sm">
                {GRID_LEVELS.map((level) => (
                  <div key={level.key}>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                      <span className="whitespace-nowrap">G1–{level.key}</span>
                      <span className="whitespace-nowrap font-mono">{fmtVi(level.value, 4)}</span>
                    </div>
                    <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                      <div
                        className="h-2.5 rounded-full bg-cyan-400 transition-all duration-300"
                        style={{ width: barWidth(level.value, 0.35) }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Bốn mốc xung · lưới G1–L3
                </p>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                  TB {fmtVi(PULSE.mean, 4)}
                </span>
              </div>

              <div className="relative mt-6 h-3 rounded-full bg-white/10">
                <div
                  className="absolute top-0 h-3 rounded-full bg-cyan-400/30"
                  style={{
                    left: barWidth(PULSE.mean - PULSE.band, 0.35),
                    width: `${((2 * PULSE.band) / 0.35) * 100}%`,
                  }}
                />
                <div
                  className="absolute top-[-4px] h-[20px] w-1 rounded-full bg-cyan-100"
                  style={{ left: barWidth(PULSE.mean, 0.35) }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-mono">{fmtVi(PULSE.mean - PULSE.band, 4)}</span>
                <span className="font-mono">{fmtVi(PULSE.mean + PULSE.band, 4)}</span>
              </div>

              <div className="mt-4 grid gap-2 text-xs text-slate-200 sm:grid-cols-2">
                <div className="rounded-lg bg-white/5 px-3 py-2">
                  <p className="text-[11px] text-slate-400">Trung bình 4 mốc xung</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-white">{fmtVi(PULSE.mean, 4)}</p>
                </div>
                <div className="rounded-lg bg-white/5 px-3 py-2">
                  <p className="text-[11px] text-slate-400">Dải biến động</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-amber-200">±{fmtVi(PULSE.band, 4)}</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Dải <span className="font-mono text-amber-200">±{fmtVi(PULSE.band, 4)}</span> chỉ áp dụng riêng cho lưới
                G1–L3; không dùng để bảo chứng cho biến thể cửa R8–L3. Thanh chiếu thang 0,35.
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Cửa vào DN150 trên nhánh L2 · đổi đồng thời gộp tâm khối &amp; tiết diện
              </p>
              <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                hai chỉ tiêu biến động ngược chiều
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                  <span className="whitespace-nowrap">Thời gian sớm</span>
                  <span className="whitespace-nowrap font-mono text-rose-200">−46,64%</span>
                </div>
                <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                  <div
                    className="h-2.5 rounded-full bg-rose-400 transition-all duration-300"
                    style={{ width: barWidth(46.64, 100) }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                  <span className="whitespace-nowrap">Chỉ số phân tán</span>
                  <span className="whitespace-nowrap font-mono text-amber-200">+93,42%</span>
                </div>
                <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                  <div
                    className="h-2.5 rounded-full bg-amber-400 transition-all duration-300"
                    style={{ width: barWidth(93.42, 100) }}
                  />
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-300">
              Khi cửa DN150 trên L2 gộp đổi tâm khối và tiết diện cùng lúc, thời gian sớm rút ngắn{' '}
              <span className="font-mono text-rose-200">46,64%</span> nhưng chỉ số phân tán tăng tới{' '}
              <span className="font-mono text-amber-200">93,42%</span> — lợi về tiến độ dòng bị trả giá bằng mức phân tán
              mạnh hơn, nên phải báo cáo cặp chỉ tiêu này cùng nhau.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}

export default function Bo01WwtpInteractivePanel({ mode }: Bo01WwtpInteractivePanelProps) {
  if (mode === 'wwtp-01a') return <Wwtp01aPanel />
  if (mode === 'wwtp-01b') return <Wwtp01bPanel />
  return <Wwtp01cPanel />
}

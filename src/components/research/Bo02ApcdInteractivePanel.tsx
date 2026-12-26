'use client'

import { useState } from 'react'
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Droplets,
  Fan,
  FlaskConical,
  Gauge,
  Layers,
  Scale,
  Sliders,
  Wind,
  Zap,
} from 'lucide-react'

type Bo02Mode = 'apcd-02a' | 'apcd-02b' | 'apcd-02c'

export interface Bo02ApcdInteractivePanelProps {
  mode: Bo02Mode
}

const fmtVi = (n: number, digits = 2) =>
  n.toLocaleString('vi-VN', { minimumFractionDigits: digits, maximumFractionDigits: digits })

const signed = (n: number, digits = 2) =>
  `${n < 0 ? '−' : '+'}${Math.abs(n).toLocaleString('vi-VN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`

const barWidth = (value: number, max: number) => `${Math.max((value / max) * 100, 2)}%`

const SHELL_CLASS =
  'my-10 overflow-hidden rounded-2xl border border-cyan-200 bg-gradient-to-br from-slate-900 via-slate-900 to-accent-900 text-white shadow-xl'

/* ------------------------------------------------------------------ */
/* 02A — Mặt đo & phun nước · hạt 10 µm                                */
/* ------------------------------------------------------------------ */

type SprayCase = 'dry' | 'continue' | 'stop'

const SPRAY: Record<
  SprayCase,
  {
    label: string
    headline: string
    shiftText: string
    pressures?: { first: number; second: number }
    water?: { grams: number; pct: number }
  }
> = {
  dry: {
    label: 'Khô (P3)',
    headline: 'Chênh gốc giữa hai mặt đo: 133,98 Pa (794,02 so với 928,00 Pa)',
    shiftText: 'Mốc so sánh',
    pressures: { first: 794.02, second: 928.0 },
  },
  continue: {
    label: 'Phun tiếp 1–2 s',
    headline: 'Áp suất hai mặt đo tăng thêm +17,33 Pa so với ca khô (811,24 so với 945,21 Pa)',
    shiftText: '+17,33 Pa',
    pressures: { first: 811.24, second: 945.21 },
  },
  stop: {
    label: 'Ngắt phun 1–2 s',
    headline: 'Áp suất hai mặt đo tăng thêm +8,64 Pa so với ca khô',
    shiftText: '+8,64 Pa',
    water: { grams: 331.35, pct: 56.72 },
  },
}

const DROPLET = [
  { key: 'LRR', captured: 56.04, pending: 11.88 },
  { key: 'SSG', captured: 55.5, pending: 11.78 },
]

function Apcd02aPanel() {
  const [tab, setTab] = useState<'spray' | 'droplet'>('spray')
  const [sprayCase, setSprayCase] = useState<SprayCase>('dry')

  const s = SPRAY[sprayCase]

  return (
    <section aria-label="Bảng khám phá số liệu tương tác HTC-SCI-02A" className={SHELL_CLASS}>
      <div className="border-b border-white/10 px-6 py-5 md:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Activity className="h-3.5 w-3.5" />
              Bảng khám phá số liệu trực tiếp · HTC-SCI-02A
            </p>
            <h3 className="mt-1 text-xl font-bold text-white">
              Mặt đo áp suất, phun nước &amp; quỹ đạo hạt 10 µm
            </h3>
          </div>
          <div className="inline-flex rounded-xl bg-white/10 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => setTab('spray')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'spray' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Droplets className="h-4 w-4" />
              Mặt đo &amp; phun nước
            </button>
            <button
              type="button"
              onClick={() => setTab('droplet')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'droplet' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Gauge className="h-4 w-4" />
              Hạt 10 µm
            </button>
          </div>
        </div>
      </div>

      {tab === 'spray' ? (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl border border-white/15 bg-white/5 p-1">
              {(['dry', 'continue', 'stop'] as SprayCase[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSprayCase(k)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    sprayCase === k ? 'bg-emerald-500 text-white shadow' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  {SPRAY[k].label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-300">
              Chênh gốc ca khô: <span className="font-mono text-cyan-200">133,98 Pa</span>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">Dịch chuyển so với ca khô</p>
              <p className="mt-1.5 text-2xl font-bold text-white">{s.shiftText}</p>
              <p className="mt-2 text-[11px] text-slate-400">Cùng cặp mặt đo, chỉ đổi chế độ phun</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">Chênh áp gốc (ca khô)</p>
              <p className="mt-1.5 text-2xl font-bold text-cyan-300">133,98 Pa</p>
              <p className="mt-2 text-[11px] text-slate-400">Tính từ số gốc (794,02 và 928,00 Pa sau làm tròn)</p>
            </div>
            {s.water ? (
              <div className="rounded-xl border border-amber-300/30 bg-amber-500/10 p-4">
                <p className="text-xs text-amber-100">Nước di động còn lại trong tháp sau 2 s</p>
                <p className="mt-1.5 text-2xl font-bold text-amber-200">
                  {fmtVi(s.water.grams)} <span className="text-sm font-semibold">g</span>
                </p>
                <p className="mt-2 text-[11px] text-amber-100/80">
                  còn {fmtVi(s.water.pct)}% lượng nước di động
                </p>
              </div>
            ) : null}
          </div>

          {s.pressures ? (
            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-300">
                  <Wind className="h-3.5 w-3.5" />
                  Áp suất tại hai mặt đo
                </p>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-slate-200">
                  {s.label}
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">Mặt đo 1</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(s.pressures.first)} Pa</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-sky-400 transition-all duration-300"
                      style={{ width: barWidth(s.pressures.first, 1000) }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">Mặt đo 2</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(s.pressures.second)} Pa</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-cyan-300 transition-all duration-300"
                      style={{ width: barWidth(s.pressures.second, 1000) }}
                    />
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-slate-300">{s.headline}. Thanh chiếu thang 1.000 Pa.</p>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Nước di động trong tháp sau 2 s ngắt phun
                </p>
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                  {fmtVi(s.water?.grams ?? 0)} g · {fmtVi(s.water?.pct ?? 0)}%
                </span>
              </div>
              <div className="mt-4 h-2.5 rounded-full bg-white/10">
                <div
                  className="h-2.5 rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: barWidth(s.water?.pct ?? 0, 100) }}
                />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {s.headline}. Ngắt phun không làm mất nước ngay: sau 2 s vẫn còn{' '}
                <span className="font-mono text-amber-200">{fmtVi(s.water?.grams ?? 0)} g</span>, tức{' '}
                <span className="font-mono text-amber-200">{fmtVi(s.water?.pct ?? 0)}%</span> nước di động ban đầu lưu
                lại trong tháp.
              </p>
            </div>
          )}

          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-slate-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Mọi so sánh phải nêu rõ ca tham chiếu: chênh gốc <span className="font-mono">133,98 Pa</span> là của ca
              khô, còn phun tiếp hay ngắt phun chỉ dịch chuyển thêm vài chục Pa trên cùng cặp mặt đo.
            </span>
          </div>
        </div>
      ) : (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              Hạt bụi 10 µm · phần đã thu và phần chưa kết thúc hành trình
            </p>
            <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
              chưa kết thúc — chỉ nêu khoảng
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {DROPLET.map((d) => {
              const upper = d.captured + d.pending
              return (
                <div key={d.key} className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-200">Mô hình {d.key}</p>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-mono font-bold text-cyan-200">
                      {fmtVi(d.captured)}–{fmtVi(upper)}%
                    </span>
                  </div>

                  <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-3 bg-cyan-400 transition-all duration-300"
                      style={{ width: `${d.captured}%` }}
                    />
                    <div
                      className="h-3 bg-amber-400/60 transition-all duration-300"
                      style={{ width: `${d.pending}%` }}
                    />
                  </div>

                  <div className="mt-3 grid gap-1.5 text-xs text-slate-200">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-cyan-400" /> Đã thu
                      </span>
                      <span className="font-mono">{fmtVi(d.captured)}%</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-amber-400/70" /> Chưa kết thúc
                      </span>
                      <span className="font-mono">{fmtVi(d.pending)}%</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-1.5">
                      <span>Cận trên nếu phần chưa kết thúc thu hết</span>
                      <span className="font-mono text-cyan-200">{fmtVi(upper)}%</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Cả hai mô hình đều còn hạt <strong className="text-white">chưa kết thúc</strong> hành trình: LRR thu{' '}
              <span className="font-mono text-amber-200">56,04%</span> và còn{' '}
              <span className="font-mono text-amber-200">11,88%</span> treo (khoảng 56,04–67,92%); SSG thu{' '}
              <span className="font-mono text-amber-200">55,50%</span> và còn{' '}
              <span className="font-mono text-amber-200">11,78%</span> treo (khoảng 55,50–67,28%). Không suy hiệu suất
              toàn tuyến và cũng không suy điểm làm việc của quạt từ khoảng này.
            </span>
          </div>
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 02B — Hai tải SO₂ độc lập · VOC 90% & đột phá t₅                     */
/* ------------------------------------------------------------------ */

type So2Case = 'low' | 'high'

const SO2: Record<
  So2Case,
  {
    label: string
    hint: string
    makeup?: { before: number; after: number }
    sulfate: { before: number; after: number }
  }
> = {
  low: {
    label: '75 mg/m³ khô (cơ sở)',
    hint: 'Ca cơ sở · xả tuần giảm nước bù',
    makeup: { before: 35.18, after: 13.48 },
    sulfate: { before: 0.7, after: 6.54 },
  },
  high: {
    label: '250 mg/m³ khô (ca độc lập K4)',
    hint: 'Ca độc lập K4 · 25 °C · chỉ báo sulfate',
    sulfate: { before: 2.33, after: 21.79 },
  },
}

const HEAT = [
  { key: 'rto', label: 'Direct RTO', value: 4656 },
  { key: 'wheel', label: 'Wheel + RTO thu nhiệt', value: 651 },
]

const T5_ERRORS = [950.8, 58.5, 31.2]

const V12 = { predicted: 167, measured: 274, deviation: 107 }

function Apcd02bPanel() {
  const [tab, setTab] = useState<'so2' | 'voc'>('so2')
  const [so2Case, setSo2Case] = useState<So2Case>('low')

  const s = SO2[so2Case]

  return (
    <section aria-label="Bảng khám phá số liệu tương tác HTC-SCI-02B" className={SHELL_CLASS}>
      <div className="border-b border-white/10 px-6 py-5 md:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Activity className="h-3.5 w-3.5" />
              Bảng khám phá số liệu trực tiếp · HTC-SCI-02B
            </p>
            <h3 className="mt-1 text-xl font-bold text-white">
              Hai tải SO₂ độc lập &amp; VOC 90% — nhu cầu nhiệt, đột phá t₅
            </h3>
          </div>
          <div className="inline-flex rounded-xl bg-white/10 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => setTab('so2')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'so2' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <FlaskConical className="h-4 w-4" />
              Hai tải SO₂
            </button>
            <button
              type="button"
              onClick={() => setTab('voc')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'voc' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Zap className="h-4 w-4" />
              VOC 90% &amp; đột phá t₅
            </button>
          </div>
        </div>
      </div>

      {tab === 'so2' ? (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl border border-white/15 bg-white/5 p-1">
              {(['low', 'high'] as So2Case[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSo2Case(k)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    so2Case === k ? 'bg-emerald-500 text-white shadow' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  {SO2[k].label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-300">{s.hint}</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {s.makeup ? (
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                    Nước bù theo tuần ở tải 75 mg/m³ khô
                  </p>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                    xả tuần giảm nước bù
                  </span>
                </div>
                <div className="mt-3 grid gap-3 text-sm">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                      <span className="whitespace-nowrap">Trước</span>
                      <span className="whitespace-nowrap font-mono">{fmtVi(s.makeup.before)} m³/tuần</span>
                    </div>
                    <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                      <div
                        className="h-2.5 rounded-full bg-slate-300 transition-all duration-300"
                        style={{ width: barWidth(s.makeup.before, 40) }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                      <span className="whitespace-nowrap">Sau</span>
                      <span className="whitespace-nowrap font-mono">{fmtVi(s.makeup.after)} m³/tuần</span>
                    </div>
                    <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                      <div
                        className="h-2.5 rounded-full bg-emerald-400 transition-all duration-300"
                        style={{ width: barWidth(s.makeup.after, 40) }}
                      />
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  Giảm nước bù tuần từ <span className="font-mono text-slate-100">{fmtVi(s.makeup.before)}</span> xuống{' '}
                  <span className="font-mono text-emerald-300">{fmtVi(s.makeup.after)} m³/tuần</span>. Thanh chiếu
                  thang 40 m³/tuần.
                </p>
              </div>
            ) : null}

            <div
              className={`rounded-xl border border-white/10 bg-white/5 p-4 md:p-5 ${s.makeup ? '' : 'lg:col-span-2'}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Sulfate trong nước tuần hoàn
                </p>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-cyan-200">
                  mmol/L
                </span>
              </div>
              <div className="mt-3 grid gap-3 text-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">Trước</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(s.sulfate.before)} mmol/L</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-slate-300 transition-all duration-300"
                      style={{ width: barWidth(s.sulfate.before, 25) }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">Sau</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(s.sulfate.after)} mmol/L</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-amber-400 transition-all duration-300"
                      style={{ width: barWidth(s.sulfate.after, 25) }}
                    />
                  </div>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Sulfate tăng từ <span className="font-mono text-slate-100">{fmtVi(s.sulfate.before)}</span> lên{' '}
                <span className="font-mono text-amber-200">{fmtVi(s.sulfate.after)} mmol/L</span>
                {so2Case === 'high' ? ' ở ca độc lập K4, 25 °C.' : ' ở ca cơ sở 75 mg/m³ khô.'} Thanh chiếu thang 25
                mmol/L.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-slate-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Hai tải <span className="font-mono">75</span> và <span className="font-mono">250 mg/m³ khô</span> là hai lần
              chạy độc lập: chỉ so sánh trong cùng tải, không ngoại suy tuyến tính giữa hai mức; ca 250 mg/m³ còn khoá
              riêng ở điều kiện K4, 25 °C.
            </span>
          </div>
        </div>
      ) : (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
              Mốc xử lý VOC 90% · nhu cầu nhiệt và sai số dự báo thời gian đột phá t₅
            </p>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
              thu hồi nhiệt bằng bánh xe
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Nhu cầu nhiệt theo năm
              </p>
              <div className="mt-3 grid gap-3 text-sm">
                {HEAT.map((h) => (
                  <div key={h.key}>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                      <span className="whitespace-nowrap">{h.label}</span>
                      <span className="whitespace-nowrap font-mono">{fmtVi(h.value, 0)} GJ/năm</span>
                    </div>
                    <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                      <div
                        className={`h-2.5 rounded-full transition-all duration-300 ${
                          h.key === 'rto' ? 'bg-rose-400' : 'bg-emerald-400'
                        }`}
                        style={{ width: barWidth(h.value, 4656) }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Direct RTO cần <span className="font-mono text-rose-200">4.656 GJ/năm</span>; bánh xe hấp phụ quay kèm RTO
                thu nhiệt chỉ còn <span className="font-mono text-emerald-300">651 GJ/năm</span> cho cùng mốc VOC 90%.
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-300">
                <BarChart3 className="h-3.5 w-3.5" />
                Sai số dự báo t₅ qua các ca
              </p>
              <div className="mt-3 grid gap-3 text-sm">
                {T5_ERRORS.map((value, index) => (
                  <div key={value}>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                      <span className="whitespace-nowrap">Mốc {index + 1}</span>
                      <span className="whitespace-nowrap font-mono">{fmtVi(value, 1)} phút</span>
                    </div>
                    <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                      <div
                        className="h-2.5 rounded-full bg-amber-400 transition-all duration-300"
                        style={{ width: barWidth(value, 1000) }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                Sai số dự báo t₅ trên 4 ca giảm rất mạnh:{' '}
                <span className="font-mono text-slate-100">950,8 → 58,5 → 31,2 phút</span>. Thanh chiếu thang 1.000
                phút.
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Ca V12 · dự báo so với thực đo
              </p>
              <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                lệch {fmtVi(V12.deviation, 0)} phút
              </span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 text-sm">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                  <span className="whitespace-nowrap">Dự báo</span>
                  <span className="whitespace-nowrap font-mono">{fmtVi(V12.predicted, 0)} phút</span>
                </div>
                <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                  <div
                    className="h-2.5 rounded-full bg-sky-400 transition-all duration-300"
                    style={{ width: barWidth(V12.predicted, 300) }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                  <span className="whitespace-nowrap">Thực đo</span>
                  <span className="whitespace-nowrap font-mono">{fmtVi(V12.measured, 0)} phút</span>
                </div>
                <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                  <div
                    className="h-2.5 rounded-full bg-amber-400 transition-all duration-300"
                    style={{ width: barWidth(V12.measured, 300) }}
                  />
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              Ca V12 lệch <span className="font-mono text-amber-200">{fmtVi(V12.deviation, 0)} phút</span> (dự báo{' '}
              <span className="font-mono">167</span> so với thực đo <span className="font-mono">274</span> phút). Đây là
              sai số của <strong className="text-white">một ca</strong>, không được diễn giải thành chu kỳ thay than.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 02C — H1 vs H2 & cận dưới đo · NPV theo hiệu suất quạt               */
/* ------------------------------------------------------------------ */

type AirGrid = 'coarse' | 'fine'

const COARSE = { elements: 7380, totalDrop: 2.8, headDrop: 30.0 }
const FINE = {
  elements: 23652,
  points: 27,
  plan: '719',
  limit: 2.7,
  cases: [
    { key: 'H1', value: 2.819, lower: 2.6547 },
    { key: 'H2', value: 2.762, lower: 2.6 },
  ],
}

type EffKey = 'e50' | 'e55'

const NPV_VARIANTS: { key: string; e50: number; e55: number }[] = [
  { key: 'H1-575', e50: -2.81, e55: 4.19 },
  { key: 'H2-647', e50: -3.57, e55: 3.49 },
  { key: 'H1-719', e50: -8.06, e55: -0.58 },
  { key: 'H2-719', e50: -8.11, e55: -0.63 },
]

const ECON = { capexMillionVnd: 10, hoursPerYear: 4000, paybackYears: 9.34 }

function Apcd02cPanel() {
  const [tab, setTab] = useState<'air' | 'npv'>('air')
  const [grid, setGrid] = useState<AirGrid>('coarse')
  const [eff, setEff] = useState<EffKey>('e50')

  const positiveCount = NPV_VARIANTS.filter((v) => v[eff] > 0).length
  const medianValue = NPV_VARIANTS[0][eff]

  return (
    <section aria-label="Bảng khám phá số liệu tương tác HTC-SCI-02C" className={SHELL_CLASS}>
      <div className="border-b border-white/10 px-6 py-5 md:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Activity className="h-3.5 w-3.5" />
              Bảng khám phá số liệu trực tiếp · HTC-SCI-02C
            </p>
            <h3 className="mt-1 text-xl font-bold text-white">
              Lưu lượng H1 vs H2, cận dưới đo &amp; NPV theo hiệu suất quạt
            </h3>
          </div>
          <div className="inline-flex rounded-xl bg-white/10 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => setTab('air')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'air' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
              H1 vs H2 &amp; cận dưới
            </button>
            <button
              type="button"
              onClick={() => setTab('npv')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'npv' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Fan className="h-4 w-4" />
              NPV theo hiệu suất quạt
            </button>
          </div>
        </div>
      </div>

      {tab === 'air' ? (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl border border-white/15 bg-white/5 p-1">
              {(['coarse', 'fine'] as AirGrid[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setGrid(k)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    grid === k ? 'bg-cyan-500 text-white shadow' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  {k === 'coarse' ? 'Lưới 7.380 ô (chênh vùng)' : 'Lưới 23.652 ô (27 điểm đo)'}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-300">
              Ngưỡng khí sạch đẳng nhiệt: <span className="font-mono text-cyan-200">2,70 m³/s</span>
            </p>
          </div>

          {grid === 'coarse' ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Chênh lệch lưu lượng trên lưới 7.380 ô
                </p>
                <div className="mt-3 grid gap-3 text-sm">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                      <span className="whitespace-nowrap">Tổng lưu lượng</span>
                      <span className="whitespace-nowrap font-mono text-emerald-300">giảm {fmtVi(COARSE.totalDrop, 1)}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                      <div
                        className="h-2.5 rounded-full bg-emerald-400 transition-all duration-300"
                        style={{ width: barWidth(COARSE.totalDrop, 35) }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                      <span className="whitespace-nowrap">Vùng đầu</span>
                      <span className="whitespace-nowrap font-mono text-amber-200">giảm {fmtVi(COARSE.headDrop, 1)}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                      <div
                        className="h-2.5 rounded-full bg-amber-400 transition-all duration-300"
                        style={{ width: barWidth(COARSE.headDrop, 35) }}
                      />
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  Trên lưới <span className="font-mono">{fmtVi(COARSE.elements, 0)}</span> ô, tổng lưu lượng chỉ mất{' '}
                  <span className="font-mono text-emerald-300">{fmtVi(COARSE.totalDrop, 1)}%</span> nhưng riêng vùng đầu
                  mất <span className="font-mono text-amber-200">{fmtVi(COARSE.headDrop, 1)}%</span> — mức chênh vùng bị
                  che khuất nếu chỉ đọc tổng.
                </p>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>
                  Lưới thô không đủ để phán H1 hay H2: phải nâng lên lưới{' '}
                  <span className="font-mono text-amber-200">{fmtVi(FINE.elements, 0)} ô</span> với{' '}
                  <span className="font-mono text-amber-200">{FINE.points}</span> điểm đo mới có cận dưới đo để đối
                  chiếu ngưỡng 2,70 m³/s.
                </span>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Phương án {FINE.plan} · lưới {fmtVi(FINE.elements, 0)} ô · {FINE.points} điểm đo
                </p>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-slate-200">
                  thanh chiếu 3,0 m³/s · vạch trắng = 2,70 m³/s
                </span>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {FINE.cases.map((c) => (
                  <div key={c.key} className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-lg font-bold text-white">{c.key}</p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          c.lower < FINE.limit
                            ? 'bg-amber-400/20 text-amber-200'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        cận dưới {fmtVi(c.lower, 4)} &lt; {fmtVi(FINE.limit, 2)} m³/s
                      </span>
                    </div>

                    <div className="mt-3 grid gap-3 text-sm">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                          <span className="whitespace-nowrap">Giá trị trung tâm</span>
                          <span className="whitespace-nowrap font-mono">{fmtVi(c.value, 3)} m³/s</span>
                        </div>
                        <div className="relative mt-1.5 h-2.5 rounded-full bg-white/10">
                          <div
                            className="h-2.5 rounded-full bg-cyan-400 transition-all duration-300"
                            style={{ width: barWidth(c.value, 3) }}
                          />
                          <div
                            className="absolute top-[-3px] h-[16px] w-px bg-white/70"
                            style={{ left: `${(FINE.limit / 3) * 100}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                          <span className="whitespace-nowrap">Cận dưới đo</span>
                          <span className="whitespace-nowrap font-mono text-amber-200">{fmtVi(c.lower, 4)} m³/s</span>
                        </div>
                        <div className="relative mt-1.5 h-2.5 rounded-full bg-white/10">
                          <div
                            className="h-2.5 rounded-full bg-amber-400 transition-all duration-300"
                            style={{ width: barWidth(c.lower, 3) }}
                          />
                          <div
                            className="absolute top-[-3px] h-[16px] w-px bg-white/70"
                            style={{ left: `${(FINE.limit / 3) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-slate-300">
                Trên lưới <span className="font-mono">{fmtVi(FINE.elements, 0)}</span> ô với {FINE.points} điểm đo, H1 đạt{' '}
                <span className="font-mono text-slate-100">{fmtVi(FINE.cases[0].value, 3)} m³/s</span> (cận dưới{' '}
                <span className="font-mono text-amber-200">2,6547</span>) và H2 đạt{' '}
                <span className="font-mono text-slate-100">{fmtVi(FINE.cases[1].value, 3)} m³/s</span> (cận dưới{' '}
                <span className="font-mono text-amber-200">2,6000</span>): giá trị trung tâm nằm trên ngưỡng nhưng{' '}
                <strong className="text-white">cả hai cận dưới đo đều thấp hơn 2,70 m³/s</strong> — ngưỡng khí sạch đẳng
                nhiệt.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-white/15 bg-white/5 p-1">
              {(['e50', 'e55'] as EffKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setEff(k)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                    eff === k ? 'bg-emerald-500 text-white shadow' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  {k === 'e50' ? 'Hiệu suất 50%' : 'Hiệu suất 55%'}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-300">
              Vốn <span className="font-mono text-cyan-200">10 triệu VND</span> ·{' '}
              <span className="font-mono text-cyan-200">4.000 giờ/năm</span>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <Scale className="h-3.5 w-3.5" /> Vốn đầu tư
              </p>
              <p className="mt-1.5 text-2xl font-bold text-white">{ECON.capexMillionVnd} triệu VND</p>
              <p className="mt-2 text-[11px] text-slate-400">Thời gian vận hành {fmtVi(ECON.hoursPerYear, 0)} giờ/năm</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">Hoàn vốn đơn · H1-575</p>
              <p className="mt-1.5 text-2xl font-bold text-white">{fmtVi(ECON.paybackYears)} năm</p>
              <p className="mt-2 text-[11px] text-slate-400">Không chiết khấu</p>
            </div>
            <div
              className={`rounded-xl border p-4 ${
                eff === 'e50' ? 'border-rose-300/30 bg-rose-500/10' : 'border-emerald-300/30 bg-emerald-500/10'
              }`}
            >
              <p className="text-xs text-slate-200">NPV trung vị · {eff === 'e50' ? 'hiệu suất 50%' : 'hiệu suất 55%'}</p>
              <p
                className={`mt-1.5 text-2xl font-bold ${
                  eff === 'e50' ? 'text-rose-300' : 'text-emerald-300'
                }`}
              >
                {signed(medianValue)} <span className="text-sm font-semibold">triệu VND</span>
              </p>
              <p className="mt-2 text-[11px] text-slate-300">
                {positiveCount}/{NPV_VARIANTS.length} phương án dương
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                NPV theo hiệu suất quạt · thanh chiếu ±10 triệu VND
              </p>
              <div className="inline-flex items-center gap-3 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-400" /> âm
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> dương
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-4">
              {NPV_VARIANTS.map((v) => {
                const val = v[eff]
                const magnitude = Math.min((Math.abs(val) / 10) * 50, 50)
                return (
                  <div key={v.key}>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                      <span className="whitespace-nowrap font-semibold text-white">{v.key}</span>
                      <span
                        className={`whitespace-nowrap font-mono ${
                          val < 0 ? 'text-rose-300' : 'text-emerald-300'
                        }`}
                      >
                        {signed(val)} triệu VND
                      </span>
                    </div>
                    <div className="relative mt-1.5 h-2.5 rounded-full bg-white/10">
                      <div className="absolute left-1/2 top-[-3px] h-[16px] w-px bg-white/40" />
                      <div
                        className={`absolute top-0 h-2.5 rounded-full transition-all duration-300 ${
                          val < 0 ? 'bg-rose-400' : 'bg-emerald-400'
                        }`}
                        style={{
                          left: val < 0 ? `${50 - magnitude}%` : '50%',
                          width: `${Math.max(magnitude, 1.5)}%`,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-emerald-500/10 px-4 py-3 text-xs leading-relaxed text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>
              {eff === 'e50' ? (
                <>
                  Ở hiệu suất <strong className="text-white">50%</strong>, hoàn vốn đơn của H1-575 vẫn là{' '}
                  <span className="font-mono">9,34 năm</span> nhưng NPV trung vị lại{' '}
                  <span className="font-mono text-rose-200">−2,81 triệu VND</span> và cả{' '}
                  <span className="font-mono">4/4</span> phương án đều âm (−2,81 / −3,57 / −8,06 / −8,11). Thời gian hoàn
                  vốn đơn không chiết khấu không đủ để kết luận.
                </>
              ) : (
                <>
                  Nâng hiệu suất lên <strong className="text-white">55%</strong> mới đưa H1-575 (
                  <span className="font-mono text-emerald-200">+4,19</span>) và H2-647 (
                  <span className="font-mono text-emerald-200">+3,49</span>) sang dương; H1-719 (
                  <span className="font-mono text-rose-200">−0,58</span>) và H2-719 (
                  <span className="font-mono text-rose-200">−0,63</span>) vẫn âm. Kết luận NPV phụ thuộc trực tiếp vào
                  một tham số hiệu suất quạt chưa được đo.
                </>
              )}
            </span>
          </div>
        </div>
      )}
    </section>
  )
}

export default function Bo02ApcdInteractivePanel({ mode }: Bo02ApcdInteractivePanelProps) {
  if (mode === 'apcd-02a') return <Apcd02aPanel />
  if (mode === 'apcd-02b') return <Apcd02bPanel />
  return <Apcd02cPanel />
}

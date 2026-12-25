'use client'

import { useState } from 'react'
import { Activity, AlertTriangle, CheckCircle2, FlaskConical, Layers } from 'lucide-react'

type MeshKey = 'L2' | 'L3'
type YKey = '0.30' | '0.08' | '0.06'

const MESH_DATA: Record<
  MeshKey,
  {
    name: string
    elements: string
    nh4Cut: string
    kb2Nh4: number
    kb5Nh4: number
    kb2Bod: number
    kb5Bod: number
    kb2Do: string
    kb2DoNum: number
    kb2DoMeta: string
    kb5Do: string
    kb5DoNum: number
    kb5DoMeta: string
    betterDo: 'KB2' | 'KB5'
    note: string
    dx01Diff: string
    s2Rms: string
  }
> = {
  L2: {
    name: 'Lưới trung bình L2',
    elements: '2.190 phần tử · Bước HD TB 0,757 s',
    nh4Cut: '−85,20%',
    kb2Nh4: 0.075051,
    kb5Nh4: 0.011104,
    kb2Bod: 0.431647,
    kb5Bod: 0.030337,
    kb2Do: '−0,013253 mg/L',
    kb2DoNum: 0.013253,
    kb2DoMeta: 'h27 · ô 1568',
    kb5Do: '−0,015099 mg/L',
    kb5DoNum: 0.015099,
    kb5DoMeta: 'h27 · ô 1548',
    betterDo: 'KB2',
    note: 'Trên lưới L2, cực tiểu ΔDO toàn miền của KB2 giảm ít hơn KB5 (KB5 giảm sâu hơn 0,001846 mg/L dù đỉnh ΔNH₄ giảm 85,20%).',
    dx01Diff: '−0,002569 mg/L (97/97 giờ âm)',
    s2Rms: '0,000400 mg/L (12 giờ đảo dấu L2 ↔ L3)',
  },
  L3: {
    name: 'Lưới mịn L3',
    elements: '3.684 phần tử · Bước HD TB 0,587 s',
    nh4Cut: '−90,08%',
    kb2Nh4: 0.114315,
    kb5Nh4: 0.011343,
    kb2Bod: 0.667069,
    kb5Bod: 0.035623,
    kb2Do: '−0,024036 mg/L',
    kb2DoNum: 0.024036,
    kb2DoMeta: 'h113 · ô 773',
    kb5Do: '−0,017169 mg/L',
    kb5DoNum: 0.017169,
    kb5DoMeta: 'h88 · ô 779',
    betterDo: 'KB5',
    note: 'Khi tinh chỉnh lên L3, thứ hạng cực tiểu ΔDO toàn miền đảo chiều: KB5 giảm ít hơn KB2 (+0,006866 mg/L).',
    dx01Diff: '−0,003870 mg/L (97/97 giờ âm)',
    s2Rms: '0,000400 mg/L (12 giờ đảo dấu L2 ↔ L3)',
  },
}

const Y_DATA: Record<
  YKey,
  {
    code: string
    label: string
    regenN: string
    regenPct: number
    nitriO2: string
    nitriShare: string
    doMean: string
    doDelta: string
    nh4Mean: string
    nh4Delta: string
    doLt05: string
    doMin: string
    residual: string
  }
> = {
  '0.30': {
    code: 'Dry (y = 0,30)',
    label: 'Mức mặc định ECO Lab',
    regenN: '27.463,7 kg N',
    regenPct: 100,
    nitriO2: '213.356,3 kg O₂',
    nitriShare: '66,01%',
    doMean: '0,68717 mg/L',
    doDelta: 'Gốc đối chiếu',
    nh4Mean: '0,83111 mg/L',
    nh4Delta: 'Gốc đối chiếu',
    doLt05: '47,79%',
    doMin: '0,03676 mg/L',
    residual: '+0,02054 kg O₂',
  },
  '0.08': {
    code: 'Y08 (y = 0,08)',
    label: 'Kiểm nhạy mức trung gian',
    regenN: '7.518,6 kg N',
    regenPct: 27.4,
    nitriO2: '204.585,2 kg O₂',
    nitriShare: '64,45%',
    doMean: '0,70844 mg/L',
    doDelta: '+0,02127 mg/L',
    nh4Mean: '0,75761 mg/L',
    nh4Delta: '−0,07350 mg/L',
    doLt05: '45,86%',
    doMin: '0,04391 mg/L',
    residual: '+0,01859 kg O₂',
  },
  '0.06': {
    code: 'Y06 (y = 0,06)',
    label: 'Kiểm nhạy mức thấp',
    regenN: '5.653,2 kg N',
    regenPct: 20.6,
    nitriO2: '203.724,9 kg O₂',
    nitriShare: '64,29%',
    doMean: '0,71054 mg/L',
    doDelta: '+0,02337 mg/L',
    nh4Mean: '0,75077 mg/L',
    nh4Delta: '−0,08034 mg/L',
    doLt05: '45,67%',
    doMin: '0,04476 mg/L',
    residual: '−0,00095 kg O₂',
  },
}

const fmtVi = (n: number, digits = 6) =>
  n.toLocaleString('vi-VN', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export default function Saigon03aInteractivePanel() {
  const [tab, setTab] = useState<'mesh' | 'regen'>('mesh')
  const [mesh, setMesh] = useState<MeshKey>('L2')
  const [yKey, setYKey] = useState<YKey>('0.30')

  const m = MESH_DATA[mesh]
  const y = Y_DATA[yKey]

  return (
    <section
      aria-label="Bảng khám phá số liệu tương tác HTC-SCI-03A"
      className="my-10 overflow-hidden rounded-2xl border border-cyan-200 bg-gradient-to-br from-slate-900 via-slate-900 to-accent-900 text-white shadow-xl"
    >
      <div className="border-b border-white/10 px-6 py-5 md:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Activity className="h-3.5 w-3.5" />
              Bảng khám phá số liệu trực tiếp · SSOT_03A
            </p>
            <h3 className="mt-1 text-xl font-bold text-white">
              So sánh trực quan kịch bản &amp; độ nhạy sinh hóa
            </h3>
          </div>
          <div className="inline-flex rounded-xl bg-white/10 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => setTab('mesh')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'mesh' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
              KB2 vs KB5 (L2 ↔ L3)
            </button>
            <button
              type="button"
              onClick={() => setTab('regen')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                tab === 'regen' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <FlaskConical className="h-4 w-4" />
              Tái sinh N (Y06 / Y08)
            </button>
          </div>
        </div>
      </div>

      {tab === 'mesh' ? (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-white/15 bg-white/5 p-1">
              {(['L2', 'L3'] as MeshKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setMesh(k)}
                  className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                    mesh === k
                      ? 'bg-emerald-500 text-white shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {k === 'L2' ? 'Lưới L2 (2.190 ô)' : 'Lưới L3 (3.684 ô)'}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-300">{m.elements} · Cửa sổ h24–h120 (97 mốc giờ)</p>
          </div>

          <div className="grid gap-4">
            {/* NH4 */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Đỉnh tăng max ΔNH₄</p>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                  {m.nh4Cut}
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">KB2 (1 cửa)</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(m.kb2Nh4)} mg/L</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-amber-400 transition-all duration-300"
                      style={{ width: `${(m.kb2Nh4 / 0.12) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">KB5 (5 cửa, giảm tải)</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(m.kb5Nh4)} mg/L</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-emerald-400 transition-all duration-300"
                      style={{ width: `${Math.max((m.kb5Nh4 / 0.12) * 100, 6)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* BOD */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 md:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Đỉnh tăng max ΔBOD</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">KB2 (1 cửa)</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(m.kb2Bod)} mg/L</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-sky-400 transition-all duration-300"
                      style={{ width: `${(m.kb2Bod / 0.7) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="whitespace-nowrap">KB5 (5 cửa, giảm tải)</span>
                    <span className="whitespace-nowrap font-mono">{fmtVi(m.kb5Bod)} mg/L</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-cyan-300 transition-all duration-300"
                      style={{ width: `${Math.max((m.kb5Bod / 0.7) * 100, 6)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* DO reversal */}
            <div className="rounded-xl border border-amber-300/30 bg-amber-500/10 p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">Cực tiểu min ΔDO toàn miền</p>
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                  Giảm nhẹ hơn: {m.betterDo}
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-100">
                    <span className="whitespace-nowrap">KB2 · {m.kb2DoMeta}</span>
                    <span className="whitespace-nowrap font-mono">{m.kb2Do}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-amber-300 transition-all duration-300"
                      style={{ width: `${(m.kb2DoNum / 0.026) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-100">
                    <span className="whitespace-nowrap">KB5 · {m.kb5DoMeta}</span>
                    <span className="whitespace-nowrap font-mono">{m.kb5Do}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-white/10">
                    <div
                      className="h-2.5 rounded-full bg-rose-300 transition-all duration-300"
                      style={{ width: `${(m.kb5DoNum / 0.026) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <div className="flex items-start gap-2.5 rounded-xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-slate-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>{m.note}</span>
            </div>
            <div className="rounded-xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-slate-200">
              <p>
                <strong className="text-white">Tại DX-01 (D = KB5 − KB2):</strong>{' '}
                <span className="font-mono text-cyan-200">{m.dx01Diff}</span>
              </p>
              <p className="mt-1">
                <strong className="text-white">Tại hạ lưu S2 (RMS L3−L2):</strong>{' '}
                <span className="font-mono text-cyan-200">{m.s2Rms}</span>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl border border-white/15 bg-white/5 p-1">
              {(['0.30', '0.08', '0.06'] as YKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setYKey(k)}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    yKey === k
                      ? 'bg-cyan-500 text-white shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {Y_DATA[k].code}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-300">
              Nền Dry (30,0 °C) · {y.label} · Phần dư sổ oxy:{' '}
              <span className="font-mono text-emerald-300">{y.residual}</span>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">N tái sinh nội sinh</p>
              <p className="mt-1.5 text-2xl font-bold text-white">{y.regenN}</p>
              <div className="mt-2 h-2 rounded-full bg-white/10">
                <div
                  className="h-2 rounded-full bg-cyan-400 transition-all duration-300"
                  style={{ width: `${y.regenPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">{y.regenPct.toFixed(1).replace('.', ',')}% so với mức 0,30</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">Oxy tiêu thụ nitrat hóa</p>
              <p className="mt-1.5 text-2xl font-bold text-amber-300">{y.nitriO2}</p>
              <p className="mt-2 text-xs text-slate-200">
                Vẫn chiếm <strong className="text-white">{y.nitriShare}</strong> tổng tiêu thụ O₂
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">DO trung bình / ΔDO</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-300">{y.doMean}</p>
              <p className="mt-2 text-xs text-slate-200">
                {y.doDelta} · Min: {y.doMin}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-slate-300">NH₄ trung bình / ΔNH₄</p>
              <p className="mt-1.5 text-2xl font-bold text-sky-300">{y.nh4Mean}</p>
              <p className="mt-2 text-xs text-slate-200">
                {y.nh4Delta} · DO &lt; 0,5: {y.doLt05}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-emerald-500/10 px-4 py-3 text-xs leading-relaxed text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>
              Dù hạ hệ số tái sinh amoni xuống gần 1/5 (0,30 → 0,06 g N/g BOD), nitrat hóa vẫn vượt 203 tấn O₂ và tỷ phần thể tích–thời gian có DO &lt; 0,5 mg/L vẫn trên 45%. Giả thiết tái sinh nội sinh không tự giải thích hết hiện trạng thiếu oxy nền.
            </span>
          </div>
        </div>
      )}
    </section>
  )
}

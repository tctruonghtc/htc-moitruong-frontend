'use client'

import preprints from '@/app/nghien-cuu-khoa-hoc/[slug]/briefs.json'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Award, BookOpen, ChevronLeft, ChevronRight, ExternalLink, FileText, Globe2, ShieldCheck } from 'lucide-react'
import type { ResearchCategory, Study } from '@/lib/research-types'
import { CATEGORY_LABELS } from '@/lib/research-types'

type FilterKey = 'all' | ResearchCategory

function ResearchCard({ study: s }: { study: Study }) {
  const [idx, setIdx] = useState(0)
  const cat = CATEGORY_LABELS[s.category]
  const slides =
    s.coverSlides && s.coverSlides.length > 0
      ? s.coverSlides
      : [{ file: s.coverImage, caption: s.title }]
  const active = slides[idx] ?? slides[0]

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl">
      <Link
        href={`/nghien-cuu-khoa-hoc/${s.slug}`}
        className="relative block aspect-[16/11] overflow-hidden bg-white"
      >
        <Image
          src={`/research/${s.slug}/${active.file}`}
          alt={active.caption}
          width={1600}
          height={1132}
          className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-900/55 to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-slate-900/85 px-3 py-1 text-xs font-bold tracking-wide text-white backdrop-blur-sm">
            {s.code} · {s.year}
          </span>
          {s.version && (
            <span className="rounded-full bg-emerald-600/95 px-2.5 py-1 text-xs font-semibold text-white">
              v{s.version}
            </span>
          )}
          {s.pdfEnUrl && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-600/95 px-2.5 py-1 text-xs font-semibold text-white">
              <Globe2 className="h-3 w-3" />
              VI · EN
            </span>
          )}
        </div>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setIdx((i) => (i - 1 + slides.length) % slides.length)
              }}
              aria-label={`Ảnh bìa trước của ${s.code}`}
              className="absolute left-2.5 top-1/2 z-10 -translate-y-1/2 rounded-full bg-slate-900/70 p-1.5 text-white opacity-90 backdrop-blur-sm transition hover:bg-emerald-600 md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setIdx((i) => (i + 1) % slides.length)
              }}
              aria-label={`Ảnh bìa tiếp theo của ${s.code}`}
              className="absolute right-2.5 top-1/2 z-10 -translate-y-1/2 rounded-full bg-slate-900/70 p-1.5 text-white opacity-90 backdrop-blur-sm transition hover:bg-emerald-600 md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="pointer-events-none absolute right-3 top-4 rounded-full bg-slate-900/75 px-2 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
              {idx + 1}/{slides.length}
            </span>
          </>
        )}

        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cat.badgeClass}`}>
            {cat.label}
          </span>
          {slides.length > 1 && (
            <div className="flex items-center gap-1 rounded-full bg-slate-900/55 px-2 py-1 backdrop-blur-sm">
              {slides.map((slide, i) => (
                <button
                  key={slide.file}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setIdx(i)
                  }}
                  aria-label={`Chọn ảnh bìa ${i + 1} của ${s.code}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === idx ? 'w-4 bg-emerald-400' : 'w-1.5 bg-white/60 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h2 className="text-xl font-bold leading-snug text-slate-900 transition group-hover:text-brand-800">
          <Link href={`/nghien-cuu-khoa-hoc/${s.slug}`}>{s.title}</Link>
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">{s.summary}</p>

        {s.author && (
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <Award className="h-3.5 w-3.5 text-brand-700" />
            {s.author.name}
            {s.author.orcid && (
              <span className="font-mono text-[11px] text-slate-500">· ORCID {s.author.orcid}</span>
            )}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {s.keywords.slice(0, 4).map((kw) => (
            <span
              key={kw}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
            >
              {kw}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {s.zenodoDoi ? (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                DOI Zenodo
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-400">
                <FileText className="h-3.5 w-3.5" />
                PDF công khai
              </span>
            )}
            {s.pdfPages && (
              <span className="text-slate-400">· {s.pdfPages} trang</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {s.zenodoDoi && (
              <a
                href={`https://doi.org/${s.zenodoDoi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 transition hover:text-accent-600"
                title={`Mở DOI ${s.zenodoDoi}`}
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            <Link
              href={`/nghien-cuu-khoa-hoc/${s.slug}`}
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-800 transition group-hover:gap-2"
            >
              Xem nghiên cứu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function ResearchListClient({ items }: { items: Study[] }) {
  const [filter, setFilter] = useState<FilterKey>('all')

  const counts = useMemo(
    () => ({
      all: items.length + preprints.length,
      wwtp: items.filter((s) => s.category === 'wwtp').length,
      apcd: items.filter((s) => s.category === 'apcd').length,
      river: items.filter((s) => s.category === 'river').length + preprints.length,
    }),
    [items]
  )

  const doiCount = items.filter((s) => Boolean(s.zenodoDoi)).length
  const bilingualCount = items.filter((s) => Boolean(s.pdfEnUrl)).length

  const visible = useMemo(
    () => (filter === 'all' ? items : items.filter((s) => s.category === filter)),
    [filter, items]
  )

  return (
    <div className="bg-slate-50 text-slate-800">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-900 to-accent-900 pt-28 pb-16 text-white md:pt-36 md:pb-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 24%, #22c55e 0, transparent 38%), radial-gradient(circle at 82% 76%, #38bdf8 0, transparent 42%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-200 backdrop-blur-sm">
              <BookOpen className="h-3.5 w-3.5" />
              Trung tâm Nghiên cứu Khoa học và Công nghệ · HTC
            </p>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-white md:text-5xl">
              Nghiên cứu khoa học độc lập
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-200">
              Tuyển tập công trình mô hình hóa, kiểm chứng số và đối chiếu dữ liệu gốc trong xử lý nước thải, khí thải và chất lượng nước mặt — phục vụ minh bạch kỹ thuật cho doanh nghiệp và cộng đồng học thuật.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-3xl font-bold text-white">{counts.all}</p>
              <p className="mt-1 text-xs font-medium text-slate-200">Công trình công bố</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-3xl font-bold text-emerald-300">{doiCount + preprints.filter((b) => b.doi).length}</p>
              <p className="mt-1 text-xs font-medium text-slate-200">Định danh DOI Zenodo</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-3xl font-bold text-sky-300">3</p>
              <p className="mt-1 text-xs font-medium text-slate-200">Nhóm chuyên đề kỹ thuật</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-3xl font-bold text-cyan-200">{bilingualCount}</p>
              <p className="mt-1 text-xs font-medium text-slate-200">Hồ sơ song ngữ VI–EN</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar + Cards */}
      <section className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'all', label: `Tất cả (${counts.all})` },
                { key: 'river', label: `${CATEGORY_LABELS.river.short} (${counts.river})` },
                { key: 'apcd', label: `${CATEGORY_LABELS.apcd.short} (${counts.apcd})` },
                { key: 'wwtp', label: `${CATEGORY_LABELS.wwtp.short} (${counts.wwtp})` },
              ] as { key: FilterKey; label: string }[]
            ).map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => setFilter(btn.key)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  filter === btn.key
                    ? 'bg-brand-800 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-800'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <p className="text-xs font-medium text-slate-500">
            Đang hiển thị <strong className="text-slate-800">{visible.length + (filter === 'all' || filter === 'river' ? preprints.length : 0)}</strong> nghiên cứu
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
           {(filter === 'all' || filter === 'river') && preprints.map((b) => (
            <article key={b.slug} className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <p className="font-bold text-emerald-800">{b.htc_code} · Preprint {b.revision} · EN</p>
              <h2 className="text-2xl font-bold text-slate-900"><Link href={'/nghien-cuu-khoa-hoc/'+b.slug}>{b.locales.vi.title}</Link></h2>
              <p lang="en" className="text-lg text-slate-600">{b.locales.en.title}</p>
              <p>{b.locales.vi.seo}</p>
              <div className="rounded-xl bg-emerald-50 p-6"><strong className="text-3xl text-emerald-800">{b.locales.vi.highlight}</strong><p className="mt-2">{b.locales.vi.caption}</p></div>
              <p className="text-sm text-slate-600">{b.creator.display} · Chưa qua bình duyệt tạp chí</p>
              <div className="mt-auto flex flex-wrap gap-5 font-semibold text-emerald-800">
                <Link href={'/nghien-cuu-khoa-hoc/'+b.slug}>Đọc bài và tải PDF →</Link>
                {b.doi && <a href={'https://doi.org/'+b.doi}>DOI Zenodo</a>}
              </div>
            </article>
          ))}
          {visible.map((s) => (
            <ResearchCard key={s.slug} study={s} />
          ))}
        </div>
      </section>
    </div>
  )
}

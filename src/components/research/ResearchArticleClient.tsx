'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Markdown from 'react-markdown'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe2,
  Maximize2,
  Quote,
  ShieldCheck,
  X,
} from 'lucide-react'
import type { ArticleSection, ResearchFigure, Study } from '@/lib/research-types'
import { CATEGORY_LABELS } from '@/lib/research-types'
import Saigon03aInteractivePanel from './Saigon03aInteractivePanel'
import Bo01WwtpInteractivePanel from './Bo01WwtpInteractivePanel'
import Bo02ApcdInteractivePanel from './Bo02ApcdInteractivePanel'

type Props = {
  study: Study
  intro: string
  sections: ArticleSection[]
  related: Study[]
}

const markdownClasses =
  'text-[17px] leading-8 text-slate-700 [&_p]:mb-5 [&_strong]:font-semibold [&_strong]:text-slate-900 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:text-slate-800 [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6'

type MdBlock =
  | { kind: 'md'; text: string }
  | { kind: 'table'; headers: string[]; aligns: ('left' | 'right' | 'center')[]; rows: string[][] }

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())
}

function splitMarkdownTables(content: string): MdBlock[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: MdBlock[] = []
  let mdBuf: string[] = []
  let i = 0

  const flushMd = () => {
    const joined = mdBuf.join('\n').trim()
    if (joined) blocks.push({ kind: 'md', text: joined })
    mdBuf = []
  }

  while (i < lines.length) {
    const isHeader = lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')
    const sepLine = lines[i + 1]?.trim() ?? ''
    const isSep = /^\|(?:\s*:?-{2,}:?\s*\|)+$/.test(sepLine)

    if (isHeader && isSep) {
      flushMd()
      const headers = parseTableRow(lines[i])
      const aligns = parseTableRow(sepLine).map((cell): 'left' | 'right' | 'center' => {
        if (cell.startsWith(':') && cell.endsWith(':')) return 'center'
        if (cell.endsWith(':')) return 'right'
        return 'left'
      })
      const rows: string[][] = []
      i += 2
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        rows.push(parseTableRow(lines[i]))
        i++
      }
      blocks.push({ kind: 'table', headers, aligns, rows })
    } else {
      mdBuf.push(lines[i])
      i++
    }
  }

  flushMd()
  return blocks
}

function renderCellInline(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return tokens.map((tok, idx) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {tok.slice(2, -2)}
        </strong>
      )
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code key={idx} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-slate-800">
          {tok.slice(1, -1)}
        </code>
      )
    }
    return <span key={idx}>{tok}</span>
  })
}

function MarkdownWithTables({ content }: { content: string }) {
  const blocks = splitMarkdownTables(content)
  return (
    <>
      {blocks.map((block, bIdx) => {
        if (block.kind === 'md') {
          return (
            <div key={bIdx} className={markdownClasses}>
              <Markdown>{block.text}</Markdown>
            </div>
          )
        }
        return (
          <div key={bIdx} className="my-6 overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-slate-900 text-white">
                <tr>
                  {block.headers.map((h, hIdx) => {
                    const al = block.aligns[hIdx] ?? 'left'
                    const alignCls = al === 'right' ? 'text-right' : al === 'center' ? 'text-center' : 'text-left'
                    return (
                      <th key={hIdx} className={`px-4 py-3 font-semibold ${alignCls}`}>
                        {renderCellInline(h)}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="border-t border-slate-100 transition hover:bg-slate-50">
                    {row.map((cell, cIdx) => {
                      const al = block.aligns[cIdx] ?? 'left'
                      const alignCls = al === 'right' ? 'text-right tabular-nums' : al === 'center' ? 'text-center' : 'text-left'
                      return (
                        <td key={cIdx} className={`px-4 py-2.5 text-slate-700 ${alignCls}`}>
                          {renderCellInline(cell)}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}
    </>
  )
}

export default function ResearchArticleClient({ study, intro, sections, related }: Props) {
  const heroSlides = useMemo(
    () => (study.coverSlides && study.coverSlides.length > 0 ? study.coverSlides : study.figures),
    [study.coverSlides, study.figures]
  )
  const [heroIdx, setHeroIdx] = useState(0)
  const [heroPaused, setHeroPaused] = useState(false)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [lightbox, setLightbox] = useState<{ source: 'hero' | 'figures'; index: number } | null>(null)
  const [copiedType, setCopiedType] = useState<'apa' | 'bib' | null>(null)

  const cat = CATEGORY_LABELS[study.category]
  const activeHero = heroSlides[heroIdx] ?? heroSlides[0]
  const activeLightboxList = lightbox ? (lightbox.source === 'hero' ? heroSlides : study.figures) : []
  const activeLightboxItem = lightbox ? activeLightboxList[lightbox.index] : null

  // Assign figures neatly after sections so images break up prose instead of stacking at bottom
  const figuresBySection = useMemo(() => {
    const map = new Map<number, { fig: ResearchFigure; index: number }[]>()
    study.figures.forEach((fig, idx) => {
      const targetSec =
        typeof fig.afterSection === 'number'
          ? Math.min(Math.max(fig.afterSection, 0), Math.max(sections.length - 1, 0))
          : sections.length > 0
            ? Math.min(Math.floor((idx * sections.length) / study.figures.length), sections.length - 1)
            : 0
      const list = map.get(targetSec) ?? []
      list.push({ fig, index: idx })
      map.set(targetSec, list)
    })
    return map
  }, [study.figures, sections.length])

  useEffect(() => {
    if (heroSlides.length <= 1 || heroPaused || lightbox !== null) return
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const timer = window.setInterval(() => {
      setHeroIdx((i) => (i + 1) % heroSlides.length)
    }, 5500)
    return () => window.clearInterval(timer)
  }, [heroSlides.length, heroPaused, lightbox])

  useEffect(() => {
    if (lightbox === null) return
    const len = lightbox.source === 'hero' ? heroSlides.length : study.figures.length
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
      if (e.key === 'ArrowRight') {
        setLightbox((cur) => (cur === null ? null : { ...cur, index: (cur.index + 1) % len }))
      }
      if (e.key === 'ArrowLeft') {
        setLightbox((cur) => (cur === null ? null : { ...cur, index: (cur.index - 1 + len) % len }))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox, heroSlides.length, study.figures.length])

  const doiUrl = study.zenodoDoi ? `https://doi.org/${study.zenodoDoi}` : study.url
  const apaCitation = study.author
    ? `${study.author.name} (${study.year}). ${study.title}. ${study.code}${study.version ? ` (v${study.version})` : ''}, Trung tâm Nghiên cứu Khoa học và Công nghệ — CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC. ${doiUrl}`
    : `CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC (${study.year}). ${study.title}. ${study.code}. ${doiUrl}`

  const bibCitation = `@techreport{${study.code.toLowerCase().replace(/[^a-z0-9]/g, '')}_${study.year},
  title = {${study.title}},
  author = {${study.author?.name ?? 'HTC Natural Resources and Environment Co., Ltd.'}},
  institution = {HTC Natural Resources and Environment Co., Ltd.},
  year = {${study.year}},
  number = {${study.code}},${study.zenodoDoi ? `\n  doi = {${study.zenodoDoi}},` : ''}
  url = {${doiUrl}}
}`

  async function copyText(type: 'apa' | 'bib') {
    try {
      await navigator.clipboard.writeText(type === 'apa' ? apaCitation : bibCitation)
      setCopiedType(type)
      setTimeout(() => setCopiedType(null), 2200)
    } catch {
      setCopiedType(null)
    }
  }

  return (
    <div className="bg-slate-50 text-slate-800">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-900 to-accent-900 pt-28 pb-14 text-white md:pt-36 md:pb-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 10% 20%, #22c55e 0, transparent 40%), radial-gradient(circle at 90% 80%, #38bdf8 0, transparent 42%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-6 md:px-10">
          <Link
            href="/nghien-cuu-khoa-hoc"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-200 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại danh mục Nghiên cứu khoa học
          </Link>

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-white">
                  {study.code} · {study.year}
                </span>
                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${cat.badgeClass}`}>
                  {cat.label}
                </span>
                {study.version && (
                  <span className="rounded-full bg-emerald-500/90 px-2.5 py-1 text-xs font-semibold text-white">
                    v{study.version}
                  </span>
                )}
                {study.pdfEnUrl && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/90 px-2.5 py-1 text-xs font-semibold text-white">
                    <Globe2 className="h-3.5 w-3.5" />
                    Song ngữ VI · EN
                  </span>
                )}
              </div>

              <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl lg:text-[2.6rem]">
                {study.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-200 md:text-lg">{study.summary}</p>

              {study.author && (
                <div className="mt-5 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm backdrop-blur-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <Award className="h-4 w-4 text-emerald-300" />
                    {study.author.name}
                  </span>
                  {study.author.orcid && (
                    <a
                      href={`https://orcid.org/${study.author.orcid}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-emerald-200 underline decoration-emerald-400/50 underline-offset-2 hover:text-white"
                    >
                      ORCID: {study.author.orcid}
                    </a>
                  )}
                </div>
              )}

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={study.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-400"
                >
                  <Download className="h-4 w-4" />
                  Tải PDF {study.pdfEnUrl ? 'Tiếng Việt' : 'toàn văn'}
                  {study.pdfPages ? ` (${study.pdfPages} tr.)` : ''}
                </a>
                {study.pdfEnUrl && (
                  <a
                    href={study.pdfEnUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-sky-300/40 bg-sky-500/20 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-sky-500/35"
                  >
                    <Globe2 className="h-4 w-4" />
                    English Edition PDF
                  </a>
                )}
                <a
                  href={study.zenodoDoi ? `https://doi.org/${study.zenodoDoi}` : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={!study.zenodoDoi}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 aria-disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                  {study.zenodoDoi ? (study.code === 'HTC-SCI-03D' ? 'DOI & Báo cáo (Zenodo)' : 'DOI & Dữ liệu tái lập (Zenodo)') : 'DOI · Chờ công bố'}
                  {study.zenodoDoi && <ExternalLink className="h-3.5 w-3.5" />}
                </a>
              </div>
            </div>

            <div
              className="lg:col-span-5"
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
              onFocusCapture={() => setHeroPaused(true)}
              onBlurCapture={() => setHeroPaused(false)}
            >
              <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/5 p-2 shadow-2xl transition hover:border-emerald-300/60">
                <div
                  className="group relative aspect-[16/11.3] w-full overflow-hidden rounded-xl bg-white"
                  onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
                  onTouchEnd={(e) => {
                    if (touchStartX === null || heroSlides.length <= 1) {
                      setTouchStartX(null)
                      return
                    }
                    const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX
                    if (Math.abs(dx) > 40) {
                      setHeroIdx((i) =>
                        dx < 0 ? (i + 1) % heroSlides.length : (i - 1 + heroSlides.length) % heroSlides.length
                      )
                    }
                    setTouchStartX(null)
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setLightbox({ source: 'hero', index: heroIdx })}
                    className="relative block h-full w-full cursor-zoom-in"
                    title="Nhấn để phóng to ảnh bìa"
                    aria-label={`Phóng to ảnh bìa ${heroIdx + 1}: ${activeHero?.caption ?? study.title}`}
                  >
                    {heroSlides.map((slide, i) => (
                      <Image
                        key={slide.file}
                        src={`/research/${study.slug}/${slide.file}`}
                        alt={slide.caption}
                        width={1600}
                        height={1132}
                        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${
                          i === heroIdx ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                        }`}
                        priority={i === 0}
                      />
                    ))}
                  </button>

                  {heroSlides.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setHeroIdx((i) => (i - 1 + heroSlides.length) % heroSlides.length)
                        }}
                        aria-label="Ảnh bìa trước"
                        className="absolute left-2.5 top-1/2 z-20 -translate-y-1/2 rounded-full bg-slate-900/65 p-1.5 text-white backdrop-blur-sm transition hover:bg-emerald-600"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setHeroIdx((i) => (i + 1) % heroSlides.length)
                        }}
                        aria-label="Ảnh bìa tiếp theo"
                        className="absolute right-2.5 top-1/2 z-20 -translate-y-1/2 rounded-full bg-slate-900/65 p-1.5 text-white backdrop-blur-sm transition hover:bg-emerald-600"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <span className="pointer-events-none absolute right-2.5 top-2.5 z-20 rounded-full bg-slate-900/75 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white backdrop-blur-sm">
                        {heroIdx + 1} / {heroSlides.length}
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-3 px-1 text-xs text-slate-200">
                  <span className="truncate font-medium" title={activeHero?.caption}>
                    {activeHero?.tag ? `${activeHero.tag} · ` : ''}
                    {activeHero?.caption ?? 'Ảnh minh họa nổi bật'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightbox({ source: 'hero', index: heroIdx })}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white transition hover:bg-emerald-500/80"
                  >
                    <Maximize2 className="h-3 w-3" />
                    Phóng to
                  </button>
                </div>

                {heroSlides.length > 1 && (
                  <div className="mt-2 flex items-center justify-center gap-1.5 pb-0.5">
                    {heroSlides.map((slide, i) => (
                      <button
                        key={slide.file}
                        type="button"
                        onClick={() => setHeroIdx(i)}
                        aria-label={`Xem ảnh bìa ${i + 1}${slide.tag ? ` (${slide.tag})` : ''}`}
                        aria-current={i === heroIdx ? 'true' : undefined}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          i === heroIdx ? 'w-6 bg-emerald-400' : 'w-2 bg-white/35 hover:bg-white/65'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Highlights Strip */}
      {study.highlights && study.highlights.length > 0 && (
        <section className="relative z-10 mx-auto -mt-7 max-w-7xl px-6 md:px-10">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {study.highlights.map((h) => (
              <div
                key={h.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md"
              >
                <p className="text-xl font-extrabold tracking-tight text-brand-800 md:text-2xl">{h.value}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{h.label}</p>
                {h.note && <p className="mt-1 text-xs leading-relaxed text-slate-500">{h.note}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main 2-column reading area */}
      <section className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Article body */}
          <article className="min-w-0 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-10">
              <MarkdownWithTables content={intro} />

              {sections.map((sec, idx) => {
                const figs = figuresBySection.get(idx) ?? []
                return (
                  <div key={sec.id} className="mt-10 border-t border-slate-100 pt-8">
                    <h2
                      id={sec.id}
                      className="scroll-mt-28 mb-4 flex items-start gap-3 text-2xl font-bold leading-snug text-slate-900 md:text-[1.65rem]"
                    >
                      <span className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-extrabold text-brand-800">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{sec.title}</span>
                    </h2>
                    <MarkdownWithTables content={sec.body} />

                    {study.interactiveMode === 'saigon-03a' && idx === sections.length - 1 && (
                      <Saigon03aInteractivePanel />
                    )}
                    {(study.interactiveMode === 'wwtp-01a' ||
                      study.interactiveMode === 'wwtp-01b' ||
                      study.interactiveMode === 'wwtp-01c') &&
                      idx === sections.length - 1 && (
                        <Bo01WwtpInteractivePanel mode={study.interactiveMode} />
                      )}
                    {(study.interactiveMode === 'apcd-02a' ||
                      study.interactiveMode === 'apcd-02b' ||
                      study.interactiveMode === 'apcd-02c') &&
                      idx === sections.length - 1 && (
                        <Bo02ApcdInteractivePanel mode={study.interactiveMode} />
                      )}

                    {figs.map(({ fig, index }) => (
                      <figure
                        key={fig.file}
                        className="group my-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm"
                      >
                        <button
                          type="button"
                          onClick={() => setLightbox({ source: 'figures', index })}
                          className="relative block w-full overflow-hidden bg-white text-left"
                        >
                          <Image
                            width={1600}
                            height={1132}
                            src={`/research/${study.slug}/${fig.file}`}
                            alt={fig.caption}
                            className="h-auto w-full transition duration-300 group-hover:scale-[1.015]"
                          />
                          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-3 py-1 text-[11px] font-semibold text-white opacity-90 backdrop-blur-sm transition group-hover:bg-brand-800">
                            <Maximize2 className="h-3 w-3" />
                            Xem lớn
                          </span>
                          {fig.tag && (
                            <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm">
                              {fig.tag}
                            </span>
                          )}
                        </button>
                        <figcaption className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-sm leading-relaxed text-slate-600">
                          <strong className="text-slate-800">Hình {index + 1}.</strong> {fig.caption}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )
              })}

              {/* Limitations box */}
              {study.limitations && study.limitations.length > 0 && (
                <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
                  <h3 className="flex items-center gap-2 text-base font-bold text-amber-900">
                    <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
                    Giới hạn khoa học và phạm vi áp dụng đã công bố
                  </h3>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-amber-950/90">
                    {study.limitations.map((lim) => (
                      <li key={lim}>{lim}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Plate Gallery */}
            <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-slate-900">
                  Thư viện hình &amp; bản vẽ minh họa ({study.figures.length})
                </h2>
                <span className="text-xs text-slate-500">Nhấn vào từng ảnh để xem toàn màn hình</span>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {study.figures.map((fig, idx) => (
                  <button
                    key={fig.file}
                    type="button"
                    onClick={() => setLightbox({ source: 'figures', index: idx })}
                    className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left transition hover:border-brand-400 hover:shadow-md"
                  >
                    <div className="relative aspect-[16/11] overflow-hidden bg-white">
                      <Image
                        width={800}
                        height={566}
                        src={`/research/${study.slug}/${fig.file}`}
                        alt={fig.caption}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      {fig.tag && (
                        <span className="absolute left-2 top-2 rounded bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold text-white">
                          {fig.tag}
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 p-3 text-xs leading-snug text-slate-600">
                      <strong className="text-slate-800">H.{idx + 1}:</strong> {fig.caption}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </article>

          {/* Sticky Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              {/* TOC */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Mục lục bài viết</p>
                <nav className="mt-4 space-y-1.5">
                  {sections.map((sec, idx) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm text-slate-600 transition hover:bg-brand-50 hover:text-brand-800"
                    >
                      <span className="mt-0.5 font-mono text-xs font-bold text-brand-700">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="leading-snug">{sec.title}</span>
                    </a>
                  ))}
                </nav>
              </div>

              {/* Publication Info */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <FileText className="h-3.5 w-3.5" />
                  Thông tin xuất bản
                </p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between gap-3 border-b border-slate-100 pb-2.5">
                    <dt className="text-slate-500">Mã hồ sơ</dt>
                    <dd className="font-semibold text-slate-900">
                      {study.code}
                      {study.version ? ` · v${study.version}` : ''}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-slate-100 pb-2.5">
                    <dt className="text-slate-500">Năm phát hành</dt>
                    <dd className="font-semibold text-slate-900">{study.year}</dd>
                  </div>
                  {study.author && (
                    <div className="flex justify-between gap-3 border-b border-slate-100 pb-2.5">
                      <dt className="text-slate-500">Tác giả chính</dt>
                      <dd className="text-right font-semibold text-slate-900">{study.author.name}</dd>
                    </div>
                  )}
                  <div className="border-b border-slate-100 pb-2.5">
                    <dt className="text-slate-500">Đơn vị phát hành</dt>
                    <dd className="mt-1 text-xs font-semibold leading-snug text-slate-900">
                      CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC
                    </dd>
                  </div>
                  {study.license && (
                    <div className="flex justify-between gap-3 border-b border-slate-100 pb-2.5">
                      <dt className="text-slate-500">Giấy phép</dt>
                      <dd className="font-semibold text-slate-900">{study.license}</dd>
                    </div>
                  )}
                  {study.zenodoDoi && (
                    <div>
                      <dt className="text-slate-500">DOI Zenodo</dt>
                      <dd className="mt-1">
                        <a
                          href={`https://doi.org/${study.zenodoDoi}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 break-all font-mono text-xs font-semibold text-accent-600 hover:underline"
                        >
                          {study.zenodoDoi}
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="mt-5 flex flex-col gap-2">
                  <a
                    href={study.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
                  >
                    <Download className="h-4 w-4" />
                    Tải PDF {study.pdfEnUrl ? '(Tiếng Việt)' : '(toàn văn)'}
                  </a>
                  {study.pdfEnUrl && (
                    <a
                      href={study.pdfEnUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-accent-200 bg-accent-50 px-4 py-2.5 text-sm font-bold text-accent-900 transition hover:bg-accent-100"
                    >
                      <Globe2 className="h-4 w-4" />
                      Download English PDF
                    </a>
                  )}
                </div>
              </div>

              {/* Citation box */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Quote className="h-3.5 w-3.5" />
                  Trích dẫn đề nghị
                </p>
                <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                  {apaCitation}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => copyText('apa')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-800"
                  >
                    {copiedType === 'apa' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedType === 'apa' ? 'Đã chép' : 'Copy APA'}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyText('bib')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-800"
                  >
                    {copiedType === 'bib' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedType === 'bib' ? 'Đã chép' : 'Copy BibTeX'}
                  </button>
                </div>
              </div>

              {/* Keywords */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Từ khóa</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {study.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Studies */}
        {related.length > 0 && (
          <div className="mt-16 border-t border-slate-200 pt-12">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-slate-900">Nghiên cứu khác trong chuỗi HTC-SCI</h2>
              <Link
                href="/nghien-cuu-khoa-hoc"
                className="inline-flex items-center gap-1 text-sm font-bold text-brand-800 hover:underline"
              >
                Xem tất cả
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/nghien-cuu-khoa-hoc/${r.slug}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                    <Image
                      src={`/research/${r.slug}/${r.coverImage}`}
                      alt={r.title}
                      width={800}
                      height={500}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-bold text-brand-800">
                      {r.code} · {r.year}
                    </p>
                    <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-brand-800">
                      {r.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Lightbox */}
      {lightbox !== null && activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/92 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2.5 text-white transition hover:bg-white/25"
            aria-label="Đóng ảnh phóng to"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLightbox((cur) =>
                cur === null
                  ? null
                  : { ...cur, index: (cur.index - 1 + activeLightboxList.length) % activeLightboxList.length }
              )
            }}
            className="absolute left-4 rounded-full bg-white/15 p-3 text-white transition hover:bg-white/25"
            aria-label="Ảnh trước"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div
            className="max-h-[90vh] max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/research/${study.slug}/${activeLightboxItem.file}`}
              alt={activeLightboxItem.caption}
              className="max-h-[78vh] w-auto object-contain"
            />
            <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-sm text-slate-700">
              <strong className="text-slate-900">
                {lightbox.source === 'hero' ? 'Bản vẽ bìa' : 'Hình'} {lightbox.index + 1}/{activeLightboxList.length}
                {activeLightboxItem.tag ? ` (${activeLightboxItem.tag})` : ''}:
              </strong>{' '}
              {activeLightboxItem.caption}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLightbox((cur) =>
                cur === null ? null : { ...cur, index: (cur.index + 1) % activeLightboxList.length }
              )
            }}
            className="absolute right-4 rounded-full bg-white/15 p-3 text-white transition hover:bg-white/25"
            aria-label="Ảnh tiếp theo"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  )
}

import { CodFigure } from '@/components/research/SaigonFigure'
import NhaBeFigure from '@/components/research/NhaBeFigure'
import Link from 'next/link'
import ResearchCover, { socialImages } from '@/components/research/ResearchCover'
import entries from './briefs.json'

type Brief = (typeof entries)[number]

export function researchBriefs() {
  return entries
}

export function briefMetadata(b: Brief) {
  const { title, seo, keywords } = b.locales.vi
  return {
    title,
    keywords,
    description: seo,
    robots: { index: true, follow: true },
    other: {
      citation_pdf_url: new URL(b.pdf, b.canonical).href,
      citation_title: b.locales.en.title,
      citation_publication_date: b.date.replaceAll('-', '/'),
      citation_author: b.creator.display,
      citation_language: 'en',
      ...(b.doi ? { citation_doi: b.doi } : {}),
    },
    alternates: { canonical: b.canonical },
    openGraph: { title, description: seo, type: 'website' as const, url: b.canonical, images: socialImages(b.slug) },
    twitter: { card: 'summary_large_image' as const, images: socialImages(b.slug), title, description: seo },
  }
}

export default function ResearchBrief({ item }: { item: Brief }) {
  const showCod = item.slug === 'htc-sci-03b-2026'
  const showMap = item.slug === 'htc-sci-07a-2026'
  return (
    <main className="htc-brief">
      <style>{styles}</style>
      <div className="sheet">
        <Link className="mb-4 inline-block text-sm font-semibold text-emerald-800" href="/nghien-cuu-khoa-hoc">← Quay lại danh mục Nghiên cứu khoa học</Link>
        <div className="bar">
          <b>{item.htc_code} &nbsp; / &nbsp; PREPRINT {item.revision}</b>
          <span>Nghiên cứu khoa học &nbsp;·&nbsp; Research</span>
        </div>
        <fieldset>
          <legend>Ngôn ngữ · Language</legend>
          <input type="radio" name="brief-lang" id="brief-vi" defaultChecked />
          <label htmlFor="brief-vi" lang="vi">Tiếng Việt</label>
          <input type="radio" name="brief-lang" id="brief-en" />
          <label htmlFor="brief-en" lang="en">English</label>
          {(['vi', 'en'] as const).map((lang) => {
            const vi = lang === 'vi'
            const text = item.locales[lang]
            return (
              <article key={lang} lang={lang}>
                <h1>{text.title}</h1>
                {vi && (
                  <div className="mb-5 max-w-xl overflow-hidden rounded-2xl">
                    <ResearchCover slug={item.slug} priority />
                  </div>
                )}
                <p className="byline">
                  <strong>{item.creator.display}</strong> &nbsp; · &nbsp; ORCID{' '}
                  <span>{item.creator.orcid}</span>
                </p>
                <p className="affil" lang="en">{item.creator.affiliation}</p>
                <div className="tools">
                  {showCod && <a href={`#sai-gon-${lang}`}>{vi ? 'Xem bản đồ và tỷ phần COD' : 'View the map and COD shares'}</a>}
                  {showMap && <a href={`#nha-be-${lang}`}>{vi ? 'Xem bản đồ Nhà Bè' : 'View the Nhà Bè map'}</a>}
                  <a className="download" href={item.pdf} download>{vi ? 'Tải preprint tiếng Anh' : 'Download English preprint'} · PDF · 9 {vi ? 'trang' : 'pages'}</a>
                  {item.doi && <a href={'https://doi.org/'+item.doi}>DOI {item.doi}</a>}
                  <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
                </div>
                <div className="body">
                  <section>
                    <h2>{vi ? 'Nghiên cứu đặt ra câu hỏi gì?' : 'Research question and findings'}</h2>
                    <p>{text.summary}</p>
                  </section>
                  <aside>
                    <strong>{text.highlight}</strong>
                    <p>{text.caption}</p>
                  </aside>
                </div>
                {showCod && <CodFigure lang={lang} />}
                {showMap && <NhaBeFigure lang={lang} />}
                <section className="boundary">
                  <h2>{vi ? 'Giới hạn áp dụng' : 'Limitations'}</h2>
                  <p>{text.limit}</p>
                </section>
                <p className="keywords">{text.keywords.join(' · ')}</p>
                <details>
                  <summary>{vi ? 'Tóm tắt gốc bằng tiếng Anh' : 'Original abstract'}</summary>
                  <p lang="en">{item.abstract}</p>
                </details>
                <details><summary>{vi ? 'Trích dẫn và xác minh tệp' : 'Citation and file verification'}</summary>
                  <p lang="en">{item.creator.display} (2026). {item.locales.en.title}. {item.htc_code}, English preprint R1. {item.doi ? 'https://doi.org/'+item.doi : item.canonical}</p>
                  <p className="hash">SHA-256 · {item.sha256}</p></details>
                <p className="status">{vi ? 'Bài nghiên cứu tiếng Anh chưa qua bình duyệt tạp chí.' : 'This English preprint has not undergone journal peer review.'}</p>
              </article>
            )
          })}
        </fieldset>
      </div>
    </main>
  )
}

const styles = `
.htc-brief {overflow-wrap:anywhere;background:#f8fafc;color:#132f42;font:17px/1.67 "Segoe UI",Arial,sans-serif}
.htc-brief .tools {display:flex;gap:16px;flex-wrap:wrap;align-items:center;margin-top:24px}
.htc-brief .tools a {color:#07584b;text-decoration:underline;font-weight:600;overflow-wrap:anywhere}
.htc-brief .tools a.download {background:#0c4354;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none}
.htc-brief details p {overflow-wrap:anywhere}
.htc-brief .hash {font:14px/1.5 monospace}
.htc-brief * {box-sizing:border-box}
.htc-brief .sheet {max-width:1050px;margin:auto;padding:clamp(110px,12vw,152px) 6% 72px}
.htc-brief .bar {display:flex;justify-content:space-between;gap:6px 20px;flex-wrap:wrap;border-bottom:1px solid #a9bdbc;padding:0 0 16px;color:#14532d;font-size:14px}
.htc-brief .bar b {letter-spacing:.08em}
.htc-brief fieldset {border:0;margin:18px 0 0;padding:0;min-width:0}
.htc-brief legend,.htc-brief input {position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden}
.htc-brief label {display:inline-block;font-weight:600;font-size:15px;cursor:pointer;border:1px solid #8bada7;border-radius:22px;padding:8px 20px;margin-right:10px}
.htc-brief input:checked + label {color:white;background:#14532d;border-color:#14532d}
.htc-brief input:focus-visible + label,.htc-brief summary:focus-visible {outline:3px solid #0369a1;outline-offset:3px}
#brief-vi:checked ~ article[lang="en"],#brief-en:checked ~ article[lang="vi"] {display:none}
.htc-brief h1 {font-weight:650;font-size:clamp(1.65rem,3.3vw,2.6rem);letter-spacing:-.025em;line-height:1.2;text-wrap:balance;margin:28px 0 18px}
.htc-brief h2 {font-weight:650;font-size:19px;line-height:1.4;margin:0 0 10px}
.htc-brief p {margin:0}
.htc-brief .byline span {white-space:nowrap}
.htc-brief .status,.htc-brief .keywords,.htc-brief .affil {font-size:15px;color:#42596a}
.htc-brief .body {display:grid;gap:30px;grid-template-columns:minmax(0,1.85fr) minmax(0,1fr);align-items:start;margin:38px 0 26px}
.htc-brief aside {padding:26px;border-radius:16px;background:#0c4354;color:white}
.htc-brief aside strong {display:block;font-weight:600;font-size:clamp(35px,3.8vw,46px);letter-spacing:-.035em;line-height:1.1;margin-bottom:15px;color:#a9efd2}
.htc-brief .boundary {border-left:4px solid #14784b;padding:16px 22px;background:#ecf7f1}
.htc-brief .keywords {margin:22px 0}
.htc-brief details {margin:20px 0;border-block:1px solid #b1c7ca;padding:16px 0}
.htc-brief summary {display:list-item;cursor:pointer;font-weight:600;color:#14532d}
.htc-brief details p {margin-top:16px}
@media(max-width:760px){.htc-brief .body{grid-template-columns:1fr;gap:20px}.htc-brief .sheet{padding-top:110px}.htc-brief .bar b{font-size:13px}}
@media print {.htc-brief label{display:none}.htc-brief .sheet{padding:0}.htc-brief aside,.htc-brief aside strong{color:#132f42}}
`

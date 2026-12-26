import fs from 'node:fs'
import path from 'node:path'
import type { ArticleSection, Meta, ResearchCategory, Study } from './research-types'

export type { ArticleSection, Meta, ResearchAuthor, ResearchCategory, ResearchFigure, ResearchHighlight, Study } from './research-types'
export { CATEGORY_LABELS } from './research-types'

const root = path.join(process.cwd(), 'content', 'research')
export const base = 'https://www.moitruonghtc.com/nghien-cuu-khoa-hoc'

function inferCategory(code: string, explicit?: ResearchCategory): ResearchCategory {
  if (explicit) return explicit
  if (code.startsWith('HTC-SCI-01')) return 'wwtp'
  if (code.startsWith('HTC-SCI-02')) return 'apcd'
  return 'river'
}

function isAllowedPdfUrl(url: string, code: string): boolean {
  if (
    url === `https://files.moitruonghtc.com/nghien-cuu/${code}.pdf` ||
    url === `https://files.moitruonghtc.com/nghien-cuu/${code}_EN.pdf` ||
    url === `https://files.moitruonghtc.com/nghien-cuu/${code}_Preprint_EN.pdf`
  ) {
    return true
  }
  const zenodoRe = new RegExp(`^https://zenodo\\.org/records/\\d+/files/${code}[^/]*\\.pdf(\\?download=1)?$`)
  return zenodoRe.test(url)
}

function slugifyHeading(text: string, idx: number): string {
  const cleaned = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return cleaned || `muc-${idx + 1}`
}

export function studies(): Study[] {
  return fs
    .readdirSync(root)
    .filter((s) => /^[a-z0-9-]+$/.test(s) && fs.existsSync(path.join(root, s, 'meta.json')))
    .map((slug) => {
      const m: Meta = JSON.parse(fs.readFileSync(path.join(root, slug, 'meta.json'), 'utf8'))
      if (
        ![m.title, m.summary, m.code, ...m.keywords].every((x) => typeof x === 'string' && x.trim()) ||
        !Number.isInteger(m.year) ||
        !isAllowedPdfUrl(m.pdfUrl, m.code) ||
        (m.pdfEnUrl !== undefined && !isAllowedPdfUrl(m.pdfEnUrl, m.code)) ||
        !(m.zenodoDoi === null || /^10\.5281\/zenodo\.\d+$/.test(m.zenodoDoi)) ||
        (!m.figures.some((f) => f.file === m.coverImage) &&
          !(Array.isArray(m.coverSlides) && m.coverSlides.some((f) => f.file === m.coverImage))) ||
        (m.coverSlides !== undefined &&
          (!Array.isArray(m.coverSlides) ||
            m.coverSlides.length < 1 ||
            m.coverSlides.length > 6 ||
            m.coverSlides.some(
              (f) =>
                !f.caption ||
                !/^[\w-]+\.webp$/.test(f.file) ||
                !fs.existsSync(path.join(root, slug, 'images', f.file))
            ))) ||
        m.figures.length < 4 ||
        m.figures.length > 6 ||
        m.figures.some(
          (f) =>
            !f.caption ||
            !/^[\w-]+\.webp$/.test(f.file) ||
            !fs.existsSync(path.join(root, slug, 'images', f.file))
        )
      ) {
        throw Error('Invalid research metadata: ' + slug)
      }
      return {
        ...m,
        category: inferCategory(m.code, m.category),
        slug,
        url: `${base}/${slug}`,
      }
    })
    .sort((a, b) => b.year - a.year || b.code.localeCompare(a.code))
}

export const article = (slug: string) =>
  fs.readFileSync(path.join(root, slug, 'article.md'), 'utf8')

export function parseArticleSections(markdown: string): {
  intro: string
  sections: ArticleSection[]
} {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const introLines: string[] = []
  const sections: ArticleSection[] = []
  let current: { id: string; title: string; lines: string[] } | null = null

  for (const line of lines) {
    const match = line.match(/^##\s+(.+)$/)
    if (match) {
      if (current) {
        sections.push({ id: current.id, title: current.title, body: current.lines.join('\n').trim() })
      }
      const title = match[1].trim()
      current = { id: slugifyHeading(title, sections.length), title, lines: [] }
    } else if (current) {
      current.lines.push(line)
    } else {
      introLines.push(line)
    }
  }

  if (current) {
    sections.push({ id: current.id, title: current.title, body: current.lines.join('\n').trim() })
  }

  return {
    intro: introLines.join('\n').trim(),
    sections,
  }
}

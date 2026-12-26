export type ResearchCategory = 'wwtp' | 'apcd' | 'river'

export type ResearchHighlight = {
  value: string
  label: string
  note?: string
}

export type ResearchAuthor = {
  name: string
  orcid?: string
  affiliation?: string
}

export type ResearchFigure = {
  file: string
  caption: string
  tag?: string
  afterSection?: number
}

export type Meta = {
  title: string
  summary: string
  year: number
  code: string
  pdfUrl: string
  pdfEnUrl?: string
  pdfPages?: number
  version?: string
  category?: ResearchCategory
  author?: ResearchAuthor
  license?: string
  keywords: string[]
  zenodoDoi: string | null
  coverImage: string
  coverSlides?: ResearchFigure[]
  interactiveMode?: 'saigon-03a' | 'wwtp-01a' | 'wwtp-01b' | 'wwtp-01c' | 'apcd-02a' | 'apcd-02b' | 'apcd-02c'
  highlights?: ResearchHighlight[]
  limitations?: string[]
  figures: ResearchFigure[]
}

export type Study = Meta & {
  slug: string
  url: string
  category: ResearchCategory
}

export type ArticleSection = {
  id: string
  title: string
  body: string
}

export const CATEGORY_LABELS: Record<ResearchCategory, { label: string; short: string; badgeClass: string }> = {
  wwtp: {
    label: 'Xử lý nước thải',
    short: 'Nước thải (01)',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  apcd: {
    label: 'Xử lý khí thải',
    short: 'Khí thải (02)',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  river: {
    label: 'Chất lượng nước & Thủy lực',
    short: 'Sông & Thủy lực (03)',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
}

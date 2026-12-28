import { socialImages } from '@/components/research/ResearchCover'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ResearchArticleClient from '@/components/research/ResearchArticleClient'
import { article, parseArticleSections, studies } from '@/lib/research'
import { notFound } from 'next/navigation'
import ResearchBrief, { briefMetadata, researchBriefs } from './ResearchBrief'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = () => {
  const slugs = [...studies(), ...researchBriefs()].map(({ slug }) => slug)
  if (new Set(slugs).size !== slugs.length) throw Error('Duplicate research slug')
  return slugs.map((slug) => ({ slug }))
}

async function findBrief({ params }: Props) {
  const { slug } = await params
  return researchBriefs().find((brief) => brief.slug === slug)
}

async function find({ params }: Props) {
  const { slug } = await params
  return studies().find((s) => s.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  const brief = await findBrief(props)
  if (brief) return briefMetadata(brief)
  const s = await find(props)
  const authorName = s.author ? s.author.name : 'CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC'
  return {
    title: s.title,
    description: s.summary,
    keywords: s.keywords,
    alternates: { canonical: s.url },
    openGraph: {
      title: s.title,
      description: s.summary,
      url: s.url,
      type: 'article' as const,
      images: socialImages(s.slug),
    },
    twitter: { card: 'summary_large_image', title: s.title, description: s.summary, images: socialImages(s.slug) },
    other: {
      citation_pdf_url: s.pdfUrl,
      citation_title: s.title,
      citation_publication_date: String(s.year),
      citation_author: authorName,
      ...(s.zenodoDoi ? { citation_doi: s.zenodoDoi } : {}),
    },
  }
}

export default async function Page(props: Props) {
  const brief = await findBrief(props)
  if (brief) {
    return (
      <>
        <Header />
        <ResearchBrief item={brief} />
        <Footer />
      </>
    )
  }
  const s = await find(props)
  const all = studies()
  const related = all.filter((x) => x.slug !== s.slug).slice(0, 3)
  const { intro, sections } = parseArticleSections(article(s.slug))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: s.title,
    url: s.url,
    description: s.summary,
    datePublished: String(s.year),
    author: s.author
      ? {
          '@type': 'Person',
          name: s.author.name,
          ...(s.author.orcid ? { sameAs: `https://orcid.org/${s.author.orcid}` } : {}),
          affiliation: {
            '@type': 'Organization',
            name: 'CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC',
          },
        }
      : {
          '@type': 'Organization',
          name: 'CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC',
        },
    publisher: {
      '@type': 'Organization',
      name: 'CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC',
    },
    encoding: {
      '@type': 'MediaObject',
      contentUrl: s.pdfUrl,
      encodingFormat: 'application/pdf',
    },
    identifier: s.zenodoDoi ?? s.code,
  }

  return (
    <>
      <Header />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <ResearchArticleClient study={s} intro={intro} sections={sections} related={related} />
      </main>
      <Footer />
    </>
  )
}

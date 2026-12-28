import { socialImages } from '@/components/research/ResearchCover'
import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ResearchListClient from '@/components/research/ResearchListClient'
import { studies } from '@/lib/research'

const title = 'Nghiên cứu khoa học'
const description =
  'Các nghiên cứu khoa học độc lập của CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC về xử lý nước thải, khí thải và chất lượng nước mặt.'
const url = 'https://www.moitruonghtc.com/nghien-cuu-khoa-hoc'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, locale: 'vi_VN', type: 'website', images: socialImages('index') },
  twitter: { card: 'summary_large_image', images: socialImages('index'), title, description },
}

export default function Page() {
  const items = studies()
  return (
    <>
      <Header />
      <main>
        <ResearchListClient items={items} />
      </main>
      <Footer />
    </>
  )
}

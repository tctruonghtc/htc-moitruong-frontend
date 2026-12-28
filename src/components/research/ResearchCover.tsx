import Image from 'next/image'
import covers from '@/lib/research-covers.json'

export function coverInfo(slug: string) {
  const key = Object.hasOwn(covers, slug) ? slug as keyof typeof covers : 'index'
  const src = `/research-covers/${key}.png`
  const alt = covers[key].slice(0, 4).join('. ')
  return { src, alt }
}

export function socialImages(slug: string) {
  const { src, alt } = coverInfo(slug)
  return [{ url: `https://www.moitruonghtc.com${src}`, width: 1200, height: 630, alt }]
}

export default function ResearchCover({ slug, priority = false }: { slug: string; priority?: boolean }) {
  const { src, alt } = coverInfo(slug)
  return (
    <Image src={src} alt={alt} width={1200} height={630} priority={priority}
      unoptimized className="block h-auto w-full" />
  )
}

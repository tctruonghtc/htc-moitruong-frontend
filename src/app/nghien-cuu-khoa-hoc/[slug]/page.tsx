import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { studies,article } from '@/lib/research'
import { notFound } from 'next/navigation'
import Markdown from 'react-markdown'
import Image from 'next/image'
type Props={params:Promise<{slug:string}>}
export const dynamicParams=false
export const generateStaticParams=()=>studies().map(({slug})=>({slug}))
async function find({params}:Props){
 const {slug}=await params
 return studies().find(s=>s.slug===slug)??notFound()
}
export async function generateMetadata(props:Props){
 const s=await find(props)
 return {title:s.title,description:s.summary,keywords:s.keywords,alternates:{canonical:s.url},
 openGraph:{title:s.title,description:s.summary,url:s.url,type:'article' as const,images:['https://www.moitruonghtc.com/research/'+s.slug+'/'+s.coverImage]},
 other:{citation_pdf_url:s.pdfUrl,citation_title:s.title,citation_publication_date:String(s.year),citation_author:'CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC'}}
}
export default async function Page(props:Props){
 const s=await find(props)
 const data={'@context':'https://schema.org','@type':'ScholarlyArticle',headline:s.title,url:s.url,description:s.summary,datePublished:String(s.year),author:{'@type':'Organization',name:'CÔNG TY TNHH TÀI NGUYÊN VÀ MÔI TRƯỜNG HTC'},encoding:{'@type':'MediaObject',contentUrl:s.pdfUrl,encodingFormat:'application/pdf'},identifier:s.zenodoDoi??s.code}
 const buttons=<div className="my-8 flex flex-wrap gap-3 font-semibold">
 <a className="rounded-lg bg-brand-800 px-5 py-3 text-white" href={s.pdfUrl}>Tải toàn văn PDF (PA1)</a>
 <a className="rounded-lg border px-5 py-3 aria-disabled:text-slate-500" aria-disabled={!s.zenodoDoi} href={s.zenodoDoi?'https://doi.org/'+s.zenodoDoi:undefined}>Dữ liệu tái lập &amp; DOI (Zenodo){!s.zenodoDoi&&' · Chờ công bố'}</a></div>
 return <><Header/><main className="max-w-4xl mx-auto px-6 pt-40 pb-20 text-slate-800">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>
 <p className="font-bold text-brand-800">{s.code} · {s.year}</p>
 <h1 className="mt-4 text-4xl font-bold leading-tight">{s.title}</h1>{buttons}
 <article className="text-lg leading-8 [&_p]:mb-5 [&_h2]:my-6 [&_h2]:text-2xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-6"><Markdown>{article(s.slug)}</Markdown></article>
 {s.figures.map(f=><figure key={f.file} className="my-10"><Image width={1500} height={850} className="w-full h-auto" src={'/research/'+s.slug+'/'+f.file} alt={f.caption}/><figcaption className="mt-3 text-center text-slate-600">{f.caption}</figcaption></figure>)}
 {buttons}</main><Footer/></>
}

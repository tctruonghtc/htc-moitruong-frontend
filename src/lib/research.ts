import fs from 'node:fs'
import path from 'node:path'
const root = path.join(process.cwd(),'content','research')
export const base = 'https://www.moitruonghtc.com/nghien-cuu-khoa-hoc'
type Meta = { title:string; summary:string; year:number; code:string; pdfUrl:string; keywords:string[]; zenodoDoi:string|null; coverImage:string; figures:{file:string;caption:string}[] }
export function studies(){
 return fs.readdirSync(root).filter(s=>/^[a-z0-9-]+$/.test(s)&&fs.existsSync(path.join(root,s,'meta.json'))).map(slug=>{
  const m:Meta=JSON.parse(fs.readFileSync(path.join(root,slug,'meta.json'),'utf8'))
  if(![m.title,m.summary,m.code,...m.keywords].every(x=>typeof x==='string'&&x.trim()) ||
    !Number.isInteger(m.year)||m.pdfUrl!=='https://files.moitruonghtc.com/nghien-cuu/'+m.code+'.pdf'||
    !(m.zenodoDoi===null||/^10\.5281\/zenodo\.\d+$/.test(m.zenodoDoi))||
    !m.figures.some(f=>f.file===m.coverImage)||m.figures.length<4||m.figures.length>6||
    m.figures.some(f=>!f.caption||!/^[\w-]+\.webp$/.test(f.file)||!fs.existsSync(path.join(root,slug,'images',f.file)))) throw Error('Invalid research metadata: '+slug)
  return {...m,slug,url:base+'/'+slug}
 }).sort((a,b)=>b.year-a.year||b.code.localeCompare(a.code))
}
export const article=(slug:string)=>fs.readFileSync(path.join(root,slug,'article.md'),'utf8')

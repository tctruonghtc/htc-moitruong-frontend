// Run manually at the repository root with Node and sharp when cover copy changes.
import { readFileSync, mkdirSync } from 'node:fs'
import sharp from 'sharp'
const data = JSON.parse(readFileSync('src/lib/research-covers.json', 'utf8'))
mkdirSync('public/research-covers', { recursive: true })
const many = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('')
const river = '<path d="M54 -90 Q350 110 172 216 T235 424 T240 750" stroke="#7adacb" stroke-width="70" opacity=".29"/><path d="M27 -66 Q313 110 152 190 T212 453 T202 750 M77 -110 Q400 117 187 246 T260 399 T277 760" stroke-width="4"/>'
const marker = (x,y) => '<circle cx="'+x+'" cy="'+y+'" r="34" stroke="#f5ce80" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="12" fill="#f5ce80" stroke="none"/>'
const grid = many(14,i=>'<path d="M'+i*40+' 0v640M0 '+i*48+'h550" />')
const tank = '<ellipse cx="221" cy="228" rx="156" ry="63"/><path d="M65 228v167a156 63 0 0 0 312 0V228M65 340a156 63 0 0 0 312 0M65 286a156 63 0 0 0 312 0" />'
const art = {
  tank: tank+'<path d="M90 228h260M221 170v216M139 365l82 21 92-18M201 205h40v35h-40z" stroke="#ffd381"/>',
  baffle: '<g transform="translate(60 184) skewY(-12)"><rect width="324" height="265" y="42" rx="6"/><path d="M162 43v206M0 307v54h324v-54M162 249v48" /><path d="M-25 100H92v169H240V100h119" stroke="#f3ce83" stroke-dasharray="12 14"/></g>',
  drops: many(3,i=>'<g transform="translate('+(80+i*125)+' '+(i===1?255:175)+')"><path d="M0 0Q-90 135 0 136Q90 135 0 0Z" stroke="'+(i===1?'#ffd381':'#b1efeb')+'"/></g>')+'<path d="M35 416h352M85 448h252"/>',
  cyclone:'<path d="M99 174h242v128L246 457v60h-53v-60L99 302ZM197 174V94h50v80M99 188H30v66h69M99 302h242"/>'+many(5,i=>'<ellipse cx="220" cy="'+(228+44*i)+'" rx="'+(97-i*17)+'" ry="20" stroke="#ffd381" transform="rotate(-8 220 '+(228+44*i)+')"/>'),
  tower:'<rect x="128" y="141" width="178" height="356" rx="50"/><path d="M194 141V79h42v62M128 423H56v-50h72M306 441h75V216H153M128 342h178M128 390h178"/>'+many(4,i=>'<path d="M'+(163+i*35)+' 229l-9 81m9-81 9 81" stroke="#ffd381" stroke-width="3" stroke-dasharray="4 12"/>'),
  filter:'<path d="M46 435V222h346v213H46ZM46 222l100-96h150l96 96M161 435V222M277 435V222M194 126v-48h54v48"/>'+many(9,i=>'<rect x="'+(66+i*35)+'" y="258" width="27" height="136" fill="'+(i<3?'#ffcb79':'#b6ede3')+'" fill-opacity=".45" stroke-width="2"/>'),
  grid:'<g stroke-width="1" opacity=".4">'+grid+'</g>'+river+marker(129,290),
  bank:river+'<path d="M-5 230h116v38H-5" stroke="#ffd381"/>'+marker(111,249),
  reach:river+marker(208,101)+marker(142,339)+marker(301,464),
  estuary:'<path d="M408 68Q120 245 227 398T180 620 M37 60Q42 240 200 289M455 462Q291 300 213 310" stroke-width="35" opacity=".4"/><path d="M408 68Q120 245 227 398T180 620 M37 60Q42 240 200 289M455 462Q291 300 213 310"/>'+marker(197,301)
}
for(const [slug,[title,value,label,note,mark]] of Object.entries(data)){
  const code=slug==='index'?'HTC-SCI':slug.slice(0,-5).toUpperCase()
  const text=(v,y,size,color,weight=700)=>'<text x="66" y="'+y+'" font-family="Arial" font-weight="'+weight+'" font-size="'+size+'" fill="'+color+'">'+v.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>'
  const end=slug.includes('-02')?'#1b6384':slug.includes('-01')?'#056c65':'#115979'
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="bg" x2="1" y2=".45"><stop stop-color="#092b40"/><stop offset="1" stop-color="'+end+'"/></linearGradient></defs><rect width="1200" height="630" fill="url(#bg)"/><g transform="translate(756 0)" fill="none" stroke="#adeadd" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><circle cx="220" cy="315" r="213" opacity=".15" stroke-width="2"/><circle cx="220" cy="315" r="248" opacity=".13" stroke-width="2" stroke-dasharray="7 12"/>'+art[mark]+'</g><path d="M66 125H730" stroke="#b2e0dc" opacity=".4"/>'+text(code+'    /    '+(note.includes('Preprint')?'PREPRINT':'HTC RESEARCH'),87,31,'#98ead0')+text(title,214,52,'white')+text(value,350,value.length>11?91:106,'#ffda91')+text(label,443,36,'white')+text(note,524,34,'#c5ece8',400)+'</svg>'
  await sharp(Buffer.from(svg)).png({palette:true,quality:96}).toFile('public/research-covers/'+slug+'.png')
}

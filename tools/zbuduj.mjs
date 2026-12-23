// Buduje catalog.json z listy wybor.txt i sprawdza na YouTube każdy film z osobna.
// Użycie: node tools/zbuduj.mjs          (Node 18+, wymaga dostępu do www.youtube.com)
import {readFileSync,writeFileSync} from 'node:fs';
import {execFile} from 'node:child_process';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const KANALY=JSON.parse(readFileSync(join(here,'kanaly.json'),'utf8'));

const picks=[];let grp;
for(const raw of readFileSync(join(here,'wybor.txt'),'utf8').split('\n')){
  const l=raw.trim();if(!l||l.startsWith('#'))continue;
  if(l[0]==='@'){const [w,ch,lang]=l.slice(1).split(/\s+/);if(!KANALY[ch])throw Error('Nieznany kanał '+ch);grp={w,ch,lang};continue}
  const m=l.match(/^([\w-]{11})(\*)?(?:\s*=\s*(.+))?$/);if(!m)throw Error('Zły wiersz: '+l);
  picks.push({id:m[1],...grp,top:!!m[2],own:m[3]});
}
const dup=picks.filter((p,i)=>picks.findIndex(q=>q.id===p.id)!==i);
if(dup.length)throw Error('Powtórzone: '+dup.map(d=>d.id));

const curl=(url,body)=>new Promise(ok=>execFile('curl',['-s','-m','25','--compressed',...(body?['-H','content-type: application/json','-d',JSON.stringify(body)]:[]),url],{maxBuffer:3e7},(e,o)=>ok(o||'')));
const strip=t=>t
  .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu,'')
  .replace(/\s*[|I]\s*Quelle Histoire.*$/,'').replace(/\s*[-–]\s*C['’]est [Pp]as [Ss]orcier.*$/,'')
  .replace(/\s*\|\s*Sezon.*$/,'').replace(/\s*\|\s*Księga Ksiąg.*$/,'').replace(/\s*\|\s*SciShow Kids.*$/i,'')
  .replace(/\s*#\d+\s*\|.*$/,'').replace(/\s*[|I]\s*(Film Edukacyjny|Być jak Ignacy|Fundacja|Naukowa Karuzela|National Geographic).*$/i,'')
  .replace(/\s*[-–|]\s*Fabryki w Polsce.*$/i,'').replace(/\s*\[.*?\]\s*$/,'').replace(/\s+/g,' ').trim();

// oEmbed to publiczny interfejs YouTube do osadzania: podaje tytuł i kanał filmu,
// a odmawia, gdy film usunięto, ukryto albo gdy autor zabronił osadzania.
const DUR=JSON.parse(readFileSync(join(here,'dlugosci.json'),'utf8'));
async function check(p){
  let code='';
  for(let n=0;n<3;n++){
    const o=await curl(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${p.id}`);
    try{const j=JSON.parse(o);return{...p,yt:j.title,author:j.author_name,url:j.author_url,dur:DUR[p.id]||0}}catch{code=o.slice(0,40)}
    await new Promise(r=>setTimeout(r,800*(n+1)));
  }
  return{...p,bad:'nie do osadzenia: '+(code||'brak odpowiedzi')};
}
const res=[];let i=0;
await Promise.all(Array.from({length:6},async()=>{while(i<picks.length){const k=i++;res[k]=await check(picks[k])}}));
for(const r of res)if(!r.bad&&!r.dur)r.bad='brak długości';
const autorzy={};for(const r of res)if(!r.bad)(autorzy[r.ch]??=new Set).add(r.author);
writeFileSync(join(here,'raport.json'),JSON.stringify(res,null,1));
const ok=res.filter(r=>!r.bad);
const used=new Set(ok.map(r=>r.ch));
writeFileSync(join(here,'..','catalog.json'),'{"channels":[\n'+Object.entries(KANALY).filter(([k])=>used.has(k)).map(([id,c])=>JSON.stringify({id,name:c.name,why:c.why})).join(',\n')
 +'\n],"videos":[\n'+ok.map(r=>JSON.stringify({id:r.id,title:r.own||strip(r.yt),w:r.w,ch:r.ch,lang:r.lang,dur:r.dur,...(r.top?{top:true}:{})})).join(',\n')+'\n]}\n');
console.log(`Sprawdzone: ${res.length}, w katalogu: ${ok.length}, odrzucone: ${res.length-ok.length}`);
for(const r of res)if(r.bad)console.log('  ✗',r.id,r.ch,'|',r.bad,'|',r.yt||'');
for(const [k,v] of Object.entries(autorzy))console.log(k,'→',[...v].join(' | '));

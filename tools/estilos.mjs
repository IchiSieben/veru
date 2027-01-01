// Busca estilos que se pisan y clases sin uso. Uso, desde la raíz: node tools/estilos.mjs
import {createRequire} from 'module';const r=createRequire(import.meta.url);const postcss=r('postcss');import fs from 'fs';
const seen=new Map();
for(const f of ['tokens','app','home','pages']){const root=postcss.parse(fs.readFileSync(`src/styles/${f}.css`,'utf8'));
 root.walkRules(u=>{let c='',p=u.parent,kf=false;while(p&&p.type!=='root'){if(p.type==='atrule'){if(/keyframes/.test(p.name))kf=true;c='@'+p.name+' '+p.params+' '+c}p=p.parent}if(kf)return;
  for(const s of u.selectors)u.each(d=>{if(d.type!=='decl')return;const k=s+' { '+d.prop;const a=seen.get(k)||[];a.push({c,v:d.value,at:f+':'+d.source.start.line});seen.set(k,a)})})}
console.log('== MISMA regla+propiedad repetida en el mismo contexto');
for(const [k,a] of seen){const g={};a.forEach(x=>(g[x.c]??=[]).push(x));for(const c in g)if(g[c].length>1)console.log(k,'|',c,'|',g[c].map(x=>x.at+'='+x.v).join('  ->  '))}
console.log('== propiedad definida en 3+ contextos');
for(const [k,a] of seen)if(new Set(a.map(x=>x.c)).size>2)console.log(k,'|',a.map(x=>x.at+' ['+x.c.trim()+'] '+x.v).join(' ; '));
// clases sin uso
const src=[];const w=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>e.isDirectory()?w(d+'/'+e.name):/\.(astro|js|ts|json)$/.test(e.name)&&src.push(fs.readFileSync(d+'/'+e.name,'utf8')));w('src');const T=src.join('\n');
const cls=new Set();for(const k of seen.keys())for(const m of k.split(' { ')[0].matchAll(/[.#]([\w-]+)/g))cls.add(m[1]);
console.log('== sin uso:',[...cls].filter(c=>!T.includes(c)).join(' '));

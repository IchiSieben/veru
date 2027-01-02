// golpe de vista: capturas y cuántas prendas completas (foto+precio) se ven sin bajar
// Uso: npm run build && npx astro preview --port 4501, y en otra terminal: node tools/golpe.mjs
import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});const U='http://localhost:4501',O='/tmp/veru-golpe/';fs.mkdirSync(O,{recursive:true});
const V=[[2560,1000],[2560,1300],[1920,900],[1536,730],[1366,650],[1280,600],[1024,700],[820,1100],[844,390],[390,700],[360,640]];
await Promise.all(V.map(async([w,h])=>{const m=w<900;const p=await(await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,reducedMotion:'reduce'})).newPage();
 for(const [k,u] of [['home','/'],['ropa','/ropa/'],['pdp','/producto/vestido-retama/'],['zap','/producto/sandalia-oro/']]){await p.goto(U+u);await p.waitForTimeout(300);await p.screenshot({path:`${O}${k}_${w}x${h}.png`});
  const r=await p.evaluate(()=>{const H=innerHeight,f=e=>{const r=e.getBoundingClientRect();return r.height>0&&r.top>=0&&r.bottom<=H+1};const c=[...document.querySelectorAll('.grid .card')];const g=document.querySelector('.grid');
   const q=s=>{const e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().bottom):null};
   return {completas:c.filter(e=>{const r=e.getBoundingClientRect();if(!r.height)return false;const pr=e.querySelector('.card__price').getBoundingClientRect();return r.top>=0&&pr.bottom<=H}).length,asoman:c.filter(e=>!e.hidden&&e.getBoundingClientRect().top<H-60).length,cols:g?getComputedStyle(g).gridTemplateColumns.split(' ').length:0,grid:g?Math.round(g.getBoundingClientRect().top):0,hero:q('.hero'),buy:q('.hslide.is-on .hslide__buy'),nav:q('.hero__nav'),add:q('#pdpAdd'),sc:document.documentElement.scrollWidth-document.documentElement.clientWidth}});
  console.log(`${w}x${h}`,k,JSON.stringify(r))}}));await b.close();

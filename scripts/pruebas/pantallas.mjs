// Mide la tienda en 13 tamanos de pantalla, de 320 a 1920, parada y acostada.
// Falla si algo se sale de costado. El detalle queda en .auditoria/pantallas.json.
// Uso: npm run prueba:pantallas
import { abrirNavegador, DIST, SALIDA } from './comun.mjs';
import { createServer } from 'http';import { readFileSync, existsSync, statSync } from 'fs';import { extname, join } from 'path';
const RAIZ_DIST=process.env.DIST||DIST;
const CATS=['Alimento','Juguetes','Higiene y Cuidado','Ropa','Snacks','Paseo y transporte','Camas y mantas','Comederos y bebederos'];
const BASE=Array.from({length:8},(_,i)=>({nombre:['Collar ajustable premium','Pelota','Alimento balanceado para perro adulto raza grande 15 kg','Cama suave XL','Arnés','Mordedor de cuerda','Rascador','Túnel de exploración plegable'][i],precio:9000+i*7310,descripcion:'Descripción de prueba.',activo:true}));
const FOTOS=['collar-ajustable-premium.jpg','pelota-interactiva.jpg','bebedero-automatico.jpg','cama-suave-xl.jpg','arnes-ergonomico.jpg','mordedor-de-cuerda.jpg','juguete-rascador-gato.jpg','tunel-de-exploracion.jpg'];
const PRODS=[];let id=1;CATS.forEach((c,i)=>{for(let k=0;k<6;k++)PRODS.push({...BASE[(i+k)%BASE.length],id:id++,categoria:c,imagen:FOTOS[i],stock:5})});
const M={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.png':'image/png'};
const s=createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/api/productos'){r.writeHead(200,{'Content-Type':'application/json'});return r.end(JSON.stringify(PRODS));}if(u.startsWith('/api/')){r.writeHead(u==='/api/auth/me'?401:200,{'Content-Type':'application/json'});return r.end('{"ok":true}');}let f=join(RAIZ_DIST,u);if(!existsSync(f)||statSync(f).isDirectory())f=join(RAIZ_DIST,'index.html');r.writeHead(200,{'Content-Type':M[extname(f)]||'x'});r.end(readFileSync(f));});
await new Promise(r=>s.listen(4803,r));
import { writeFileSync } from 'fs';
const b=await abrirNavegador();
const T=[['320',320,568,1],['360',360,740,1],['390',390,844,1],['430',430,932,1],['844h',844,390,1],['768',768,1024,1],['820',820,1180,1],['1024t',1024,1366,1],['1024',1024,768,0],['1180h',1180,820,1],['1280',1280,800,0],['1440',1440,900,0],['1920',1920,1080,0]];
const R=[['home','/'],['priv','/privacidad'],['hecha','/hecha-por']];
const res={};
const medir=()=>{const vw=innerWidth,coarse=matchMedia('(pointer: coarse)').matches;
 const vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.closest('[inert],[aria-hidden="true"]')};
 const sel=e=>(e.tagName.toLowerCase()+'.'+String(e.className).split(' ')[0]).slice(0,40);
 const fuera=[...document.querySelectorAll('body *')].filter(e=>{if(!vis(e))return false;const r=e.getBoundingClientRect();if(r.right<=vw+1&&r.left>=-1)return false;let p=e.parentElement;while(p){const o=getComputedStyle(p).overflowX;if(o!=='visible'){const pr=p.getBoundingClientRect();if(pr.right<=vw+1)return false}p=p.parentElement}return true}).map(sel);
 const tap=coarse?[...document.querySelectorAll('a,button,[role=button],input,select,summary')].filter(e=>{if(!vis(e))return false;const r=e.getBoundingClientRect();if(r.bottom<0)return false;const inline=e.tagName==='A'&&getComputedStyle(e).display==='inline'&&e.closest('p,li');return !inline&&(r.height<44||r.width<44)}).map(e=>{const r=e.getBoundingClientRect();return sel(e)+' '+Math.round(r.width)+'x'+Math.round(r.height)}):[];
 const chico=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>2)&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>sel(e)+' '+getComputedStyle(e).fontSize);
 const inp=[...document.querySelectorAll('input,textarea,select')].filter(e=>vis(e)&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>sel(e)+' '+getComputedStyle(e).fontSize);
 const u=a=>[...new Set(a)].slice(0,8);
 return {sw:document.documentElement.scrollWidth,vw,alto:document.documentElement.scrollHeight,hamb:!!document.querySelector('.navbar__toggle')&&getComputedStyle(document.querySelector('.navbar__toggle')).display!=='none',fuera:u(fuera),tap:u(tap),tapN:tap.length,chico:u(chico),inp:u(inp)}};
for(const [n,w,h,t] of T){const c=await b.newContext({viewport:{width:w,height:h},isMobile:!!t&&w<1100,hasTouch:!!t,deviceScaleFactor:1});const p=await c.newPage();await p.route(/onrender\.com/,r=>r.fulfill({status:200,body:'{}'}));
 for(const [k,u] of R){await p.goto('http://127.0.0.1:4803'+u);await p.waitForTimeout(k==='home'?6500:1800);if(k==='home'&&!(await p.locator('.product-card').count()))throw new Error(`${n}: la tienda no se dibujo, no hay productos en la portada`);res[n+'_'+k]=await p.evaluate(medir);if(['320','390','768','844h','1024','1440','1920','1024t'].includes(n)&&k==='home'){await p.screenshot({path:`${SALIDA}/pantallas-${n}.png`,fullPage:true})}}
 if(n==='390'||n==='768'){await p.goto('http://127.0.0.1:4803/');await p.waitForTimeout(6000);
   // css hover sin gate
   res.hover=await p.evaluate(()=>{const out=[];const walk=(rules,gated)=>{for(const r of rules){if(r.cssRules&&r.media){walk(r.cssRules,gated||/hover:\s*hover|pointer:\s*fine/.test(r.media.mediaText))}else if(r.cssRules&&!r.selectorText){walk(r.cssRules,gated)}else if(r.selectorText&&r.selectorText.includes(':hover')&&!gated){const st=r.style;const mueve=['transform','translate','scale','background','background-color','color','border-color','box-shadow','opacity'].filter(x=>st.getPropertyValue(x));if(mueve.length)out.push(r.selectorText.slice(0,70)+' {'+mueve.join(',')+'}')}}};for(const s of document.styleSheets){try{walk(s.cssRules,false)}catch(e){}}return out});
 }
 await c.close()}
writeFileSync(`${SALIDA}/pantallas.json`,JSON.stringify(res,null,1));
const malas=Object.entries(res).filter(([k,v])=>k!=='hover'&&(v.sw>v.vw||v.fuera.length));
for(const [k,v] of Object.entries(res)) if(k!=='hover') console.log(`${v.sw>v.vw||v.fuera.length?'✗':'✓'} ${k.padEnd(14)} ancho ${v.sw}/${v.vw}${v.fuera.length?' se sale: '+v.fuera.join(', '):''}${v.tapN?` · ${v.tapN} botones de menos de 44 px`:''}`);
console.log(malas.length?`\n${malas.length} pantallas con algo afuera`:'\nNada se sale de costado');
await b.close();s.close();

if(malas.length) process.exit(1);

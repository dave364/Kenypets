// Recorre la tienda como una persona y anota lo que pasa en cada paso.
// Uso: npm run prueba:tienda
// Para comparar dos versiones: DIST=carpeta TAG=antes npm run prueba:tienda, y
// despues lo mismo con TAG=despues. Las salidas quedan en .auditoria/.
import { abrirNavegador, DIST, SALIDA } from './comun.mjs';
import { createServer } from 'http';
import { readFileSync, existsSync, statSync, writeFileSync } from 'fs';
import { extname, join } from 'path';
const ROOT=process.env.DIST||DIST, PORT=+(process.env.PORT||4801), TAG=process.env.TAG||'prueba';
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const CATS=['alimento','juguetes','accesorios','ropa','higiene','snacks'];
const PRODS=Array.from({length:60},(_,i)=>({id:i+1,nombre:`Producto número ${i+1}`,precio:9000+i*731,categoria:CATS[i%6],imagen:'/logo.webp',stock:(i%7)?6:0,descripcion:'Descripción.'}));
const json=(s,o,st=200)=>{s.writeHead(st,{'Content-Type':'application/json'});s.end(JSON.stringify(o));};
const srv=createServer((q,s)=>{const r=q.url.split('?')[0];
  const m=r.match(/^\/api\/productos\/(\d+)/); if(m) return json(s,PRODS[+m[1]-1]||{},PRODS[+m[1]-1]?200:404);
  if(r==='/api/productos') return json(s,PRODS);
  if(r==='/api/health') return json(s,{ok:true});
  let p=join(ROOT,r); if(!existsSync(p)||statSync(p).isDirectory())p=join(ROOT,'index.html');
  s.writeHead(200,{'Content-Type':MIME[extname(p)]||'application/octet-stream'}); s.end(readFileSync(p));});
await new Promise(r=>srv.listen(PORT,r));
const b=await abrirNavegador();
const R={}; const errores=[];
async function pagina(w,h){
  const pg=await b.newPage({viewport:{width:w,height:h}});
  pg.on('pageerror',e=>errores.push(`[${w}] ${String(e).slice(0,140)}`));
  pg.on('console',m=>{ if(m.type()==='error' && !/401/.test(m.text())) errores.push(`[${w}] consola: ${m.text().slice(0,140)}`); });
  await pg.route(/onrender\.com/,r=>r.fulfill({status:401,contentType:'application/json',body:'{}'}));
  await pg.route(/onrender\.com\/api\/health/,r=>r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'}));
  await pg.route(/onrender\.com\/api\/productos\/\d+/,r=>{const id=+r.request().url().match(/(\d+)$/)[1];r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(PRODS[id-1])});});
  return pg;
}
const paso=async(nombre,fn)=>{ try{ R[nombre]=await fn(); }catch(e){ R[nombre]='FALLO: '+String(e.message||e).split('\n')[0].slice(0,100); } };
const tarjetas=pg=>pg.locator('.product-card').count();

// ---------- escritorio ----------
let pg=await pagina(1440,900);
await pg.goto(`http://127.0.0.1:${PORT}/`,{waitUntil:'networkidle'}); await pg.waitForTimeout(1200);
await paso('01 tarjetas al entrar', ()=>tarjetas(pg));
await paso('02 buscar "número 7"', async()=>{ await pg.fill('.products__buscador input','número 7'); await pg.waitForTimeout(500); return tarjetas(pg); });
await paso('03 limpiar busqueda', async()=>{ await pg.click('.products__buscador-limpiar'); await pg.waitForTimeout(400); return tarjetas(pg); });
await paso('04 filtro de categoria', async()=>{ const f=pg.locator('.products__filter-btn'); const n=await f.count(); await f.nth(Math.min(2,n-1)).click(); await pg.waitForTimeout(400); return `${n} botones, ${await tarjetas(pg)} tarjetas, activo: ${(await f.nth(Math.min(2,n-1)).innerText()).trim()}`; });
await paso('05 volver a todos', async()=>{ await pg.locator('.products__filter-btn').first().click(); await pg.waitForTimeout(400); return tarjetas(pg); });
await paso('06 pagina siguiente', async()=>{ await pg.click('[aria-label="Página siguiente"]'); await pg.waitForTimeout(500); return (await pg.locator('.products__paginador-info').innerText()).replace(/\s+/g,' '); });
await paso('07 agregar desde la grilla', async()=>{ await pg.evaluate(()=>window.scrollTo(0,document.querySelector('.products__grid').offsetTop-100)); const btn=pg.locator('.product-card__btn:not([disabled])').first(); const a=(await btn.innerText()).trim(); await btn.click(); await pg.waitForTimeout(250); const d=(await btn.innerText()).trim(); return `${a} -> ${d}, carrito: ${await pg.locator('.cart-fab__numero').innerText()}`; });
await paso('08 abrir carrito', async()=>{ await pg.waitForTimeout(1700); await pg.click('.cart-fab'); await pg.waitForTimeout(500); return `${await pg.locator('.cart-item').count()} item(s)`; });
await paso('09 sumar uno', async()=>{ const bs=pg.locator('.cart-item__cantidad button'); await bs.last().click(); await pg.waitForTimeout(300); return (await pg.locator('.cart-item__cantidad').innerText()).replace(/\s+/g,' '); });
await paso('10 quitar', async()=>{ await pg.click('.cart-item__quitar'); await pg.waitForTimeout(400); return (await pg.locator('.cart-vacio').count())?'carrito vacio':'sigue con items'; });
await paso('11 cerrar carrito', async()=>{ await pg.click('.cart-panel__cerrar'); await pg.waitForTimeout(500); return (await pg.locator('.cart-panel').count())?'sigue abierto':'cerrado'; });
await paso('12 abrir iniciar sesion', async()=>{ await pg.evaluate(()=>window.scrollTo(0,0)); await pg.waitForTimeout(300); await pg.click('.navbar__cuenta-btn--ghost'); await pg.waitForTimeout(500); return (await pg.locator('.auth-modal h2, .auth-modal h3').first().innerText()).trim(); });
await paso('13 pasar a registro', async()=>{ await pg.click('.auth-modal__cambiar'); await pg.waitForTimeout(300); return `${(await pg.locator('.auth-modal h2, .auth-modal h3').first().innerText()).trim()} | campos: ${await pg.locator('.auth-modal input').count()}`; });
await paso('14 escribir y cerrar', async()=>{ await pg.fill('.auth-modal input[type=email]','usuario@ejemplo.test'); await pg.click('.auth-modal__cerrar'); await pg.waitForTimeout(400); return (await pg.locator('.auth-modal').count())?'sigue abierto':'cerrado'; });
await paso('15 corazon sin sesion', async()=>{ await pg.evaluate(()=>window.scrollTo(0,document.querySelector('.products__grid').offsetTop-100)); await pg.locator('.product-card__fav').first().click(); await pg.waitForTimeout(500); const m=await pg.locator('.auth-modal').count(); if(m) await pg.click('.auth-modal__cerrar'); return m?'pide iniciar sesion':'no pasa nada'; });
await paso('16 escape cierra el modal', async()=>{ await pg.click('.navbar__cuenta-btn--ghost'); await pg.waitForTimeout(400); await pg.keyboard.press('Escape'); await pg.waitForTimeout(400); return (await pg.locator('.auth-modal').count())?'sigue abierto':'cerrado'; });
await pg.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});
await pg.evaluate(()=>window.scrollTo(0,0)); await pg.reload({waitUntil:'networkidle'}); await pg.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'}); await pg.waitForTimeout(1500);
await pg.screenshot({path:`${SALIDA}/e2e-${TAG}-1440.png`,fullPage:true});
await pg.close();

// ---------- celular ----------
pg=await pagina(390,844);
await pg.goto(`http://127.0.0.1:${PORT}/`,{waitUntil:'networkidle'}); await pg.waitForTimeout(1200);
await paso('17 abrir menu', async()=>{ await pg.click('.navbar__toggle'); await pg.waitForTimeout(700); return `${await pg.locator('.navbar__panel a, .navbar__panel button').count()} enlaces, abierto=${await pg.locator('.navbar__panel.open').count()===1}`; });
await paso('18 cerrar con la hamburguesa', async()=>{ await pg.click('.navbar__toggle'); await pg.waitForTimeout(700); return `abierto=${await pg.locator('.navbar__panel.open').count()===1}`; });
await pg.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'}); await pg.waitForTimeout(800);
await pg.screenshot({path:`${SALIDA}/e2e-${TAG}-390.png`,fullPage:true});
await paso('19 ficha de producto', async()=>{ await pg.goto(`http://127.0.0.1:${PORT}/p/7-producto-numero-7`,{waitUntil:'networkidle'}); await pg.waitForTimeout(1200); return (await pg.locator('.detalle h1').innerText()).trim(); });
await paso('20 agregar en la ficha', async()=>{ const btn=pg.locator('.detalle__btn--principal').first(); await btn.click(); await pg.waitForTimeout(250); return (await btn.innerText()).trim(); });
await paso('21 /hecha-por', async()=>{ await pg.goto(`http://127.0.0.1:${PORT}/hecha-por`,{waitUntil:'networkidle'}); await pg.waitForTimeout(900); return (await pg.locator('h1').first().innerText()).trim().slice(0,50); });
await paso('22 direccion inexistente', async()=>{ await pg.goto(`http://127.0.0.1:${PORT}/esto-no-existe`,{waitUntil:'networkidle'}); await pg.waitForTimeout(900); return (await pg.locator('h1').first().innerText()).trim().slice(0,50); });
await paso('23 /admin', async()=>{ await pg.goto(`http://127.0.0.1:${PORT}/admin`,{waitUntil:'networkidle'}); await pg.waitForTimeout(1200); return (await pg.locator('h1,h2').first().innerText()).trim().slice(0,50); });
await pg.close(); await b.close(); srv.close();
R['errores']=errores.length?errores:'ninguno';
writeFileSync(`${SALIDA}/e2e-${TAG}.json`,JSON.stringify(R,null,1));
console.log(JSON.stringify(R,null,1));

if(errores.length||Object.values(R).some(v=>String(v).startsWith('FALLO'))) process.exit(1);

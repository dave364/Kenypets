// Recorre el panel de administracion con datos inventados, sin tocar la API real.
// Uso: npm run prueba:panel
import { abrirNavegador, DIST, SALIDA } from './comun.mjs';
import { createServer } from 'http';
import { readFileSync, existsSync, statSync, writeFileSync } from 'fs';
import { extname, join } from 'path';
const ROOT=process.env.DIST||DIST, PORT=+(process.env.PORT||4802), TAG=process.env.TAG||'prueba';
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'};
const PRODS=Array.from({length:8},(_,i)=>({id:i+1,nombre:`Producto ${i+1}`,precio:9000+i*500,categoria:'alimento',imagen:'/logo.webp',stock:i,descripcion:'x',activo:true}));
const srv=createServer((q,s)=>{const r=q.url.split('?')[0]; if(r.startsWith('/api/')){s.writeHead(200,{'Content-Type':'application/json'});return s.end(r==='/api/productos'?JSON.stringify(PRODS):'{"ok":true}');}
  let p=join(ROOT,r); if(!existsSync(p)||statSync(p).isDirectory())p=join(ROOT,'index.html'); s.writeHead(200,{'Content-Type':MIME[extname(p)]||'application/octet-stream'}); s.end(readFileSync(p));});
await new Promise(r=>srv.listen(PORT,r));
const RESP={
  '/api/auth/login':{token:'t',usuario:{id:1,nombre:'David',email:'usuario@ejemplo.test',rol:'admin'}},
  '/api/resumen':{mes:'2026-12',es_mes_actual:true,mes_anterior:{mes:'2026-11',total:30000,pedidos:2,ticket_promedio:15000},ventas:{pedidos:3,ticket_promedio:12000,total:36000},
     mas_vendidos:[{producto_id:1,nombre:'Producto 1',unidades:2,monto:18000}],por_dia:[{dia:'2026-12-03',total:12000,pedidos:1},{dia:'2026-12-09',total:24000,pedidos:2}],
     por_estado:{pendiente:{cantidad:1,total:12000},confirmado:{cantidad:0,total:0},entregado:{cantidad:2,total:24000},cancelado:{cantidad:0,total:0}}},
  '/api/pedidos':[{id:1,numero:101,cliente_nombre:'Ana',creado_en:'2026-12-10T12:00:00Z',estado:'pendiente',total:20000,items:[{nombre:'Producto 1',cantidad:1,precio:20000}]}],
  '/api/usuarios':[],
  '/api/productos':PRODS,
};
const b=await abrirNavegador(); const pg=await b.newPage({viewport:{width:1280,height:900}});
const errores=[]; pg.on('pageerror',e=>errores.push(String(e).slice(0,150)));
pg.on('console',m=>{ if(m.type()==='error') errores.push('consola: '+m.text().slice(0,150)); });
await pg.route(/onrender\.com/,r=>{const u=new URL(r.request().url()); const k=Object.keys(RESP).find(k=>u.pathname===k); r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(k?RESP[k]:[])});});
const R={}; const texto=async()=> (await pg.locator('.admin').first().innerText()).replace(/\s+/g,' ').slice(0,170);
await pg.goto(`http://127.0.0.1:${PORT}/#admin`,{waitUntil:'networkidle'}); await pg.waitForTimeout(1000);
R['1 pantalla de entrada']=await texto();
await pg.fill('.admin__login-card input[type=email]','usuario@ejemplo.test'); await pg.fill('.admin__login-card input[type=password]','x');
await pg.click('.admin__login-card button'); await pg.waitForTimeout(1500);
R['2 resumen']=(await pg.locator('body').innerText()).replace(/\s+/g,' ').slice(0,170) + ' || errores: '+JSON.stringify(errores);
for(const [i,n] of [[1,'3 productos'],[2,'4 pedidos'],[3,'5 clientes'],[0,'6 vuelta a resumen']]){ await pg.locator('.admin__tab').nth(i).click(); await pg.waitForTimeout(1000); R[n]=await texto(); }
R['errores']=errores.length?errores:'ninguno';
writeFileSync(`${SALIDA}/admin-${TAG}.json`,JSON.stringify(R,null,1));
await b.close(); srv.close();

console.log(JSON.stringify(R,null,1));
if(errores.length) process.exit(1);

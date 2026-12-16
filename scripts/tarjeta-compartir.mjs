/* TARJETA PARA COMPARTIR (og:image)
   ================================
   Genera public/og-kenypets.jpg, la imagen que muestran WhatsApp, Instagram
   y Facebook al pegar el link. 1200x630, como piden todos.

   Se arma con los mismos archivos de la tienda (logo, letra Kenypets
   Display, foto de Kenobi, paleta), asi que si cambia la marca se corre de
   nuevo y queda igual a la pagina:

     AUDITORIA_NAVEGADOR=/ruta/a/chrome npm run tarjeta

   WhatsApp guarda la vista previa por direccion de imagen: si se cambia la
   tarjeta, conviene cambiarle el nombre al archivo (y en index.html y en
   worker/index.js) para que no siga mostrando la vieja. */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const b64 = (ruta) => readFileSync(join(RAIZ, ruta)).toString("base64");

const fuente = b64("public/fonts/kenypets-display.woff2");
const logo = b64("public/logo.webp");
const foto = b64("src/assets/Image/kenobi-hero.webp");

const huella = (x, y, giro, tam) => `
  <svg class="huella" style="left:${x}px;top:${y}px;width:${tam}px;rotate:${giro}deg" viewBox="0 0 90 100">
    <ellipse cx="20" cy="34" rx="11" ry="14"/><ellipse cx="45" cy="22" rx="11" ry="14.5"/>
    <ellipse cx="70" cy="34" rx="11" ry="14"/>
    <path d="M45 50c15.5 0 27 12 27 26.5S60.5 97 45 97 18 91 18 76.5 29.5 50 45 50z"/>
  </svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: KD; src: url(data:font/woff2;base64,${fuente}) format("woff2"); }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; overflow: hidden; }
.t {
  position: relative; width: 1200px; height: 630px; overflow: hidden;
  background: radial-gradient(circle at 78% 50%, #6a3a70 0%, #522B5B 46%, #2B124C 100%);
  color: #FBE4D8; font-family: system-ui, "Segoe UI", Roboto, sans-serif;
  display: grid; grid-template-columns: 1fr 470px; align-items: center;
  padding: 0 70px 0 84px; gap: 40px;
}
.huella { position: absolute; fill: #FBE4D8; opacity: .07; }
.marca { display: flex; align-items: center; gap: 18px; margin-bottom: 38px; }
.marca .logo { width: 84px; height: 84px; border-radius: 50%; overflow: hidden;
  background: #FBE4D8; border: 3px solid #DFB6B2; flex: none; }
/* logo.webp trae el circulo arriba y la palabra abajo: se muestra solo el
   circulo, porque la palabra ya va al lado y mas grande. */
.marca .logo img { display: block; width: 100%; margin-top: -1px; }
.marca span { font-family: KD; font-size: 40px; letter-spacing: 1px; }
h1 { font-family: KD; font-weight: 400; font-size: 76px; line-height: 1.02;
  letter-spacing: .5px; text-wrap: balance; }
h1 em { font-style: normal; color: #DFB6B2; }
p { font-size: 27px; line-height: 1.4; margin-top: 24px; opacity: .92; max-width: 560px; }
.promo { display: inline-block; margin-top: 34px; padding: 16px 30px 14px;
  border-radius: 999px; background: #FBE4D8; color: #2B124C;
  font-family: KD; font-size: 25px; letter-spacing: .4px; rotate: -2deg; white-space: nowrap; }
.foto { position: relative; width: 470px; height: 470px; }
.foto .marco { width: 100%; height: 100%; border-radius: 50%; overflow: hidden;
  border: 10px solid #FBE4D8; box-shadow: 0 24px 60px rgba(25,0,25,.45); }
.foto .marco img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; }
.nombre { position: absolute; left: 50%; bottom: -6px; translate: -50% 0; rotate: 3deg;
  background: #DFB6B2; color: #2B124C; font-family: KD; font-size: 26px;
  padding: 10px 24px 8px; border-radius: 999px; border: 4px solid #FBE4D8; }
</style></head><body><div class="t">
  ${huella(30, 470, -18, 120)}${huella(560, 20, 22, 90)}${huella(610, 500, 14, 110)}${huella(1080, 30, -12, 90)}
  <div>
    <div class="marca"><div class="logo"><img src="data:image/webp;base64,${logo}" alt=""></div><span>KENYPETS</span></div>
    <h1>Todo para tu <em>mascota</em></h1>
    <p>Alimento, juguetes, ropa, higiene y snacks. Envíos en toda CABA.</p>
    <div class="promo">20% OFF en tu primera compra</div>
  </div>
  <div class="foto">
    <div class="marco"><img src="data:image/webp;base64,${foto}" alt=""></div>
    <div class="nombre">Kenobi</div>
  </div>
</div></body></html>`;

const navegador = await chromium.launch(
  process.env.AUDITORIA_NAVEGADOR ? { executablePath: process.env.AUDITORIA_NAVEGADOR } : { channel: "chrome" }
);
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
await pagina.setContent(html);
await pagina.evaluate(() => document.fonts.ready);
const jpg = await pagina.screenshot({ type: "jpeg", quality: 86 });
writeFileSync(join(RAIZ, "public/og-kenypets.jpg"), jpg);
await navegador.close();
console.log(`public/og-kenypets.jpg (${Math.round(jpg.length / 1024)} KB)`);

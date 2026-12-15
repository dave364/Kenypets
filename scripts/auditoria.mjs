/* AUDITORIA DE LA TIENDA
   ======================
   Uso:  npm run auditoria

   Construye la tienda como se publica y la recorre en un navegador de
   verdad, sin internet: el catalogo, la ficha y la salud de la API se
   contestan desde aca con datos de prueba. Revisa cuatro cosas:

   1. Que la tienda y la ficha de un producto se dibujen, y que agregar
      al carrito funcione. Esta prueba existe porque el 14/12 la ficha de
      producto estuvo en blanco casi doce horas por un hook mal ubicado, y
      nada lo aviso.
   2. Accesibilidad con axe (la misma revision del 14/12 que dejo la
      pagina en cero), en celular, tablet y escritorio, mas las paginas
      de privacidad y terminos.
   3. Que nada se salga de la pantalla para el costado.
   4. La regla de hooks de React (ningun return antes del ultimo hook).

   Termina con codigo 1 si algo falla, asi se puede usar antes de subir.

   EL NAVEGADOR: no se descarga ninguno. Usa el Chrome instalado en la
   compu; si no esta, el Edge. Para usar otro, poner su ruta en la
   variable AUDITORIA_NAVEGADOR. */

import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(RAIZ, ".auditoria", "dist");
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const PUERTO = 4791;

const ANCHOS = [
  ["celular", 390, 844],
  ["tablet", 768, 1024],
  ["escritorio", 1440, 900],
];

/* ---------- datos de prueba ---------- */
const CATEGORIAS = ["alimento", "juguetes", "accesorios", "ropa", "higiene", "snacks"];
const PRODUCTOS = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1,
  nombre: `Producto de prueba ${i + 1}`,
  precio: 9000 + i * 731,
  categoria: CATEGORIAS[i % CATEGORIAS.length],
  imagen: "/logo.webp",
  stock: i % 7 ? 6 : 0,
  descripcion: "Descripción de prueba.",
}));

/* ---------- servidor local ---------- */
const TIPOS = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain",
};
const json = (res, cuerpo, estado = 200) => {
  res.writeHead(estado, { "Content-Type": "application/json" });
  res.end(JSON.stringify(cuerpo));
};
const servidor = createServer((req, res) => {
  const ruta = decodeURIComponent(req.url.split("?")[0]);
  const ficha = ruta.match(/^\/api\/productos\/(\d+)/);
  if (ficha) {
    const p = PRODUCTOS[Number(ficha[1]) - 1];
    return p ? json(res, p) : json(res, { error: "no existe" }, 404);
  }
  if (ruta === "/api/productos") return json(res, PRODUCTOS);
  if (ruta === "/api/health") return json(res, { ok: true });
  if (ruta.startsWith("/api/")) return json(res, {}, 401);
  let archivo = join(DIST, ruta);
  if (!existsSync(archivo) || statSync(archivo).isDirectory()) archivo = join(DIST, "index.html");
  res.writeHead(200, { "Content-Type": TIPOS[extname(archivo)] || "application/octet-stream" });
  res.end(readFileSync(archivo));
});

/* La tienda le habla a la API de Render para todo lo que no es el
   catalogo. Aca se contesta como si nadie hubiera iniciado sesion. */
async function cortarInternet(pagina) {
  await pagina.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) =>
    r.fulfill({ status: 401, contentType: "application/json", body: "{}" })
  );
  await pagina.route(/onrender\.com\/api\/health/, (r) =>
    r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' })
  );
  await pagina.route(/onrender\.com\/api\/productos\/\d+/, (r) => {
    const id = Number(r.request().url().match(/(\d+)$/)[1]);
    r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PRODUCTOS[id - 1]) });
  });
}

async function abrirNavegador() {
  const intentos = process.env.AUDITORIA_NAVEGADOR
    ? [{ executablePath: process.env.AUDITORIA_NAVEGADOR }]
    : [{ channel: "chrome" }, { channel: "msedge" }];
  for (const opciones of intentos) {
    try {
      return await chromium.launch(opciones);
    } catch {
      /* probar el siguiente */
    }
  }
  throw new Error(
    "No encontre Chrome ni Edge. Instala Chrome, o pone la ruta de un navegador en AUDITORIA_NAVEGADOR."
  );
}

/* ---------- las revisiones ---------- */
const fallas = [];
const ok = (texto) => console.log(`  ✓ ${texto}`);
const mal = (texto) => { console.log(`  ✗ ${texto}`); fallas.push(texto); };

async function nuevaPagina(navegador, ancho, alto, nombre) {
  const pagina = await navegador.newPage({ viewport: { width: ancho, height: alto } });
  const errores = [];
  pagina.on("pageerror", (e) => errores.push(String(e.message || e).split("\n")[0]));
  await cortarInternet(pagina);
  pagina.errores = errores;
  pagina.nombre = nombre;
  return pagina;
}

/* Reglas de axe que se apagan, cada una con su razon.

   skip-link: axe trata cualquier enlace a "#algo" como un enlace de
   "saltar al contenido" y exige que ese "#algo" exista en la pagina.
   En la ficha de producto el menu apunta a #products, #about, etc., que
   viven en la portada. No son enlaces de salto: la tienda los atrapa con
   JavaScript y lleva a la portada sin recargar. Probado el 14/12: desde
   la ficha, "Productos" termina en /#products con la grilla arriba y una
   sola carga de pagina. */
const REGLAS_APAGADAS = { ficha: ["skip-link"] };

async function revisarAxe(pagina, donde) {
  await pagina.addScriptTag({ content: AXE });
  const apagadas = REGLAS_APAGADAS[donde] || [];
  const { violations } = await pagina.evaluate(
    (reglas) => window.axe.run(document, {
      resultTypes: ["violations"],
      rules: Object.fromEntries(reglas.map((r) => [r, { enabled: false }])),
    }),
    apagadas
  );
  if (!violations.length) return ok(`${donde}: accesibilidad sin problemas`);
  for (const v of violations) {
    mal(`${donde}: ${v.id} (${v.impact}, ${v.nodes.length}) ${v.help} — ej: ${v.nodes[0]?.target?.join(" ")}`);
  }
}

async function revisarDesborde(pagina, donde) {
  const sobra = await pagina.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  if (sobra > 0) mal(`${donde}: la pagina se sale ${sobra}px para el costado`);
  else ok(`${donde}: nada se sale de la pantalla`);
}

async function principal() {
  console.log("\nConstruyendo la tienda como se publica...");
  execFileSync(process.execPath, [join(RAIZ, "node_modules", "vite", "bin", "vite.js"), "build", "--base=/", "--outDir", DIST, "--emptyOutDir", "--logLevel", "error"], { cwd: RAIZ, stdio: "inherit" });

  console.log("\nRegla de hooks de React");
  /* ESLint sale con error si encuentra CUALQUIER problema (tambien los
     que no son de hooks), asi que se lee lo que imprimio en vez de
     mirar como termino. */
  const salida = spawnSync(process.execPath, [join(RAIZ, "node_modules", "eslint", "bin", "eslint.js"), "src", "--format", "json"], { cwd: RAIZ, encoding: "utf8" }).stdout;
  const hooks = JSON.parse(salida).flatMap((f) =>
    f.messages.filter((m) => m.ruleId === "react-hooks/rules-of-hooks").map((m) => `${f.filePath.replace(RAIZ + "/", "")}:${m.line}`)
  );
  if (hooks.length) hooks.forEach((h) => mal(`hook fuera de lugar en ${h}`));
  else ok("ningun return antes del ultimo hook");

  await new Promise((r) => servidor.listen(PUERTO, "127.0.0.1", r));
  const navegador = await abrirNavegador();
  const base = `http://127.0.0.1:${PUERTO}`;

  try {
    console.log("\nLa tienda");
    for (const [nombre, ancho, alto] of ANCHOS) {
      const p = await nuevaPagina(navegador, ancho, alto, nombre);
      await p.goto(base + "/", { waitUntil: "networkidle" });
      try {
        await p.waitForSelector(".product-card", { timeout: 10000 });
        ok(`${nombre}: se dibujan ${await p.locator(".product-card").count()} productos`);
      } catch {
        mal(`${nombre}: la tienda no muestra productos`);
      }
      await revisarAxe(p, nombre);
      await revisarDesborde(p, nombre);
      p.errores.forEach((e) => mal(`${nombre}: error en la pagina: ${e}`));
      await p.close();
    }

    console.log("\nLa ficha de un producto");
    const p = await nuevaPagina(navegador, 390, 844, "ficha");
    await p.goto(base + "/p/3-producto-de-prueba-3", { waitUntil: "networkidle" });
    try {
      const titulo = (await p.locator(".detalle h1").innerText({ timeout: 10000 })).trim();
      ok(`se dibuja: "${titulo}"`);
      const boton = p.locator(".detalle__btn--principal").first();
      await boton.click();
      await p.waitForTimeout(250);
      const texto = (await boton.innerText()).trim();
      const unidades = await p.locator(".cart-fab__numero").innerText().catch(() => "0");
      if (/agregado/i.test(texto) && unidades === "1") ok("agregar al carrito funciona");
      else mal(`agregar al carrito: el boton dice "${texto}" y el carrito tiene ${unidades}`);
    } catch {
      mal("la ficha de producto queda en blanco");
    }
    await revisarAxe(p, "ficha");
    p.errores.forEach((e) => mal(`ficha: error en la pagina: ${e}`));
    await p.close();

    console.log("\nPaginas sueltas");
    for (const [ruta, titulo] of [["/hecha-por", "Cómo está hecha esta tienda"], ["/privacidad", "Política de privacidad"], ["/terminos", "Términos y condiciones"]]) {
      for (const [nombre, ancho, alto] of [ANCHOS[0], ANCHOS[2]]) {
        const pl = await nuevaPagina(navegador, ancho, alto, ruta);
        await pl.goto(base + ruta, { waitUntil: "networkidle" });
        const h1 = await pl.locator("h1").first().innerText({ timeout: 10000 }).catch(() => null);
        if (h1 && h1.trim() === titulo) ok(`${ruta} en ${nombre}: se dibuja`);
        else mal(`${ruta} en ${nombre}: no se dibuja (titulo: ${h1})`);
        await revisarAxe(pl, `${ruta} ${nombre}`);
        await revisarDesborde(pl, `${ruta} ${nombre}`);
        pl.errores.forEach((e) => mal(`${ruta}: error en la pagina: ${e}`));
        await pl.close();
      }
    }
  } finally {
    await navegador.close();
    servidor.close();
  }

  console.log(
    fallas.length
      ? `\n✗ ${fallas.length} problema(s). Conviene arreglarlos antes de subir.\n`
      : "\n✓ Todo en orden.\n"
  );
  process.exit(fallas.length ? 1 : 0);
}

principal().catch((e) => {
  console.error("\nLa auditoria no pudo correr:", e.message);
  process.exit(2);
});

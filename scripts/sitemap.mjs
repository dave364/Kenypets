// Escribe dist/sitemap.xml despues del build.
//
// Los productos viven en la API, asi que el sitemap no puede ser un archivo
// fijo: habria que acordarse de editarlo cada vez que entra mercaderia. Este
// script los pide al momento de compilar, que es cuando Cloudflare arma el
// sitio.
//
// Si la API no contesta (Render se duerme en el plan gratis), igual escribe
// el sitemap con la portada. Un sitemap corto es mejor que un build caido.

import { writeFile } from "node:fs/promises";

const SITIO = (process.env.SITE_URL || "https://kenypets.castrodavid9872.workers.dev").replace(/\/$/, "");
const API = (process.env.VITE_API_URL || "https://kenypets-api.onrender.com").replace(/\/$/, "");

const slug = (texto = "") =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

const escapar = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function traerProductos() {
  try {
    const ctrl = new AbortController();
    const corte = setTimeout(() => ctrl.abort(), 20000);
    const res = await fetch(`${API}/api/productos`, { signal: ctrl.signal });
    clearTimeout(corte);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const datos = await res.json();
    const lista = Array.isArray(datos) ? datos : datos.productos || [];
    return lista.filter((p) => p && p.id && p.nombre);
  } catch (e) {
    console.warn(`[sitemap] sin productos (${e.message}): va solo la portada`);
    return [];
  }
}

const productos = await traerProductos();
const hoy = new Date().toISOString().slice(0, 10);

const urls = [
  { loc: `${SITIO}/`, prioridad: "1.0", frecuencia: "daily" },
  // La pagina que cuenta quien hizo la tienda. Es la unica de todo el
  // sitio que puede traerle trabajo a alguien, asi que va en el sitemap
  // aunque no se llegue a ella desde el menu.
  { loc: `${SITIO}/hecha-por`, prioridad: "0.9", frecuencia: "monthly" },
  { loc: `${SITIO}/privacidad`, prioridad: "0.3", frecuencia: "yearly" },
  { loc: `${SITIO}/terminos`, prioridad: "0.3", frecuencia: "yearly" },
  ...productos.map((p) => ({
    loc: `${SITIO}/p/${p.id}-${slug(p.nombre)}`,
    prioridad: "0.8",
    frecuencia: "weekly",
  })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapar(u.loc)}</loc>
    <lastmod>${hoy}</lastmod>
    <changefreq>${u.frecuencia}</changefreq>
    <priority>${u.prioridad}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

await writeFile("dist/sitemap.xml", xml);
console.log(`[sitemap] ${urls.length} direcciones`);

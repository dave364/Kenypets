/* global HTMLRewriter */
// Worker de Kenypets.
// - fetch: sirve la tienda (los archivos de /dist) como siempre. Para los
//   links de producto (/p/9-nombre) arma la vista previa con la foto, el
//   nombre y el precio de ESE producto, asi se ve bien al compartirlo por
//   WhatsApp, Instagram o Facebook (esos servicios no ejecutan la pagina,
//   solo leen las etiquetas del HTML).
// - scheduled: cada 10 minutos le pega a la API para que Render no la duerma.
//   Antes lo hacia una tarea de GitHub Actions, pero GitHub la corria
//   cada 4 o 5 horas en vez de cada 10 minutos.

import { esRutaDeLaTienda } from "../src/utils/rutas-publicas.js";

const API_PRODUCCION = "https://kenypets-api.onrender.com";
// En pruebas locales se puede apuntar a otra API con la variable API_URL
const api = (env) => env.API_URL || API_PRODUCCION;

const plata = (n) =>
  "$" + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// Descripcion en una sola linea y cortada, como la muestran las vistas previas
const resumen = (texto, max = 160) => {
  const limpio = (texto || "").replace(/\s+/g, " ").trim();
  return limpio.length > max ? limpio.slice(0, max - 1).trimEnd() + "…" : limpio;
};

// Foto para la vista previa: las de Cloudinary se recortan al formato
// apaisado 1200x630 que usan WhatsApp y Facebook para la tarjeta grande.
function fotoParaCompartir(imagen, origen) {
  // El archivo se llama og-kenobi.jpg. Antes aca decia "/og.jpg", que
  // no existe: un producto sin foto compartido por WhatsApp quedaba sin
  // vista previa. No se notaba porque el servidor contestaba el index
  // con 200 en vez de 404, asi que no habia error en ningun lado: solo
  // una imagen que nunca aparecia. Salto recien al empezar a contestar
  // 404 de verdad.
  if (!imagen) return { url: origen + "/og-kenobi.jpg", ancho: 1200, alto: 630 };
  if (/^https?:\/\//.test(imagen)) {
    if (imagen.includes("res.cloudinary.com") && imagen.includes("/upload/")) {
      return {
        url: imagen
          .replace("/upload/", "/upload/c_pad,b_white,w_1200,h_630,f_jpg,q_auto/")
          // que la direccion tambien termine en .jpg (algunos servicios miran eso)
          .replace(/\.(webp|avif|heic|heif|png|gif)$/i, ".jpg"),
        ancho: 1200,
        alto: 630,
      };
    }
    return { url: imagen };
  }
  return { url: origen + "/products/" + imagen };
}

async function paginaProducto(request, env, url, id) {
  // La pagina en si es siempre el index.html de la tienda
  const pagina = await env.ASSETS.fetch(new Request(new URL("/", url), request));

  let producto = null;
  // Solo cuando la API dice expresamente que ese producto no existe.
  // Si la API tarda, se cae o contesta cualquier otra cosa, el link
  // sale con 200: un producto que existe no puede empezar a dar 404
  // porque Render tardo en despertar.
  let noExiste = false;
  try {
    const res = await fetch(`${api(env)}/api/productos/${id}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) producto = await res.json();
    else if (res.status === 404) noExiste = true;
  } catch {
    // Si la API tarda o falla, va la pagina igual con la vista previa general
  }

  if (noExiste) {
    return new Response(pagina.body, {
      status: 404,
      headers: new Headers(pagina.headers),
    });
  }
  if (!producto) return pagina;

  const titulo = `${producto.nombre} - ${plata(producto.precio)} | KenyPets`;
  const descripcion =
    resumen(producto.descripcion) || `${producto.categoria} en KenyPets. Nuestros amigos primero.`;
  const foto = fotoParaCompartir(producto.imagen, url.origin);
  const enlace = url.origin + url.pathname;

  const poner = (valor) => ({
    element(el) {
      el.setAttribute("content", valor);
    },
  });

  const respuesta = new HTMLRewriter()
    .on("title", {
      element(el) {
        el.setInnerContent(titulo);
      },
    })
    .on('meta[name="description"]', poner(descripcion))
    .on('meta[property="og:type"]', poner("product"))
    .on('meta[property="og:url"]', poner(enlace))
    .on('meta[property="og:title"]', poner(titulo))
    .on('meta[property="og:description"]', poner(descripcion))
    .on('meta[property="og:image"]', poner(foto.url))
    .on('meta[property="og:image:alt"]', poner(producto.nombre))
    .on('meta[property="og:image:width"]', {
      element(el) {
        if (foto.ancho) el.setAttribute("content", String(foto.ancho));
        else el.remove();
      },
    })
    .on('meta[property="og:image:height"]', {
      element(el) {
        if (foto.alto) el.setAttribute("content", String(foto.alto));
        else el.remove();
      },
    })
    .transform(pagina);

  const headers = new Headers(respuesta.headers);
  headers.set("Cache-Control", "public, max-age=300");
  return new Response(respuesta.body, { status: 200, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/p\/(\d+)/);
    if (m && (request.method === "GET" || request.method === "HEAD")) {
      return paginaProducto(request, env, url, m[1]);
    }

    const respuesta = await env.ASSETS.fetch(request);
    if (esRutaDeLaTienda(url.pathname)) return respuesta;

    /* LAS DIRECCIONES QUE NO EXISTEN
       ==============================
       Hasta ahora cualquier cosa inventada devolvia 200 con la
       portada, porque el servidor de archivos esta configurado como
       aplicacion de una sola pagina: lo que no encuentra, lo contesta
       con el index. Es lo que hace que ande el ruteo del navegador, y
       tambien lo que hacia que /loquesea fuera una pagina valida.

       No se puede apagar sin romper el ruteo, asi que se arregla
       despues: si la direccion no es ninguna de las de la tienda y lo
       que volvio es justamente ese index de respaldo, sale con 404.

       Por que mirar el tipo de contenido y no solo la direccion: hay
       montones de direcciones legitimas que no son paginas --
       /robots.txt, /sitemap.xml, /assets/loquesea.js, las fotos--. Si
       existen, el servidor las devuelve con su tipo propio y pasan de
       largo. Solo cae en el 404 lo que no existe. */
    const tipo = respuesta.headers.get("content-type") || "";
    if (respuesta.status === 200 && tipo.includes("text/html")) {
      return new Response(respuesta.body, {
        status: 404,
        headers: new Headers(respuesta.headers),
      });
    }
    return respuesta;
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(
      fetch(api(env) + "/api/health", { headers: { "User-Agent": "kenypets-keepalive" } })
        .then((r) => console.log("health", r.status))
        .catch((e) => console.log("health error", e.message))
    );
  },
};

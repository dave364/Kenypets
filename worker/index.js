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
  // El archivo se llama og-kenypets.jpg (antes og-kenobi.jpg; se cambio el nombre
  // con la tarjeta nueva para que WhatsApp no siga mostrando la vieja). Antes aca decia "/og.jpg", que
  // no existe: un producto sin foto compartido por WhatsApp quedaba sin
  // vista previa. No se notaba porque el servidor contestaba el index
  // con 200 en vez de 404, asi que no habia error en ningun lado: solo
  // una imagen que nunca aparecia. Salto recien al empezar a contestar
  // 404 de verdad.
  if (!imagen) return { url: origen + "/og-kenypets.jpg", ancho: 1200, alto: 630 };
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

/* EL CATALOGO, GUARDADO EN EL BORDE
   =================================
   La tienda tardaba de 2 a 4 segundos en mostrar los productos. Medido
   paso por paso, el tiempo no estaba donde parecia:

   - La base contesta una consulta en 48ms y arma el catalogo entero en
     142ms. No es la base.
   - Comprimir bajo la respuesta de 59 KB a 12,5 KB y el tiempo no se
     movio. No era el tamaño.
   - /api/health, que devuelve 15 bytes y no toca nada, tardaba 1163ms
     en una medicion y 254ms en la siguiente.

   Esa ultima es la que explica todo: el servidor gratuito de Render es
   erratico con cualquier pedido, haga lo que haga. No hay nada que
   optimizar del lado de la API porque la API ya hace su trabajo en
   150ms.

   Entonces se saca a Render del camino. Esto guarda la respuesta del
   catalogo en el borde de Cloudflare, al lado del visitante. El primero
   que entra paga la espera; los demas reciben el catalogo del servidor
   mas cercano, sin cruzar el continente ni despertar nada.

   El precio: un producto recien cargado tarda hasta un minuto en
   aparecer. Para una tienda donde la mercaderia se carga de a ratos y
   se mira todo el dia, es un cambio mas que conveniente.

   Solo se guarda el listado publico, que es el mismo para todos. Nada
   que lleve sesion pasa por aca. */
/* Cuanto tarda la copia guardada en considerarse vieja. Pasado ese
   rato se sigue sirviendo igual, pero se sale a buscar la nueva por
   detras. */
const SEGUNDOS_DE_FRESCURA = 60;

/* Cuanto la guarda el borde. Es largo a proposito, y es el cambio que
   hace que esto funcione.

   Antes el guardado duraba lo mismo que la frescura: 60 segundos. En
   una pagina con visitas seguidas eso alcanza, pero esta es una pagina
   de muestra y las visitas estan espaciadas. Si entre un visitante y
   el siguiente pasa mas de un minuto no quedaba nada guardado, asi que
   casi todo el que entraba terminaba esperando a Render igual. Los
   46 ms que medimos eran los del segundo visitante, no los del tipico.

   Guardandola un dia, siempre hay una copia para contestar al
   instante. Si esta vieja se la damos lo mismo y buscamos la nueva por
   detras: el que llego no paga la espera y el siguiente ya ve lo
   nuevo. El precio es que un producto recien cargado puede tardar una
   visita mas en aparecer. */
const SEGUNDOS_GUARDADA = 86400;

// Con esto se sabe de cuando es la copia. Cloudflare conserva las
// cabeceras propias, asi que viaja con ella.
const SELLO = "X-Guardado-En";

async function traerCatalogo(env, cache, clave) {
  const dePozo = await fetch(api(env) + "/api/productos", {
    headers: { accept: "application/json", "accept-encoding": "gzip" },
  });

  // Si la API contesta mal, se devuelve tal cual y NO se guarda:
  // cachear un error es convertir un problema de un minuto en uno de
  // un dia.
  if (!dePozo.ok) return dePozo;

  // El cuerpo se usa dos veces (una para guardar y otra para contestar)
  // y un stream se consume una sola vez, asi que se lee entero.
  const cuerpo = await dePozo.arrayBuffer();

  const guardar = new Headers(dePozo.headers);
  guardar.set("Cache-Control", `public, max-age=${SEGUNDOS_GUARDADA}`);
  guardar.set(SELLO, String(Date.now()));
  await cache.put(clave, new Response(cuerpo, { status: 200, headers: guardar }));

  const contestar = new Headers(dePozo.headers);
  contestar.set("Cache-Control", `public, max-age=${SEGUNDOS_DE_FRESCURA}`);
  contestar.set("X-Cache", "render");
  return new Response(cuerpo, { status: 200, headers: contestar });
}

async function catalogo(request, env, ctx, url) {
  const cache = caches.default;
  // La clave es la direccion sin nada mas: el listado publico es igual
  // para todo el mundo, asi que una sola copia sirve a todos.
  const clave = new Request(url.origin + "/api/productos", { method: "GET" });

  const guardado = await cache.match(clave);
  if (guardado) {
    const sello = Number(guardado.headers.get(SELLO) || 0);
    const vieja = (Date.now() - sello) / 1000 > SEGUNDOS_DE_FRESCURA;

    // El refresco va por detras: el visitante ya se fue con su
    // respuesta cuando esto termina. Si falla no se hace nada, porque
    // la copia vieja sigue sirviendo.
    if (vieja) ctx.waitUntil(traerCatalogo(env, cache, clave).catch(() => {}));

    const h = new Headers(guardado.headers);
    h.set("Cache-Control", `public, max-age=${SEGUNDOS_DE_FRESCURA}`);
    h.set("X-Cache", vieja ? "borde-vieja" : "borde");
    h.delete(SELLO);
    return new Response(guardado.body, { status: guardado.status, headers: h });
  }

  try {
    return await traerCatalogo(env, cache, clave);
  } catch (err) {
    // Render caido o inalcanzable, y encima sin copia guardada. Sin
    // este try el worker reventaba con un error propio y el visitante
    // veia una pantalla de Cloudflare. Asi contesta un 503 que la
    // tienda ya sabe manejar: muestra su "No pudimos cargar los
    // productos" con el boton de reintentar.
    return new Response(JSON.stringify({ error: "La tienda no responde en este momento." }), {
      status: 503,
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });
  }
}

/* LOS LOGOS DE LAS MARCAS DE ALIMENTO
   ===================================
   No estan en el repo. Cada marca publica el suyo en su propio
   servidor, y este entorno no puede bajar archivos de ahi.

   La alternativa facil era ponerlos directo en la pagina con la
   direccion de ellos. No: eso es un pedido al servidor ajeno por cada
   visita, y el dia que cambien la direccion la tira se rompe sin que
   nadie se entere.

   Asi, el worker los busca UNA vez, los guarda en el borde de
   Cloudflare por un dia y los sirve desde nuestro dominio. Si manana
   una marca mueve su archivo, se cambia una linea de esta tabla y
   listo. Si no contesta, la pagina lo nota y pone el nombre escrito
   en lugar del logo (ver Marcas.jsx). */
const LOGOS = {
  "royal-canin": "https://dl.royalcanin.com/8-12-4/logo--secondary.svg",
  "pro-plan":
    "https://live-purina-canada-h20.pantheonsite.io/sites/default/files/2024-02/2023-pro-plan-logo-no-flag-eng.png",
  eukanuba: "https://www.eukanuba.com/sites/g/files/fnmzdf5906/files/logo_0.png",
};

const UN_DIA = 86400;

async function logoDeMarca(request, env, ctx, url, nombre) {
  const origen = LOGOS[nombre];
  if (!origen) return new Response("Esa marca no esta en la lista", { status: 404 });

  const cache = caches.default;
  const clave = new Request(url.origin + "/marcas/" + nombre, { method: "GET" });

  const guardado = await cache.match(clave);
  if (guardado) return guardado;

  let dePozo;
  try {
    dePozo = await fetch(origen, { headers: { accept: "image/*" } });
  } catch (err) {
    return new Response("No se pudo traer el logo", { status: 502 });
  }
  // Un error no se guarda: cachear un 404 ajeno es quedarse un dia sin
  // logo por una caida de un minuto.
  if (!dePozo.ok) return new Response("No se pudo traer el logo", { status: 502 });

  const h = new Headers();
  h.set("content-type", dePozo.headers.get("content-type") || "image/png");
  h.set("cache-control", `public, max-age=${UN_DIA}`);
  const respuesta = new Response(dePozo.body, { status: 200, headers: h });

  ctx.waitUntil(cache.put(clave, respuesta.clone()));
  return respuesta;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const marca = url.pathname.match(/^\/marcas\/([a-z0-9-]+)$/);
    if (marca && (request.method === "GET" || request.method === "HEAD")) {
      return logoDeMarca(request, env, ctx, url, marca[1]);
    }

    const m = url.pathname.match(/^\/p\/(\d+)/);
    if (m && (request.method === "GET" || request.method === "HEAD")) {
      return paginaProducto(request, env, url, m[1]);
    }

    // El catalogo pasa por el borde. El resto de la API no: la pide el
    // navegador directo a Render, porque lleva sesion y no se guarda.
    if (url.pathname === "/api/productos" && request.method === "GET") {
      return catalogo(request, env, ctx, url);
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

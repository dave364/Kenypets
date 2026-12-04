// Lo que Google lee de cada pagina.
//
// La tienda es una sola pagina de React: el navegador baja un index.html
// vacio y el contenido lo arma el javascript. Google corre javascript, asi
// que esto le sirve; WhatsApp y Facebook NO, ellos leen el html crudo y por
// eso la vista previa al compartir siempre es la de la portada. Arreglar eso
// necesita que el servidor arme el html, que es otro trabajo.

const SITIO = "https://kenypets.castrodavid9872.workers.dev";

// Mete o actualiza una etiqueta del <head> sin repetirla.
function etiqueta(selector, crear) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = crear();
    document.head.appendChild(el);
  }
  return el;
}

export function ponerCanonica(ruta) {
  const el = etiqueta('link[rel="canonical"]', () => {
    const l = document.createElement("link");
    l.rel = "canonical";
    return l;
  });
  el.href = SITIO + ruta;
}

export function ponerDescripcion(texto) {
  const el = etiqueta('meta[name="description"]', () => {
    const m = document.createElement("meta");
    m.name = "description";
    return m;
  });
  el.content = String(texto).replace(/\s+/g, " ").trim().slice(0, 160);
}

// Ficha del producto en el formato que entiende Google (schema.org).
// Con esto el resultado de busqueda puede mostrar el precio y si hay stock.
export function ponerFichaProducto(producto, imagen) {
  const datos = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: producto.nombre,
    description: producto.descripcion || producto.nombre,
    image: imagen ? [imagen] : undefined,
    category: producto.categoria || undefined,
    brand: { "@type": "Brand", name: "KenyPets" },
    offers: {
      "@type": "Offer",
      price: Number(producto.precio),
      priceCurrency: "ARS",
      availability:
        Number(producto.stock) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: SITIO + `/p/${producto.id}`,
    },
  };

  const el = etiqueta('script[data-ficha="producto"]', () => {
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.dataset.ficha = "producto";
    return s;
  });
  el.textContent = JSON.stringify(datos);
}

export function sacarFichaProducto() {
  document.head.querySelector('script[data-ficha="producto"]')?.remove();
}

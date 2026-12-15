import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

/* EL CATALOGO, UNA SOLA VEZ
   =========================

   Antes la lista de productos la pedia Products.jsx para si mismo.
   Funcionaba mientras la grilla era la unica que la necesitaba, pero
   ahora el navbar tambien tiene que saber que categorias hay y con que
   foto mostrarlas, y dos componentes pidiendo lo mismo son dos viajes
   a la API para la misma respuesta.

   Esto la pide una vez y la reparte. Products sigue manejando lo suyo
   --el filtro, la busqueda, la paginacion-- con los mismos datos.

   `categorias` sale de los productos que llegaron y no de una lista
   fija: el dia que aparezca "Alimentos" en la base, aparece sola en el
   filtro y en el panel del navbar, sin tocar codigo. */

const API_URL = import.meta.env.VITE_API_URL || "https://kenypets-api.onrender.com";

const CatalogoContext = createContext(null);

export const CatalogoProvider = ({ children }) => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Si el provider se desmonta antes de que responda la API, este
    // flag evita actualizar el estado de algo que ya no existe.
    let vigente = true;

    /* El catalogo se pide al propio dominio, no a Render.
       Ahi lo atiende el worker de Cloudflare, que lo tiene guardado en
       el borde: el visitante lo recibe del servidor mas cercano en vez
       de cruzar medio continente y esperar a que un servidor gratuito
       se digne a contestar. Medido antes: 2 a 4 segundos, y hasta
       /api/health --15 bytes, sin base-- tardaba mas de un segundo.

       El resto de la API sigue yendo directo a Render: lleva sesion,
       no se puede guardar y no tiene sentido darle un rodeo.

       En desarrollo, donde no hay worker, VITE_API_URL manda y el
       pedido va directo como siempre. */
    const DEL_CATALOGO = import.meta.env.VITE_API_URL
      ? `${API_URL}/api/productos`
      : "/api/productos";

    const traerProductos = async () => {
      try {
        const res = await fetch(DEL_CATALOGO);
        if (!res.ok) throw new Error(`El servidor respondio ${res.status}`);
        const data = await res.json();
        if (vigente) {
          setProductos(data);
          setError(null);
        }
      } catch (err) {
        if (vigente) setError(err.message);
      } finally {
        if (vigente) setCargando(false);
      }
    };

    traerProductos();
    return () => {
      vigente = false;
    };
  }, []);

  /* Cada categoria con una foto. Sale de un producto de verdad de esa
     categoria --el primero con stock, y si no hay con stock, el
     primero cualquiera-- asi el panel del navbar muestra lo que hay y
     no una imagen elegida a mano que se desactualiza. */
  const categorias = useMemo(() => {
    const porNombre = new Map();

    for (const p of productos) {
      if (!p.categoria) continue;
      const actual = porNombre.get(p.categoria);
      if (!actual) {
        porNombre.set(p.categoria, { nombre: p.categoria, foto: p, cantidad: 1 });
        continue;
      }
      // Cuenta todos, tambien los agotados: es "cuantos hay en la tienda".
      actual.cantidad += 1;
      // Prefiere mostrar algo que se pueda comprar.
      if (!actual.foto.stock && p.stock) actual.foto = p;
    }

    return [...porNombre.values()];
  }, [productos]);

  const valor = useMemo(
    () => ({ productos, categorias, cargando, error }),
    [productos, categorias, cargando, error]
  );

  return <CatalogoContext.Provider value={valor}>{children}</CatalogoContext.Provider>;
};

export const useCatalogo = () => {
  const ctx = useContext(CatalogoContext);
  if (!ctx) {
    throw new Error("useCatalogo tiene que usarse adentro de <CatalogoProvider>");
  }
  return ctx;
};

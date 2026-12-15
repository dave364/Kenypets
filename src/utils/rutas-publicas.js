/* LAS DIRECCIONES QUE EXISTEN DE VERDAD
   =====================================
   La tienda tiene estas direcciones y nada mas:

     /            la tienda
     /hecha-por   la ficha de quien la hizo
     /privacidad  la politica de privacidad
     /terminos    los terminos y condiciones
     /p/9-nombre  un producto

   El panel de administracion y la pantalla de contrasena nueva no
   entran en la lista porque no son direcciones: son hashes (#admin,
   #reset=...) colgados de la raiz, y el hash no llega nunca al
   servidor.

   Este archivo lo usan dos lados que no comparten nada mas: el worker
   de Cloudflare, para decidir si contesta 404, y la pagina, para
   mostrar el cartel de "no existe" en vez de la portada. Por eso no
   importa nada ni usa import.meta.env --que existe solo del lado de
   Vite-- y la base se pasa como argumento.

   Antes no habia nada de esto y cualquier direccion inventada
   devolvia 200 con la portada. Para una persona es un detalle; para
   Google es una pagina de verdad, y se llena el indice de direcciones
   que no existen, todas con el mismo contenido. */

/* /index.html esta en la lista porque es la misma portada escrita de
   otra forma. Cloudflare normalmente la redirige sola a /, pero no
   conviene que el 404 dependa de eso: si algun dia esa redireccion
   cambia, la portada empezaria a contestar 404 desde una direccion que
   funciona. */
export const RUTAS_FIJAS = ["/", "/index.html", "/hecha-por", "/privacidad", "/terminos"];

export function esRutaDeLaTienda(pathname = "/", base = "/") {
  let resto = pathname;
  if (base && base !== "/" && resto.startsWith(base)) {
    resto = "/" + resto.slice(base.length);
  }

  // Barras repetidas y barra final: //hecha-por/ es la misma pagina.
  const limpio = resto.replace(/\/{2,}/g, "/").replace(/\/+$/, "") || "/";

  if (RUTAS_FIJAS.includes(limpio)) return true;

  // El numero es lo unico que importa; el nombre va para que el link
  // se entienda al compartirlo (ver urlProducto en rutas.js).
  return /^\/p\/\d+(-[^/]*)?$/.test(limpio);
}

import { useEffect, useRef } from "react";

/* ESCAPE CIERRA LA VENTANA DE ARRIBA
   ==================================
   Lo usan las cuatro cosas que se abren encima de la pagina: el menu
   del celular, el carrito, favoritos y la ventana de cuenta. Antes solo
   el panel de categorias respondia al Escape.

   Dos detalles que hacen que se sienta bien:

   1. Solo se cierra la de ARRIBA. Si desde el menu del celular se abre
      "Iniciar sesion", Escape cierra la ventana de cuenta y deja el menu
      como estaba. Por eso hay una pila: cada ventana que se abre se
      apila, y el Escape lo atiende la ultima.

   2. El foco vuelve a donde estaba. Quien navega con el teclado abrio
      la ventana desde un boton; al cerrarla tiene que volver a ese boton
      y no al principio de la pagina. Pasa con cualquier forma de cerrar
      (Escape, la cruz o el fondo), no solo con Escape. Si ese boton ya
      no existe -el del carrito se esconde mientras el panel esta
      abierto- no se hace nada.

   Uso:  useCerrarConEscape(estaAbierta, funcionQueLaCierra)
   Como todo hook, va ANTES de cualquier return del componente. */

const pila = [];

function alTeclear(e) {
  if (e.key !== "Escape" || pila.length === 0) return;
  e.preventDefault();
  pila[pila.length - 1].current();
}

export function useCerrarConEscape(abierta, cerrar) {
  const cerrarRef = useRef(cerrar);
  cerrarRef.current = cerrar;

  useEffect(() => {
    if (!abierta) return undefined;

    const anterior = document.activeElement;
    pila.push(cerrarRef);
    if (pila.length === 1) document.addEventListener("keydown", alTeclear);

    return () => {
      const i = pila.lastIndexOf(cerrarRef);
      if (i !== -1) pila.splice(i, 1);
      if (pila.length === 0) document.removeEventListener("keydown", alTeclear);

      if (anterior && anterior.isConnected && typeof anterior.focus === "function") {
        anterior.focus({ preventScroll: true });
      }
    };
  }, [abierta]);
}

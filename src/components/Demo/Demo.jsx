import React from "react";
import "./Demo.scss";

/* LA CINTA DE DEMOSTRACION
   ========================

   Kenypets es una tienda completa que funciona, pero no despacha nada:
   los productos son muestras. Mientras estuvo fuera de Google eso no
   hacia falta decirlo en pantalla, porque el unico que entraba era
   alguien a quien David le habia pasado el link.

   Al dejarla entrar a Google cambia: puede llegar una persona buscando
   comida para gatos. Esa persona tiene que enterarse antes de cargar el
   carrito, no despues de pagar. De eso se encarga esta cinta.

   Va fija abajo y no se puede cerrar, a proposito. Una cinta que se
   cierra es una cinta que no estaba cuando hizo falta.

   Toda la cinta es el enlace: lo que empieza como una advertencia
   termina siendo la puerta a /hecha-por, que es donde se cuenta quien
   hizo la tienda. El aviso y la presentacion son la misma frase.

   El alto va en --cinta-alto (abstracts/_variables) y el body reserva ese
   espacio, asi la cinta nunca tapa el ultimo renglon del pie. */

const BASE = import.meta.env.BASE_URL;

const Demo = () => (
  /* Sin aria-label a proposito. Lo tenia, y decia algo parecido pero no
     igual a lo que esta escrito en la cinta. Eso rompe el control por voz:
     quien dice "tocar Tienda de demostracion" nombra lo que ve, el
     navegador busca ese texto en el nombre accesible y no lo encuentra.
     El texto visible ya es un nombre perfecto para este enlace. */
  /* El <aside> es por el lector de pantalla, no por el dibujo: la cinta
     cuelga sola del cuerpo de la pagina, sin ser parte del contenido
     principal ni del pie, y asi queda como una region con nombre a la que
     se puede saltar. No tiene estilos: la cinta sigue siendo la que se
     posiciona. */
  <aside aria-label="Aviso de la tienda">
    <a className="cinta" href={`${BASE}hecha-por`}>
      <span className="cinta__punto" aria-hidden="true" />
      <span className="cinta__texto">
        <strong>Tienda de demostración.</strong>{" "}
        {/* En telefono este pedazo se esconde: con las dos frases juntas la
            cinta se parte en dos renglones y se come el pie. Lo que no
            puede faltar es la palabra "demostracion". */}
        <span className="cinta__extra">No se despachan pedidos.</span>
      </span>
      <span className="cinta__link">
        Quién la hizo <span aria-hidden="true">→</span>
      </span>
    </a>
  </aside>
);

export default Demo;

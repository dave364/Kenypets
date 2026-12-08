import React from "react";
import logo from "../../assets/logo/logo.webp";
import "./NoExiste.scss";

/* LA PAGINA QUE NO EXISTE
   =======================
   El servidor ya contesta 404 para estas direcciones (ver
   worker/index.js). Esto es lo que ve la persona.

   Sin navbar ni carrito, como /hecha-por: no es una parte de la
   tienda, y una barra completa arriba de un cartel de error invita a
   quedarse dando vueltas en una direccion que no lleva a ningun lado.
   Un camino de vuelta, bien grande, y listo. */
const NoExiste = () => (
  <main className="noexiste">
    <img className="noexiste__logo" src={logo} alt="KenyPets" width="120" height="120" />

    <h1>Esa página no existe</h1>
    <p>
      Puede que el link esté mal escrito, o que el producto que buscabas ya no
      esté publicado.
    </p>

    <div className="noexiste__botones">
      <a className="noexiste__btn" href="/">
        Volver a la tienda
      </a>
      <a className="noexiste__btn noexiste__btn--suave" href="/#products">
        Ver el catálogo
      </a>
    </div>
  </main>
);

export default NoExiste;

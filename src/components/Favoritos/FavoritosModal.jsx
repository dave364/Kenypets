import React, { useState } from "react";
import { useFavoritos } from "../../context/FavoritosContext";
import { useCart } from "../../context/CartContext";
import { urlImagen } from "../../utils/imagen";
import "./FavoritosModal.scss";
import { Cerrar, Corazon } from "../Iconos/Iconos";
import { useCerrarConEscape } from "../../utils/useCerrarConEscape";

const WHATSAPP_NUMBER = "5491122531821";

const plata = (n) => `$${Number(n).toLocaleString("es-AR")}`;

const FavoritosModal = () => {
  const { panelAbierto, cerrarPanel, productos, cargando, alternar } =
    useFavoritos();
  const { agregar } = useCart();
  useCerrarConEscape(panelAbierto, cerrarPanel);

  /* Antes esto agregaba, cerraba favoritos y abria el carrito: tres
     cosas por un click, y la persona terminaba en una pantalla
     distinta de la que estaba mirando. Lo normal es querer agregar
     varios de la lista, asi que ahora el modal se queda abierto y el
     boton avisa solo. */
  const [recienAgregado, setRecienAgregado] = useState(null);

  /* El return va DESPUES de todos los hooks. Estaba antes del useState
     y funcionaba de casualidad: React tolera pasar de cero hooks de
     estado a uno, pero el dia que se agregue un segundo, abrir el
     panel tira "Rendered more hooks than during the previous render"
     y la pagina se cae. React necesita que en cada render se llamen
     los mismos hooks en el mismo orden. */
  if (!panelAbierto) return null;

  const alAgregar = (producto) => {
    agregar(producto, 1);
    setRecienAgregado(producto.id);
    setTimeout(
      () => setRecienAgregado((actual) => (actual === producto.id ? null : actual)),
      1600
    );
  };

  const consultarStock = (producto) => {
    const texto = encodeURIComponent(
      `¡Hola Kenypets! 🐾 Vi que *${producto.nombre}* está sin stock. ¿Saben cuándo vuelve?`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${texto}`, "_blank");
  };

  return (
    <div className="fav-overlay" onClick={cerrarPanel}>
      <div className="fav-panel" onClick={(e) => e.stopPropagation()}>
        <header className="fav-panel__head">
          <h2>Mis favoritos</h2>
          <button className="fav-panel__cerrar" onClick={cerrarPanel}>
            <Cerrar tam={16} />
          </button>
        </header>

        <div className="fav-panel__cuerpo">
          {cargando && productos.length === 0 && (
            <p className="fav-estado">Cargando tus favoritos...</p>
          )}

          {!cargando && productos.length === 0 && (
            <div className="fav-estado">
              <div className="fav-estado__icono"><Corazon tam={40} /></div>
              <p>
                Todavía no guardaste ninguno. Tocá el corazón de un producto
                para tenerlo a mano.
              </p>
            </div>
          )}

          {productos.map((p) => {
            const sinStock = p.stock <= 0;

            return (
              <div className="fav-item" key={p.id}>
                <img
                  src={urlImagen(p.imagen, 200)}
                  alt={p.nombre}
                  loading="lazy"
                />

                <div className="fav-item__info">
                  <strong>{p.nombre}</strong>
                  <span className="fav-item__precio">{plata(p.precio)}</span>
                  {sinStock && <span className="fav-item__agotado">Sin stock</span>}

                  <div className="fav-item__acciones">
                    {sinStock ? (
                      <button
                        className="fav-btn fav-btn--whatsapp"
                        onClick={() => consultarStock(p)}
                      >
                        Consultar
                      </button>
                    ) : (
                      <button
                        className={`fav-btn fav-btn--principal ${
                          recienAgregado === p.id ? "fav-btn--ok" : ""
                        }`}
                        onClick={() => alAgregar(p)}
                      >
                        {recienAgregado === p.id ? "Agregado" : "Agregar al carrito"}
                      </button>
                    )}

                    <button
                      className="fav-btn fav-btn--quitar"
                      onClick={() => alternar(p)}
                      aria-label={`Quitar ${p.nombre} de favoritos`}
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FavoritosModal;

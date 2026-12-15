import React, { useState, useEffect } from "react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { normalizarTelefono, telefonoParece } from "../../utils/telefono";
import { urlImagen } from "../../utils/imagen";
import "./Cart.scss";
import { Cerrar, Huella, Listo } from "../Iconos/Iconos";
import { useCerrarConEscape } from "../../utils/useCerrarConEscape";

const API_URL = import.meta.env.VITE_API_URL || "https://kenypets-api.onrender.com";
const WHATSAPP_NUMBER = "5491122531821";

const plata = (n) => `$${Number(n).toLocaleString("es-AR")}`;

const Cart = () => {
  const {
    items,
    cambiarCantidad,
    quitar,
    vaciar,
    unidades,
    subtotal,
    abierto,
    setAbierto,
  } = useCart();

  const {
    token,
    usuario,
    logueado,
    tieneDescuento,
    abrirModal,
    refrescarUsuario,
  } = useAuth();

  const [paso, setPaso] = useState("carrito"); // carrito | datos | listo
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [pedido, setPedido] = useState(null);

  // Si ya tiene cuenta no le pedimos de nuevo lo que ya sabemos.
  useEffect(() => {
    if (usuario) {
      setNombre((n) => n || usuario.nombre || "");
      setTelefono((tel) => tel || usuario.telefono || "");
    }
  }, [usuario]);

  const cerrar = () => {
    setAbierto(false);
    // Si ya termino, al cerrar volvemos al estado inicial
    if (paso === "listo") {
      setPaso("carrito");
      setPedido(null);
      // Para un invitado dejamos el formulario limpio. Para alguien con
      // cuenta volvemos a sus datos: si los borraramos, la segunda compra
      // le pediria nombre y telefono de nuevo, porque el llenado
      // automatico solo corre cuando cambia el usuario.
      setNombre(usuario?.nombre || "");
      setTelefono(usuario?.telefono || "");
    }
  };
  useCerrarConEscape(abierto, cerrar);


  const confirmar = async () => {
    setEnviando(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/pedidos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Con el token el servidor sabe quien compra y aplica el 20%.
          // Sin el, el pedido entra como invitado y no hay descuento.
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          cliente_nombre: nombre.trim(),
          cliente_telefono: normalizarTelefono(telefono),
          // Mandamos solo id y cantidad. El precio lo calcula el servidor.
          items: items.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No pudimos registrar el pedido.");
      }
      setPedido(data);
      setPaso("listo");
      vaciar();
            // El backend acaba de marcar el descuento como usado.
      // Releemos el usuario para que el cartel del 20% desaparezca
      // sin tener que recargar la pagina.
      // El descuento pudo haberse consumido con este pedido.
      // Releemos el usuario para que el cartel del 20% desaparezca solo.
      if (token) refrescarUsuario();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const avisarPorWhatsApp = () => {
    const lineas = (pedido.items || []).map(
      (i) => `• ${i.cantidad} × ${i.nombre || `Producto ${i.producto_id}`}`
    );
    const texto = encodeURIComponent(
      `¡Hola Kenypets! 🐾 Acabo de hacer el pedido *#${pedido.numero ?? pedido.id}*.\n\n` +
        `${lineas.join("\n")}\n\n` +
        `Total: ${plata(pedido.total)}\n` +
        `A nombre de: ${pedido.cliente_nombre ?? nombre}`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${texto}`, "_blank");
  };

  const telefonoValido = telefonoParece(telefono);
  const nombreValido = nombre.trim().length >= 2;

  // Si tiene cuenta, sus datos ya vinieron del servidor: no lo hacemos
  // pasar por un formulario para escribir lo mismo de nuevo.
  const datosListos = logueado && nombreValido && telefonoValido;

  return (
    <>
      {/* BOTON FLOTANTE */}
      {unidades > 0 && !abierto && (
        <button
          className="cart-fab"
          onClick={() => setAbierto(true)}
          aria-label={`Abrir carrito, ${unidades} productos`}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12L8.1 13h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1 1 0 0 0 20 4H5.21l-.94-2H1zm16 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
          </svg>
          {/* El numero entra desde abajo cada vez que cambia.
              El truco es el key: al cambiar el valor React desmonta el
              span viejo y monta uno nuevo, y la animacion de entrada
              vuelve a correr. Sin libreria y sin estado que mantener. */}
          {/* El key va en la pastilla, no solo en el numero: al cambiar
              el valor React remonta las dos y corren las dos
              animaciones, el salto de la pastilla y la entrada del
              numero desde abajo. Sin libreria y sin estado que
              mantener.

              Desde que agregar al carrito no abre el panel, esto es el
              acuse principal, asi que tiene que verse de reojo: el que
              agrega esta mirando la tarjeta, no la esquina. */}
          <span className="cart-fab__contador" key={unidades}>
            <span className="cart-fab__numero">{unidades}</span>
          </span>
        </button>
      )}

      {/* PANEL */}
      {abierto && (
        <div className="cart-overlay" onClick={cerrar}>
          <div className="cart-panel" onClick={(e) => e.stopPropagation()}>
            <header className="cart-panel__head">
              <h2>
                {paso === "carrito" && "Tu carrito"}
                {paso === "datos" && "Tus datos"}
                {paso === "listo" && "¡Pedido registrado!"}
              </h2>
              <button className="cart-panel__cerrar" onClick={cerrar}>
                <Cerrar tam={16} />
              </button>
            </header>

            {/* --- PASO 1: ITEMS --- */}
            {paso === "carrito" && (
              <>
                <div className="cart-panel__cuerpo">
                  {items.length === 0 && (
                    <p className="cart-vacio">
                      Todavía no agregaste nada.
                    </p>
                  )}

                  {items.map((i) => (
                    <div className="cart-item" key={i.id}>
                      <img
                        src={urlImagen(i.imagen, 200)}
                        alt={i.nombre}
                        loading="lazy"
                      />
                      <div className="cart-item__info">
                        <strong>{i.nombre}</strong>
                        <span className="cart-item__precio">
                          {plata(i.precio)}
                        </span>
                        <div className="cart-item__cantidad">
                          <button
                            onClick={() => cambiarCantidad(i.id, i.cantidad - 1)}
                            aria-label="Quitar uno"
                          >
                            −
                          </button>
                          <span>{i.cantidad}</span>
                          <button
                            onClick={() => cambiarCantidad(i.id, i.cantidad + 1)}
                            disabled={i.cantidad >= i.stock}
                            aria-label="Agregar uno"
                          >
                            +
                          </button>
                          {i.cantidad >= i.stock && (
                            <small>máximo disponible</small>
                          )}
                        </div>
                      </div>
                      <button
                        className="cart-item__quitar"
                        onClick={() => quitar(i.id)}
                        aria-label={`Quitar ${i.nombre}`}
                      >
                        <Cerrar tam={14} />
                      </button>
                    </div>
                  ))}
                </div>

                {items.length > 0 && (
                  <footer className="cart-panel__pie">
                    <div className="cart-total">
                      <span>Subtotal</span>
                      <strong>{plata(subtotal)}</strong>
                    </div>
                    {datosListos && (
                      <div className="cart-datos-guardados">
                        <p>
                          A nombre de <strong>{nombre}</strong>
                          <br />
                          WhatsApp <strong>{telefono}</strong>
                        </p>
                        <button onClick={() => setPaso("datos")}>Cambiar</button>
                      </div>
                    )}

                    {logueado && tieneDescuento && (
                      <div className="cart-aviso cart-aviso--ok">
                        <Listo tam={17} />
                        <p>
                          Tenés <strong>20% de descuento</strong> disponible. Se
                          aplica al confirmar.
                        </p>
                      </div>
                    )}

                    <p className="cart-nota">
                      El total final lo confirma Kenypets al procesar el pedido.
                      Te reservamos los productos por 3 días.
                    </p>

                    {error && <p className="cart-error">{error}</p>}

                    <button
                      className="cart-btn cart-btn--principal"
                      onClick={datosListos ? confirmar : () => setPaso("datos")}
                      disabled={enviando}
                    >
                      {enviando
                        ? "Enviando..."
                        : datosListos
                        ? "Confirmar pedido"
                        : "Continuar"}
                    </button>
                  </footer>
                )}
              </>
            )}

            {/* --- PASO 2: DATOS --- */}
            {paso === "datos" && (
              <>
                <div className="cart-panel__cuerpo">
                  <label className="cart-campo">
                    Nombre y apellido
                    <input
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ana Pérez"
                      autoComplete="name"
                    />
                  </label>

                  <label className="cart-campo">
                    WhatsApp
                    <input
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="11 2345 6789"
                      inputMode="numeric"
                      autoComplete="tel"
                    />
                    <small>
                      Te escribimos por acá para coordinar pago y entrega.
                    </small>
                  </label>

                  {!logueado && (
                    <div className="cart-aviso">
                      <Huella tam={16} />
                      <p>
                        Creá tu cuenta y llevate un <strong>20% off</strong> en
                        este pedido.{" "}
                        <button onClick={() => abrirModal("registro")}>
                          Registrarme
                        </button>
                      </p>
                    </div>
                  )}

                  {logueado && tieneDescuento && (
                    <div className="cart-aviso cart-aviso--ok">
                      <Listo tam={17} />
                      <p>
                        Tenés <strong>20% de descuento</strong> disponible. Se
                        aplica al confirmar.
                      </p>
                    </div>
                  )}

                  <div className="cart-resumen">
                    {items.map((i) => (
                      <div key={i.id}>
                        <span>
                          {i.cantidad} × {i.nombre}
                        </span>
                        <span>{plata(i.precio * i.cantidad)}</span>
                      </div>
                    ))}
                  </div>

                  {error && <p className="cart-error">{error}</p>}

                  {/* Ley 25.326, art. 6: este paso pide nombre y telefono
                      aunque no haya cuenta, asi que se avisa aca. */}
                  <p className="cart-legal">
                    Tu nombre y tu teléfono se usan solo para coordinar este pedido.{" "}
                    <a href={`${import.meta.env.BASE_URL}privacidad`} target="_blank" rel="noopener noreferrer">
                      Política de privacidad
                    </a>
                  </p>
                </div>

                <footer className="cart-panel__pie">
                  <div className="cart-total">
                    <span>Subtotal</span>
                    <strong>{plata(subtotal)}</strong>
                  </div>
                  <div className="cart-acciones">
                    <button
                      className="cart-btn"
                      onClick={() => setPaso("carrito")}
                    >
                      Volver
                    </button>
                    <button
                      className="cart-btn cart-btn--principal"
                      onClick={confirmar}
                      disabled={enviando || !nombreValido || !telefonoValido}
                    >
                      {enviando ? "Enviando..." : "Confirmar pedido"}
                    </button>
                  </div>
                </footer>
              </>
            )}

            {/* --- PASO 3: LISTO --- */}
            {paso === "listo" && pedido && (
              <div className="cart-panel__cuerpo cart-listo">
                <div className="cart-listo__icono"><Listo tam={46} /></div>
                <p>
                  Tu pedido quedó registrado con el número{" "}
                  <strong>#{pedido.numero ?? pedido.id}</strong>.
                </p>
                {Number(pedido.descuento) > 0 && (
                  <p className="cart-listo__descuento">
                    Descuento aplicado: −{plata(pedido.descuento)}
                  </p>
                )}
                <p className="cart-listo__total">
                  Total: <strong>{plata(pedido.total)}</strong>
                </p>
                <p className="cart-nota">
                  Guardá ese número. Te vamos a escribir por WhatsApp para
                  coordinar el pago y la entrega.
                </p>

                <div className="cart-aviso cart-aviso--vence">
                  <span aria-hidden="true">⏳</span>
                  <p>
                    Tenés <strong>3 días</strong> para coordinar el pago. Si
                    pasa ese tiempo, el pedido se cancela solo y los productos
                    vuelven a la tienda.
                  </p>
                </div>

                <button
                  className="cart-btn cart-btn--whatsapp"
                  onClick={avisarPorWhatsApp}
                >
                  Avisarnos por WhatsApp
                </button>
                <button className="cart-btn" onClick={cerrar}>
                  Seguir comprando
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Cart;

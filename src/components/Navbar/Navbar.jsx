import React, { useState, useEffect, useRef } from "react";
import logo from '../../assets/logo/logo.webp';
import { useAuth } from "../../context/AuthContext";
import { useFavoritos } from "../../context/FavoritosContext";
import { Cerrar, Huella, Flecha, iconoDeCategoria } from "../Iconos/Iconos";
import { useCatalogo } from "../../context/CatalogoContext";
import { urlImagen } from "../../utils/imagen";

/* ELEGIR UNA CATEGORIA DESDE EL NAVBAR
   ====================================
   El filtro del catalogo vive adentro de Products. En vez de levantar
   ese estado hasta App --que obligaria a pasarlo por media docena de
   componentes que no lo usan-- el navbar avisa y Products escucha.

   Un evento del navegador y nada mas: el navbar no necesita saber que
   existe Products, ni Products que existe el navbar. */
export const EVENTO_CATEGORIA = "kenypets:categoria";

const pedirCategoria = (nombre) => {
  window.dispatchEvent(new CustomEvent(EVENTO_CATEGORIA, { detail: nombre }));
};

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuCuenta, setMenuCuenta] = useState(false);
  // El panel de categorias que cuelga de "Productos".
  const [menuProductos, setMenuProductos] = useState(false);
  const cuentaRef = useRef(null);
  const productosRef = useRef(null);

  const { logueado, usuario, tieneDescuento, abrirModal, logout } = useAuth();
  const { abrirPanel, cantidad } = useFavoritos();
  const { categorias } = useCatalogo();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Cierra el menu de la cuenta al hacer clic afuera
  useEffect(() => {
    if (!menuCuenta) return;
    const alClickear = (e) => {
      if (cuentaRef.current && !cuentaRef.current.contains(e.target)) {
        setMenuCuenta(false);
      }
    };
    document.addEventListener("mousedown", alClickear);
    return () => document.removeEventListener("mousedown", alClickear);
  }, [menuCuenta]);

  // El panel de categorias se cierra al clickear afuera y con Escape.
  // Escape importa mas de lo que parece: quien navega con el teclado
  // abre el panel con Enter y necesita una salida que no sea tabular
  // por todas las tarjetas.
  useEffect(() => {
    if (!menuProductos) return;

    const alClickear = (e) => {
      if (productosRef.current && !productosRef.current.contains(e.target)) {
        setMenuProductos(false);
      }
    };
    const alTeclear = (e) => {
      if (e.key === "Escape") {
        setMenuProductos(false);
        // El foco vuelve al boton que lo abrio, no se pierde al body.
        productosRef.current?.querySelector(".navbar__con-menu")?.focus();
      }
    };

    document.addEventListener("mousedown", alClickear);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("mousedown", alClickear);
      document.removeEventListener("keydown", alTeclear);
    };
  }, [menuProductos]);

  // Al elegir una categoria: se avisa, se cierra todo y se baja al
  // catalogo. El href del enlace hace lo ultimo por su cuenta.
  const elegirCategoria = (nombre) => {
    pedirCategoria(nombre);
    setMenuProductos(false);
    setMenuOpen(false);
  };

  const primerNombre = (usuario?.nombre || "").split(" ")[0] || "Mi cuenta";

  return (
    <nav className={`navbar ${scrolled ? "navbar--scrolled" : ""} ${menuOpen ? "navbar--menu-open" : ""}`}>


      {/* ☰ Hamburguesa izquierda */}
      <div
        className={`navbar__toggle ${menuOpen ? "open" : ""}`}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <span></span>
        <span></span>
        <span></span>
      </div>

      {/* 🐾 Logo derecha */}
      <a href="#home"  className="navbar__logo">
        <img src={logo} alt="Kenypets Logo" />
      </a>

      {/* Desktop
          Tres palabras, no cinco. "Inicio" salio porque el logo del
          medio ya vuelve al inicio, y "Politicas de devolucion" porque
          ocupaba el ancho de las otras dos juntas y ya vive en el pie,
          que es donde la busca quien la busca.

          Lo que gana el lugar es el panel de categorias: la barra pasa
          de nombrar secciones a mostrar lo que se vende. */}
      <div className="navbar__links">
        <div className="navbar__productos" ref={productosRef}>
          {/* Sin categorias --la API todavia no contesto, o se cayo--
              "Productos" es un enlace comun que baja al catalogo. Si
              fuera igual un boton de menu, diria aria-expanded="true"
              con la nada atras: un lector de pantalla anunciaria un
              panel abierto que no existe. */}
          {categorias.length === 0 ? (
            <a href="#products">Productos</a>
          ) : (
            <button
              className="navbar__con-menu"
              aria-expanded={menuProductos}
              aria-controls="menu-categorias"
              onClick={() => setMenuProductos((v) => !v)}
            >
              Productos <Flecha tam={15} />
            </button>
          )}

          {menuProductos && categorias.length > 0 && (
            <div className="navbar__menu" id="menu-categorias">
              <div className="navbar__menu-grilla">
                {categorias.map((c) => (
                  <a
                    key={c.nombre}
                    className="navbar__tarjeta"
                    href="#products"
                    onClick={() => elegirCategoria(c.nombre)}
                  >
                    <img
                      src={urlImagen(c.foto.imagen, 400)}
                      alt=""
                      width="282"
                      height="212"
                      loading="lazy"
                    />
                    <span className="navbar__tarjeta-nombre">{c.nombre}</span>
                    <span className="navbar__tarjeta-cuenta">
                      {c.cuantos} {c.cuantos === 1 ? "producto" : "productos"}
                    </span>
                  </a>
                ))}
              </div>

              <a
                className="navbar__menu-todo"
                href="#products"
                onClick={() => elegirCategoria("Todos")}
              >
                Ver el catálogo completo <span aria-hidden="true">→</span>
              </a>
            </div>
          )}
        </div>

        <a href="#about">Quiénes Somos</a>
        {/* Con sesion iniciada, Contacto deja su lugar a Favoritos */}
        {!logueado ? (
          <a href="#contact">Contacto</a>
        ) : (
          <button className="navbar__link-btn" onClick={abrirPanel}>
            Favoritos
            {cantidad > 0 && <span className="navbar__fav-num">{cantidad}</span>}
          </button>
        )}
      </div>

      {/* Cuenta: registro o sesion iniciada */}
      <div className="navbar__cuenta">
        {!logueado ? (
          <>
            <button
              className="navbar__cuenta-btn navbar__cuenta-btn--ghost"
              onClick={() => abrirModal("login")}
            >
              Entrar
            </button>
            <button
              className="navbar__cuenta-btn"
              onClick={() => abrirModal("registro")}
            >
              Registrate
            </button>
          </>
        ) : (
          <div className="navbar__usuario" ref={cuentaRef}>
            <button
              className="navbar__usuario-btn"
              onClick={() => setMenuCuenta((v) => !v)}
            >
              <Huella tam={15} />
              <span className="navbar__usuario-nombre">{primerNombre}</span>
            </button>

            {menuCuenta && (
              <div className="navbar__usuario-menu">
                <p>
                  {usuario?.email}
                  {tieneDescuento && (
                    <span className="navbar__usuario-badge">
                      20% en tu primer pedido
                    </span>
                  )}
                </p>
                <button
                  onClick={() => {
                    setMenuCuenta(false);
                    logout();
                  }}
                >
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sidebar */}
    
      <div
        className={`navbar__sidebar ${menuOpen ? "open" : ""}`}
        onClick={() => setMenuOpen(false)}
      >
      {/* ❌ BOTON CERRAR */}
          <button
    className="navbar__close"
    onClick={(e) => {
      e.stopPropagation();
      setMenuOpen(false);
    }}
  >
    <Cerrar tam={18} />
  </button>
        <div
          className="navbar__sidebar-content"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sidebar__logo">
            <img src={logo} alt="Kenypets Logo" />
          </div>

          {/* "Inicio" no esta: el logo de arriba ya vuelve al inicio,
              aca y en la barra de escritorio.

              "Politicas de devolucion" si se queda, aunque la saque de
              la barra de escritorio. Ahi el problema era el ancho --se
              comia el lugar de las otras dos palabras juntas-- y aca
              no hay ancho que repartir: la lista crece para abajo. */}
          <a onClick={() => setMenuOpen(false)} href="#products">Productos</a>

          {/* Las categorias, abiertas en el lugar. No se esconden
              detras de otro toque: en una lista vertical no estorban y
              son lo que la persona vino a buscar. */}
          {categorias.length > 0 && (
            <div className="sidebar__categorias">
              {categorias.map((c) => (
                <a
                  key={c.nombre}
                  href="#products"
                  onClick={() => elegirCategoria(c.nombre)}
                >
                  {iconoDeCategoria(c.nombre, { tam: 16 })}
                  {c.nombre}
                  <span>{c.cuantos}</span>
                </a>
              ))}
            </div>
          )}

          <a onClick={() => setMenuOpen(false)} href="#about">Quiénes Somos</a>
          {!logueado ? (
            <a onClick={() => setMenuOpen(false)} href="#contact">Contacto</a>
          ) : (
            <button
              className="navbar__sesion"
              onClick={() => {
                setMenuOpen(false);
                abrirPanel();
              }}
            >
              Favoritos {cantidad > 0 && <span>({cantidad})</span>}
            </button>
          )}
          <a onClick={() => setMenuOpen(false)} href="#politic">Políticas de devolución</a>

          {/* Accesos a la cuenta: en mobil el navbar no tiene lugar,
              asi que viven aca adentro. */}
          {!logueado ? (
            <>
              <button
                className="navbar__sesion navbar__sesion--destacado"
                onClick={() => {
                  setMenuOpen(false);
                  abrirModal("registro");
                }}
              >
                Registrate <Huella tam={14} />
              </button>
              <button
                className="navbar__sesion"
                onClick={() => {
                  setMenuOpen(false);
                  abrirModal("login");
                }}
              >
                Iniciar sesión
              </button>
            </>
          ) : (
            <>
              <p className="navbar__sidebar-cuenta">
                <strong>{primerNombre}</strong>
                {usuario?.email}
                {tieneDescuento && (
                  <span className="navbar__sidebar-badge">
                    20% en tu primer pedido
                  </span>
                )}
              </p>
              <button
                className="navbar__sesion"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
              >
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      </div>

    </nav>
  );
};

export default Navbar;

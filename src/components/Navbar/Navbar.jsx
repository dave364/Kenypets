import React, { useState, useEffect, useRef } from "react";
import logo from '../../assets/logo/logo.webp';
import { useAuth } from "../../context/AuthContext";
import { useFavoritos } from "../../context/FavoritosContext";
import { Cerrar, Huella, Flecha, iconoDeCategoria } from "../Iconos/Iconos";
import { useCatalogo } from "../../context/CatalogoContext";
import { urlImagen } from "../../utils/imagen";
import { useCerrarConEscape } from "../../utils/useCerrarConEscape";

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

/* CUANTAS COLUMNAS LLEVA EL PANEL
   ===============================
   Antes la grilla era auto-fit y el navegador metia las que entraran:
   con seis categorias entraban cuatro y quedaba 4+2, una fila llena y
   una fila coja al lado de un hueco.

   Esto elige entre tres y cuatro columnas la que deja la ultima fila
   mas llena. Con seis da 3+3, con ocho da 4+4, con siete da 4+3. El
   dia que entre o salga una categoria se reacomoda solo, que es por
   lo que esto es una cuenta y no un numero escrito a mano.

   La cuenta: una ultima fila completa vale el total de columnas, una
   incompleta vale lo que tenga. Gana el valor mas alto, y si empatan
   gana cuatro, que hace el panel mas bajo. */
export const columnas = (cantidad) => {
  if (cantidad <= 4) return Math.max(cantidad, 1);
  const lleno = (c) => (cantidad % c === 0 ? c : cantidad % c);
  return lleno(3) > lleno(4) ? 3 : 4;
};

/* LAS HUELLITAS DE LA BARRA
   =========================
   Tres huellas que aparecen una atras de otra debajo de la palabra,
   como pasos. No es un subrayado con otra forma: van escalonadas en
   el tiempo (0, 70 y 140ms) y alternan la inclinacion, que es lo que
   hace que se lean como alguien caminando y no como tres dibujos que
   se encienden juntos.

   Aparecen al pasar el mouse Y se quedan en la seccion que estas
   mirando. Esa segunda parte es la que hace que la barra sea algo
   vivo: no espera al mouse, sigue el scroll.

   aria-hidden porque no dicen nada que el texto no diga ya. */
const Huellitas = () => (
  <span className="navbar__huellas" aria-hidden="true">
    <Huella tam={11} />
    <Huella tam={11} />
    <Huella tam={11} />
  </span>
);

/* Las secciones que la barra sigue, en el orden en que aparecen. */
const SECCIONES = ["products", "about", "contact"];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  // El menu del celular tambien se cierra con Escape (ver useCerrarConEscape).
  useCerrarConEscape(menuOpen, () => setMenuOpen(false));
  const [scrolled, setScrolled] = useState(false);
  const [menuCuenta, setMenuCuenta] = useState(false);
  // El panel de categorias que cuelga de "Productos".
  const [menuProductos, setMenuProductos] = useState(false);
  // Que seccion esta mirando la persona. Lo pone el observador de
  // abajo y es lo que deja las huellitas encendidas.
  const [seccion, setSeccion] = useState(null);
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

  /* LA BARRA SIGUE EL SCROLL
     ========================
     Marca la palabra de la seccion que esta a la vista. Es un
     IntersectionObserver y no un listener de scroll: el navegador
     avisa cuando una seccion entra o sale, en vez de que nosotros
     midamos la pagina sesenta veces por segundo.

     El rootMargin recorta la pantalla a una franja en el medio. Asi
     "la seccion que estas mirando" es la que pasa por ahi, y no la
     que apenas asomo por abajo.

     Los dos numeros tienen que sumar MENOS de 100 o la franja queda
     sin alto, y con alto cero el navegador informa la interseccion de
     forma erratica: una seccion aparecia y la de adentro no. 35 + 45
     deja una franja del 20% de la pantalla. */
  useEffect(() => {
    const vistas = new Set();

    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) vistas.add(e.target.id);
          else vistas.delete(e.target.id);
        }
        /* Si hay dos en la franja gana la mas adentro, no la de mas
           arriba. #contact vive dentro de #about: cuando llegas al
           bloque de contacto las dos estan a la vista, y la respuesta
           correcta es "contacto", que es la mas precisa.

           Se descarta toda seccion que contenga a otra que tambien
           este a la vista. Es una regla general y no un parche para
           este par: si manana otra seccion queda adentro de otra,
           sigue funcionando. */
        const aLaVista = SECCIONES.filter((id) => vistas.has(id));
        const elegida = aLaVista.find((id) => {
          const el = document.getElementById(id);
          return !aLaVista.some(
            (otra) => otra !== id && el?.contains(document.getElementById(otra))
          );
        });
        setSeccion(elegida || null);
      },
      { rootMargin: "-35% 0px -45% 0px" }
    );

    for (const id of SECCIONES) {
      const el = document.getElementById(id);
      if (el) observador.observe(el);
    }
    return () => observador.disconnect();
  }, []);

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
            <a href="#products" data-aca={seccion === "products" ? "" : undefined}>
              Productos
              <Huellitas />
            </a>
          ) : (
            <button
              className="navbar__con-menu"
              aria-expanded={menuProductos}
              aria-controls="menu-categorias"
              data-aca={seccion === "products" ? "" : undefined}
              onClick={() => setMenuProductos((v) => !v)}
            >
              Productos <Flecha tam={15} />
              <Huellitas />
            </button>
          )}

          {menuProductos && categorias.length > 0 && (
            <div className="navbar__menu" id="menu-categorias">
              <div
                className="navbar__menu-grilla"
                style={{ "--columnas": columnas(categorias.length) }}
              >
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

        <a href="#about" data-aca={seccion === "about" ? "" : undefined}>
          Quiénes Somos
          <Huellitas />
        </a>

        {/* Con sesion iniciada, Contacto deja su lugar a Favoritos.
            Favoritos no lleva data-aca: abre un panel, no es una
            seccion de la pagina por la que se pueda estar pasando. */}
        {!logueado ? (
          <a href="#contact" data-aca={seccion === "contact" ? "" : undefined}>
            Contacto
            <Huellitas />
          </a>
        ) : (
          <button className="navbar__link-btn" onClick={abrirPanel}>
            Favoritos
            {cantidad > 0 && <span className="navbar__fav-num">{cantidad}</span>}
            <Huellitas />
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
    /* El boton es solo la cruz dibujada, sin texto adentro, asi que un
       lector de pantalla anunciaba "boton" y nada mas. */
    aria-label="Cerrar menú"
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
                  {/* 20 y no 16: la fila mide 44px y el icono tenia
                      lugar de sobra. A 16 se veia chico y suelto. */}
                  {iconoDeCategoria(c.nombre, { tam: 20 })}
                  {c.nombre}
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

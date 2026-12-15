import React, { useState, useEffect, useRef } from "react";
import logo from '../../assets/logo/logo.webp';
import { useAuth } from "../../context/AuthContext";
import { useFavoritos } from "../../context/FavoritosContext";
import { Huella, Flecha, iconoDeCategoria } from "../Iconos/Iconos";
import { IconoMenu } from "../Iconos/IconosMenu";
import { urlImagen } from "../../utils/imagen";
import kenyAsoma from "../../assets/Image/keny-asoma.webp";
import kenyLado from "../../assets/Image/keny-lado.webp";
import { useCatalogo } from "../../context/CatalogoContext";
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

/* EL FILTRO DE ANIMAL, IDA Y VUELTA
   ==================================
   Perros / Gatos viven en el catalogo (Products) y ahora tambien en el
   menu. Para que no se desincronicen cada uno avisa al otro:
   - el menu pide un animal con EVENTO_ANIMAL ("perro", "gato" o "todos")
   - Products contesta con EVENTO_VISTA cada vez que su filtro cambia,
     venga de donde venga, y el menu pinta el chip segun eso.
   Asi el chip del menu nunca dice una cosa y el catalogo otra. */
export const EVENTO_ANIMAL = "kenypets:animal";
export const EVENTO_VISTA = "kenypets:vista";

const pedirAnimal = (valor) => {
  window.dispatchEvent(new CustomEvent(EVENTO_ANIMAL, { detail: valor }));
};

const WHATSAPP = "https://wa.me/5491122531821";

/* El mismo icono de WhatsApp que usa About, para no inventar otro. */
const IconoWsp = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

/* Perros / Gatos: el mismo par en el menu del celular y en el panel de
   la compu. Tocar el que esta puesto lo apaga, igual que en el catalogo. */
const ChipsAnimal = ({ animal, clase }) => (
  <div className={clase} role="group" aria-label="Para qué animal">
    {[
      ["perro", "Perros"],
      ["gato", "Gatos"],
    ].map(([valor, texto]) => (
      <button
        key={valor}
        type="button"
        className="navbar__chip"
        aria-pressed={animal === valor}
        onClick={() => pedirAnimal(animal === valor ? "todos" : valor)}
      >
        {iconoDeCategoria(valor === "gato" ? "Gatos" : "Perros", { tam: 20 })}
        {texto}
      </button>
    ))}
  </div>
);

/* CADA CATEGORIA, SU TARJETA
   ==========================
   Cuatro colores de la paleta que se alternan, para que el panel no sea
   ocho cajas iguales. El color sale de la POSICION y no del nombre: si
   manana entra o sale una categoria, los colores se reparten solos y
   nunca quedan dos del mismo tono pegadas (la secuencia esta pensada para
   cuatro columnas: v c r m / r v c m).

   La clave es la primera palabra del nombre, igual que en IconosMenu:
   con ella el CSS elige que gesto hace el icono. */
const TEMAS = ["v", "c", "r", "m", "r", "v", "c", "m"];
const temaDe = (k) => TEMAS[k % TEMAS.length];
const claveDe = (nombre = "") => {
  const palabra = nombre.trim().split(" ")[0];
  return palabra.charAt(0).toUpperCase() + palabra.slice(1).toLowerCase();
};
const textoCantidad = (n) => `${n} ${n === 1 ? "producto" : "productos"}`;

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
  /* EL MARCADOR QUE SE DESLIZA
     La pastilla malva de atras de la palabra no se prende y se apaga
     en cada link: es una sola que viaja de uno a otro. Sigue al mouse
     y al foco del teclado, y cuando se va vuelve a la palabra activa
     (la seccion que se esta mirando o el panel abierto). Si no hay
     ninguna activa, se esconde. */
  const linksRef = useRef(null);
  const sobreLinks = useRef(false);
  const [pildora, setPildora] = useState({ x: 0, w: 0, y: 0, h: 0, ver: false });
  // Que animal tiene puesto el catalogo ("todos", "perro" o "gato").
  const [animal, setAnimal] = useState("todos");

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

  const apuntar = (el) => {
    const caja = linksRef.current;
    if (!el || !caja) return setPildora((p) => ({ ...p, ver: false }));
    // offsetLeft/Top son relativos al contenedor (position: relative), asi
    // no dependen del scroll ni del tamaño de la ventana.
    setPildora({
      x: el.offsetLeft - 12,
      w: el.offsetWidth + 24,
      y: el.offsetTop - 7,
      h: el.offsetHeight + 12,
      ver: true,
    });
  };

  const volverAlActivo = () => {
    sobreLinks.current = false;
    apuntar(
      linksRef.current?.querySelector('[data-aca], [aria-expanded="true"]') || null
    );
  };

  const alApuntar = (e) => {
    const el = e.target.closest(
      ".navbar__links > a, .navbar__links > button, .navbar__productos > a, .navbar__productos > button"
    );
    if (!el) return;
    sobreLinks.current = true;
    apuntar(el);
  };

  // Cuando cambia la seccion o el panel y nadie esta encima, la pastilla
  // se va a donde corresponde.
  useEffect(() => {
    if (!sobreLinks.current) volverAlActivo();
  }, [seccion, menuProductos, logueado, categorias.length]);

  // El catalogo avisa cuando cambia su filtro de animal (ver EVENTO_VISTA).
  useEffect(() => {
    const alCambiar = (e) => setAnimal(e.detail?.animal || "todos");
    window.addEventListener(EVENTO_VISTA, alCambiar);
    return () => window.removeEventListener(EVENTO_VISTA, alCambiar);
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


      {/* Hamburguesa: un boton de verdad (antes era un div, y no se
          llegaba con el teclado ni la anunciaba un lector de pantalla).
          Las tres rayas se vuelven una X cuando el menu esta abierto. */}
      <button
        type="button"
        className={`navbar__toggle ${menuOpen ? "open" : ""}`}
        aria-label={menuOpen ? "Cerrar el menú" : "Abrir el menú"}
        aria-expanded={menuOpen}
        aria-controls="menu-celular"
        onClick={() => setMenuOpen((v) => !v)}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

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
      <div
        className="navbar__links"
        ref={linksRef}
        onMouseOver={alApuntar}
        onFocus={alApuntar}
        onMouseLeave={volverAlActivo}
        onBlur={volverAlActivo}
      >
        <span
          className="navbar__pildora"
          aria-hidden="true"
          style={{
            width: pildora.w,
            height: pildora.h,
            transform: `translate(${pildora.x}px, ${pildora.y}px)`,
            opacity: pildora.ver ? 1 : 0,
          }}
        />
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
              {/* Keny se asoma por el costado, de atras del panel. El
                  panel es lo ultimo que se pinta, asi que lo tapa. */}
              <img
                className="navbar__menu-keny"
                src={kenyLado}
                alt=""
                width="107"
                height="134"
                aria-hidden="true"
              />

              <div className="navbar__menu-caja">
              <div className="navbar__menu-cabeza">
                <p className="navbar__menu-titulo">¿Qué buscás para tu mascota?</p>
                <ChipsAnimal animal={animal} clase="navbar__chips navbar__chips--chico" />
              </div>

              <div
                className="navbar__menu-grilla"
                style={{ "--columnas": columnas(categorias.length) }}
              >
                {categorias.map((c, k) => (
                  <a
                    key={c.nombre}
                    className="navbar__tarjeta"
                    data-k={claveDe(c.nombre)}
                    data-t={temaDe(k)}
                    href="#products"
                    onClick={() => elegirCategoria(c.nombre)}
                  >
                    <span className="navbar__tarjeta-icono"><IconoMenu nombre={c.nombre} tam={44} /></span>
                    <span className="navbar__tarjeta-nombre">{c.nombre}</span>
                    <span className="navbar__tarjeta-cant">{textoCantidad(c.cantidad)}</span>
                    {/* Una foto de verdad de esa categoria, pegada como sticker */}
                    {c.foto?.imagen && (
                      <img
                        className="navbar__tarjeta-foto"
                        src={urlImagen(c.foto.imagen, 100)}
                        alt=""
                        width="46"
                        height="46"
                        loading="lazy"
                        aria-hidden="true"
                      />
                    )}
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
              <em className="navbar__sticker" aria-hidden="true">20% OFF</em>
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

      {/* EL MENU DEL CELULAR
          Un panel violeta que se abre en circulo desde la hamburguesa y
          mete sus cosas de a una. Arriba lo que la persona vino a hacer
          (elegir para quien y que), abajo lo que la lleva a registrarse.
          Cerrado esta inert: no se llega con el teclado ni lo lee un
          lector de pantalla, aunque siga en el DOM para poder animarlo. */}
      <div
        className={`navbar__panel ${menuOpen ? "open" : ""}`}
        id="menu-celular"
        inert={!menuOpen}
      >
        <div className="navbar__panel-scroll">
          <p className="navbar__saludo" style={{ "--i": 0 }}>
            ¿Qué buscás para tu mascota?
            <small>Elegí para quién es y qué necesita.</small>
          </p>

          <ChipsAnimal animal={animal} clase="navbar__chips" />

          {categorias.length > 0 && (
            <>
              <p className="navbar__rotulo" style={{ "--i": 2 }}>Categorías</p>
              <div className="navbar__panel-grilla">
                {categorias.map((c, k) => (
                  <a
                    key={c.nombre}
                    className="navbar__panel-cat"
                    data-k={claveDe(c.nombre)}
                    data-t={temaDe(k)}
                    style={{ "--i": 3 + Math.floor(k / 2) }}
                    href="#products"
                    onClick={() => elegirCategoria(c.nombre)}
                  >
                    <span className="navbar__panel-cat-icono"><IconoMenu nombre={c.nombre} tam={30} /></span>
                    <span className="navbar__panel-cat-texto">
                      <span className="navbar__panel-cat-nombre">{c.nombre}</span>
                      <span className="navbar__panel-cat-cant">{textoCantidad(c.cantidad)}</span>
                    </span>
                  </a>
                ))}
              </div>
            </>
          )}

          <ul className="navbar__panel-lista" style={{ "--i": 8 }}>
            <li><a onClick={() => setMenuOpen(false)} href="#about"><Huella tam={16} />Quiénes somos</a></li>
            {!logueado ? (
              <li><a onClick={() => setMenuOpen(false)} href="#contact"><Huella tam={16} />Contacto</a></li>
            ) : (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    abrirPanel();
                  }}
                >
                  <Huella tam={16} />
                  Favoritos {cantidad > 0 && <span>({cantidad})</span>}
                </button>
              </li>
            )}
            <li><a onClick={() => setMenuOpen(false)} href="#politic"><Huella tam={16} />Políticas de devolución</a></li>
            {!logueado && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    abrirModal("login");
                  }}
                >
                  <Huella tam={16} />
                  Iniciar sesión
                </button>
              </li>
            )}
          </ul>
        </div>

        {/* El pie queda fijo abajo: lo que lleva a registrarse no se
            esconde detras del scroll. Keny se asoma por arriba del
            boton. */}
        <div className="navbar__panel-pie" style={{ "--i": 9 }}>
          <img className="navbar__panel-keny" src={kenyAsoma} alt="" width="118" height="111" aria-hidden="true" />
          {!logueado ? (
            <button
              type="button"
              className="navbar__panel-reg"
              onClick={() => {
                setMenuOpen(false);
                abrirModal("registro");
              }}
            >
              Registrate
              <em className="navbar__sticker" aria-hidden="true">20% OFF</em>
            </button>
          ) : (
            <div className="navbar__panel-cuenta">
              <p>
                <strong>{primerNombre}</strong>
                {tieneDescuento && <span>20% en tu primer pedido</span>}
              </p>
              <button
                type="button"
                className="navbar__panel-reg"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
              >
                Cerrar sesión
              </button>
            </div>
          )}
          <a
            className="navbar__panel-wsp"
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escribinos por WhatsApp"
          >
            <IconoWsp />
          </a>
        </div>
      </div>

    </nav>
  );
};

export default Navbar;

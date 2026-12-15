import React, { useState, useEffect, useRef } from "react";
import { useCart } from "../../context/CartContext";
import { useFavoritos } from "../../context/FavoritosContext";
import { urlImagen } from "../../utils/imagen";
import { urlProducto, urlProductoAbsoluta, alClickLink } from "../../utils/rutas";
import { iconoDeCategoria, Corazon, Lupa, Cerrar, Flecha, Huella } from "../Iconos/Iconos";
import { IconoMenu } from "../Iconos/IconosMenu";
import { useCatalogo } from "../../context/CatalogoContext";
import { EVENTO_CATEGORIA, EVENTO_ANIMAL, EVENTO_VISTA } from "../Navbar/Navbar";
import "./Products.scss";

const WHATSAPP_NUMBER = "5491122531821";

// La URL de la API vive ahora en CatalogoContext, que es quien pide
// los productos. Aca ya no hace falta.


// Productos por página. En vez de un número fijo pedimos filas enteras, así
// la última nunca queda a medias entren 2 productos por fila o 5.
//
// Apuntamos a 12 productos, pero nunca menos de 3 filas. Eso deja 15 en
// monitores grandes (5 x 3) y 12 en el resto, con un scroll parejo: entre
// 1,5 y 2,4 pantallas. Sin el mínimo de filas, el celular terminaba con 16
// productos y 3,2 pantallas de scroll, porque ahí la tarjeta es alta y
// entran apenas 2 por pantalla.
const OBJETIVO_POR_PAGINA = 12;
const FILAS_MINIMAS = 3;

// Cuántas columnas armó el grid ahora mismo, leídas del CSS ya aplicado.
// No repetimos los breakpoints acá: si mañana cambia el SCSS, esto lo sigue.
const contarColumnas = (grid) => {
  const columnas = getComputedStyle(grid).gridTemplateColumns;
  if (!columnas || columnas === "none") return 0;
  return columnas.split(" ").filter(Boolean).length;
};

// Recordamos filtro, búsqueda y página mientras la pestaña está abierta: si
// alguien entra a un producto y vuelve, sigue donde estaba.
const CLAVE_VISTA = "kenypets:catalogo";
const leerVista = () => {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_VISTA)) || {};
  } catch {
    return {};
  }
};

// Números a mostrar en el paginador: siempre la primera y la última, y las
// vecinas de la actual. Los huecos van como "…" (1 … 4 5 6 … 7).
const numerosDePagina = (actual, total) => {
  const set = new Set([1, total, actual - 1, actual, actual + 1]);
  const lista = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const conHuecos = [];
  lista.forEach((n, i) => {
    const anterior = lista[i - 1];
    if (i > 0 && n - anterior > 1) {
      /* Un hueco de una sola pagina no se abrevia.
         Con cuatro paginas, parado en la primera, la regla de arriba
         da 1, 2 y 4, y entre el 2 y el 4 metia un "…" que escondia el
         3. El "…" ocupa lo mismo que el numero que tapa, asi que no
         ahorra ancho: solo saca un destino de un click.
         Se vio recien ahora, cuando alimento paso de 20 a 38
         productos y una categoria llego por primera vez a cuatro
         paginas. */
      if (n - anterior === 2) conHuecos.push(n - 1);
      else conHuecos.push(`hueco-${n}`);
    }
    conHuecos.push(n);
  });
  return conHuecos;
};

const sinAcentos = (t = "") =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const Products = () => {
  const { agregar } = useCart();
  const { esFavorito, alternar, cantidad, logueado } = useFavoritos();
  // `catalogo` son las categorias ya agrupadas, con su foto y su
  // cuenta; el navbar usa lo mismo para su panel.
  const { productos, categorias: catalogo, cargando, error } = useCatalogo();
  const vistaGuardada = useRef(leerVista()).current;
  const [activeFilter, setActiveFilter] = useState(vistaGuardada.filtro || "Todos");
  // Solo manda en el celular: ahi las categorias viven adentro de un
  // desplegable. De 601px para arriba los chips estan siempre a la
  // vista y este estado no cambia nada.
  const [categoriasAbiertas, setCategoriasAbiertas] = useState(false);
  const [busqueda, setBusqueda] = useState(vistaGuardada.busqueda || "");
  // "todos", "perro" o "gato". Es un filtro aparte del de categoria y no
  // una categoria mas: son dos preguntas distintas --que es y para quien
  // es-- y mezclarlas fue justamente el problema que esto viene a
  // arreglar. Antes habia una categoria "Gatos" que convivia con
  // Alimento, Juguetes y Ropa, y el que entraba ahi buscando cosas de su
  // gato no encontraba ni la comida ni los juguetes de gato, que estaban
  // en las otras.
  const [animal, setAnimal] = useState(vistaGuardada.animal || "todos");
  const [pagina, setPagina] = useState(vistaGuardada.pagina || 1);
  const gridRef = useRef(null);
  const [porPagina, setPorPagina] = useState(OBJETIVO_POR_PAGINA);
  // Productos con la descripcion desplegada ("Ver mas")
  const [abiertas, setAbiertas] = useState(() => new Set());

  /* EL LATIDO DEL CORAZON
     Antes la animacion colgaba de la clase "activo", asi que se
     disparaba cada vez que la tarjeta se dibujaba con el corazon
     lleno: al cargar la pagina, al pasar de pagina, al filtrar por
     Favoritos. Un acuse de recibo que aparece solo no acusa nada.

     Ahora el latido es un estado aparte que dura lo que dura la
     animacion. Y va solo al marcar, no al quitar: cuando lo sacas el
     corazon se vacia, y eso ya se ve. */
  const [recienMarcado, setRecienMarcado] = useState(null);

  const alternarFavorito = (producto) => {
    const estaba = esFavorito(producto.id);
    alternar(producto);
    // Sin sesion no se guardo nada: alternar abre el modal de registro
    // y vuelve. Festejar un guardado que no paso es peor que no
    // festejar nada.
    if (estaba || !logueado) return;
    setRecienMarcado(producto.id);
    setTimeout(
      () => setRecienMarcado((actual) => (actual === producto.id ? null : actual)),
      450
    );
  };

  const alternarDescripcion = (id, evento) => {
    // Al cerrar, la tarjeta se achica unos 700 px: si la persona venia
    // leyendo por el medio, la pagina la deja mirando otra cosa. Despues
    // del cambio se trae la tarjeta a la vista (solo si quedo afuera).
    const tarjeta = evento?.currentTarget.closest(".product-card");
    const cerrando = abiertas.has(id);
    setAbiertas((prev) => {
      const nuevo = new Set(prev);
      if (nuevo.has(id)) nuevo.delete(id);
      else nuevo.add(id);
      return nuevo;
    });
    if (cerrando && tarjeta) {
      requestAnimationFrame(() => tarjeta.scrollIntoView({ block: "nearest" }));
    }
  };

  // La lista ya no se pide aca: la trae CatalogoContext, que la
  // reparte entre esta grilla y el panel de categorias del navbar.
  // Asi la misma respuesta de la API sirve a los dos.

  // Cuando alguien elige una categoria en el panel del navbar, llega
  // por un evento del navegador. El enlace del panel apunta a
  // #products, asi que el navegador baja hasta aca por su cuenta y
  // esto solo se ocupa de poner el filtro.
  useEffect(() => {
    const alPedir = (e) => {
      const nombre = e.detail;
      if (!nombre) return;
      setActiveFilter(nombre);
      setPagina(1);
      setBusqueda("");
    };
    window.addEventListener(EVENTO_CATEGORIA, alPedir);
    return () => window.removeEventListener(EVENTO_CATEGORIA, alPedir);
  }, []);

  // El menu tambien puede pedir un animal (los chips Perros / Gatos de
  // adentro del menu), y avisa de vuelta cada vez que cambia el filtro
  // para que el chip del menu y el del catalogo digan lo mismo.
  useEffect(() => {
    const alPedir = (e) => {
      const valor = e.detail;
      if (!["todos", "perro", "gato"].includes(valor)) return;
      setAnimal(valor);
      setPagina(1);
    };
    window.addEventListener(EVENTO_ANIMAL, alPedir);
    return () => window.removeEventListener(EVENTO_ANIMAL, alPedir);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(EVENTO_VISTA, { detail: { animal } }));
  }, [animal]);

  // Las categorias salen de los productos que llegaron, no de una lista fija:
  // si mañana agregas "Alimentos" en la base, el filtro aparece solo.
  const categorias = [
    "Todos",
    ...catalogo.map((c) => c.nombre),
    // El chip de favoritos solo aparece si hay alguno marcado
    ...(cantidad > 0 ? ["Favoritos"] : []),
  ];

  /* LOS TRES FILTROS
     ================
     Categoria, animal y busqueda. Cada uno es una condicion suelta, y
     lo que se muestra es lo que cumple las tres.

     Estan escritos como tres funciones y no encadenados uno atras del
     otro porque despues hay que poder preguntar "¿que habria si
     cambiara SOLO este?", que es lo que decide que chips tienen algo
     detras. Encadenados eso no se puede preguntar sin repetir la
     logica. */

  // Busca cada palabra en nombre, categoria, badge y descripcion, sin
  // importar acentos ni mayusculas ("pelota alimento" encuentra
  // "Pelota Porta Alimentos").
  const palabras = sinAcentos(busqueda).split(/\s+/).filter(Boolean);
  const coincideTexto = (p) => {
    if (!palabras.length) return true;
    const texto = sinAcentos(
      [p.nombre, p.categoria, p.badge, p.descripcion].filter(Boolean).join(" ")
    );
    return palabras.every((w) => texto.includes(w));
  };

  const coincideCategoria = (p, cat) =>
    cat === "Todos" ? true : cat === "Favoritos" ? esFavorito(p.id) : p.categoria === cat;

  // Un producto sin el campo cuenta como "ambos". Pasa en dos momentos
  // reales: mientras la API vieja sigue arriba y este codigo ya esta
  // publicado, y con cualquier producto que se haya creado antes de que
  // existiera la columna. En los dos casos aparecer de mas es mejor que
  // desaparecer de los dos filtros sin que nadie se entere.
  const animalDe = (p) => p.animal || "ambos";

  // "ambos" entra siempre: una manta polar o un comedero de acero
  // sirven para los dos, y esconderlos de una de las dos busquedas
  // seria peor que mostrarlos de mas.
  const coincideAnimal = (p, a) => a === "todos" || animalDe(p) === a || animalDe(p) === "ambos";

  const filtrados = productos.filter(
    (p) => coincideTexto(p) && coincideCategoria(p, activeFilter) && coincideAnimal(p, animal)
  );

  /* QUE CHIPS TIENEN ALGO DETRAS
     ============================
     Cada chip se mide contra todos los filtros MENOS el suyo. El chip
     de "Ropa" pregunta cuanta ropa hay para el animal elegido y con la
     busqueda puesta; el de "Gato" pregunta cuantos gatos hay en la
     categoria elegida. Medir cada chip contra su propio filtro daria
     siempre lo que ya esta en pantalla y no serviria de nada.

     Los que quedan vacios se apagan en vez de desaparecer: si se
     fueran, la fila se acortaria y los demas chips saltarian de lugar
     justo cuando el dedo va en camino. */
  const hayEnCategoria = (cat) =>
    productos.some((p) => coincideTexto(p) && coincideCategoria(p, cat) && coincideAnimal(p, animal));

  const hayEnAnimal = (a) =>
    productos.some((p) => coincideTexto(p) && coincideCategoria(p, activeFilter) && coincideAnimal(p, a));

  // Paginación: si cambia el filtro o la búsqueda, la página se ajusta sola
  // (nunca queda en una página que ya no existe).
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const desde = (paginaActual - 1) * porPagina;
  const visibles = filtrados.slice(desde, desde + porPagina);

  // Ajusta los productos por página a las columnas que entran en pantalla,
  // para que no quede una fila incompleta. Se recalcula al redimensionar
  // la ventana o al rotar el celular.
  useEffect(() => {
    if (cargando || error) return;
    const grid = gridRef.current;
    if (!grid) return;

    const medir = () => {
      const columnas = contarColumnas(grid);
      if (!columnas) return;
      const filas = Math.max(
        FILAS_MINIMAS,
        Math.round(OBJETIVO_POR_PAGINA / columnas)
      );
      setPorPagina(columnas * filas);
    };

    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(grid);
    return () => observador.disconnect();
  }, [cargando, error]);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        CLAVE_VISTA,
        JSON.stringify({ filtro: activeFilter, animal, busqueda, pagina: paginaActual })
      );
    } catch {
      // Sin sessionStorage (modo privado): simplemente no se recuerda
    }
  }, [activeFilter, animal, busqueda, paginaActual]);

  const irAPagina = (n) => {
    setPagina(n);
    // Al cambiar de página, volvemos al principio del catálogo
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cambiarFiltro = (cat) => {
    setActiveFilter(cat);
    setPagina(1);
    // En el celular las categorias viven dentro de un desplegable: al
    // elegir una se cierra solo, como cualquier menu.
    setCategoriasAbiertas(false);
  };

  const cambiarAnimal = (a) => {
    // Tocar el chip que ya esta puesto lo apaga: es el camino de vuelta
    // mas corto y no hace falta un boton de "quitar filtro".
    setAnimal((actual) => (actual === a ? "todos" : a));
    setPagina(1);
  };

  const cambiarBusqueda = (texto) => {
    setBusqueda(texto);
    setPagina(1);
  };

  // El icono propio de Kenypets (el del menu) si la categoria lo tiene;
  // si no (Todos, Favoritos, Perros, Gatos), el de la libreria.
  const iconoCategoria = (cat) => (
    <IconoMenu nombre={cat} tam={22} alternativo={iconoDeCategoria(cat, { tam: 17 })} />
  );

  /* AGREGAR AL CARRITO SIN INTERRUMPIR
     Antes esto abria el panel del carrito encima. Agregar un producto
     no es terminar de comprar: el que esta mirando la grilla
     probablemente quiera seguir mirando, y abrirle el panel lo saca de
     donde estaba y lo obliga a cerrarlo para volver.

     Ahora el acuse son dos cosas chicas: el boton dice "Agregado" por
     un rato y la burbuja del carrito salta con el numero nuevo. El
     panel se abre cuando la persona decide abrirlo. */
  const [recienAgregado, setRecienAgregado] = useState(null);

  const handleAgregar = (producto) => {
    agregar(producto, 1);
    setRecienAgregado(producto.id);
    setTimeout(
      () => setRecienAgregado((actual) => (actual === producto.id ? null : actual)),
      1600
    );
  };

  const handleWhatsApp = (producto) => {
    // Va el link a la pagina del producto: en WhatsApp se ve con su foto
    const link = urlProductoAbsoluta(producto);
    const message = encodeURIComponent(
      `¡Hola Kenypets! 🐾 Me interesa el producto: *${producto.nombre}* ($${producto.precio.toLocaleString("es-AR")}). ¿Tienen stock disponible?\n\n${link}`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank");
  };

  return (
    <section className="products" id="products">
      <div className="products__header">
        <h2>Todo lo que tu mascota necesita</h2>
        {/* Antes decia "Seleccionamos los mejores productos con amor y
            cuidado", que es una frase que podria estar en cualquier
            tienda del mundo y no dice nada. Esto dice como se usa la
            seccion y una cosa que se puede comprobar mirando la grilla:
            lo agotado sigue en la lista, con su cartel. */}
        <p>
          Buscá por nombre o filtrá por categoría. Lo que está agotado
          sigue en la lista: preferimos que lo veas y no que desaparezca.
        </p>
      </div>

      {/* MIENTRAS CARGA EL CATALOGO
          Antes aca decia "Cargando productos..." en texto pelado y la
          pagina se quedaba vacia hasta que llegaba la respuesta. Ahora
          se dibuja la grilla con tarjetas fantasma de la misma forma
          que las de verdad, asi el salto al aparecer los productos es
          minimo: ya estaba todo en su lugar.

          Ocho y no doce, que es lo que entra en una pagina: alcanzan
          para llenar dos filas en escritorio y no dejan al celular con
          una columna larguisima de fantasmas.

          Las tarjetas van con aria-hidden porque no son informacion:
          el que no ve la pantalla necesita que le avisen que se esta
          cargando, y de eso se encarga el texto de abajo. */}
      {cargando && (
        <div className="products__grid" aria-busy="true">
          <p className="products__cargando-aviso" role="status">
            Cargando productos...
          </p>
          {Array.from({ length: 8 }, (_, i) => (
            <div className="esqueleto" key={i} aria-hidden="true">
              <div className="esqueleto__foto" />
              <div className="esqueleto__linea esqueleto__linea--categoria" />
              <div className="esqueleto__linea esqueleto__linea--titulo" />
              <div className="esqueleto__linea" />
              <div className="esqueleto__linea esqueleto__linea--corta" />
              <div className="esqueleto__pie">
                <div className="esqueleto__redondo" />
                <div className="esqueleto__boton" />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && !cargando && (
        <div className="products__estado products__estado--error">
          <p>No pudimos cargar los productos en este momento.</p>
          <button
            className="products__filter-btn"
            onClick={() => window.location.reload()}
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && (
        <>
          {/* BUSCADOR */}
          <div className="products__buscador">
            <span className="products__buscador-icono" aria-hidden="true"><Lupa tam={17} /></span>
            <input
              type="search"
              value={busqueda}
              onChange={(e) => cambiarBusqueda(e.target.value)}
              placeholder="Buscar productos..."
              aria-label="Buscar productos"
              enterKeyHint="search"
            />
            {busqueda && (
              <button
                type="button"
                className="products__buscador-limpiar"
                onClick={() => cambiarBusqueda("")}
                aria-label="Borrar búsqueda"
              >
                <Cerrar tam={16} />
              </button>
            )}
          </div>

          {/* FILTROS
              En la compu son chips, todos a la vista: son pocos y
              entran en un renglon.

              En el celular esos mismos chips ocupaban tres renglones
              antes de que se viera un solo producto. Ahi se guardan
              detras de este boton, que ademas dice en que categoria
              estas parado. El boton existe siempre en el HTML y lo
              esconde el CSS de 601px para arriba: asi no hay que
              escuchar el ancho de la ventana desde JavaScript, que es
              lo que hace que al rotar el telefono se vea un salto. */}
          <div className="products__categorias">
            <button
              type="button"
              className="products__categorias-boton"
              aria-expanded={categoriasAbiertas}
              aria-controls="lista-categorias"
              onClick={() => setCategoriasAbiertas((v) => !v)}
            >
              {iconoCategoria(activeFilter)}
              <span className="products__categorias-valor">
                {activeFilter === "Todos" ? "Todo el catálogo" : activeFilter}
              </span>
              <Flecha tam={18} />
            </button>

            <div
              className="products__filters"
              id="lista-categorias"
              data-abierto={categoriasAbiertas ? "" : undefined}
            >
              {categorias.map((cat) => {
                const vacia = !hayEnCategoria(cat);
                return (
                  <button
                    key={cat}
                    className={`products__filter-btn ${activeFilter === cat ? "active" : ""}`}
                    onClick={() => cambiarFiltro(cat)}
                    disabled={vacia && activeFilter !== cat}
                    title={vacia ? `No hay nada en ${cat} con los filtros puestos` : undefined}
                  >
                    {iconoCategoria(cat)}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* PARA QUIÉN
              Segunda fila de filtros, aparte de la de categorias, porque
              es otra pregunta: la de arriba es "que estas buscando" y
              esta es "para quien". Se cruzan.

              No son chips de "Perro" y "Gato" sueltos sino un par que se
              apaga solo: tocar el que ya esta puesto lo saca. Con dos
              opciones eso alcanza y evita tener que sumar un tercer chip
              de "los dos" que no agrega nada. */}
          <div className="products__animales" role="group" aria-label="Para qué animal">
            <span className="products__animales-titulo">Para</span>
            {[
              ["perro", "Perros"],
              ["gato", "Gatos"],
            ].map(([valor, texto]) => {
              const vacio = !hayEnAnimal(valor);
              return (
                <button
                  key={valor}
                  type="button"
                  className={`products__filter-btn ${animal === valor ? "active" : ""}`}
                  aria-pressed={animal === valor}
                  onClick={() => cambiarAnimal(valor)}
                  disabled={vacio && animal !== valor}
                  title={vacio ? `No hay nada para ${texto.toLowerCase()} con los filtros puestos` : undefined}
                >
                  {iconoCategoria(valor === "gato" ? "Gatos" : "Perros")}
                  {texto}
                </button>
              );
            })}
          </div>

          {filtrados.length === 0 && (
            <div className="products__estado products__sin-resultados">
              <p>
                {busqueda
                  ? `No encontramos productos para "${busqueda.trim()}"${
                      activeFilter !== "Todos" ? ` en ${activeFilter}` : ""
                    }.`
                  : "No hay productos en esta categoría todavía."}
              </p>
              <button
                className="products__filter-btn"
                onClick={() => {
                  cambiarBusqueda("");
                  cambiarFiltro("Todos");
                }}
              >
                Ver todos los productos
              </button>
            </div>
          )}

          {/* GRID */}
          <div className="products__grid" ref={gridRef}>
            {visibles.map((producto) => {
              const sinStock = producto.stock <= 0;
              const desc = producto.descripcion || "";
              const descLarga = desc.length > 110 || desc.includes("\n");
              const descAbierta = abiertas.has(producto.id);

              return (
                <div
                  className={`product-card ${sinStock ? "product-card--agotado" : ""} ${
                    descAbierta ? "product-card--abierta" : ""
                  }`}
                  key={producto.id}
                >
                  {/* La foto y todo lo que se pega encima: etiqueta, corazon,
                      precio y sello. Va en su propia caja para que esos
                      adornos se midan contra la foto y no contra la tarjeta. */}
                  <div className="product-card__media">
                    {producto.badge && !sinStock && (
                      <span className="product-card__badge">{producto.badge}</span>
                    )}

                    <button
                      className={`product-card__fav ${esFavorito(producto.id) ? "activo" : ""} ${
                        recienMarcado === producto.id ? "late" : ""
                      }`}
                      onClick={() => alternarFavorito(producto)}
                      aria-label={
                        esFavorito(producto.id)
                          ? `Quitar ${producto.nombre} de favoritos`
                          : `Guardar ${producto.nombre} en favoritos`
                      }
                      title={esFavorito(producto.id) ? "Quitar de favoritos" : "Guardar en favoritos"}
                    >
                      <Corazon tam={18} lleno={esFavorito(producto.id)} />
                    </button>

                    <a
                      className="product-card__image-wrap"
                      href={urlProducto(producto)}
                      onClick={alClickLink(urlProducto(producto))}
                      aria-label={`Ver ${producto.nombre}`}
                    >
                      <img
                        className="product-card__image"
                        src={urlImagen(producto.imagen, 600)}
                        alt={producto.nombre}
                        loading="lazy"
                      />
                    </a>

                    <span className="product-card__price">
                      ${producto.precio.toLocaleString("es-AR")}
                    </span>

                    {sinStock && <span className="product-card__sello">Agotado</span>}
                  </div>

                  <div className="product-card__info">
                    <span className="product-card__category" title={producto.categoria}>
                      <span className="product-card__ic">
                        <IconoMenu nombre={producto.categoria} tam={22} />
                      </span>
                      <span className="product-card__category-texto">{producto.categoria}</span>
                    </span>
                    <h3 className="product-card__name">
                      <a href={urlProducto(producto)} onClick={alClickLink(urlProducto(producto))}>
                        {producto.nombre}
                      </a>
                    </h3>
                    <p
                      className={`product-card__desc ${
                        descLarga && !descAbierta ? "product-card__desc--corta" : ""
                      }`}
                    >
                      {desc}
                    </p>
                    {descLarga && (
                      <button
                        type="button"
                        className="product-card__ver-mas"
                        onClick={(e) => alternarDescripcion(producto.id, e)}
                        aria-expanded={descAbierta}
                      >
                        {descAbierta ? "Ver menos" : "Ver más"}
                      </button>
                    )}
                  </div>

                  <div className="product-card__footer">
                    <button
                      className="product-card__btn-wsp"
                      onClick={() => handleWhatsApp(producto)}
                      title="Consultar por WhatsApp"
                      aria-label={`Consultar ${producto.nombre} por WhatsApp`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        width="18"
                        height="18"
                      >
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                      </svg>
                    </button>
                    <button
                      className={`product-card__btn ${
                        recienAgregado === producto.id ? "product-card__btn--ok" : ""
                      }`}
                      onClick={() => handleAgregar(producto)}
                      disabled={sinStock}
                    >
                      {!sinStock && <Huella tam={16} className="product-card__paw" />}
                      <span>
                        {sinStock
                          ? "Sin stock"
                          : recienAgregado === producto.id
                          ? "Agregado"
                          : "Agregar"}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* PAGINADOR */}
          {totalPaginas > 1 && (
            <nav className="products__paginador" aria-label="Páginas del catálogo">
              <p className="products__paginador-info">
                Mostrando {desde + 1}–{desde + visibles.length} de {filtrados.length} productos
              </p>
              <div className="products__paginador-botones">
                <button
                  type="button"
                  className="products__pagina products__pagina--flecha"
                  onClick={() => irAPagina(paginaActual - 1)}
                  disabled={paginaActual === 1}
                  aria-label="Página anterior"
                >
                  ‹ <span className="products__pagina-texto">Anterior</span>
                </button>
                {numerosDePagina(paginaActual, totalPaginas).map((n) =>
                  typeof n === "string" ? (
                    <span key={n} className="products__pagina-hueco" aria-hidden="true">…</span>
                  ) : (
                    <button
                      key={n}
                      type="button"
                      className={`products__pagina ${n === paginaActual ? "activa" : ""}`}
                      onClick={() => irAPagina(n)}
                      aria-label={`Página ${n}`}
                      aria-current={n === paginaActual ? "page" : undefined}
                    >
                      {n}
                    </button>
                  )
                )}
                <button
                  type="button"
                  className="products__pagina products__pagina--flecha"
                  onClick={() => irAPagina(paginaActual + 1)}
                  disabled={paginaActual === totalPaginas}
                  aria-label="Página siguiente"
                >
                  <span className="products__pagina-texto">Siguiente</span> ›
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </section>
  );
};

export default Products;

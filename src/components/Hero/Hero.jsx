import React from "react";
import { useAuth } from "../../context/AuthContext";
import kenobi from "../../assets/Image/kenobi-hero.webp";
import kenobiSmall from "../../assets/Image/kenobi-hero-560w.webp";
import kenobiBanda from "../../assets/Image/kenobi-banda.webp";
import kenobiBandaSmall from "../../assets/Image/kenobi-banda-510w.webp";
import { Huella, Bolsa, Chat, Reloj, Pelota, Remera, Hueso, Botella } from "../Iconos/Iconos";

const WHATSAPP_NUMBER = "5491122531821";
const BASE = import.meta.env.BASE_URL;

/* Cual de las tres portadas se muestra: "vidriera" | "mosaico" | "categorias".
   Es temporal, para elegir. Despues queda una sola y esto se borra. */
const VARIANTE = import.meta.env.VITE_PORTADA || "escenario";

const wsp = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "¡Hola Kenypets! 🐾 Quería hacerles una consulta."
)}`;

const IconoWsp = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

/* El titular dice que se vende y para quien, y el copete trae un dato duro.
   "El lugar favorito de tu mascota" no decia ninguna de las dos cosas:
   podia estar en la pagina de cualquier petshop del mundo. */
const Encabezado = () => (
  <div className="portada__texto">
    {/* Cada renglon va adentro de su propia ventanita para que pueda
        subir desde abajo tapado. Los dos <span> no son decoracion: el
        de afuera recorta, el de adentro se mueve. */}
    <h1>
      <span className="linea"><span>Todo para tu</span></span>
      <span className="linea"><span><em>perro</em> y tu <em>gato</em></span></span>
    </h1>
    <p>
      Más de 70 juguetes, accesorios, ropa, higiene y snacks. Te reservamos el
      pedido 3 días y lo cerrás por WhatsApp.
    </p>
    <div className="portada__botones">
      <a href="#products" className="btn btn--primary">Ver los productos</a>
      <a href={wsp} className="btn btn--wsp" target="_blank" rel="noopener noreferrer">
        <IconoWsp /> Escribinos por WhatsApp
      </a>
    </div>
    <ul className="portada__datos">
      <li><Bolsa tam={17} /> Más de 70 productos</li>
      <li><Chat tam={17} /> Atención por WhatsApp</li>
      <li><Reloj tam={17} /> Te reservamos el pedido 3 días</li>
    </ul>
  </div>
);

const foto = (archivo) => `${BASE}products/${archivo}`;

/* --- A. Vidriera: la mercaderia al lado del titular --- */
const Vidriera = () => (
  <div className="portada portada--vidriera">
    <Encabezado />
    <div className="vidriera">
      <a className="vidriera__pieza" href="#products">
        <img src={foto("tunel-de-exploracion.jpg")} alt="Túnel de exploración con un gato adentro" loading="eager" width="900" height="898" />
      </a>
      <a className="vidriera__pieza" href="#products">
        <img src={foto("pelota-interactiva.jpg")} alt="Pelotas interactivas para perro" loading="eager" width="900" height="898" />
      </a>
      <a className="vidriera__pieza" href="#products">
        <img src={foto("cama-suave-xl.jpg")} alt="Manta suave con estampa de huellitas" loading="eager" width="900" height="898" />
      </a>
      <a className="vidriera__pieza" href="#products">
        <img src={foto("collar-ajustable-premium.jpg")} alt="Collares ajustables de cuero" loading="eager" width="900" height="896" />
      </a>
      <figure className="vidriera__jefe">
        <img
          src={kenobi}
          srcSet={`${kenobiSmall} 560w, ${kenobi} 1000w`}
          sizes="150px"
          width="1000" height="1000"
          alt="Kenobi, el gato por el que la marca se llama Kenypets"
        />
        <figcaption><Huella tam={13} /> Kenobi</figcaption>
      </figure>
    </div>
  </div>
);

/* --- B. Mosaico: una franja de mercaderia de punta a punta --- */
const Mosaico = () => (
  <div className="portada portada--mosaico">
    <Encabezado />
    <div className="mosaico">
      {[
        ["pelota-interactiva.jpg", "Pelotas interactivas para perro"],
        ["bebedero-automatico.jpg", "Bebedero con forma de gato"],
        ["tunel-de-exploracion.jpg", "Túnel de exploración con un gato adentro"],
        ["cama-suave-xl.jpg", "Manta suave con estampa de huellitas"],
        ["collar-ajustable-premium.jpg", "Collares ajustables de cuero"],
      ].map(([f, alt]) => (
        <a className="mosaico__pieza" href="#products" key={f}>
          <img src={foto(f)} alt={alt} loading="eager" width="900" height="898" />
        </a>
      ))}
    </div>
  </div>
);

/* --- C. Categorias: cuatro puertas de entrada --- */
const PUERTAS = [
  { nombre: "Juguetes", archivo: "pelota-interactiva.jpg", Icono: Pelota, alt: "Pelotas interactivas para perro" },
  { nombre: "Ropa", archivo: "cama-suave-xl.jpg", Icono: Remera, alt: "Manta suave con estampa de huellitas" },
  { nombre: "Accesorios", archivo: "collar-ajustable-premium.jpg", Icono: Hueso, alt: "Collares ajustables de cuero" },
  { nombre: "Higiene", archivo: "bebedero-automatico.jpg", Icono: Botella, alt: "Bebedero con forma de gato" },
];

const Categorias = () => (
  <div className="portada portada--categorias">
    <Encabezado />
    <div className="puertas">
      {PUERTAS.map(({ nombre, archivo, Icono, alt }) => (
        <a className="puerta" href="#products" key={nombre}>
          <img src={foto(archivo)} alt={alt} loading="eager" width="900" height="898" />
          <span className="puerta__nombre"><Icono tam={18} /> {nombre}</span>
        </a>
      ))}
    </div>
  </div>
);

/* La entrada corre una sola vez por visita. Este dato vive afuera del
   componente a proposito: si alguien entra a un producto y vuelve, el
   Hero se monta de nuevo, y ver la misma animacion por segunda vez
   molesta en lugar de gustar. Se reinicia al recargar la pagina. */
let yaEntro = false;

/* --- D. Escenario: la composicion "product" del skill de diseño ---
   Fila de encabezado (titular a la izquierda en columnas 1-7, copete y
   botones a la derecha en 9-12 con el pie alineado al del titular) y
   despues la mercaderia de borde a borde hasta el corte de pantalla.
   Esquinas vivas, sin recuadros, sin tarjetas flotando, sin sellos
   encima: la regla es que arriba de la foto no va nada.

   El skill manda UNA foto grande. Van tres porque las de producto son
   de 900px: una sola estirada a 1440 sale blanda, tres a 480 quedan
   nitidas. Pegadas sin separacion leen como una sola banda. */
const Escenario = () => (
  <div className="portada portada--escenario">
    <div className="escenario__cabeza">
      <h1>
        <span className="linea"><span>Juguetes, ropa y snacks</span></span>
        <span className="linea"><span>para tu <em>perro</em> y tu <em>gato</em></span></span>
      </h1>
      <div className="escenario__accion">
        {/* El copete lleva el unico dato que ningun competidor puede
            copiar: las fotos son propias. Se ve en los archivos, las
            ocho comparten la misma mesa, el mismo pedrerio violeta y
            las mismas flores secas. Un petshop que usa el catalogo del
            proveedor no puede escribir esta frase. */}
        <p>
          Las fotos de cada producto las sacamos nosotros, sobre la misma
          mesa: lo que ves es lo que te llega. Te lo reservamos 3 días y
          lo cerrás por WhatsApp.
        </p>
        <div className="portada__botones">
          <a href="#products" className="btn btn--primary">Ver los productos</a>
          <a href={wsp} className="btn btn--wsp" target="_blank" rel="noopener noreferrer">
            <IconoWsp /> Escribinos por WhatsApp
          </a>
        </div>
      </div>
    </div>

    <div className="escenario__tira">
      <a className="escenario__pieza" href="#products">
        <img src={foto("tunel-de-exploracion.jpg")} alt="Túnel de exploración con un gato adentro" loading="eager" width="900" height="846" />
      </a>
      {/* La casa del medio sale del logo. El logo es un gato adentro de
          una casa; esto es eso mismo a tamaño de pagina, con el gato de
          verdad. El techo con la chimenea es lo que hace que se lea como
          ESTE techo y no como un triangulo cualquiera. */}
      <a className="escenario__pieza escenario__pieza--casa" href="#about">
        <img src={kenobiBanda} srcSet={`${kenobiBandaSmall} 510w, ${kenobiBanda} 1020w`} sizes="34vw"
             alt="Kenobi, el gato por el que la marca se llama Kenypets" loading="eager" width="1020" height="1320" />
      </a>
      <a className="escenario__pieza" href="#products">
        <img src={foto("pelota-interactiva.jpg")} alt="Pelotas interactivas para perro" loading="eager" width="900" height="899" />
      </a>
    </div>
  </div>
);

const Hero = () => {
  const { logueado, abrirModal } = useAuth();
  const [entra] = React.useState(() => {
    if (yaEntro) return false;
    yaEntro = true;
    return true;
  });
  const Portada =
    VARIANTE === "mosaico" ? Mosaico
    : VARIANTE === "categorias" ? Categorias
    : VARIANTE === "vidriera" ? Vidriera
    : Escenario;

  return (
    <section className="hero" id="home" data-entra={entra ? "" : undefined}>
      <Portada />

      {/* PROMO BANNER */}
      <div className="promo">
        <div className="promo__text">
          <span className="paw"><Huella tam={30} /></span>
          <div>
            <h3>Registrate y tu primera compra sale 20% menos.</h3>
            <p>Se aplica una sola vez, al confirmar el pedido.</p>
          </div>
        </div>
        {!logueado ? (
          <button className="promo__btn" onClick={() => abrirModal("registro")}>
            Quiero mi 20% OFF
          </button>
        ) : (
          <a href="#products" className="promo__btn">VER PRODUCTOS</a>
        )}
      </div>
    </section>
  );
};

export default Hero;

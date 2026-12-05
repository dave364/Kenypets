import React from "react";
import { useAuth } from "../../context/AuthContext";
import keny from "../../assets/Image/keny-recortado.webp";
import { Huella } from "../Iconos/Iconos";

const WHATSAPP_NUMBER = "5491122531821";

const wsp = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "¡Hola Kenypets! 🐾 Quería hacerles una consulta."
)}`;

const IconoWsp = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

/* LA CASA
   =======
   Es el logo a tamaño de pagina, con Keny de verdad adentro en lugar de
   la silueta. Las medidas salen de ampliar el logo y superponerle este
   dibujo hasta que calzo: el aro, el techo a dos aguas con su chimenea,
   las dos paredes que no cierran, y el corazon descentrado.

   pathLength="1" hace que cada trazo "mida" 1 sin importar su largo
   real. Asi el dibujado se controla con un solo numero y no hay que
   medir cada curva a mano. */
const Casa = () => (
  <div className="casa">
    {/* El marco cuadrado no es decorativo: un <svg> con height:100% y
        width:auto resuelve el ancho contra el 100% por defecto, asi que
        sale cuadrado del ancho del contenedor y no del alto. Con un
        marco de proporcion fija no hay ambiguedad. */}
    <div className="casa__marco">
      <svg
        className="casa__dibujo"
        viewBox="0 0 1000 1000"
        role="img"
        aria-label="La casa del logo de Kenypets, con Kenobi adentro"
      >
        {/* Keny va recortado contra el violeta, sin recuadro de foto
            atras. Es lo que hace que la casa se lea como el logo y no
            como un marco con una foto adentro: en el logo el gato esta
            dibujado adentro de la casa, no pegado.

            Va cortado al pecho y apoyado en la linea del piso. La foto
            esta tomada desde arriba, asi que las patas traseras quedan
            escorzadas y no forman una base: entero, flotaba.

            Proporcion 1.0636: 440 de ancho son 414 de alto. Apoyado en
            el piso (806), arranca en 392.

            La x sale de centrarlo por los OJOS. Probe centrarlo por la
            caja y por la cabeza entera, y las dos lo dejaban corrido a
            la derecha, porque sus orejas son asimetricas y le mueven el
            centro geometrico. Midiendo los pixeles celestes (los ojos
            son lo unico celeste del gato) dan al 66.6% de su ancho, o
            sea 293. Para que caigan bajo el pico del techo (490), la
            caja arranca en 490 - 293 = 197. */}
        <defs>
          <clipPath id="piso-de-la-casa">
            {/* Todo lo que esta por debajo de la linea del piso no se
                ve. Es lo que deja que Keny suba desde abajo como si se
                asomara, en vez de aparecer de la nada. */}
            <rect x="0" y="0" width="1000" height="806" />
          </clipPath>
        </defs>

        <g clipPath="url(#piso-de-la-casa)">
          <image
            className="casa__keny"
            href={keny}
            x="197"
            y="392"
            width="440"
            height="414"
          />
        </g>

        <circle className="casa__aro" cx="500" cy="500" r="480" pathLength="1" />
        <path
          className="casa__pared casa__pared--izq"
          pathLength="1"
          d="M207 468 V 778 Q 207 806 235 806 H 668"
        />
        <path className="casa__pared casa__pared--der" pathLength="1" d="M779 468 V 652" />
        {/* La base sigue la pendiente del techo (0.814). Antes era un
            <rect>, y como el techo es diagonal no hay borde recto que
            calce: quedaba un bloque redondeado colgando por debajo del
            alero. */}
        <path
          className="casa__chimenea"
          d="M648 291 L648 171 A18 18 0 0 1 666 153 L742 153 A18 18 0 0 1 760 171 L760 382 Z"
        />
        <path className="casa__techo" pathLength="1" d="M128 444 L490 133 L872 444" />
        <path
          className="casa__corazon"
          d="M222 205 c-26-26-62 2-40 30 l40 50 40-50 c22-28-14-56-40-30z"
        />
      </svg>
    </div>
  </div>
);

/* La entrada corre una sola vez por visita. Este dato vive afuera del
   componente a proposito: si alguien entra a un producto y vuelve, el
   Hero se monta de nuevo, y ver la misma animacion por segunda vez
   molesta en lugar de gustar. Se reinicia al recargar la pagina. */
let yaEntro = false;

const Hero = () => {
  const { logueado, abrirModal } = useAuth();
  const [entra] = React.useState(() => {
    if (yaEntro) return false;
    yaEntro = true;
    return true;
  });

  return (
    <section className="hero" id="home" data-entra={entra ? "" : undefined}>
      <div className="portada">
        <div className="portada__texto">
          {/* Cada renglon va adentro de su propia ventanita para que
              pueda subir desde abajo tapado. Los dos <span> no son
              decoracion: el de afuera recorta, el de adentro se mueve. */}
          <h1>
            <span className="linea"><span>Juguetes, ropa y snacks</span></span>
            <span className="linea"><span>para tu <em>perro</em> y tu <em>gato</em></span></span>
          </h1>

          {/* Aca decia "sobre la misma mesa y con sus flores secas".
              Era falso: David aviso que cada foto es distinta y que no
              todas tienen la mesa ni las flores. Yo lo habia deducido
              mirando un par de fotos del catalogo y lo di por regla.

              Lo que si es cierto, y es el hecho que importa: las fotos
              las saca Yose, y son de los productos que estan en la
              casa, no las del catalogo del proveedor.

              Afuera queda "te lo reservamos 3 dias": es una funcion que
              existe en el codigo, pero todavia no la uso ningun cliente,
              y una promesa de servicio no se publica antes de poder
              cumplirla. Los envios y el cambio si son politicas. */}
          <p>
            Las fotos las saca Yose, producto por producto: lo que ves es
            lo que te llega, no la foto del catálogo del proveedor. Envíos
            a toda la Argentina.
          </p>

          <div className="portada__botones">
            <a href="#products" className="btn btn--primary">Ver los productos</a>
            <a href={wsp} className="btn btn--wsp" target="_blank" rel="noopener noreferrer">
              <IconoWsp /> Escribinos por WhatsApp
            </a>
          </div>
        </div>

        <Casa />
      </div>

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

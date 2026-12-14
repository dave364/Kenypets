import React, { useEffect, useRef, useState } from "react";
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
/* LA CASA EN TRES DIMENSIONES
   ===========================

   El logo no se redibuja: las mismas lineas, en los mismos puntos. Lo
   que cambia es como se la mira.

   Son tres cosas sumadas, y ninguna sirve sola:

   1. EL CONJUNTO SE INCLINA siguiendo el mouse. Un poco nada mas --9
      grados-- porque la casa es un dibujo plano y pasado ese angulo
      se le nota que no tiene espesor por los costados.

   2. CADA CAPA SE MUEVE DISTINTO. Esto es lo que hace el volumen de
      verdad: el aro, que esta mas atras, se corre al reves y menos; el
      techo y las paredes, que estan adelante, se corren mas; el
      corazon, que es lo mas cercano, es el que mas viaja. El ojo lee
      esa diferencia como profundidad sin que haya que explicarsela.

   3. LOS TRAZOS TIENEN ESPESOR, con una sombra dura abajo a la
      derecha. Sin eso la inclinacion se ve como un dibujo plano
      girando, no como un objeto.

   El trabajo por cuadro es escribir dos numeros en un custom property;
   el resto lo hace el compositor del navegador, que mueve capas que ya
   estan dibujadas. Por eso no hace falta tocar el DOM al mover el
   mouse. */
const Casa = () => {
  const casaRef = useRef(null);

  useEffect(() => {
    const el = casaRef.current;
    if (!el) return;

    // Donde no hay mouse --un telefono-- no hay nada que seguir. El
    // relieve de los trazos queda igual, que es la mitad del efecto.
    const hayMouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!hayMouse.matches || quieto.matches) return;

    let pedido = null;
    let destino = { x: 0, y: 0 };

    const pintar = () => {
      pedido = null;
      el.style.setProperty("--mx", destino.x.toFixed(3));
      el.style.setProperty("--my", destino.y.toFixed(3));
    };

    const alMover = (e) => {
      const r = el.getBoundingClientRect();
      // -1 a 1 desde el centro de la casa, no de la pantalla: asi el
      // angulo depende de donde esta el mouse respecto del objeto.
      destino = {
        x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)),
        y: Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2)),
      };
      // Una sola escritura por cuadro: el mouse dispara muchos mas
      // eventos que cuadros dibuja la pantalla.
      if (pedido === null) pedido = requestAnimationFrame(pintar);
    };

    const alSalir = () => {
      destino = { x: 0, y: 0 };
      if (pedido === null) pedido = requestAnimationFrame(pintar);
    };

    // El area que escucha es el hero entero y no la casa: si fuera solo
    // la casa, el efecto arrancaria de golpe al entrar en ella. Desde
    // lejos, la casa ya viene acompañando al mouse cuando se acerca.
    const zona = el.closest(".hero") || el;
    zona.addEventListener("pointermove", alMover);
    zona.addEventListener("pointerleave", alSalir);
    return () => {
      if (pedido !== null) cancelAnimationFrame(pedido);
      zona.removeEventListener("pointermove", alMover);
      zona.removeEventListener("pointerleave", alSalir);
    };
  }, []);

  return (
  <div className="casa" ref={casaRef}>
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

          {/* La luz viene de arriba a la izquierda. Es un degrade de
              muy poco recorrido --del crema a un crema apenas mas
              oscuro-- pero alcanza para que el trazo deje de leerse
              como una linea y pase a leerse como una pieza con cara
              iluminada y cara en sombra.

              gradientUnits="userSpaceOnUse" y no el valor por defecto,
              por dos motivos.

              El que obliga: por defecto las coordenadas van de 0 a 1
              dentro de la caja de CADA forma, y la pared derecha es
              una linea perfectamente vertical, o sea una caja de ancho
              cero. Un degrade sobre una caja de ancho cero no esta
              definido y el navegador no pinta nada: la pared derecha
              desaparecia, y quedaba a la vista su canto oscuro solo,
              sin la linea clara encima.

              El que ademas mejora: con las coordenadas del dibujo, la
              luz es una sola para toda la casa. Por caja, cada pieza
              tenia su propio degrade y por lo tanto su propia
              direccion de luz, que es justo lo que no pasa cuando algo
              esta iluminado de verdad. */}
          <linearGradient
            id="luz-de-la-casa"
            gradientUnits="userSpaceOnUse"
            x1="140"
            y1="120"
            x2="820"
            y2="800"
          >
            <stop offset="0" stopColor="#FFF3EC" />
            <stop offset="0.55" stopColor="var(--color-light, #FBE4D8)" />
            <stop offset="1" stopColor="#E4C3B4" />
          </linearGradient>

          {/* La sombra que Keny tira en el piso. Sin ella se lee como
              una figura pegada encima de la casa; con ella se apoya
              adentro. Va dentro del recorte del piso, asi que entra
              junto con el en la animacion de llegada. */}
          {/* EL RESPLANDOR
              Un halo detras de la casa. Es un degrade radial y no un
              desenfoque: un filtro cuesta un repintado por cuadro
              mientras la casa se mueve --ya nos paso con el canto-- y
              un degrade se dibuja una vez.

              El centro no es el centro del circulo sino el de la
              casa, un poco mas arriba: el resplandor sale de ella, no
              del marco. */}
          <radialGradient id="resplandor" cx="0.5" cy="0.47" r="0.52">
            <stop offset="0" stopColor="#FBE4D8" stopOpacity="0.30" />
            <stop offset="0.45" stopColor="#FBE4D8" stopOpacity="0.14" />
            <stop offset="1" stopColor="#FBE4D8" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="sombra-de-keny">
            <stop offset="0" stopColor="#190019" stopOpacity="0.42" />
            <stop offset="1" stopColor="#190019" stopOpacity="0" />
          </radialGradient>

          {/* EL BARRIDO DE LUZ
              =================
              La silueta de la casa, en blanco. No se ve nunca: es la
              mascara que recorta la banda de luz que pasa por abajo,
              asi el brillo aparece unicamente sobre los trazos y no
              sobre Keny ni sobre el violeta del fondo.

              Son las mismas medidas que las formas de verdad, con un
              trazo MAS GRUESO a proposito: 64 contra 46, y a la
              chimenea y al corazon se les suma un trazo de 18 encima
              del relleno.

              El primer intento uso el grosor exacto y practicamente no
              se veia --medido, 81 puntos de diferencia sobre 255 en el
              mejor pixel-- y el motivo es el material: el trazo ya es
              un crema casi blanco, asi que una luz blanca encima no
              tiene contra que recortarse. Con la silueta ensanchada la
              luz desborda nueve unidades alrededor del trazo y cae
              sobre el violeta del fondo, que es donde si hay contraste.
              Eso ademas es literalmente lo que se pidio: una silueta
              de brillo, no un trazo un poco mas claro.

              Si alguna vez se toca una medida de la casa hay que
              tocarla aca tambien, o el brillo se corre del trazo.

              maskUnits="userSpaceOnUse" con la caja entera del dibujo
              es obligatorio y no una preferencia: por defecto la
              region de la mascara se mide contra la caja del elemento
              enmascarado --la banda, que vive afuera del dibujo a la
              izquierda-- y la silueta quedaba fuera de esa region, o
              sea que no se pintaba nada. */}
          <mask
            id="silueta-de-la-casa"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1000"
            height="1000"
          >
            <circle cx="500" cy="500" r="480" fill="none" stroke="#fff" strokeWidth="26" />
            <g
              fill="none"
              stroke="#fff"
              strokeWidth="64"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M207 468 V 778 Q 207 806 235 806 H 668" />
              <path d="M779 468 V 652" />
              <path d="M128 444 L490 133 L872 444" />
            </g>
            <path
              d="M648 291 L648 171 A18 18 0 0 1 666 153 L742 153 A18 18 0 0 1 760 171 L760 382 Z"
              fill="#fff"
              stroke="#fff"
              strokeWidth="18"
              strokeLinejoin="round"
            />
            <path
              d="M222 205 c-26-26-62 2-40 30 l40 50 40-50 c22-28-14-56-40-30z"
              fill="#fff"
              stroke="#fff"
              strokeWidth="18"
              strokeLinejoin="round"
            />
          </mask>

          {/* La banda en si: transparente en los bordes y blanca en el
              medio. El nucleo angosto --del 42 al 58 por ciento-- es lo
              que la hace leer como un destello que pasa y no como una
              mancha clara. */}
          <linearGradient id="haz-de-luz" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="0.35" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="0.65" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* El halo va primero de todo: detras de Keny y de la casa,
            porque la luz sale de atras de ellos. */}
        <circle className="casa__resplandor" cx="500" cy="500" r="500" fill="url(#resplandor)" />

        <g clipPath="url(#piso-de-la-casa)">
          <ellipse
            className="casa__sombra"
            cx="420"
            cy="798"
            rx="190"
            ry="30"
            fill="url(#sombra-de-keny)"
          />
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

        {/* EL CANTO DE LA PIEZA
            ====================
            Las mismas formas, corridas unos pixeles abajo y a la
            derecha y en un violeta oscuro. Dibujadas detras, hacen el
            espesor: la casa deja de ser una linea y pasa a ser algo
            con grosor.

            Esto empezo siendo tres drop-shadow encadenadas, que es la
            forma corta de escribirlo. No sirvio: un filtro sobre algo
            que se mueve se vuelve a rasterizar en cada cuadro, y los
            hijos de un SVG no reciben capa propia de composicion que
            lo evite. Medido, la pagina caia de 60 cuadros por segundo
            a 14 mientras la casa seguia al mouse.

            Como geometria se dibuja una vez y despues solo se mueve.

            Llevan las mismas clases que las formas de verdad --mas el
            modificador-- asi la animacion de llegada les corre igual y
            el canto se dibuja junto con su linea, no antes. */}
        {/* EL FILO BRILLANTE
            ==================
            La contracara del canto: las mismas formas corridas hacia
            ARRIBA y a la IZQUIERDA, en un crema mas claro que el
            trazo. Dibujadas detras, asoman por el lado de donde viene
            la luz.

            Es lo que hace que la pieza se vea pulida y no mate: un
            objeto iluminado tiene un filo encendido en la cara que
            mira a la luz, y sombra en la de atras. Hasta ahora solo
            tenia la sombra.

            Geometria otra vez, no un filtro: se dibuja una vez y
            despues solo se mueve con su forma. */}
        <g className="casa__brillos" aria-hidden="true">
          <path
            className="casa__pared casa__pared--izq casa__brillo"
            pathLength="1"
            d="M207 468 V 778 Q 207 806 235 806 H 668"
          />
          <path className="casa__pared casa__pared--der casa__brillo" pathLength="1" d="M779 468 V 652" />
          <path
            className="casa__chimenea casa__brillo"
            d="M648 291 L648 171 A18 18 0 0 1 666 153 L742 153 A18 18 0 0 1 760 171 L760 382 Z"
          />
          <path className="casa__techo casa__brillo" pathLength="1" d="M128 444 L490 133 L872 444" />
          <path
            className="casa__corazon casa__brillo"
            d="M222 205 c-26-26-62 2-40 30 l40 50 40-50 c22-28-14-56-40-30z"
          />
        </g>

        <g className="casa__cantos" aria-hidden="true">
          <path
            className="casa__pared casa__pared--izq casa__canto"
            pathLength="1"
            d="M207 468 V 778 Q 207 806 235 806 H 668"
          />
          <path className="casa__pared casa__pared--der casa__canto" pathLength="1" d="M779 468 V 652" />
          <path
            className="casa__chimenea casa__canto"
            d="M648 291 L648 171 A18 18 0 0 1 666 153 L742 153 A18 18 0 0 1 760 171 L760 382 Z"
          />
          <path className="casa__techo casa__canto" pathLength="1" d="M128 444 L490 133 L872 444" />
          <path
            className="casa__corazon casa__canto"
            d="M222 205 c-26-26-62 2-40 30 l40 50 40-50 c22-28-14-56-40-30z"
          />
        </g>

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

        {/* EL DESTELLO QUE CRUZA
            =====================
            Va ultimo de todo, encima hasta del corazon: es luz pasando
            por delante de la pieza ya terminada.

            El grupo no se mueve nunca y es el que lleva la mascara. La
            que se mueve es la banda de adentro. Tiene que ser asi: la
            mascara de un elemento vive en el sistema de coordenadas
            que ese elemento establece, asi que si la banda llevara la
            mascara puesta, la silueta viajaria con ella y el destello
            quedaria quieto respecto de la banda, o sea invisible.

            La banda esta inclinada 14 grados por el atributo transform
            y se desplaza con la propiedad translate de CSS. Las dos
            cosas se combinan en ese orden --primero el desplazamiento,
            despues la rotacion-- asi que la banda viaja en horizontal
            aunque este torcida, que es como pasa un reflejo. */}
        <g className="casa__barrido" mask="url(#silueta-de-la-casa)" aria-hidden="true">
          <rect
            className="casa__haz"
            x="-620"
            y="-240"
            width="330"
            height="1480"
            fill="url(#haz-de-luz)"
            transform="rotate(14 500 500)"
          />
        </g>
      </svg>
    </div>
  </div>
  );
};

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
              cumplirla. Los envios y el cambio si son politicas.

              Segundo recorte, al entrar el alimento: antes decia "las
              fotos las saca Yose, producto por producto". Con una
              bolsa de Royal Canin eso no se puede sostener --es la
              misma bolsa en todos lados y la foto la pone la marca--,
              y una promesa que se rompe en media pagina no sirve de
              nada. Ahora nombra lo que de verdad fotografia, que es
              donde la promesa vale: cada cama y cada juguete es
              distinto del siguiente. */}
          <p>
            Las camas, la ropa y los juguetes los fotografía Yose, uno por
            uno: lo que ves es lo que te llega. Envíos en toda CABA.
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
            {/* h2 y no h3: esta franja cuelga directo del h1 del hero, y
                saltear un nivel rompe la lista de titulos con la que se
                navega la pagina desde un lector de pantalla. */}
            <h2>Registrate y tu primera compra sale 20% menos.</h2>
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

import React from "react";
import Historia from "../Historia/Historia";
import Marcas from "../Marcas/Marcas";
import { Camara, Camion, Cambio } from "../Iconos/Iconos";
import stickerEnvios from "../../assets/stickers/keny-envios.webp";
import stickerDias from "../../assets/stickers/keny-dias.webp";
import stickerDescuento from "../../assets/stickers/keny-descuento.webp";
import "./About.scss";

/* Las cuatro cosas que esta tienda hace y se pueden comprobar.
 *
 * Antes aca decia "Creada con amor", "Kits personalizados", "Punto de
 * encuentro" y "Atencion por WhatsApp", con textos como "somos ese
 * lugar donde los amantes de las mascotas se encuentran y conectan".
 * Eso no es una diferencia: lo puede firmar cualquier petshop del
 * pais, y por eso la seccion se titulaba "Lo que nos hace diferentes"
 * sin nombrar una sola diferencia.
 *
 * Cada tarjeta de ahora dice algo que o se ve en la pagina o esta en
 * como funciona la tienda. Si una deja de ser cierta, hay que
 * cambiarla, no suavizarla. */
const values = [
  {
    Icono: Camara,
    title: "Elegís lo que querés",
    // Antes decia "sobre la misma mesa y con sus flores secas". No es
    // cierto: cada foto es distinta y no todas tienen la mesa. Lo que
    // queda es el hecho de verdad, que ademas es el que diferencia.
    //
    // Y despues "cada producto", que dejo de ser cierto cuando entro
    // el alimento: una bolsa cerrada es igual en todos lados y la foto
    // la pone la marca. Aca hay lugar para decirlo completo, con la
    // excepcion y el motivo, en vez de esquivarlo.
    desc: "Las camas, la ropa, los juguetes y los accesorios los fotografía Yose, uno por uno, acá en la casa: lo que ves es lo que te llega. El alimento lleva la imagen de la marca, porque una bolsa cerrada es igual en todos lados.",
  },
  {
    Icono: Camion,
    title: "Te lo mandamos",
    // Antes decia "a toda la Argentina" y "llega en un par de dias;
    // cuanto tarda depende de la distancia". Los envios son dentro de
    // CABA, asi que lo primero no era cierto y lo segundo dejo de
    // tener sentido: adentro de la ciudad la distancia no cambia nada.
    // En lugar de inventar un plazo, dice lo que de verdad pasa, que
    // es lo mismo que cuenta la ficha de "Como se cierra un pedido".
    desc: "Hacemos envíos en toda la Ciudad de Buenos Aires. La entrega la coordinamos por WhatsApp cuando confirmás el pedido.",
  },
  {
    Icono: Cambio,
    title: "Si no era, lo cambiás",
    desc: "El producto es original y se puede cambiar. Tenés 10 días corridos desde que lo recibís, sin dar explicaciones.",
  },
];

const About = () => (
  <section className="about" id="about">
    {/* HISTORIA */}
    {/* La historia va en su propia seccion: tres fotos que se van
        descubriendo. Antes era un parrafo sobre el amor por los
        compañeros peluditos y dos polaroids de 400px. */}
    <Historia />

    <div className="about__numeros">
          {/* Los tres son politicas, no actividad. "70+ productos" salia
              de un numero que nadie verifico, y "te reservamos 3 dias"
              describe un servicio que todavia no uso nadie. */}
          {/* Los stickers son decorativos: al lado de cada uno esta el
              texto que dice lo mismo, asi que van con alt vacio para que
              el lector de pantalla no lea dos veces la misma cosa.
              El ancho y el alto van escritos en el tag para que la banda
              no pegue un salto cuando terminan de bajar. */}
          <div className="about__stat-row">
            <div className="about__stat">
              <img className="about__sticker about__sticker--avion" src={stickerEnvios}
                   width="320" height="300" loading="lazy" decoding="async" alt="" />
              <span className="about__stat-num">Toda CABA</span>
              <span className="about__stat-label">Hacemos envíos</span>
            </div>
            <div className="about__stat">
              <img className="about__sticker" src={stickerDias}
                   width="251" height="260" loading="lazy" decoding="async" alt="" />
              <span className="about__stat-num">10 días</span>
              <span className="about__stat-label">Para cambiarlo sin vueltas</span>
            </div>
            <div className="about__stat">
              <img className="about__sticker about__sticker--mate" src={stickerDescuento}
                   width="286" height="270" loading="lazy" decoding="async" alt="" />
              <span className="about__stat-num">20%</span>
              <span className="about__stat-label">En tu primera compra</span>
            </div>
          </div>
    </div>

    {/* LAS MARCAS DE ALIMENTO
        Entre la banda beige y la violeta. El motivo del lugar esta
        explicado en Marcas.scss. */}
    <Marcas />

    {/* LA BANDA VIOLETA
        "Como trabajamos" y "Estamos a un mensaje" son dos bloques
        distintos, pero los dos son violetas y estan pegados: a la
        vista son una sola banda. Por eso el fondo y las huellitas van
        aca, en el envoltorio, y no en cada uno.

        Si cada bloque pone su propio motivo, el mosaico arranca de
        nuevo en la costura y el salto se ve: las huellas se cortaban
        justo donde empieza "Estamos a un mensaje". */}
    <div className="about__banda">
    {/* POR QUÉ ELEGIRNOS */}
    <div className="about__values">
      <div className="about__values-header">
        <h2>Cómo trabajamos</h2>
      </div>
      <div className="about__values-grid">
        {/* Antes aca iba 01, 02 y 03. Esos tres no son pasos: son tres
            promesas —la foto, el envio, el cambio— y el numero prometia
            un orden que no existe. El que si es una secuencia es la
            ficha de "Como se cierra un pedido", y esa conserva sus
            numeros. */}
        {values.map((v) => (
          <div className="about__value-card" key={v.title}>
            <span className="about__value-icono" aria-hidden="true">
              <v.Icono tam={38} />
            </span>
            <h3>{v.title}</h3>
            <p>{v.desc}</p>
          </div>
        ))}
      </div>
    </div>

    {/* CONTACTO */}
    {/* A 1440 este bloque era una columna sola pegada a la izquierda y
        la mitad derecha quedaba violeta pelado. Ahora son dos columnas.

        Lo de la derecha no es relleno: es como se cierra un pedido de
        verdad, que hasta ahora vivia escondido adentro del carrito y
        solo lo leia quien ya habia comprado. Es justo lo que alguien
        necesita saber en el momento de escribir, y los tres pasos
        estan copiados de lo que el carrito dice de verdad al
        confirmar. Si cambia el carrito, cambia esto. */}
    <div className="about__contacto" id="contact">
      <div className="about__contacto-grid">
      <div className="about__contacto-texto">
      <h2>Estamos a un mensaje</h2>
      <p>
        Escribinos para consultar stock, coordinar un pedido o pedir una
        recomendación para tu compañero. Te respondemos por donde te quede
        más cómodo.
      </p>

      <div className="about__contacto-botones">
        <a
          className="about__contacto-btn about__contacto-btn--wsp"
          href="https://wa.me/5491122531821"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
          Escribinos por WhatsApp
        </a>

        <a
          className="about__contacto-btn about__contacto-btn--ig"
          href="https://www.instagram.com/kenypets.store/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
          </svg>
          Seguinos en Instagram
        </a>
      </div>
      </div>

      <aside className="about__ficha">
        <h3>Cómo se cierra un pedido</h3>
        <ol>
          <li>
            <strong>Lo armás en la tienda.</strong> Elegís, confirmás y te
            queda un número de pedido.
          </li>
          <li>
            <strong>Te escribimos.</strong> Por WhatsApp coordinamos el pago
            y la entrega.
          </li>
          <li>
            <strong>Tenés 3 días.</strong> Si en ese plazo no se coordina, el
            pedido se cancela solo y los productos vuelven a la tienda.
          </li>
        </ol>
      </aside>
      </div>
    </div>
    </div>
  </section>
);

export default About;

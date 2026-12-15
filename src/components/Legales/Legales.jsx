import React, { useEffect } from "react";
import "./Legales.scss";
import { Volver } from "../Iconos/Iconos";

/* PRIVACIDAD Y TERMINOS
   =====================
   Dos paginas con el mismo molde: /privacidad y /terminos.

   La regla para escribirlas fue la misma que la de /hecha-por: todo lo
   que dicen tiene que ser cierto en el codigo de los dos repositorios.
   La lista de datos sale de src/schema.sql de la API, los mails de
   src/mail.js, lo que queda en el navegador de CartContext y
   AuthContext. Si algo de eso cambia -un campo nuevo en el registro,
   un servicio nuevo, una herramienta de estadisticas- hay que cambiar
   este archivo en el mismo commit.

   Responsable: Pixelmate (lo decidio David el 14/12). La Ley 25.326,
   art. 6, pide informar tambien el DOMICILIO del responsable; por
   ahora dice solo la ciudad. Los plazos de los derechos (10 dias
   corridos, gratis cada 6 meses, 5 dias habiles) son los de los arts.
   14 y 16, verificados contra el texto oficial.

   No se cita la "leyenda obligatoria" de la Disposicion 10/2008 que
   repiten casi todas las plantillas: la AAIP la derogo con la
   Resolucion 14/2018. */

const BASE = import.meta.env.BASE_URL;
const WHATSAPP = "5491122531821";
const WHATSAPP_VISIBLE = "+54 9 11 2253-1821";
const ACTUALIZADO = "14 de diciembre de 2026";

const Whatsapp = ({ texto }) => (
  <>
    por WhatsApp al{" "}
    <a href={`https://wa.me/${WHATSAPP}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`} target="_blank" rel="noopener noreferrer">
      {WHATSAPP_VISIBLE}
    </a>
  </>
);

const PRIVACIDAD = {
  titulo: "Política de privacidad",
  pestana: "Privacidad | Kenypets",
  aviso: (
    <>
      Kenypets es una tienda de demostración hecha por Pixelmate: no vende ni despacha nada.
      Pero si creás una cuenta o confirmás un pedido, lo que escribís se guarda de verdad. Por eso
      esta política vale igual que en una tienda real.
    </>
  ),
  secciones: [
    {
      titulo: "Quién es responsable",
      cuerpo: (
        <>
          <p>
            Pixelmate, desde la Ciudad Autónoma de Buenos Aires. Para cualquier consulta sobre tus
            datos escribinos <Whatsapp texto="Hola, tengo una consulta sobre mis datos en Kenypets." />.
          </p>
        </>
      ),
    },
    {
      titulo: "Qué guardamos y para qué",
      cuerpo: (
        <dl className="legal__datos">
          <dt>Si creás una cuenta</dt>
          <dd>
            Tu nombre, tu email, tu teléfono y tu contraseña. La contraseña se guarda cifrada con
            bcrypt: nadie puede leerla, tampoco nosotros. Con esto entrás a tu cuenta, guardás
            favoritos, ves tus pedidos y usás el 20% de la primera compra.
          </dd>
          <dt>Si confirmás un pedido</dt>
          <dd>
            Tu nombre, tu teléfono, los productos, las cantidades y los totales, con o sin cuenta. Es
            lo que hace falta para escribirte y coordinar el pago y la entrega.
          </dd>
          <dt>Tus favoritos</dt>
          <dd>Qué productos marcaste, para mostrártelos la próxima vez que entres.</dd>
          <dt>En tu propio navegador</dt>
          <dd>
            El carrito y la sesión iniciada quedan guardados en tu navegador, no en nuestros
            servidores. No son cookies y no se usan para seguirte: si borrás los datos del sitio, desaparecen.
          </dd>
        </dl>
      ),
    },
    {
      titulo: "Lo que no hacemos",
      cuerpo: (
        <ul>
          <li>No usamos cookies, estadísticas de visitas ni herramientas de publicidad.</li>
          <li>No vendemos ni cedemos tus datos a nadie.</li>
          <li>No te mandamos promociones ni newsletters.</li>
        </ul>
      ),
    },
    {
      titulo: "Qué datos son obligatorios",
      cuerpo: (
        <p>
          Para crear una cuenta hacen falta los cuatro: nombre, email, teléfono y contraseña. Para
          confirmar un pedido, el nombre y el teléfono. Sin ellos no se puede crear la cuenta ni
          coordinar el pedido. Si los datos no son correctos, no vamos a poder contactarte.
        </p>
      ),
    },
    {
      titulo: "Los mails que te llegan",
      cuerpo: (
        <p>
          Solo tres, y cada uno porque hiciste algo: la bienvenida al crear la cuenta, el resumen de
          cada pedido y el enlace para cambiar la contraseña si lo pedís. Cuando confirmás un pedido,
          la tienda también recibe un aviso con tu nombre, tu teléfono y el total, para poder
          escribirte.
        </p>
      ),
    },
    {
      titulo: "Quién más los procesa",
      cuerpo: (
        <>
          <p>
            Tus datos viven en servicios que contratamos para que la tienda funcione. Los usan solo
            para eso:
          </p>
          <ul>
            <li><strong>Neon:</strong> la base de datos.</li>
            <li><strong>Render:</strong> el servidor que atiende la tienda.</li>
            <li><strong>Brevo:</strong> el envío de los mails.</li>
            <li><strong>Cloudflare:</strong> entrega la página a tu navegador.</li>
          </ul>
          <p>Algunos de estos servicios guardan la información en servidores fuera de Argentina.</p>
        </>
      ),
    },
    {
      titulo: "Cómo los cuidamos",
      cuerpo: (
        <p>
          Todo viaja cifrado, entre tu navegador y la tienda y entre el servidor y la base de datos,
          con el certificado verificado. Las contraseñas se guardan cifradas y las consultas a la base
          no permiten inyectar código.
        </p>
      ),
    },
    {
      titulo: "Cuánto tiempo los guardamos",
      cuerpo: (
        <p>
          Mientras tengas la cuenta. Si nos pedís que la borremos, la borramos junto con tus
          favoritos. Los pedidos guardan tu nombre y tu teléfono aunque la cuenta ya no exista. Si
          querés que también se borren, pedilo y los borramos.
        </p>
      ),
    },
    {
      titulo: "Tus derechos",
      cuerpo: (
        <>
          <p>
            Por la Ley 25.326 de Protección de los Datos Personales podés pedirnos que te mostremos
            qué datos tenemos tuyos, que los corrijamos o que los borremos. Escribinos{" "}
            <Whatsapp texto="Hola, quiero ver, corregir o borrar mis datos en Kenypets." />.
          </p>
          <ul>
            <li>Para ver tus datos: te respondemos dentro de los 10 días corridos. Es gratis, una vez cada seis meses.</li>
            <li>Para corregirlos o borrarlos: lo hacemos dentro de los 5 días hábiles.</li>
          </ul>
          <p>
            Si no te respondemos o no estás conforme, podés reclamar ante la{" "}
            <a href="https://www.argentina.gob.ar/aaip" target="_blank" rel="noopener noreferrer">
              Agencia de Acceso a la Información Pública
            </a>
            , que es el órgano que controla el cumplimiento de esa ley.
          </p>
        </>
      ),
    },
  ],
};

const TERMINOS = {
  titulo: "Términos y condiciones",
  pestana: "Términos | Kenypets",
  aviso: (
    <>
      Kenypets es una tienda de demostración. Los productos, precios y stock son de muestra, y
      los pedidos <strong>no se cobran ni se despachan</strong>.
    </>
  ),
  secciones: [
    {
      titulo: "Qué es Kenypets",
      cuerpo: (
        <p>
          Una tienda online completa, hecha por Pixelmate para mostrar cómo funciona una: catálogo,
          carrito, cuentas, pedidos y panel de administración. Todo funciona de verdad, menos la venta.
          Cómo está hecha se cuenta en <a href={`${BASE}hecha-por`}>esta página</a>.
        </p>
      ),
    },
    {
      titulo: "Los pedidos",
      cuerpo: (
        <>
          <p>
            Podés armar un carrito y confirmar un pedido para ver el recorrido completo, pero nadie lo
            va a cobrar ni a enviar. Kenypets nunca te va a pedir que pagues nada.
          </p>
          <p>
            Si alguien te pide un pago en nombre de Kenypets, no somos nosotros: avisanos{" "}
            <Whatsapp />.
          </p>
        </>
      ),
    },
    {
      titulo: "Cómo funcionaría la tienda",
      cuerpo: (
        <>
          <p>Estas son las reglas que muestra la tienda, como las tendría un negocio real:</p>
          <ul>
            <li>Los envíos son solo dentro de la Ciudad Autónoma de Buenos Aires.</li>
            <li>El pago y la entrega se coordinan por WhatsApp después de confirmar el pedido.</li>
            <li>
              Con cuenta, la primera compra tiene un 20% de descuento. Se aplica una sola vez, al
              confirmar.
            </li>
            <li>
              Tenés 10 días corridos para arrepentirte de una compra. Los detalles están en las{" "}
              <a href={`${BASE}#politic`}>políticas de devolución</a>.
            </li>
          </ul>
        </>
      ),
    },
    {
      titulo: "Tu cuenta",
      cuerpo: (
        <p>
          Cuidá tu contraseña. Podemos desactivar una cuenta que se use para molestar o para dañar la
          tienda. Si querés borrar la tuya, pedilo como se explica en la{" "}
          <a href={`${BASE}privacidad`}>política de privacidad</a>.
        </p>
      ),
    },
    {
      titulo: "Marcas y contenido",
      cuerpo: (
        <p>
          El diseño, los textos y el código son de Pixelmate. Las marcas de alimento que aparecen
          (Royal Canin, Pro Plan, Eukanuba y otras) son de sus dueños: se muestran solo para
          identificar los productos, y Kenypets no tiene ninguna relación con ellas.
        </p>
      ),
    },
    {
      titulo: "Contacto",
      cuerpo: (
        <p>
          Para cualquier consulta, escribinos <Whatsapp />. Estos términos se rigen por las leyes de
          la República Argentina.
        </p>
      ),
    },
  ],
};

const PAGINAS = { privacidad: PRIVACIDAD, terminos: TERMINOS };

const Legales = ({ tipo }) => {
  const pagina = PAGINAS[tipo];

  useEffect(() => {
    document.title = pagina.pestana;
    window.scrollTo(0, 0);
    return () => {
      document.title = "KenyPets";
    };
  }, [pagina]);

  const otra = tipo === "privacidad"
    ? { href: `${BASE}terminos`, texto: "Términos y condiciones" }
    : { href: `${BASE}privacidad`, texto: "Política de privacidad" };

  return (
    <main className="legal">
      <header className="legal__cabeza">
        <a className="legal__volver" href={BASE}>
          <Volver tam={18} /> Volver a la tienda
        </a>
        <h1>{pagina.titulo}</h1>
        <p className="legal__aviso">{pagina.aviso}</p>
        <p className="legal__fecha">Última actualización: {ACTUALIZADO}</p>
      </header>

      <div className="legal__cuerpo">
        {pagina.secciones.map(({ titulo, cuerpo }) => (
          <section className="legal__seccion" key={titulo}>
            <h2>{titulo}</h2>
            {cuerpo}
          </section>
        ))}

        <p className="legal__otra">
          Ver también: <a href={otra.href}>{otra.texto}</a>
        </p>
      </div>
    </main>
  );
};

export default Legales;

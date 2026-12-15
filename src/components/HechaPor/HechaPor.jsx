import React, { useEffect } from "react";
import "./HechaPor.scss";
import { Volver } from "../Iconos/Iconos";

/* CÓMO ESTÁ HECHA ESTA TIENDA
   ===========================

   Esta pagina tiene dos trabajos.

   El primero es decir la verdad: Kenypets no vende. Los productos son
   muestras y no hay quien despache un pedido. Decirlo aca, a un click
   del pie, deja que la tienda se mire como una tienda sin que nadie
   quede enganado.

   El segundo es ser la prueba. Alguien que busca quien le haga una web
   entra a Kenypets, la ve andar, y acá se entera de que eso lo hizo
   alguien a quien puede contratar. Antes eso vivia en doce pixeles
   grises al pie.

   Todo lo que dice esta pagina esta en el codigo de los dos
   repositorios. Si alguna linea deja de ser cierta, hay que cambiarla,
   no suavizarla. */

const BASE = import.meta.env.BASE_URL;

const LO_QUE_HACE = [
  {
    titulo: "Catálogo propio",
    desc: "Búsqueda, filtros por categoría y una página por producto con su propia dirección, para que el link compartido tenga vista previa.",
  },
  {
    titulo: "Carrito con stock de verdad",
    desc: "El stock se descuenta dentro de una transacción con la fila bloqueada. Dos personas que compran la última unidad al mismo tiempo no se la llevan las dos.",
  },
  {
    titulo: "Cuentas de cliente",
    desc: "Registro, inicio de sesión, favoritos, historial de pedidos y recuperación de contraseña por mail.",
  },
  {
    titulo: "El 20% se calcula en el servidor",
    desc: "El descuento de la primera compra no se decide en el navegador: lo calcula la API y se marca como usado al confirmar el pedido. Desde el navegador no se puede falsear.",
  },
  {
    titulo: "Panel de administración",
    desc: "Para cargar productos, cambiar precios, mover stock y ver los pedidos. Sin tocar código y sin volver a publicar el sitio.",
  },
  {
    titulo: "Mails automáticos",
    desc: "Bienvenida, resumen del pedido al cliente, aviso al negocio y restablecimiento de contraseña.",
  },
];

const CON_QUE = [
  ["La tienda", "React y Vite, con los estilos escritos a mano en SCSS. Sin framework de CSS ni biblioteca de componentes: cada pieza es de esta marca y de ninguna otra. En la versión publicada, ese mismo código corre sobre Preact, que hace lo mismo con mucho menos peso."],
  ["La API", "Node con Express. Todo lo que entra se valida con Zod antes de tocar la base, las sesiones van con JWT y las contraseñas se guardan con bcrypt."],
  ["La base", "PostgreSQL en Neon, con la conexión cifrada y el certificado verificado. Todas las consultas son parametrizadas: no hay forma de inyectar SQL."],
  ["Las imágenes", "Cloudinary, con la firma de subida generada en el servidor para que nadie pueda subir desde afuera."],
  ["Dónde vive", "La tienda en Cloudflare, la API en Render y los mails por Brevo."],
];

/* Lo que se puede medir. Cada renglon sale de una medicion o de una
   revision que se puede repetir, no de una promesa:
   - Velocidad: mediana de 11 cargas con un celular de gama media
     simulado (CPU 4x mas lenta, 4G con 150 ms y 1,6 Mbps), el 14/12.
     Ver claude/velocidad-kenypets.md en el proyecto.
   - Accesibilidad y la auditoria: npm run auditoria.
   - Privacidad: no hay ni una cookie en los dos repositorios.
   Si alguno deja de ser cierto, se corrige aca. */
const MEDIDO = [
  ["Velocidad", <>En un celular de gama media con 4G flojo, la página se dibuja en 0,86 segundos y los productos aparecen en 1,16. Todo el JavaScript pesa 35 KB.</>],
  ["Accesibilidad", <>Cero problemas en la revisión automática de accesibilidad, en celular, tablet y escritorio. Se recorre entera con el teclado: Escape cierra cualquier ventana y el foco vuelve a donde estaba.</>],
  ["Privacidad", <>Sin cookies, sin estadísticas y sin publicidad. La <a href={`${BASE}privacidad`}>política de privacidad</a> y los <a href={`${BASE}terminos`}>términos</a> están escritos a partir de lo que la tienda guarda de verdad.</>],
  ["Antes de cada cambio", <>Una auditoría automática construye la tienda, la recorre en un navegador y revisa que se dibuje, que se pueda comprar, la accesibilidad y que nada se salga de la pantalla.</>],
];

const EL_DETALLE = [
  "El logo está redibujado en SVG y se arma solo al cargar: el aro, el techo, la chimenea, las paredes, el gato y el corazón, en ese orden.",
  "Los íconos son de Phosphor, una colección de licencia abierta, en dos pesos: rellenos para lo que ilustra y de trazo para los botones. La huella es propia. No hay un solo emoji: los emojis los dibuja Apple o Google y se ven distinto en cada teléfono.",
  "Si el visitante pidió menos movimiento en su sistema, no se mueve nada y no queda un solo texto escondido esperando una animación.",
  "Todo lo que se toca mide 44 píxeles, que es lo que mide un dedo.",
  "Verificado a 320, 390, 768, 1024 y 1440 de ancho: sin desbordes y con el botón principal siempre en la primera pantalla.",
  "Las contraseñas usan bcrypt con costo 12, hay límite de intentos en el login y cada sesión se verifica contra la base, así suspender una cuenta o cambiar una clave tiene efecto en el momento.",
];

const HechaPor = () => {
  useEffect(() => {
    document.title = "Cómo está hecha esta tienda | Kenypets";
    return () => {
      document.title = "KenyPets";
    };
  }, []);

  return (
    <main className="hecha">
      <header className="hecha__cabeza">
        <a className="hecha__volver" href={BASE}>
          <Volver tam={18} /> Volver a la tienda
        </a>
        <h1>Cómo está hecha esta tienda</h1>
        <p className="hecha__aviso">
          Antes que nada: <strong>Kenypets todavía no vende.</strong> Los
          productos son muestras y no hay quien despache un pedido. Es una
          tienda completa, funcionando, hecha para mostrar cómo trabajo.
        </p>
      </header>

      <section className="hecha__bloque">
        <h2>Lo que hace</h2>
        <div className="hecha__grilla">
          {LO_QUE_HACE.map(({ titulo, desc }) => (
            <article key={titulo}>
              <h3>{titulo}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="hecha__bloque hecha__bloque--oscuro">
        <h2>Con qué está hecha</h2>
        <dl className="hecha__stack">
          {CON_QUE.map(([que, con]) => (
            <div key={que}>
              <dt>{que}</dt>
              <dd>{con}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="hecha__bloque">
        <h2>El detalle</h2>
        <ul className="hecha__detalle">
          {EL_DETALLE.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>

      <section className="hecha__bloque hecha__bloque--oscuro">
        <h2>Lo que se puede medir</h2>
        <dl className="hecha__stack">
          {MEDIDO.map(([que, como]) => (
            <div key={que}>
              <dt>{que}</dt>
              <dd>{como}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="hecha__cierre">
        <h2>¿Querés una así?</h2>
        <p>
          Esta tienda la hice yo, de punta a punta: el diseño, la tienda, la
          API, la base y el panel. Si necesitás algo parecido, escribime.
        </p>
        <div className="hecha__acciones">
          {/* La direccion sale del enlace que ya estaba en el pie, no
              de un usuario inventado. */}
          <a
            className="hecha__btn hecha__btn--primario"
            href="https://pixelmate.com.ar"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ir a Pixelmate
          </a>
          <a className="hecha__btn" href={BASE}>
            Ver la tienda
          </a>
        </div>
      </section>
    </main>
  );
};

export default HechaPor;

import { useState, useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import Products from './components/Products/Products';
import About from './components/About/About';
import Politicas from './components/Politicas/Politicas';
import Cart from './components/Cart/Cart';
import AuthModal from './components/Auth/AuthModal';
import FavoritosModal from './components/Favoritos/FavoritosModal';
import ProductoDetalle from './components/ProductoDetalle/ProductoDetalle';
import Footer from './components/Footer/Footer';
import Mantenimiento from './components/Mantenimiento/Mantenimiento';
import Demo from './components/Demo/Demo';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { FavoritosProvider } from './context/FavoritosContext';
import { CatalogoProvider } from './context/CatalogoContext';
import { idProductoDeRuta } from './utils/rutas';
import { esRutaDeLaTienda } from './utils/rutas-publicas';

// El panel de administracion y la pantalla de contraseña nueva se bajan
// recien cuando hacen falta. Son pantallas que usa una sola persona, y
// antes viajaban en el mismo archivo que la tienda: todos los visitantes
// se descargaban el panel sin abrirlo nunca.
const Admin = lazy(() => import('./components/Admin/Admin'));
const Reset = lazy(() => import('./components/Reset/Reset'));
// Lo mismo: nadie que entre bien a la tienda se lo baja.
const NoExiste = lazy(() => import('./components/NoExiste/NoExiste'));
const HechaPor = lazy(() => import('./components/HechaPor/HechaPor'));
const Legales = lazy(() => import('./components/Legales/Legales'));

// Lo que se ve el segundo que tarda en llegar ese pedazo.
const Cargando = () => (
  <div
    style={{
      minHeight: '100dvh',
      display: 'grid',
      placeItems: 'center',
      background: 'var(--color-light)',
      color: 'var(--color-purple)',
      fontFamily: 'var(--text-font)',
    }}
  >
    Cargando…
  </div>
);

// Ruteo minimo, sin react-router:
//   #admin        -> panel de administracion
//   #reset=TOKEN  -> pantalla para elegir contrasena nueva
//   /p/9-nombre   -> pagina de un producto (es una ruta de verdad, no un
//                    hash, para que el link compartido tenga su vista previa)
//   /hecha-por    -> quien hizo esta tienda y con que
//   /privacidad   -> politica de privacidad
//   /terminos     -> terminos y condiciones
function leerRuta() {
  /* Primero que nada: si la direccion no es ninguna de las que la
     tienda tiene de verdad, no hay nada que mirar. El servidor ya
     contesto 404 (ver worker/index.js); esto es lo que se muestra.

     Va antes que los hashes a proposito. Si fuera despues,
     /loquesea#admin abriria el panel de administracion colgado de una
     direccion inventada: no es un agujero de seguridad --el panel
     pide la sesion igual-- pero no hay motivo para que exista. */
  if (!esRutaDeLaTienda(window.location.pathname, import.meta.env.BASE_URL)) {
    return { vista: 'noExiste' };
  }

  const hash = window.location.hash;
  if (hash === '#admin') return { vista: 'admin' };
  // Sin barra final y sin depender del base, para que ande igual en
  // local, en GitHub Pages y en Cloudflare.
  if (window.location.pathname.replace(/\/+$/, '').endsWith('/hecha-por')) {
    return { vista: 'hechaPor' };
  }
  const pagina = window.location.pathname.replace(/\/+$/, '');
  if (pagina.endsWith('/privacidad')) return { vista: 'legales', tipo: 'privacidad' };
  if (pagina.endsWith('/terminos')) return { vista: 'legales', tipo: 'terminos' };
  if (hash.startsWith('#reset=')) {
    return { vista: 'reset', token: hash.slice('#reset='.length) };
  }
  const id = idProductoDeRuta();
  if (id) return { vista: 'producto', id };
  return { vista: 'tienda' };
}

// Lleva hasta la seccion del hash (#products, #about...) una vez dibujada.
function irASeccion() {
  const hash = window.location.hash;
  if (!hash || hash === '#admin' || hash.startsWith('#reset=')) return;
  setTimeout(() => {
    try {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    } catch {
      // un hash raro no es un selector valido: no hacemos nada
    }
  }, 60);
}

function App() {
  const [ruta, setRuta] = useState(leerRuta);

  useEffect(() => {
    const alCambiarHash = () => {
      // Desde la pagina de un producto, los links del menu (#products,
      // #about...) tienen que volver a la tienda.
      const hash = window.location.hash;
      if (idProductoDeRuta() && hash !== '#admin' && !hash.startsWith('#reset=')) {
        window.history.replaceState({}, '', import.meta.env.BASE_URL + hash);
      }
      setRuta(leerRuta());
      irASeccion();
    };
    const alNavegar = () => {
      setRuta(leerRuta());
      irASeccion();
    };
    window.addEventListener('hashchange', alCambiarHash);
    window.addEventListener('popstate', alNavegar);
    return () => {
      window.removeEventListener('hashchange', alCambiarHash);
      window.removeEventListener('popstate', alNavegar);
    };
  }, []);

  if (ruta.vista === 'noExiste')
    return (
      <Suspense fallback={<Cargando />}>
        <NoExiste />
      </Suspense>
    );

  // El cartel de mantenimiento se muestra solo si la API no responde
  if (ruta.vista === 'admin')
    return (
      <Suspense fallback={<Cargando />}>
        <Admin />
        <Mantenimiento />
      </Suspense>
    );
  if (ruta.vista === 'reset')
    return (
      <Suspense fallback={<Cargando />}>
        <Reset token={ruta.token} />
        <Mantenimiento />
      </Suspense>
    );
  // No lleva navbar ni carrito: no es parte de la tienda, es la ficha
  // tecnica de la tienda. Vuelve con su propio enlace.
  // Igual que /hecha-por: sin navbar, carrito ni cinta. Son paginas para
  // leer, con su propio enlace para volver.
  if (ruta.vista === 'legales')
    return (
      <Suspense fallback={<Cargando />}>
        <Legales tipo={ruta.tipo} />
      </Suspense>
    );
  if (ruta.vista === 'hechaPor')
    return (
      <Suspense fallback={<Cargando />}>
        <HechaPor />
      </Suspense>
    );

  return (
    <AuthProvider>
      <FavoritosProvider>
        <CartProvider>
          {/* El catalogo envuelve al navbar y a la grilla: los dos
              necesitan las categorias y asi se piden una sola vez. */}
          <CatalogoProvider>
          {/* SALTAR AL CONTENIDO
              Primer lugar al que llega el Tab: sin esto, quien navega con
              teclado recorre toda la barra en cada visita. Es invisible
              hasta que recibe el foco. Va con onClick y no con un #ancla
              porque el hash ya lo usa la tienda para moverse por secciones. */}
          <a
            className="saltar"
            href="#contenido"
            onClick={(e) => {
              e.preventDefault();
              const destino = document.getElementById('contenido');
              destino?.focus();
              destino?.scrollIntoView();
            }}
          >
            Saltar al contenido
          </a>
          <Navbar />
          {/* EL <main> NO ES DECORACION
              Un lector de pantalla ofrece saltar directo al contenido
              principal, y para eso tiene que existir algo marcado como
              principal. Sin este <main> no habia ninguno, y de paso todo
              lo que cuelga de aca --el hero, la grilla, quienes somos,
              las politicas-- quedaba fuera de cualquier region: 51
              pedazos de pagina sin lugar al que pertenecer.

              Es un envoltorio sin estilo: no cambia nada de lo que se
              ve. */}
          <main id="contenido" tabIndex={-1}>
            {ruta.vista === 'producto' ? (
              <ProductoDetalle id={ruta.id} />
            ) : (
              <>
                <Hero />
                <Products />
                <About />
                <Politicas />
              </>
            )}
          </main>
          <Footer />
          <Cart />
          <AuthModal />
          <FavoritosModal />
          <Mantenimiento />
          {/* La cinta no va en /hecha-por: esa pagina entera es la
              explicacion, no necesita el aviso encima. Tampoco en el
              panel ni en la pantalla de contrasena, que no son la
              tienda y vuelven antes de llegar aca. */}
          <Demo />
          </CatalogoProvider>
        </CartProvider>
      </FavoritosProvider>
    </AuthProvider>
  );
}

export default App;

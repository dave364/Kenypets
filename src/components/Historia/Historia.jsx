import React, { useEffect, useRef, useState } from "react";
import "./Historia.scss";

/* LA HISTORIA, EN TRES FOTOS
   ==========================

   Es el "momento" que el skill de diseño reparte para esta pagina:
   la seccion se queda quieta en pantalla y, mientras scrolleas, cada
   foto va descubriendo a la anterior desde abajo hacia arriba y se
   asienta desde un zoom chico. Al costado, un panel va cambiando al
   capitulo que corresponde.

   Dos cosas lo diferencian de lo que dice el skill, y las dos son por
   el material que hay:

   1. El skill pide la foto del ancho de la pagina. Las fotos de
      Kenypets son verticales, sacadas con el telefono, de 1200px de
      ancho como mucho. A todo lo ancho habria que estirarlas al doble
      y se verian blandas. Van en un marco vertical, que es donde estas
      fotos dan lo mejor que tienen.

   2. El texto de cada capitulo dice solo lo que se puede comprobar.
      Antes aca decia "nació de nuestro amor por esos compañeros
      peluditos que nos aman sin importar nada en el mundo", que es
      bonito y no dice nada. Estas tres lineas son flacas pero ciertas;
      se vuelven buenas cuando Yose cuente como empezo de verdad.
*/

const CAPITULOS = [
  {
    foto: "keny.jpg",
    alt: "Keny sentado sobre una manta con huellitas de colores",
    titulo: "Keny",
    lineas: [
      "La tienda se llama Kenypets por él.",
      "Es el gato de la casa y el que está adentro del logo.",
    ],
  },
  {
    foto: "manos.jpg",
    alt: "Keny alzado en brazos en la cocina de la casa",
    titulo: "Yose",
    lineas: [
      "Del otro lado del WhatsApp está ella.",
      "No hay bot: a veces tarda, pero contesta.",
    ],
  },
  {
    foto: "mesa.jpg",
    alt: "Dos collares sobre la mesa donde se fotografían los productos",
    titulo: "La mesa",
    lineas: [
      "Todo pasa por acá antes de entrar a la tienda.",
      "Es la misma mesa en las fotos de los 70 productos.",
    ],
  },
];

const BASE = import.meta.env.BASE_URL;

const Historia = () => {
  const cajaRef = useRef(null);
  // `avance` es un numero entre 0 y CAPITULOS.length: la parte entera es
  // el capitulo y la decimal es cuanto lleva descubierto el siguiente.
  const [avance, setAvance] = useState(0);
  const [vivo, setVivo] = useState(false);

  useEffect(() => {
    // El movimiento atado al scroll solo corre donde tiene sentido: con
    // "reducir movimiento" apagado y en una pantalla de 600px o mas.
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
    const alta = window.matchMedia("(min-height: 600px)");
    const decidir = () => setVivo(!quieto.matches && alta.matches);
    decidir();
    quieto.addEventListener("change", decidir);
    alta.addEventListener("change", decidir);
    return () => {
      quieto.removeEventListener("change", decidir);
      alta.removeEventListener("change", decidir);
    };
  }, []);

  useEffect(() => {
    if (!vivo) return;
    let pedido = null;

    const medir = () => {
      pedido = null;
      const caja = cajaRef.current;
      if (!caja) return;
      const { top, height } = caja.getBoundingClientRect();
      const recorrido = height - window.innerHeight;
      if (recorrido <= 0) return;
      const p = Math.min(Math.max(-top / recorrido, 0), 1);
      setAvance(p * CAPITULOS.length);
    };

    const alScrollear = () => {
      // Una sola medicion por cuadro: leer el layout en cada evento de
      // scroll obliga al navegador a recalcular y se nota en telefonos.
      if (pedido === null) pedido = requestAnimationFrame(medir);
    };

    medir();
    window.addEventListener("scroll", alScrollear, { passive: true });
    window.addEventListener("resize", alScrollear);
    return () => {
      if (pedido !== null) cancelAnimationFrame(pedido);
      window.removeEventListener("scroll", alScrollear);
      window.removeEventListener("resize", alScrollear);
    };
  }, [vivo]);

  const actual = Math.min(Math.floor(avance), CAPITULOS.length - 1);

  return (
    <section
      className="historia"
      id="historia"
      ref={cajaRef}
      data-vivo={vivo ? "" : undefined}
      style={vivo ? { "--capitulos": CAPITULOS.length } : undefined}
      aria-label="Quiénes somos"
    >
      <div className="historia__fijo">
        <div className="historia__caja">
          <div className="historia__texto">
            <h2>Quiénes somos</h2>

            <ol className="historia__panel">
              {CAPITULOS.map((c, i) => (
                <li
                  key={c.titulo}
                  className="historia__capitulo"
                  aria-current={!vivo || i === actual ? "true" : undefined}
                  data-activo={!vivo || i === actual ? "" : undefined}
                >
                  <span className="historia__numero">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3>{c.titulo}</h3>
                  {c.lineas.map((l) => (
                    <p key={l}>{l}</p>
                  ))}
                </li>
              ))}
            </ol>
          </div>

          <div className="historia__marco">
            {CAPITULOS.map((c, i) => {
              // Cada foto se descubre desde abajo: el recorte de arriba
              // va de 100% (nada a la vista) a 0 (entera).
              const local = Math.min(Math.max(avance - i, 0), 1);
              const tapado = i === 0 ? 0 : (1 - local) * 100;
              return (
                <figure
                  key={c.foto}
                  className="historia__foto"
                  style={
                    vivo
                      ? {
                          clipPath: `inset(${tapado}% 0 0 0)`,
                          "--asienta": 1 + 0.06 * (1 - local),
                        }
                      : undefined
                  }
                >
                  <img
                    src={`${BASE}historia/${c.foto}`}
                    alt={c.alt}
                    width="810"
                    height="1080"
                    loading={i === 0 ? "eager" : "lazy"}
                  />
                </figure>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Historia;

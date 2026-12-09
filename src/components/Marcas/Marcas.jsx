import React, { useState } from "react";
import "./Marcas.scss";

/* Las marcas de alimento que estan cargadas en el catalogo.
 *
 * El logo no sale de un archivo del repo: sale de /marcas/<id>, una
 * direccion que atiende el worker. El motivo esta explicado alla, en
 * worker/index.js. Si manana entra una cuarta marca, se agrega aca y
 * en esa tabla, y la tira se reacomoda sola. */
const MARCAS = [
  { id: "royal-canin", nombre: "Royal Canin" },
  { id: "pro-plan", nombre: "Pro Plan" },
  { id: "eukanuba", nombre: "Eukanuba" },
];

/* Cuantas veces se repite la lista para llenar una pantalla ancha.
 * Con tres marcas y tarjetas de 170px, cuatro vueltas dan 2328px, que
 * alcanza para 1920. */
const VUELTAS = 4;

const unCiclo = Array.from({ length: VUELTAS }, () => MARCAS).flat();

/* La tira lleva el ciclo DOS veces y la animacion la corre media tira.
 * Al terminar, el segundo juego quedo exactamente donde arrancaba el
 * primero, asi que el salto de vuelta a cero no se ve. Es la unica
 * forma de que un bucle infinito no pegue un tiron. */
const TIRA = [...unCiclo, ...unCiclo];

const Marcas = () => {
  /* Si un logo no carga —la marca movio su archivo, o estamos en local
     donde el worker no corre— la tarjeta muestra el nombre escrito en
     vez de una imagen rota. */
  const [sinLogo, setSinLogo] = useState([]);
  const fallo = (id) => setSinLogo((l) => (l.includes(id) ? l : [...l, id]));

  return (
    <section className="marcas" aria-labelledby="marcas-titulo">
      <p className="marcas__titulo" id="marcas-titulo">
        El alimento que trabajamos
      </p>

      <div className="marcas__ventana">
        <ul className="marcas__tira">
          {TIRA.map((m, i) => (
            <li
              className="marcas__tarjeta"
              key={`${m.id}-${i}`}
              /* Solo el primer juego se le lee al lector de pantalla.
                 El resto es la misma lista repetida para que la tira no
                 tenga huecos: nombrarla ocho veces seria ruido. */
              aria-hidden={i >= MARCAS.length ? "true" : undefined}
            >
              {sinLogo.includes(m.id) ? (
                <span className="marcas__nombre">{m.nombre}</span>
              ) : (
                <img
                  src={`/marcas/${m.id}`}
                  /* Cada logo se equilibra a ojo: ver Marcas.scss */
                  data-marca={m.id}
                  alt={i < MARCAS.length ? m.nombre : ""}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  onError={() => fallo(m.id)}
                />
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Marcas;

import React from "react";
import "./Historia.scss";

/* QUIÉNES SOMOS
   =============

   Esta seccion tuvo antes tres capitulos que se iban descubriendo con
   el scroll. Se cayo por dos motivos, los dos reales:

   1. Uno de los tres capitulos era falso. Decia "la misma mesa en todas
      las fotos del catalogo" y "las flores secas tambien son de ella".
      Yo habia mirado dos fotos del catalogo, vi la misma superficie con
      flores violetas y lo di por regla. David aviso que cada foto es
      distinta y que no todas tienen la mesa. La foto que yo llamaba "la
      mesa" era, en realidad, una foto de producto mas.

   2. El mecanismo de scroll encerraba todo en una caja fija del alto de
      la pantalla. En un monitor ancho quedaba un bloque chico en el
      medio y el resto vacio.

   Quedan dos hechos, y los dos se pueden comprobar: Yose saca las fotos
   y Keny es el gato que le da el nombre a la tienda. Dos hechos, dos
   fotos, dos filas que alternan el lado.

   Cada foto se muestra al tamano que aguanta, y por eso las dos no
   miden lo mismo. yoselin.jpg es una captura de video: despues de
   sacarle el marco de corazones que traia pegado quedo en 342px de
   ancho, asi que mas de 360 se ve blanda. keny.jpg tiene 810 y banca
   480 sin despeinarse. Estirar las dos al mismo ancho seria empatarlas
   por la peor.

   (El dia que haya una foto de Yose sacada con la camara y no de una
   historia, se cambia el archivo y se sube "max" a 480.)

   La columna que crece es la del texto, asi la seccion llena el ancho
   sin agrandar ninguna foto de mas. */

const BASE = import.meta.env.BASE_URL;

const GENTE = [
  {
    foto: "yoselin.jpg",
    ancho: 342,
    alto: 428,
    max: 360,
    alt: "Yose, que saca las fotos de los productos de Kenypets",
    nombre: "Yose",
    linea:
      "Saca las fotos de los productos, uno por uno. Por eso lo que ves en el catálogo es lo que te llega y no la foto del proveedor.",
  },
  {
    foto: "historia/keny.jpg",
    ancho: 810,
    alto: 1080,
    max: 480,
    alt: "Keny, el gato de la casa, sobre una manta con huellitas de colores",
    nombre: "Keny",
    linea:
      "El gato de la casa. La tienda se llama Kenypets por él, y es el que está adentro del logo.",
  },
];

const Historia = () => (
  <section className="somos" id="historia" aria-label="Quiénes somos">
    <h2 className="somos__titulo">Quiénes somos</h2>

    <div className="somos__filas">
      {GENTE.map(({ foto, alt, nombre, linea, ancho, alto, max }, i) => (
        <article className="somos__fila" key={nombre} style={{ "--foto": `${max}px` }}>
          <figure className="somos__marco">
            <img
              src={`${BASE}${foto}`}
              alt={alt}
              width={ancho}
              height={alto}
              loading={i === 0 ? "eager" : "lazy"}
            />
          </figure>

          <div className="somos__texto">
            <h3>{nombre}</h3>
            <p>{linea}</p>
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default Historia;

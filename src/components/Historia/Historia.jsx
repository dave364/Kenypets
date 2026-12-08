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

   Las dos fotos van a 480. La de Yose venia de una captura de video y
   despues de sacarle el marco de corazones quedaba en 342px, asi que
   iba mas chica que la de Keny para no verse blanda. David mando una
   sacada con la camara --603x1072-- y ahora las dos aguantan el mismo
   tamano. Se recorta a 4:5, que es la proporcion del marco, centrada
   un poco mas arriba del medio para que la cara no quede justo en el
   eje.

   La columna que crece es la del texto, asi la seccion llena el ancho
   sin agrandar ninguna foto de mas. */

const BASE = import.meta.env.BASE_URL;

const GENTE = [
  {
    foto: "yoselin.jpg",
    ancho: 603,
    alto: 753,
    max: 480,
    alt: "Yose, que saca las fotos de los productos de Kenypets",
    nombre: "Yose",
    linea:
      "Saca las fotos de las camas, la ropa y los juguetes, uno por uno. Por eso lo que ves en el catálogo es lo que te llega y no la foto del proveedor.",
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

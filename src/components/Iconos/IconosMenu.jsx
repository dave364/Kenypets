/* LOS ICONOS DEL MENU
   ===================
   Un set propio de ocho, dibujado a mano en el estilo del logo: formas
   redondeadas, rellenas, con un detalle tierno por icono (el corazon en
   el plato, la huellita en la remera, la carita en la cama). Los de
   Iconos.jsx son de una libreria y sirven para los chips del catalogo,
   pero en el menu se veian genericos y no sonaban a Kenypets.

   Llevan tres colores que se pasan por CSS, asi el mismo dibujo sirve
   sobre el circulo claro y sobre el violeta del seleccionado:
     --ic-a  el cuerpo del dibujo
     --ic-b  el acento (vapor, burbujas, huellita)
     --ic-c  el detalle claro (el corazon, las costuras)
   Si no se pasa ninguno, todo hereda currentColor y el dibujo se lee
   igual, solo que sin detalles. */

const Svg = ({ tam = 28, children }) => (
  <svg width={tam} height={tam} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

const Alimento = (p) => (
  <Svg {...p}>
    <path d="M10 30h44c0 13-9 22-22 22S10 43 10 30z" fill="var(--ic-a, currentColor)"/><path d="M8 30h48" stroke="var(--ic-a, currentColor)" strokeWidth="5" strokeLinecap="round"/><path d="M32 46c-4-2.6-6.6-4.8-6.6-7.4a3.5 3.5 0 0 1 6.6-1.6 3.5 3.5 0 0 1 6.6 1.6c0 2.6-2.6 4.8-6.6 7.4z" fill="var(--ic-c, transparent)"/><circle cx="22" cy="19" r="3.4" fill="var(--ic-b, currentColor)"/><circle cx="32" cy="13" r="3.4" fill="var(--ic-b, currentColor)"/><circle cx="42" cy="19" r="3.4" fill="var(--ic-b, currentColor)"/>
  </Svg>
);

const Juguetes = (p) => (
  <Svg {...p}>
    <circle cx="32" cy="34" r="22" fill="var(--ic-a, currentColor)"/><path d="M12 28c10 2 16 8 16 20M52 28c-10 2-16 8-16 20" fill="none" stroke="var(--ic-c, transparent)" strokeWidth="3.6" strokeLinecap="round"/><circle cx="48" cy="12" r="3.4" fill="var(--ic-b, currentColor)"/><circle cx="54" cy="20" r="2" fill="var(--ic-b, currentColor)"/>
  </Svg>
);

const Higiene = (p) => (
  <Svg {...p}>
    <path d="M8 32h48v4c0 10-7 16-16 16H24C15 52 8 46 8 36z" fill="var(--ic-a, currentColor)"/><path d="M6 32h52" stroke="var(--ic-a, currentColor)" strokeWidth="5" strokeLinecap="round"/><path d="M18 52l-2 6M46 52l2 6" stroke="var(--ic-a, currentColor)" strokeWidth="4" strokeLinecap="round"/><circle cx="22" cy="20" r="6" fill="var(--ic-b, currentColor)"/><circle cx="35" cy="13" r="4" fill="var(--ic-b, currentColor)"/><circle cx="44" cy="22" r="5" fill="var(--ic-b, currentColor)"/><circle cx="20.4" cy="18.2" r="1.6" fill="var(--ic-c, transparent)"/><circle cx="21" cy="43" r="2.4" fill="var(--ic-c, transparent)"/><circle cx="31" cy="43" r="2.4" fill="var(--ic-c, transparent)"/>
  </Svg>
);

const Ropa = (p) => (
  <Svg {...p}>
    <path d="M22 10l-14 8 5 12 7-3v25h24V27l7 3 5-12-14-8c-2 5-6 7-10 7s-8-2-10-7z" fill="var(--ic-a, currentColor)" stroke="var(--ic-a, currentColor)" strokeWidth="3" strokeLinejoin="round"/><g fill="var(--ic-c, transparent)"><ellipse cx="32" cy="43" rx="5" ry="4.2"/><circle cx="24.5" cy="35.5" r="2.4"/><circle cx="31" cy="32" r="2.4"/><circle cx="37.5" cy="32" r="2.4"/><circle cx="43" cy="35.5" r="2.4"/></g>
  </Svg>
);

const Snacks = (p) => (
  <Svg {...p}>
    <g fill="var(--ic-a, currentColor)"><circle cx="13" cy="21" r="7"/><circle cx="21" cy="13" r="7"/><circle cx="43" cy="51" r="7"/><circle cx="51" cy="43" r="7"/></g><path d="M18 18L46 46" stroke="var(--ic-a, currentColor)" strokeWidth="11" strokeLinecap="round"/><circle cx="26" cy="28" r="2.2" fill="var(--ic-c, transparent)"/><circle cx="36" cy="38" r="2.2" fill="var(--ic-c, transparent)"/><circle cx="32" cy="33" r="2.2" fill="var(--ic-c, transparent)"/><path d="M50 12l1.8 4 4 1.8-4 1.8L50 24l-1.8-4.4-4-1.8 4-1.8z" fill="var(--ic-b, currentColor)"/>
  </Svg>
);

const Paseo = (p) => (
  <Svg {...p}>
    <path d="M24 14a8 8 0 0 1 16 0" fill="none" stroke="var(--ic-a, currentColor)" strokeWidth="4.5" strokeLinecap="round"/><rect x="12" y="16" width="40" height="42" rx="14" fill="var(--ic-a, currentColor)"/><rect x="20" y="42" width="24" height="12" rx="5" fill="var(--ic-b, currentColor)"/><g fill="var(--ic-c, transparent)"><ellipse cx="32" cy="31" rx="5" ry="4.2"/><circle cx="24.6" cy="25" r="2.3"/><circle cx="30.4" cy="21.2" r="2.3"/><circle cx="37" cy="21.2" r="2.3"/><circle cx="42" cy="25" r="2.3"/></g>
  </Svg>
);

const Camas = (p) => (
  <Svg {...p}>
    <ellipse cx="32" cy="42" rx="26" ry="14" fill="var(--ic-a, currentColor)"/><ellipse cx="32" cy="38" rx="18" ry="7.5" fill="var(--ic-c, transparent)"/><path d="M14 30c2-8 8-12 18-12s16 4 18 12" fill="none" stroke="var(--ic-a, currentColor)" strokeWidth="5" strokeLinecap="round" opacity=".0"/><circle cx="25" cy="37" r="1.8" fill="var(--ic-b, currentColor)"/><circle cx="39" cy="37" r="1.8" fill="var(--ic-b, currentColor)"/><path d="M28.5 41c2 2 5 2 7 0" stroke="var(--ic-b, currentColor)" strokeWidth="1.8" strokeLinecap="round" fill="none"/><path d="M40 8h9l-9 9h9M52 3h6l-6 6h6" fill="none" stroke="var(--ic-b, currentColor)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);

const Comederos = (p) => (
  <Svg {...p}>
    <path d="M6 30h52c0 14-10 24-26 24S6 44 6 30z" fill="var(--ic-a, currentColor)"/><ellipse cx="32" cy="30" rx="26" ry="5" fill="var(--ic-a, currentColor)"/><ellipse cx="32" cy="29.5" rx="19" ry="3.2" fill="var(--ic-c, transparent)"/><path d="M20 36c4 2 8 3 12 3" stroke="var(--ic-c, transparent)" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".7"/><path d="M20 10c-3 3 3 5 0 9M32 6c-3 3 3 5 0 9M44 10c-3 3 3 5 0 9" fill="none" stroke="var(--ic-b, currentColor)" strokeWidth="3" strokeLinecap="round"/>
  </Svg>
);

/* LOS CUATRO DEL CATALOGO (16/12)
   Todos, Favoritos, Perros y Gatos eran los ultimos chips con iconos de
   libreria. Mismo idioma que los de arriba: la huella con el corazon del
   plato, el corazon con brillo de los snacks, y dos caras redondas. */
const Todos = (p) => (
  <Svg {...p}>
    <g fill="var(--ic-a, currentColor)"><ellipse cx="13" cy="27" rx="6.5" ry="8.5" transform="rotate(-18 13 27)"/><ellipse cx="24" cy="14" rx="6.5" ry="8.5" transform="rotate(-6 24 14)"/><ellipse cx="40" cy="14" rx="6.5" ry="8.5" transform="rotate(6 40 14)"/><ellipse cx="51" cy="27" rx="6.5" ry="8.5" transform="rotate(18 51 27)"/><path d="M32 30c11 0 20 9 20 18 0 7-6 10-12 9-3-.4-5-2-8-2s-5 1.6-8 2c-6 1-12-2-12-9 0-9 9-18 20-18z"/></g><path d="M32 50c-4-2.6-6.6-4.8-6.6-7.4a3.5 3.5 0 0 1 6.6-1.6 3.5 3.5 0 0 1 6.6 1.6c0 2.6-2.6 4.8-6.6 7.4z" fill="var(--ic-c, transparent)"/>
  </Svg>
);

const Favoritos = (p) => (
  <Svg {...p}>
    <path d="M32 56C17 46 7 37 7 25A12.5 12.5 0 0 1 32 18a12.5 12.5 0 0 1 25 7c0 12-10 21-25 31z" fill="var(--ic-a, currentColor)"/><path d="M16 23a6.5 6.5 0 0 1 6-5.5" stroke="var(--ic-c, transparent)" strokeWidth="3.6" strokeLinecap="round" fill="none"/><path d="M52 3l1.8 4 4 1.8-4 1.8L52 15l-1.8-4.4-4-1.8 4-1.8z" fill="var(--ic-b, currentColor)"/><circle cx="59" cy="19" r="2" fill="var(--ic-b, currentColor)"/>
  </Svg>
);

const Perros = (p) => (
  <Svg {...p}>
    <path d="M14 14c-6 0-9 8-8 18 1 7 4 10 8 9l4-1V18c0-2-2-4-4-4zM50 14c6 0 9 8 8 18-1 7-4 10-8 9l-4-1V18c0-2 2-4 4-4z" fill="var(--ic-b, currentColor)"/><path d="M32 12c12 0 19 8 19 20 0 13-8 22-19 22S13 45 13 32c0-12 7-20 19-20z" fill="var(--ic-a, currentColor)"/><circle cx="24.5" cy="31" r="3.2" fill="var(--ic-c, transparent)"/><circle cx="39.5" cy="31" r="3.2" fill="var(--ic-c, transparent)"/><ellipse cx="32" cy="41" rx="5" ry="3.6" fill="var(--ic-c, transparent)"/><path d="M29.5 47.5c0 3.5 1.2 5.5 2.5 5.5s2.5-2 2.5-5.5z" fill="var(--ic-b, currentColor)"/>
  </Svg>
);

const Gatos = (p) => (
  <Svg {...p}>
    <path d="M12 30L10 8l15 9M52 30l2-22-15 9" fill="var(--ic-a, currentColor)" stroke="var(--ic-a, currentColor)" strokeWidth="4" strokeLinejoin="round"/><path d="M15 20l-1-6 6 4zM49 20l1-6-6 4z" fill="var(--ic-b, currentColor)"/><ellipse cx="32" cy="36" rx="21" ry="19" fill="var(--ic-a, currentColor)"/><ellipse cx="24" cy="34" rx="3" ry="3.8" fill="var(--ic-c, transparent)"/><ellipse cx="40" cy="34" rx="3" ry="3.8" fill="var(--ic-c, transparent)"/><path d="M29.5 41.5h5L32 44.5z" fill="var(--ic-b, currentColor)" stroke="var(--ic-b, currentColor)" strokeWidth="1.6" strokeLinejoin="round"/><path d="M14 39.5l8 .5M15 46l7-1.6M50 39.5l-8 .5M49 46l-7-1.6" stroke="var(--ic-c, transparent)" strokeWidth="2.2" strokeLinecap="round"/>
  </Svg>
);

/* Se busca por la primera palabra del nombre y no por el nombre
   entero: "Higiene y Cuidado" y "Higiene y cuidado" son la misma
   categoria para quien la mira, y la base puede escribirla de las dos
   maneras. Una categoria nueva que no este aca cae en la huella. */
const POR_PALABRA = {
  Alimento, Juguetes, Higiene, Ropa, Snacks, Paseo, Camas, Comederos,
  Todos, Favoritos, Perros, Gatos,
};

export const IconoMenu = ({ nombre, tam = 28, alternativo = null }) => {
  const clave = (nombre || "").trim().split(" ")[0];
  const clave2 = clave.charAt(0).toUpperCase() + clave.slice(1).toLowerCase();
  const Icono = POR_PALABRA[clave2];
  // `alternativo` es lo que se dibuja si la categoria no tiene icono propio
  return Icono ? <Icono tam={tam} /> : alternativo;
};

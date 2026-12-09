import React from "react";

/* LOS STICKERS DE KENY
   ====================
   Tres dibujos para la banda de los numeros: Keny piloteando un avion
   para los envios, Keny colgado de un calendario para los 10 dias de
   cambio, y Keny con anteojos y pizarron para el 20% de la primera
   compra.

   SEGUNDA VERSION. La primera eran tres cabezas de gato flotando al
   lado de un objeto, dibujadas con linea fina de un solo color. No
   funcionaba, y los motivos valen la pena porque son los de siempre
   cuando un dibujo chico no se lee:

   1. Una cabeza suelta no puede hacer nada. Para que se entienda que
      Keny vuela, Keny tiene que estar ADENTRO del avion y agarrado del
      borde. La escena se arma con el cuerpo, no al lado del cuerpo.
   2. Un sticker se dibuja con manchas de color, no con contornos. El
      relleno es lo que le da peso; la linea solo remata.
   3. Lo que mas identifica a Keny en la foto no son los bigotes: es que
      tiene el CUERPO CLARO Y LA CARA OSCURA --es lynx point-- y las
      orejas enormes, casi tan altas como la cabeza y muy separadas. La
      primera version no tenia nada de eso.

   La prueba que tiene que pasar cualquiera de estos: achicarlo hasta
   que sea una mancha y preguntarse si todavia se ve un gato. */

/* La paleta, atada a la de la pagina. Se repite en los tres. */
const OSCURO = "var(--color-purple)";
const CLARO = "var(--color-light)";
const ROSA = "var(--brand-secondary)";

/* OJO CON LOS TONOS MEDIOS
   ========================
   La version anterior usaba var(--color-beige) para la mascara de la
   cara y para los dobleces del avion. Resultado: invisibles, porque la
   banda donde viven los stickers ES de ese color exacto. Un tono medio
   solo existe en relacion al fondo, y aca el fondo se habia comido dos.

   Estos dos son el rosa de la marca bajado de intensidad: quedan a
   medio camino entre el crema del cuerpo y el violeta de la linea,
   lejos del fondo. */
const MASCARA = { fill: ROSA, opacity: 0.26 };
/* El vidrio de las antiparras: claro pero no blanco, para que se vea
   que hay algo adelante del ojo y no un agujero. */
const MEDIO_VIDRIO = "var(--color-purple)";
const SOMBRA = { fill: ROSA, opacity: 0.22 };

/* DOS GROSORES, NO UNO
   ====================
   La silueta va mas gruesa que los detalles de adentro. Es lo que hace
   que un dibujo chico se lea: de lejos se ve la forma, de cerca
   aparecen los detalles. Con todo del mismo grosor --como estaba-- las
   rayas de la frente pesan lo mismo que el contorno de la cabeza y
   todo se aplasta en una maraña. */
const LINEA = {
  fill: "none",
  stroke: OSCURO,
  strokeWidth: 2.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const DETALLE = { ...LINEA, strokeWidth: 1.5 };

/* KENY, DE LA CINTURA PARA ARRIBA
   ===============================
   Centrado en 0,0 a la altura del pecho, para poder plantarlo detras de
   cualquier objeto y que asome lo de arriba.

   LO QUE SE PULIO DESPUES DE LA TERCERA VUELTA, que es donde estaba lo
   crudo del dibujo:

   - Las orejas eran triangulos de tres rectas. Una oreja de gato tiene
     el borde de afuera arqueado hacia afuera y el de adentro casi
     recto, y termina en punta fina. Con rectas queda un zorro. Ahora
     son curvas, y llevan los pelitos de adentro, que son gratis y
     cambian mucho.
   - La cabeza era una elipse perfecta. Un gato tiene el ancho maximo a
     la altura de los cachetes, abajo del medio, y el menton mas
     angosto. Ahora es una forma con cachetes y dos mechones.
   - Faltaba la raya de la frente, que en un lynx point como Keny es de
     lo primero que se ve en la foto.
   - Los ojos eran circulos planos. Un parpado finito arriba les da
     direccion y los saca de la cara de muñeco.
   - Faltaba la cola. */
const Keny = ({ x = 0, y = 0, escala = 1, anteojos = false, gafas = false, patasEn = null }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    {/* OREJAS. El borde de afuera sale del cachete y se arquea hacia
        afuera hasta la punta; el de adentro vuelve casi recto. */}
    <path d="M-19 -11 C-26 -23 -29 -34 -27 -45 C-20 -35 -12 -27 -5 -21 Z" fill={CLARO} {...LINEA} />
    <path d="M19 -11 C26 -23 29 -34 27 -45 C20 -35 12 -27 5 -21 Z" fill={CLARO} {...LINEA} />
    <path d="M-17 -15 C-22 -24 -24 -31 -23 -39 C-18 -31 -13 -25 -8 -21 Z" fill={ROSA} stroke="none" opacity="0.45" />
    <path d="M17 -15 C22 -24 24 -31 23 -39 C18 -31 13 -25 8 -21 Z" fill={ROSA} stroke="none" opacity="0.45" />
    {/* Los pelitos de adentro de la oreja */}
    <path d="M-20 -19 l4 4 M-22 -26 l4 4 M20 -19 l-4 4 M22 -26 l-4 4" {...DETALLE} opacity="0.8" />

    {/* El pecho */}
    <path d="M-19 26 C-19 10 -11 3 0 3 C11 3 19 10 19 26 Z" fill={CLARO} {...LINEA} />

    {/* LA CABEZA, con cachetes y menton.
        El ancho maximo esta a la altura de los ojos y para abajo se
        cierra; los dos mechones de los costados son el pelo del cachete. */}
    <path
      d="M0 -22 C13 -22 21 -14 20.5 -3 C20 5 17 10 12 13 q-2 3 -5 1 q-3 2 -7 2 q-4 0 -7 -2 q-3 2 -5 -1 C-17 10 -20 5 -20.5 -3 C-21 -14 -13 -22 0 -22 Z"
      fill={CLARO}
      {...LINEA}
    />

    {/* LA MASCARA. Keny es lynx point: oscuro alrededor de los ojos y
        por el puente de la nariz, claro en el hocico y el menton. */}
    <path
      d="M0 -19 C11 -19 17 -12 17 -3 C17 4 14 8 10 9 C7 4 4 2 0 2 C-4 2 -7 4 -10 9 C-14 8 -17 4 -17 -3 C-17 -12 -11 -19 0 -19 Z"
      {...MASCARA}
      stroke="none"
    />

    {/* La raya de la frente. Arriba del todo y corta: mas abajo o mas
        larga se pega a los ojos y se lee como dos cejas enojadas, que
        es lo que pasaba. */}
    <path d="M-5.5 -19.5 l-1.2 3.6 M0 -20.5 l0 4 M5.5 -19.5 l1.2 3.6" {...DETALLE} opacity="0.8" />

    {/* OJOS: claro afuera, pupila adentro, brillo arriba.
        Antes eran dos circulos oscuros apoyados sobre la mascara, que
        tambien es oscura: se fundian y quedaban dos agujeros. El ojo
        claro los separa del resto de la cara y es lo que los hace
        parecer vivos. Keny los tiene enormes y redondos, asi que van
        casi tan anchos como el espacio entre ellos. */}
    <ellipse cx="-7.8" cy="-4" rx="6.4" ry="6.8" fill={CLARO} {...DETALLE} strokeWidth="1.8" />
    <ellipse cx="7.8" cy="-4" rx="6.4" ry="6.8" fill={CLARO} {...DETALLE} strokeWidth="1.8" />
    <ellipse cx="-7.8" cy="-3.4" rx="4.1" ry="4.8" fill={OSCURO} stroke="none" />
    <ellipse cx="7.8" cy="-3.4" rx="4.1" ry="4.8" fill={OSCURO} stroke="none" />
    <circle cx="-9.3" cy="-5.4" r="1.6" fill="#fff" stroke="none" />
    <circle cx="6.3" cy="-5.4" r="1.6" fill="#fff" stroke="none" />

    {/* Hocico, nariz y boca */}
    <path d="M0 3 C5 3 9 6 9 9 C9 12 5 14 0 14 C-5 14 -9 12 -9 9 C-9 6 -5 3 0 3 Z" fill={CLARO} stroke="none" />
    <path d="M-3 5.6 L3 5.6 L0 9 Z" fill={ROSA} stroke="none" />
    <path d="M0 9 v2 M0 11 q-2.6 2.4 -4.8 .2 M0 11 q2.6 2.4 4.8 .2" {...DETALLE} strokeWidth="1.6" />

    {/* Bigotes. Pocos y cortos: con seis de cada lado se hace una maraña. */}
    <path d="M-10 8 L-23 5 M-10 11.5 L-22 12 M10 8 L23 5 M10 11.5 L22 12" {...DETALLE} opacity="0.7" />

    {anteojos && (
      <g {...LINEA} strokeWidth="2">
        {/* Del tamaño del ojo mas un poquito. Mas grandes se comen la
            cara y parece una mosca, que es lo que pasaba antes. */}
        <circle cx="-7.8" cy="-4" r="8" fill="none" />
        <circle cx="7.8" cy="-4" r="8" fill="none" />
        <path d="M-15.8 -5 l-4.4 -1.8 M15.8 -5 l4.4 -1.8 M0.6 -4.6 h-1.2" />
      </g>
    )}

    {/* ANTIPARRAS DE PILOTO. No son los anteojos del matematico: llevan
        la correa dando toda la vuelta a la cabeza y los vidrios
        rellenos. Es el detalle que dice "piloto" sin que el avion tenga
        que explicarlo. */}
    {gafas && (
      <g>
        <path d="M-20 -8 C-20 -16 -12 -20 0 -20 C12 -20 20 -16 20 -8" fill="none" {...LINEA} strokeWidth="4.5" />
        <circle cx="-7.8" cy="-6" r="8.2" fill={MEDIO_VIDRIO} {...LINEA} strokeWidth="2.4" />
        <circle cx="7.8" cy="-6" r="8.2" fill={MEDIO_VIDRIO} {...LINEA} strokeWidth="2.4" />
        <path d="M-0.8 -6 h1.6" {...LINEA} strokeWidth="2.4" />
        <path d="M-11 -9.5 C-9.5 -12 -6.5 -12.5 -5 -11" {...DETALLE} stroke="#fff" strokeWidth="2.6" opacity="0.9" />
        <path d="M4.6 -9.5 C6.1 -12 9.1 -12.5 10.6 -11" {...DETALLE} stroke="#fff" strokeWidth="2.6" opacity="0.9" />
      </g>
    )}

    {patasEn !== null && (
      <g>
        <path d={`M-16 ${patasEn + 6} C-16 ${patasEn - 2} -5 ${patasEn - 2} -5 ${patasEn + 6} Z`} fill={CLARO} {...LINEA} strokeWidth="2.2" />
        <path d={`M5 ${patasEn + 6} C5 ${patasEn - 2} 16 ${patasEn - 2} 16 ${patasEn + 6} Z`} fill={CLARO} {...LINEA} strokeWidth="2.2" />
        <path d={`M-13 ${patasEn + 2.5} v2.5 M-10.5 ${patasEn + 1.5} v3 M10.5 ${patasEn + 1.5} v3 M13 ${patasEn + 2.5} v2.5`} {...DETALLE} opacity="0.75" />
      </g>
    )}
  </g>
);

/* La cola, que sale de atras del objeto. Va aparte de Keny porque tiene
   que dibujarse DESPUES del objeto para que se vea asomando y no
   tapada. Es el detalle que rompe el rectangulo del calendario y del
   pizarron, que si no quedan como dos cajas. */
const Cola = ({ d }) => (
  <path d={d} fill="none" stroke={OSCURO} strokeWidth="5.4" strokeLinecap="round" />
);

/* EL CONTORNO DE STICKER
   ======================
   Un sticker de verdad tiene un borde blanco grueso alrededor de todo,
   que es lo que lo despega del fondo y lo hace ver recortado. Sin eso
   es un dibujo, no un sticker.

   Se consigue dibujando la escena DOS VECES: atras una copia donde todo
   --rellenos y lineas-- es crema y las lineas van gruesas, y adelante
   la buena. La copia de atras asoma por los bordes y hace de contorno.

   Hecho con geometria y no con un filtro de sombra, por lo mismo de
   siempre: estos stickers se mueven, y un filtro sobre algo que se
   mueve se vuelve a calcular en cada cuadro. */
const Marco = ({ children, titulo }) => (
  <svg viewBox="0 0 100 100" width="92" height="92" role="img" aria-label={titulo} className="sticker">
    <g className="sticker__contorno" aria-hidden="true">{children}</g>
    {children}
  </svg>
);

/* LAS TRES ESCENAS, CON LA MISMA RECETA
   =====================================
   El objeto abajo ocupando la mitad inferior, y Keny asomado por
   detras con las patitas agarradas del borde de arriba.

   Es la receta del calendario, que era el unico de la version anterior
   que funcionaba, y ahora la usan los tres. Dos motivos:

   - Esa pose resuelve sola el problema de "un gato al lado de una
     cosa": agarrado del borde, Keny esta USANDO el objeto.
   - Tres dibujos con la misma estructura se leen como un juego. Tres
     con composiciones distintas se leen como tres dibujos sueltos que
     casualmente tienen el mismo gato.

   Lo que cambia entre uno y otro es el objeto y un detalle: el avion
   tiene estela, el matematico tiene anteojos. */

/* 1. KENY PILOTO — los envios a todo el pais.

   EL AVION ES UNA SOLA FORMA, no piezas apoyadas una al lado de la
   otra. Panza y cola salen del mismo trazo cerrado, como un pez: por
   eso se lee como un objeto y no como un amontonamiento.

   Ese fue el error de los cinco intentos anteriores. Cada vez dibujaba
   la panza por un lado, la cola por otro y el ala por otro, y aunque
   cada pieza estuviera bien puesta, el conjunto se leia como tres
   manchas que se tocan. Una silueta unica lo arregla solo.

   El otro aprendizaje: un avion solo no dice "viaje", dice "avion".
   Las antiparras y la bufanda al viento son las que cuentan que esto
   vuela y va a algun lado. Con ellas, el avion puede ser simple.

   Las medidas estan atadas: el techo de la cabina esta en 52, el pecho
   de Keny termina a los 26 de su sistema y 26 por 0.62 de escala son
   16.1, asi que va plantado en y=36. Si se toca una, se recalcula la
   otra. */
export const KenyAvion = () => (
  <Marco titulo="Keny piloteando un avión">
    {/* La helice */}
    <path d="M9 42 v48" {...LINEA} strokeWidth="3.2" />
    <circle cx="9" cy="66" r="3.6" fill={OSCURO} stroke="none" />

    <Keny x="45" y="36" escala="0.62" gafas patasEn={21} />

    {/* La bufanda: una vuelta finita en el cuello y una punta volando
        atras. Antes eran tres trazos gordos que le tapaban el pecho
        entero y quedaba una mancha cruzada. */}
    <path d="M36 48 C41 51 50 51 55 48" fill="none" stroke={ROSA} strokeWidth="4" strokeLinecap="round" />
    <path d="M54 47 C64 44 70 47 80 40" fill="none" stroke={ROSA} strokeWidth="3.6" strokeLinecap="round" />

    {/* LA SILUETA ENTERA: panza y cola de un solo trazo. */}
    <path
      d="M9 67 C9 58 19 52 36 52 L58 52 C68 52 74 54 79 58 L87 38 L95 59
         C97 68 90 77 74 77 L32 77 C17 77 9 73 9 67 Z"
      fill={CLARO}
      {...LINEA}
    />

    {/* El ala, adelante y en sombra */}
    <path d="M28 71 C40 69 54 69 64 71 L74 89 C54 86 40 86 20 89 Z" fill={CLARO} {...LINEA} />
    <path d="M28 71 C40 69 54 69 64 71 L74 89 C54 86 40 86 20 89 Z" {...SOMBRA} stroke="none" />
  </Marco>
);

/* 2. KENY Y EL CALENDARIO — los 10 dias para cambiar.
   La hoja con las anillas arriba: es lo que hace que una caja con un
   numero adentro se lea como un almanaque y no como una valija. */
export const KenyCalendario = () => (
  <Marco titulo="Keny colgado de un calendario">
    <Keny x="50" y="32" escala="0.55" patasEn={21} />
    <rect x="16" y="48" width="68" height="42" rx="7" fill={CLARO} {...LINEA} />
    <path d="M16 61 h68" {...LINEA} />
    <circle cx="34" cy="54.5" r="2.4" {...SOMBRA} stroke="none" />
    <circle cx="50" cy="54.5" r="2.4" {...SOMBRA} stroke="none" />
    <circle cx="66" cy="54.5" r="2.4" {...SOMBRA} stroke="none" />
    <path d="M32 48 v-8 M68 48 v-8" {...LINEA} strokeWidth="3.4" />
    <text
      x="50" y="82" textAnchor="middle" fontSize="23" fontWeight="800"
      fontFamily="var(--brand-font)" fill={OSCURO} stroke="none"
    >
      10
    </text>
    <Cola d="M84 66 C95 64 97 55 91 50" />
  </Marco>
);

/* 3. KENY MATEMATICO — el 20% de la primera compra.
   El pizarron dice "%" y no "20%" porque el 20 ya esta al lado en
   letras grandes: repetirlo seria decir dos veces lo mismo en el mismo
   renglon. */
export const KenyMatematico = () => (
  <Marco titulo="Keny con anteojos y un pizarrón">
    <Keny x="50" y="32" escala="0.55" anteojos patasEn={21} />
    <rect x="16" y="48" width="68" height="42" rx="6" fill={OSCURO} stroke="none" />
    <rect x="16" y="48" width="68" height="42" rx="6" {...LINEA} />
    <text
      x="50" y="80" textAnchor="middle" fontSize="28" fontWeight="800"
      fontFamily="var(--brand-font)" fill={CLARO} stroke="none"
    >
      %
    </text>
    <Cola d="M84 66 C95 64 97 55 91 50" />
  </Marco>
);

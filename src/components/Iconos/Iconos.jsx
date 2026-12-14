import React from "react";

/* Los iconos de Kenypets.
 *
 * Reemplazan a los emojis, que los dibuja Apple o Google: se ven distintos
 * en cada telefono, no combinan entre si y no son de nadie.
 *
 * DE DONDE SALEN
 * Casi todos son de Phosphor (phosphoricons.com), licencia MIT. No hace
 * falta atribuirlos, pero se dice igual porque corresponde. Estan copiados
 * como path adentro de este archivo y no instalados como paquete: son 23
 * dibujos, y el paquete de React arrastra los seis pesos de cada icono.
 *
 * Antes estaban dibujados a mano aca. El problema no era el dibujo sino el
 * peso: un trazo monolinea tiene que medir al menos 8% del ancho de la
 * marca para leerse a 24px, los nuestros median 1.9 sobre 24 (justo el 8%)
 * y se mostraban a 16. Por debajo de ese tamaño se veian como alambres.
 *
 * DOS PESOS, A PROPOSITO
 *   - Fill para los objetos (la pelota, el hueso, la cama): son los que
 *     tienen que dar alegria y leerse de un vistazo.
 *   - Bold para el cromo de la interfaz (la lupa, la equis, la flecha):
 *     una equis rellena no existe, el cromo tiene que ser liviano.
 *
 * LA HUELLA SIGUE SIENDO NUESTRA. Es la misma que esta adentro del logo,
 * asi que no puede venir de un set ajeno.
 *
 * El color lo heredan del texto (currentColor), asi cada icono toma el
 * color de donde esta sin tener que tocarlo.
 */

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
  focusable: "false",
};

const Svg = ({ children, tam = 20, ...resto }) => (
  <svg {...base} width={tam} height={tam} {...resto}>
    {children}
  </svg>
);

/* Los de Phosphor vienen en lienzo de 256 y ya rellenos. */
const SvgPh = ({ children, tam = 20, ...resto }) => (
  <svg
    viewBox="0 0 256 256"
    fill="currentColor"
    width={tam}
    height={tam}
    aria-hidden="true"
    focusable="false"
    {...resto}
  >
    {children}
  </svg>
);

/* --- CATEGORIAS --- */

// Huella: tres dedos y la almohadilla con el arco recortado abajo,
// igual que la huella que ya tiene el logo adentro del gato.
export const Huella = (p) => (
  <Svg {...p}>
    <ellipse cx="7.2" cy="9.4" rx="2.1" ry="2.6" fill="currentColor" stroke="none" />
    <ellipse cx="12" cy="7.2" rx="2.1" ry="2.7" fill="currentColor" stroke="none" />
    <ellipse cx="16.8" cy="9.4" rx="2.1" ry="2.6" fill="currentColor" stroke="none" />
    <path d="M12 12.4c2.9 0 5 2.2 5 4.9v3.1h-2.6v-2.2a2.4 2.4 0 0 0-4.8 0v2.2H7v-3.1c0-2.7 2.1-4.9 5-4.9z" fill="currentColor" stroke="none" />
  </Svg>
);

// Moño: accesorios
export const Mono = (p) => (
  <SvgPh {...p}><path d="M208,144a15.78,15.78,0,0,1-10.42,14.94L146,178l-19,51.62a15.92,15.92,0,0,1-29.88,0L78,178l-51.62-19a15.92,15.92,0,0,1,0-29.88L78,110l19-51.62a15.92,15.92,0,0,1,29.88,0L146,110l51.62,19A15.78,15.78,0,0,1,208,144ZM152,48h16V64a8,8,0,0,0,16,0V48h16a8,8,0,0,0,0-16H184V16a8,8,0,0,0-16,0V32H152a8,8,0,0,0,0,16Zm88,32h-8V72a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16h8v8a8,8,0,0,0,16,0V96h8a8,8,0,0,0,0-16Z"/></SvgPh>
);

// Pelota con estrellitas: juguetes
export const Pelota = (p) => (
  <SvgPh {...p}><path d="M24.81,115.41a103.9,103.9,0,0,1,90.6-90.65,4,4,0,0,1,4.47,3.79,87.82,87.82,0,0,1-91.27,91.33A4,4,0,0,1,24.81,115.41Zm202.54,20.7c-1.12,0-2.23-.07-3.35-.07a87.84,87.84,0,0,0-87.88,91.41,4,4,0,0,0,4.47,3.79,103.9,103.9,0,0,0,90.6-90.66A4,4,0,0,0,227.35,136.11Zm-76.89,14.35A103.33,103.33,0,0,1,224,120c1,0,2.06,0,3.09,0a4,4,0,0,0,4.12-4.43,103.91,103.91,0,0,0-90.88-90.89,4,4,0,0,0-4.43,4.12,103.72,103.72,0,0,1-30.36,76.7A103.33,103.33,0,0,1,32,136c-1,0-2.06,0-3.09,0a4,4,0,0,0-4.12,4.43,103.91,103.91,0,0,0,90.88,90.89,4,4,0,0,0,4.43-4.12A103.72,103.72,0,0,1,150.46,150.46Z"/></SvgPh>
);

// Corazon: favoritos. `lleno` lo pinta, que es lo que marca "guardado".
export const Corazon = ({ lleno = false, ...p }) => (
  /* Dos dibujos y no el mismo con y sin relleno: el lleno de Phosphor es
     un poco mas gordo que el vacio, que es lo que hay que hacer para que
     los dos pesen igual a la vista. */
  <SvgPh {...p}>{lleno ? (
    <path d="M240,102c0,70-103.79,126.66-108.21,129a8,8,0,0,1-7.58,0C119.79,228.66,16,172,16,102A62.07,62.07,0,0,1,78,40c20.65,0,38.73,8.88,50,23.89C139.27,48.88,157.35,40,178,40A62.07,62.07,0,0,1,240,102Z" />
  ) : (
    <path d="M178,36c-20.09,0-37.92,7.93-50,21.56C115.92,43.93,98.09,36,78,36a66.08,66.08,0,0,0-66,66c0,72.34,105.81,130.14,110.31,132.57a12,12,0,0,0,11.38,0C138.19,232.14,244,174.34,244,102A66.08,66.08,0,0,0,178,36Zm-5.49,142.36A328.69,328.69,0,0,1,128,210.16a328.69,328.69,0,0,1-44.51-31.8C61.82,159.77,36,131.42,36,102A42,42,0,0,1,78,60c17.8,0,32.7,9.4,38.89,24.54a12,12,0,0,0,22.22,0C145.3,69.4,160.2,60,178,60a42,42,0,0,1,42,42C220,131.42,194.18,159.77,172.51,178.36Z" />
  )}</SvgPh>
);
// Botella con gota: higiene y cuidado
export const Botella = (p) => (
  <SvgPh {...p}><path d="M64,236a12,12,0,1,1-12-12A12,12,0,0,1,64,236Zm20-44a12,12,0,1,0,12,12A12,12,0,0,0,84,192Zm-64,0a12,12,0,1,0,12,12A12,12,0,0,0,20,192Zm32-32a12,12,0,1,0,12,12A12,12,0,0,0,52,160ZM248,32H216a8,8,0,0,0-5.66,2.34l-30.2,30.2L53.38,86.19a16,16,0,0,0-8.69,27.1l98,98a16,16,0,0,0,27.09-8.66L191.46,75.86,219.31,48H248a8,8,0,0,0,0-16Z"/></SvgPh>
);

// Remerita: ropa
export const Remera = (p) => (
  <SvgPh {...p}><path d="M247.59,61.22,195.83,33A8,8,0,0,0,192,32H160a8,8,0,0,0-8,8,24,24,0,0,1-48,0,8,8,0,0,0-8-8H64a8,8,0,0,0-3.84,1L8.41,61.22A15.76,15.76,0,0,0,1.82,82.48l19.27,36.81A16.37,16.37,0,0,0,35.67,128H56v80a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V128h20.34a16.37,16.37,0,0,0,14.58-8.71l19.27-36.81A15.76,15.76,0,0,0,247.59,61.22ZM35.67,112a.62.62,0,0,1-.41-.13L16.09,75.26,56,53.48V112Zm185.07-.14a.55.55,0,0,1-.41.14H200V53.48l39.92,21.78Z"/></SvgPh>
);

// Carita de gato. La marca se llama Kenypets por Kenobi, asi que este
// es el unico icono con cara: es el que mas identidad carga.
export const Gato = (p) => (
  <SvgPh {...p}><path d="M222.83,33.54a16,16,0,0,0-18.14,3.15c-.14.14-.26.27-.38.41L187.05,57A111.28,111.28,0,0,0,69,57L51.69,37.1c-.12-.14-.24-.27-.38-.41a16,16,0,0,0-18.14-3.15A16.4,16.4,0,0,0,24,48.46V136c0,49,40.06,89.63,91.56,95.32a4,4,0,0,0,4.44-4v-32l-13.42-13.43a8.22,8.22,0,0,1-.41-11.37,8,8,0,0,1,11.49-.18L128,180.68l10.34-10.35a8,8,0,0,1,11.49.18,8.22,8.22,0,0,1-.41,11.37L136,195.31v32a4,4,0,0,0,4.44,4C191.94,225.62,232,185,232,136V48.46A16.4,16.4,0,0,0,222.83,33.54ZM84,152a12,12,0,1,1,12-12A12,12,0,0,1,84,152Zm20-64a8,8,0,1,1-16,0V69a8,8,0,0,1,16,0Zm32,0a8,8,0,1,1-16,0V64a8,8,0,0,1,16,0Zm16,0V69a8,8,0,0,1,16,0V88a8,8,0,1,1-16,0Zm20,64a12,12,0,1,1,12-12A12,12,0,0,1,172,152Z"/></SvgPh>
);

// Perro: lo que lo separa del gato de arriba son las orejas. El gato
// las tiene en punta hacia arriba; este las tiene caidas a los costados
// de la cara. A este tamaño --17px en un chip-- la silueta de la oreja
// es lo unico que se llega a leer, asi que es ahi donde tiene que estar
// la diferencia y no en el hocico.
export const Perro = (p) => (
  <SvgPh {...p}><path d="M239.71,125l-16.42-88a16,16,0,0,0-19.61-12.58l-.31.09L150.85,40h-45.7L52.63,24.56l-.31-.09A16,16,0,0,0,32.71,37.05L16.29,125a15.77,15.77,0,0,0,9.12,17.52A16.26,16.26,0,0,0,32.12,144,15.48,15.48,0,0,0,40,141.84V184a40,40,0,0,0,40,40h96a40,40,0,0,0,40-40V141.85a15.5,15.5,0,0,0,7.87,2.16,16.31,16.31,0,0,0,6.72-1.47A15.77,15.77,0,0,0,239.71,125ZM176,208H136V195.31l13.66-13.65a8,8,0,0,0-11.32-11.32L128,180.69l-10.34-10.35a8,8,0,0,0-11.32,11.32L120,195.31V208H80a24,24,0,0,1-24-24V123.11L107.93,56h40.14L200,123.11V184A24,24,0,0,1,176,208Zm-72-68a12,12,0,1,1-12-12A12,12,0,0,1,104,140Zm72,0a12,12,0,1,1-12-12A12,12,0,0,1,176,140Z"/></SvgPh>
);

// Plato con bocados: alimento. Un plato y no una bolsa porque la bolsa
// se parece demasiado a la del carrito, que ya vive en la barra de
// arriba y significa otra cosa.
export const Plato = (p) => (
  <SvgPh {...p}><path d="M81.77,55c5.35-6.66,6.67-11.16,6.12-13.14-.42-1.49-2.41-2.26-2.43-2.26A8,8,0,0,1,88,24a8.11,8.11,0,0,1,2.38.36c1,.31,9.91,3.33,12.79,12.76,2.46,8.07-.55,17.45-8.94,27.89-5.35,6.66-6.67,11.16-6.12,13.14.42,1.49,2.37,2.24,2.39,2.25A8,8,0,0,1,88,96a8.11,8.11,0,0,1-2.38-.36c-1-.31-9.91-3.33-12.79-12.76C70.37,74.81,73.38,65.43,81.77,55Zm31.06,27.89c2.88,9.43,11.79,12.45,12.79,12.76A8.11,8.11,0,0,0,128,96a8,8,0,0,0,2.5-15.6s-2-.76-2.39-2.25c-.55-2,.77-6.48,6.12-13.14,8.39-10.44,11.4-19.82,8.94-27.89-2.88-9.43-11.78-12.45-12.79-12.76A8.11,8.11,0,0,0,128,24a8,8,0,0,0-2.54,15.59s2,.77,2.43,2.26c.55,2-.77,6.48-6.12,13.14C113.38,65.43,110.37,74.81,112.83,82.88Zm40,0c2.88,9.43,11.79,12.45,12.79,12.76A8.11,8.11,0,0,0,168,96a8,8,0,0,0,2.5-15.6s-2-.76-2.39-2.25c-.55-2,.77-6.48,6.12-13.14,8.39-10.44,11.4-19.82,8.94-27.89-2.88-9.43-11.78-12.45-12.79-12.76A8.11,8.11,0,0,0,168,24a8,8,0,0,0-2.54,15.59s2,.77,2.43,2.26c.55,2-.77,6.48-6.12,13.14C153.38,65.43,150.37,74.81,152.83,82.88ZM224,112H32a8,8,0,0,0-8,8,104.35,104.35,0,0,0,56,92.28V216a16,16,0,0,0,16,16h64a16,16,0,0,0,16-16v-3.72A104.35,104.35,0,0,0,232,120,8,8,0,0,0,224,112Z"/></SvgPh>
);

// Collar con chapita: paseo y transporte.
//
// Dos intentos antes de este. El collar en arco con las hebillas a los
// costados se cortaba a 17px y quedaba una V con un punto. El collar
// cerrado visto de arriba, con la chapita colgando, terminaba pareciendo
// una lupa.
//
// Este es el collar estirado, de costado, con la hebilla en el medio y
// los agujeros: una forma larga y horizontal que a cualquier tamaño se
// lee como un cinturon, que es exactamente lo que es un collar.
export const Correa = (p) => (
  <SvgPh {...p}><path d="M168,40.58V32A24,24,0,0,0,144,8H112A24,24,0,0,0,88,32v8.58A56.09,56.09,0,0,0,40,96V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V96A56.09,56.09,0,0,0,168,40.58ZM104,32a8,8,0,0,1,8-8h32a8,8,0,0,1,8,8v8H104Zm8,40h32a8,8,0,0,1,0,16H112a8,8,0,0,1,0-16Zm64,144H80V176h56v8a8,8,0,0,0,16,0v-8h24Zm0-56H80v-8a16,16,0,0,1,16-16h64a16,16,0,0,1,16,16Z"/></SvgPh>
);

// Cuchita: camas y mantas. El borde alto adelante es lo que la separa
// de una cama de persona, que a este tamaño se verian iguales.
export const Cama = (p) => (
  <SvgPh {...p}><path d="M216,72H32V48a8,8,0,0,0-16,0V208a8,8,0,0,0,16,0V176H240v32a8,8,0,0,0,16,0V112A40,40,0,0,0,216,72ZM32,88h72v72H32Z"/></SvgPh>
);

// Dos platos, uno con bocados y otro con una gota: comederos y
// bebederos. Son dos porque siempre van de a dos, y eso lo distingue
// del plato suelto que usa Alimento.
export const Comedero = (p) => (
  <SvgPh {...p}><path d="M224,104h-8.37a88,88,0,0,0-175.26,0H32a8,8,0,0,0-8,8,104.35,104.35,0,0,0,56,92.28V208a16,16,0,0,0,16,16h64a16,16,0,0,0,16-16v-3.72A104.35,104.35,0,0,0,232,112,8,8,0,0,0,224,104ZM173.48,56.23q2.75,2.25,5.27,4.75a87.92,87.92,0,0,0-49.15,43H100.1A72.26,72.26,0,0,1,168,56C169.83,56,171.66,56.09,173.48,56.23ZM148.12,104a71.84,71.84,0,0,1,41.27-29.57A71.45,71.45,0,0,1,199.54,104ZM128,40a71.87,71.87,0,0,1,19,2.57A88.36,88.36,0,0,0,83.33,104H56.46A72.08,72.08,0,0,1,128,40Z"/></SvgPh>
);

// Huesito: snacks
export const Hueso = (p) => (
  <SvgPh {...p}><path d="M231.12,107.72a35.91,35.91,0,0,1-46.19,6.8.14.14,0,0,0-.1,0l-70.35,70.36s0,0,0,.08a36,36,0,1,1-66.37,22.92,36,36,0,1,1,22.92-66.37.14.14,0,0,0,.1,0l70.35-70.36s0,0,0-.08a36,36,0,1,1,66.37-22.92,36,36,0,0,1,23.27,59.57Z"/></SvgPh>
);

/* Los tres de "Como trabajamos". Antes ese bloque llevaba 01, 02 y 03,
   pero esos tres no son pasos: son tres promesas (la foto, el envio, el
   cambio) y el numero prometia un orden que no existe. El icono hace el
   mismo trabajo de ancla visual sin mentir. */

// La foto: Yose fotografia cada producto
export const Camara = (p) => (
  <SvgPh {...p}><path d="M208,56H180.28L166.65,35.56A8,8,0,0,0,160,32H96a8,8,0,0,0-6.65,3.56L75.71,56H48A24,24,0,0,0,24,80V192a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V80A24,24,0,0,0,208,56Zm-44,76a36,36,0,1,1-36-36A36,36,0,0,1,164,132Z"/></SvgPh>
);

// El envio
export const Camion = (p) => (
  <SvgPh {...p}><path d="M255.43,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A8.13,8.13,0,0,0,255.43,117ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208ZM32,136V72H176v64Zm160,72a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm0-96V88h34.58l9.6,24Z"/></SvgPh>
);

// El cambio: 10 dias para devolverlo
export const Cambio = (p) => (
  <SvgPh {...p}><path d="M88,104H40a8,8,0,0,1-8-8V48a8,8,0,0,1,13.66-5.66L64,60.7a95.42,95.42,0,0,1,66-26.76h.53a95.36,95.36,0,0,1,67.07,27.33,8,8,0,0,1-11.18,11.44,79.52,79.52,0,0,0-55.89-22.77h-.45A79.48,79.48,0,0,0,75.35,72L93.66,90.34A8,8,0,0,1,88,104Zm128,48H168a8,8,0,0,0-5.66,13.66L180.65,184a79.48,79.48,0,0,1-54.72,22.09h-.45a79.52,79.52,0,0,1-55.89-22.77,8,8,0,1,0-11.18,11.44,95.36,95.36,0,0,0,67.07,27.33H126a95.42,95.42,0,0,0,66-26.76l18.36,18.36A8,8,0,0,0,224,208V160A8,8,0,0,0,216,152Z"/></SvgPh>
);

/* --- INTERFAZ --- */

export const Lupa = (p) => (
  <SvgPh {...p}><path d="M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z"/></SvgPh>
);

export const Cerrar = (p) => (
  <SvgPh {...p}><path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z"/></SvgPh>
);


export const Chat = (p) => (
  <SvgPh {...p}><path d="M232,128A104,104,0,0,1,79.12,219.82L45.07,231.17a16,16,0,0,1-20.24-20.24l11.35-34.05A104,104,0,1,1,232,128Z"/></SvgPh>
);


export const Ojo = ({ tachado = false, ...p }) => (
  /* El tachado es un dibujo aparte y no el ojo con una raya encima: asi
     la raya "corta" el ojo en vez de pasarle por arriba. */
  <SvgPh {...p}>{tachado ? (
    <path d="M56.88,31.93A12,12,0,1,0,39.12,48.07l16,17.65C20.67,88.66,5.72,121.58,5,123.13a12.08,12.08,0,0,0,0,9.75c.37.82,9.13,20.26,28.49,39.61C59.37,198.34,92,212,128,212a131.34,131.34,0,0,0,51-10l20.09,22.1a12,12,0,0,0,17.76-16.14ZM128,188c-29.59,0-55.47-10.73-76.91-31.88A130.69,130.69,0,0,1,29.52,128c5.27-9.31,18.79-29.9,42-44.29l90.09,99.11A109.33,109.33,0,0,1,128,188Zm123-55.12c-.36.81-9,20-28,39.16a12,12,0,1,1-17-16.9A130.48,130.48,0,0,0,226.48,128a130.36,130.36,0,0,0-21.57-28.12C183.46,78.73,157.59,68,128,68c-3.35,0-6.7.14-10,.42a12,12,0,1,1-2-23.91c3.93-.34,8-.51,12-.51,36,0,68.63,13.67,94.49,39.52,19.35,19.35,28.11,38.8,28.48,39.61A12.08,12.08,0,0,1,251,132.88Z" />
  ) : (
    <path d="M251,123.13c-.37-.81-9.13-20.26-28.48-39.61C196.63,57.67,164,44,128,44S59.37,57.67,33.51,83.52C14.16,102.87,5.4,122.32,5,123.13a12.08,12.08,0,0,0,0,9.75c.37.82,9.13,20.26,28.49,39.61C59.37,198.34,92,212,128,212s68.63-13.66,94.48-39.51c19.36-19.35,28.12-38.79,28.49-39.61A12.08,12.08,0,0,0,251,123.13Zm-46.06,33C183.47,177.27,157.59,188,128,188s-55.47-10.73-76.91-31.88A130.36,130.36,0,0,1,29.52,128,130.45,130.45,0,0,1,51.09,99.89C72.54,78.73,98.41,68,128,68s55.46,10.73,76.91,31.89A130.36,130.36,0,0,1,226.48,128,130.45,130.45,0,0,1,204.91,156.12ZM128,84a44,44,0,1,0,44,44A44.05,44.05,0,0,0,128,84Zm0,64a20,20,0,1,1,20-20A20,20,0,0,1,128,148Z" />
  )}</SvgPh>
);
export const Listo = (p) => (
  <SvgPh {...p}><path d="M176.49,95.51a12,12,0,0,1,0,17l-56,56a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L112,143l47.51-47.52A12,12,0,0,1,176.49,95.51ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z"/></SvgPh>
);

export const Volver = (p) => (
  <SvgPh {...p}><path d="M236,200a12,12,0,0,1-24,0,84.09,84.09,0,0,0-84-84H61l27.52,27.51a12,12,0,0,1-17,17l-48-48a12,12,0,0,1,0-17l48-48a12,12,0,0,1,17,17L61,92h67A108.12,108.12,0,0,1,236,200Z"/></SvgPh>
);

export const Escudo = (p) => (
  <SvgPh {...p}><path d="M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm-34.32,69.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"/></SvgPh>
);

export const Caja = (p) => (
  <SvgPh {...p}><path d="M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.35,44L178.57,92.29l-80.35-44Zm0,88L47.65,76,81.56,57.43l80.35,44Zm88,55.85h0l-80,43.79V133.83l32-17.51V152a8,8,0,0,0,16,0V107.56l32-17.51v85.76Z"/></SvgPh>
);


/* Elegir el icono de una categoria por su nombre. */
export const iconoDeCategoria = (categoria, props = {}) => {
  const mapa = {
    Todos: Huella,
    Juguetes: Pelota,
    Favoritos: Corazon,
    "Higiene y Cuidado": Botella,
    Ropa: Remera,
    Snacks: Hueso,
    Alimento: Plato,
    "Paseo y transporte": Correa,
    "Camas y mantas": Cama,
    "Comederos y bebederos": Comedero,
    // "Accesorios" ya no existe como categoria --se abrio en las tres
    // de arriba, en Juguetes, Ropa e Higiene-- pero el icono se queda
    // por si alguna vez vuelve a aparecer en la base.
    Accesorios: Mono,
    // "Gatos" y "Perros" ya no son categorias: son el filtro de para
    // que animal es, que vive en su propia fila. Siguen aca porque los
    // chips de ese filtro piden el icono por el mismo camino.
    Gatos: Gato,
    Perros: Perro,
  };
  const Icono = mapa[categoria];
  return Icono ? <Icono {...props} /> : null;
};

// Flecha hacia abajo del desplegable de categorias. Gira 180 grados
// cuando el panel esta abierto (lo hace el CSS, no el componente).
export const Flecha = (p) => (
  <SvgPh {...p}><path d="M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z"/></SvgPh>
);

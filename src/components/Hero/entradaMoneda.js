/* LA ENTRADA DEL LOGO
   ==================
   La primera vez que se abre la tienda: un telon violeta tapa la pagina,
   el logo aparece en el centro como una moneda, gira, del otro lado esta
   la casa de lineas, y baja a su lugar en el hero mientras el telon se
   va. Al apoyarse, Keny se asoma, el corazon late y cruza el destello
   (eso lo hace el CSS de Hero.scss, cuando la casa recibe
   .casa__marco--llego).

   Cuando corre lo decide el script de index.html, antes del primer
   cuadro: solo en la portada, sin "reducir movimiento" y sin un #algo en
   la direccion. Si decide que si, pone data-moneda en el <html> y deja
   el telon puesto. Esto se llama desde el Hero.

   Lo que se aprendio armandolo (con la CPU del telefono 4 veces mas
   lenta, medido cuadro por cuadro):

   - Todo lo que se mueve es transform u opacity. La primera version le
     animaba la sombra con filter y se veia a los saltos: un filtro obliga
     a redibujar la moneda entera en cada cuadro.
   - La moneda se dibuja una sola vez, al tamano mas grande que va a
     tener, y despues solo se achica: agrandar una capa ya dibujada la
     pone borrosa.
   - Las imagenes se decodifican y la moneda se arma invisible ANTES de
     mover nada. El primer cuadro era el mas lento (50 ms) por hacer todo
     junto.
   - Al aterrizar se tocan solo los elementos que cambian, con style en
     linea. Cambiar un atributo del <html> en ese cuadro obligaba a
     recalcular los estilos de toda la pagina. */

const VUELO = 1500; // ms: aparecer, girar, bajar a su lugar
const REVELA = 0.56; // en que punto del vuelo empieza a irse el telon
const TARDE = 3800; // ms desde que se abrio la pagina: despues de esto, sin moneda

let yaCorrio = false;

export default function entradaMoneda(hero) {
  if (yaCorrio || !hero) return;
  yaCorrio = true;

  const raiz = document.documentElement;
  const telon = document.querySelector(".telon");
  const logo = document.querySelector(".navbar__logo img");
  const marco = hero.querySelector(".casa__marco");

  // Deja la pagina como si no hubiera habido moneda. Sirve para cuando
  // se hizo tarde y para cuando algo falla: nunca puede quedar el telon
  // puesto ni la casa escondida.
  const sinMoneda = () => {
    hero.setAttribute("data-vuela", "");
    if (marco) {
      marco.style.opacity = "1";
      marco.classList.add("casa__marco--llego");
    }
    if (logo) logo.style.opacity = "1";
    telon?.remove();
    document.querySelector(".vuelo")?.remove();
    raiz.setAttribute("data-aterrizo", "");
  };

  if (!telon || !logo || !marco) return sinMoneda();

  // Espera la letra: el titulo cambia de alto cuando llega, y con el la
  // posicion de la casa en el celular.
  const letra = Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 400))]);
  letra
    .then(() => new Promise((r) => requestAnimationFrame(r)))
    .then(() => {
      if (performance.now() > TARDE) return sinMoneda();
      return preparar();
    })
    .catch(sinMoneda);

  function preparar() {
    const L = logo.getBoundingClientRect();
    const T = marco.getBoundingClientRect();
    const vw = innerWidth;
    const vh = innerHeight;
    const S = Math.min(vw * 0.62, vh * 0.42, 320); // tamano en el centro
    const proporcion = logo.naturalWidth / logo.naturalHeight || L.width / L.height;
    const s0 = proporcion < 1 ? L.height : L.width;
    const s3 = T.width;
    const B = Math.max(S * 1.03, s3, s0);
    const c0 = [L.left + L.width / 2, L.top + L.height / 2];
    const c1 = [vw / 2, vh / 2];
    const c3 = [T.left + T.width / 2, T.top + T.height / 2];
    const lugar = (c, s) =>
      `translate3d(${c[0] - B / 2}px, ${c[1] - B / 2}px, 0) scale(${s / B})`;

    // El envoltorio lleva la posicion y el tamano; la moneda, adentro, el
    // giro; la sombra es su propia capa.
    const envoltorio = document.createElement("div");
    envoltorio.className = "vuelo";
    envoltorio.setAttribute("aria-hidden", "true");
    envoltorio.style.width = envoltorio.style.height = `${B}px`;
    envoltorio.style.transform = lugar(c0, s0);
    envoltorio.style.opacity = "0"; // se arma invisible

    const sombra = document.createElement("div");
    sombra.className = "vuelo__sombra";
    const moneda = document.createElement("div");
    moneda.className = "moneda";

    // De un lado, un disco crema con el logo: el aro y la palabra
    // KENYPETS son violeta oscuro y sobre el telon no se verian.
    const frente = document.createElement("div");
    frente.className = "moneda__cara moneda__cara--frente";
    const img = logo.cloneNode();
    img.alt = "";
    img.removeAttribute("style");
    frente.append(img);

    // Del otro, la casa de lineas, sin Keny ni el corazon: esos dos
    // aparecen cuando la moneda aterriza.
    const dorso = document.createElement("div");
    dorso.className = "moneda__cara moneda__cara--dorso";
    dorso.append(casaDelDorso());

    moneda.append(frente, dorso);
    envoltorio.append(sombra, moneda);
    document.body.append(envoltorio);

    const keny = marco.querySelector(".casa__keny");
    const decodificar = (im) => (im?.decode ? im.decode().catch(() => {}) : Promise.resolve());

    return Promise.all([decodificar(img), decodificar(keny)])
      .then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
      .then(() => {
        if (performance.now() > TARDE) return sinMoneda();
        volar();
      });

    function volar() {
      envoltorio.style.opacity = "";
      // El texto arranca con la moneda (ver "CON MONEDA" en Hero.scss).
      hero.setAttribute("data-vuela", "");

      const salida = "cubic-bezier(0.22, 1, 0.36, 1)";
      const enPantalla = "cubic-bezier(0.65, 0, 0.35, 1)";
      // Aparece en el centro (crece un poco desde 0,86), se queda, y baja
      // a su lugar mientras el telon se va.
      const medio = [c1[0], c1[1] + (c3[1] - c1[1]) * 0.05];
      const viaje = envoltorio.animate(
        [
          { transform: lugar(c1, S * 0.86), opacity: 0, offset: 0, easing: salida },
          { transform: lugar(c1, S), opacity: 1, offset: 0.16, easing: "linear" },
          { transform: lugar(medio, S * 1.03), opacity: 1, offset: REVELA, easing: enPantalla },
          { transform: lugar(c3, s3), opacity: 1, offset: 1 },
        ],
        { duration: VUELO, fill: "both" }
      );

      // El giro, entre que termino de aparecer y que empieza a bajar.
      const giro = moneda.animate(
        [
          { transform: "rotateY(0deg) rotateX(0deg)" },
          { transform: "rotateY(0deg) rotateX(-7deg)", offset: 0.2 },
          { transform: "rotateY(180deg) rotateX(-7deg)", offset: 0.62 },
          { transform: "rotateY(180deg) rotateX(0deg)" },
        ],
        { duration: VUELO, fill: "both", easing: "cubic-bezier(0.45, 0, 0.25, 1)" }
      );

      const sombraAnim = sombra.animate(
        [
          { opacity: 0, transform: "scale(0.7)" },
          { opacity: 0.6, transform: "scale(1)", offset: 0.2 },
          { opacity: 0.6, transform: "scale(1.05)", offset: REVELA },
          { opacity: 0, transform: "scale(0.7)" },
        ],
        { duration: VUELO, fill: "both" }
      );

      // La pagina aparece de a poco y la casa llega cuando ya se ve todo.
      const telonAnim = telon.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: VUELO * (0.94 - REVELA),
        delay: VUELO * REVELA,
        easing: "cubic-bezier(0.33, 0, 0.2, 1)",
        fill: "both",
      });

      // Cualquier gesto la termina de una: nadie tiene que esperarla.
      const animaciones = [viaje, giro, sombraAnim, telonAnim];
      const apurar = () => animaciones.forEach((a) => a.finish());
      const gestos = ["scroll", "wheel", "pointerdown", "keydown", "touchstart"];
      gestos.forEach((e) => addEventListener(e, apurar, { passive: true, once: true }));

      viaje.finished
        .then(() => {
          gestos.forEach((e) => removeEventListener(e, apurar));
          // Primero aparece la casa de abajo; despues se va la moneda (al
          // reves quedaria un cuadro sin nada).
          marco.style.opacity = "1";
          logo.style.opacity = "1";
          marco.classList.add("casa__marco--llego");
          setTimeout(() => {
            envoltorio.remove();
            telon.remove();
            raiz.setAttribute("data-aterrizo", ""); // ya sin apuro
          }, 250);
        })
        .catch(sinMoneda);
    }
  }

  // La casa del hero, copiada: el resplandor de la capa de atras y el
  // dibujo de adelante. Los id se renombran para no chocar con los del
  // original (los degradados se buscan por id).
  function casaDelDorso() {
    const dibujo = marco.querySelector(".casa__dibujo").cloneNode(true);
    dibujo.setAttribute("class", "moneda__casa");
    dibujo.removeAttribute("role");
    dibujo.removeAttribute("aria-label");
    dibujo.setAttribute("aria-hidden", "true");
    dibujo.querySelectorAll(".casa__corazon").forEach((n) => n.remove());

    const fondo = marco.querySelector(".casa__fondo");
    const halo = fondo?.querySelector(".casa__resplandor");
    const degradado = fondo?.querySelector("#resplandor");
    if (halo && degradado) {
      let defs = dibujo.querySelector("defs");
      if (!defs) {
        defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
        dibujo.prepend(defs);
      }
      defs.append(degradado.cloneNode(true));
      defs.after(halo.cloneNode(true));
    }

    dibujo.querySelectorAll("[id]").forEach((n) => {
      n.id = `moneda-${n.id}`;
    });
    dibujo.querySelectorAll("*").forEach((n) => {
      for (const a of ["fill", "stroke", "clip-path", "mask", "style"]) {
        const v = n.getAttribute(a);
        if (v && v.includes("url(#")) n.setAttribute(a, v.replace(/url\(#/g, "url(#moneda-"));
      }
    });
    return dibujo;
  }
}

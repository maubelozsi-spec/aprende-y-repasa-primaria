// Ilustraciones en SVG dibujadas a mano (sin imágenes externas: funcionan sin conexión).
// Son esquemas didácticos, no planos a escala.
(function () {
  const T = (x, y, txt, extra = "") =>
    `<text x="${x}" y="${y}" ${/class=/.test(extra) ? "" : 'class="lbl"'} ${extra}>${txt}</text>`;
  // Texto largo partido en líneas (máx. n caracteres)
  const P = (x, y, txt, n = 62, extra = "") => {
    const lin = [];
    let cur = "";
    txt.split(" ").forEach((w) => {
      if ((cur + " " + w).trim().length > n) { lin.push(cur); cur = w; } else cur = (cur + " " + w).trim();
    });
    if (cur) lin.push(cur);
    return `<text x="${x}" y="${y}" class="lbl" ${extra}>${lin.map((l, i) => `<tspan x="${x}" dy="${i ? 15 : 0}">${l}</tspan>`).join("")}</text>`;
  };
  const svg = (vb, body, titulo) =>
    `<svg viewBox="${vb}" role="img" aria-label="${titulo}" xmlns="http://www.w3.org/2000/svg"><title>${titulo}</title>${body}</svg>`;

  window.FIGS = {
    regla3: svg(
      "0 0 440 175",
      `
      <rect x="5" y="10" width="100" height="140" rx="12" class="f-azul"/>
      <rect x="115" y="10" width="100" height="140" rx="12" class="f-naranja"/>
      <rect x="225" y="10" width="100" height="140" rx="12" class="f-celeste"/>
      <rect x="335" y="10" width="100" height="140" rx="12" class="f-verde"/>
      <text x="55" y="70" class="big" text-anchor="middle">3 min</text>
      <text x="165" y="70" class="big" text-anchor="middle">3 h</text>
      <text x="275" y="70" class="big" text-anchor="middle">3 días</text>
      <text x="385" y="70" class="big" text-anchor="middle">3 sem.</text>
      ${T(55, 100, "sin aire", 'text-anchor="middle"')}
      ${T(165, 100, "sin abrigo", 'text-anchor="middle"')}
      ${T(165, 116, "(frío o calor)", 'text-anchor="middle" class="lbl s"')}
      ${T(275, 100, "sin agua", 'text-anchor="middle"')}
      ${T(385, 100, "sin comida", 'text-anchor="middle"')}
      ${T(220, 166, "Orden de prioridades aproximado (no son plazos exactos)", 'text-anchor="middle" class="lbl s"')}
    `,
      "Regla de los tres"
    ),

    filtro: svg(
      "0 0 420 315",
      `
      <path d="M150 20 h80 l10 30 v200 a10 10 0 0 1 -10 10 h-80 a10 10 0 0 1 -10 -10 v-200 z" class="f-vidrio"/>
      <rect x="140" y="60" width="100" height="25" class="f-tela"/>
      <rect x="140" y="85" width="100" height="40" class="f-carbon"/>
      <rect x="140" y="125" width="100" height="45" class="f-arena"/>
      <rect x="140" y="170" width="100" height="40" class="f-arenag"/>
      <rect x="140" y="210" width="100" height="40" class="f-grava"/>
      <path d="M180 260 v18 M200 260 v25" class="agua-l"/>
      <ellipse cx="190" cy="292" rx="40" ry="6" class="f-azul"/>
      <path d="M190 0 v50" class="agua-l"/>
      ${T(250, 76, "← tela o algodón")}
      ${T(250, 108, "← carbón vegetal triturado")}
      ${T(250, 150, "← arena fina lavada")}
      ${T(250, 192, "← arena gruesa")}
      ${T(250, 232, "← grava / piedrecitas")}
      ${T(20, 40, "Agua turbia")}
      ${T(20, 56, "entra por arriba")}
      ${T(20, 270, "Sale más clara,")}
      ${T(20, 286, "PERO NO POTABLE:")}
      ${T(20, 302, "hay que desinfectarla")}
    `,
      "Filtro casero de capas"
    ),

    destilador: svg(
      "0 0 420 240",
      `
      <path d="M20 80 h380" class="suelo"/>
      <path d="M70 80 Q210 230 350 80 z" class="f-tierra"/>
      <path d="M60 80 L210 150 L360 80" class="plastico"/>
      <circle cx="210" cy="140" r="7" class="f-piedra"/>
      <rect x="190" y="160" width="40" height="30" class="f-vidrio"/>
      <rect x="190" y="175" width="40" height="15" class="f-azul"/>
      <rect x="45" y="72" width="30" height="12" class="f-piedra"/>
      <rect x="345" y="72" width="30" height="12" class="f-piedra"/>
      <circle cx="370" cy="25" r="16" class="f-sol"/>
      <path d="M110 110 q8 -8 0 -16 M300 110 q8 -8 0 -16" class="vapor"/>
      ${T(5, 112, "plantas verdes o")}
      ${T(5, 127, "agua sucia/salada")}
      ${T(5, 142, "en el fondo")}
      ${T(240, 145, "← piedra pequeña")}
      ${T(240, 185, "← recipiente")}
      ${T(30, 60, "plástico transparente sujeto con piedras y tierra")}
      ${P(15, 215, "El vapor condensa en el plástico y gotea al recipiente. Rinde poco: 0,1–0,5 L al día.")}
    `,
      "Destilador solar en hoyo"
    ),

    termo: svg(
      "0 0 420 280",
      `
      <rect x="140" y="30" width="110" height="200" rx="50" class="f-gris"/>
      <path d="M170 30 v-20 h-80" class="tubo"/>
      <path d="M220 30 v-20 h90" class="tubo"/>
      <circle cx="120" cy="10" r="7" class="f-rojo"/>
      <circle cx="285" cy="10" r="7" class="f-azul"/>
      <path d="M195 230 v30" class="tubo"/>
      <circle cx="195" cy="262" r="7" class="f-verde"/>
      <path d="M195 270 v8" class="agua-l"/>
      <rect x="175" y="150" width="40" height="70" class="f-azul o5"/>
      ${T(10, 45, "1. Corta la luz/gas")}
      ${T(10, 61, "del termo y deja enfriar")}
      ${T(300, 45, "2. Cierra la entrada")}
      ${T(300, 61, "de agua fría")}
      ${T(255, 120, "3. Abre un grifo de")}
      ${T(255, 136, "agua caliente de casa")}
      ${T(255, 152, "(deja entrar aire)")}
      ${T(215, 262, "4. Abre la llave de vaciado")}
      ${T(215, 278, "de abajo y recoge el agua")}
      ${T(20, 140, "Termo de")}
      ${T(20, 156, "50–100 L")}
    `,
      "Sacar agua de un termo eléctrico"
    ),

    sodis: svg(
      "0 0 420 215",
      `
      <circle cx="60" cy="45" r="25" class="f-sol"/>
      <path d="M60 5 v10 M60 75 v10 M20 45 h10 M90 45 h10 M32 17 l7 7 M81 66 l7 7 M88 17 l-7 7 M39 66 l-7 7" class="rayo"/>
      <path d="M110 150 L380 110 L380 125 L110 165 z" class="f-chapa"/>
      <g transform="rotate(-8 240 130)">
        <rect x="150" y="105" width="90" height="26" rx="10" class="f-vidrio"/>
        <rect x="240" y="112" width="12" height="12" class="f-gris"/>
        <rect x="265" y="95" width="90" height="26" rx="10" class="f-vidrio"/>
        <rect x="355" y="102" width="12" height="12" class="f-gris"/>
      </g>
      ${P(120, 25, "Botellas PET transparentes de 2 L o menos, con agua clara, tumbadas sobre chapa o superficie reflectante. 6 h de sol (incluido el mediodía); 2 días si está nublado.", 46)}
      ${P(15, 190, "No sirve con agua turbia: si no puedes leer un titular a través de la botella, fíltrala antes.")}
    `,
      "Desinfección solar del agua (SODIS)"
    ),

    alpendre: svg(
      "0 0 440 250",
      `
      <path d="M10 200 h420" class="suelo"/>
      <path d="M260 200 v-125 M260 75 l-10 -18 M260 75 l10 -18" class="tronco"/>
      <circle cx="260" cy="72" r="5" class="f-tierra"/>
      <path d="M262 72 L60 200 L262 200 z" class="f-hojas o6"/>
      <path d="M262 72 L60 200 M240 86 L95 200 M210 105 L140 200" class="palo"/>
      <path d="M120 195 h125" class="cama"/>
      <path d="M318 196 q12 -34 24 0 z" class="f-fuego"/>
      <path d="M372 200 v-50 M382 200 v-50 M392 200 v-50" class="tronco"/>
      <path d="M300 150 q15 -10 30 0" class="vapor"/>
      ${T(272, 60, "viga (vista de lado)")}
      ${T(20, 120, "viento →")}
      ${T(300, 140, "← calor")}
      ${T(355, 140, "reflector")}
      ${T(330, 216, "fuego")}
      ${P(15, 232, "Espalda al viento, cama aislante de hojas secas, fuego delante con un muro reflector detrás.")}
    `,
      "Refugio en alpendre (lean-to)"
    ),

    lona: svg(
      "0 0 420 240",
      `
      <path d="M10 200 h400" class="suelo"/>
      <path d="M30 60 L390 60" class="cuerda"/>
      <path d="M30 60 v140 M390 60 v140" class="tronco"/>
      <path d="M110 60 L60 200 L360 200 L310 60 z" class="f-lona"/>
      <path d="M110 60 L160 200 L260 200 L310 60" class="f-lona2"/>
      <path d="M60 200 l-15 8 M160 200 l0 10 M260 200 l0 10 M360 200 l15 8" class="cuerda"/>
      ${T(120, 45, "Cuerda tensa entre dos árboles (nudo tensor)")}
      ${P(15, 222, "Lona de 3×3 m en forma de A: bordes estacados al suelo, entrada de espaldas al viento.")}
    `,
      "Tienda en A con lona"
    ),

    hojarasca: svg(
      "0 0 420 235",
      `
      <path d="M10 190 h400" class="suelo"/>
      <path d="M40 190 Q60 110 130 95 L380 190 z" class="f-hojas"/>
      <path d="M90 190 L95 100 M130 190 L120 100" class="palo"/>
      <path d="M95 100 L380 188" class="tronco"/>
      <path d="M150 115 L140 190 M190 128 L180 190 M230 140 L225 190 M270 153 L265 190 M310 165 L308 190" class="palo"/>
      <path d="M80 185 h180" class="cama"/>
      ${T(170, 80, "Capa de hojas secas de 60–90 cm o más")}
      ${P(15, 212, "Viga apoyada en una horquilla, costillas de palos y relleno de hojas también por dentro.")}
    `,
      "Refugio de hojarasca"
    ),

    fuegos: svg(
      "0 0 420 200",
      `
      <g transform="translate(20,20)">
        <path d="M70 140 L40 30 L100 140 M70 140 L70 25 M70 140 L95 32 L50 140" class="palo"/>
        <path d="M60 140 q10 -30 20 0 z" class="f-fuego"/>
        <ellipse cx="70" cy="142" rx="45" ry="6" class="f-piedra"/>
        ${T(25, 170, "Tipi: prende rápido")}
      </g>
      <g transform="translate(220,20)">
        <path d="M20 135 h120 M20 120 h120 M30 140 v-60 M130 140 v-60" class="tronco"/>
        <path d="M30 105 h100 M30 90 h100" class="tronco"/>
        <path d="M45 135 v-55 M115 135 v-55" class="tronco"/>
        <path d="M70 135 q10 -25 20 0 z" class="f-fuego"/>
        ${T(10, 170, "Cabaña: brasas duraderas")}
      </g>
    `,
      "Estructuras de fuego: tipi y cabaña"
    ),

    dakota: svg(
      "0 0 420 235",
      `
      <path d="M10 60 h400" class="suelo"/>
      <path d="M80 60 v100 a20 20 0 0 0 20 20 h40 a20 20 0 0 0 20 -20 v-100 z" class="f-hueco"/>
      <path d="M260 60 v60 l-100 50" class="f-hueco-l"/>
      <path d="M240 60 v70 l-80 40 v-15 l60 -30 v-65 z" class="f-hueco"/>
      <path d="M100 175 q20 -60 40 0 z" class="f-fuego"/>
      <path d="M90 40 h80" class="parrilla"/>
      <path d="M250 30 q-20 20 -60 50 " class="aire"/>
      ${T(60, 25, "Olla o parrilla sobre el hoyo")}
      ${T(270, 90, "← túnel de aire")}
      ${T(270, 106, "(del lado del viento)")}
      ${P(15, 212, "Hoyo de unos 30 cm con túnel lateral: poca llama visible, poco humo y mejor tiro.")}
    `,
      "Hoguera Dakota"
    ),

    cohete: svg(
      "0 0 420 240",
      `
      <path d="M10 220 h400" class="suelo"/>
      <path d="M150 40 h50 v140 h120 v40 h-170 z" class="f-ladrillo"/>
      <path d="M165 40 v150 h155 v15 h-170 v-165 z" class="f-hueco"/>
      <path d="M190 205 q15 -40 25 -10 q10 -30 30 10 z" class="f-fuego"/>
      <path d="M260 196 h80" class="tronco"/>
      <path d="M150 35 h50" class="parrilla"/>
      <path d="M175 30 q5 -10 0 -20" class="vapor"/>
      ${T(215, 60, "← chimenea aislada")}
      ${T(215, 76, "(latas, ladrillos o barro)")}
      ${T(300, 160, "palos finos entran")}
      ${T(300, 176, "por la boca lateral")}
      ${T(20, 236, "Quema poca leña y casi sin humo. Siempre al aire libre.")}
    `,
      "Cocina cohete (rocket stove)"
    ),

    zeer: svg(
      "0 0 480 245",
      `
      <path d="M90 50 L330 50 L300 200 L120 200 z" class="f-barro"/>
      <path d="M120 70 L300 70 L280 185 L140 185 z" class="f-arena"/>
      <path d="M145 80 L275 80 L262 175 L158 175 z" class="f-barro2"/>
      <rect x="85" y="38" width="250" height="14" class="f-tela"/>
      <rect x="180" y="120" width="25" height="40" class="f-tomate"/>
      <circle cx="235" cy="145" r="14" class="f-verde"/>
      <path d="M110 120 q-15 -10 -30 0 M110 150 q-15 -10 -30 0" class="vapor"/>
      ${T(5, 105, "evaporación")}
      ${T(340, 100, "← olla exterior de barro")}
      ${T(340, 116, "   sin esmaltar")}
      ${T(310, 140, "← arena siempre mojada")}
      ${T(300, 175, "← olla interior")}
      ${T(100, 30, "Paño húmedo encima")}
      ${P(15, 222, "Funciona mejor con aire seco, a la sombra y con corriente: puede enfriar 10–15 °C.", 70)}
    `,
      "Nevera de barro sin electricidad (zeer)"
    ),

    cajaCalor: svg(
      "0 0 460 235",
      `
      <rect x="90" y="40" width="240" height="160" class="f-caja"/>
      <rect x="105" y="55" width="210" height="135" class="f-aislante"/>
      <rect x="165" y="95" width="90" height="70" rx="8" class="f-gris"/>
      <rect x="160" y="88" width="100" height="10" rx="3" class="f-gris"/>
      <path d="M185 75 q5 -10 0 -18 M215 75 q5 -10 0 -18" class="vapor"/>
      ${T(130, 30, "Tapa con cojín o manta encima")}
      ${T(330, 120, "← mantas, paja,")}
      ${T(330, 136, "   periódicos, ropa")}
      ${P(15, 214, "Hierve la olla 5–15 min, métela tapada y déjala 2–6 h: se termina de cocinar sola.", 68)}
    `,
      "Cocina de calor retenido (caja de heno)"
    ),

    reloj: svg(
      "0 0 470 250",
      `
      <circle cx="140" cy="125" r="90" class="f-blanco"/>
      ${[...Array(12)].map((_, i) => { const a = (i * 30 - 90) * Math.PI / 180; return `<text x="${140 + 75 * Math.cos(a)}" y="${130 + 75 * Math.sin(a)}" class="lbl" text-anchor="middle">${i === 0 ? 12 : i}</text>`; }).join("")}
      <path d="M140 125 L240 183" class="sol-l"/>
      <circle cx="252" cy="190" r="13" class="f-sol"/>
      <path d="M140 125 L192 155" class="aguja"/>
      <path d="M140 125 L178 60" class="aguja2"/>
      <path d="M140 125 L230 101" class="bisectriz"/>
      <circle cx="140" cy="125" r="4" class="f-negro"/>
      ${T(232, 96, "SUR", 'class="big"')}
      ${T(280, 30, "1. Apunta la aguja de las")}
      ${T(280, 46, "horas (roja) hacia el Sol")}
      ${T(280, 80, "2. La bisectriz (verde)")}
      ${T(280, 96, "entre esa aguja y la 1")}
      ${T(280, 112, "en invierno (o la 2 en")}
      ${T(280, 128, "verano) señala el SUR")}
      ${T(280, 230, "La hora oficial española", 'class="lbl s"')}
      ${T(280, 244, "va 1–2 h adelantada al Sol", 'class="lbl s"')}
      ${T(30, 245, "Ejemplo: las 4 en invierno", 'class="lbl s"')}
    `,
      "Orientarse con un reloj de agujas"
    ),

    polar: svg(
      "0 0 420 230",
      `
      <rect x="0" y="0" width="420" height="230" class="f-noche"/>
      ${[[300,170],[250,175],[215,160],[180,150],[130,140],[115,95],[175,95]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="4" class="estrella"/>`).join("")}
      <path d="M300 170 L250 175 L215 160 L180 150 L130 140 L115 95 L175 95 L180 150" class="constel"/>
      <path d="M130 140 L97 33" class="guia" />
      <circle cx="95" cy="25" r="6" class="estrella-g"/>
      ${T(108, 28, "Estrella Polar = NORTE", 'class="lbl-n"')}
      ${T(30, 150, "Merak", 'class="lbl-n"')}${T(30, 95, "Dubhe", 'class="lbl-n"')}
      ${T(190, 205, "Osa Mayor (el «Carro»)", 'class="lbl-n"')}
      ${T(10, 222, "Prolonga unas 5 veces la distancia Merak–Dubhe", 'class="lbl-n s"')}
    `,
      "Encontrar la Estrella Polar"
    ),

    sombra: svg(
      "0 0 420 210",
      `
      <path d="M10 160 h400" class="suelo"/>
      <path d="M200 160 v-100" class="tronco"/>
      <path d="M200 160 L110 120" class="sombra"/>
      <path d="M200 160 L290 125" class="sombra o5"/>
      <circle cx="110" cy="120" r="6" class="f-piedra"/>
      <circle cx="290" cy="125" r="6" class="f-piedra"/>
      <path d="M110 120 L290 125" class="flecha"/>
      ${T(85, 105, "1.ª marca = OESTE")}
      ${T(250, 110, "2.ª marca = ESTE")}
      ${P(15, 185, "Palo vertical: marca la punta de la sombra, espera 15–20 min y marca de nuevo.")}
    `,
      "Método de la sombra del palo"
    ),

    wc: svg(
      "0 0 440 250",
      `
      <path d="M130 70 L290 70 L270 210 L150 210 z" class="f-gris"/>
      <path d="M140 70 L280 70 L262 200 L158 200 z" class="f-bolsa"/>
      <rect x="120" y="55" width="180" height="18" rx="8" class="f-blanco"/>
      <path d="M160 170 h100" class="f-serrin"/>
      <rect x="158" y="150" width="104" height="40" class="f-serrin"/>
      ${T(310, 65, "← tapa o asiento")}
      ${T(310, 110, "← dos bolsas")}
      ${T(310, 126, "   resistentes")}
      ${T(275, 160, "← serrín, arena, tierra")}
      ${T(287, 176, "seca o cal tras cada uso")}
      ${P(15, 228, "Cubo de 15–20 L o el propio inodoro sin agua con bolsas dentro. Cerrar bien y apartar.")}
    `,
      "Inodoro de emergencia"
    ),

    letrina: svg(
      "0 0 420 220",
      `
      <path d="M10 70 h400" class="suelo"/>
      <path d="M150 70 v100 h120 v-100" class="f-hueco"/>
      <rect x="150" y="140" width="120" height="30" class="f-serrin"/>
      <path d="M120 60 l20 -15 l20 15 z M280 60 l20 -15 l20 15 z" class="f-tierra"/>
      ${T(130, 30, "Tierra extraída: echa un poco tras cada uso")}
      ${T(280, 120, "← 30 cm ancho")}
      ${T(280, 136, "   30–60 cm hondo")}
      ${T(20, 200, "Mínimo 60 m de ríos, pozos y fuentes, y cuesta abajo del campamento.")}
    `,
      "Letrina de zanja"
    ),

    energia: svg(
      "0 -5 440 235",
      `
      <path d="M20 20 L120 20 L100 90 L0 90 z" class="f-panel"/>
      <path d="M45 20 L25 90 M70 20 L50 90 M95 20 L75 90 M10 55 H110" class="rejilla"/>
      <rect x="160" y="40" width="80" height="50" rx="6" class="f-gris"/>
      <rect x="160" y="140" width="110" height="70" rx="6" class="f-bateria"/>
      <rect x="175" y="130" width="15" height="10" class="f-rojo"/>
      <rect x="240" y="130" width="15" height="10" class="f-negro"/>
      <rect x="320" y="140" width="90" height="50" rx="6" class="f-gris"/>
      <path d="M60 90 v20 h140 v-20 M200 90 v40 M250 130 v-10 h120 v20" class="cable"/>
      ${T(130, 30, "Regulador de carga")}
      ${T(165, 70, "PWM/MPPT", 'class="lbl s"')}
      ${T(172, 180, "Batería 12 V", 'class="lbl-n"')}
      ${T(328, 170, "Inversor/USB")}
      ${T(10, 14, "Panel solar")}
      ${T(10, 225, "Nunca conectes el panel directo a la batería sin regulador.")}
    `,
      "Sistema solar sencillo"
    ),

    senales: svg(
      "0 0 420 210",
      `
      <path d="M40 40 L70 120 L100 40" class="senal"/>
      <path d="M160 40 L220 120 M220 40 L160 120" class="senal"/>

      ${T(30, 145, "V = necesito")}
      ${T(30, 161, "ayuda")}
      ${T(150, 145, "X = necesito")}
      ${T(150, 161, "asistencia médica")}
      <text x="268" y="105" class="big" style="font-size:44px">SOS</text>
      ${T(270, 145, "··· ––– ···")}
      ${T(270, 161, "(luz, silbato, golpes)")}
      ${P(15, 185, "Señales de suelo de 3 m o más, con buen contraste. Tres de cualquier cosa = socorro.")}
    `,
      "Señales de socorro"
    ),

    lampara: svg(
      "0 0 440 262",
      `
      <path d="M140 80 h120 v120 a10 10 0 0 1 -10 10 h-100 a10 10 0 0 1 -10 -10 z" class="f-vidrio"/>
      <rect x="140" y="150" width="120" height="58" class="f-aceite"/>
      <path d="M200 150 L200 205" class="mecha"/>
      <path d="M160 148 h80" class="alambre"/>
      <path d="M200 148 v-10" class="mecha"/>
      <path d="M200 106 q-11 18 0 32 q11 -14 0 -32 z" class="f-fuego"/>
      <ellipse cx="200" cy="214" rx="85" ry="6" class="f-gris"/>
      ${T(270, 120, "← llama pequeña")}
      ${T(270, 150, "← soporte de alambre")}
      ${T(282, 166, "o corcho que flota")}
      ${T(270, 190, "← aceite de oliva")}
      ${T(282, 206, "y mecha de algodón")}
      ${P(15, 232, "La mecha asoma solo 2–5 mm sobre el aceite. Tarro estable sobre un plato, lejos de cortinas.", 66)}
    `,
      "Lámpara de aceite casera"
    ),

    habitacion: svg(
      "0 0 420 240",
      `
      <rect x="20" y="20" width="380" height="200" class="f-blanco"/>
      <path d="M150 20 v200 M270 20 v120 M150 140 h250" class="pared"/>
      <rect x="150" y="20" width="120" height="120" class="f-segura"/>
      <path d="M40 20 h60 M300 20 h60 M20 80 v60 M400 160 v40" class="ventana"/>
      ${T(160, 62, "Habitación")}
      ${T(160, 78, "interior: aquí")}
      ${T(160, 94, "se reúne la")}
      ${T(160, 110, "familia")}
      ${T(30, 110, "Exterior")}
      ${T(160, 200, "Ventanas (azul): lejos")}
      ${T(30, 236, "Paredes de carga y varios tabiques entre vosotros y el exterior")}
    `,
      "Habitación refugio en casa"
    ),

    capas: svg(
      "0 0 420 200",
      `
      <rect x="30" y="30" width="110" height="140" rx="10" class="f-celeste"/>
      <rect x="155" y="30" width="110" height="140" rx="10" class="f-naranja"/>
      <rect x="280" y="30" width="110" height="140" rx="10" class="f-azul"/>
      <text x="85" y="80" class="big" text-anchor="middle">1</text>
      <text x="210" y="80" class="big" text-anchor="middle">2</text>
      <text x="335" y="80" class="big" text-anchor="middle">3</text>
      ${T(85, 110, "Interior", 'text-anchor="middle"')}
      ${T(85, 126, "lana o sintético", 'text-anchor="middle" class="lbl s"')}
      ${T(85, 142, "NO algodón", 'text-anchor="middle" class="lbl s"')}
      ${T(210, 110, "Aislante", 'text-anchor="middle"')}
      ${T(210, 126, "forro polar, lana,", 'text-anchor="middle" class="lbl s"')}
      ${T(210, 142, "plumas", 'text-anchor="middle" class="lbl s"')}
      ${T(335, 110, "Exterior", 'text-anchor="middle"')}
      ${T(335, 126, "corta viento", 'text-anchor="middle" class="lbl s"')}
      ${T(335, 142, "y lluvia", 'text-anchor="middle" class="lbl s"')}
      ${T(20, 195, "Más gorro, guantes y calcetines secos. Quita capas antes de sudar.")}
    `,
      "Sistema de capas de ropa"
    ),
  };
})();

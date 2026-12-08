// Ilustraciones de habilidades de campo (SVG propios, sin conexión).
(function () {
  const T = (x, y, txt, extra = "") =>
    `<text x="${x}" y="${y}" ${/class=/.test(extra) ? "" : 'class="lbl"'} ${extra}>${txt}</text>`;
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
  // La hoja de estilos fija stroke/fill en rect, path, circle y ellipse: pasamos los atributos a style.
  const fix = (html) => html.replace(/<(rect|path|circle|ellipse)\b([^>]*?)(\/?)>/g, (m, tag, attrs, cierre) => {
    const st = [];
    const resto = attrs.replace(/\s(fill|stroke|stroke-width|stroke-linecap|stroke-dasharray|opacity)="([^"]*)"/g, (_, k, v) => { st.push(k + ":" + v); return ""; });
    return st.length ? `<${tag}${resto} style="${st.join(";")}"${cierre}>` : m;
  });
  const ARR = `<defs><marker id="fl2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#c0392b"/></marker></defs>`;

  const NUEVAS = {
    // ---------------------------------------------------------------
    palopluma: svg(
      "0 0 440 210",
      `${ARR}
      <rect x="30" y="80" width="330" height="24" rx="6" class="f-tierra"/>
      <rect x="30" y="80" width="330" height="6" rx="3" fill="#8a6a45"/>
      <path d="M250 104 q8 26 30 18 M268 104 q8 30 32 20 M286 104 q9 32 34 21 M304 104 q8 30 30 19 M322 104 q7 26 26 16 M340 104 q6 22 22 12"
        fill="none" stroke="#e8c98f" stroke-width="5" stroke-linecap="round"/>
      <path d="M250 104 q8 26 30 18 M268 104 q8 30 32 20 M286 104 q9 32 34 21 M304 104 q8 30 30 19 M322 104 q7 26 26 16 M340 104 q6 22 22 12"
        fill="none" stroke="#a9875a" stroke-width="1"/>
      <path d="M120 40 L215 58 L120 66 z" class="f-chapa" stroke="#555"/>
      <rect x="70" y="44" width="52" height="18" rx="5" class="f-negro"/>
      <path d="M220 60 L300 74" class="flecha" marker-end="url(#fl2)"/>
      ${T(150, 26, "Corta hacia fuera, alejándote del cuerpo")}
      ${T(30, 150, "Madera seca del interior del palo (pártelo si está mojado por fuera).")}
      ${P(30, 170, "Haz virutas finas y rizadas sin separarlas del palo. Cuantas más y más finas, mejor prende. Pon varios palos pluma con la punta rizada hacia la yesca.", 64)}
    `,
      "Palo pluma"
    ),

    // ---------------------------------------------------------------
    arco: svg(
      "0 0 440 305",
      `
      <path d="M10 235 h420" class="suelo"/>
      <rect x="120" y="218" width="230" height="16" rx="3" class="f-barro2" stroke="#8a6a45"/>
      <path d="M200 218 l10 0 l-5 16 z" class="f-hueco"/>
      <rect x="170" y="234" width="80" height="6" class="f-hojas"/>
      <rect x="200" y="80" width="12" height="140" rx="5" class="f-tierra" stroke="#6b4a2f"/>
      <rect x="180" y="66" width="52" height="16" rx="6" class="f-piedra" stroke="#555"/>
      <path d="M60 175 Q205 95 350 175" fill="none" class="tronco"/>
      <path d="M60 175 L200 150 L212 158 L350 175" fill="none" stroke="#333" stroke-width="2"/>
      <path d="M200 150 q6 -6 12 0" fill="none" stroke="#333" stroke-width="2"/>
      ${T(240, 66, "Apoyo: piedra o madera")}
      ${T(240, 80, "dura con un hueco")}
      ${T(222, 108, "Taladro: palo recto y seco,")}
      ${T(222, 123, "grueso como un pulgar")}
      ${T(15, 30, "Arco: rama algo curva y un cordón")}
      ${T(15, 45, "que da una vuelta al taladro")}
      ${T(250, 214, "Base de madera blanda y seca", 'class="lbl s"')}
      ${T(15, 254, "Hoja o corteza debajo para recoger la brasa", 'class="lbl s"')}
      ${P(15, 276, "Muesca en V hasta el centro del hueco: ahí se acumula el polvo caliente que forma la brasa.", 66)}
    `,
      "Arco de fricción"
    ),

    // ---------------------------------------------------------------
    transpira: svg(
      "0 0 440 275",
      `
      <circle cx="390" cy="40" r="22" class="f-sol"/>
      <path d="M10 200 L150 120" class="tronco"/>
      <path d="M150 120 L250 70 M180 105 L230 125 M210 88 L270 100" class="palo"/>
      <ellipse cx="225" cy="105" rx="80" ry="48" class="f-vidrio" stroke="#3498db" stroke-width="2.5" opacity=".9"/>
      <path d="M150 120 q-6 -10 4 -16" fill="none" class="cuerda"/>
      <ellipse cx="230" cy="80" rx="14" ry="7" class="f-verde"/><ellipse cx="255" cy="96" rx="14" ry="7" class="f-verde"/><ellipse cx="200" cy="98" rx="14" ry="7" class="f-verde"/><ellipse cx="240" cy="122" rx="14" ry="7" class="f-verde"/><ellipse cx="270" cy="108" rx="12" ry="6" class="f-verde"/>
      <path d="M285 140 q14 10 6 20 q-14 4 -18 -6 z" fill="#8ec5ea"/>
      ${T(305, 150, "El agua se junta")}
      ${T(305, 165, "en la parte más baja")}
      ${T(60, 112, "Atada al tallo", 'class="lbl s"')}
      ${P(20, 215, "Bolsa transparente cerrada sobre ramas verdes y con sol. Rinde poco: unos cientos de mililitros al día en el mejor caso, cambiando de rama cada día. Nunca en adelfa, tejo, ricino ni plantas que no conozcas.", 66)}
    `,
      "Bolsa de transpiración"
    ),

    // ---------------------------------------------------------------
    pozo: svg(
      "0 0 440 245",
      `
      <path d="M0 110 h150 q20 0 30 12 L190 135 L440 135" class="suelo" fill="none"/>
      <path d="M0 112 h150 q18 0 28 12 L0 124 z" fill="#8ec5ea"/>
      <path d="M0 124 L178 124 L190 135 L440 135 L440 200 L0 200 z" class="f-arena"/>
      <path d="M290 135 q0 40 25 40 q25 0 25 -40 z" class="f-hueco"/>
      <path d="M292 160 q23 12 46 0 L338 165 q-23 12 -46 0 z" fill="#8ec5ea"/>
      <path d="M190 160 Q240 170 290 163" class="agua-l" fill="none"/>
      ${T(10, 100, "Lago, charca o río turbio")}
      ${T(255, 125, "Hoyo a 1–3 m de la orilla")}
      ${P(20, 220, "El agua se filtra por la arena y sale más clara. Sigue siendo agua sin tratar: hiérvela o desinféctala.", 62)}
    `,
      "Pozo de filtración junto a la orilla"
    ),

    // ---------------------------------------------------------------
    lazo: svg(
      "0 0 440 230",
      `
      <path d="M10 190 h420" class="suelo"/>
      <path d="M30 196 q90 -6 180 0 q90 6 200 0" fill="none" stroke="#d9be7c" stroke-width="10" opacity=".7"/>
      <path d="M170 190 V95 M290 190 V95" class="tronco"/>
      <path d="M160 100 H300" class="palo"/>
      <path d="M230 100 V120" stroke="#777" stroke-width="2"/>
      <circle cx="230" cy="142" r="22" fill="none" stroke="#777" stroke-width="2.5"/>
      <path d="M230 164 V190" stroke="#c0392b" stroke-width="1.5" stroke-dasharray="3 3"/>
      ${T(236, 182, "4 dedos", 'class="lbl s"')}
      ${T(300, 140, "Lazo del tamaño", 'class="lbl s"')}
      ${T(300, 153, "de un puño", 'class="lbl s"')}
      ${T(40, 214, "Sendero o paso estrecho de conejos, con huellas y excrementos")}
      ${T(150, 85, "Travesaño atado a dos estacas firmes")}
    `,
      "Lazo de alambre en un sendero"
    ),

    // ---------------------------------------------------------------
    figura4: svg(
      "0 0 440 285",
      `
      <path d="M10 232 h420" class="suelo"/>
      <path d="M40 232 L60 205 L178 92 L200 100 L90 232 z" class="f-piedra" stroke="#666"/>
      <path d="M230 232 V140" class="tronco"/>
      <path d="M185 118 L230 140 L262 156" class="palo" stroke-width="5"/>
      <path d="M262 152 V170 M262 170 L150 170" class="palo" stroke-width="5"/>
      <circle cx="160" cy="163" r="6" class="f-tomate"/>
      ${T(244, 128, "1. Poste clavado")}
      ${T(272, 152, "2. Palanca (sujeta la piedra)")}
      ${T(272, 176, "3. Gatillo con el cebo")}
      ${T(272, 191, "bajo la piedra")}
      ${T(150, 190, "cebo", 'class="lbl s"')}
      ${P(20, 256, "Al tocar el cebo, el gatillo se suelta y cae la piedra. Muescas talladas con la navaja donde se cruzan los palos.", 64)}
    `,
      "Trampa de peso en figura 4"
    ),

    // ---------------------------------------------------------------
    anzuelos: svg(
      "0 0 440 215",
      `
      <path d="M40 40 V110 q0 22 22 22 q22 0 22 -22 V96" fill="none" stroke="#666" stroke-width="3"/>
      <path d="M84 96 l-8 10" stroke="#666" stroke-width="3"/>
      <circle cx="40" cy="36" r="4" fill="none" stroke="#666" stroke-width="2"/>
      ${T(20, 160, "Imperdible o alfiler")}
      ${T(20, 175, "doblado, con muerte", 'class="lbl s"')}
      <path d="M170 80 L270 80" stroke="#8a6a45" stroke-width="5" stroke-linecap="round"/>
      <path d="M170 80 l-6 0 M270 80 l6 0" stroke="#8a6a45" stroke-width="2"/>
      <path d="M220 80 q4 -20 20 -40" class="cuerda" fill="none"/>
      <path d="M190 120 L250 120" stroke="#8a6a45" stroke-width="5" stroke-linecap="round" transform="rotate(35 220 120)"/>
      ${T(150, 160, "Anzuelo de gorja")}
      ${T(150, 175, "palito con dos puntas,", 'class="lbl s"')}
      ${T(150, 189, "atado por el centro. El pez", 'class="lbl s"')}
      ${T(150, 203, "lo traga y se cruza al tirar.", 'class="lbl s"')}
      <path d="M380 40 L380 130" stroke="#6b4a2f" stroke-width="4"/>
      <path d="M380 120 l20 -12" stroke="#6b4a2f" stroke-width="3"/>
      <path d="M380 60 q-10 -6 -14 -18" class="cuerda" fill="none"/>
      ${T(345, 160, "Espina de")}
      ${T(345, 175, "espino o zarza", 'class="lbl s"')}
    `,
      "Anzuelos improvisados"
    ),

    // ---------------------------------------------------------------
    nasa: svg(
      "0 0 440 230",
      `${ARR}
      <path d="M110 60 h210 q30 0 30 30 v20 q0 30 -30 30 h-210 z" class="f-vidrio" stroke="#3498db" stroke-width="2.5"/>
      <path d="M110 60 L175 92 L175 108 L110 140" fill="#dff0fa" stroke="#3498db" stroke-width="2.5"/>
      <path d="M30 100 L120 100" class="flecha" marker-end="url(#fl2)"/>
      <path d="M40 92 q10 -10 22 0 q-10 10 -22 0 z M62 92 l8 -6 v12 z" fill="#7f8c8d"/>
      <circle cx="250" cy="100" r="7" class="f-tomate"/>
      <circle cx="220" cy="72" r="3" fill="#fff" stroke="#3498db"/><circle cx="280" cy="72" r="3" fill="#fff" stroke="#3498db"/><circle cx="320" cy="128" r="3" fill="#fff" stroke="#3498db"/><circle cx="240" cy="128" r="3" fill="#fff" stroke="#3498db"/>
      ${T(232, 118, "cebo", 'class="lbl s"')}
      ${P(20, 170, "Corta una garrafa por donde empieza a estrecharse, da la vuelta a la boca y encájala dentro. Haz agujeros para que corra el agua. El pez entra y no encuentra la salida.", 66)}
    `,
      "Nasa con una garrafa de plástico"
    ),

    // ---------------------------------------------------------------
    cuerda: svg(
      "0 0 440 200",
      `
      <path d="M30 95 C60 70, 80 70, 100 95 S140 120, 170 95 S210 70, 240 95 S280 120, 310 95" fill="none" stroke="#c9a25b" stroke-width="10" stroke-linecap="round"/>
      <path d="M30 95 C60 120, 80 120, 100 95 S140 70, 170 95 S210 120, 240 95 S280 70, 310 95" fill="none" stroke="#8a6a45" stroke-width="10" stroke-linecap="round"/>
      <path d="M310 95 L360 70 M310 95 L360 120" stroke-width="10" stroke-linecap="round" fill="none" stroke="#c9a25b"/>
      <path d="M310 95 L360 120" stroke-width="10" stroke-linecap="round" fill="none" stroke="#8a6a45"/>
      ${T(330, 60, "cabo A")}
      ${T(330, 142, "cabo B")}
      ${P(20, 160, "Torsión inversa: retuerce el cabo de arriba hacia ti y crúzalo por encima del otro en sentido contrario. Repite. Al soltar, la cuerda no se deshace porque cada giro bloquea al otro.", 66)}
      ${T(20, 30, "Fibras: esparto, junco, ortiga, corteza interior de sauce, enea", 'class="lbl"')}
    `,
      "Cuerda de dos cabos por torsión inversa"
    ),
  };
  Object.keys(NUEVAS).forEach((k) => (NUEVAS[k] = fix(NUEVAS[k])));
  Object.assign(window.FIGS, NUEVAS);
})();

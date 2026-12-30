// ============================================================
// El adjetivo: banco de datos + lógica del quiz
// ============================================================

// ------------------------------------------------------------
// Oraciones: [sustantivo] y {adjetivo>sustantivo al que acompaña}.
// ------------------------------------------------------------
const FRASES_ADJ = [
  "El [perro] {negro>perro} ladra mucho.",
  "Mi [hermana] {pequeña>hermana} tiene un [gato] {blanco>gato}.",
  "La [sopa] está {fría>sopa}.",
  "Compré unas [zapatillas] {nuevas>zapatillas}.",
  "Los [niños] {alegres>niños} cantan en el [patio].",
  "Ana lleva una [camiseta] {azul>camiseta}.",
  "El [examen] fue {difícil>examen}.",
  "Tengo un [amigo] {francés>amigo}.",
  "Las [flores] {amarillas>flores} huelen bien.",
  "Ese [libro] es muy {interesante>libro}.",
  "El [cielo] está {nublado>cielo}.",
  "Vivimos en una [casa] {antigua>casa}.",
  "Mi [abuelo] es {alto>abuelo} y {simpático>abuelo}.",
  "La [profesora] {nueva>profesora} es {granadina>profesora}.",
  "Hoy hace un [día] {precioso>día}.",
  "Las [ventanas] están {abiertas>ventanas}.",
  "Me gustan las [películas] {divertidas>películas}.",
  "Pedro es un [chico] muy {trabajador>chico}.",
  "El [aceite] {andaluz>aceite} es {famoso>aceite}.",
  "Mi [perra] {juguetona>perra} duerme en el [sofá].",
  "Las [hojas] del [árbol] están {secas>hojas}.",
  "El [abrigo] de mi [madre] es {elegante>abrigo}.",
  "Los [zapatos] de mi [hermana] son {nuevos>zapatos}.",
  "La [mochila] de [Pablo] es {roja>mochila}.",
];

function parseFraseADJ(str) {
  const tokens = [];
  str.replace(/\[([^\]]+)\]|\{([^}>]+)>([^}]+)\}|([^\s[{]+)/g, (m, sust, adj, de, otra) => {
    if (sust) tokens.push({ t: sust, tipo: "S" });
    else if (adj) tokens.push({ t: adj, tipo: "A", de });
    else tokens.push({ t: otra, tipo: "O" });
    return m;
  });
  const texto = str.replace(/\[([^\]]+)\]/g, "$1").replace(/\{([^}>]+)>[^}]+\}/g, "$1");
  return { texto, tokens };
}
const BANCO_FRASES_ADJ = FRASES_ADJ.map(parseFraseADJ);
const limpiaADJ = (w) => w.replace(/[.,;:!?¡¿]/g, "");

// ------------------------------------------------------------
// Concordancia: formas [masc. sing., fem. sing., masc. pl., fem. pl.]
// ------------------------------------------------------------
const FORMAS_ADJ = {
  blanco: ["blanco", "blanca", "blancos", "blancas"],
  pequeño: ["pequeño", "pequeña", "pequeños", "pequeñas"],
  nuevo: ["nuevo", "nueva", "nuevos", "nuevas"],
  bonito: ["bonito", "bonita", "bonitos", "bonitas"],
  alto: ["alto", "alta", "altos", "altas"],
  simpático: ["simpático", "simpática", "simpáticos", "simpáticas"],
  trabajador: ["trabajador", "trabajadora", "trabajadores", "trabajadoras"],
  andaluz: ["andaluz", "andaluza", "andaluces", "andaluzas"],
  francés: ["francés", "francesa", "franceses", "francesas"],
  feliz: ["feliz", "feliz", "felices", "felices"],
  grande: ["grande", "grande", "grandes", "grandes"],
  azul: ["azul", "azul", "azules", "azules"],
  amable: ["amable", "amable", "amables", "amables"],
};
// [grupo con hueco, género, número, adjetivos que tienen sentido]
const CONCORDANCIA_ADJ = [
  ["el gato ___", "m", "s", ["blanco", "pequeño", "grande", "bonito"]],
  ["las casas ___", "f", "p", ["blanco", "nuevo", "grande", "bonito", "azul"]],
  ["la niña ___", "f", "s", ["alto", "feliz", "simpático", "amable", "trabajador", "andaluz", "francés"]],
  ["los coches ___", "m", "p", ["nuevo", "pequeño", "azul", "grande", "francés"]],
  ["unas camisetas ___", "f", "p", ["blanco", "nuevo", "azul", "bonito"]],
  ["un árbol ___", "m", "s", ["alto", "grande", "pequeño"]],
  ["mis abuelos ___", "m", "p", ["feliz", "simpático", "amable", "trabajador", "andaluz"]],
  ["la mesa ___", "f", "s", ["nuevo", "pequeño", "grande", "azul", "blanco"]],
  ["los profesores ___", "m", "p", ["alto", "simpático", "amable", "trabajador", "francés"]],
  ["las flores ___", "f", "p", ["blanco", "bonito", "pequeño", "azul"]],
];
const IDX_ADJ = { ms: 0, fs: 1, mp: 2, fp: 3 };
const GN_ADJ = { ms: "masculino singular", fs: "femenino singular", mp: "masculino plural", fp: "femenino plural" };

// ------------------------------------------------------------
// Clases: calificativo / gentilicio
// ------------------------------------------------------------
const CALIFICATIVOS_ADJ = ["alto", "inteligente", "feliz", "rápido", "amable", "generoso", "valiente", "tranquilo", "enorme", "delicioso", "divertido", "redondo"];
// [lugar, gentilicio, nivel]
const GENTILICIOS_ADJ = [
  ["España", "español", "base"], ["Francia", "francés", "base"], ["Italia", "italiano", "base"], ["México", "mexicano", "base"],
  ["Portugal", "portugués", "base"], ["Alemania", "alemán", "normal"], ["Marruecos", "marroquí", "normal"], ["China", "chino", "base"],
  ["Madrid", "madrileño", "base"], ["Andalucía", "andaluz", "base"], ["Sevilla", "sevillano", "base"], ["Málaga", "malagueño", "base"],
  ["Granada", "granadino", "base"], ["Córdoba", "cordobés", "normal"], ["Almería", "almeriense", "normal"], ["Galicia", "gallego", "normal"],
  ["Canarias", "canario", "normal"], ["Barcelona", "barcelonés", "normal"], ["Cádiz", "gaditano", "altas"], ["Huelva", "onubense", "altas"],
  ["Jaén", "jiennense", "altas"],
];

// ------------------------------------------------------------
// Grados: [frase, grado, subtipo, nivel]
// ------------------------------------------------------------
const GRADOS_ADJ = [
  ["Juan es alto.", "Positivo", "positivo", "base"],
  ["El vestido es bonito.", "Positivo", "positivo", "base"],
  ["Este coche es rápido.", "Positivo", "positivo", "base"],
  ["La película fue divertida.", "Positivo", "positivo", "base"],
  ["Juan es más alto que Pedro.", "Comparativo", "superioridad", "base"],
  ["Mi gato es más travieso que el tuyo.", "Comparativo", "superioridad", "base"],
  ["Este vestido es tan bonito como el otro.", "Comparativo", "igualdad", "base"],
  ["Estoy tan cansado como tú.", "Comparativo", "igualdad", "base"],
  ["Soy menos rápido que tú.", "Comparativo", "inferioridad", "base"],
  ["Ana es menos alta que su hermano.", "Comparativo", "inferioridad", "base"],
  ["Juan es altísimo.", "Superlativo", "absoluto", "base"],
  ["El vestido es muy bonito.", "Superlativo", "absoluto", "base"],
  ["Este pastel está buenísimo.", "Superlativo", "absoluto", "base"],
  ["Es un ejercicio facilísimo.", "Superlativo", "absoluto", "base"],
  ["Es el más rápido de la clase.", "Superlativo", "relativo", "base"],
  ["Lucía es la menos miedosa del grupo.", "Superlativo", "relativo", "normal"],
  ["Este es el libro más interesante de la biblioteca.", "Superlativo", "relativo", "normal"],
  ["Tu dibujo es mejor que el mío.", "Comparativo", "superioridad", "altas"],
  ["Es el peor día del año.", "Superlativo", "relativo", "altas"],
  ["El resultado fue pésimo.", "Superlativo", "absoluto", "altas"],
];
const EXPLICA_GRADO_ADJ = {
  positivo: "Está en grado positivo: dice la cualidad sin compararla y sin intensificarla.",
  superioridad: "Es comparativo de superioridad: compara con «más... que».",
  igualdad: "Es comparativo de igualdad: compara con «tan... como».",
  inferioridad: "Es comparativo de inferioridad: compara con «menos... que».",
  absoluto: "Es superlativo absoluto: la cualidad en grado muy alto, sin comparar (con «muy» o con «-ísimo»).",
  relativo: "Es superlativo relativo: el grado más alto (o más bajo) dentro de un grupo («el más... de», «el menos... de»).",
};
const IRREGULARES_ADJ = { mejor: "más bueno", peor: "más malo", pésimo: "muy malo", óptimo: "muy bueno" };

// [adjetivo, superlativo en -ísimo, nivel]
const SUPERLATIVOS_ADJ = [
  ["alto", "altísimo", "base"], ["rápido", "rapidísimo", "base"], ["bonito", "bonitísimo", "base"], ["cansado", "cansadísimo", "base"],
  ["fácil", "facilísimo", "normal"], ["grande", "grandísimo", "base"], ["rico", "riquísimo", "normal"], ["feliz", "felicísimo", "normal"],
  ["amable", "amabilísimo", "normal"], ["largo", "larguísimo", "normal"], ["simpático", "simpatiquísimo", "altas"],
  ["joven", "jovencísimo", "altas"], ["antiguo", "antiquísimo", "altas"],
];
function reglaSuperlativoADJ(w, sup) {
  if (/co$/.test(w)) return `«${w}» → «${sup}»: la c se cambia por qu para mantener el sonido (ricísimo se leería con sonido z).`;
  if (/go$/.test(w)) return `«${w}» → «${sup}»: se añade u después de la g para mantener el sonido de «go» (largísimo se leería con sonido j).`;
  if (/z$/.test(w)) return `«${w}» → «${sup}»: la z se cambia por c delante de i.`;
  if (/ble$/.test(w)) return `«${w}» → «${sup}»: los adjetivos en -ble forman el superlativo en -bilísimo.`;
  if (w === "joven") return "«joven» → «jovencísimo»: se añade -císimo.";
  if (w === "antiguo") return "«antiguo» → «antiquísimo»: es una forma especial que viene del latín.";
  return `«${w}» → «${sup}»: se quita la vocal final${/[áéíóú]/.test(w) ? " (y la tilde, que pasa a la í de -ísimo)" : ""} y se añade -ísimo.`;
}

// ------------------------------------------------------------
// Utilidades
// ------------------------------------------------------------
const NIVELES_ADJ = { acs: ["base"], normal: ["base", "normal"], altas: ["base", "normal", "altas"] };
const enNivelADJ = (nivel, n) => NIVELES_ADJ[nivel].includes(n);

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const uniqADJ = (arr) => [...new Set(arr)];
const sinTildeADJ = (w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// ------------------------------------------------------------
// Generadores
// ------------------------------------------------------------
function genIdentificarADJ(nivel) {
  const f = pick(BANCO_FRASES_ADJ);
  const adjs = f.tokens.filter((x) => x.tipo === "A");
  const a = pick(adjs);
  const n = nivel === "acs" ? 3 : 4;
  const sust = uniqADJ(f.tokens.filter((x) => x.tipo === "S").map((x) => x.t));
  if (nivel !== "acs" && sust.length > 1 && Math.random() < 0.6) {
    const otros = f.tokens.filter((x) => x.tipo === "O").map((x) => limpiaADJ(x.t)).filter((w) => w && !sust.includes(w) && w.length > 2);
    return {
      instruction: `¿A qué sustantivo acompaña el adjetivo «${a.t}»?`,
      displayHTML: f.texto.replace(new RegExp(`(^|\\s)${a.t}(?=[\\s.])`), `$1<span class="target-word">${a.t}</span>`),
      options: uniqADJ([a.de, ...sust.filter((s) => s !== a.de), ...shuffle(otros)]).slice(0, n),
      correct: a.de,
      hint: "Busca el sustantivo que tiene el mismo género y número que el adjetivo; no siempre es el que está más cerca.",
      explain: `«${a.t}» dice cómo es «${a.de}» y concuerda con él en género y número.${sust.filter((x) => x !== a.de).map((x) => ` No acompaña a «${x}».`).join("")}`,
    };
  }
  const resto = shuffle(f.tokens.filter((x) => x.tipo !== "A").map((x) => limpiaADJ(x.t)).filter((w) => w.length > 1));
  const opciones = uniqADJ([a.t, a.de, ...resto]).slice(0, n);
  return {
    instruction: adjs.length > 1 ? "Esta oración tiene más de un adjetivo. ¿Cuál de estas palabras es un adjetivo?" : "¿Cuál es el adjetivo de esta oración?",
    displayHTML: f.texto,
    options: opciones,
    correct: a.t,
    hint: "El adjetivo dice cómo es el sustantivo. Pregunta: ¿cómo es el... / la...?",
    explain: `«${a.t}» es un adjetivo: dice cómo es «${a.de}» y concuerda con él en género y número.`,
  };
}

function genConcordanciaADJ(nivel) {
  const [grupo, g, nn, adjs] = pick(CONCORDANCIA_ADJ);
  const lema = pick(adjs);
  const formas = FORMAS_ADJ[lema];
  const correct = formas[IDX_ADJ[g + nn]];
  let opts = uniqADJ([correct, ...shuffle(formas.filter((x) => x !== correct))]);
  if (nivel === "acs") opts = opts.slice(0, 3);
  const unaForma = formas[0] === formas[1];
  return {
    instruction: `Completa con la forma correcta del adjetivo «${lema}».`,
    displayHTML: grupo.replace("___", '<span class="target-word">___</span>'),
    options: opts,
    correct,
    hint: "Mira el sustantivo: ¿es masculino o femenino?, ¿uno o varios? El adjetivo tiene que ir igual.",
    explain: `«${grupo.replace(" ___", "").split(" ").pop()}» es ${GN_ADJ[g + nn]}, así que el adjetivo va en ${GN_ADJ[g + nn]}: ${grupo.replace("___", correct)}.${unaForma ? ` «${lema}» tiene la misma forma para masculino y femenino: solo cambia el número.` : ""}`,
  };
}

function genClaseADJ(nivel) {
  const gents = GENTILICIOS_ADJ.filter((x) => enNivelADJ(nivel, x[2]));
  if (nivel !== "acs" && Math.random() < 0.5) {
    const [lugar, gent] = pick(gents);
    const otros = shuffle(gents.filter((x) => x[1] !== gent).map((x) => x[1])).slice(0, 3);
    return {
      instruction: `¿Cuál es el gentilicio de ${lugar}?`,
      displayHTML: lugar,
      options: [gent, ...otros],
      correct: gent,
      hint: "El gentilicio dice de dónde es alguien o algo: una persona de ese lugar es...",
      explain: `Una persona de ${lugar} es ${gent}.${["gaditano", "onubense", "jiennense"].includes(gent) ? " Este gentilicio viene del nombre antiguo de la ciudad, por eso no se parece al actual." : ""}`,
    };
  }
  const esGent = Math.random() < 0.5;
  const w = esGent ? pick(gents)[1] : pick(CALIFICATIVOS_ADJ);
  const lugar = esGent ? GENTILICIOS_ADJ.find((x) => x[1] === w)[0] : null;
  return {
    instruction: `¿«${w}» es un adjetivo calificativo o gentilicio?`,
    displayHTML: w,
    options: ["Calificativo", "Gentilicio"],
    keepOrder: true,
    correct: esGent ? "Gentilicio" : "Calificativo",
    hint: "Gentilicio: dice de dónde es (de qué ciudad, región o país). Calificativo: dice cómo es.",
    explain: esGent ? `«${w}» es gentilicio: dice que alguien o algo es de ${lugar}.` : `«${w}» es calificativo: dice una cualidad, cómo es alguien o algo.`,
  };
}

function genGradoADJ(nivel) {
  const r = Math.random();
  if (nivel !== "acs" && r < 0.3) {
    const [w, sup] = pick(SUPERLATIVOS_ADJ.filter((x) => enNivelADJ(nivel, x[2])));
    const raiz = sinTildeADJ(w).replace(/[aeiou]$/, "");
    const cands = [raiz + "ísimo", w + "ísimo", raiz + "isimo", sinTildeADJ(sup)];
    return {
      instruction: `¿Cuál es el superlativo absoluto en -ísimo de «${w}»?`,
      displayHTML: w,
      options: uniqADJ([sup, ...cands.filter((x) => x !== sup)]).slice(0, 4),
      correct: sup,
      hint: "Quita la vocal final y añade -ísimo (siempre con tilde). Cuidado con las letras que cambian para mantener el sonido: c → qu, g → gu, z → c.",
      explain: reglaSuperlativoADJ(w, sup),
    };
  }
  if (nivel === "altas" && r < 0.45) {
    const w = pick(Object.keys(IRREGULARES_ADJ));
    const correct = IRREGULARES_ADJ[w];
    return {
      instruction: `¿Qué significa «${w}»?`,
      displayHTML: w,
      options: uniqADJ([correct, "más bueno", "muy bueno", "más malo", "muy malo"]).slice(0, 4),
      correct,
      hint: "Algunos adjetivos tienen formas propias para comparar: bueno → mejor; malo → peor.",
      explain: `«${w}» equivale a «${correct}»: es un ${/^más/.test(correct) ? "comparativo de superioridad" : "superlativo absoluto"} con forma propia.`,
    };
  }
  const [frase, grado, sub] = pick(GRADOS_ADJ.filter((x) => enNivelADJ(nivel, x[3])));
  if (nivel === "altas") {
    const etiqueta = { positivo: "Positivo", superioridad: "Comparativo de superioridad", igualdad: "Comparativo de igualdad", inferioridad: "Comparativo de inferioridad", absoluto: "Superlativo absoluto", relativo: "Superlativo relativo" };
    const correct = etiqueta[sub];
    return {
      instruction: "¿En qué grado está el adjetivo? Sé preciso.",
      displayHTML: frase,
      options: [correct, ...shuffle(Object.values(etiqueta).filter((x) => x !== correct)).slice(0, 3)],
      correct,
      hint: "Más/menos/tan... que/como → comparativo. Muy, -ísimo → superlativo absoluto. El más... de → superlativo relativo.",
      explain: EXPLICA_GRADO_ADJ[sub] + (/mejor|peor|pésimo/.test(frase) ? " Mejor = más bueno; peor = más malo; pésimo = muy malo." : ""),
    };
  }
  return {
    instruction: "¿En qué grado está el adjetivo?",
    displayHTML: frase,
    options: ["Positivo", "Comparativo", "Superlativo"],
    keepOrder: true,
    correct: grado,
    hint: "Más/menos/tan... que/como → comparativo. Muy, -ísimo o «el más... de» → superlativo. Sin nada de eso → positivo.",
    explain: EXPLICA_GRADO_ADJ[sub],
  };
}

const GENERADORES_ADJ = { identificar: genIdentificarADJ, concordancia: genConcordanciaADJ, clases: genClaseADJ, grados: genGradoADJ };
const ACS_MODES_ADJ = ["identificar", "concordancia", "clases"];

const ADJETIVO_DIFFICULTY_EXPLANATIONS = {
  acs: {
    badge: "ACS · 2 cursos de retraso",
    title: "Encontrar el adjetivo, concordar y clasificar",
    text: "Para el alumnado con adaptación curricular significativa se trabaja encontrar el adjetivo en una oración, elegir la forma que concuerda con el sustantivo y distinguir calificativo y gentilicio, con tres opciones como máximo. Los grados se dejan para más adelante.",
    example: "«las casas ___» → blancas",
  },
  dislexia: {
    badge: "Dislexia",
    title: "Mismo nivel, lectura más cómoda",
    text: "Se mantiene el mismo contenido, pero con una tipografía más legible para leer las palabras y frases.",
    example: "«alto» → calificativo → misma actividad, más fácil de leer",
  },
  tdah: {
    badge: "TDAH · Dificultades de atención",
    title: "Un solo tipo de pregunta cada vez",
    text: "Se practica sin el modo <strong>«Mezcla»</strong>, para no ir cambiando constantemente de tipo de pregunta y mantener mejor la atención.",
    example: "Solo preguntas de «Encontrar el adjetivo» hasta que cambies de modo tú mismo",
  },
  discalculia: {
    badge: "Discalculia",
    title: "Mismo nivel que la clase",
    text: "La discalculia afecta al cálculo y al sentido del número, no a la lengua: aquí se practica el mismo contenido que el resto de la clase. Si además hay dificultades de lectura, usa la adaptación de dislexia.",
    example: "Mismas preguntas y mismos pasos que sin adaptación",
  },
  altas: {
    badge: "Altas capacidades",
    title: "Grados precisos, formas irregulares y gentilicios difíciles",
    text: "Empieza en «Grados» y pide el tipo exacto (comparativo de igualdad, superlativo relativo...), las formas propias (mejor, peor, pésimo), superlativos difíciles (simpatiquísimo, antiquísimo) y gentilicios como gaditano, onubense o jiennense.",
    example: "«Es el peor día del año» → superlativo relativo",
  },
  disgrafia: {
    badge: "Disgrafía",
    title: "Ya se responde eligiendo, sin escribir",
    text: "Este juego ya funciona con botones de opción múltiple, así que no hace falta ningún cambio: solo hay que pulsar la respuesta correcta.",
    example: "¿Qué tipo de adjetivo es? → elige entre las opciones",
  },
};

document.addEventListener("DOMContentLoaded", () => {
  initTabs();

  const restartCallbacks = [];
  const diff = initDifficultySelector("difficulty-select", (value) => {
    renderDifficultyBox("difficulty-box", value, ADJETIVO_DIFFICULTY_EXPLANATIONS);
    restartCallbacks.forEach((fn) => fn());
  });
  renderDifficultyBox("difficulty-box", diff.get(), ADJETIVO_DIFFICULTY_EXPLANATIONS);

  if (document.getElementById("adj-conc")) initExplore();
  if (document.getElementById("word-display")) initGame(diff, (fn) => restartCallbacks.push(fn));
});

function initTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const panels = {
    teoria: document.getElementById("tab-teoria"),
    explora: document.getElementById("tab-explora"),
    practica: document.getElementById("tab-practica"),
  };
  if (tabBtns.length === 0) return;

  function activateTab(name) {
    tabBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
    Object.entries(panels).forEach(([key, el]) => el && el.classList.toggle("active", key === name));
  }

  tabBtns.forEach((btn) => btn.addEventListener("click", () => activateTab(btn.dataset.tab)));
  ["go-to-practice", "go-to-practice-2"].forEach((id) => {
    const goBtn = document.getElementById(id);
    if (goBtn) goBtn.addEventListener("click", () => activateTab("practica"));
  });
}

// ============================================================
// EXPLORA: concordancia en directo + escalera de grados
// ============================================================
const SUST_EXPLORA_ADJ = [["el gato", "ms"], ["la gata", "fs"], ["los gatos", "mp"], ["las gatas", "fp"]];
const ADJ_EXPLORA_ADJ = ["blanco", "pequeño", "bonito", "grande", "feliz", "azul"];
// [adjetivo, superlativo, comparativo irregular, superlativo irregular]
const GRADOS_EXPLORA_ADJ = [["alto", "altísimo"], ["rápido", "rapidísimo"], ["rico", "riquísimo"], ["fácil", "facilísimo"], ["bueno", "buenísimo", "mejor", "óptimo"], ["malo", "malísimo", "peor", "pésimo"]];

function chipsADJ(cont, items, attr, onClick) {
  cont.innerHTML = items.map((t, i) => `<button type="button" class="syllable-chip" data-${attr}="${i}">${t}</button>`).join("");
  cont.querySelectorAll(`[data-${attr}]`).forEach((b) => b.addEventListener("click", () => onClick(Number(b.dataset[attr]))));
}
const marcaADJ = (cont, attr, i) => cont.querySelectorAll(`[data-${attr}]`).forEach((b) => b.classList.toggle("selected", Number(b.dataset[attr]) === i));

function initExplore() {
  const cs = document.getElementById("adj-conc-sust");
  const ca = document.getElementById("adj-conc-adj");
  let s = 0;
  let a = 0;
  const renderConc = () => {
    const [grupo, gn] = SUST_EXPLORA_ADJ[s];
    const lema = ADJ_EXPLORA_ADJ[a];
    const forma = FORMAS_ADJ[lema][IDX_ADJ[gn]];
    marcaADJ(cs, "s", s);
    marcaADJ(ca, "a", a);
    document.getElementById("adj-conc").innerHTML = `<p class="adj-resultado">${grupo} <strong>${forma}</strong></p><p>«${grupo.split(" ")[1]}» es ${GN_ADJ[gn]}, así que «${lema}» se pone en ${GN_ADJ[gn]}: <strong>${forma}</strong>.${FORMAS_ADJ[lema][0] === FORMAS_ADJ[lema][1] ? ` «${lema}» es igual en masculino y femenino; solo cambia en plural.` : ""}</p>`;
  };
  chipsADJ(cs, SUST_EXPLORA_ADJ.map((x) => x[0]), "s", (i) => { s = i; renderConc(); });
  chipsADJ(ca, ADJ_EXPLORA_ADJ, "a", (i) => { a = i; renderConc(); });
  renderConc();

  const ga = document.getElementById("adj-grado-adj");
  const gg = document.getElementById("adj-grado-grado");
  const GRADOS = ["Positivo", "Comp. superioridad", "Comp. igualdad", "Comp. inferioridad", "Sup. absoluto", "Sup. relativo"];
  let ai = 0;
  let gi = 0;
  const renderGrado = () => {
    const [w, sup, compIrr, supIrr] = GRADOS_EXPLORA_ADJ[ai];
    const frases = [
      `Mi hermano es ${w}.`,
      compIrr ? `Mi hermano es ${compIrr} que su amigo.` : `Mi hermano es más ${w} que su amigo.`,
      `Mi hermano es tan ${w} como su amigo.`,
      `Mi hermano es menos ${w} que su amigo.`,
      `Mi hermano es muy ${w}. / Mi hermano es ${sup}.`,
      `Mi hermano es el más ${w} de la clase.`.replace(`el más ${w}`, compIrr ? `el ${compIrr}` : `el más ${w}`),
    ];
    const subs = ["positivo", "superioridad", "igualdad", "inferioridad", "absoluto", "relativo"];
    marcaADJ(ga, "w", ai);
    marcaADJ(gg, "g", gi);
    let extra = "";
    if (compIrr && gi === 1) extra = ` «${compIrr}» es la forma propia de «más ${w}».`;
    if (supIrr && gi === 4) extra = ` También existe la forma culta «${supIrr}».`;
    if (gi === 4 && !supIrr) extra = ` ${reglaSuperlativoADJ(w, sup)}`;
    document.getElementById("adj-grado").innerHTML = `<p class="adj-resultado">${frases[gi]}</p><p>${EXPLICA_GRADO_ADJ[subs[gi]]}${extra}</p>`;
  };
  chipsADJ(ga, GRADOS_EXPLORA_ADJ.map((x) => x[0]), "w", (i) => { ai = i; renderGrado(); });
  chipsADJ(gg, GRADOS, "g", (i) => { gi = i; renderGrado(); });
  renderGrado();
}

// ============================================================
// PRÁCTICA
// ============================================================
function initGame(diff, registerRestart) {
  const els = {
    card: document.getElementById("practica-adjetivo"),
    modeBtns: document.querySelectorAll("#mode-picker [data-mode]"),
    instructions: document.getElementById("instructions"),
    wordDisplay: document.getElementById("word-display"),
    answerButtons: document.getElementById("answer-buttons"),
    feedback: document.getElementById("feedback"),
    nextBtn: document.getElementById("next-word"),
    hintBtn: document.getElementById("hint-btn"),
    hintBox: document.getElementById("hint-box"),
    scoreOk: document.getElementById("score-ok"),
    scoreKo: document.getElementById("score-ko"),
  };

  let scoreOk = 0;
  let scoreKo = 0;
  let mode = "identificar";
  let current;
  let lastKey = "";

  function nivel() {
    if (diff.is("acs")) return "acs";
    if (diff.is("altas")) return "altas";
    return "normal";
  }

  function setActiveMode(m) {
    mode = m;
    els.modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.mode === m));
  }

  function applyDifficultyUI() {
    const acs = diff.is("acs");
    els.modeBtns.forEach((b) => {
      const m = b.dataset.mode;
      b.disabled = (acs && m !== "mezcla" && !ACS_MODES_ADJ.includes(m)) || (m === "mezcla" && diff.is("tdah"));
    });
    if (acs && mode !== "mezcla" && !ACS_MODES_ADJ.includes(mode)) setActiveMode("identificar");
    else if (diff.is("altas")) setActiveMode("grados");
    else if (diff.is("tdah") && mode === "mezcla") setActiveMode("identificar");
    if (els.card) els.card.classList.toggle("difficulty-readable", diff.is("dislexia"));
  }

  registerRestart(() => {
    applyDifficultyUI();
    startRound();
  });

  function pickQuestion() {
    let q;
    let tries = 0;
    do {
      const m = mode === "mezcla" ? pick(diff.is("acs") ? ACS_MODES_ADJ : Object.keys(GENERADORES_ADJ)) : mode;
      q = GENERADORES_ADJ[m](nivel());
      tries++;
    } while (q.displayHTML + q.correct === lastKey && tries < 10);
    lastKey = q.displayHTML + q.correct;
    return q;
  }

  function startRound() {
    current = pickQuestion();
    els.instructions.textContent = current.instruction;
    els.wordDisplay.innerHTML = current.displayHTML;

    els.feedback.classList.remove("show", "ok", "ko");
    els.feedback.innerHTML = "";
    els.nextBtn.style.display = "none";
    els.hintBox.classList.remove("show");
    els.hintBox.innerHTML = "";
    els.hintBtn.disabled = false;

    els.answerButtons.innerHTML = "";
    (current.keepOrder ? current.options : shuffle(current.options)).forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "syllable-chip";
      btn.textContent = opt;
      btn.addEventListener("click", () => chooseAnswer(opt, btn));
      els.answerButtons.appendChild(btn);
    });
  }

  function chooseAnswer(chosen, btn) {
    const correct = current.correct;
    const isCorrect = chosen === correct;

    if (isCorrect) scoreOk++;
    else scoreKo++;
    AppProgress.record("adjetivo", isCorrect);
    els.scoreOk.textContent = scoreOk;
    els.scoreKo.textContent = scoreKo;

    els.answerButtons.querySelectorAll(".syllable-chip").forEach((b) => {
      b.disabled = true;
      if (b.textContent === correct) b.classList.add("correct");
      else if (b === btn && !isCorrect) b.classList.add("incorrect");
    });
    els.hintBtn.disabled = true;

    els.feedback.classList.add("show", isCorrect ? "ok" : "ko");
    els.feedback.innerHTML = `<p class="feedback-title">${isCorrect ? "Correcto" : `No era esa: es «${correct}»`}</p><p>${current.explain}</p>`;
    els.nextBtn.style.display = "";
  }

  els.modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveMode(btn.dataset.mode);
      startRound();
    });
  });
  els.hintBtn.addEventListener("click", () => {
    els.hintBox.innerHTML = `<strong>Pista:</strong> ${current.hint}`;
    els.hintBox.classList.add("show");
  });
  els.nextBtn.addEventListener("click", startRound);

  applyDifficultyUI();
  startRound();
}

// ---------------- Ficha ----------------
function fichaIdentificarADJ() {
  return BANCO_FRASES_ADJ.map((f) => {
    const adjs = f.tokens.filter((x) => x.tipo === "A");
    return {
      pregunta: `Subraya ${adjs.length > 1 ? "los adjetivos" : "el adjetivo"} de la oración «${f.texto}» y di a qué sustantivo acompaña${adjs.length > 1 ? "n" : ""}.`,
      respuesta: adjs.map((a) => `${a.t} (acompaña a «${a.de}»)`).join("; ") + ".",
      opciones: uniqADJ(f.tokens.map((x) => limpiaADJ(x.t)).filter((w) => w.length > 1)).slice(0, 8),
    };
  });
}
function fichaConcordanciaADJ(nivel) {
  return CONCORDANCIA_ADJ.flatMap(([grupo, g, nn, adjs]) => adjs.slice(0, nivel === "acs" ? 2 : 3).map((lema) => {
    const formas = FORMAS_ADJ[lema];
    const forma = formas[IDX_ADJ[g + nn]];
    return { pregunta: `Completa con el adjetivo «${lema}» en la forma correcta: ${grupo}`, respuesta: `${grupo.replace("___", forma)} (${GN_ADJ[g + nn]}).`, opciones: uniqADJ(formas) };
  }));
}
function fichaClasesADJ(nivel) {
  const gents = GENTILICIOS_ADJ.filter((x) => enNivelADJ(nivel, x[2]));
  const clas = [...CALIFICATIVOS_ADJ.map((w) => [w, "Calificativo"]), ...gents.map((x) => [x[1], "Gentilicio"])].map(([w, c]) => ({
    pregunta: `¿«${w}» es un adjetivo calificativo o gentilicio?`,
    respuesta: c === "Gentilicio" ? `Gentilicio: dice de dónde es (${GENTILICIOS_ADJ.find((x) => x[1] === w)[0]}).` : "Calificativo: dice cómo es.",
    opciones: ["Calificativo", "Gentilicio"],
  }));
  if (nivel === "acs") return clas;
  return [...clas, ...gents.map(([lugar, gent]) => ({ pregunta: `Escribe el gentilicio de ${lugar}.`, respuesta: `${gent}.`, opciones: [gent, ...shuffle(gents.filter((x) => x[1] !== gent).map((x) => x[1])).slice(0, 3)] }))];
}
function fichaGradosADJ(nivel) {
  const etiqueta = { positivo: "positivo", superioridad: "comparativo de superioridad", igualdad: "comparativo de igualdad", inferioridad: "comparativo de inferioridad", absoluto: "superlativo absoluto", relativo: "superlativo relativo" };
  const grados = GRADOS_ADJ.filter((x) => (nivel === "altas" ? x[3] !== "base" : enNivelADJ(nivel, x[3]))).map(([frase, grado, sub]) => ({
    pregunta: `¿En qué grado está el adjetivo de «${frase}»?${nivel !== "normal" ? " Di el tipo exacto." : ""}`,
    respuesta: `${grado}${grado !== "Positivo" ? ` (${etiqueta[sub]})` : ""}. ${EXPLICA_GRADO_ADJ[sub]}`,
    opciones: ["Positivo", "Comparativo", "Superlativo"],
  }));
  const sups = SUPERLATIVOS_ADJ.filter((x) => (nivel === "altas" ? x[2] !== "base" : enNivelADJ(nivel, x[2]))).map(([w, sup]) => ({
    pregunta: `Escribe el superlativo absoluto en -ísimo de «${w}».`,
    respuesta: `${sup}. ${reglaSuperlativoADJ(w, sup)}`,
    opciones: uniqADJ([sup, w + "ísimo", sinTildeADJ(w).replace(/[aeiou]$/, "") + "ísimo", sinTildeADJ(sup)]).slice(0, 4),
  }));
  return [...grados, ...sups];
}
const fichaModoADJ = (pool) => ({ pool, field: "respuesta", question: (e) => e.pregunta, selfContained: true, answerFn: (e) => e.respuesta, optionsFn: (e) => e.opciones });

registerLenguaFicha("adjetivo", {
  label: "El adjetivo",
  resumen: "El adjetivo acompaña al sustantivo y dice cómo es (calificativo) o de dónde es (gentilicio). Concuerda con él en género y número. Puede ir en grado positivo, comparativo (más/tan/menos... que/como) o superlativo (muy, -ísimo, el más... de).",
  easyMode: "acs",
  altasMode: "altas",
  defaultMode: ["identificar", "concordancia", "clases", "grados"],
  pools: {
    acs: fichaModoADJ([...fichaIdentificarADJ(), ...fichaConcordanciaADJ("acs"), ...fichaClasesADJ("acs")]),
    identificar: fichaModoADJ(fichaIdentificarADJ()),
    concordancia: fichaModoADJ(fichaConcordanciaADJ("normal")),
    clases: fichaModoADJ(fichaClasesADJ("normal")),
    grados: fichaModoADJ(fichaGradosADJ("normal")),
    altas: fichaModoADJ([...fichaGradosADJ("altas"), ...fichaClasesADJ("altas").filter((e) => /^Escribe el gentilicio de (Cádiz|Huelva|Jaén|Córdoba|Almería)/.test(e.pregunta))]),
  },
});

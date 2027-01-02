// ============================================================
// Los determinantes: banco de datos + lógica del quiz
// ============================================================

// ------------------------------------------------------------
// Oraciones con los determinantes marcados: {palabra|tipo|subtipo}
// Tipos: Ar artículo (det, ind, contr), D demostrativo (cerca, media,
// lejos), P posesivo (1s, 2s, 3, 1p, 2p), N numeral (card, ord),
// I indefinido, Q interrogativo/exclamativo (int, excl; solo altas y 6º).
// El resto de palabras no son determinantes.
// ------------------------------------------------------------
const ORACIONES_DET = [
  "{El|Ar|det} perro de {mi|P|1s} vecino ladra por las noches.",
  "{Unos|Ar|ind} niños juegan en {el|Ar|det} parque.",
  "{Esta|D|cerca} mochila es nueva.",
  "{Aquellas|D|lejos} montañas tienen nieve.",
  "¿Me prestas {ese|D|media} lápiz?",
  "{Nuestra|P|1p} clase tiene {veinticinco|N|card} alumnos.",
  "{Tus|P|2s} zapatillas están en {la|Ar|det} puerta.",
  "Vivo en {el|Ar|det} {tercer|N|ord} piso.",
  "{Algunos|I|} alumnos traen {su|P|3} almuerzo.",
  "Hay {muchas|I|} flores en {este|D|cerca} jardín.",
  "{Vuestro|P|2p} equipo ganó {dos|N|card} partidos.",
  "No tengo {ningún|I|} problema.",
  "{Todos|I|} {los|Ar|det} días leo {un|Ar|ind} cuento.",
  "{La|Ar|det} {primera|N|ord} vez que vi {el|Ar|det} mar fue en Cádiz.",
  "Compré {tres|N|card} libros y {una|Ar|ind} libreta.",
  "{Aquel|D|lejos} castillo es muy antiguo.",
  "{Esos|D|media} cuadernos son de {mis|P|1s} primos.",
  "{Varias|I|} personas esperan {el|Ar|det} autobús.",
  "{Pocos|I|} niños faltaron {esta|D|cerca} semana.",
  "{Cualquier|I|} día te visito.",
  "{Sus|P|3} padres trabajan en {un|Ar|ind} hospital.",
  "{Bastantes|I|} alumnos aprobaron {el|Ar|det} examen.",
  "Mañana vamos {al|Ar|contr} cine con {mis|P|1s} abuelos.",
  "Vengo {del|Ar|contr} colegio muy cansado.",
  "{Las|Ar|det} hojas de {ese|D|media} árbol son amarillas.",
  "Ana ganó {el|Ar|det} {primer|N|ord} premio.",
  "¿{Qué|Q|int} libro estás leyendo?",
  "¿{Cuántos|Q|int} hermanos tienes?",
  "¡{Qué|Q|excl} día tan bonito!",
  "¡{Cuánta|Q|excl} gente hay en {la|Ar|det} playa!",
];

function parseOracionDET(str) {
  const tokens = [];
  str.replace(/\{([^|}]+)\|([^|}]+)\|([^}]*)\}|([^\s{]+)/g, (m, w, t, sub, otra) => {
    if (w) tokens.push({ t: w, tipo: t, sub });
    else tokens.push({ t: otra, tipo: "" });
    return m;
  });
  const texto = str.replace(/\{([^|}]+)\|[^}]*\}/g, "$1");
  const dets = tokens.filter((x) => x.tipo);
  return { texto, tokens, dets, altas: dets.some((d) => d.tipo === "Q") };
}
const BANCO_DET = ORACIONES_DET.map(parseOracionDET);
const limpiaDET = (w) => w.replace(/[.,;:!?¡¿]/g, "");

const TIPO_DET = { Ar: "Artículo", D: "Demostrativo", P: "Posesivo", N: "Numeral", I: "Indefinido", Q: "Interrogativo o exclamativo" };
const ETIQUETA_DET = {
  "Ar:det": "Artículo determinado", "Ar:ind": "Artículo indeterminado", "Ar:contr": "Artículo contracto",
  "D:cerca": "Demostrativo de cercanía", "D:media": "Demostrativo de distancia media", "D:lejos": "Demostrativo de lejanía",
  "P:1s": "Posesivo de 1.ª persona", "P:1p": "Posesivo de 1.ª persona", "P:2s": "Posesivo de 2.ª persona", "P:2p": "Posesivo de 2.ª persona", "P:3": "Posesivo de 3.ª persona",
  "N:card": "Numeral cardinal", "N:ord": "Numeral ordinal", "I:": "Indefinido", "Q:int": "Interrogativo", "Q:excl": "Exclamativo",
};
const POSEEDOR_DET = { "1s": "yo", "2s": "tú", "3": "él, ella, usted, ellos, ellas o ustedes", "1p": "nosotros o nosotras", "2p": "vosotros o vosotras" };

function explicaDET(d) {
  const w = d.t.toLowerCase();
  switch (d.tipo + ":" + d.sub) {
    case "Ar:det": return `«${w}» es un artículo determinado: presenta algo conocido o concreto.`;
    case "Ar:ind": return `«${w}» es un artículo indeterminado: presenta algo no conocido o no concreto.`;
    case "Ar:contr": return `«${w}» es un artículo contracto: es la unión de «${w === "al" ? "a" : "de"}» y el artículo «el».`;
    case "D:cerca": return `«${w}» es un demostrativo de cercanía: lo nombrado está cerca de quien habla.`;
    case "D:media": return `«${w}» es un demostrativo de distancia media: lo nombrado está a media distancia o cerca de quien escucha.`;
    case "D:lejos": return `«${w}» es un demostrativo de lejanía: lo nombrado está lejos de los dos.`;
    case "N:card": return `«${w}» es un numeral cardinal: dice una cantidad exacta.`;
    case "N:ord": return `«${w}» es un numeral ordinal: dice el orden o el puesto.${w === "primer" || w === "tercer" ? ` Delante de un sustantivo masculino singular se acorta: ${w === "primer" ? "primero → primer" : "tercero → tercer"}.` : ""}`;
    case "I:": return `«${w}» es un indefinido: da una cantidad o una idea imprecisa, sin decir exactamente cuánto.`;
    case "Q:int": return `«${w}» es un determinante interrogativo: pregunta por el sustantivo que acompaña. Lleva tilde.`;
    case "Q:excl": return `«${w}» es un determinante exclamativo: expresa sorpresa o emoción sobre el sustantivo. Lleva tilde.`;
    default: return `«${w}» es un posesivo: dice de quién es lo nombrado (el poseedor es ${POSEEDOR_DET[d.sub]}).`;
  }
}

// ------------------------------------------------------------
// Formas para concordar: [masc. sing., fem. sing., masc. pl., fem. pl.]
// ------------------------------------------------------------
const FORMAS_DET = {
  "Artículo determinado": ["el", "la", "los", "las"],
  "Artículo indeterminado": ["un", "una", "unos", "unas"],
  "Demostrativo de cercanía": ["este", "esta", "estos", "estas"],
  "Demostrativo de distancia media": ["ese", "esa", "esos", "esas"],
  "Demostrativo de lejanía": ["aquel", "aquella", "aquellos", "aquellas"],
  "Posesivo (de yo)": ["mi", "mi", "mis", "mis"],
  "Posesivo (de tú)": ["tu", "tu", "tus", "tus"],
  "Posesivo (de nosotros)": ["nuestro", "nuestra", "nuestros", "nuestras"],
  "Posesivo (de vosotros)": ["vuestro", "vuestra", "vuestros", "vuestras"],
  "Posesivo (de ellos)": ["su", "su", "sus", "sus"],
};
const FORMAS_ACS_DET = ["Artículo determinado", "Artículo indeterminado", "Demostrativo de cercanía", "Demostrativo de lejanía"];
const NOMBRES_DET = [["libro", "ms"], ["mesa", "fs"], ["lápices", "mp"], ["flores", "fp"], ["coche", "ms"], ["casa", "fs"], ["zapatos", "mp"], ["gafas", "fp"], ["perro", "ms"], ["ventana", "fs"]];
const IDX_DET = { ms: 0, fs: 1, mp: 2, fp: 3 };
const GN_DET = { ms: "masculino singular", fs: "femenino singular", mp: "masculino plural", fp: "femenino plural" };
// Apócopes (altas): [grupo con hueco, correcta, incorrecta, explicación]
const APOCOPES_DET = [
  ["el ___ día de clase (ordinal de 1)", "primer", "primero", "Delante de un sustantivo masculino singular, «primero» se acorta en «primer»."],
  ["la ___ vez (ordinal de 1)", "primera", "primer", "En femenino no se acorta: la primera vez."],
  ["el ___ piso (ordinal de 3)", "tercer", "tercero", "Delante de un sustantivo masculino singular, «tercero» se acorta en «tercer»."],
  ["No tengo ___ problema (indefinido, 0)", "ningún", "ninguno", "Delante de un sustantivo masculino singular, «ninguno» se acorta en «ningún»."],
  ["¿Tienes ___ pregunta? (indefinido)", "alguna", "algún", "«Algún» solo va delante de sustantivos masculinos: algún día, alguna pregunta."],
  ["Ven ___ día (indefinido, el que sea)", "cualquier", "cualquiera", "Delante de un sustantivo, «cualquiera» se acorta en «cualquier»."],
  ["el ___ capítulo (ordinal de 3)", "tercer", "tercero", "Delante de un sustantivo masculino singular, «tercero» se acorta en «tercer»."],
];

// ------------------------------------------------------------
// ¿Determinante o pronombre? [frase, palabra, es det, sustantivo o lo que sustituye, nivel]
// ------------------------------------------------------------
const DETPRON_DET = [
  ["Este libro es muy divertido.", "Este", true, "libro"],
  ["Prefiero este.", "este", false, "algo que ya se ha nombrado"],
  ["Tengo dos hermanos.", "dos", true, "hermanos"],
  ["Yo tengo dos.", "dos", false, "algo que ya se ha nombrado"],
  ["Algunos niños llegaron tarde.", "Algunos", true, "niños"],
  ["Algunos llegaron tarde.", "Algunos", false, "unas personas que ya se conocen"],
  ["La niña cantó una canción.", "La", true, "niña"],
  ["La vi ayer en el parque.", "La", false, "una persona o cosa femenina"],
  ["Los libros están en la mesa.", "Los", true, "libros"],
  ["Los compré ayer.", "Los", false, "unas cosas masculinas"],
  ["Muchos alumnos vienen en bici.", "Muchos", true, "alumnos"],
  ["Muchos vienen en bici.", "Muchos", false, "unas personas que ya se conocen"],
  ["Esos zapatos me encantan.", "Esos", true, "zapatos"],
  ["Esos me encantan.", "Esos", false, "algo que ya se ha nombrado"],
  ["Quiero una manzana.", "una", true, "manzana"],
  ["Quiero una.", "una", false, "algo que ya se ha nombrado"],
  ["Aquella casa es de Ana.", "Aquella", true, "casa"],
  ["Aquella es la casa de Ana.", "Aquella", false, "algo que se señala"],
];

// ------------------------------------------------------------
// Utilidades
// ------------------------------------------------------------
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
const familiaDET = (e) => (/^(Interrogativo|Exclamativo)/.test(e) ? "Q" : e.split(" ")[0]);
const uniqDET = (arr) => [...new Set(arr)];
const marcaDET = (texto, w) => texto.replace(new RegExp(`(^|[\\s¿¡])${w}(?=[\\s.,!?])`), `$1<span class="target-word">${w}</span>`);
function oracionesDET(nivel) {
  if (nivel === "altas") return BANCO_DET;
  const base = BANCO_DET.filter((o) => !o.altas);
  return nivel === "acs" ? base.filter((o) => o.dets.every((d) => ["Ar", "D", "P"].includes(d.tipo) && d.sub !== "contr")) : base;
}

// ------------------------------------------------------------
// Generadores
// ------------------------------------------------------------
function genEncontrarDET(nivel) {
  const o = pick(oracionesDET(nivel));
  const d = pick(o.dets);
  const detsLower = o.dets.map((x) => x.t.toLowerCase());
  const otras = uniqDET(o.tokens.filter((x) => !x.tipo).map((x) => limpiaDET(x.t)).filter((w) => w.length > 1 && !detsLower.includes(w.toLowerCase())));
  const n = nivel === "acs" ? 3 : 4;
  return {
    instruction: o.dets.length > 1 ? "Esta oración tiene más de un determinante. ¿Cuál de estas palabras es un determinante?" : "¿Cuál es el determinante de esta oración?",
    displayHTML: o.texto,
    options: [d.t, ...shuffle(otras).slice(0, n - 1)],
    correct: d.t,
    hint: "El determinante va delante del sustantivo y lo concreta: dice cuál, de quién o cuántos.",
    explain: explicaDET(d) + " Va delante del sustantivo.",
  };
}

function genTipoDET(nivel) {
  const o = pick(oracionesDET(nivel));
  const d = pick(o.dets);
  const display = marcaDET(o.texto, d.t);
  if (nivel === "altas") {
    const correct = ETIQUETA_DET[d.tipo + ":" + d.sub];
    const otras = uniqDET(Object.values(ETIQUETA_DET)).filter((x) => x !== correct && familiaDET(x) !== familiaDET(correct));
    const mismas = uniqDET(Object.values(ETIQUETA_DET)).filter((x) => x !== correct && familiaDET(x) === familiaDET(correct));
    return {
      instruction: "¿Qué tipo de determinante es la palabra marcada? Sé preciso.",
      displayHTML: display,
      options: [correct, ...shuffle(mismas).slice(0, 1), ...shuffle(otras)].slice(0, 4),
      correct,
      hint: "Primero decide el tipo (artículo, demostrativo, posesivo, numeral, indefinido, interrogativo...) y después afina: ¿cerca o lejos?, ¿cantidad u orden?, ¿qué persona es el poseedor?",
      explain: explicaDET(d),
    };
  }
  const correct = TIPO_DET[d.tipo];
  const opciones = nivel === "acs" ? ["Artículo", "Demostrativo", "Posesivo"] : ["Artículo", "Demostrativo", "Posesivo", "Numeral", "Indefinido"];
  return {
    instruction: "¿Qué tipo de determinante es la palabra marcada?",
    displayHTML: display,
    options: opciones,
    keepOrder: true,
    correct,
    hint: "Artículo: el, un... · Demostrativo: este, ese, aquel... · Posesivo: mi, tu, su, nuestro... · Numeral: dos, primer... · Indefinido: algunos, muchos, ningún...",
    explain: explicaDET(d),
  };
}

function genFormaDET(nivel) {
  if (nivel === "altas" && Math.random() < 0.35) {
    const [grupo, ok, mal, exp] = pick(APOCOPES_DET);
    return {
      instruction: "Completa con la forma correcta.",
      displayHTML: grupo.replace("___", '<span class="target-word">___</span>'),
      options: [ok, mal],
      correct: ok,
      hint: "Algunos determinantes se acortan delante de un sustantivo masculino singular: primer, tercer, ningún, algún... y cualquier delante de cualquier sustantivo.",
      explain: exp,
    };
  }
  const tipos = nivel === "acs" ? FORMAS_ACS_DET : Object.keys(FORMAS_DET).filter((t) => nivel === "altas" || t !== "Posesivo (de ellos)");
  const tipo = pick(tipos);
  const [nombre, gn] = pick(NOMBRES_DET);
  const formas = FORMAS_DET[tipo];
  const correct = formas[IDX_DET[gn]];
  // Distractores: otras formas del mismo tipo y la misma forma de un tipo vecino
  const vecino = pick(Object.keys(FORMAS_DET).filter((t) => t !== tipo && t.split(" ")[0] === tipo.split(" ")[0]));
  let opts = uniqDET([correct, ...shuffle(formas.filter((x) => x !== correct)), FORMAS_DET[vecino][IDX_DET[gn]]]);
  opts = [correct, ...shuffle(opts.slice(1))].slice(0, nivel === "acs" ? 3 : 4);
  const mismaForma = formas[0] === formas[1];
  return {
    instruction: `Completa con un ${tipo.charAt(0).toLowerCase() + tipo.slice(1)}.`,
    displayHTML: `<span class="target-word">___</span> ${nombre}`,
    options: opts,
    correct,
    hint: "Mira el sustantivo: ¿masculino o femenino?, ¿uno o varios? El determinante concuerda con él.",
    explain: `«${nombre}» es ${GN_DET[gn]}, así que va «${correct} ${nombre}».${mismaForma ? ` «${formas[0]}» es igual en masculino y femenino; solo cambia en plural.` : ""}${tipo === "Posesivo (de ellos)" ? " «Su» sirve para un poseedor (él, ella, usted) y para varios (ellos, ellas, ustedes)." : ""}`,
  };
}

function genDetPronDET() {
  const [frase, w, esDet, sust] = pick(DETPRON_DET);
  return {
    instruction: `En esta oración, ¿«${w.toLowerCase()}» es un determinante o un pronombre?`,
    displayHTML: marcaDET(frase, w),
    options: ["Determinante", "Pronombre"],
    keepOrder: true,
    correct: esDet ? "Determinante" : "Pronombre",
    hint: "Si va delante de un sustantivo y lo acompaña, es determinante. Si va solo y ocupa el lugar del sustantivo, es pronombre.",
    explain: esDet ? `Es determinante: acompaña al sustantivo «${sust}».` : `Es pronombre: no acompaña a ningún sustantivo, sino que lo sustituye (se refiere a ${sust}).`,
  };
}

const GENERADORES_DET = { encontrar: genEncontrarDET, tipo: genTipoDET, forma: genFormaDET, detpron: genDetPronDET };
const ACS_MODES_DET = ["encontrar", "tipo", "forma"];

const DETERMINANTES_DIFFICULTY_EXPLANATIONS = {
  acs: {
    badge: "ACS · 2 cursos de retraso",
    title: "Artículos, demostrativos y posesivos en oraciones sencillas",
    text: "Para el alumnado con adaptación curricular significativa se trabaja encontrar el determinante, distinguir artículo, demostrativo y posesivo, y elegir la forma que concuerda con el sustantivo, con tres opciones como máximo. Numerales, indefinidos y la diferencia con el pronombre se dejan para más adelante.",
    example: "«___ flores» (artículo indeterminado) → unas",
  },
  dislexia: {
    badge: "Dislexia",
    title: "Mismo nivel, lectura más cómoda",
    text: "Se mantiene el mismo contenido, pero con una tipografía más legible para leer las oraciones.",
    example: "«este jardín» → demostrativo → misma actividad, más fácil de leer",
  },
  tdah: {
    badge: "TDAH · Dificultades de atención",
    title: "Un solo tipo de pregunta cada vez",
    text: "Se practica sin el modo <strong>«Mezcla»</strong>, para no ir cambiando constantemente de tipo de pregunta y mantener mejor la atención.",
    example: "Solo preguntas de «Encontrar el determinante» hasta que cambies de modo tú mismo",
  },
  discalculia: {
    badge: "Discalculia",
    title: "Mismo nivel que la clase",
    text: "La discalculia afecta al cálculo y al sentido del número, no a la lengua: aquí se practica el mismo contenido que el resto de la clase. Si además hay dificultades de lectura, usa la adaptación de dislexia.",
    example: "Mismas preguntas y mismos pasos que sin adaptación",
  },
  altas: {
    badge: "Altas capacidades",
    title: "Subtipos, interrogativos y exclamativos, formas acortadas",
    text: "Empieza en «Tipo» y pide el subtipo exacto (demostrativo de lejanía, numeral ordinal, posesivo de 3.ª persona...), incluye determinantes interrogativos y exclamativos (qué, cuántos) y las formas acortadas: primer, tercer, ningún, cualquier.",
    example: "«¡Cuánta gente hay!» → exclamativo",
  },
  disgrafia: {
    badge: "Disgrafía",
    title: "Ya se responde eligiendo, sin escribir",
    text: "Este juego ya funciona con botones de opción múltiple, así que no hace falta ningún cambio: solo hay que pulsar la respuesta correcta.",
    example: "¿Qué tipo de determinante es? → elige entre las opciones",
  },
};

document.addEventListener("DOMContentLoaded", () => {
  initTabs();

  const restartCallbacks = [];
  const diff = initDifficultySelector("difficulty-select", (value) => {
    renderDifficultyBox("difficulty-box", value, DETERMINANTES_DIFFICULTY_EXPLANATIONS);
    restartCallbacks.forEach((fn) => fn());
  });
  renderDifficultyBox("difficulty-box", diff.get(), DETERMINANTES_DIFFICULTY_EXPLANATIONS);

  if (document.getElementById("det-const")) initExplore();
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
// EXPLORA: constructor de determinantes + detector en oraciones
// ============================================================
function chipsDET(cont, items, attr, onClick) {
  cont.innerHTML = items.map((t, i) => `<button type="button" class="syllable-chip" data-${attr}="${i}">${t}</button>`).join("");
  cont.querySelectorAll(`[data-${attr}]`).forEach((b) => b.addEventListener("click", () => onClick(Number(b.dataset[attr]))));
}
const selDET = (cont, attr, i) => cont.querySelectorAll(`[data-${attr}]`).forEach((b) => b.classList.toggle("selected", Number(b.dataset[attr]) === i));

function initExplore() {
  const NOMBRES = [["libro", "ms"], ["mesa", "fs"], ["libros", "mp"], ["mesas", "fp"]];
  const TIPOS = Object.keys(FORMAS_DET);
  const cn = document.getElementById("det-const-nombre");
  const ct = document.getElementById("det-const-tipo");
  let ni = 0;
  let ti = 0;
  const render = () => {
    const [nombre, gn] = NOMBRES[ni];
    const tipo = TIPOS[ti];
    const forma = FORMAS_DET[tipo][IDX_DET[gn]];
    selDET(cn, "n", ni);
    selDET(ct, "t", ti);
    document.getElementById("det-const").innerHTML = `<p class="det-resultado"><strong>${forma}</strong> ${nombre}</p><p>${tipo}, en ${GN_DET[gn]} porque «${nombre}» es ${GN_DET[gn]}. Todas sus formas: ${FORMAS_DET[tipo].filter((x, i, a) => a.indexOf(x) === i).join(", ")}.</p>`;
  };
  chipsDET(cn, NOMBRES.map((x) => x[0]), "n", (i) => { ni = i; render(); });
  chipsDET(ct, TIPOS, "t", (i) => { ti = i; render(); });
  render();

  let actual = -1;
  const frase = document.getElementById("det-frase");
  const detalle = document.getElementById("det-detalle");
  const nueva = () => {
    const pool = BANCO_DET.filter((o) => !o.altas);
    let i;
    do i = Math.floor(Math.random() * pool.length); while (i === actual && pool.length > 1);
    actual = i;
    const o = pool[i];
    frase.innerHTML = o.tokens.map((x, k) => (x.tipo ? `<button type="button" class="syllable-chip det-chip" data-k="${k}">${x.t}</button>` : `<span>${x.t}</span>`)).join(" ");
    detalle.textContent = `Esta oración tiene ${o.dets.length} determinante${o.dets.length > 1 ? "s" : ""}. Pulsa cada uno para ver de qué tipo es.`;
    frase.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => {
      frase.querySelectorAll("[data-k]").forEach((x) => x.classList.toggle("selected", x === b));
      const d = o.tokens[Number(b.dataset.k)];
      detalle.textContent = `${ETIQUETA_DET[d.tipo + ":" + d.sub]}. ${explicaDET(d)}`;
    }));
  };
  document.getElementById("det-otra").addEventListener("click", nueva);
  nueva();
}

// ============================================================
// PRÁCTICA
// ============================================================
function initGame(diff, registerRestart) {
  const els = {
    card: document.getElementById("practica-determinantes"),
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
  let mode = "encontrar";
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
      b.disabled = (acs && m !== "mezcla" && !ACS_MODES_DET.includes(m)) || (m === "mezcla" && diff.is("tdah"));
    });
    if (acs && mode !== "mezcla" && !ACS_MODES_DET.includes(mode)) setActiveMode("encontrar");
    else if (diff.is("altas")) setActiveMode("tipo");
    else if (diff.is("tdah") && mode === "mezcla") setActiveMode("encontrar");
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
      const m = mode === "mezcla" ? pick(diff.is("acs") ? ACS_MODES_DET : Object.keys(GENERADORES_DET)) : mode;
      q = GENERADORES_DET[m](nivel());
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
    AppProgress.record("determinantes", isCorrect);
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
function fichaEncontrarDET(nivel) {
  return oracionesDET(nivel).map((o) => ({
    pregunta: `Subraya ${o.dets.length > 1 ? `los ${o.dets.length} determinantes` : "el determinante"} de la oración «${o.texto}».`,
    respuesta: o.dets.map((d) => d.t).join(", ") + ".",
    opciones: uniqDET(o.tokens.map((x) => limpiaDET(x.t)).filter((w) => w.length > 1)).slice(0, 8),
  }));
}
function fichaTipoDET(nivel) {
  return oracionesDET(nivel).flatMap((o) => o.dets.map((d) => {
    const etiqueta = nivel === "altas" ? ETIQUETA_DET[d.tipo + ":" + d.sub] : TIPO_DET[d.tipo];
    return {
      pregunta: `En «${o.texto}», ¿qué tipo de determinante es «${d.t}»?${nivel === "altas" ? " Di el subtipo." : ""}`,
      respuesta: `${etiqueta}. ${explicaDET(d)}`,
      opciones: nivel === "acs" ? ["Artículo", "Demostrativo", "Posesivo"] : ["Artículo", "Demostrativo", "Posesivo", "Numeral", "Indefinido", ...(d.tipo === "Q" ? ["Interrogativo", "Exclamativo"] : [])],
    };
  }));
}
function fichaFormaDET(nivel) {
  const tipos = nivel === "acs" ? FORMAS_ACS_DET : Object.keys(FORMAS_DET);
  const items = tipos.flatMap((tipo, ti) => [NOMBRES_DET[ti % NOMBRES_DET.length], NOMBRES_DET[(ti + 3) % NOMBRES_DET.length]].map(([nombre, gn]) => ({
    pregunta: `Escribe delante de «${nombre}» un ${tipo.charAt(0).toLowerCase() + tipo.slice(1)}: ___ ${nombre}`,
    respuesta: `${FORMAS_DET[tipo][IDX_DET[gn]]} ${nombre} (${GN_DET[gn]}).`,
    opciones: uniqDET(FORMAS_DET[tipo]),
  })));
  if (nivel !== "altas") return items;
  return [...items, ...APOCOPES_DET.map(([grupo, ok, mal, exp]) => ({ pregunta: `Completa con la forma correcta: ${grupo}`, respuesta: `${ok}. ${exp}`, opciones: [ok, mal] }))];
}
function fichaDetPronDET() {
  return DETPRON_DET.map(([frase, w, esDet, sust]) => ({
    pregunta: `En «${frase}», ¿«${w.toLowerCase()}» es determinante o pronombre?`,
    respuesta: esDet ? `Determinante: acompaña a «${sust}».` : `Pronombre: va solo y sustituye al sustantivo (${sust}).`,
    opciones: ["Determinante", "Pronombre"],
  }));
}
const fichaModoDET = (pool) => ({ pool, field: "respuesta", question: (e) => e.pregunta, selfContained: true, answerFn: (e) => e.respuesta, optionsFn: (e) => e.opciones });
const fichaInterrogDET = () => fichaTipoDET("altas").filter((e) => /Interrogativo\.|Exclamativo\./.test(e.respuesta));

registerLenguaFicha("determinantes", {
  label: "Los determinantes",
  resumen: "El determinante va delante del sustantivo, lo concreta y concuerda con él en género y número. Puede ser artículo (el, un), demostrativo (este, ese, aquel), posesivo (mi, tu, su, nuestro), numeral (dos, primer), indefinido (algunos, ningún), interrogativo o exclamativo (qué, cuántos).",
  easyMode: "acs",
  altasMode: "altas",
  defaultMode: ["encontrar", "tipo", "forma", "detpron"],
  porCurso: { 6: ["tipo", "forma", "detpron", "interrog"] },
  pools: {
    acs: fichaModoDET([...fichaEncontrarDET("acs"), ...fichaTipoDET("acs"), ...fichaFormaDET("acs")]),
    encontrar: fichaModoDET(fichaEncontrarDET("normal")),
    tipo: fichaModoDET(fichaTipoDET("normal")),
    forma: fichaModoDET(fichaFormaDET("normal")),
    detpron: fichaModoDET(fichaDetPronDET()),
    interrog: fichaModoDET(fichaInterrogDET()),
    altas: fichaModoDET([...fichaTipoDET("altas"), ...fichaFormaDET("altas").filter((e) => /^Completa/.test(e.pregunta))]),
  },
});

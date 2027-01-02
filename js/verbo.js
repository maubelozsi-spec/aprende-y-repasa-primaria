// ============================================================
// El verbo: motor de conjugación regular + lógica del quiz
// ============================================================

// ------------------------------------------------------------
// Verbos regulares sin cambios ortográficos en ningún tiempo
// (sin -car/-gar/-zar, -cer/-ger, diptongos ni participios irregulares)
// ------------------------------------------------------------
const VERBOS_VB = [
  "cantar", "bailar", "saltar", "pintar", "nadar", "hablar", "mirar", "estudiar",
  "comer", "beber", "correr", "aprender", "vender", "temer",
  "vivir", "partir", "subir", "recibir", "decidir", "permitir",
];
const ACS_VERBOS_VB = ["cantar", "bailar", "saltar", "nadar", "comer", "beber", "correr", "vivir", "subir", "partir"];

const PERSONAS_VB = ["1s", "2s", "3s", "1p", "2p", "3p"];
const PRONOMBRE_VB = { "1s": "yo", "2s": "tú", "3s": "él/ella", "1p": "nosotros/as", "2p": "vosotros/as", "3p": "ellos/ellas" };
const PERSONA_NOMBRE_VB = { "1s": "1.ª persona del singular", "2s": "2.ª persona del singular", "3s": "3.ª persona del singular", "1p": "1.ª persona del plural", "2p": "2.ª persona del plural", "3p": "3.ª persona del plural" };

const HABER_VB = {
  presente: ["he", "has", "ha", "hemos", "habéis", "han"],
  pimperf: ["había", "habías", "había", "habíamos", "habíais", "habían"],
  futuro: ["habré", "habrás", "habrá", "habremos", "habréis", "habrán"],
  condicional: ["habría", "habrías", "habría", "habríamos", "habríais", "habrían"],
};

// nombre, modo, simple/compuesto, tiempo (presente/pasado/futuro) y nivel
const TIEMPOS_VB = {
  presente: { nombre: "presente", modo: "indicativo", simple: true, momento: "Presente", nivel: "acs" },
  ppsimple: { nombre: "pretérito perfecto simple", modo: "indicativo", simple: true, momento: "Pasado", nivel: "acs" },
  futuro: { nombre: "futuro simple", modo: "indicativo", simple: true, momento: "Futuro", nivel: "acs" },
  pimperf: { nombre: "pretérito imperfecto", modo: "indicativo", simple: true, momento: "Pasado", nivel: "normal" },
  condicional: { nombre: "condicional simple", modo: "indicativo", simple: true, momento: "Futuro", nivel: "normal" },
  ppcomp: { nombre: "pretérito perfecto compuesto", modo: "indicativo", simple: false, momento: "Pasado", nivel: "normal", aux: "presente" },
  plusc: { nombre: "pretérito pluscuamperfecto", modo: "indicativo", simple: false, momento: "Pasado", nivel: "normal", aux: "pimperf" },
  futcomp: { nombre: "futuro compuesto", modo: "indicativo", simple: false, momento: "Futuro", nivel: "normal", aux: "futuro" },
  condcomp: { nombre: "condicional compuesto", modo: "indicativo", simple: false, momento: "Futuro", nivel: "altas", aux: "condicional" },
  spres: { nombre: "presente", modo: "subjuntivo", simple: true, momento: "Presente", nivel: "normal" },
  simperf: { nombre: "pretérito imperfecto", modo: "subjuntivo", simple: true, momento: "Pasado", nivel: "altas" },
  imper: { nombre: "imperativo", modo: "imperativo", simple: true, momento: "Presente", nivel: "normal" },
};
const NIVELES_VB = { acs: ["acs"], normal: ["acs", "normal"], altas: ["acs", "normal", "altas"] };
const tiemposNivelVB = (nivel) => Object.keys(TIEMPOS_VB).filter((t) => NIVELES_VB[nivel].includes(TIEMPOS_VB[t].nivel));
const nombreTiempoVB = (t) => (t === "imper" ? "imperativo" : `${TIEMPOS_VB[t].nombre} de ${TIEMPOS_VB[t].modo}`);
const capVB = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const DESIN_VB = {
  presente: { ar: ["o", "as", "a", "amos", "áis", "an"], er: ["o", "es", "e", "emos", "éis", "en"], ir: ["o", "es", "e", "imos", "ís", "en"] },
  ppsimple: { ar: ["é", "aste", "ó", "amos", "asteis", "aron"], er: ["í", "iste", "ió", "imos", "isteis", "ieron"], ir: ["í", "iste", "ió", "imos", "isteis", "ieron"] },
  pimperf: { ar: ["aba", "abas", "aba", "ábamos", "abais", "aban"], er: ["ía", "ías", "ía", "íamos", "íais", "ían"], ir: ["ía", "ías", "ía", "íamos", "íais", "ían"] },
  futuro: { ar: ["aré", "arás", "ará", "aremos", "aréis", "arán"], er: ["eré", "erás", "erá", "eremos", "eréis", "erán"], ir: ["iré", "irás", "irá", "iremos", "iréis", "irán"] },
  condicional: { ar: ["aría", "arías", "aría", "aríamos", "aríais", "arían"], er: ["ería", "erías", "ería", "eríamos", "eríais", "erían"], ir: ["iría", "irías", "iría", "iríamos", "iríais", "irían"] },
  spres: { ar: ["e", "es", "e", "emos", "éis", "en"], er: ["a", "as", "a", "amos", "áis", "an"], ir: ["a", "as", "a", "amos", "áis", "an"] },
  simperf: { ar: ["ara", "aras", "ara", "áramos", "arais", "aran"], er: ["iera", "ieras", "iera", "iéramos", "ierais", "ieran"], ir: ["iera", "ieras", "iera", "iéramos", "ierais", "ieran"] },
  imper: { ar: [null, "a", null, null, "ad", null], er: [null, "e", null, null, "ed", null], ir: [null, "e", null, null, "id", null] },
};

const raizVB = (inf) => inf.slice(0, -2);
const conjVB = (inf) => inf.slice(-2);
const NUM_CONJ_VB = { ar: "1.ª conjugación", er: "2.ª conjugación", ir: "3.ª conjugación" };
const participioVB = (inf) => raizVB(inf) + (conjVB(inf) === "ar" ? "ado" : "ido");
const gerundioVB = (inf) => raizVB(inf) + (conjVB(inf) === "ar" ? "ando" : "iendo");

// Forma verbal; null si no existe (imperativo fuera de tú/vosotros)
function conjugaVB(inf, t, p) {
  const i = PERSONAS_VB.indexOf(p);
  const T = TIEMPOS_VB[t];
  if (!T.simple) return `${HABER_VB[T.aux][i]} ${participioVB(inf)}`;
  const d = DESIN_VB[t][conjVB(inf)][i];
  return d == null ? null : raizVB(inf) + d;
}

// Todos los análisis posibles de cada forma (para no preguntar lo que es ambiguo)
const ANALISIS_VB = {};
VERBOS_VB.forEach((inf) => Object.keys(TIEMPOS_VB).forEach((t) => PERSONAS_VB.forEach((p) => {
  const f = conjugaVB(inf, t, p);
  if (f) (ANALISIS_VB[f] = ANALISIS_VB[f] || []).push({ inf, t, p });
})));

function describeVB(a) {
  return `${PERSONA_NOMBRE_VB[a.p]} del ${nombreTiempoVB(a.t)}`;
}
function explicaFormaVB(forma, a, nivel = "altas") {
  const todos = ANALISIS_VB[forma] || [a];
  const T = TIEMPOS_VB[a.t];
  const partes = T.simple
    ? `raíz ${raizVB(a.inf)}- y desinencia -${forma.slice(raizVB(a.inf).length)}`
    : `tiempo compuesto: «${forma.split(" ")[0]}» (verbo haber) + participio «${forma.split(" ")[1]}»`;
  const otros = todos.filter((x) => (x.t !== a.t || x.p !== a.p) && tiemposNivelVB(nivel).includes(x.t));
  return `«${forma}» (${partes}): ${describeVB(a)} del verbo ${a.inf} (${NUM_CONJ_VB[conjVB(a.inf)]}).${otros.length ? ` La misma forma sirve para ${otros.map(describeVB).join(" y ")}: lo aclara el sujeto.` : ""}`;
}

// ------------------------------------------------------------
// Otros bancos
// ------------------------------------------------------------
// Formas no personales irregulares y formas compuestas
const NO_PERSONALES_VB = [
  ["roto", "Participio", "romper"], ["escrito", "Participio", "escribir"], ["hecho", "Participio", "hacer"], ["dicho", "Participio", "decir"],
  ["visto", "Participio", "ver"], ["puesto", "Participio", "poner"], ["vuelto", "Participio", "volver"], ["abierto", "Participio", "abrir"],
  ["leyendo", "Gerundio", "leer"], ["durmiendo", "Gerundio", "dormir"], ["pidiendo", "Gerundio", "pedir"], ["yendo", "Gerundio", "ir"],
];
// [infinitivo, forma que lo demuestra, regular]
const REGULARES_VB = [
  ["cantar", "canto, canté, cantaré", true], ["comer", "como, comí, comeré", true], ["vivir", "vivo, viví, viviré", true],
  ["bailar", "bailo, bailé, bailaré", true], ["aprender", "aprendo, aprendí, aprenderé", true], ["subir", "subo, subí, subiré", true],
  ["tener", "tengo (no «teno»), tuve, tendré", false], ["pedir", "pido (no «pedo»)", false], ["dormir", "duermo (no «dormo»)", false],
  ["jugar", "juego (no «jugo»)", false], ["hacer", "hice (no «hací»), haré", false], ["poner", "pongo, puse, pondré", false],
  ["contar", "cuento (no «conto»)", false], ["querer", "quiero, quise", false], ["salir", "salgo (no «salo»)", false],
  ["ir", "voy, fui, iré", false], ["ser", "soy, fui, seré", false], ["decir", "digo, dije, diré", false],
  ["saber", "sé, supe, sabré", false], ["venir", "vengo, vine, vendré", false],
];
const COPULATIVO_VB = [
  ["Mi madre es profesora.", true, "es", "profesora"], ["El cielo está nublado.", true, "está", "nublado"], ["Los niños parecen cansados.", true, "parecen", "cansados"],
  ["Esta sopa está deliciosa.", true, "está", "deliciosa"], ["Este ejercicio es muy difícil.", true, "es", "muy difícil"], ["Tu hermano parece simpático.", true, "parece", "simpático"],
  ["Las ventanas están abiertas.", true, "están", "abiertas"], ["Pablo es de Sevilla.", true, "es", "de Sevilla"],
  ["María compra un regalo.", false, "compra"], ["El tren llega tarde.", false, "llega"], ["Estoy en casa.", false, "estoy"],
  ["Los pájaros cantan.", false, "cantan"], ["El perro ladra mucho.", false, "ladra"], ["La fiesta es en el patio.", false, "es"],
  ["Mis abuelos están en la playa.", false, "están"], ["Lucía escribe una carta.", false, "escribe"],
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
const uniqVB = (arr) => [...new Set(arr)];
const sinTildeVB = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const verbosNivelVB = (nivel) => (nivel === "acs" ? ACS_VERBOS_VB : VERBOS_VB);
function formaAlAzarVB(nivel) {
  for (;;) {
    const inf = pick(verbosNivelVB(nivel));
    const t = pick(tiemposNivelVB(nivel));
    const p = pick(PERSONAS_VB);
    const forma = conjugaVB(inf, t, p);
    if (forma) return { inf, t, p, forma };
  }
}
const opcionesVB = (correct, pool, n) => [correct, ...shuffle(uniqVB(pool).filter((x) => x !== correct)).slice(0, n - 1)];

// ------------------------------------------------------------
// Generadores
// ------------------------------------------------------------
function genAnalizaVB(nivel) {
  const facetas = nivel === "acs" ? ["persona", "momento", "infinitivo"] : nivel === "altas" ? ["completo", "completo", "tiempo", "persona", "modo"] : ["persona", "tiempo", "modo", "simple", "conjugacion", "infinitivo"];
  for (;;) {
    const a = formaAlAzarVB(nivel);
    const faceta = pick(facetas);
    const todos = ANALISIS_VB[a.forma].filter((x) => x.inf === a.inf);
    const valor = (x) => ({ persona: x.p, momento: TIEMPOS_VB[x.t].momento, tiempo: x.t, modo: TIEMPOS_VB[x.t].modo, simple: TIEMPOS_VB[x.t].simple, completo: x.t + x.p, conjugacion: 1, infinitivo: 1 }[faceta]);
    if (uniqVB(todos.map(valor)).length > 1) continue;
    const base = { displayHTML: a.forma, explain: explicaFormaVB(a.forma, a, nivel) };
    const n = nivel === "acs" ? 3 : 4;
    switch (faceta) {
      case "persona":
        return { ...base, instruction: `¿En qué persona y número está «${a.forma}»?`, options: opcionesVB(capVB(PERSONA_NOMBRE_VB[a.p]), PERSONAS_VB.map((p) => capVB(PERSONA_NOMBRE_VB[p])), n), correct: capVB(PERSONA_NOMBRE_VB[a.p]), hint: "Piensa qué pronombre le pondrías delante: yo, tú, él/ella (singular) o nosotros, vosotros, ellos (plural)." };
      case "momento":
        return { ...base, instruction: `¿«${a.forma}» habla del presente, del pasado o del futuro?`, options: ["Pasado", "Presente", "Futuro"], keepOrder: true, correct: TIEMPOS_VB[a.t].momento, hint: "Ponle delante «ayer», «hoy» o «mañana» y mira cuál encaja." };
      case "tiempo": {
        const correct = capVB(nombreTiempoVB(a.t));
        const mismoModo = tiemposNivelVB(nivel).filter((t) => TIEMPOS_VB[t].modo === TIEMPOS_VB[a.t].modo || nivel === "altas").map((t) => capVB(nombreTiempoVB(t)));
        return { ...base, instruction: `¿En qué tiempo está «${a.forma}»?`, options: opcionesVB(correct, mismoModo.length >= 4 ? mismoModo : tiemposNivelVB(nivel).map((t) => capVB(nombreTiempoVB(t))), 4), correct, hint: "Fíjate en la desinencia: -aba/-ía → pretérito imperfecto; -é/-í → pretérito perfecto simple; -ré → futuro; -ría → condicional; haber + participio → tiempo compuesto." };
      }
      case "modo":
        return { ...base, instruction: `¿En qué modo está «${a.forma}»?`, options: ["Indicativo", "Subjuntivo", "Imperativo"], keepOrder: true, correct: capVB(TIEMPOS_VB[a.t].modo), hint: "Indicativo: hechos reales (canto). Subjuntivo: deseos o posibilidades, suele ir tras «que» (que cante). Imperativo: órdenes (¡canta!)." };
      case "simple":
        return { ...base, instruction: `¿«${a.forma}» es un tiempo simple o compuesto?`, options: ["Simple", "Compuesto"], keepOrder: true, correct: TIEMPOS_VB[a.t].simple ? "Simple" : "Compuesto", hint: "Los tiempos compuestos tienen dos palabras: el verbo haber + el participio (he cantado)." };
      case "conjugacion":
        return { ...base, instruction: `¿A qué conjugación pertenece «${a.forma}»?`, options: ["1.ª conjugación", "2.ª conjugación", "3.ª conjugación"], keepOrder: true, correct: NUM_CONJ_VB[conjVB(a.inf)], hint: "Busca su infinitivo: -ar → 1.ª, -er → 2.ª, -ir → 3.ª." };
      case "infinitivo":
        return { ...base, instruction: `¿A qué verbo (infinitivo) pertenece «${a.forma}»?`, options: opcionesVB(a.inf, [raizVB(a.inf) + "ar", raizVB(a.inf) + "er", raizVB(a.inf) + "ir", ...verbosNivelVB(nivel)], n), correct: a.inf, hint: "Quita la desinencia, quédate con la raíz y añade -ar, -er o -ir." };
      default: {
        const correct = capVB(describeVB(a));
        const otras = [...PERSONAS_VB.map((p) => capVB(describeVB({ ...a, p }))), ...tiemposNivelVB(nivel).filter((t) => t !== "imper").map((t) => capVB(describeVB({ ...a, t })))];
        return { ...base, instruction: `Analiza la forma verbal «${a.forma}».`, options: opcionesVB(correct, otras.filter((o) => !ANALISIS_VB[a.forma].some((x) => capVB(describeVB(x)) === o)), 4), correct, hint: "Di la persona y el número (¿quién?) y luego el tiempo y el modo (¿cuándo?, ¿real o deseo?)." };
      }
    }
  }
}

function genFormasVB(nivel) {
  const r = Math.random();
  const TODAS = ["Infinitivo", "Gerundio", "Participio", "Forma personal"];
  // ACS: tres opciones (la correcta y dos más), en el orden de siempre
  const opcs = (correct) => {
    if (nivel !== "acs") return TODAS;
    const otras = shuffle(TODAS.filter((x) => x !== correct)).slice(0, 2);
    return TODAS.filter((o) => o === correct || otras.includes(o));
  };
  const inf = pick(verbosNivelVB(nivel));
  if (nivel !== "acs" && r < 0.2) {
    const [w, tipo, de] = pick(NO_PERSONALES_VB);
    return { instruction: `¿Qué tipo de forma verbal es «${w}»?`, displayHTML: w, options: opcs(tipo), keepOrder: true, correct: tipo, hint: "Infinitivo: -ar, -er, -ir. Gerundio: -ando, -iendo. Participio: -ado, -ido (o formas especiales como roto, escrito, hecho).", explain: `«${w}» es el ${tipo.toLowerCase()} de «${de}». Es ${tipo === "Participio" ? "un participio irregular: no termina en -ado ni en -ido" : "un gerundio irregular"}.` };
  }
  if (r < 0.4) {
    const a = formaAlAzarVB(nivel);
    return { instruction: `¿Qué tipo de forma verbal es «${a.forma}»?`, displayHTML: a.forma, options: opcs("Forma personal"), keepOrder: true, correct: "Forma personal", hint: "Las formas personales dicen quién hace la acción: cambian con yo, tú, él...", explain: `«${a.forma}» es una forma personal: ${describeVB(a)}.${TIEMPOS_VB[a.t].simple ? "" : " Aunque lleva un participio, el verbo haber indica la persona."}` };
  }
  const tipo = pick(["Infinitivo", "Gerundio", "Participio"]);
  const w = tipo === "Infinitivo" ? inf : tipo === "Gerundio" ? gerundioVB(inf) : participioVB(inf);
  const exp = { Infinitivo: "termina en -ar, -er o -ir y nombra la acción", Gerundio: "termina en -ando o -iendo y expresa una acción en desarrollo", Participio: "termina en -ado o -ido y expresa una acción terminada" }[tipo];
  return { instruction: `¿Qué tipo de forma verbal es «${w}»?`, displayHTML: w, options: opcs(tipo), keepOrder: true, correct: tipo, hint: "Infinitivo: -ar, -er, -ir. Gerundio: -ando, -iendo. Participio: -ado, -ido.", explain: `«${w}» es un ${tipo.toLowerCase()}: ${exp}. No dice quién hace la acción, por eso es una forma no personal.` };
}

function genConjugarVB(nivel) {
  const a = formaAlAzarVB(nivel);
  // Pretérito imperfecto de subjuntivo: también vale la forma en -se (cantase)
  const alt = a.t === "simperf" ? a.forma.replace(/ra(s|mos|is|n)?$/, "se$1") : null;
  const distract = uniqVB([
    ...PERSONAS_VB.map((p) => conjugaVB(a.inf, a.t, p)),
    ...tiemposNivelVB(nivel).map((t) => conjugaVB(a.inf, t, a.p)),
  ].filter((x) => x && x !== a.forma));
  return {
    input: true,
    instruction: "Escribe la forma verbal:",
    displayHTML: `Conjuga <strong>${a.inf}</strong> en ${nombreTiempoVB(a.t)}, persona <strong>${PRONOMBRE_VB[a.p]}</strong>`,
    options: [a.forma, ...shuffle(distract).slice(0, nivel === "acs" ? 2 : 3)],
    correct: a.forma,
    accept: alt ? [alt] : [],
    hint: TIEMPOS_VB[a.t].simple ? `Raíz ${raizVB(a.inf)}- + la desinencia de ese tiempo. Ejemplo con cantar: ${conjugaVB("cantar", a.t, a.p)}.` : `Tiempo compuesto: verbo haber (${HABER_VB[TIEMPOS_VB[a.t].aux][PERSONAS_VB.indexOf(a.p)]}) + participio (${participioVB(a.inf)}).`,
    explain: explicaFormaVB(a.forma, a, nivel) + (alt ? ` También vale «${alt}».` : ""),
  };
}

function genRegularVB() {
  const [inf, prueba, reg] = pick(REGULARES_VB);
  return { instruction: `¿«${inf}» es un verbo regular o irregular?`, displayHTML: inf, options: ["Regular", "Irregular"], keepOrder: true, correct: reg ? "Regular" : "Irregular", hint: "Conjúgalo en presente (yo), pretérito perfecto simple (yo) y futuro (yo). Si la raíz cambia o las desinencias no son las de cantar, comer o vivir, es irregular.", explain: reg ? `Es regular: ${prueba}. La raíz no cambia y las desinencias son las del modelo.` : `Es irregular: ${prueba}.` };
}

function genCopulativoVB() {
  const [frase, cop, v, atributo] = pick(COPULATIVO_VB);
  return { instruction: `¿El verbo «${v}» es copulativo o predicativo en esta oración?`, displayHTML: frase.replace(new RegExp(`(^|\\s)(${v})(?=[\\s.])`, "i"), '$1<span class="target-word">$2</span>'), options: ["Copulativo", "Predicativo"], keepOrder: true, correct: cop ? "Copulativo" : "Predicativo", hint: "Copulativo: ser, estar o parecer + un atributo que dice cómo es o cómo está el sujeto (se puede cambiar por «lo»).", explain: cop ? `Es copulativo: une el sujeto con el atributo «${atributo}» (se puede decir «lo ${v}»).` : /^(es|está|están|estoy)$/.test(v) ? `Es predicativo: aunque es «${v.startsWith("es") && v.length <= 2 ? "ser" : "estar"}», aquí no lleva atributo, sino un lugar o un momento (dónde o cuándo).` : `Es predicativo: «${v}» expresa una acción con significado propio.` };
}

const GENERADORES_VB = { analiza: genAnalizaVB, formas: genFormasVB, conjugar: genConjugarVB, regular: genRegularVB, copulativo: genCopulativoVB };
const ACS_MODES_VB = ["analiza", "formas", "conjugar"];

const VERBO_DIFFICULTY_EXPLANATIONS = {
  acs: {
    badge: "ACS · 2 cursos de retraso",
    title: "Formas verbales, persona y tiempo en presente, pasado y futuro",
    text: "Para el alumnado con adaptación curricular significativa se trabaja con diez verbos regulares en presente, pretérito perfecto simple y futuro: persona y número, si habla del pasado, el presente o el futuro, el infinitivo, las formas no personales y conjugar, con tres opciones como máximo.",
    example: "«bailaré» → futuro, 1.ª persona del singular",
  },
  dislexia: {
    badge: "Dislexia",
    title: "Mismo nivel, lectura más cómoda",
    text: "Se mantiene el mismo contenido, con una tipografía más legible. En «Conjugar» un fallo solo de tilde se da por bueno, avisando de la tilde que falta.",
    example: "«canto» por «cantó» → se acepta y se avisa de la tilde",
  },
  tdah: {
    badge: "TDAH · Dificultades de atención",
    title: "Un solo tipo de pregunta cada vez",
    text: "Se practica sin el modo <strong>«Mezcla»</strong>, para no ir cambiando constantemente de tipo de pregunta y mantener mejor la atención.",
    example: "Solo preguntas de «Analizar» hasta que cambies de modo tú mismo",
  },
  discalculia: {
    badge: "Discalculia",
    title: "Mismo nivel que la clase",
    text: "La discalculia afecta al cálculo y al sentido del número, no a la lengua: aquí se practica el mismo contenido que el resto de la clase. Si además hay dificultades de lectura, usa la adaptación de dislexia.",
    example: "Mismas preguntas y mismos pasos que sin adaptación",
  },
  altas: {
    badge: "Altas capacidades",
    title: "Análisis completo y todos los tiempos",
    text: "Empieza en «Analizar» y pide el análisis completo (persona, número, tiempo y modo), con el condicional compuesto y el pretérito imperfecto de subjuntivo (cantara o cantase).",
    example: "«comiéramos» → 1.ª persona del plural del pretérito imperfecto de subjuntivo",
  },
  disgrafia: {
    badge: "Disgrafía",
    title: "Conjugar verbos también se responde eligiendo",
    text: "En el modo «Conjugar», en vez de escribir la forma verbal se elige entre varias opciones, para no depender de la escritura.",
    example: "Conjuga «cantar» en presente (yo) → elige entre canto / cantas / canté / cantaré",
  },
};

document.addEventListener("DOMContentLoaded", () => {
  initTabs();

  const restartCallbacks = [];
  const diff = initDifficultySelector("difficulty-select", (value) => {
    renderDifficultyBox("difficulty-box", value, VERBO_DIFFICULTY_EXPLANATIONS);
    restartCallbacks.forEach((fn) => fn());
  });
  renderDifficultyBox("difficulty-box", diff.get(), VERBO_DIFFICULTY_EXPLANATIONS);

  if (document.getElementById("vb-tabla")) initExplore();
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
// EXPLORA: conjugador con raíz y desinencia + analizador
// ============================================================
function chipsVB(cont, items, attr, onClick) {
  cont.innerHTML = items.map((t, i) => `<button type="button" class="syllable-chip" data-${attr}="${i}">${t}</button>`).join("");
  cont.querySelectorAll(`[data-${attr}]`).forEach((b) => b.addEventListener("click", () => onClick(Number(b.dataset[attr]))));
}
const selVB = (cont, attr, i) => cont.querySelectorAll(`[data-${attr}]`).forEach((b) => b.classList.toggle("selected", Number(b.dataset[attr]) === i));

function initExplore() {
  const VERBOS = ["cantar", "comer", "vivir", "estudiar", "aprender", "subir"];
  const TIEMPOS = Object.keys(TIEMPOS_VB);
  const cv = document.getElementById("vb-verbo");
  const ct = document.getElementById("vb-tiempo");
  let vi = 0;
  let ti = 0;
  const render = () => {
    const inf = VERBOS[vi];
    const t = TIEMPOS[ti];
    selVB(cv, "v", vi);
    selVB(ct, "t", ti);
    const filas = PERSONAS_VB.map((p) => {
      const f = conjugaVB(inf, t, p);
      if (!f) return "";
      const html = TIEMPOS_VB[t].simple
        ? `<span class="vb-raiz">${raizVB(inf)}</span><span class="vb-desin">${f.slice(raizVB(inf).length)}</span>`
        : `<span class="vb-desin">${f.split(" ")[0]}</span> <span class="vb-raiz">${f.split(" ")[1]}</span>`;
      return `<tr><td>${PRONOMBRE_VB[p]}</td><td>${html}</td></tr>`;
    }).join("");
    const T = TIEMPOS_VB[t];
    document.getElementById("vb-tabla").innerHTML = `<p><strong>${capVB(nombreTiempoVB(t))}</strong> · ${t === "imper" ? "modo imperativo: <span class=\"vb-raiz\">raíz</span> + <span class=\"vb-desin\">desinencia</span>" : T.simple ? "tiempo simple: <span class=\"vb-raiz\">raíz</span> + <span class=\"vb-desin\">desinencia</span>" : "tiempo compuesto: <span class=\"vb-desin\">haber</span> + <span class=\"vb-raiz\">participio</span>"}${t === "imper" ? " · solo tiene formas para tú y vosotros" : ""}</p><table class="rules-table">${filas}</table>`;
  };
  chipsVB(cv, VERBOS, "v", (i) => { vi = i; render(); });
  chipsVB(ct, TIEMPOS.map((t) => capVB(nombreTiempoVB(t))), "t", (i) => { ti = i; render(); });
  render();

  const inp = document.getElementById("vb-analiza-input");
  const out = document.getElementById("vb-analiza");
  const analiza = () => {
    const f = inp.value.trim().toLowerCase().replace(/\s+/g, " ");
    if (!f) return;
    const res = ANALISIS_VB[f];
    if (res) out.innerHTML = explicaFormaVB(f, res[0]);
    else if (Object.keys(ANALISIS_VB).some((k) => sinTildeVB(k) === sinTildeVB(f))) out.innerHTML = `Revisa la tilde: ${Object.keys(ANALISIS_VB).filter((k) => sinTildeVB(k) === sinTildeVB(f)).map((k) => `«${k}»`).join(" o ")}.`;
    else out.innerHTML = `No encuentro «${f}». Prueba con una forma de estos verbos: ${VERBOS_VB.slice(0, 8).join(", ")}...`;
  };
  document.getElementById("vb-analiza-btn").addEventListener("click", analiza);
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") analiza(); });
}

// ============================================================
// PRÁCTICA
// ============================================================
function initGame(diff, registerRestart) {
  const els = {
    card: document.getElementById("practica-verbo"),
    modeBtns: document.querySelectorAll("#mode-picker [data-mode]"),
    instructions: document.getElementById("instructions"),
    wordDisplay: document.getElementById("word-display"),
    answerButtons: document.getElementById("answer-buttons"),
    inputRow: document.getElementById("conjugar-input-row"),
    input: document.getElementById("conjugar-input"),
    checkBtn: document.getElementById("conjugar-check-btn"),
    feedback: document.getElementById("feedback"),
    nextBtn: document.getElementById("next-word"),
    hintBtn: document.getElementById("hint-btn"),
    hintBox: document.getElementById("hint-box"),
    scoreOk: document.getElementById("score-ok"),
    scoreKo: document.getElementById("score-ko"),
  };

  let scoreOk = 0;
  let scoreKo = 0;
  let mode = "analiza";
  let current;
  let answered = false;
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
      b.disabled = (acs && m !== "mezcla" && !ACS_MODES_VB.includes(m)) || (m === "mezcla" && diff.is("tdah"));
    });
    if (acs && mode !== "mezcla" && !ACS_MODES_VB.includes(mode)) setActiveMode("analiza");
    else if (diff.is("altas")) setActiveMode("analiza");
    else if (diff.is("tdah") && mode === "mezcla") setActiveMode("analiza");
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
      const m = mode === "mezcla" ? pick(diff.is("acs") ? ACS_MODES_VB : Object.keys(GENERADORES_VB)) : mode;
      q = GENERADORES_VB[m](nivel());
      tries++;
    } while (q.displayHTML + q.correct === lastKey && tries < 10);
    lastKey = q.displayHTML + q.correct;
    return q;
  }

  function startRound() {
    current = pickQuestion();
    answered = false;
    const escribir = current.input && !diff.is("disgrafia");
    els.instructions.textContent = current.input && !escribir ? "Elige la forma verbal correcta:" : current.instruction;
    els.wordDisplay.innerHTML = current.displayHTML;

    els.feedback.classList.remove("show", "ok", "ko");
    els.feedback.innerHTML = "";
    els.nextBtn.style.display = "none";
    els.hintBox.classList.remove("show");
    els.hintBox.innerHTML = "";
    els.hintBtn.disabled = false;

    els.answerButtons.innerHTML = "";
    els.answerButtons.style.display = escribir ? "none" : "";
    els.inputRow.style.display = escribir ? "" : "none";
    if (escribir) {
      els.input.value = "";
      els.input.disabled = false;
      els.checkBtn.disabled = false;
      els.input.classList.remove("correct", "incorrect");
      els.input.focus();
      return;
    }
    (current.keepOrder ? current.options : shuffle(current.options)).forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "syllable-chip";
      btn.textContent = opt;
      btn.addEventListener("click", () => chooseAnswer(opt, btn));
      els.answerButtons.appendChild(btn);
    });
  }

  function finish(isCorrect, titulo, extra) {
    answered = true;
    if (isCorrect) scoreOk++;
    else scoreKo++;
    AppProgress.record("verbo", isCorrect);
    els.scoreOk.textContent = scoreOk;
    els.scoreKo.textContent = scoreKo;
    els.hintBtn.disabled = true;
    els.feedback.classList.add("show", isCorrect ? "ok" : "ko");
    els.feedback.innerHTML = `<p class="feedback-title">${titulo}</p><p>${extra ? extra + " " : ""}${current.explain}</p>`;
    els.nextBtn.style.display = "";
  }

  function chooseAnswer(chosen, btn) {
    const correct = current.correct;
    const isCorrect = chosen === correct;
    els.answerButtons.querySelectorAll(".syllable-chip").forEach((b) => {
      b.disabled = true;
      if (b.textContent === correct) b.classList.add("correct");
      else if (b === btn && !isCorrect) b.classList.add("incorrect");
    });
    finish(isCorrect, isCorrect ? "Correcto" : `No era esa: es «${correct}»`);
  }

  function checkInput() {
    if (answered) return;
    const v = els.input.value.trim().toLowerCase().replace(/\s+/g, " ");
    if (!v) return;
    const validas = [current.correct, ...(current.accept || [])];
    const exacta = validas.includes(v);
    const soloTilde = !exacta && validas.some((x) => sinTildeVB(x) === sinTildeVB(v));
    const isCorrect = exacta || (soloTilde && diff.is("dislexia"));
    els.input.disabled = true;
    els.checkBtn.disabled = true;
    els.input.classList.add(isCorrect ? "correct" : "incorrect");
    const titulo = exacta ? "Correcto" : soloTilde ? (isCorrect ? `Casi perfecto: se escribe «${current.correct}»` : `Cuidado con la tilde: se escribe «${current.correct}»`) : `No es correcto: es «${current.correct}»`;
    const extra = soloTilde ? "La tilde cambia la palabra (canto/cantó, cantara/cantará), por eso cuenta." : "";
    finish(isCorrect, titulo, extra);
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
  els.checkBtn.addEventListener("click", checkInput);
  els.input.addEventListener("keydown", (e) => { if (e.key === "Enter") checkInput(); });
  els.nextBtn.addEventListener("click", startRound);

  applyDifficultyUI();
  startRound();
}

// ---------------- Ficha ----------------
// Recorrido fijo y variado por verbos, tiempos y personas (sin formas ambiguas)
function muestraVB(nivel, n) {
  const out = [];
  const verbos = verbosNivelVB(nivel);
  const tiempos = tiemposNivelVB(nivel);
  for (let k = 0; out.length < n && k < 400; k++) {
    const inf = verbos[(k * 7) % verbos.length];
    const t = tiempos[(k * 5) % tiempos.length];
    const p = PERSONAS_VB[(k * 11) % 6];
    const f = conjugaVB(inf, t, p);
    if (f && ANALISIS_VB[f].filter((x) => x.inf === inf).length === 1 && !out.some((o) => o.forma === f)) out.push({ inf, t, p, forma: f });
  }
  return out;
}
function fichaAnalizaVB(nivel) {
  return muestraVB(nivel, 24).map((a) => nivel === "acs"
    ? { pregunta: `¿En qué persona y número está «${a.forma}»? ¿Habla del pasado, del presente o del futuro?`, respuesta: `${capVB(PERSONA_NOMBRE_VB[a.p])}; ${TIEMPOS_VB[a.t].momento.toLowerCase()} (verbo ${a.inf}).`, opciones: ["Pasado", "Presente", "Futuro", "Singular", "Plural"] }
    : { pregunta: `Analiza la forma verbal «${a.forma}»: persona, número, tiempo, modo e infinitivo.`, respuesta: explicaFormaVB(a.forma, a, nivel), opciones: [capVB(describeVB(a)), capVB(describeVB({ ...a, p: a.p === "1s" ? "3p" : "1s" })), capVB(describeVB({ ...a, t: a.t === "presente" ? "futuro" : "presente" }))] });
}
function fichaConjugarVB(nivel) {
  return muestraVB(nivel, 30).slice(6).map((a) => ({
    pregunta: `Conjuga el verbo ${a.inf} en ${nombreTiempoVB(a.t)}, persona ${PRONOMBRE_VB[a.p]}: ________`,
    respuesta: `${a.forma}.`,
    opciones: uniqVB([a.forma, ...PERSONAS_VB.map((p) => conjugaVB(a.inf, a.t, p)).filter(Boolean)]).slice(0, 4),
  }));
}
function fichaFormasVB(nivel) {
  const verbos = verbosNivelVB(nivel).slice(0, 8);
  const items = verbos.map((inf, i) => [[inf, "Infinitivo"], [gerundioVB(inf), "Gerundio"], [participioVB(inf), "Participio"]][i % 3]);
  const todos = [...items, ...muestraVB(nivel, 4).map((a) => [a.forma, "Forma personal"]), ...(nivel === "acs" ? [] : NO_PERSONALES_VB.map(([w, t]) => [w, t]))];
  return todos.map(([w, t]) => ({ pregunta: `¿Qué tipo de forma verbal es «${w}»? (infinitivo, gerundio, participio o forma personal)`, respuesta: `${t}.`, opciones: ["Infinitivo", "Gerundio", "Participio", "Forma personal"] }));
}
const fichaModoVB = (pool) => ({ pool, field: "respuesta", question: (e) => e.pregunta, selfContained: true, answerFn: (e) => e.respuesta, optionsFn: (e) => e.opciones });

registerLenguaFicha("verbo", {
  label: "El verbo",
  resumen: "El verbo expresa acciones, estados o procesos. Tiene raíz y desinencia, y la desinencia indica persona, número, tiempo y modo (indicativo, subjuntivo o imperativo). Los tiempos compuestos se forman con haber + participio.",
  easyMode: "acs",
  altasMode: "altas",
  defaultMode: ["formas", "analiza", "conjugar"],
  porCurso: { 6: ["analiza", "conjugar", "regular", "copulativo"] },
  pools: {
    acs: fichaModoVB([...fichaFormasVB("acs"), ...fichaAnalizaVB("acs"), ...fichaConjugarVB("acs")]),
    formas: fichaModoVB(fichaFormasVB("normal")),
    analiza: fichaModoVB(fichaAnalizaVB("normal")),
    conjugar: fichaModoVB(fichaConjugarVB("normal")),
    regular: fichaModoVB(REGULARES_VB.map(([inf, prueba, reg]) => ({ pregunta: `¿«${inf}» es un verbo regular o irregular? Demuéstralo conjugándolo.`, respuesta: `${reg ? "Regular" : "Irregular"}: ${prueba}.`, opciones: ["Regular", "Irregular"] }))),
    copulativo: fichaModoVB(COPULATIVO_VB.map(([frase, cop, v, atr]) => ({ pregunta: `En «${frase}», ¿el verbo «${v}» es copulativo o predicativo?`, respuesta: cop ? `Copulativo: lleva el atributo «${atr}».` : "Predicativo: no lleva atributo.", opciones: ["Copulativo", "Predicativo"] }))),
    altas: fichaModoVB([...fichaAnalizaVB("altas"), ...fichaConjugarVB("altas").slice(0, 10)]),
  },
});

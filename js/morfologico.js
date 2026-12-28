// ============================================================
// Análisis morfológico: banco de frases + lógica del quiz
// ============================================================

// ------------------------------------------------------------
// Frases etiquetadas palabra a palabra: palabra[ETIQUETA].
// Varias palabras que forman un solo verbo se unen con _ (he_hecho).
//   S.género.número[.prop|.abs|.col]     sustantivo (m/f, s/p)
//   A.género.número[.comp|.sup]          adjetivo (grado positivo si no se indica)
//   D.tipo.género.número                 determinante: art (artículo determinado),
//                                        arti (indeterminado), dem, pos, num, ind, int, exc
//   Pr.per.persona.número | Pr.tipo[.g.n] pronombre: per, dem, ind
//   V.infinitivo.personaNúmero.tiempo.modo
//   R.tipo                               adverbio
//   P preposición · C conjunción · I interjección
// ------------------------------------------------------------
const FRASES_MF = [
  "El[D.art.m.s] perro[S.m.s] pequeño[A.m.s] corre[V.correr.3s.pres.ind] deprisa[R.modo] por[P] el[D.art.m.s] parque[S.m.s].",
  "Mi[D.pos.f.s] hermana[S.f.s] Lucía[S.f.s.prop] estudia[V.estudiar.3s.pres.ind] mucho[R.cantidad] todos[D.ind.m.p] los[D.art.m.p] días[S.m.p].",
  "Ellos[Pr.per.3.p] nunca[R.negacion] llegan[V.llegar.3p.pres.ind] tarde[R.tiempo] a[P] clase[S.f.s].",
  "Aquella[D.dem.f.s] casa[S.f.s] azul[A.f.s] es[V.ser.3s.pres.ind] muy[R.cantidad] antigua[A.f.s].",
  "Nosotros[Pr.per.1.p] compraremos[V.comprar.1p.fut.ind] pan[S.m.s] y[C] leche[S.f.s] en[P] la[D.art.f.s] tienda[S.f.s].",
  "Este[D.dem.m.s] libro[S.m.s] es[V.ser.3s.pres.ind] interesante[A.m.s] pero[C] muy[R.cantidad] largo[A.m.s].",
  "Alguien[Pr.ind] dejó[V.dejar.3s.ppsimple.ind] su[D.pos.f.s] mochila[S.f.s] aquí[R.lugar].",
  "Los[D.art.m.p] alumnos[S.m.p] trabajan[V.trabajar.3p.pres.ind] bien[R.modo] en[P] equipo[S.m.s.col].",
  "Mañana[R.tiempo] iremos[V.ir.1p.fut.ind] a[P] la[D.art.f.s] playa[S.f.s] si[C] no[R.negacion] llueve[V.llover.3s.pres.ind].",
  "Aquel[D.dem.m.s] señor[S.m.s] amable[A.m.s] nos[Pr.per.1.p] ayudó[V.ayudar.3s.ppsimple.ind] mucho[R.cantidad].",
  "¡Ay[I]! Me[Pr.per.1.s] he_hecho[V.hacer.1s.ppcomp.ind] daño[S.m.s] en[P] la[D.art.f.s] rodilla[S.f.s].",
  "Tres[D.num.m.p] gatos[S.m.p] negros[A.m.p] dormían[V.dormir.3p.pimp.ind] tranquilamente[R.modo] sobre[P] el[D.art.m.s] sofá[S.m.s].",
  "Quizás[R.duda] Marta[S.f.s.prop] venga[V.venir.3s.pres.sub] conmigo[Pr.per.1.s] mañana[R.tiempo].",
  "Vosotros[Pr.per.2.p] cantáis[V.cantar.2p.pres.ind] muy[R.cantidad] bien[R.modo].",
  "El[D.art.m.s] rebaño[S.m.s.col] de[P] ovejas[S.f.p] bajaba[V.bajar.3s.pimp.ind] lentamente[R.modo] por[P] la[D.art.f.s] montaña[S.f.s].",
  "Sus[D.pos.m.p] abuelos[S.m.p] vivían[V.vivir.3p.pimp.ind] cerca[R.lugar] de[P] un[D.arti.m.s] río[S.m.s].",
  "La[D.art.f.s] alegría[S.f.s.abs] de[P] los[D.art.m.p] niños[S.m.p] llenaba[V.llenar.3s.pimp.ind] la[D.art.f.s] sala[S.f.s].",
  "Yo[Pr.per.1.s] leeré[V.leer.1s.fut.ind] dos[D.num.m.p] cuentos[S.m.p] esta[D.dem.f.s] noche[S.f.s].",
  "¿Qué[D.int.f.s] película[S.f.s] veremos[V.ver.1p.fut.ind] hoy[R.tiempo]?",
  "Tú[Pr.per.2.s] siempre[R.tiempo] llevas[V.llevar.2s.pres.ind] una[D.arti.f.s] bufanda[S.f.s] roja[A.f.s].",
  "Los[D.art.m.p] bomberos[S.m.p] apagaron[V.apagar.3p.ppsimple.ind] el[D.art.m.s] fuego[S.m.s] rápidamente[R.modo].",
  "Algunos[D.ind.m.p] árboles[S.m.p] pierden[V.perder.3p.pres.ind] sus[D.pos.f.p] hojas[S.f.p] en[P] otoño[S.m.s].",
  "Este[D.dem.m.s] pastel[S.m.s] está[V.estar.3s.pres.ind] buenísimo[A.m.s.sup].",
  "Mi[D.pos.f.s] clase[S.f.s] es[V.ser.3s.pres.ind] tan[R.cantidad] grande[A.f.s.comp] como[C] el[D.art.m.s] gimnasio[S.m.s].",
  "Ellas[Pr.per.3.p] habían_terminado[V.terminar.3p.pplus.ind] los[D.art.m.p] deberes[S.m.p] antes[R.tiempo].",
  "Granada[S.f.s.prop] tiene[V.tener.3s.pres.ind] una[D.arti.f.s] catedral[S.f.s] preciosa[A.f.s].",
  "¡Hola[I]! ¿Vienes[V.venir.2s.pres.ind] con[P] nosotras[Pr.per.1.p]?",
  "Ese[D.dem.m.s] niño[S.m.s] come[V.comer.3s.pres.ind] fruta[S.f.s] o[C] yogur[S.m.s] cada[D.ind.f.s] tarde[S.f.s].",
  "Escribid[V.escribir.2p.pres.imp] vuestro[D.pos.m.s] nombre[S.m.s] en[P] la[D.art.f.s] hoja[S.f.s].",
  "Aquellos[Pr.dem.m.p] son[V.ser.3p.pres.ind] mis[D.pos.m.p] primos[S.m.p].",
  "La[D.art.f.s] profesora[S.f.s] explicaría[V.explicar.3s.cond.ind] el[D.art.m.s] tema[S.m.s] otra[D.ind.f.s] vez[S.f.s].",
  "El[D.art.m.s] primer[D.num.m.s] corredor[S.m.s] llegó[V.llegar.3s.ppsimple.ind] muy[R.cantidad] cansado[A.m.s].",
  "Hemos_visitado[V.visitar.1p.ppcomp.ind] un[D.arti.m.s] museo[S.m.s] enorme[A.m.s] con[P] nuestra[D.pos.f.s] familia[S.f.s.col].",
  "¡Qué[D.exc.m.s] frío[S.m.s] hace[V.hacer.3s.pres.ind] hoy[R.tiempo]!",
  "Ella[Pr.per.3.s] también[R.afirmacion] dibuja[V.dibujar.3s.pres.ind] paisajes[S.m.p] preciosos[A.m.p].",
  "Nadie[Pr.ind] encontró[V.encontrar.3s.ppsimple.ind] las[D.art.f.p] llaves[S.f.p] perdidas[A.f.p].",
];

// ------------------------------------------------------------
// Nombres de categorías y rasgos
// ------------------------------------------------------------
const CATS_MF = {
  S: { nombre: "sustantivo", art: "un sustantivo", que: "nombra personas, animales, cosas, lugares o ideas", truco: "Puedes ponerle delante el, la, un o una (el perro, la alegría) y nombra algo." },
  A: { nombre: "adjetivo", art: "un adjetivo", que: "dice cómo es el sustantivo al que acompaña y concuerda con él en género y número", truco: "Dice cómo es algo y admite muy delante: muy pequeño, muy azul." },
  D: { nombre: "determinante", art: "un determinante", que: "va delante del sustantivo y lo presenta o lo concreta", truco: "Va justo delante de un sustantivo y lo presenta: el, este, mi, dos, algunos." },
  Pr: { nombre: "pronombre", art: "un pronombre", que: "ocupa el lugar de un sustantivo que ya conocemos o que no hace falta nombrar", truco: "Ocupa el lugar de un sustantivo y no lleva ningún sustantivo detrás." },
  V: { nombre: "verbo", art: "un verbo", que: "expresa una acción, un estado o un proceso y cambia según la persona y el tiempo", truco: "Cambia si dices yo, tú, él (corro, corres, corre) o ayer, hoy, mañana." },
  R: { nombre: "adverbio", art: "un adverbio", que: "dice cómo, cuándo, dónde o cuánto, y nunca cambia de forma", truco: "No cambia nunca de forma y responde a ¿cómo?, ¿cuándo?, ¿dónde? o ¿cuánto?" },
  P: { nombre: "preposición", art: "una preposición", que: "une palabras y no cambia de forma", truco: "Es una de la lista: a, ante, bajo, con, contra, de, desde, durante, en, entre, hacia, hasta, mediante, para, por, según, sin, sobre, tras." },
  C: { nombre: "conjunción", art: "una conjunción", que: "une palabras u oraciones", truco: "Une dos palabras o dos ideas: y, e, ni, o, u, pero, si, porque, como, aunque." },
  I: { nombre: "interjección", art: "una interjección", que: "expresa una emoción o sirve para llamar o saludar, y suele ir entre signos de exclamación", truco: "Expresa una emoción o un saludo y suele ir sola entre ¡ !: ¡ay!, ¡hola!, ¡uf!" },
};
const ORDEN_CATS_MF = ["S", "A", "D", "Pr", "V", "R", "P", "C", "I"];
const CATS_ACS_MF = ["S", "A", "V"];

const GEN_MF = { m: "masculino", f: "femenino" };
const NUM_MF = { s: "singular", p: "plural" };
const DET_MF = { art: "artículo", arti: "artículo", dem: "demostrativo", pos: "posesivo", num: "numeral", ind: "indefinido", int: "interrogativo", exc: "exclamativo" };
const PRON_MF = { per: "personal", dem: "demostrativo", ind: "indefinido" };
const ADV_MF = { lugar: "lugar", tiempo: "tiempo", modo: "modo", cantidad: "cantidad", afirmacion: "afirmación", negacion: "negación", duda: "duda" };
const TIEMPOS_MF = { pres: "presente", ppsimple: "pretérito perfecto simple", pimp: "pretérito imperfecto", fut: "futuro simple", cond: "condicional simple", ppcomp: "pretérito perfecto compuesto", pplus: "pretérito pluscuamperfecto" };
const TIEMPOS_NORMAL_MF = ["pres", "ppsimple", "pimp", "fut", "cond", "ppcomp"];
const MODOS_MF = { ind: "indicativo", sub: "subjuntivo", imp: "imperativo" };
const GRADOS_MF = { pos: "positivo", comp: "comparativo", sup: "superlativo" };
const PN_MF = ["1s", "2s", "3s", "1p", "2p", "3p"];
const NIVELES_MF = { acs: "acs", normal: "normal", altas: "altas" };

// Palabras que tienen la misma forma en masculino y en femenino (mi casa,
// mi perro; casa azul, coche azul): no se pregunta su género.
const INV_GENERO_MF = ["mi", "tu", "su", "mis", "tus", "sus", "cada", "qué", "dos", "tres", "azul", "amable", "interesante", "grande", "enorme"];

const personaTxt = (pn) => `${pn[0]}ª persona del ${NUM_MF[pn[1]]}`;
const conjugacionDe = (inf) => (/ar$/.test(inf) ? "1ª" : /er$/.test(inf) ? "2ª" : "3ª");
const mayusMF = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// ------------------------------------------------------------
// Lectura de las etiquetas
// ------------------------------------------------------------
function etiquetaMF(tag) {
  const p = tag.split(".");
  const t = { cat: p[0] };
  if (t.cat === "S") {
    Object.assign(t, { g: p[1], n: p[2], prop: p.includes("prop"), abs: p.includes("abs"), col: p.includes("col") });
  } else if (t.cat === "A") {
    Object.assign(t, { g: p[1], n: p[2], grado: p.includes("sup") ? "sup" : p.includes("comp") ? "comp" : "pos" });
  } else if (t.cat === "D") {
    Object.assign(t, { tipo: p[1], g: p[2], n: p[3] });
  } else if (t.cat === "Pr") {
    t.tipo = p[1];
    if (t.tipo === "per") Object.assign(t, { pn: p[2] + p[3] });
    else if (p[2]) Object.assign(t, { g: p[2], n: p[3] });
  } else if (t.cat === "V") {
    Object.assign(t, { inf: p[1], pn: p[2], tiempo: p[3], modo: p[4] });
  } else if (t.cat === "R") {
    t.tipo = p[1];
  }
  return t;
}

function parseFraseMF(str) {
  const tokens = str.split(" ").map((raw) => {
    const m = raw.match(/^([¡¿«]*)([^[\s]+)\[([^\]]+)\](.*)$/);
    if (!m) return { pre: "", word: raw, post: "", cat: null };
    const word = m[2].replace(/_/g, " ");
    return { pre: m[1], word, post: m[4], ...etiquetaMF(m[3]), inv: INV_GENERO_MF.includes(word.toLowerCase()) };
  });
  const texto = tokens.map((t) => t.pre + t.word + t.post).join(" ");
  tokens.forEach((t, i) => { t.i = i; t.frase = texto; });
  return { texto, tokens };
}

const BANCO_MF = FRASES_MF.map(parseFraseMF);
const TOKENS_MF = BANCO_MF.flatMap((f) => f.tokens.map((t) => Object.assign(t, { tokens: f.tokens }))).filter((t) => t.cat);

// Rasgos que solo se trabajan con altas capacidades.
function esAltasMF(t) {
  if (t.cat === "S") return t.abs || t.col;
  if (t.cat === "A") return t.grado !== "pos";
  if (t.cat === "D") return t.tipo === "int" || t.tipo === "exc";
  if (t.cat === "V") return t.modo !== "ind" || !TIEMPOS_NORMAL_MF.includes(t.tiempo);
  return false;
}

// ------------------------------------------------------------
// Análisis morfológico de una palabra (texto)
// ------------------------------------------------------------
function analisisMF(t, completo) {
  const gn = !t.g ? "" : t.inv ? `, ${NUM_MF[t.n]} (igual en masculino y femenino)` : `, ${GEN_MF[t.g]}, ${NUM_MF[t.n]}`;
  switch (t.cat) {
    case "S": {
      if (t.prop) return `sustantivo propio${gn}`;
      const clase = completo ? `, ${t.abs ? "abstracto" : "concreto"}, ${t.col ? "colectivo" : "individual"}` : "";
      return `sustantivo común${clase}${gn}`;
    }
    case "A":
      return `adjetivo${gn}${completo ? `, grado ${GRADOS_MF[t.grado]}` : ""}`;
    case "D": {
      const tipo = t.tipo === "art" ? "artículo determinado" : t.tipo === "arti" ? "artículo indeterminado" : DET_MF[t.tipo];
      return `determinante ${completo ? tipo : DET_MF[t.tipo]}${gn}`;
    }
    case "Pr":
      return t.tipo === "per" ? `pronombre personal, ${personaTxt(t.pn)}` : `pronombre ${PRON_MF[t.tipo]}${gn}`;
    case "V": {
      const tm = t.modo === "imp" ? "modo imperativo" : `${TIEMPOS_MF[t.tiempo]} de ${MODOS_MF[t.modo]}`;
      return `verbo ${t.inf}, ${personaTxt(t.pn)}, ${tm}, ${conjugacionDe(t.inf)} conjugación`;
    }
    case "R":
      return `adverbio de ${ADV_MF[t.tipo]}`;
    default:
      return CATS_MF[t.cat].nombre;
  }
}

// Variantes erróneas de un análisis: cambia un solo rasgo cada vez.
function variantesMF(t, completo) {
  const v = [];
  const con = (cambios) => v.push(Object.assign({}, t, cambios));
  const otroG = t.g === "m" ? "f" : "m";
  const otroN = t.n === "s" ? "p" : "s";
  if (t.g && !t.inv) { con({ g: otroG }); con({ g: otroG, n: otroN }); }
  if (t.g) con({ n: otroN });
  if (t.cat === "S") {
    con({ prop: !t.prop });
    if (completo && !t.prop) { con({ abs: !t.abs }); con({ col: !t.col }); }
  }
  if (t.cat === "A") {
    if (completo) Object.keys(GRADOS_MF).filter((x) => x !== t.grado).forEach((grado) => con({ grado }));
    con({ cat: "D", tipo: "ind" });
    con({ cat: "R", tipo: "modo" });
  }
  if (t.cat === "D") {
    ["art", "dem", "pos", "num", "ind"].filter((x) => DET_MF[x] !== DET_MF[t.tipo]).forEach((tipo) => con({ tipo }));
    if (t.tipo === "dem" || t.tipo === "ind") con({ cat: "Pr" });
  }
  if (t.cat === "Pr") {
    if (t.tipo === "per") PN_MF.filter((x) => x !== t.pn).forEach((pn) => con({ pn }));
    else { con({ cat: "D" }); con({ cat: "Pr", tipo: "per", pn: "3s", g: null }); con({ tipo: t.tipo === "dem" ? "ind" : "dem" }); }
  }
  if (t.cat === "V") {
    PN_MF.filter((x) => x !== t.pn).forEach((pn) => con({ pn }));
    if (t.modo === "ind") TIEMPOS_NORMAL_MF.filter((x) => x !== t.tiempo).forEach((tiempo) => con({ tiempo }));
    if (completo && t.modo !== "imp") con({ modo: t.modo === "ind" ? "sub" : "ind" });
  }
  if (t.cat === "R") Object.keys(ADV_MF).filter((x) => x !== t.tipo).forEach((tipo) => con({ tipo }));
  const bien = analisisMF(t, completo);
  return [...new Set(v.map((x) => analisisMF(x, completo)))].filter((s) => s !== bien);
}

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

// La frase con la palabra resaltada (HTML) o entre comillas (texto).
function fraseConMarcaMF(t) {
  return t.tokens.map((x) => (x.i === t.i ? `${x.pre}<span class="target-word">${x.word}</span>${x.post}` : x.pre + x.word + x.post)).join(" ");
}

function tokensMF(nivel, filtro) {
  return TOKENS_MF.filter((t) => (nivel === "altas" || !esAltasMF(t)) && (nivel !== "acs" || CATS_ACS_MF.includes(t.cat)) && (!filtro || filtro(t)));
}

const PISTA_CATEGORIA_MF = "Hazte estas preguntas: ¿nombra algo? (sustantivo) ¿Dice cómo es algo? (adjetivo) ¿Va justo delante de un sustantivo? (determinante) ¿Ocupa el lugar de un sustantivo? (pronombre) ¿Cambia con yo, tú, él? (verbo) ¿Dice cómo, cuándo, dónde o cuánto y no cambia? (adverbio)";

function razonMF(t) {
  return `«${t.word}» es ${CATS_MF[t.cat].art}: ${CATS_MF[t.cat].que}.`;
}

// ------------------------------------------------------------
// Generadores de preguntas
// ------------------------------------------------------------
function genCategoriaMF(nivel) {
  const t = pick(tokensMF(nivel));
  const cats = nivel === "acs" ? CATS_ACS_MF : ORDEN_CATS_MF;
  return {
    instruction: "¿Qué clase de palabra es la palabra resaltada?",
    displayHTML: fraseConMarcaMF(t),
    options: cats.map((c) => mayusMF(CATS_MF[c].nombre)),
    keepOrder: true,
    correct: mayusMF(CATS_MF[t.cat].nombre),
    hint: nivel === "acs" ? "¿Nombra algo? Es sustantivo. ¿Dice cómo es? Es adjetivo. ¿Es una acción y cambia con yo, tú, él? Es verbo." : PISTA_CATEGORIA_MF,
    explain: `${razonMF(t)} Truco: ${CATS_MF[t.cat].truco}`,
  };
}

function preguntaRasgo(t, instruction, options, correct, hint, explain, keepOrder = true) {
  return { instruction, displayHTML: fraseConMarcaMF(t), options, keepOrder, correct, hint, explain };
}

const OPC_GN_MF = ["masculino singular", "masculino plural", "femenino singular", "femenino plural"];

function genRasgoMF(nivel) {
  if (nivel === "acs") {
    const t = pick(tokensMF(nivel, (x) => x.cat === "S" && !x.prop));
    return preguntaRasgo(t, `¿Qué género y número tiene el sustantivo «${t.word}»?`, OPC_GN_MF, `${GEN_MF[t.g]} ${NUM_MF[t.n]}`,
      "Ponle delante el, la, los o las: el es masculino singular, la femenino singular, los masculino plural y las femenino plural.",
      `«${t.word}» es ${GEN_MF[t.g]} ${NUM_MF[t.n]}: se dice «${{ ms: "el", fs: "la", mp: "los", fp: "las" }[t.g + t.n]} ${t.word}».`);
  }
  const t = pick(tokensMF(nivel, (x) => ["S", "A", "D", "Pr", "R"].includes(x.cat) && (x.cat !== "Pr" || x.tipo === "per") && (x.cat !== "A" || !x.inv || nivel === "altas")));
  const preguntas = [];
  if (t.g && !t.inv) preguntas.push(() => preguntaRasgo(t, `¿Qué género y número tiene «${t.word}»?`, OPC_GN_MF, `${GEN_MF[t.g]} ${NUM_MF[t.n]}`,
    t.cat === "S" ? "Ponle delante el, la, los o las." : "Fíjate en el sustantivo al que acompaña: tiene su mismo género y número.",
    `«${t.word}» es ${GEN_MF[t.g]} ${NUM_MF[t.n]}${t.cat === "S" ? "" : ", como el sustantivo al que acompaña"}.`));
  if (t.cat === "S") {
    preguntas.push(() => preguntaRasgo(t, `¿«${t.word}» es un sustantivo común o propio?`, ["común", "propio"], t.prop ? "propio" : "común",
      "Los propios son nombres de una persona, un animal o un lugar concretos y se escriben con mayúscula.",
      t.prop ? `«${t.word}» es propio: es el nombre de una persona o un lugar concretos y va con mayúscula.` : `«${t.word}» es común: nombra a cualquier ser o cosa de su clase, no a uno con nombre propio.`));
    if (nivel === "altas" && !t.prop) {
      preguntas.push(() => preguntaRasgo(t, `¿«${t.word}» es un sustantivo concreto o abstracto?`, ["concreto", "abstracto"], t.abs ? "abstracto" : "concreto",
        "Los concretos se pueden ver o tocar; los abstractos nombran ideas o sentimientos.",
        t.abs ? `«${t.word}» es abstracto: nombra algo que no se puede ver ni tocar.` : `«${t.word}» es concreto: nombra algo que se puede percibir con los sentidos.`));
      preguntas.push(() => preguntaRasgo(t, `¿«${t.word}» es un sustantivo individual o colectivo?`, ["individual", "colectivo"], t.col ? "colectivo" : "individual",
        "Los colectivos nombran, en singular, un conjunto de seres: rebaño, equipo, familia.",
        t.col ? `«${t.word}» es colectivo: en singular nombra un grupo.` : `«${t.word}» es individual: nombra un solo ser o cosa.`));
    }
  }
  if (t.cat === "A" && nivel === "altas") {
    preguntas.push(() => preguntaRasgo(t, `¿En qué grado está el adjetivo «${t.word}»?`, ["positivo", "comparativo", "superlativo"], GRADOS_MF[t.grado],
      "Positivo: dice la cualidad sin más (grande). Comparativo: compara (tan grande como, más grande que). Superlativo: en el grado más alto (grandísimo, muy grande).",
      { pos: `«${t.word}» está en grado positivo: dice la cualidad sin comparar.`, comp: `«${t.word}» está en grado comparativo: compara dos cosas («tan grande como»).`, sup: `«${t.word}» está en grado superlativo: la cualidad en su grado más alto (-ísimo).` }[t.grado]));
  }
  if (t.cat === "D") {
    const tipos = nivel === "altas" ? ["artículo", "demostrativo", "posesivo", "numeral", "indefinido", "interrogativo", "exclamativo"] : ["artículo", "demostrativo", "posesivo", "numeral", "indefinido"];
    preguntas.push(() => preguntaRasgo(t, `¿Qué tipo de determinante es «${t.word}»?`, tipos, DET_MF[t.tipo],
      "Artículos: el, la, un, una. Demostrativos: este, ese, aquel. Posesivos: mi, tu, su, nuestro. Numerales: dos, tres, primero. Indefinidos: algún, mucho, todos, cada, otro.",
      `«${t.word}» es un determinante ${t.tipo === "art" ? "artículo (determinado)" : t.tipo === "arti" ? "artículo (indeterminado)" : DET_MF[t.tipo]}.`));
  }
  if (t.cat === "Pr") {
    preguntas.push(() => preguntaRasgo(t, `¿En qué persona y número está el pronombre «${t.word}»?`, PN_MF.map(personaTxt), personaTxt(t.pn),
      "1ª persona: yo, me, nosotros. 2ª persona: tú, te, vosotros. 3ª persona: él, ella, ellos, ellas.",
      `«${t.word}» es un pronombre personal de ${personaTxt(t.pn)}.`));
  }
  if (t.cat === "R") {
    preguntas.push(() => preguntaRasgo(t, `¿Qué tipo de adverbio es «${t.word}»?`, Object.values(ADV_MF), ADV_MF[t.tipo],
      "Lugar: ¿dónde? Tiempo: ¿cuándo? Modo: ¿cómo? Cantidad: ¿cuánto? También hay de afirmación (sí, también), negación (no, nunca) y duda (quizás).",
      `«${t.word}» es un adverbio de ${ADV_MF[t.tipo]}.`));
  }
  return pick(preguntas)();
}

// Verbos sin sujeto (llueve, hace frío): no se dice «él llueve».
const IMPERSONALES_MF = ["llueve", "hace"];

function genVerboMF(nivel) {
  const t = pick(tokensMF(nivel, (x) => x.cat === "V"));
  const preguntas = [
    () => {
      const otros = shuffle([...new Set(TOKENS_MF.filter((x) => x.cat === "V" && x.inf !== t.inf).map((x) => x.inf))]).slice(0, 3);
      return preguntaRasgo(t, `¿Cuál es el infinitivo de «${t.word}»?`, [t.inf, ...otros], t.inf,
        "El infinitivo es el nombre del verbo y acaba en -ar, -er o -ir.", `«${t.word}» es una forma del verbo ${t.inf}.`, false);
    },
    () => preguntaRasgo(t, `¿En qué persona y número está «${t.word}»?`, PN_MF.map(personaTxt), personaTxt(t.pn),
      "Busca quién hace la acción: yo (1ª singular), tú (2ª singular), él o ella (3ª singular), nosotros (1ª plural), vosotros (2ª plural), ellos (3ª plural).",
      `«${t.word}» está en ${personaTxt(t.pn)}${IMPERSONALES_MF.includes(t.word) ? "" : `: ${{ "1s": "yo", "2s": "tú", "3s": "él o ella", "1p": "nosotros", "2p": "vosotros", "3p": "ellos o ellas" }[t.pn]} ${t.word.toLowerCase()}`}.`),
    () => preguntaRasgo(t, `¿A qué conjugación pertenece «${t.word}»?`, ["1ª", "2ª", "3ª"], conjugacionDe(t.inf),
      "Busca el infinitivo: -ar es la 1ª conjugación, -er la 2ª y -ir la 3ª.",
      `«${t.word}» es del verbo ${t.inf}, que acaba en -${t.inf.slice(-2)}: ${conjugacionDe(t.inf)} conjugación.`),
  ];
  if (t.modo === "ind") {
    const tiempos = (nivel === "altas" ? Object.keys(TIEMPOS_MF) : TIEMPOS_NORMAL_MF).map((x) => TIEMPOS_MF[x]);
    preguntas.push(() => preguntaRasgo(t, `¿En qué tiempo está «${t.word}»?`, tiempos, TIEMPOS_MF[t.tiempo],
      "Presente: ahora (canto). Pretérito perfecto simple: canté. Pretérito imperfecto: cantaba. Futuro: cantaré. Condicional: cantaría. Pretérito perfecto compuesto: he cantado.",
      `«${t.word}» está en ${TIEMPOS_MF[t.tiempo]} de indicativo (${analisisMF(t, true)}).`));
  }
  if (nivel === "altas") {
    preguntas.push(() => preguntaRasgo(t, `¿En qué modo está «${t.word}»?`, ["indicativo", "subjuntivo", "imperativo"], MODOS_MF[t.modo],
      "Indicativo: hechos reales (vienes). Subjuntivo: deseos o posibilidades (que vengas, quizás venga). Imperativo: órdenes (ven, escribid).",
      `«${t.word}» está en modo ${MODOS_MF[t.modo]}.`));
  }
  return pick(preguntas)();
}

function genAnalisisMF(nivel) {
  const completo = nivel === "altas";
  const t = pick(tokensMF(nivel, (x) => ["S", "A", "D", "Pr", "V", "R"].includes(x.cat)));
  const bien = analisisMF(t, completo);
  return {
    instruction: `¿Cuál es el análisis morfológico correcto de «${t.word}»?`,
    displayHTML: fraseConMarcaMF(t),
    options: [bien, ...shuffle(variantesMF(t, completo)).slice(0, 3)],
    keepOrder: false,
    largas: true,
    correct: bien,
    hint: `${PISTA_CATEGORIA_MF} Después fíjate en sus rasgos: género y número, tipo, o persona, tiempo y modo si es un verbo.`,
    explain: `${razonMF(t)} Análisis: <strong>${bien}</strong>.`,
  };
}

const GENERADORES_MF = { categoria: genCategoriaMF, rasgos: genRasgoMF, verbo: genVerboMF, analisis: genAnalisisMF };
const MODOS_ACS_MF = ["categoria", "rasgos"];

const MORFOLOGICO_DIFFICULTY_EXPLANATIONS = {
  acs: {
    badge: "ACS · 2 cursos de retraso",
    title: "Sustantivo, adjetivo y verbo, y el género y número del sustantivo",
    text: "Para el alumnado con adaptación curricular significativa se trabaja con las tres clases de palabras más concretas (sustantivo, adjetivo y verbo) y con el género y el número de los sustantivos. Solo aparecen esos tres botones.",
    example: "«El <u>perro</u> pequeño corre.» → sustantivo, masculino singular",
  },
  dislexia: {
    badge: "Dislexia",
    title: "Mismo nivel, lectura más cómoda",
    text: "Se mantiene el mismo contenido, pero con una tipografía más legible para leer las frases.",
    example: "«El perro <u>pequeño</u> corre.» → adjetivo → misma actividad, más fácil de leer",
  },
  tdah: {
    badge: "TDAH · Dificultades de atención",
    title: "Un solo tipo de pregunta cada vez",
    text: "Se practica sin el modo <strong>«Mezcla»</strong>, para no ir cambiando de tipo de pregunta (clase de palabra, rasgos, verbo, análisis) y mantener mejor la atención.",
    example: "Solo preguntas de «Clase de palabra» hasta que cambies de modo tú mismo",
  },
  discalculia: {
    badge: "Discalculia",
    title: "Mismo nivel que la clase",
    text: "La discalculia afecta al cálculo y al sentido del número, no a la lengua: aquí se practica el mismo contenido que el resto de la clase. Si además hay dificultades de lectura, usa la adaptación de dislexia.",
    example: "Mismas preguntas y mismos pasos que sin adaptación",
  },
  altas: {
    badge: "Altas capacidades",
    title: "Análisis completo",
    text: "Empieza en el <strong>análisis completo</strong> y añade los rasgos menos frecuentes: sustantivos abstractos y colectivos, grado del adjetivo, artículo determinado o indeterminado, determinantes interrogativos y exclamativos, el pretérito pluscuamperfecto y los modos subjuntivo e imperativo.",
    example: "«rebaño» → sustantivo común, concreto, colectivo, masculino, singular",
  },
  disgrafia: {
    badge: "Disgrafía",
    title: "Ya se responde eligiendo, sin escribir",
    text: "Este juego ya funciona con botones de opción múltiple, así que no hace falta ningún cambio: solo hay que pulsar la respuesta correcta.",
    example: "¿Qué clase de palabra es? → elige entre las opciones",
  },
};

document.addEventListener("DOMContentLoaded", () => {
  initTabs();

  const restartCallbacks = [];
  const diff = initDifficultySelector("difficulty-select", (value) => {
    renderDifficultyBox("difficulty-box", value, MORFOLOGICO_DIFFICULTY_EXPLANATIONS);
    restartCallbacks.forEach((fn) => fn());
  });
  renderDifficultyBox("difficulty-box", diff.get(), MORFOLOGICO_DIFFICULTY_EXPLANATIONS);

  if (document.getElementById("mf-frase")) initExplore();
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
// EXPLORA: analizador de frases (cada palabra, con su color)
// ============================================================
function initExplore() {
  let f = 0;
  let sel = 1;
  document.getElementById("mf-leyenda").innerHTML = ORDEN_CATS_MF.map((c) => `<span class="mf-chip mf-c-${c}">${CATS_MF[c].nombre}</span>`).join("");

  function render() {
    const { tokens } = BANCO_MF[f];
    document.getElementById("mf-frase").innerHTML = tokens.map((t) => (t.cat
      ? `${t.pre}<button type="button" class="mf-chip mf-c-${t.cat}${t.i === sel ? " active" : ""}" data-mf="${t.i}">${t.word}</button>${t.post}`
      : `${t.pre}${t.word}${t.post}`)).join(" ");
    document.querySelectorAll("[data-mf]").forEach((b) => b.addEventListener("click", () => { sel = Number(b.dataset.mf); render(); }));
    const t = tokens[sel];
    document.getElementById("mf-detalle").innerHTML = `<p><strong>${t.word}</strong> → ${analisisMF(t, true)}.</p><p>Es ${CATS_MF[t.cat].art}: ${CATS_MF[t.cat].que}.</p><p class="examples">Truco: ${CATS_MF[t.cat].truco}</p>`;
  }

  document.getElementById("mf-otra").addEventListener("click", () => {
    f = (f + 1 + Math.floor(Math.random() * (BANCO_MF.length - 1))) % BANCO_MF.length;
    sel = BANCO_MF[f].tokens.findIndex((t) => t.cat);
    render();
  });
  render();
}

// ============================================================
// PRÁCTICA
// ============================================================
function initGame(diff, registerRestart) {
  const els = {
    card: document.getElementById("practica-morfologico"),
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
  let mode = "categoria";
  let current;
  let lastKey = "";

  function nivel() {
    if (diff.is("acs")) return NIVELES_MF.acs;
    if (diff.is("altas")) return NIVELES_MF.altas;
    return NIVELES_MF.normal;
  }

  function setActiveMode(m) {
    mode = m;
    els.modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.mode === m));
  }

  function applyDifficultyUI() {
    const acs = diff.is("acs");
    els.modeBtns.forEach((b) => {
      const m = b.dataset.mode;
      b.disabled = (acs && m !== "mezcla" && !MODOS_ACS_MF.includes(m)) || (m === "mezcla" && diff.is("tdah"));
    });
    if (acs && mode !== "mezcla" && !MODOS_ACS_MF.includes(mode)) setActiveMode("categoria");
    else if (diff.is("altas")) setActiveMode("analisis");
    else if (diff.is("tdah") && mode === "mezcla") setActiveMode("categoria");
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
      const m = mode === "mezcla" ? pick(diff.is("acs") ? MODOS_ACS_MF : Object.keys(GENERADORES_MF)) : mode;
      q = GENERADORES_MF[m](nivel());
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
    els.answerButtons.classList.toggle("mf-largas", !!current.largas);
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
    AppProgress.record("morfologico", isCorrect);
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
// Cada pregunta lleva la frase completa: sin ella, palabras como «este»
// o «tarde» pueden ser de dos clases distintas.
const enFraseMF = (t) => `En la frase «${t.frase}»`;
function fichaCategoriaMF(nivel) {
  const cats = nivel === "acs" ? CATS_ACS_MF : ORDEN_CATS_MF;
  return tokensMF(nivel).map((t) => ({
    pregunta: `${enFraseMF(t)}, ¿qué clase de palabra es «${t.word}»?${nivel === "acs" ? " (sustantivo, adjetivo o verbo)" : ""}`,
    respuesta: `${CATS_MF[t.cat].nombre}. ${razonMF(t)}`,
    opciones: [CATS_MF[t.cat].nombre, ...shuffle(cats.filter((c) => c !== t.cat)).slice(0, 3).map((c) => CATS_MF[c].nombre)],
  }));
}
function fichaAnalisisMF(nivel, filtro) {
  const completo = nivel === "altas";
  return tokensMF(nivel, (t) => ["S", "A", "D", "Pr", "V", "R"].includes(t.cat) && filtro(t)).map((t) => ({
    pregunta: t.cat === "V"
      ? `${enFraseMF(t)}, analiza el verbo «${t.word}»: infinitivo, persona, número, tiempo, modo y conjugación.`
      : `${enFraseMF(t)}, haz el análisis morfológico de «${t.word}».`,
    respuesta: analisisMF(t, completo),
    opciones: [analisisMF(t, completo), ...shuffle(variantesMF(t, completo)).slice(0, 3)],
  }));
}
function fichaGeneroNumeroMF() {
  return tokensMF("acs", (t) => t.cat === "S" && !t.prop).map((t) => ({
    pregunta: `${enFraseMF(t)}, ¿qué género y número tiene «${t.word}»?`,
    respuesta: `${GEN_MF[t.g]} ${NUM_MF[t.n]}`,
    opciones: OPC_GN_MF,
  }));
}
const fichaModoMF = (pool) => ({ pool, field: "respuesta", question: (e) => e.pregunta, selfContained: true, answerFn: (e) => e.respuesta, optionsFn: (e) => e.opciones });

registerLenguaFicha("morfologico", {
  label: "Análisis morfológico",
  resumen: "Analizar morfológicamente una palabra es decir su clase y sus rasgos. Sustantivo: común o propio, género y número. Adjetivo: género y número. Determinante: tipo, género y número. Pronombre personal: persona y número. Verbo: infinitivo, persona, número, tiempo, modo y conjugación. Adverbio: tipo (lugar, tiempo, modo, cantidad, afirmación, negación, duda). Preposiciones, conjunciones e interjecciones no cambian de forma.",
  easyMode: "facil",
  altasMode: "altas",
  defaultMode: ["categoria", "nombres", "verbo"],
  pools: {
    facil: fichaModoMF([...fichaCategoriaMF("acs"), ...fichaGeneroNumeroMF()]),
    categoria: fichaModoMF(fichaCategoriaMF("normal")),
    nombres: fichaModoMF(fichaAnalisisMF("normal", (t) => t.cat !== "V")),
    verbo: fichaModoMF(fichaAnalisisMF("normal", (t) => t.cat === "V")),
    altas: fichaModoMF(fichaAnalisisMF("altas", (t) => esAltasMF(t) || t.cat === "S" || t.cat === "V")),
  },
});

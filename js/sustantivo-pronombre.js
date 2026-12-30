// ============================================================
// El sustantivo y el pronombre: banco de datos + lógica del quiz
// ============================================================

// ------------------------------------------------------------
// Sustantivos. Campos:
//   c: "comun" | "propio" (si es propio, que: qué nombra)
//   k: "concreto" | "abstracto" (null = no se pregunta: dudoso)
//   i: "individual" | "colectivo" (de: de qué es conjunto)
//   g: "m" | "f"; gt: tipo de género
//      "fijo" (cosa: un solo género), "variable" (cambia la terminación),
//      "heteronimo" (palabra distinta), "comun" (cambia solo el artículo),
//      "epiceno" (una forma para los dos sexos), "ambiguo" (el/la)
//   op: forma del otro género · pl: plural · n: nivel (base, normal, altas)
// ------------------------------------------------------------
const sustDefSP = (word, o) => ({ word, c: "comun", k: "concreto", i: "individual", n: "base", ...o });
const SUSTANTIVOS_SP = [
  // Cosas: un solo género
  sustDefSP("mesa", { g: "f", gt: "fijo", pl: "mesas" }),
  sustDefSP("coche", { g: "m", gt: "fijo", pl: "coches" }),
  sustDefSP("libro", { g: "m", gt: "fijo", pl: "libros" }),
  sustDefSP("flor", { g: "f", gt: "fijo", pl: "flores" }),
  sustDefSP("árbol", { g: "m", gt: "fijo", pl: "árboles" }),
  sustDefSP("ciudad", { g: "f", gt: "fijo", pl: "ciudades" }),
  sustDefSP("ventana", { g: "f", gt: "fijo", pl: "ventanas" }),
  sustDefSP("camión", { g: "m", gt: "fijo", pl: "camiones", n: "normal" }),
  sustDefSP("lápiz", { g: "m", gt: "fijo", pl: "lápices", n: "normal" }),
  sustDefSP("pez", { g: "m", gt: "fijo", pl: "peces", n: "normal" }),
  sustDefSP("luz", { g: "f", gt: "fijo", pl: "luces", n: "normal" }),
  sustDefSP("autobús", { g: "m", gt: "fijo", pl: "autobuses", n: "normal" }),
  sustDefSP("día", { g: "m", gt: "fijo", pl: "días", k: null, n: "normal" }),
  sustDefSP("mano", { g: "f", gt: "fijo", pl: "manos", n: "normal" }),
  sustDefSP("mapa", { g: "m", gt: "fijo", pl: "mapas", n: "normal" }),
  sustDefSP("foto", { g: "f", gt: "fijo", pl: "fotos", n: "normal" }),
  sustDefSP("paraguas", { g: "m", gt: "fijo", pl: "paraguas", n: "normal" }),
  sustDefSP("lunes", { g: "m", gt: "fijo", pl: "lunes", k: null, n: "normal" }),
  sustDefSP("examen", { g: "m", gt: "fijo", pl: "exámenes", k: null, n: "altas" }),
  sustDefSP("cumpleaños", { g: "m", gt: "fijo", pl: "cumpleaños", k: null, n: "altas" }),
  sustDefSP("virus", { g: "m", gt: "fijo", pl: "virus", n: "altas" }),
  sustDefSP("agua", { g: "f", gt: "fijo", pl: "aguas", n: "altas" }),
  // Personas y animales
  sustDefSP("niño", { g: "m", gt: "variable", op: "niña", pl: "niños" }),
  sustDefSP("perro", { g: "m", gt: "variable", op: "perra", pl: "perros" }),
  sustDefSP("gata", { g: "f", gt: "variable", op: "gato", pl: "gatas" }),
  sustDefSP("profesor", { g: "m", gt: "variable", op: "profesora", pl: "profesores" }),
  sustDefSP("león", { g: "m", gt: "variable", op: "leona", pl: "leones", n: "normal" }),
  sustDefSP("rey", { g: "m", gt: "variable", op: "reina", pl: "reyes", n: "normal" }),
  sustDefSP("caballo", { g: "m", gt: "heteronimo", op: "yegua", pl: "caballos", n: "normal" }),
  sustDefSP("toro", { g: "m", gt: "heteronimo", op: "vaca", pl: "toros", n: "normal" }),
  sustDefSP("padre", { g: "m", gt: "heteronimo", op: "madre", pl: "padres" }),
  sustDefSP("hombre", { g: "m", gt: "heteronimo", op: "mujer", pl: "hombres" }),
  sustDefSP("oveja", { g: "f", gt: "heteronimo", op: "carnero", pl: "ovejas", n: "normal" }),
  sustDefSP("yerno", { g: "m", gt: "heteronimo", op: "nuera", pl: "yernos", n: "altas" }),
  sustDefSP("estudiante", { g: null, gt: "comun", pl: "estudiantes", n: "normal" }),
  sustDefSP("pianista", { g: null, gt: "comun", pl: "pianistas", n: "normal" }),
  sustDefSP("cantante", { g: null, gt: "comun", pl: "cantantes", n: "normal" }),
  sustDefSP("joven", { g: null, gt: "comun", pl: "jóvenes", n: "altas" }),
  sustDefSP("testigo", { g: null, gt: "comun", pl: "testigos", n: "altas" }),
  sustDefSP("jirafa", { g: "f", gt: "epiceno", pl: "jirafas", n: "normal" }),
  sustDefSP("ballena", { g: "f", gt: "epiceno", pl: "ballenas", n: "normal" }),
  sustDefSP("búho", { g: "m", gt: "epiceno", pl: "búhos", n: "normal" }),
  sustDefSP("mosquito", { g: "m", gt: "epiceno", pl: "mosquitos", n: "normal" }),
  sustDefSP("persona", { g: "f", gt: "epiceno", pl: "personas", n: "altas" }),
  sustDefSP("mar", { g: null, gt: "ambiguo", pl: "mares", n: "altas" }),
  sustDefSP("azúcar", { g: null, gt: "ambiguo", pl: "azúcares", n: "altas" }),
  // Colectivos
  sustDefSP("rebaño", { i: "colectivo", de: "ovejas", g: "m", gt: "fijo", pl: "rebaños" }),
  sustDefSP("bosque", { i: "colectivo", de: "árboles", g: "m", gt: "fijo", pl: "bosques" }),
  sustDefSP("enjambre", { i: "colectivo", de: "abejas", g: "m", gt: "fijo", pl: "enjambres" }),
  sustDefSP("equipo", { i: "colectivo", de: "jugadores", g: "m", gt: "fijo", pl: "equipos" }),
  sustDefSP("alumnado", { i: "colectivo", de: "alumnos y alumnas", g: "m", gt: "fijo", pl: null, n: "normal" }),
  sustDefSP("orquesta", { i: "colectivo", de: "músicos", g: "f", gt: "fijo", pl: "orquestas", n: "normal" }),
  sustDefSP("jauría", { i: "colectivo", de: "perros", g: "f", gt: "fijo", pl: "jaurías", n: "normal" }),
  sustDefSP("flota", { i: "colectivo", de: "barcos", g: "f", gt: "fijo", pl: "flotas", n: "normal" }),
  sustDefSP("vajilla", { i: "colectivo", de: "platos, vasos y tazas", g: "f", gt: "fijo", pl: "vajillas", n: "normal" }),
  sustDefSP("ejército", { i: "colectivo", de: "soldados", g: "m", gt: "fijo", pl: "ejércitos", n: "normal" }),
  sustDefSP("coro", { i: "colectivo", de: "cantantes", g: "m", gt: "fijo", pl: "coros", n: "normal" }),
  sustDefSP("archipiélago", { i: "colectivo", de: "islas", g: "m", gt: "fijo", pl: "archipiélagos", n: "altas" }),
  sustDefSP("cardumen", { i: "colectivo", de: "peces", g: "m", gt: "fijo", pl: "cardúmenes", n: "altas" }),
  // Abstractos (no se pregunta individual/colectivo)
  ...["alegría", "libertad", "bondad", "amistad", "tristeza", "belleza", "valentía", "justicia", "felicidad", "inteligencia"].map((w) => sustDefSP(w, { k: "abstracto", i: null, g: "f", gt: "fijo", pl: null })),
  ...["miedo", "amor", "cariño"].map((w) => sustDefSP(w, { k: "abstracto", i: null, g: "m", gt: "fijo", pl: null })),
  sustDefSP("crisis", { k: "abstracto", i: null, g: "f", gt: "fijo", pl: "crisis", n: "altas" }),
  // Propios
  ...[["Madrid", "una ciudad"], ["Sevilla", "una ciudad"], ["Ana", "una persona"], ["España", "un país"], ["Everest", "una montaña"],
    ["Guadalquivir", "un río"], ["Andalucía", "una comunidad autónoma"], ["Mediterráneo", "un mar"], ["Pirineos", "una cordillera"], ["Toby", "una mascota"]]
    .map(([w, que]) => sustDefSP(w, { c: "propio", que, k: null, i: null, g: null, gt: null, pl: null })),
];

const NIVELES_SP = { acs: ["base"], normal: ["base", "normal"], altas: ["base", "normal", "altas"] };
const sustSP = (nivel, filtro) => SUSTANTIVOS_SP.filter((s) => NIVELES_SP[nivel].includes(s.n) && (!filtro || filtro(s)));
const artSP = (s) => (s.word === "agua" ? "el" : s.g === "f" ? "la" : "el");
const sinTildeSP = (w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// ------------------------------------------------------------
// Explicaciones
// ------------------------------------------------------------
function explicaClaseSP(s, dim) {
  if (dim === "c") {
    return s.c === "propio"
      ? `«${s.word}» es propio: es el nombre de ${s.que} en particular, no de cualquiera. Por eso se escribe con mayúscula.`
      : `«${s.word}» es común: nombra a cualquier ser u objeto de su clase, no a uno en particular, y se escribe con minúscula.`;
  }
  if (dim === "k") {
    return s.k === "concreto"
      ? `«${s.word}» es concreto: es algo que se puede ver, tocar u oír.`
      : `«${s.word}» es abstracto: es una idea, un sentimiento o una cualidad; no se puede ver ni tocar.`;
  }
  return s.i === "colectivo"
    ? `«${s.word}» es colectivo: aunque está en singular, nombra un conjunto de ${s.de}.`
    : `«${s.word}» es individual: en singular nombra un solo ser u objeto.`;
}

const TIPOS_GENERO_SP = {
  fijo: "Tiene un solo género",
  variable: "Cambia la terminación",
  heteronimo: "Usa una palabra distinta",
  comun: "Solo cambia el artículo",
  epiceno: "Una sola forma para los dos sexos",
  ambiguo: "Vale con «el» y con «la»",
};

function explicaGeneroSP(s) {
  switch (s.gt) {
    case "fijo":
      if (s.word === "agua") return "«Agua» es femenino: decimos «el agua» solo para que no choquen las dos aes, pero se dice «el agua fría» y «las aguas».";
      return `«${s.word}» es ${s.g === "m" ? "masculino" : "femenino"}: decimos «${artSP(s)} ${s.word}»${s.pl && s.pl !== s.word ? ` y «${s.g === "m" ? "los" : "las"} ${s.pl}»` : ""}.${/a$/.test(s.word) && s.g === "m" ? " Aunque termina en -a, es masculino: el artículo es el que manda." : /o$/.test(s.word) && s.g === "f" ? " Aunque termina en -o, es femenino: el artículo es el que manda." : ""}`;
    case "variable": return `«${s.word}» cambia la terminación para el otro género: ${s.word} / ${s.op}.`;
    case "heteronimo": return `«${s.word}» es heterónimo: el otro género es una palabra distinta, «${s.op}».`;
    case "comun": return `«${s.word}» es común en cuanto al género: la palabra no cambia, solo el artículo (el ${s.word} / la ${s.word}).`;
    case "epiceno": return `«${s.word}» es epiceno: una sola forma (${artSP(s)} ${s.word}) para el macho y la hembra. Para distinguirlos se dice «${artSP(s)} ${s.word} macho» o «${artSP(s)} ${s.word} hembra».`;
    case "ambiguo": return `«${s.word}» es ambiguo: se puede decir «el ${s.word}» y «la ${s.word}» sin cambiar el significado.`;
    default: return "";
  }
}

function reglaPluralSP(s) {
  const w = s.word;
  const pl = s.pl;
  if (pl === w) return `«${w}» no cambia en plural (${s.g === "f" ? "la" : "el"} ${w} / ${s.g === "f" ? "las" : "los"} ${w}): termina en -s y no es aguda. El artículo dice si es singular o plural.`;
  if (/z$/.test(w)) return `«${w}» termina en -z: en plural la z se cambia por c y se añade -es → ${pl}.`;
  let txt = pl === w + "s" ? `«${w}» termina en vocal: se añade -s → ${pl}.` : `«${w}» termina en consonante${/y$/.test(w) ? " (y)" : ""}: se añade -es → ${pl}.`;
  if (sinTildeSP(pl) === sinTildeSP(w + "es") && pl !== w + "es") {
    txt += /[áéíóú]/.test(w) && !/[áéíóú]/.test(pl)
      ? ` Pierde la tilde porque «${pl}» ya es llana terminada en -s.`
      : ` Gana tilde porque «${pl}» es esdrújula.`;
  }
  return txt;
}

// ------------------------------------------------------------
// Pronombres personales
// ------------------------------------------------------------
const PERSONAS_SP = [
  { id: "1s", persona: "1ª", numero: "singular", tonicos: ["yo"], atonos: ["me"], prep: ["mí", "conmigo"], quien: "la persona que habla" },
  { id: "2s", persona: "2ª", numero: "singular", tonicos: ["tú"], atonos: ["te"], prep: ["ti", "contigo"], quien: "la persona a quien se habla" },
  { id: "3s", persona: "3ª", numero: "singular", tonicos: ["él", "ella"], atonos: ["lo", "la", "le", "se"], prep: ["sí", "consigo"], quien: "la persona o cosa de quien se habla" },
  { id: "1p", persona: "1ª", numero: "plural", tonicos: ["nosotros", "nosotras"], atonos: ["nos"], prep: [], quien: "un grupo en el que está quien habla" },
  { id: "2p", persona: "2ª", numero: "plural", tonicos: ["vosotros", "vosotras"], atonos: ["os"], prep: [], quien: "un grupo al que se habla" },
  { id: "3p", persona: "3ª", numero: "plural", tonicos: ["ellos", "ellas"], atonos: ["los", "las", "les", "se"], prep: [], quien: "un grupo del que se habla" },
];
const PERSONA_DE_SP = Object.fromEntries(PERSONAS_SP.flatMap((p) => p.tonicos.map((t) => [t, p])));
const etiquetaPersonaSP = (p) => `${p.persona} persona del ${p.numero}`;

// [grupo] → pronombre sujeto
const SUSTITUIR_SP = [
  ["[Marta] canta muy bien.", "Ella"],
  ["[Mi padre] cocina los domingos.", "Él"],
  ["[Los niños] juegan en el patio.", "Ellos"],
  ["[Las chicas] corren deprisa.", "Ellas"],
  ["[El perro] ladra.", "Él"],
  ["[Pablo y yo] vamos al cine.", "Nosotros"],
  ["[Lucía y yo] somos amigas.", "Nosotras"],
  ["[Tú y Carlos] llegáis tarde.", "Vosotros"],
  ["[Tu hermana y tú] sois muy altas.", "Vosotras"],
  ["[Ana y Pedro] estudian juntos.", "Ellos"],
  ["[Mis abuelas] viven en Jaén.", "Ellas"],
  ["[La profesora] explica la lección.", "Ella"],
];
const explicaSustituirSP = (grupo, pron) => {
  const p = PERSONA_DE_SP[pron.toLowerCase()];
  let t = `«${grupo}» se sustituye por «${pron.toLowerCase()}» (${etiquetaPersonaSP(p)}).`;
  if (/ y yo$/.test(grupo)) t += " Si en el grupo estoy yo, es 1ª persona del plural.";
  else if (/ y tú$|^Tú y/.test(grupo)) t += " Si en el grupo estás tú (y no yo), es 2ª persona del plural.";
  if (grupo === "Ana y Pedro") t += " Si el grupo mezcla chicos y chicas, se usa el masculino plural.";
  return t;
};

// [grupo] → pronombre átono (altas)
const ATONOS_SP = [
  ["Compro [el pan].", "lo", "CD masculino singular"],
  ["Veo [a Lucía] en el parque.", "la", "CD femenino singular"],
  ["Leo [los cuentos] por la noche.", "los", "CD masculino plural"],
  ["Riego [las plantas].", "las", "CD femenino plural"],
  ["Doy un regalo [a mi madre].", "le", "CI singular"],
  ["Escribo una carta [a mis abuelos].", "les", "CI plural"],
];
const ATONO_FRASE_SP = { lo: "Lo compro.", la: "La veo en el parque.", los: "Los leo por la noche.", las: "Las riego.", le: "Le doy un regalo.", les: "Les escribo una carta." };

// el / él
const TILDE_EL_SP = [
  ["___ perro de Ana es muy cariñoso.", "El"],
  ["Esta mochila es para ___.", "él"],
  ["___ no ha venido hoy al colegio.", "Él"],
  ["Me gusta ___ helado de fresa.", "el"],
  ["Fui al cine con ___ y con su hermana.", "él"],
  ["___ libro está encima de la mesa.", "El"],
];

const PISTAS_SP = {
  clase: "Común: cualquier ser de una clase (minúscula). Propio: uno concreto (mayúscula). Concreto: se puede ver, tocar u oír. Abstracto: ideas y sentimientos. Colectivo: en singular nombra un conjunto.",
  genero: "Pon delante «el» o «la» (o «un» / «una»). La terminación engaña: el día, la mano, el mapa.",
  numero: "Vocal → -s. Consonante → -es. Termina en -z → -ces. Si termina en -s y no es aguda, no cambia. Revisa la tilde: puede ganarse o perderse.",
  pronombre: "1ª persona: quien habla (yo, nosotros). 2ª: a quien se habla (tú, vosotros). 3ª: de quien se habla (él, ella, ellos, ellas).",
};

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
const uniqSP = (arr) => [...new Set(arr)];

// ------------------------------------------------------------
// Generadores
// ------------------------------------------------------------
function genClaseSP(nivel) {
  const dims = nivel === "acs" ? ["c"] : ["c", "k", "i", ...(nivel === "altas" ? ["de"] : [])];
  const dim = pick(dims);
  if (dim === "de") {
    const s = pick(sustSP(nivel, (x) => x.i === "colectivo"));
    const otros = shuffle(uniqSP(sustSP(nivel, (x) => x.i === "colectivo" && x.de !== s.de).map((x) => x.de))).slice(0, 3);
    return { instruction: `«${s.word}» es un sustantivo colectivo. ¿De qué es un conjunto?`, displayHTML: s.word, options: [s.de, ...otros], correct: s.de, hint: "Piensa qué hay dentro: un rebaño está formado por muchas ovejas.", explain: explicaClaseSP(s, "i") };
  }
  const s = pick(sustSP(nivel, (x) => x[dim]));
  const opts = { c: ["Común", "Propio"], k: ["Concreto", "Abstracto"], i: ["Individual", "Colectivo"] }[dim];
  const val = { comun: "Común", propio: "Propio", concreto: "Concreto", abstracto: "Abstracto", individual: "Individual", colectivo: "Colectivo" }[s[dim]];
  return {
    instruction: `¿«${s.word}» es un sustantivo ${opts[0].toLowerCase()} o ${opts[1].toLowerCase()}?`,
    displayHTML: s.word,
    options: opts,
    keepOrder: true,
    correct: val,
    hint: PISTAS_SP.clase,
    explain: explicaClaseSP(s, dim),
  };
}

function distractoresGeneroSP(s) {
  const w = s.word;
  if (s.g === "m") return [sinTildeSP(w).replace(/[oe]$/, "") + "a", sinTildeSP(w).replace(/[oe]$/, "") + "esa", sinTildeSP(w).replace(/[oe]$/, "") + "ina"];
  return [w.replace(/a$/, "") + "o", w.replace(/a$/, "") + "e", w.replace(/a$/, "") + "ón"];
}

function genGeneroSP(nivel) {
  if (nivel === "acs" || Math.random() < 0.4) {
    const s = pick(sustSP(nivel, (x) => x.g && ["fijo", "variable", "heteronimo"].includes(x.gt)));
    return { instruction: `¿«${s.word}» es masculino o femenino?`, displayHTML: s.word, options: ["Masculino", "Femenino"], keepOrder: true, correct: s.g === "m" ? "Masculino" : "Femenino", hint: PISTAS_SP.genero, explain: explicaGeneroSP(s) };
  }
  if (nivel === "altas" && Math.random() < 0.6) {
    const s = pick(sustSP(nivel, (x) => x.gt && x.gt !== "fijo" || x.word === "agua"));
    if (s.word === "agua") {
      return { instruction: "Se dice «el agua». ¿«Agua» es masculino o femenino?", displayHTML: "el agua", options: ["Masculino", "Femenino"], keepOrder: true, correct: "Femenino", hint: "Fíjate en cómo se dice con un adjetivo detrás o en plural: ¿el agua frío o el agua fría?", explain: explicaGeneroSP(s) };
    }
    const correct = TIPOS_GENERO_SP[s.gt];
    const otros = shuffle(Object.values(TIPOS_GENERO_SP).filter((t) => t !== correct && t !== TIPOS_GENERO_SP.fijo)).slice(0, 3);
    return { instruction: `¿Cómo forma «${s.word}» el otro género?`, displayHTML: s.word, options: [correct, ...otros], correct, hint: "Intenta decirlo de los dos géneros: ¿cambia la terminación, cambia la palabra, solo cambia el artículo o no se puede cambiar?", explain: explicaGeneroSP(s) };
  }
  const s = pick(sustSP(nivel, (x) => x.op));
  const otro = s.g === "m" ? "femenino" : "masculino";
  return {
    instruction: `¿Cuál es el ${otro} de «${s.word}»?`,
    displayHTML: s.word,
    options: uniqSP([s.op, ...distractoresGeneroSP(s)]).filter((x) => x === s.op || x !== s.word).slice(0, 4),
    correct: s.op,
    hint: "Algunos cambian la terminación (niño/niña); otros usan una palabra distinta (caballo/yegua).",
    explain: explicaGeneroSP(s) + (s.word === "caballo" ? " Ojo: «caballa» existe, pero es un pez." : ""),
  };
}

function genNumeroSP(nivel) {
  if (nivel === "acs") {
    const s = pick(sustSP(nivel, (x) => x.pl && x.pl !== x.word));
    const plural = Math.random() < 0.5;
    const w = plural ? s.pl : s.word;
    return { instruction: `¿«${w}» está en singular o en plural?`, displayHTML: w, options: ["Singular", "Plural"], keepOrder: true, correct: plural ? "Plural" : "Singular", hint: "Singular: uno solo. Plural: más de uno; casi siempre termina en -s o -es.", explain: plural ? `«${w}» está en plural: nombra más de uno (el singular es «${s.word}»).` : `«${w}» está en singular: nombra uno solo (el plural es «${s.pl}»).` };
  }
  const s = pick(sustSP(nivel, (x) => x.pl));
  const w = s.word;
  const cands = [w + "s", w + "es", w, w.replace(/z$/, "c") + "es", sinTildeSP(w) + "es"];
  const opts = uniqSP([s.pl, ...shuffle(cands.filter((x) => x !== s.pl))]).slice(0, 4);
  return { instruction: `¿Cuál es el plural de «${w}»?`, displayHTML: w, options: opts, correct: s.pl, hint: PISTAS_SP.numero, explain: reglaPluralSP(s) };
}

function genPronombreSP(nivel) {
  const tipos = nivel === "acs" ? ["sustituir"] : ["sustituir", "persona", "tilde", ...(nivel === "altas" ? ["atono", "atono", "usted"] : [])];
  const t = pick(tipos);
  if (t === "sustituir") {
    const [frase, pron] = pick(SUSTITUIR_SP);
    const grupo = frase.match(/\[([^\]]+)\]/)[1];
    const todos = ["Él", "Ella", "Ellos", "Ellas", "Nosotros", "Nosotras", "Vosotros", "Vosotras"];
    const n = nivel === "acs" ? 3 : 4;
    return {
      instruction: "¿Por qué pronombre se puede sustituir el grupo resaltado?",
      displayHTML: frase.replace(/\[([^\]]+)\]/, '<span class="target-word">$1</span>'),
      options: [pron, ...shuffle(todos.filter((x) => x !== pron)).slice(0, n - 1)],
      correct: pron,
      hint: "Mira cuántos son y si estás tú (quien habla) o la persona a quien hablas en el grupo.",
      explain: explicaSustituirSP(grupo, pron),
    };
  }
  if (t === "persona") {
    const p = pick(PERSONAS_SP);
    const w = pick(p.tonicos);
    const correct = etiquetaPersonaSP(p);
    return { instruction: `¿A qué persona y número corresponde «${w}»?`, displayHTML: w, options: [correct, ...shuffle(PERSONAS_SP.filter((x) => x !== p).map(etiquetaPersonaSP)).slice(0, 3)], correct, hint: PISTAS_SP.pronombre, explain: `«${w}» es de ${correct}: se refiere a ${p.quien}.` };
  }
  if (t === "tilde") {
    const [frase, sol] = pick(TILDE_EL_SP);
    const may = /^___/.test(frase);
    return {
      instruction: "¿Qué palabra completa la oración?",
      displayHTML: frase.replace("___", '<span class="target-word">___</span>'),
      options: may ? ["El", "Él"] : ["el", "él"],
      keepOrder: true,
      correct: sol,
      hint: "Si va delante de un sustantivo (el perro), es artículo y no lleva tilde. Si sustituye a una persona (él vino), es pronombre y lleva tilde.",
      explain: /^[eE]l$/.test(sol) ? `«${sol}» va delante de un sustantivo: es un artículo y no lleva tilde.` : `«${sol}» sustituye a una persona: es el pronombre personal y lleva tilde diacrítica.`,
    };
  }
  if (t === "usted") {
    return { instruction: "«Usted» se usa para hablar con respeto a la persona con quien hablamos. ¿De qué persona es?", displayHTML: "¿Usted quiere agua?", options: ["1ª persona", "2ª persona", "3ª persona"], keepOrder: true, correct: "2ª persona", hint: "¿Hablamos de alguien o con alguien?", explain: "«Usted» se refiere a la persona con quien hablamos, así que es de 2ª persona; pero el verbo va en 3ª: usted quiere (no «usted quieres»)." };
  }
  const [frase, pron, que] = pick(ATONOS_SP);
  return {
    instruction: "¿Qué pronombre sustituye al grupo resaltado?",
    displayHTML: frase.replace(/\[([^\]]+)\]/, '<span class="target-word">$1</span>'),
    options: [pron, ...shuffle(["lo", "la", "los", "las", "le", "les"].filter((x) => x !== pron)).slice(0, 3)],
    correct: pron,
    hint: "Lo, la, los, las sustituyen al complemento directo (qué). Le, les sustituyen al complemento indirecto (a quién).",
    explain: `Es un ${que}: se sustituye por «${pron}» → «${ATONO_FRASE_SP[pron]}».`,
  };
}

const GENERADORES_SP = { clases: genClaseSP, genero: genGeneroSP, numero: genNumeroSP, pronombres: genPronombreSP };

const SUSTPRON_DIFFICULTY_EXPLANATIONS = {
  acs: {
    badge: "ACS · 2 cursos de retraso",
    title: "Lo básico del sustantivo y del pronombre",
    text: "Para el alumnado con adaptación curricular significativa se trabaja con palabras sencillas: común o propio, masculino o femenino, singular o plural, y sustituir un nombre por él, ella, ellos o ellas.",
    example: "«mesa» → femenino, singular · «Marta canta» → Ella canta",
  },
  dislexia: {
    badge: "Dislexia",
    title: "Mismo nivel, lectura más cómoda",
    text: "Se mantiene el mismo contenido, pero con una tipografía más legible para leer las palabras.",
    example: "«libros» → plural → misma actividad, más fácil de leer",
  },
  tdah: {
    badge: "TDAH · Dificultades de atención",
    title: "Un solo tipo de pregunta cada vez",
    text: "Se practica sin el modo <strong>«Mezcla»</strong>, para no ir cambiando constantemente de tipo de pregunta y mantener mejor la atención.",
    example: "Solo preguntas de «Clases de sustantivo» hasta que cambies de modo tú mismo",
  },
  discalculia: {
    badge: "Discalculia",
    title: "Mismo nivel que la clase",
    text: "La discalculia afecta al cálculo y al sentido del número, no a la lengua: aquí se practica el mismo contenido que el resto de la clase. Si además hay dificultades de lectura, usa la adaptación de dislexia.",
    example: "Mismas preguntas y mismos pasos que sin adaptación",
  },
  altas: {
    badge: "Altas capacidades",
    title: "Epicenos, ambiguos, plurales difíciles y pronombres átonos",
    text: "Añade sustantivos epicenos, comunes en cuanto al género y ambiguos, plurales que ganan tilde (examen → exámenes) o no cambian (crisis), de qué es conjunto cada colectivo, «usted» y los pronombres átonos (lo, la, le...). Empieza en «Pronombres».",
    example: "«Doy un regalo a mi madre» → Le doy un regalo",
  },
  disgrafia: {
    badge: "Disgrafía",
    title: "Ya se responde eligiendo, sin escribir",
    text: "Este juego ya funciona con botones de opción múltiple, así que no hace falta ningún cambio: solo hay que pulsar la respuesta correcta.",
    example: "Responde → elige entre las opciones",
  },
};

document.addEventListener("DOMContentLoaded", () => {
  initTabs();

  const restartCallbacks = [];
  const diff = initDifficultySelector("difficulty-select", (value) => {
    renderDifficultyBox("difficulty-box", value, SUSTPRON_DIFFICULTY_EXPLANATIONS);
    restartCallbacks.forEach((fn) => fn());
  });
  renderDifficultyBox("difficulty-box", diff.get(), SUSTPRON_DIFFICULTY_EXPLANATIONS);

  if (document.getElementById("sp-carne")) initExplore();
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
// EXPLORA: carné del sustantivo + tabla de pronombres
// ============================================================
function carneSP(s) {
  const filas = [];
  filas.push(["Clase", explicaClaseSP(s, "c")]);
  if (s.k) filas.push(["", explicaClaseSP(s, "k")]);
  if (s.i) filas.push(["", explicaClaseSP(s, "i")]);
  if (s.gt) filas.push(["Género", explicaGeneroSP(s)]);
  if (s.pl) filas.push(["Número", `Singular: ${s.word}. Plural: ${s.pl}. ${reglaPluralSP(s)}`]);
  else if (s.c === "comun") filas.push(["Número", `Normalmente se usa en singular: ${s.word}.`]);
  return `<h3 class="sp-palabra">${s.word}</h3>` + filas.map(([k, v]) => `<p>${k ? `<strong>${k}:</strong> ` : ""}${v}</p>`).join("");
}

function initExplore() {
  let n = Math.floor(Math.random() * SUSTANTIVOS_SP.length);
  const render = () => { document.getElementById("sp-carne").innerHTML = carneSP(SUSTANTIVOS_SP[n]); };
  document.getElementById("sp-otra").addEventListener("click", () => {
    n = (n + 1 + Math.floor(Math.random() * (SUSTANTIVOS_SP.length - 1))) % SUSTANTIVOS_SP.length;
    render();
  });
  render();

  const botones = document.getElementById("sp-personas");
  botones.innerHTML = PERSONAS_SP.map((p) => `<button type="button" class="syllable-chip" data-p="${p.id}">${p.persona} ${p.numero}</button>`).join("");
  const mostrar = (id) => {
    const p = PERSONAS_SP.find((x) => x.id === id);
    botones.querySelectorAll("[data-p]").forEach((b) => b.classList.toggle("selected", b.dataset.p === id));
    document.getElementById("sp-pron-detalle").innerHTML =
      `<p><strong>${etiquetaPersonaSP(p)}</strong>: ${p.quien}.</p>` +
      `<p><strong>Formas que hacen de sujeto:</strong> ${p.tonicos.join(", ")}${p.id === "2s" ? " (y «usted», de respeto)" : p.id === "2p" ? " (y «ustedes»)" : ""}.</p>` +
      `<p><strong>Formas átonas</strong> (van pegadas al verbo): ${p.atonos.join(", ")}.</p>` +
      (p.prep.length ? `<p><strong>Detrás de preposición:</strong> ${p.prep.join(", ")}.</p>` : "");
  };
  botones.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => mostrar(b.dataset.p)));
  mostrar("1s");
}

// ============================================================
// PRÁCTICA
// ============================================================
function initGame(diff, registerRestart) {
  const els = {
    card: document.getElementById("practica-sustantivopronombre"),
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
  let mode = "clases";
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
    els.modeBtns.forEach((b) => (b.disabled = b.dataset.mode === "mezcla" && diff.is("tdah")));
    if (diff.is("altas")) setActiveMode("pronombres");
    else if (diff.is("tdah") && mode === "mezcla") setActiveMode("clases");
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
      const m = mode === "mezcla" ? pick(Object.keys(GENERADORES_SP)) : mode;
      q = GENERADORES_SP[m](nivel());
      tries++;
    } while (q.displayHTML + q.instruction === lastKey && tries < 10);
    lastKey = q.displayHTML + q.instruction;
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
    AppProgress.record("sustantivo-pronombre", isCorrect);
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
const sinHtmlSP = (t) => t.replace(/<[^>]+>/g, "");
function fichaClasesSP(nivel) {
  return sustSP(nivel, (s) => s.k || s.c === "propio").map((s) => {
    const dims = ["c", ...(nivel !== "acs" && s.k ? ["k"] : []), ...(nivel !== "acs" && s.i ? ["i"] : [])];
    const etiqueta = { comun: "común", propio: "propio", concreto: "concreto", abstracto: "abstracto", individual: "individual", colectivo: "colectivo" };
    const resp = dims.map((d) => etiqueta[s[d]]).join(", ");
    return {
      pregunta: nivel === "acs" ? `¿«${s.word}» es un sustantivo común o propio?` : `Clasifica el sustantivo «${s.word}»: común o propio${s.k ? ", concreto o abstracto" : ""}${s.i ? ", individual o colectivo" : ""}.`,
      respuesta: `${resp.charAt(0).toUpperCase() + resp.slice(1)}. ${dims.map((d) => explicaClaseSP(s, d)).join(" ")}`,
      opciones: ["Común", "Propio", ...(nivel !== "acs" && s.k ? ["Concreto", "Abstracto"] : []), ...(nivel !== "acs" && s.i ? ["Individual", "Colectivo"] : [])],
    };
  });
}
function fichaGeneroSP(nivel) {
  return sustSP(nivel, (s) => s.gt && (nivel !== "acs" || s.g)).map((s) => {
    if (nivel === "acs" || !s.op) {
      return { pregunta: `¿«${s.word}» es masculino o femenino? Escríbelo con el artículo.`, respuesta: s.g ? `${s.g === "m" ? "Masculino" : "Femenino"}. ${explicaGeneroSP(s)}` : `Los dos. ${explicaGeneroSP(s)}`, opciones: ["Masculino", "Femenino", ...(s.g ? [] : ["Los dos"])] };
    }
    return { pregunta: `Escribe el ${s.g === "m" ? "femenino" : "masculino"} de «${s.word}».`, respuesta: `${s.op}. ${explicaGeneroSP(s)}`, opciones: uniqSP([s.op, ...distractoresGeneroSP(s)]).slice(0, 4) };
  });
}
function fichaNumeroSP(nivel) {
  return sustSP(nivel, (s) => s.pl && (nivel !== "acs" || s.pl !== s.word)).map((s) => ({
    pregunta: `Escribe el plural de «${s.word}».`,
    respuesta: `${s.pl}. ${reglaPluralSP(s)}`,
    opciones: uniqSP([s.pl, s.word + "s", s.word + "es", s.word]).slice(0, 4),
  }));
}
function fichaPronombresSP(nivel) {
  const sust = SUSTITUIR_SP.map(([frase, pron]) => {
    const grupo = frase.match(/\[([^\]]+)\]/)[1];
    return { pregunta: `Sustituye «${grupo}» por un pronombre: «${frase.replace(/[[\]]/g, "")}»`, respuesta: `${pron}. ${explicaSustituirSP(grupo, pron)}`, opciones: uniqSP([pron, "Él", "Ella", "Ellos", "Ellas", "Nosotros"]).slice(0, 4) };
  });
  if (nivel === "acs") return sust.filter((e) => /^(Él|Ella|Ellos|Ellas)\./.test(e.respuesta));
  const pers = PERSONAS_SP.flatMap((p) => p.tonicos.map((w) => ({ pregunta: `¿De qué persona y número es el pronombre «${w}»?`, respuesta: `${etiquetaPersonaSP(p)}: se refiere a ${p.quien}.`, opciones: PERSONAS_SP.map(etiquetaPersonaSP).filter((e, i) => i < 4 || e === etiquetaPersonaSP(p)) })));
  const tilde = TILDE_EL_SP.map(([frase, sol]) => ({ pregunta: `Completa con «el» o «él»: ${frase}`, respuesta: `${sol}. ${sinHtmlSP(/^[eE]l$/.test(sol) ? "Va delante de un sustantivo: es artículo, sin tilde." : "Sustituye a una persona: es pronombre, con tilde.")}`, opciones: /^___/.test(frase) ? ["El", "Él"] : ["el", "él"] }));
  if (nivel === "normal") return [...sust, ...pers, ...tilde];
  return ATONOS_SP.map(([frase, pron, que]) => {
    const grupo = frase.match(/\[([^\]]+)\]/)[1];
    return { pregunta: `Sustituye «${grupo}» por un pronombre átono en «${frase.replace(/[[\]]/g, "")}»`, respuesta: `${pron}: ${ATONO_FRASE_SP[pron]} (${que}).`, opciones: ["lo", "la", "le", "los", "las", "les"] };
  });
}
const fichaModoSP = (pool) => ({ pool, field: "respuesta", question: (e) => e.pregunta, selfContained: true, answerFn: (e) => e.respuesta, optionsFn: (e) => e.opciones });

registerLenguaFicha("sustantivo-pronombre", {
  label: "El sustantivo y el pronombre",
  resumen: "El sustantivo nombra personas, animales, cosas, lugares o ideas. Puede ser común o propio, concreto o abstracto, individual o colectivo, y tiene género y número. El pronombre personal lo sustituye para no repetirlo.",
  easyMode: "acs",
  altasMode: "altas",
  defaultMode: ["clases", "genero", "numero", "pronombres"],
  pools: {
    acs: fichaModoSP([...fichaClasesSP("acs"), ...fichaGeneroSP("acs"), ...fichaNumeroSP("acs"), ...fichaPronombresSP("acs")]),
    clases: fichaModoSP(fichaClasesSP("normal")),
    genero: fichaModoSP(fichaGeneroSP("normal")),
    numero: fichaModoSP(fichaNumeroSP("normal")),
    pronombres: fichaModoSP(fichaPronombresSP("normal")),
    altas: fichaModoSP([
      ...fichaGeneroSP("altas").filter((e, i, arr) => /epiceno|ambiguo|común en cuanto|heterónimo|el agua/.test(e.respuesta)),
      ...fichaNumeroSP("altas").filter((e) => /tilde|no cambia/.test(e.respuesta)),
      ...fichaPronombresSP("altas"),
    ]),
  },
});

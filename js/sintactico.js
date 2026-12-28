// ============================================================
// Análisis sintáctico: banco de oraciones + lógica del artefacto
// ============================================================

// ------------------------------------------------------------
// Oraciones analizadas por grupos: «FUNCIÓN:texto», separados por « | ».
//   S   sujeto (el núcleo va marcado con *)   SO  sujeto omitido (no se escribe)
//   V   verbo, núcleo del predicado           A(lo) atributo
//   CD(lo|la|los|las) complemento directo     CI(le|les) complemento indirecto
//   CCL, CCT, CCM, CCCa, CCCo, CCI  complementos circunstanciales de lugar,
//       tiempo, modo, cantidad, compañía e instrumento
//   CAg complemento agente (voz pasiva)
// Entre paréntesis, el pronombre que sustituye al grupo (la prueba).
// ------------------------------------------------------------
const ORACIONES_SX = [
  "S:El *perro | V:ladra | CCCa:mucho",
  "S:Los *niños | V:juegan | CCL:en el parque",
  "S:*María | V:compra | CD(lo):un regalo",
  "S:Los *pájaros | V:cantan",
  "S:El *bebé | V:duerme",
  "S:El *tren | V:llega | CCT:tarde",
  "S:El *cielo | V:está | A(lo):nublado",
  "S:Mi *madre | V:es | A(lo):profesora",
  "S:Esta *sopa | V:está | A(lo):deliciosa",
  "S:*Ella | V:canta | CCM:muy bien",
  "S:El *sol | V:brilla",
  "S:Mi *perro | V:come | CCCa:poco",
  "SO:tú | V:Sonríes | CCT:siempre",
  "SO:nosotros | V:Llegamos | CCT:tarde",
  "SO:nosotros | V:Vamos | CCL:al cine | CCT:esta tarde",
  "SO:yo | V:Como | CD(las):manzanas | CCT:todos los días",
  "SO:yo | V:Escribo | CD(lo):un mensaje | CI(le):a mi profesora",
  "SO:yo | V:Veo | CD(la):a mi abuela | CCT:los domingos",
  "S:Los *estudiantes | V:parecen | A(lo):cansados",
  "S:Este *ejercicio | V:es | A(lo):muy difícil",
  "S:El *examen | V:parece | A(lo):bastante fácil",
  "S:Mi *hermano | V:escribe | CD(la):una carta | CI(le):a su amigo",
  "S:*Ana y *Luis | V:viven | CCL:en Granada",
  "S:*Pedro | V:regala | CD(las):flores | CI(le):a su abuela",
  "S:El *profesor | V:explica | CD(la):la lección | CCM:con paciencia",
  "S:Mis *padres | V:compran | CD(la):fruta | CCL:en el mercado",
  "S:La *nieve | V:cubre | CD(las):las montañas | CCT:en invierno",
  "S:*Nosotros | V:estudiamos | CD(lo):inglés | CCT:los lunes",
  "S:Los *abuelos | V:cuentan | CD(las):historias | CI(les):a los nietos",
  "S:Mi *vecino | V:riega | CD(las):las plantas | CCT:por la mañana",
  "S:El *gato | V:caza | CD(lo):al ratón",
  "S:La *profesora | V:dio | CD(lo):un premio | CI(les):a los alumnos",
  "S:El *pastel | V:huele | CCM:muy bien",
  "S:Las *hojas de los árboles | V:caen | CCT:en otoño",
  "S:El *niño | V:corre | CCM:deprisa | CCL:por el patio",
  "S:*Lucía | V:viaja | CCCo:con sus primos | CCT:en verano",
  "S:El *carpintero | V:corta | CD(la):la madera | CCI:con una sierra",
  "S:Mi *abuelo | V:pasea | CCCo:con su perro | CCL:por la playa",
  "S:La *pelota | V:es mordida | CAg:por el perro",
  "S:La *carta | V:fue escrita | CAg:por María",
  "S:El *ratón | V:fue cazado | CAg:por el gato",
  "S:Los *deberes | V:fueron corregidos | CAg:por la profesora",
];

const FUNCIONES_SX = {
  S: { nombre: "Sujeto", corto: "sujeto" },
  A: { nombre: "Atributo", corto: "atributo" },
  CD: { nombre: "Complemento directo", corto: "CD" },
  CI: { nombre: "Complemento indirecto", corto: "CI" },
  CC: { nombre: "Complemento circunstancial", corto: "CC" },
  CAg: { nombre: "Complemento agente", corto: "C. agente" },
};
const TIPOS_CC_SX = {
  CCL: { tipo: "lugar", pregunta: "¿dónde" },
  CCT: { tipo: "tiempo", pregunta: "¿cuándo" },
  CCM: { tipo: "modo", pregunta: "¿cómo" },
  CCCa: { tipo: "cantidad", pregunta: "¿cuánto" },
  CCCo: { tipo: "compañía", pregunta: "¿con quién" },
  CCI: { tipo: "instrumento", pregunta: "¿con qué" },
};
const CC_ALTAS_SX = ["CCCo", "CCI"];
// Color de cada función en el analizador (reutiliza los colores de morfológico).
const COLOR_SX = { S: "S", V: "V", A: "A", CD: "D", CI: "Pr", CC: "R", CAg: "P" };

const familiaSX = (rol) => (rol.startsWith("CC") ? "CC" : rol);
const sinMarcasSX = (t) => t.replace(/\*/g, "");
const minusSX = (t) => (/^[A-ZÁÉÍÓÚ][a-záéíóúñ]/.test(t) && !/^(María|Pedro|Ana|Luis|Lucía|Granada)/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);

function parseOracionSX(str) {
  const grupos = str.split(" | ").map((g) => {
    const m = g.match(/^([A-Za-z]+)(?:\(([a-z]+)\))?:(.+)$/);
    return { rol: m[1], pron: m[2] || null, texto: sinMarcasSX(m[3]), nucleos: (m[3].match(/\*([^\s]+)/g) || []).map((x) => x.slice(1)) };
  });
  const escritos = grupos.filter((g) => g.rol !== "SO");
  const texto = escritos.map((g) => g.texto).join(" ") + ".";
  const roles = grupos.map((g) => g.rol);
  const pasiva = roles.includes("CAg");
  const altas = pasiva || roles.some((r) => CC_ALTAS_SX.includes(r));
  const nComp = roles.filter((r) => !["S", "SO", "V"].includes(r)).length;
  const o = { grupos, texto, pasiva, nominal: roles.includes("A"), omitido: roles.includes("SO"), nivel: altas ? "altas" : nComp <= 1 ? "base" : "normal" };
  o.verbo = grupos.find((g) => g.rol === "V");
  o.sujeto = grupos.find((g) => g.rol === "S" || g.rol === "SO");
  return o;
}

const BANCO_SX = ORACIONES_SX.map(parseOracionSX);
const NIVELES_SX = { acs: ["base"], normal: ["base", "normal"], altas: ["base", "normal", "altas"] };
const oracionesSX = (nivel, filtro) => BANCO_SX.filter((o) => NIVELES_SX[nivel].includes(o.nivel) && (!filtro || filtro(o)));

// ------------------------------------------------------------
// Explicación de cada grupo, con su prueba
// ------------------------------------------------------------
function predicadoSX(o) {
  return o.grupos.filter((g) => !["S", "SO"].includes(g.rol)).map((g) => g.texto).join(" ");
}

// La oración con el grupo cambiado por su pronombre, delante del verbo
// (sin punto final). Al probar el CD se quita el CI para no tener que
// explicar «se lo».
function pruebaPronombreSX(o, g) {
  const partes = [];
  o.grupos.forEach((x) => {
    if (x === g || x.rol === "SO" || (g.rol === "CD" && x.rol === "CI")) return;
    if (x.rol === "V") partes.push(`${g.pron} ${minusSX(x.texto)}`);
    else partes.push(x.texto);
  });
  const frase = partes.join(" ");
  return frase.charAt(0).toUpperCase() + frase.slice(1);
}

function explicaGrupoSX(o, g) {
  const v = minusSX(o.verbo.texto);
  switch (familiaSX(g.rol)) {
    case "SO":
    case "S":
      return g.rol === "SO"
        ? `El sujeto está omitido: no aparece, pero por la terminación del verbo («${v}») sabemos que es «${g.texto}».`
        : `«${g.texto}» es el sujeto: responde a ¿quién ${v}? ${g.nucleos.length > 1 ? `Sus núcleos son «${g.nucleos.join("» y «")}»` : `Su núcleo es «${g.nucleos[0]}»`}, que concuerda${g.nucleos.length > 1 ? "n" : ""} en número con el verbo.${o.pasiva ? " Es un sujeto paciente: recibe la acción." : ""}`;
    case "V":
      if (o.pasiva) return `«${g.texto}» es el verbo en voz pasiva (ser + participio), el núcleo del predicado. Aquí «ser» es un auxiliar, no un verbo copulativo: el predicado es verbal.`;
      return `«${g.texto}» es el verbo, el núcleo del predicado.${o.nominal ? " Es un verbo copulativo (ser, estar o parecer): el predicado es nominal." : " No es ser, estar ni parecer: el predicado es verbal."}`;
    case "A":
      return `«${g.texto}» es el atributo: dice cómo es o cómo está el sujeto con el verbo ${v}. Prueba: se cambia por «lo» → «${pruebaPronombreSX(o, g)}».`;
    case "CD":
      return `«${g.texto}» es el complemento directo: responde a ¿${/^(a|al) /.test(g.texto) ? "a quién" : "qué"} ${v}? Prueba: se cambia por «${g.pron}» → «${pruebaPronombreSX(o, g)}».${/^(a|al) /.test(g.texto) ? " Aunque empiece por «a», es CD porque se cambia por lo o la, no por le." : ""}`;
    case "CI":
      return `«${g.texto}» es el complemento indirecto: responde a ¿a quién ${v}? Prueba: se cambia por «${g.pron}» → «${pruebaPronombreSX(o, g)}».`;
    case "CC":
      return `«${g.texto}» es un complemento circunstancial de ${TIPOS_CC_SX[g.rol].tipo}: responde a ${TIPOS_CC_SX[g.rol].pregunta} ${v}?`;
    case "CAg":
      return `«${g.texto}» es el complemento agente: en la voz pasiva dice quién hace la acción y empieza por «por».`;
    default:
      return "";
  }
}

function analisisSX(o, conTiposCC) {
  const partes = [];
  partes.push(o.omitido ? `Sujeto omitido (${o.sujeto.texto})` : `Sujeto: ${o.sujeto.texto} (núcleo: ${o.sujeto.nucleos.join(" y ")})`);
  partes.push(`Predicado ${o.nominal ? "nominal" : "verbal"}: ${predicadoSX(o)} (núcleo: ${o.verbo.texto})`);
  o.grupos.forEach((g) => {
    const fam = familiaSX(g.rol);
    if (["S", "SO", "V"].includes(g.rol)) return;
    const nombre = fam === "CC" ? (conTiposCC ? `CC de ${TIPOS_CC_SX[g.rol].tipo}` : "CC") : FUNCIONES_SX[fam].corto;
    partes.push(`${mayusSX(nombre)}: ${g.texto}`);
  });
  return partes.join(". ") + ".";
}
const mayusSX = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// La oración con un grupo resaltado (HTML).
function oracionMarcadaSX(o, g) {
  const html = o.grupos.filter((x) => x.rol !== "SO").map((x) => (x === g ? `<span class="target-word">${x.texto}</span>` : x.texto)).join(" ");
  return html + ".";
}

// ------------------------------------------------------------
// Tipos de oración y voz (preguntas sueltas)
// ------------------------------------------------------------
const TIPOS_ORACION_SX = {
  Enunciativa: "informa de algo: afirma o niega un hecho",
  Interrogativa: "pregunta algo y va entre signos de interrogación",
  Exclamativa: "expresa una emoción intensa y va entre signos de exclamación",
  Imperativa: "da una orden, un ruego o un consejo",
  Desiderativa: "expresa un deseo (ojalá, que...)",
  Dubitativa: "expresa duda o posibilidad (quizás, tal vez, a lo mejor)",
};
const TIPO_ORACION_ENTRIES = [
  ["Hace frío.", "Enunciativa"], ["El perro ladra en el jardín.", "Enunciativa"], ["No me gusta el pescado.", "Enunciativa"], ["Mañana no hay clase.", "Enunciativa"],
  ["¿Hace frío?", "Interrogativa"], ["¿Vienes a la fiesta?", "Interrogativa"], ["¿Dónde has dejado las llaves?", "Interrogativa"],
  ["¡Qué frío hace!", "Exclamativa"], ["¡Qué alegría verte!", "Exclamativa"], ["¡Cuánto has crecido!", "Exclamativa"],
  ["Abrígate.", "Imperativa"], ["Cierra la puerta, por favor.", "Imperativa"], ["No corráis por el pasillo.", "Imperativa"],
  ["Ojalá no haga frío.", "Desiderativa"], ["Ojalá apruebe el examen.", "Desiderativa"], ["Que tengas un buen viaje.", "Desiderativa"],
  ["Quizás haga frío.", "Dubitativa"], ["Tal vez llueva mañana.", "Dubitativa"], ["A lo mejor vamos al cine.", "Dubitativa"],
].map(([sentence, tipo]) => ({ sentence, tipo }));

const VOZ_ENTRIES = [
  ["El perro muerde la pelota.", "Activa"], ["La pelota es mordida por el perro.", "Pasiva"],
  ["María escribió la carta.", "Activa"], ["La carta fue escrita por María.", "Pasiva"],
  ["El gato cazó al ratón.", "Activa"], ["El ratón fue cazado por el gato.", "Pasiva"],
  ["La profesora corrigió los deberes.", "Activa"], ["Los deberes fueron corregidos por la profesora.", "Pasiva"],
  ["Los bomberos apagaron el incendio.", "Activa"], ["El incendio fue apagado por los bomberos.", "Pasiva"],
  ["Cervantes escribió el Quijote.", "Activa"], ["El Quijote fue escrito por Cervantes.", "Pasiva"],
].map(([sentence, voz]) => ({ sentence, voz }));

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

function setsEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const v of a) if (!b.has(v)) return false;
  return true;
}

const PISTA_SUJETO_SX = "Busca el verbo y pregúntale ¿quién? Si no hay ninguna palabra que responda, el sujeto está omitido. Comprueba que concuerda: si cambias el sujeto a plural, el verbo cambia también.";
const PISTA_FUNCION_SX = "Sujeto: ¿quién? Atributo: va con ser, estar o parecer y dice cómo es. CD: se cambia por lo, la, los, las. CI: se cambia por le, les. CC: dónde, cuándo, cómo, cuánto...";

// ------------------------------------------------------------
// Generadores de preguntas sueltas
// ------------------------------------------------------------
function genSujetoSX(nivel) {
  const o = pick(oracionesSX(nivel));
  const otros = o.grupos.filter((g) => !["S", "SO", "V"].includes(g.rol)).map((g) => g.texto);
  const correcta = o.omitido ? "Sujeto omitido" : o.sujeto.texto;
  const opciones = [...new Set([correcta, ...(o.omitido ? [] : ["Sujeto omitido"]), ...otros, o.verbo.texto])].slice(0, 4);
  return {
    instruction: "¿Cuál es el sujeto de esta oración?",
    displayHTML: o.texto,
    options: opciones,
    correct: correcta,
    hint: PISTA_SUJETO_SX,
    explain: explicaGrupoSX(o, o.sujeto),
  };
}

function genFuncionSX(nivel) {
  const o = pick(oracionesSX(nivel, (x) => nivel !== "acs" || !x.pasiva));
  const g = pick(o.grupos.filter((x) => !["SO", "V"].includes(x.rol)));
  const fams = ["S", "A", "CD", "CI", "CC", ...(nivel === "altas" ? ["CAg"] : [])];
  return {
    instruction: "¿Qué función cumple el grupo resaltado?",
    displayHTML: oracionMarcadaSX(o, g),
    options: fams.map((f) => FUNCIONES_SX[f].nombre),
    keepOrder: true,
    correct: FUNCIONES_SX[familiaSX(g.rol)].nombre,
    hint: PISTA_FUNCION_SX,
    explain: explicaGrupoSX(o, g),
  };
}

function genTipoCCSX(nivel) {
  const o = pick(oracionesSX(nivel, (x) => x.grupos.some((g) => familiaSX(g.rol) === "CC")));
  const g = pick(o.grupos.filter((x) => familiaSX(x.rol) === "CC"));
  const tipos = Object.keys(TIPOS_CC_SX).filter((k) => nivel === "altas" || !CC_ALTAS_SX.includes(k));
  return {
    instruction: "¿De qué tipo es el complemento circunstancial resaltado?",
    displayHTML: oracionMarcadaSX(o, g),
    options: tipos.map((k) => `de ${TIPOS_CC_SX[k].tipo}`),
    keepOrder: true,
    correct: `de ${TIPOS_CC_SX[g.rol].tipo}`,
    hint: "Hazle preguntas al verbo: ¿dónde? (lugar), ¿cuándo? (tiempo), ¿cómo? (modo), ¿cuánto? (cantidad)" + (nivel === "altas" ? ", ¿con quién? (compañía), ¿con qué? (instrumento)." : "."),
    explain: explicaGrupoSX(o, g),
  };
}

function genAtributoSX(nivel) {
  const o = pick(oracionesSX(nivel, (x) => x.nominal));
  const a = o.grupos.find((g) => g.rol === "A");
  const ultima = a.texto.split(" ").slice(-1)[0];
  const opciones = [...new Set([a.texto, ...(ultima !== a.texto ? [ultima] : []), o.sujeto.texto, o.verbo.texto])];
  return {
    instruction: "¿Cuál es el atributo de esta oración?",
    displayHTML: o.texto,
    options: opciones,
    correct: a.texto,
    hint: "El atributo va con ser, estar o parecer, dice cómo es o cómo está el sujeto y se puede cambiar por «lo». Coge el grupo entero.",
    explain: explicaGrupoSX(o, a) + (ultima !== a.texto ? ` El atributo es el grupo completo, no solo «${ultima}».` : ""),
  };
}

function genTipoOracionSX() {
  const e = pick(TIPO_ORACION_ENTRIES);
  const otros = shuffle(Object.keys(TIPOS_ORACION_SX).filter((t) => t !== e.tipo)).slice(0, 3);
  return {
    instruction: "¿Qué tipo de oración es esta?",
    displayHTML: e.sentence,
    options: [e.tipo, ...otros],
    correct: e.tipo,
    hint: "Fíjate en los signos (¿? ¡!) y en palabras como ojalá (deseo) o quizás, tal vez (duda). Si da una orden, es imperativa.",
    explain: `Es ${e.tipo.toLowerCase()}: ${TIPOS_ORACION_SX[e.tipo]}.`,
  };
}

function genVozSX() {
  const e = pick(VOZ_ENTRIES);
  return {
    instruction: "¿Esta oración está en voz activa o pasiva?",
    displayHTML: e.sentence,
    options: ["Activa", "Pasiva"],
    keepOrder: true,
    correct: e.voz,
    hint: "En la pasiva el verbo es ser + participio (es mordida, fue escrita) y suele aparecer «por» + quien hace la acción.",
    explain: e.voz === "Pasiva"
      ? "Es pasiva: el verbo es ser + participio y el sujeto recibe la acción; quien la hace aparece con «por» (complemento agente)."
      : "Es activa: el sujeto es quien hace la acción.",
  };
}

const SECONDARY_GENERATORS = { sujeto: genSujetoSX, funcion: genFuncionSX, cc: genTipoCCSX, atributo: genAtributoSX, tipo: genTipoOracionSX, voz: genVozSX };
const QUIZ_ACS_MODES = ["sujeto", "tipo"];

const SINTACTICO_DIFFICULTY_EXPLANATIONS = {
  acs: {
    badge: "ACS · 2 cursos de retraso",
    title: "Oraciones más sencillas y menos opciones",
    text: "Para el alumnado con adaptación curricular significativa se usan oraciones cortas con un solo complemento como mucho. En las preguntas sueltas se practica encontrar el sujeto (o ver que está omitido) y el tipo de oración.",
    example: "«El perro ladra mucho.» → sujeto: el perro · predicado verbal · CC",
  },
  dislexia: {
    badge: "Dislexia",
    title: "Mismo nivel, lectura más cómoda",
    text: "Se mantiene el mismo contenido en los dos juegos, pero con una tipografía más legible.",
    example: "«María compra un regalo.» → misma actividad, más fácil de leer",
  },
  tdah: {
    badge: "TDAH · Dificultades de atención",
    title: "Un solo tipo de pregunta cada vez",
    text: "El primer juego (sujeto, predicado y complementos) ya presenta un solo paso cada vez. En las preguntas sueltas se practica sin el modo «Mezcla», para mantener mejor la atención.",
    example: "Solo preguntas de «¿Cuál es el sujeto?» hasta que cambies de modo tú mismo",
  },
  discalculia: {
    badge: "Discalculia",
    title: "Mismo nivel que la clase",
    text: "La discalculia afecta al cálculo y al sentido del número, no a la lengua: aquí se practica el mismo contenido que el resto de la clase. Si además hay dificultades de lectura, usa la adaptación de dislexia.",
    example: "Mismas preguntas y mismos pasos que sin adaptación",
  },
  altas: {
    badge: "Altas capacidades",
    title: "Dos complementos, tipos de CC y voz pasiva",
    text: "Se practica con oraciones de dos complementos, se distinguen los complementos circunstanciales de compañía e instrumento y aparecen la voz pasiva, el sujeto paciente y el complemento agente. Las preguntas sueltas empiezan en «Función de cada grupo».",
    example: "«La carta fue escrita por María.» → por María: complemento agente",
  },
  disgrafia: {
    badge: "Disgrafía",
    title: "Ya se responde pulsando, sin escribir",
    text: "Los dos juegos ya funcionan pulsando palabras, botones y chips de opción, así que no hace falta ningún cambio: no requieren escribir nada.",
    example: "Selecciona las palabras del sujeto pulsándolas → sin necesidad de escribir",
  },
};

document.addEventListener("DOMContentLoaded", () => {
  initTabs();

  const restartCallbacks = [];
  const diff = initDifficultySelector("difficulty-select", (value) => {
    renderDifficultyBox("difficulty-box", value, SINTACTICO_DIFFICULTY_EXPLANATIONS);
    restartCallbacks.forEach((fn) => fn());
  });
  renderDifficultyBox("difficulty-box", diff.get(), SINTACTICO_DIFFICULTY_EXPLANATIONS);

  if (document.getElementById("sx-frase")) initExplore();
  if (document.getElementById("word-tokens")) {
    initGame(diff, (fn) => restartCallbacks.push(fn));
  }
  if (document.getElementById("quiz-answer-buttons")) {
    initSecondaryQuiz(diff, (fn) => restartCallbacks.push(fn));
  }
  initPracticaModePicker();
});

function initPracticaModePicker() {
  const picker = document.getElementById("practica-mode-picker");
  if (!picker) return;
  const btns = picker.querySelectorAll("[data-pmode]");
  const panels = {
    analisis: document.getElementById("practica-analisis"),
    quiz: document.getElementById("practica-quiz"),
  };

  function setMode(pmode) {
    Object.entries(panels).forEach(([key, el]) => {
      if (el) el.style.display = key === pmode ? "" : "none";
    });
    btns.forEach((b) => b.classList.toggle("active", b.dataset.pmode === pmode));
  }

  btns.forEach((btn) => btn.addEventListener("click", () => setMode(btn.dataset.pmode)));
  setMode("analisis");
}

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
// EXPLORA: analizador de oraciones por colores
// ============================================================
function initExplore() {
  let n = 0;
  let sel = null;
  document.getElementById("sx-leyenda").innerHTML = ["S", "V", "A", "CD", "CI", "CC", "CAg"]
    .map((f) => `<span class="mf-chip mf-c-${COLOR_SX[f]}">${f === "V" ? "verbo" : FUNCIONES_SX[f].corto}</span>`).join("");

  function render() {
    const o = BANCO_SX[n];
    document.getElementById("sx-frase").innerHTML = o.grupos.filter((g) => g.rol !== "SO").map((g, i) =>
      `<button type="button" class="mf-chip mf-c-${COLOR_SX[familiaSX(g.rol)]}${g === sel ? " active" : ""}" data-sx="${o.grupos.indexOf(g)}">${g.texto}</button>`).join(" ") + ".";
    document.querySelectorAll("[data-sx]").forEach((b) => b.addEventListener("click", () => { sel = o.grupos[Number(b.dataset.sx)]; render(); }));
    const resumen = `<p><strong>${o.omitido ? `Sujeto omitido (${o.sujeto.texto})` : `Sujeto: ${o.sujeto.texto}`}</strong> · <strong>Predicado ${o.nominal ? "nominal" : "verbal"}:</strong> ${predicadoSX(o)}</p>`;
    const detalle = sel ? `<p>${explicaGrupoSX(o, sel)}</p>` : `<p>Pulsa un grupo de palabras para ver qué función cumple y cómo se comprueba.</p>${o.omitido ? `<p>${explicaGrupoSX(o, o.sujeto)}</p>` : ""}`;
    document.getElementById("sx-detalle").innerHTML = resumen + detalle;
  }

  document.getElementById("sx-otra").addEventListener("click", () => {
    n = (n + 1 + Math.floor(Math.random() * (BANCO_SX.length - 1))) % BANCO_SX.length;
    sel = null;
    render();
  });
  render();
}

// ============================================================
// PRÁCTICA 2: preguntas sueltas
// ============================================================
function initSecondaryQuiz(diff, registerRestart) {
  const els = {
    card: document.getElementById("practica-quiz"),
    modeBtns: document.querySelectorAll("#quiz-mode-picker [data-mode]"),
    instructions: document.getElementById("quiz-instructions"),
    sentenceDisplay: document.getElementById("quiz-sentence"),
    answerButtons: document.getElementById("quiz-answer-buttons"),
    feedback: document.getElementById("quiz-feedback"),
    nextBtn: document.getElementById("quiz-next"),
    hintBtn: document.getElementById("quiz-hint-btn"),
    hintBox: document.getElementById("quiz-hint-box"),
    scoreOk: document.getElementById("score-ok-2"),
    scoreKo: document.getElementById("score-ko-2"),
  };

  let scoreOk = 0;
  let scoreKo = 0;
  let mode = "sujeto";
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
      b.disabled = (acs && m !== "mezcla" && !QUIZ_ACS_MODES.includes(m)) || (m === "mezcla" && diff.is("tdah"));
    });
    if (acs && mode !== "mezcla" && !QUIZ_ACS_MODES.includes(mode)) setActiveMode("sujeto");
    else if (diff.is("altas")) setActiveMode("funcion");
    else if (diff.is("tdah") && mode === "mezcla") setActiveMode("sujeto");
    if (els.card) els.card.classList.toggle("difficulty-readable", diff.is("dislexia"));
  }

  registerRestart(() => {
    applyDifficultyUI();
    startQuizRound();
  });

  function pickQuestion() {
    let q;
    let tries = 0;
    do {
      const m = mode === "mezcla" ? pick(diff.is("acs") ? QUIZ_ACS_MODES : Object.keys(SECONDARY_GENERATORS)) : mode;
      q = SECONDARY_GENERATORS[m](nivel());
      tries++;
    } while (q.displayHTML + q.correct === lastKey && tries < 10);
    lastKey = q.displayHTML + q.correct;
    return q;
  }

  function startQuizRound() {
    current = pickQuestion();
    els.instructions.textContent = current.instruction;
    els.sentenceDisplay.innerHTML = current.displayHTML;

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
      btn.addEventListener("click", () => chooseQuizAnswer(opt, btn));
      els.answerButtons.appendChild(btn);
    });
  }

  function chooseQuizAnswer(chosen, btn) {
    const correct = current.correct;
    const isCorrect = chosen === correct;

    if (isCorrect) scoreOk++;
    else scoreKo++;
    AppProgress.record("sintactico", isCorrect);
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
      startQuizRound();
    });
  });

  els.hintBtn.addEventListener("click", () => {
    els.hintBox.innerHTML = `<strong>Pista:</strong> ${current.hint}`;
    els.hintBox.classList.add("show");
  });
  els.nextBtn.addEventListener("click", startQuizRound);

  applyDifficultyUI();
  startQuizRound();
}

// ============================================================
// PRÁCTICA 1: análisis por pasos (sujeto → predicado → complementos)
// ============================================================
// Las oraciones pasivas se trabajan aparte (no tienen CD, CI ni CC aquí).
function paraPasosSX(o) {
  const words = [];
  const indices = [];
  o.grupos.forEach((g) => {
    if (g.rol === "SO") return;
    g.texto.split(" ").forEach((w) => {
      if (g.rol === "S") indices.push(words.length);
      words.push(w);
    });
  });
  const complements = [...new Set(o.grupos.map((g) => familiaSX(g.rol)).filter((f) => ["CD", "CI", "CC"].includes(f)))];
  return { o, words, subject: o.omitido ? { omitted: true } : { indices }, predicateType: o.nominal ? "nominal" : "verbal", complements };
}
const SENTENCES = BANCO_SX.filter((o) => !o.pasiva).map(paraPasosSX);
const SINTACTICO_EASY_SENTENCES = SENTENCES.filter((s) => s.o.nivel === "base");
const SINTACTICO_ALTAS_SENTENCES = SENTENCES.filter((s) => s.o.nivel !== "base");

function initGame(diff, registerRestart) {
  const els = {
    card: document.getElementById("practica-analisis"),
    stepSubject: document.getElementById("step-subject"),
    stepPredtype: document.getElementById("step-predtype"),
    stepComplements: document.getElementById("step-complements"),
    wordTokens: document.getElementById("word-tokens"),
    omittedToggle: document.getElementById("omitted-toggle"),
    checkSubjectBtn: document.getElementById("check-subject"),
    sentenceAfterSubject: document.getElementById("sentence-after-subject"),
    ptButtons: document.querySelectorAll("#step-predtype [data-pt]"),
    compChips: document.querySelectorAll("#complement-chips [data-comp]"),
    checkComplementsBtn: document.getElementById("check-complements"),
    feedback: document.getElementById("feedback"),
    nextBtn: document.getElementById("next-sentence"),
    scoreOk: document.getElementById("score-ok"),
    scoreKo: document.getElementById("score-ko"),
    progressFill: document.getElementById("progress-fill"),
  };

  let scoreOk = 0;
  let scoreKo = 0;
  let lastSentence = null;
  let current, selected, omitted, subjectAttempts, roundOk;
  let chosenComplements = new Set();

  function pool() {
    if (diff.is("acs")) return SINTACTICO_EASY_SENTENCES;
    if (diff.is("altas")) return SINTACTICO_ALTAS_SENTENCES;
    return SENTENCES.filter((s) => s.o.nivel !== "altas");
  }

  function applyDifficultyUI() {
    if (els.card) els.card.classList.toggle("difficulty-readable", diff.is("dislexia"));
  }

  registerRestart(() => {
    applyDifficultyUI();
    startRound();
  });

  function pickSentence() {
    const source = pool();
    let entry;
    do {
      entry = source[Math.floor(Math.random() * source.length)];
    } while (source.length > 1 && entry === lastSentence);
    lastSentence = entry;
    return entry;
  }

  function setProgress(percent) {
    els.progressFill.style.width = percent + "%";
  }

  function clearFeedback() {
    els.feedback.classList.remove("show", "ok", "ko");
    els.feedback.innerHTML = "";
  }

  function showTempMessage(msg) {
    els.feedback.classList.add("show");
    els.feedback.classList.remove("ok", "ko");
    els.feedback.innerHTML = `<p>${msg}</p>`;
  }

  function renderTokens(locked) {
    els.wordTokens.innerHTML = "";
    current.words.forEach((word, i) => {
      const chip = document.createElement("button");
      chip.className = "syllable-chip" + (selected.has(i) ? " selected" : "");
      chip.textContent = word;
      if (!locked) {
        chip.addEventListener("click", () => {
          if (omitted) return;
          if (selected.has(i)) selected.delete(i);
          else selected.add(i);
          chip.classList.toggle("selected", selected.has(i));
        });
      } else {
        chip.disabled = true;
      }
      els.wordTokens.appendChild(chip);
    });
  }

  function startRound() {
    current = pickSentence();
    selected = new Set();
    omitted = false;
    subjectAttempts = 0;
    roundOk = { subject: null, predtype: null, complements: null };
    chosenComplements = new Set();

    els.stepSubject.style.display = "";
    els.stepPredtype.style.display = "none";
    els.stepComplements.style.display = "none";
    els.nextBtn.style.display = "none";
    els.checkSubjectBtn.disabled = false;
    els.omittedToggle.classList.remove("active");
    setProgress(0);

    clearFeedback();
    renderTokens(false);
  }

  els.omittedToggle.addEventListener("click", () => {
    omitted = !omitted;
    els.omittedToggle.classList.toggle("active", omitted);
    if (omitted) {
      selected.clear();
      renderTokens(false);
    }
  });

  function subjectPhrase() {
    return current.subject.omitted ? `sujeto omitido (${current.o.sujeto.texto})` : current.o.sujeto.texto;
  }

  function checkSubject() {
    subjectAttempts++;
    let isCorrect;
    if (current.subject.omitted) {
      isCorrect = omitted;
    } else {
      isCorrect = !omitted && setsEqual(selected, new Set(current.subject.indices));
    }

    if (isCorrect) {
      roundOk.subject = true;
      clearFeedback();
      goToPredType();
      return;
    }

    if (subjectAttempts >= 2) {
      roundOk.subject = false;
      if (current.subject.omitted) {
        omitted = true;
        els.omittedToggle.classList.add("active");
        selected.clear();
      } else {
        selected = new Set(current.subject.indices);
        omitted = false;
        els.omittedToggle.classList.remove("active");
      }
      renderTokens(true);
      els.checkSubjectBtn.disabled = true;
      showTempMessage(`El sujeto es: <strong>${subjectPhrase()}</strong>. ${explicaGrupoSX(current.o, current.o.sujeto)}`);
      setTimeout(() => {
        clearFeedback();
        goToPredType();
      }, 2500);
    } else {
      showTempMessage(`Todavía no es correcto. ${PISTA_SUJETO_SX}`);
    }
  }

  function goToPredType() {
    setProgress(50);
    els.stepSubject.style.display = "none";
    els.stepPredtype.style.display = "";

    els.sentenceAfterSubject.innerHTML = current.words
      .map((w, i) => (!current.subject.omitted && current.subject.indices.includes(i) ? `<span class="tag-subject">${w}</span>` : w))
      .join(" ") + (current.subject.omitted ? ` <span class="tag-subject">(sujeto omitido)</span>` : "");

    els.ptButtons.forEach((b) => {
      b.disabled = false;
      b.classList.remove("correct", "incorrect");
    });
  }

  function choosePredType(answer, btn) {
    const isCorrect = answer === current.predicateType;
    roundOk.predtype = isCorrect;

    els.ptButtons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.pt === current.predicateType) b.classList.add("correct");
      else if (b === btn && !isCorrect) b.classList.add("incorrect");
    });

    setTimeout(() => {
      if (current.predicateType === "verbal") {
        goToComplements();
      } else {
        showFinalFeedback();
      }
    }, 1000);
  }

  function goToComplements() {
    setProgress(75);
    els.stepPredtype.style.display = "none";
    els.stepComplements.style.display = "";

    els.compChips.forEach((c) => {
      c.classList.remove("selected", "correct", "incorrect");
      c.disabled = false;
    });
  }

  els.compChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const comp = chip.dataset.comp;
      if (comp === "NINGUNO") {
        chosenComplements.clear();
        chosenComplements.add("NINGUNO");
      } else {
        chosenComplements.delete("NINGUNO");
        if (chosenComplements.has(comp)) chosenComplements.delete(comp);
        else chosenComplements.add(comp);
      }
      els.compChips.forEach((c) => c.classList.toggle("selected", chosenComplements.has(c.dataset.comp)));
    });
  });

  function checkComplements() {
    const correctSet = new Set(current.complements.length ? current.complements : ["NINGUNO"]);
    const isCorrect = setsEqual(chosenComplements, correctSet);
    roundOk.complements = isCorrect;

    els.compChips.forEach((c) => {
      c.disabled = true;
      if (correctSet.has(c.dataset.comp)) c.classList.add("correct");
      else if (chosenComplements.has(c.dataset.comp) && !correctSet.has(c.dataset.comp)) c.classList.add("incorrect");
    });

    setTimeout(showFinalFeedback, 1000);
  }

  function showFinalFeedback() {
    setProgress(100);
    els.stepComplements.style.display = "none";

    const allCorrect =
      roundOk.subject &&
      roundOk.predtype &&
      (current.predicateType === "nominal" || roundOk.complements);

    if (allCorrect) scoreOk++;
    else scoreKo++;
    AppProgress.record("sintactico", allCorrect);
    els.scoreOk.textContent = scoreOk;
    els.scoreKo.textContent = scoreKo;

    const o = current.o;
    let bodyHtml = `<p><strong>Sujeto:</strong> ${subjectPhrase()}</p>`;
    bodyHtml += `<p><strong>Predicado ${o.nominal ? "nominal" : "verbal"}:</strong> ${predicadoSX(o)} (núcleo: ${o.verbo.texto})</p>`;
    const grupos = o.grupos.filter((g) => !["S", "SO", "V"].includes(g.rol));
    bodyHtml += grupos.length
      ? grupos.map((g) => `<p>${explicaGrupoSX(o, g)}</p>`).join("")
      : "<p>Este predicado verbal no lleva complementos: solo tiene el verbo.</p>";

    els.feedback.classList.add("show", allCorrect ? "ok" : "ko");
    els.feedback.innerHTML = `
      <p class="feedback-title">${allCorrect ? "Correcto" : "Revisemos esta oración"}</p>
      <span class="accented-word">${o.texto}</span>
      ${bodyHtml}
    `;

    els.nextBtn.style.display = "";
  }

  els.checkSubjectBtn.addEventListener("click", checkSubject);
  els.ptButtons.forEach((btn) => btn.addEventListener("click", () => choosePredType(btn.dataset.pt, btn)));
  els.checkComplementsBtn.addEventListener("click", checkComplements);
  els.nextBtn.addEventListener("click", startRound);

  applyDifficultyUI();
  startRound();
}

// ---------------- Ficha ----------------
const sinEtiquetasSX = (t) => t.replace(/<[^>]+>/g, "");
function fichaSujetoSX(nivel) {
  return oracionesSX(nivel).map((o) => ({
    pregunta: `Escribe el sujeto de la oración «${o.texto}». Si no aparece, escribe «sujeto omitido» y di cuál es.`,
    respuesta: o.omitido ? `Sujeto omitido (${o.sujeto.texto}).` : `${o.sujeto.texto}. Núcleo: ${o.sujeto.nucleos.join(" y ")}.`,
    opciones: [...new Set([o.omitido ? "Sujeto omitido" : o.sujeto.texto, ...(o.omitido ? [] : ["Sujeto omitido"]), ...o.grupos.filter((g) => !["S", "SO", "V"].includes(g.rol)).map((g) => g.texto), o.verbo.texto])].slice(0, 4),
  }));
}
function fichaPredicadoSX(nivel) {
  return oracionesSX(nivel, (o) => !o.pasiva).map((o) => {
    const a = o.grupos.find((g) => g.rol === "A");
    return {
      pregunta: `En «${o.texto}», ¿el predicado es nominal o verbal? Si es nominal, escribe el atributo.`,
      respuesta: o.nominal ? `Nominal (verbo ${o.verbo.texto}). Atributo: ${a.texto}.` : `Verbal: el verbo «${o.verbo.texto}» no es ser, estar ni parecer.`,
      opciones: ["Predicado nominal", "Predicado verbal"],
    };
  });
}
function fichaFuncionSX(nivel, conTiposCC) {
  const fams = ["S", "A", "CD", "CI", "CC", ...(nivel === "altas" ? ["CAg"] : [])];
  return oracionesSX(nivel).flatMap((o) => o.grupos.filter((g) => !["S", "SO", "V"].includes(g.rol)).map((g) => {
    const fam = familiaSX(g.rol);
    const nombre = fam === "CC" && conTiposCC ? `Complemento circunstancial de ${TIPOS_CC_SX[g.rol].tipo}` : FUNCIONES_SX[fam].nombre;
    return {
      pregunta: `En «${o.texto}», ¿qué función cumple «${g.texto}»?${g.pron ? " Compruébalo con un pronombre." : ""}`,
      respuesta: `${nombre}. ${sinEtiquetasSX(explicaGrupoSX(o, g))}`,
      opciones: [nombre, ...shuffle(fams.filter((f) => f !== fam)).slice(0, 3).map((f) => FUNCIONES_SX[f].nombre)],
    };
  }));
}
function fichaAnalisisSX(nivel, conTiposCC, filtro) {
  return oracionesSX(nivel, filtro).map((o) => ({
    pregunta: `Analiza la oración «${o.texto}»: sujeto y núcleo, predicado (nominal o verbal) y núcleo, y complementos${conTiposCC ? " (di de qué tipo es cada CC)" : ""}.`,
    respuesta: analisisSX(o, conTiposCC),
    // En disgrafía: etiquetas cortas para copiar debajo de cada grupo.
    opciones: ["Sujeto", "Sujeto omitido", "Predicado nominal", "Predicado verbal", "Atributo", "CD", "CI", "CC", ...(o.nivel === "altas" ? ["C. agente"] : [])],
  }));
}
function fichaTipoSX() {
  return TIPO_ORACION_ENTRIES.map((e) => ({
    pregunta: `¿Qué tipo de oración es «${e.sentence}»?`,
    respuesta: `${e.tipo}: ${TIPOS_ORACION_SX[e.tipo]}.`,
    opciones: [e.tipo, ...shuffle(Object.keys(TIPOS_ORACION_SX).filter((t) => t !== e.tipo)).slice(0, 3)],
  }));
}
function fichaVozSX() {
  return VOZ_ENTRIES.map((e) => ({
    pregunta: `¿La oración «${e.sentence}» está en voz activa o pasiva?`,
    respuesta: e.voz === "Pasiva" ? "Pasiva: ser + participio y complemento agente con «por»." : "Activa: el sujeto hace la acción.",
    opciones: ["Activa", "Pasiva"],
  }));
}
const fichaModoSX = (pool) => ({ pool, field: "respuesta", question: (e) => e.pregunta, selfContained: true, answerFn: (e) => e.respuesta, optionsFn: (e) => e.opciones });

registerLenguaFicha("sintactico", {
  label: "Análisis sintáctico",
  resumen: "Toda oración tiene sujeto (¿quién?) y predicado. Si el verbo es ser, estar o parecer, el predicado es nominal y lleva atributo (se cambia por «lo»). Si no, es verbal y puede llevar CD (se cambia por lo, la, los, las), CI (se cambia por le, les) y CC (dónde, cuándo, cómo, cuánto).",
  easyMode: "acs",
  altasMode: "altas",
  defaultMode: ["sujeto", "predicado", "funcion", "tipo"],
  porCurso: { 6: ["funcion", "analisis", "voz", "tipo"] },
  pools: {
    acs: fichaModoSX([...fichaSujetoSX("acs"), ...fichaPredicadoSX("acs")]),
    sujeto: fichaModoSX(fichaSujetoSX("normal")),
    predicado: fichaModoSX(fichaPredicadoSX("normal")),
    funcion: fichaModoSX(fichaFuncionSX("normal", false)),
    analisis: fichaModoSX(fichaAnalisisSX("normal", true, (o) => o.nivel === "normal")),
    tipo: fichaModoSX(fichaTipoSX()),
    voz: fichaModoSX(fichaVozSX()),
    altas: fichaModoSX(fichaAnalisisSX("altas", true, (o) => o.nivel !== "base")),
  },
});

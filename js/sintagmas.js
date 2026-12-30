// ============================================================
// Los sintagmas: banco de sintagmas analizados + lógica del quiz
// ============================================================

// ------------------------------------------------------------
// Cada sintagma: «TIPO: palabra/PARTE palabra/PARTE ...».
// Las palabras de una misma parte se unen con «_». En el término de un
// SPrep, el núcleo del término va marcado con *.
//   Det determinante · N núcleo · Ady adyacente (adjetivo)
//   CN complemento del nombre · Mod modificador (adverbio que intensifica)
//   E enlace (preposición) · T término
//   CAdj / CAdv complemento del adjetivo / del adverbio (altas)
// ------------------------------------------------------------
const SINTAGMAS_SG = [
  // Sintagma nominal
  "SN: el/Det perro/N negro/Ady",
  "SN: una/Det casa/N grande/Ady",
  "SN: aquellos/Det libros/N nuevos/Ady",
  "SN: mi/Det hermana/N pequeña/Ady",
  "SN: dos/Det gatos/N blancos/Ady",
  "SN: los/Det niños/N",
  "SN: este/Det árbol/N",
  "SN: agua/N fría/Ady",
  "SN: Lucía/N",
  "SN: ella/N",
  "SN: la/Det casa/N de_mi_abuela/CN",
  "SN: el/Det libro/N de_cuentos/CN",
  "SN: una/Det taza/N de_café/CN",
  "SN: los/Det niños/N de_mi_clase/CN",
  "SN: un/Det vaso/N de_cristal/CN",
  "SN: el/Det agua/N del_río/CN",
  "SN: una/Det camiseta/N roja/Ady de_algodón/CN",
  "SN: el/Det gran/Ady castillo/N de_piedra/CN",
  // Sintagma adjetival
  "SAdj: muy/Mod alto/N",
  "SAdj: tan/Mod simpático/N",
  "SAdj: bastante/Mod difícil/N",
  "SAdj: demasiado/Mod caliente/N",
  "SAdj: muy/Mod cansadas/N",
  "SAdj: feliz/N",
  "SAdj: lleno/N de_agua/CAdj",
  "SAdj: orgulloso/N de_su_hija/CAdj",
  "SAdj: contento/N con_el_regalo/CAdj",
  "SAdj: muy/Mod seguro/N de_sí_mismo/CAdj",
  // Sintagma adverbial
  "SAdv: bastante/Mod lejos/N",
  "SAdv: muy/Mod despacio/N",
  "SAdv: demasiado/Mod tarde/N",
  "SAdv: muy/Mod bien/N",
  "SAdv: aquí/N",
  "SAdv: mañana/N",
  "SAdv: cerca/N de_casa/CAdv",
  "SAdv: lejos/N del_colegio/CAdv",
  "SAdv: delante/N de_la_puerta/CAdv",
  // Sintagma preposicional
  "SPrep: de/E mi_*casa/T",
  "SPrep: con/E mis_*amigos/T",
  "SPrep: para/E el_*colegio/T",
  "SPrep: en/E el_*parque/T",
  "SPrep: sin/E *azúcar/T",
  "SPrep: por/E la_*mañana/T",
  "SPrep: desde/E la_*ventana/T",
  "SPrep: hacia/E el_*mar/T",
  "SPrep: a/E mi_*abuela/T",
  "SPrep: con/E una_*sonrisa_enorme/T",
];

const TIPOS_SG = {
  SN: { nombre: "Sintagma nominal", corto: "SN", cat: "un sustantivo" },
  SAdj: { nombre: "Sintagma adjetival", corto: "SAdj", cat: "un adjetivo" },
  SAdv: { nombre: "Sintagma adverbial", corto: "SAdv", cat: "un adverbio" },
  SPrep: { nombre: "Sintagma preposicional", corto: "SPrep", cat: "una preposición" },
};
const PARTES_SG = {
  Det: "Determinante",
  N: "Núcleo",
  Ady: "Adyacente",
  CN: "Complemento del nombre",
  Mod: "Modificador",
  E: "Enlace",
  T: "Término",
  CAdj: "Complemento del adjetivo",
  CAdv: "Complemento del adverbio",
};
const PARTES_ALTAS_SG = ["CAdj", "CAdv"];
const PRONOMBRES_SG = ["ella", "él", "ellos", "ellas", "nosotros", "yo", "tú"];
// Color de cada parte (reutiliza los colores del análisis morfológico).
const COLOR_SG = { Det: "D", N: "S", Ady: "A", CN: "V", Mod: "R", E: "C", T: "Pr", CAdj: "V", CAdv: "V" };

function parseSintagmaSG(str) {
  const [tipo, resto] = str.split(": ");
  const partes = resto.split(" ").map((p) => {
    const [txt, rol] = p.split("/");
    const palabras = txt.split("_");
    const marcada = palabras.find((w) => w.startsWith("*"));
    return { rol, texto: palabras.join(" ").replace(/\*/g, ""), nucleoTermino: marcada ? marcada.slice(1) : null };
  });
  const roles = partes.map((p) => p.rol);
  const altas = roles.some((r) => PARTES_ALTAS_SG.includes(r)) || (tipo === "SN" && roles.indexOf("Ady") >= 0 && roles.indexOf("Ady") < roles.indexOf("N"));
  const nivel = altas ? "altas" : tipo === "SPrep" || roles.includes("CN") ? "normal" : "base";
  const sg = { tipo, partes, texto: partes.map((p) => p.texto).join(" "), nivel };
  sg.nucleo = partes.find((p) => p.rol === "N");
  return sg;
}

const BANCO_SG = SINTAGMAS_SG.map(parseSintagmaSG);
const NIVELES_SG = { acs: ["base"], normal: ["base", "normal"], altas: ["base", "normal", "altas"] };
const sintagmasSG = (nivel, filtro) => BANCO_SG.filter((s) => NIVELES_SG[nivel].includes(s.nivel) && (!filtro || filtro(s)));

// Qué clase de palabra es el núcleo, para explicarlo.
function catNucleoSG(sg) {
  if (sg.tipo !== "SN") return TIPOS_SG[sg.tipo].cat;
  const w = sg.nucleo.texto;
  if (PRONOMBRES_SG.includes(w)) return "un pronombre";
  if (/^[A-ZÁÉÍÓÚ]/.test(w)) return "un sustantivo (nombre propio)";
  return "un sustantivo";
}

function porQueTipoSG(sg) {
  if (sg.tipo === "SPrep") {
    const e = sg.partes.find((p) => p.rol === "E");
    const t = sg.partes.find((p) => p.rol === "T");
    return `Empieza por «${e.texto}», que es una preposición (el enlace), y la sigue «${t.texto}» (el término): es un sintagma preposicional.`;
  }
  const mod = sg.partes.find((p) => p.rol === "Mod");
  return `Su núcleo es «${sg.nucleo.texto}», que es ${catNucleoSG(sg)}: es un ${TIPOS_SG[sg.tipo].nombre.toLowerCase()}.${mod ? ` «${mod.texto}» es un adverbio, pero solo intensifica al núcleo: no decide el tipo de sintagma.` : ""}`;
}

function explicaParteSG(sg, p) {
  const n = sg.nucleo ? sg.nucleo.texto : "";
  switch (p.rol) {
    case "Det": return `«${p.texto}» es el determinante: va delante del núcleo («${n}») y lo presenta. Concuerda con él en género y número.`;
    case "N": return `«${p.texto}» es el núcleo, la palabra principal. Es ${catNucleoSG(sg)}, por eso el sintagma es ${sg.tipo}.`;
    case "Ady": return `«${p.texto}» es un adyacente: un adjetivo que acompaña al núcleo («${n}») y dice cómo es. Concuerda con él en género y número.`;
    case "CN": return `«${p.texto}» es el complemento del nombre: un sintagma preposicional (empieza por preposición) que completa al núcleo «${n}».`;
    case "Mod": return `«${p.texto}» es el modificador: un adverbio que intensifica al núcleo («${n}»), dice cuánto.`;
    case "E": return `«${p.texto}» es el enlace: la preposición que introduce el sintagma.`;
    case "T": return `«${p.texto}» es el término: el grupo que va detrás de la preposición. Su núcleo es «${p.nucleoTermino}».`;
    case "CAdj": return `«${p.texto}» es el complemento del adjetivo: un sintagma preposicional que completa al adjetivo «${n}».`;
    case "CAdv": return `«${p.texto}» es el complemento del adverbio: un sintagma preposicional que completa al adverbio «${n}».`;
    default: return "";
  }
}

function sintagmaMarcadoSG(sg, parte) {
  return sg.partes.map((p) => (p === parte ? `<span class="target-word">${p.texto}</span>` : p.texto)).join(" ");
}

// ------------------------------------------------------------
// Sintagmas dentro de una oración: [grupo] y su tipo; ! = altas.
// ------------------------------------------------------------
const ORACIONES_SG = [
  ["Los niños juegan [en el patio].", "SPrep"],
  ["[Mi hermana pequeña] canta muy bien.", "SN"],
  ["El examen era [muy fácil].", "SAdj"],
  ["Vivimos [bastante lejos].", "SAdv"],
  ["[La casa de mi abuela] tiene jardín.", "SN"],
  ["Llegaron [muy tarde].", "SAdv"],
  ["Ana viaja [con sus primos].", "SPrep"],
  ["[Ellos] juegan al fútbol.", "SN"],
  ["Mi perro es [muy juguetón].", "SAdj"],
  ["Compré [un libro de cuentos].", "SN"],
  ["Salimos [por la mañana].", "SPrep"],
  ["La sopa está [demasiado caliente].", "SAdj"],
  ["Lo hizo [muy bien].", "SAdv"],
  ["Este regalo es [para mi madre].", "SPrep"],
  ["Hoy estoy [feliz].", "SAdj"],
  ["Me gusta [el chocolate caliente].", "SN"],
  ["Habla [demasiado deprisa].", "SAdv"],
  ["Mañana iremos [al cine].", "SPrep"],
  ["!El vaso está [lleno de agua].", "SAdj"],
  ["!El colegio está [cerca de mi casa].", "SAdv"],
  ["!Estoy [orgullosa de ti].", "SAdj"],
  ["![El agua del río] está muy fría.", "SN"],
  ["!Se sentó [delante de la puerta].", "SAdv"],
].map(([f, tipo]) => ({ altas: f.startsWith("!"), frase: f.replace(/^!/, ""), tipo }));

const PISTA_SG = "Busca la palabra principal (el núcleo) y mira qué clase de palabra es: sustantivo o pronombre → SN; adjetivo → SAdj; adverbio → SAdv. Si empieza por una preposición (a, de, con, en, para, por...) → SPrep.";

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

// ------------------------------------------------------------
// Generadores
// ------------------------------------------------------------
function opcionesTipoSG(nivel) {
  return nivel === "acs" ? ["SN", "SAdj", "SAdv"] : ["SN", "SAdj", "SAdv", "SPrep"];
}

function genClasificarSG(nivel) {
  const sg = pick(sintagmasSG(nivel));
  return {
    instruction: "¿Qué tipo de sintagma es?",
    displayHTML: sg.texto,
    options: opcionesTipoSG(nivel),
    keepOrder: true,
    correct: sg.tipo,
    hint: PISTA_SG,
    explain: porQueTipoSG(sg),
  };
}

function genNucleoSG(nivel) {
  const sg = pick(sintagmasSG(nivel, (s) => s.partes.length > 1 && (s.tipo !== "SPrep" || nivel === "altas")));
  if (sg.tipo === "SPrep") {
    const t = sg.partes.find((p) => p.rol === "T");
    const palabras = [...new Set(sg.texto.split(" "))];
    return {
      instruction: "¿Cuál es el núcleo del término de este sintagma preposicional?",
      displayHTML: sg.texto,
      options: palabras.slice(0, 5),
      keepOrder: true,
      correct: t.nucleoTermino,
      hint: "Quita la preposición: lo que queda es el término. Su núcleo es el sustantivo (o pronombre) principal.",
      explain: explicaParteSG(sg, t),
    };
  }
  const palabras = [...new Set(sg.texto.split(" "))];
  return {
    instruction: "¿Cuál es el núcleo de este sintagma?",
    displayHTML: sg.texto,
    options: palabras.length > 5 ? [sg.nucleo.texto, ...shuffle(palabras.filter((w) => w !== sg.nucleo.texto)).slice(0, 4)] : palabras,
    keepOrder: palabras.length <= 5,
    correct: sg.nucleo.texto,
    hint: "El núcleo es la palabra más importante: las demás la acompañan o la completan. Si la quitas, el grupo deja de tener sentido.",
    explain: explicaParteSG(sg, sg.nucleo) + (sg.partes.some((p) => p.rol === "Mod") ? ` El adverbio que va delante solo dice cuánto.` : ""),
  };
}

function genParteSG(nivel) {
  const sg = pick(sintagmasSG(nivel, (s) => s.partes.length > 1));
  const parte = pick(sg.partes);
  const roles = { SN: ["Det", "N", "Ady", "CN"], SAdj: ["Mod", "N"], SAdv: ["Mod", "N"], SPrep: ["E", "T"] }[sg.tipo].slice();
  if (nivel === "altas" && sg.tipo === "SAdj") roles.push("CAdj");
  if (nivel === "altas" && sg.tipo === "SAdv") roles.push("CAdv");
  // Siempre al menos tres opciones: se añaden partes de otros sintagmas.
  const extra = ["Det", "Mod", "E", "Ady"].filter((r) => !roles.includes(r));
  while (roles.length < 3) roles.push(extra.shift());
  return {
    instruction: "¿Qué parte del sintagma es la resaltada?",
    displayHTML: sintagmaMarcadoSG(sg, parte),
    options: roles.map((r) => PARTES_SG[r]),
    keepOrder: true,
    correct: PARTES_SG[parte.rol],
    hint: "Primero encuentra el núcleo. Delante del sustantivo va el determinante; un adjetivo que lo acompaña es adyacente; si empieza por preposición, es un complemento (o el enlace + término, en el SPrep).",
    explain: explicaParteSG(sg, parte),
  };
}

function genOracionSG(nivel) {
  const o = pick(ORACIONES_SG.filter((x) => nivel === "altas" || !x.altas));
  return {
    instruction: "¿Qué tipo de sintagma es el grupo resaltado?",
    displayHTML: o.frase.replace(/\[([^\]]+)\]/, '<span class="target-word">$1</span>'),
    options: opcionesTipoSG(nivel),
    keepOrder: true,
    correct: o.tipo,
    hint: PISTA_SG,
    explain: explicaOracionSG(o),
  };
}

function explicaOracionSG(o) {
  const grupo = o.frase.match(/\[([^\]]+)\]/)[1];
  const sg = BANCO_SG.find((s) => s.texto.toLowerCase() === grupo.toLowerCase());
  if (sg) return porQueTipoSG(sg);
  const primera = grupo.split(" ")[0].toLowerCase();
  if (o.tipo === "SPrep") return `«${grupo}» empieza por una preposición («${primera === "al" ? "a" : primera}»${primera === "al" ? ", unida al artículo «el»" : ""}): es un sintagma preposicional.`;
  return `El núcleo de «${grupo}» es ${TIPOS_SG[o.tipo].cat}: es un ${TIPOS_SG[o.tipo].nombre.toLowerCase()}.`;
}

const GENERADORES_SG = { clasificar: genClasificarSG, nucleo: genNucleoSG, partes: genParteSG, oracion: genOracionSG };
const ACS_MODES_SG = ["clasificar", "nucleo"];

const SINTAGMAS_DIFFICULTY_EXPLANATIONS = {
  acs: {
    badge: "ACS · 2 cursos de retraso",
    title: "Sintagmas cortos y tres tipos",
    text: "Para el alumnado con adaptación curricular significativa se trabajan sintagmas cortos (nominal, adjetival y adverbial, sin complementos con preposición): encontrar el núcleo y decir el tipo entre tres opciones.",
    example: "«el perro negro» → núcleo: perro → SN",
  },
  dislexia: {
    badge: "Dislexia",
    title: "Mismo nivel, lectura más cómoda",
    text: "Se mantiene el mismo contenido, pero con una tipografía más legible para leer los sintagmas.",
    example: "«muy alto» → núcleo: alto → misma actividad, más fácil de leer",
  },
  tdah: {
    badge: "TDAH · Dificultades de atención",
    title: "Un solo tipo de pregunta cada vez",
    text: "Se practica sin el modo <strong>«Mezcla»</strong>, para no ir cambiando constantemente de tipo de pregunta y mantener mejor la atención.",
    example: "Solo preguntas de «Clasificar el sintagma» hasta que cambies de modo tú mismo",
  },
  discalculia: {
    badge: "Discalculia",
    title: "Mismo nivel que la clase",
    text: "La discalculia afecta al cálculo y al sentido del número, no a la lengua: aquí se practica el mismo contenido que el resto de la clase. Si además hay dificultades de lectura, usa la adaptación de dislexia.",
    example: "Mismas preguntas y mismos pasos que sin adaptación",
  },
  altas: {
    badge: "Altas capacidades",
    title: "Complementos del adjetivo y del adverbio",
    text: "Empieza en «Partes del sintagma» y añade sintagmas con complemento del adjetivo (<em>lleno de agua</em>) o del adverbio (<em>cerca de casa</em>), adyacentes delante del núcleo y el núcleo del término de un SPrep.",
    example: "«cerca de casa» → SAdv: núcleo cerca + complemento del adverbio",
  },
  disgrafia: {
    badge: "Disgrafía",
    title: "Ya se responde eligiendo, sin escribir",
    text: "Este juego ya funciona con botones de opción múltiple, así que no hace falta ningún cambio: solo hay que pulsar la respuesta correcta.",
    example: "¿Qué tipo de sintagma es? → elige entre las opciones",
  },
};

document.addEventListener("DOMContentLoaded", () => {
  initTabs();

  const restartCallbacks = [];
  const diff = initDifficultySelector("difficulty-select", (value) => {
    renderDifficultyBox("difficulty-box", value, SINTAGMAS_DIFFICULTY_EXPLANATIONS);
    restartCallbacks.forEach((fn) => fn());
  });
  renderDifficultyBox("difficulty-box", diff.get(), SINTAGMAS_DIFFICULTY_EXPLANATIONS);

  if (document.getElementById("sg-frase")) initExplore();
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
// EXPLORA: analizador de sintagmas + haz crecer el sintagma
// ============================================================
// Cada paso añade una palabra o grupo; el núcleo no cambia.
const CRECER_SG = [
  ["casa", "una casa", "una casa blanca", "una casa blanca de madera"],
  ["alto", "muy alto", "muy alto para su edad"],
  ["cerca", "muy cerca", "muy cerca del mar"],
  ["perro", "mi perro", "mi perro pequeño", "mi perro pequeño de pelo largo"],
];
const NUCLEOS_CRECER_SG = ["casa", "alto", "cerca", "perro"];
const TIPOS_CRECER_SG = ["SN", "SAdj", "SAdv", "SN"];

function initExplore() {
  let n = 0;
  let sel = null;
  document.getElementById("sg-leyenda").innerHTML = ["N", "Det", "Ady", "CN", "Mod", "E", "T"]
    .map((r) => `<span class="mf-chip mf-c-${COLOR_SG[r]}">${PARTES_SG[r].toLowerCase()}</span>`).join("");

  function render() {
    const sg = BANCO_SG[n];
    document.getElementById("sg-frase").innerHTML = sg.partes.map((p, i) =>
      `<button type="button" class="mf-chip mf-c-${COLOR_SG[p.rol]}${p === sel ? " active" : ""}" data-sg="${i}">${p.texto}</button>`).join(" ");
    document.querySelectorAll("[data-sg]").forEach((b) => b.addEventListener("click", () => { sel = sg.partes[Number(b.dataset.sg)]; render(); }));
    document.getElementById("sg-detalle").innerHTML = `<p><strong>${TIPOS_SG[sg.tipo].nombre} (${sg.tipo}).</strong> ${porQueTipoSG(sg)}</p>` +
      `<p>${sel ? explicaParteSG(sg, sel) : "Pulsa una parte para ver qué es."}</p>`;
  }
  document.getElementById("sg-otro").addEventListener("click", () => {
    n = (n + 1 + Math.floor(Math.random() * (BANCO_SG.length - 1))) % BANCO_SG.length;
    sel = null;
    render();
  });
  render();

  let c = 0;
  let paso = 0;
  function renderCrecer() {
    const pasos = CRECER_SG[c];
    const nucleo = NUCLEOS_CRECER_SG[c];
    document.getElementById("sg-crecer").innerHTML = pasos.slice(0, paso + 1).map((t, i) =>
      `<p class="${i === paso ? "" : "sg-paso-viejo"}">${t.split(" ").map((w) => (w === nucleo ? `<span class="mf-chip mf-c-S">${w}</span>` : w)).join(" ")}</p>`).join("");
    document.getElementById("sg-crecer-msg").innerHTML = paso < pasos.length - 1
      ? `El núcleo es «${nucleo}». Pulsa «Añadir» para ampliar el sintagma.`
      : `El sintagma ha crecido, pero el núcleo sigue siendo «${nucleo}» y sigue siendo un ${TIPOS_CRECER_SG[c]}. Lo que se añade lo acompaña o lo completa.`;
    document.getElementById("sg-anadir").disabled = paso >= pasos.length - 1;
  }
  document.getElementById("sg-anadir").addEventListener("click", () => { paso++; renderCrecer(); });
  document.getElementById("sg-otro-crecer").addEventListener("click", () => { c = (c + 1) % CRECER_SG.length; paso = 0; renderCrecer(); });
  renderCrecer();
}

// ============================================================
// PRÁCTICA
// ============================================================
function initGame(diff, registerRestart) {
  const els = {
    card: document.getElementById("practica-sintagmas"),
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
  let mode = "clasificar";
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
      b.disabled = (acs && m !== "mezcla" && !ACS_MODES_SG.includes(m)) || (m === "mezcla" && diff.is("tdah"));
    });
    if (acs && mode !== "mezcla" && !ACS_MODES_SG.includes(mode)) setActiveMode("clasificar");
    else if (diff.is("altas")) setActiveMode("partes");
    else if (diff.is("tdah") && mode === "mezcla") setActiveMode("clasificar");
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
      const m = mode === "mezcla" ? pick(diff.is("acs") ? ACS_MODES_SG : Object.keys(GENERADORES_SG)) : mode;
      q = GENERADORES_SG[m](nivel());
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
    AppProgress.record("sintagmas", isCorrect);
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
function fichaClasificarSG(nivel) {
  return sintagmasSG(nivel).map((sg) => ({
    pregunta: `¿Qué tipo de sintagma es «${sg.texto}»? Di cuál es su núcleo${sg.tipo === "SPrep" ? " (o su enlace y su término)" : ""}.`,
    respuesta: `${TIPOS_SG[sg.tipo].nombre}. ${porQueTipoSG(sg)}`,
    opciones: opcionesTipoSG(nivel).map((t) => TIPOS_SG[t].nombre),
  }));
}
function fichaNucleoSG(nivel) {
  return sintagmasSG(nivel, (s) => s.partes.length > 1 && s.tipo !== "SPrep").map((sg) => ({
    pregunta: `Subraya el núcleo del sintagma «${sg.texto}».`,
    respuesta: `${sg.nucleo.texto}. ${explicaParteSG(sg, sg.nucleo)}`,
    opciones: [...new Set(sg.texto.split(" "))],
  }));
}
function fichaPartesSG(nivel, filtro) {
  return sintagmasSG(nivel, (s) => s.partes.length > 1 && (!filtro || filtro(s))).map((sg) => ({
    pregunta: `Escribe debajo de cada parte de «${sg.texto}» qué es (determinante, núcleo, adyacente, complemento, modificador, enlace o término).`,
    respuesta: sg.partes.map((p) => `${p.texto}: ${PARTES_SG[p.rol].toLowerCase()}`).join(" · ") + ".",
    opciones: [...new Set(sg.partes.map((p) => PARTES_SG[p.rol]))],
  }));
}
function fichaOracionSG(nivel) {
  return ORACIONES_SG.filter((o) => nivel === "altas" ? o.altas : !o.altas).map((o) => {
    const grupo = o.frase.match(/\[([^\]]+)\]/)[1];
    return {
      pregunta: `En la oración «${o.frase.replace(/[[\]]/g, "")}», ¿qué tipo de sintagma es «${grupo}»?`,
      respuesta: `${TIPOS_SG[o.tipo].nombre}. ${explicaOracionSG(o)}`,
      opciones: ["Sintagma nominal", "Sintagma adjetival", "Sintagma adverbial", "Sintagma preposicional"],
    };
  });
}
const fichaModoSG = (pool) => ({ pool, field: "respuesta", question: (e) => e.pregunta, selfContained: true, answerFn: (e) => e.respuesta, optionsFn: (e) => e.opciones });

registerLenguaFicha("sintagmas", {
  label: "Los sintagmas",
  resumen: "Un sintagma es un grupo de palabras organizado alrededor de una palabra principal, el núcleo. Si el núcleo es un sustantivo o pronombre, es nominal (SN); si es un adjetivo, adjetival (SAdj); si es un adverbio, adverbial (SAdv). El preposicional (SPrep) se forma con una preposición (enlace) y un término.",
  easyMode: "acs",
  altasMode: "altas",
  defaultMode: ["clasificar", "nucleo", "oracion"],
  pools: {
    acs: fichaModoSG([...fichaClasificarSG("acs"), ...fichaNucleoSG("acs")]),
    clasificar: fichaModoSG(fichaClasificarSG("normal")),
    nucleo: fichaModoSG(fichaNucleoSG("normal")),
    partes: fichaModoSG(fichaPartesSG("normal")),
    oracion: fichaModoSG(fichaOracionSG("normal")),
    altas: fichaModoSG([...fichaPartesSG("altas", (sg) => sg.nivel === "altas"), ...fichaOracionSG("altas")]),
  },
});

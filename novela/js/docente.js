// ============================================================
// Novela Colectiva — panel docente.
//
// Lo que de verdad hace falta en clase: ver de un vistazo quién ha
// escrito cada parte, mandarle una indicación a quien haga falta,
// saber quién no ha escrito todavía y cerrar el libro cuando toca.
//
// Las correcciones NO cambian el texto del alumno: le llegan como
// mensaje para que lo corrija él, que es donde está el aprendizaje.
// El texto original se guarda siempre aparte, así que aunque se
// corrija mil veces sigue estando lo que escribió de su puño.
// ============================================================

import {
  el, aviso, escapaHtml, numero, confirmar, modal, fechaCorta, colorDeCodigo, borrarLocal,
} from "./comun.js";
import {
  crearProyecto, escucharProyectosDelDocente, escucharProyecto, escucharFragmentos,
  escucharFichas, escucharNotas, actualizarProyecto, borrarProyecto,
  cambiarEstadoFragmento, borrarFragmento, crearNota, actualizarFicha,
  borrarFicha, alumnosDelDocente, clasesDelDocente,
  asegurarIdsPublicos, migrarClavesDeNovelas, campoNombresAutores, esIndividual,
} from "./proyectos.js";
import { indiceDeFaltas, prepararTexto } from "./corrector.js";
import { TIPOS, ESTADOS_NARRATIVOS } from "./fichas.js";
import { descargarNovela, descargarCuadernoDocente } from "./exportar.js";

const estado = {
  docente: null,
  proyectos: [],
  proyecto: null,
  fragmentos: [],
  fichas: [],
  notas: [],
  alumnos: [],
  clases: [],
  desuscribir: [],
};

// ---------- identidad del alumnado ----------
//
// Las novelas guardan el identificador público de cada alumno
// (publicId), nunca su clave: los compañeros leen estos documentos. El
// docente sí ve la clave en su panel, porque la saca de su lista de
// alumnos, no de la novela.

const MARCA_MIGRACION = "nov_claves_migradas_v2_";

async function prepararIdentidades() {
  try {
    await asegurarIdsPublicos(estado.alumnos);
    let hecho = false;
    try { hecho = localStorage.getItem(MARCA_MIGRACION + estado.docente.uid) === "1"; } catch (e) { /* sin localStorage */ }
    if (!hecho) {
      const n = await migrarClavesDeNovelas(estado.docente.uid, estado.alumnos);
      try { localStorage.setItem(MARCA_MIGRACION + estado.docente.uid, "1"); } catch (e) { /* sin localStorage */ }
      if (n) aviso("He quitado las claves del alumnado de " + n + " documento(s) de tus novelas.", "info");
    }
  } catch (e) {
    aviso("No he podido preparar las novelas para el alumnado (" + (e.message || e) + "). Recarga la página.", "error");
  }
}

function alumnoDe(publicId) {
  return estado.alumnos.find((a) => a.publicId && a.publicId === publicId) || null;
}

function nombreDe(publicId, respaldo) {
  const a = alumnoDe(publicId);
  return a ? (a.nickname || a.code) : (respaldo || "alumno/a");
}

function claveDe(publicId) {
  const a = alumnoDe(publicId);
  return a ? a.code : "";
}

// ---------- arranque ----------

async function arrancar() {
  estado.docente = window.Auth && window.Auth.loadTeacherSession();
  if (!estado.docente) {
    el("sin-sesion").classList.remove("oculto");
    return;
  }
  el("panel").classList.remove("oculto");
  el("quien-soy").textContent = estado.docente.displayName || estado.docente.email || "Docente";

  estado.clases = await clasesDelDocente(estado.docente.uid);
  estado.alumnos = await alumnosDelDocente(estado.docente.uid, null);
  await prepararIdentidades();

  escucharProyectosDelDocente(estado.docente.uid, (lista) => {
    estado.proyectos = lista;
    pintarListaProyectos();
  });

  document.querySelectorAll(".pestana").forEach((p) => {
    p.addEventListener("click", () => {
      document.querySelectorAll(".pestana").forEach((x) => x.classList.remove("activa"));
      p.classList.add("activa");
      document.querySelectorAll(".vista").forEach((v) => v.classList.toggle("activa", v.id === p.dataset.vista));
    });
  });

  el("btn-nueva").addEventListener("click", nuevaNovela);
  el("btn-guardar-ajustes").addEventListener("click", guardarAjustes);
  el("btn-cerrar-novela").addEventListener("click", cerrarNovela);
  el("btn-borrar").addEventListener("click", borrarLaNovela);
  el("btn-guardar-alumnos").addEventListener("click", guardarAutorizados);
  el("btn-todos").addEventListener("click", () => marcarTodos(true));
  el("btn-ninguno").addEventListener("click", () => marcarTodos(false));
  // La ayuda de IA de pago se retiró (requisito de coste cero). Se borra
  // la clave que hubiera quedado guardada en este navegador.
  borrarLocal("nov_ia");
  el("btn-pdf-novela").addEventListener("click", () =>
    descargarNovela(estado.proyecto, estado.fragmentos, estado.fichas, estado.alumnos));
  el("btn-pdf-docente").addEventListener("click", () =>
    descargarCuadernoDocente(estado.proyecto, estado.fragmentos, estado.fichas, estado.notas, estado.alumnos));
}

// ---------- lista de novelas ----------

function pintarListaProyectos() {
  const cont = el("lista-proyectos");
  if (!estado.proyectos.length) {
    cont.innerHTML = '<li class="texto-suave">Todavía no has creado ninguna. Pulsa «Nueva».</li>';
    return;
  }
  cont.innerHTML = estado.proyectos.map((p) => `
    <li data-id="${p.id}" class="${estado.proyecto && estado.proyecto.id === p.id ? "activo" : ""}">
      <span class="nombre-proyecto">${escapaHtml(p.titulo)}</span>
      <span class="etiqueta ${p.estado === "cerrado" ? "morada" : p.estado === "pausado" ? "ambar" : "verde"}">${p.estado}</span>
      <span class="pequeno texto-suave">${numero(p.numFragmentos)} partes · ${esIndividual(p)
        ? "individual: " + escapaHtml(apodoDe((p.participantes || [])[0]))
        : (p.participantes || []).length + " alumnos"}</span>
    </li>`).join("");
  cont.querySelectorAll("li[data-id]").forEach((li) =>
    li.addEventListener("click", () => abrirProyecto(li.dataset.id)));
}

// Apodo (o clave) de un alumno a partir de su identificador público.
function apodoDe(publicId) {
  const a = estado.alumnos.find((x) => x.publicId && x.publicId === publicId);
  return a ? (a.nickname || a.code) : "sin alumno";
}

function opcionesDeAlumnos(classId) {
  const lista = estado.alumnos.filter((a) => a.publicId && (!classId || a.classId === classId));
  return '<option value="">Elige al alumno o alumna</option>' + lista.map((a) =>
    `<option value="${escapaHtml(a.publicId)}">${escapaHtml(a.nickname || a.code)} (${escapaHtml(a.code)})</option>`).join("");
}

async function nuevaNovela() {
  const datos = await modal((caja, cerrar) => {
    caja.innerHTML = `
      <h2>Nueva novela</h2>
      <div class="campo-tipo">
        <span class="etiqueta-campo">¿Quién la escribe?</span>
        <label class="interruptor"><input type="radio" name="n-tipo" value="colectiva" checked>
          <span>Novela colectiva<small>Todo el grupo escribe la misma novela, por partes.</small></span></label>
        <label class="interruptor"><input type="radio" name="n-tipo" value="individual">
          <span>Novela individual<small>Un solo alumno o alumna escribe su propia novela, parte a parte, con las mismas ayudas.</small></span></label>
      </div>
      <div class="campo">
        <label for="n-titulo">Título</label>
        <input type="text" id="n-titulo" placeholder="El misterio del faro apagado">
        <p class="pista">Se puede cambiar después. Es lo único imprescindible para empezar.</p>
      </div>
      <div class="campo">
        <label for="n-clase">Grupo</label>
        <select id="n-clase">
          <option value="">Todos mis alumnos</option>
          ${estado.clases.map((c) => `<option value="${c.id}">${escapaHtml(c.name || c.id)}</option>`).join("")}
        </select>
      </div>
      <div class="campo oculto" id="n-campo-alumno">
        <label for="n-alumno">Alumno o alumna</label>
        <select id="n-alumno">${opcionesDeAlumnos("")}</select>
        <p class="pista">Solo esta persona podrá escribir en la novela, y también podrá darla por terminada (lo puedes cambiar en Ajustes).</p>
      </div>
      <div class="campo">
        <label for="n-semilla">Género, época y tono (recomendable)</label>
        <input type="text" id="n-semilla" placeholder="Misterio · actualidad · con humor">
        <p class="pista">Media línea aquí evita que la novela acabe siendo diez historias distintas.</p>
      </div>
      <label class="interruptor"><input type="checkbox" id="n-moderacion">
        <span>Quiero aprobar cada parte antes de que se publique</span></label>
      <p class="error-form" id="n-error"></p>
      <div class="modal-botones">
        <button class="btn btn-secundario" id="n-cancelar">Cancelar</button>
        <button class="btn btn-principal" id="n-crear">Crear novela</button>
      </div>`;
    const tipoElegido = () => caja.querySelector('input[name="n-tipo"]:checked').value;
    const selAlumno = caja.querySelector("#n-alumno");
    caja.querySelectorAll('input[name="n-tipo"]').forEach((r) => r.addEventListener("change", () => {
      caja.querySelector("#n-campo-alumno").classList.toggle("oculto", tipoElegido() !== "individual");
    }));
    selAlumno.addEventListener("change", () => { caja.querySelector("#n-error").textContent = ""; });
    caja.querySelector("#n-clase").addEventListener("change", (ev) => {
      selAlumno.innerHTML = opcionesDeAlumnos(ev.target.value);
    });
    caja.querySelector("#n-cancelar").addEventListener("click", () => cerrar(null));
    caja.querySelector("#n-crear").addEventListener("click", () => {
      const titulo = caja.querySelector("#n-titulo").value.trim();
      const error = caja.querySelector("#n-error");
      if (!titulo) { error.textContent = "Ponle un título."; return; }
      const tipo = tipoElegido();
      if (tipo === "individual" && !selAlumno.value) { error.textContent = "Elige quién va a escribir la novela."; return; }
      cerrar({
        tipo: tipo,
        alumno: tipo === "individual" ? selAlumno.value : null,
        titulo: titulo,
        classId: caja.querySelector("#n-clase").value || null,
        semilla: { genero: caja.querySelector("#n-semilla").value.trim(), epoca: "", tono: "", personajes: "" },
        moderacionPrevia: caja.querySelector("#n-moderacion").checked,
      });
    });
  }, { cerrarFuera: false });

  if (!datos) return;
  const individual = datos.tipo === "individual";
  const participantes = individual
    ? [datos.alumno]
    : estado.alumnos
      .filter((a) => !datos.classId || a.classId === datos.classId)
      .map((a) => a.publicId)
      .filter(Boolean);
  const id = await crearProyecto({
    teacherId: estado.docente.uid,
    classId: datos.classId,
    tipo: datos.tipo,
    titulo: datos.titulo,
    semilla: datos.semilla,
    moderacionPrevia: datos.moderacionPrevia,
    participantes: participantes,
    // En la individual, el autor decide cuándo su novela tiene final.
    cerradorAutorizado: individual ? datos.alumno : null,
  });
  aviso(individual
    ? "Novela individual creada. Ya puede escribir " + apodoDe(datos.alumno) + "."
    : "Novela creada. Ya pueden escribir " + participantes.length + " alumnos.", "exito");
  abrirProyecto(id);
}

// ---------- abrir una novela ----------

function abrirProyecto(id) {
  estado.desuscribir.forEach((f) => f());
  estado.desuscribir = [];
  el("sin-proyecto").classList.add("oculto");
  el("proyecto").classList.remove("oculto");

  estado.desuscribir.push(escucharProyecto(id, (p) => {
    estado.proyecto = p;
    if (!p) return;
    el("titulo-novela").textContent = p.titulo;
    pintarListaProyectos();
    pintarAjustes();
    pintarAutorizar();
    pintarNovela();
  }));
  estado.desuscribir.push(escucharFragmentos(id, estado.docente.uid, (lista) => {
    estado.fragmentos = lista;
    pintarNovela();
    pintarParticipacion();
    pintarPendientes();
    // Las faltas por cada 100 palabras se recalculan cuando el diccionario
    // completo ha comprobado las palabras que el vocabulario propio no
    // conoce (si no, contarían como dudas palabras que existen).
    prepararTexto(lista.map((f) => f.textoOriginal || f.texto).join(" ")).then(() => {
      if (estado.fragmentos === lista) pintarParticipacion();
    });
  }));
  estado.desuscribir.push(escucharFichas(id, estado.docente.uid, (lista) => {
    estado.fichas = lista;
    pintarFichas();
  }));
  estado.desuscribir.push(escucharNotas(id, estado.docente.uid, (lista) => {
    estado.notas = lista;
  }));
}

// ---------- la novela con autoría ----------

function pintarNovela() {
  if (!estado.proyecto) return;
  const cont = el("fragmentos");
  el("datos-novela").textContent =
    estado.fragmentos.length + " partes · " + (estado.proyecto.numPalabras || 0) + " palabras · " +
    new Set(estado.fragmentos.map((f) => f.autorId)).size + " autores";

  if (!estado.fragmentos.length) {
    cont.innerHTML = '<p class="novela-vacia">Todavía no ha escrito nadie.</p>';
    return;
  }
  cont.innerHTML = estado.fragmentos.map((f) => {
    const clases = ["fragmento"];
    if (f.estado === "pendiente") clases.push("pendiente");
    if (f.estado === "oculto") clases.push("oculto-docente");
    if (f.estado === "cambios") clases.push("necesita-cambios");
    const color = colorDeCodigo(f.autorId);
    return `<div class="${clases.join(" ")}" data-id="${escapaHtml(f.id)}" style="border-left-color:${color}">${escapaHtml(f.texto)}</div>`;
  }).join("");

  cont.querySelectorAll(".fragmento").forEach((div) =>
    div.addEventListener("click", () => abrirDetalle(div, div.dataset.id)));
}

function abrirDetalle(div, id) {
  const siguiente = div.nextElementSibling;
  if (siguiente && siguiente.classList.contains("detalle-fragmento")) {
    siguiente.remove(); div.classList.remove("abierto"); return;
  }
  document.querySelectorAll(".detalle-fragmento").forEach((d) => d.remove());
  document.querySelectorAll(".fragmento").forEach((d) => d.classList.remove("abierto"));

  const f = estado.fragmentos.find((x) => x.id === id);
  if (!f) return;
  div.classList.add("abierto");
  const idx = indiceDeFaltas(f.textoOriginal || f.texto);

  const caja = document.createElement("div");
  caja.className = "detalle-fragmento";
  caja.innerHTML =
    `<span>Parte ${numero(f.orden)}</span>` +
    `<span class="autor" style="color:${colorDeCodigo(f.autorId)}">${escapaHtml(nombreDe(f.autorId))}</span>` +
    `<span class="codigo-alumno">${escapaHtml(claveDe(f.autorId))}</span>` +
    `<span>${escapaHtml(fechaCorta(f.creadoEn))}</span>` +
    `<span>${idx.palabras} palabras · ${idx.por100} faltas/100</span>` +
    (f.vecesEditado ? `<span class="etiqueta">corregido ${numero(f.vecesEditado)}×</span>` : "") +
    `<span class="botonera">
      ${f.estado === "pendiente" ? '<button class="btn btn-mini btn-exito" data-accion="aprobar">Aprobar</button>' : ""}
      <button class="btn btn-mini btn-secundario" data-accion="indicacion">Enviar indicación</button>
      <button class="btn btn-mini btn-secundario" data-accion="felicitar">Felicitar</button>
      <button class="btn btn-mini btn-secundario" data-accion="devolver">Devolver para corregir</button>
      <button class="btn btn-mini btn-secundario" data-accion="${f.estado === "oculto" ? "mostrar" : "ocultar"}">${f.estado === "oculto" ? "Recuperar" : "Quitar de la novela"}</button>
      <button class="btn btn-mini btn-peligro" data-accion="borrar">Borrar</button>
    </span>`;
  div.after(caja);

  caja.querySelectorAll("[data-accion]").forEach((btn) => {
    btn.addEventListener("click", async (ev) => {
      ev.stopPropagation();
      const accion = btn.dataset.accion;
      if (accion === "aprobar") await cambiarEstadoFragmento(f.id, "publicado");
      else if (accion === "ocultar") await cambiarEstadoFragmento(f.id, "oculto");
      else if (accion === "mostrar") await cambiarEstadoFragmento(f.id, "publicado");
      else if (accion === "borrar") {
        if (await confirmar("¿Borrar del todo esta parte? No se puede deshacer. Si solo quieres que no aparezca, usa «Quitar de la novela».", "Borrar")) {
          await borrarFragmento(f.id);
        }
      } else if (accion === "devolver") {
        await cambiarEstadoFragmento(f.id, "cambios");
        await mandarNota(f, "correccion", "Devuelta para corregir");
      } else if (accion === "indicacion") await mandarNota(f, "indicacion", "Indicación");
      else if (accion === "felicitar") await mandarNota(f, "felicitacion", "Felicitación");
    });
  });
}

async function mandarNota(fragmento, tipo, titulo) {
  const texto = await modal((caja, cerrar) => {
    const sugerencias = {
      correccion: "Repasa las tildes de esta parte y vuelve a enviarla.",
      indicacion: "Muy bien la escena, pero cuenta cómo llegan hasta allí.",
      felicitacion: "Me ha encantado cómo has descrito el bosque. ¡Sigue así!",
    };
    caja.innerHTML = `
      <h2>${escapaHtml(titulo)} para ${escapaHtml(nombreDe(fragmento.autorId))}</h2>
      <div class="cita" style="font-family:var(--serif); font-style:italic; border-left:3px solid var(--borde-fuerte); padding-left:10px; margin:8px 0">
        ${escapaHtml(fragmento.texto.slice(0, 220))}${fragmento.texto.length > 220 ? "…" : ""}
      </div>
      <div class="campo">
        <label for="nota-texto">¿Qué le dices?</label>
        <textarea id="nota-texto" rows="3" placeholder="${escapaHtml(sugerencias[tipo])}"></textarea>
        <p class="pista">Le llegará dentro de la app, con su parte al lado, para que la corrija él mismo.</p>
      </div>
      <div class="modal-botones">
        <button class="btn btn-secundario" id="nota-cancelar">Cancelar</button>
        <button class="btn btn-principal" id="nota-enviar">Enviar</button>
      </div>`;
    caja.querySelector("#nota-cancelar").addEventListener("click", () => cerrar(null));
    caja.querySelector("#nota-enviar").addEventListener("click", () => {
      const t = caja.querySelector("#nota-texto").value.trim();
      if (t) cerrar(t);
    });
  }, { cerrarFuera: false });

  if (!texto) return;
  await crearNota(estado.proyecto, {
    fragmentoId: fragmento.id,
    destinatarioId: fragmento.autorId,
    tipo: tipo,
    texto: texto,
  });
  aviso("Enviado. Lo verá al entrar en la novela.", "exito");
}

function pintarPendientes() {
  const cont = el("pendientes");
  const pendientes = estado.fragmentos.filter((f) => f.estado === "pendiente");
  if (!pendientes.length) { cont.classList.add("oculto"); return; }
  cont.classList.remove("oculto");
  cont.innerHTML = `<h2>⏳ ${pendientes.length} parte(s) esperando tu visto bueno</h2>` +
    pendientes.map((f) => `
      <div class="nota">
        <div class="cabecera-nota">${escapaHtml(nombreDe(f.autorId))} · parte ${numero(f.orden)}</div>
        <div>${escapaHtml(f.texto)}</div>
        <div class="botonera" style="margin-top:6px">
          <button class="btn btn-mini btn-exito" data-ok="${escapaHtml(f.id)}">Publicar</button>
          <button class="btn btn-mini btn-secundario" data-no="${escapaHtml(f.id)}">Devolver para corregir</button>
        </div>
      </div>`).join("");
  cont.querySelectorAll("[data-ok]").forEach((b) =>
    b.addEventListener("click", () => cambiarEstadoFragmento(b.dataset.ok, "publicado")));
  cont.querySelectorAll("[data-no]").forEach((b) =>
    b.addEventListener("click", async () => {
      const f = estado.fragmentos.find((x) => x.id === b.dataset.no);
      await cambiarEstadoFragmento(f.id, "cambios");
      await mandarNota(f, "correccion", "Devuelta para corregir");
    }));
}

// ---------- alumnado ----------

function pintarAutorizar() {
  if (!estado.proyecto) return;
  const autorizados = new Set(estado.proyecto.participantes || []);
  const cont = el("lista-autorizar");
  const alumnos = estado.alumnos;
  if (!alumnos.length) {
    cont.innerHTML = '<p class="texto-suave">No tienes alumnos dados de alta. Créalos en el panel general del profesorado.</p>';
    return;
  }
  const individual = esIndividual(estado.proyecto);
  el("ayuda-autorizar").textContent = individual
    ? "Es una novela individual: solo puede escribir una persona. Si eliges a otra, la anterior deja de tener acceso."
    : "Marca a quien quieras autorizar. Un mismo alumno puede estar en varias novelas a la vez.";
  el("btn-todos").classList.toggle("oculto", individual);
  el("btn-ninguno").classList.toggle("oculto", individual);
  cont.innerHTML = alumnos.filter((a) => a.publicId).map((a) => `
    <label class="interruptor">
      <input type="${individual ? "radio" : "checkbox"}" name="autorizar" value="${escapaHtml(a.publicId)}" ${autorizados.has(a.publicId) ? "checked" : ""}>
      <span>${escapaHtml(a.nickname || a.code)} <span class="codigo-alumno">${escapaHtml(a.code)}</span></span>
    </label>`).join("");
}

function marcarTodos(valor) {
  el("lista-autorizar").querySelectorAll("input").forEach((i) => { i.checked = valor; });
}

async function guardarAutorizados() {
  const ids = Array.from(el("lista-autorizar").querySelectorAll("input:checked")).map((i) => i.value);
  const p = estado.proyecto;
  const cambios = {
    participantes: ids,
    nombresAutores: campoNombresAutores(!!p.autoriaVisible, ids, estado.alumnos),
  };
  if (esIndividual(p)) {
    if (!ids.length) { aviso("Elige quién escribe esta novela.", "error"); return; }
    // Si cambia el autor, el permiso de terminarla pasa al nuevo.
    if (p.cerradorAutorizado && p.cerradorAutorizado !== ids[0]) cambios.cerradorAutorizado = ids[0];
  }
  await actualizarProyecto(p.id, cambios);
  aviso(esIndividual(p)
    ? "Guardado: la novela es de " + apodoDe(ids[0]) + "."
    : "Guardado: " + ids.length + " alumnos pueden escribir.", "exito");
}

function pintarParticipacion() {
  const cont = el("tabla-participacion");
  const autorizados = (estado.proyecto && estado.proyecto.participantes) || [];
  const datos = new Map();
  for (const id of autorizados) datos.set(id, { partes: 0, palabras: 0, faltas: 0, total: 0, ultima: null });
  for (const f of estado.fragmentos) {
    const d = datos.get(f.autorId) || { partes: 0, palabras: 0, faltas: 0, total: 0, ultima: null };
    const idx = indiceDeFaltas(f.textoOriginal || f.texto);
    d.partes++; d.palabras += idx.palabras; d.faltas += idx.faltas; d.total += idx.palabras;
    d.ultima = f.creadoEn;
    datos.set(f.autorId, d);
  }
  const maxPalabras = Math.max(1, ...Array.from(datos.values()).map((d) => d.palabras));
  const filas = Array.from(datos.entries()).sort((a, b) => b[1].palabras - a[1].palabras);

  cont.innerHTML = `<table class="tabla">
    <thead><tr><th>Alumno</th><th>Partes</th><th>Palabras</th><th>Faltas /100</th><th>Última vez</th><th></th></tr></thead>
    <tbody>${filas.map(([id, d]) => {
      const por100 = Math.round((d.faltas * 1000) / (d.total || 1)) / 10;
      return `<tr class="${d.partes ? "" : "sin-escribir"}">
        <td>${escapaHtml(nombreDe(id))} <span class="codigo-alumno">${escapaHtml(claveDe(id))}</span></td>
        <td class="num">${d.partes}</td>
        <td class="num">${d.palabras}</td>
        <td class="num">${d.partes ? por100 : "—"}</td>
        <td>${d.ultima ? escapaHtml(fechaCorta(d.ultima)) : "todavía no ha escrito"}</td>
        <td><span class="barra-participacion"><div style="width:${(d.palabras / maxPalabras) * 100}%; background:${colorDeCodigo(id)}"></div></span></td>
      </tr>`;
    }).join("")}</tbody></table>`;
}

// ---------- fichas ----------

function pintarFichas() {
  const cont = el("fichas-docente");
  if (!estado.fichas.length) {
    cont.innerHTML = '<p class="texto-suave">Todavía no hay fichas.</p>';
    return;
  }
  cont.innerHTML = estado.fichas.map((f) => {
    const t = TIPOS[f.tipo] || TIPOS.personaje;
    const respuestas = (t.preguntas || []).map((p) => {
      const r = (f.respuestas || {})[p.id];
      return r ? `<dt>${escapaHtml(p.texto)}</dt><dd>${escapaHtml(r)}</dd>` : "";
    }).join("");
    return `<div class="nota" style="background:var(--papel-hondo); border-left-color:var(--azul)">
      <div class="cabecera-nota">${t.icono} ${escapaHtml(f.nombre)}
        <span class="etiqueta">${t.etiqueta}</span>
        <span class="codigo-alumno">${escapaHtml(f.autorId ? nombreDe(f.autorId) + " · " + claveDe(f.autorId) : "")}</span></div>
      <dl class="ficha-detalle">${respuestas}</dl>
      <div class="botonera">
        ${f.tipo === "personaje" ? `<select data-estado="${escapaHtml(f.id)}">${ESTADOS_NARRATIVOS.map((e) =>
          `<option ${e === (f.estadoNarrativo || "en la historia") ? "selected" : ""}>${e}</option>`).join("")}</select>` : ""}
        <button class="btn btn-mini btn-peligro" data-borrar="${escapaHtml(f.id)}">Borrar ficha</button>
      </div>
    </div>`;
  }).join("");

  cont.querySelectorAll("[data-estado]").forEach((sel) =>
    sel.addEventListener("change", () => actualizarFicha(sel.dataset.estado, { estadoNarrativo: sel.value })));
  cont.querySelectorAll("[data-borrar]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (await confirmar("¿Borrar esta ficha? El nombre volverá a marcarse como palabra desconocida.", "Borrar")) {
        await borrarFicha(b.dataset.borrar);
      }
    }));
}

// ---------- ajustes ----------

function pintarAjustes() {
  const p = estado.proyecto;
  if (!p) return;
  el("aj-titulo").value = p.titulo || "";
  el("aj-resumen").value = p.resumenManual || "";
  el("aj-genero").value = (p.semilla && p.semilla.genero) || "";
  el("aj-escritura").checked = p.escrituraAbierta !== false;
  el("aj-cola").checked = p.modoTurno === "cola";
  el("aj-moderacion").checked = !!p.moderacionPrevia;
  el("aj-autoria").checked = !!p.autoriaVisible;
  el("aj-lineas").value = p.maxLineas || 10;
  // En una novela de un solo autor no hay turnos que repartir ni autoría
  // que ocultar.
  el("aj-cola").closest("label").classList.toggle("oculto", esIndividual(p));
  el("aj-autoria").closest("label").classList.toggle("oculto", esIndividual(p));
  el("btn-cerrar-novela").textContent = p.estado === "cerrado"
    ? "Volver a abrir la novela" : "Dar por terminada la novela";

  const sel = el("aj-cerrador");
  const autorizados = p.participantes || [];
  sel.innerHTML = '<option value="">Solo yo</option>' + estado.alumnos
    .filter((a) => a.publicId && autorizados.includes(a.publicId))
    .map((a) => `<option value="${escapaHtml(a.publicId)}" ${p.cerradorAutorizado === a.publicId ? "selected" : ""}>${escapaHtml(a.nickname || a.code)} (${escapaHtml(a.code)})</option>`)
    .join("");
}

async function guardarAjustes() {
  await actualizarProyecto(estado.proyecto.id, {
    titulo: el("aj-titulo").value.trim() || estado.proyecto.titulo,
    resumenManual: el("aj-resumen").value.trim(),
    semilla: Object.assign({}, estado.proyecto.semilla, { genero: el("aj-genero").value.trim() }),
    escrituraAbierta: el("aj-escritura").checked,
    modoTurno: el("aj-cola").checked && !esIndividual(estado.proyecto) ? "cola" : "libre",
    moderacionPrevia: el("aj-moderacion").checked,
    autoriaVisible: el("aj-autoria").checked,
    // Con la autoría oculta, los apodos no se guardan en ningún sitio que
    // pueda leer el alumnado.
    nombresAutores: campoNombresAutores(el("aj-autoria").checked, estado.proyecto.participantes, estado.alumnos),
    maxLineas: Math.max(3, Math.min(30, Number(el("aj-lineas").value) || 10)),
    cerradorAutorizado: el("aj-cerrador").value || null,
  });
  aviso("Ajustes guardados.", "exito");
}

async function cerrarNovela() {
  const abierta = estado.proyecto.estado !== "cerrado";
  if (abierta) {
    if (!await confirmar("¿Dar por terminada la novela? Ya no se podrá escribir, pero podrás descargarla y volver a abrirla.", "Terminar")) return;
    await actualizarProyecto(estado.proyecto.id, { estado: "cerrado", escrituraAbierta: false });
    aviso("Novela terminada. Ya puedes descargar el PDF. 🎉", "exito");
  } else {
    await actualizarProyecto(estado.proyecto.id, { estado: "abierto", escrituraAbierta: true });
    aviso("Novela reabierta.", "exito");
  }
}

async function borrarLaNovela() {
  if (!await confirmar("Se borrará la novela entera con todas sus partes, fichas y mensajes. Esto no se puede deshacer.", "Borrar todo")) return;
  await borrarProyecto(estado.proyecto.id, estado.docente.uid);
  estado.proyecto = null;
  el("proyecto").classList.add("oculto");
  el("sin-proyecto").classList.remove("oculto");
  aviso("Novela borrada.", "info");
}

// ---------- puesta en marcha ----------

document.addEventListener("ar:auth-ready", arrancar);
if (window.Auth) arrancar();

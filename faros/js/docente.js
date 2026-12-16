// ============================================================
// Los Faros Apagados — panel docente.
//
// Se entra con la cuenta de docente de Aprende y Repasa (botón en el
// Panel docente). Desde aquí se abre cada aventura para una o varias
// clases (el aula de ATEDU junta alumnado de dos grupos), se
// reparten las cuadrillas, se ven los avances en directo, se puntúa la
// luz y se modera el chat. El alumnado no tiene nada de esto en su
// pantalla.
// ============================================================

import { auth } from "../../js/firebase-init.js";
import { AVENTURAS, CUADRILLAS, FAROS, LUZ_MAXIMA, META_GRAN_FARO } from "./aventuras.js";
import { esc, aviso } from "./dibujos.js";
import {
  crearPartida, escucharPartidasDelDocente, escucharPartida, actualizarPartida, borrarPartida,
  escucharEquipos, puntuar, luzDe, escucharChatDocente, cambiarMensaje, borrarMensaje,
} from "./datos.js";
import { alumnosDelDocente, clasesDelDocente, asegurarIdsPublicos } from "../../novela/js/proyectos.js";

const $ = (id) => document.getElementById(id);
const PASOS = ["Cuadrilla", "Mapa", "Llegada", "Vídeo", "Escena 1", "Escena 2", "Escena 3", "Misión", "Consejo", "Faro"];
const MODOS_CHAT = [
  ["off", "Sin chat"],
  ["revision", "Revisión previa: nada sale sin tu aprobación"],
  ["directo", "En directo: sale al momento y puedes ocultarlo"],
  ["pausa", "En pausa: se ve lo enviado, nadie puede escribir"],
];

const st = {
  docente: null, clases: [], alumnos: [], partidas: [],
  partida: null, equipos: [], chat: [], vista: "avances",
  quitar: [],
};

const cuadrilla = (id) => CUADRILLAS.find((c) => c.id === id) || { nombre: id, color: "#888" };
const alumnoDe = (pid) => st.alumnos.find((a) => a.publicId === pid);
const nombreDe = (pid) => { const a = alumnoDe(pid); return a ? (a.nickname || a.code) : "alumno/a"; };
const nombreClase = (id) => (st.clases.find((c) => c.id === id) || {}).name || "Sin clase";
// Clases de una partida: las nuevas guardan una lista (clases); las
// primeras, una sola (clase).
const clasesDe = (p) => (Array.isArray(p.clases) ? p.clases : (p.clase ? [p.clase] : []));
const claseDe = (p) => { const c = clasesDe(p); return c.length ? c.map(nombreClase).join(" + ") : "Todas mis clases"; };
const grupoDe = (ids) => ids.slice().sort().join("+");
const totalLuz = (p) => Object.values(p.luz || {}).reduce((a, b) => a + (Number(b) || 0), 0);

// ---------- arranque ----------

let arrancado = false;
async function arrancar() {
  if (arrancado) return;
  arrancado = true;
  st.docente = window.Auth && window.Auth.loadTeacherSession();
  if (!st.docente) { $("sinSesion").classList.remove("oculto"); return; }
  try { await auth.authStateReady(); } catch (e) { /* sigue */ }
  if (!auth.currentUser || auth.currentUser.isAnonymous) { $("sinSesion").classList.remove("oculto"); return; }
  $("panel").classList.remove("oculto");
  $("quien").textContent = st.docente.displayName || st.docente.email || "Docente";
  try {
    st.clases = await clasesDelDocente(st.docente.uid);
    st.alumnos = await alumnosDelDocente(st.docente.uid, null);
    // El juego identifica al alumnado por su identificador público
    // (nunca por la clave). Se crea a quien no lo tenga todavía.
    await asegurarIdsPublicos(st.alumnos);
  } catch (e) {
    aviso("No he podido cargar tus clases: " + (e.message || e));
  }
  escucharPartidasDelDocente(st.docente.uid, (lista) => { st.partidas = lista; pintarLista(); });
  $("btnNueva").addEventListener("click", formNueva);
}

// ---------- lista de partidas ----------

function pintarLista() {
  const ul = $("lista");
  if (!st.partidas.length) { ul.innerHTML = '<li class="small" style="cursor:default">Todavía no has abierto ninguna aventura.</li>'; return; }
  ul.innerHTML = st.partidas.map((p) => `<li data-id="${esc(p.id)}" class="${st.partida && st.partida.id === p.id ? "activo" : ""}">
    <b>Faro ${Number(p.aventura) || "?"} · ${esc(FAROS[(Number(p.aventura) || 1) - 1])}</b><br>
    <span class="small">${esc(claseDe(p))} · ${p.estado === "abierta" ? "abierta" : "cerrada"} · ${totalLuz(p)} de luz</span></li>`).join("");
  ul.querySelectorAll("li[data-id]").forEach((li) => li.addEventListener("click", () => abrir(li.dataset.id)));
  if (st.partida) {
    const p = st.partidas.find((x) => x.id === st.partida.id);
    if (p) { st.partida = p; pintar(); }
  }
}

// ---------- nueva aventura ----------

function formNueva() {
  cerrarEscuchas();
  st.partida = null;
  pintarLista();
  const avs = Object.values(AVENTURAS);
  $("zona").innerHTML = `<div class="card"><h2>Abrir una aventura</h2>
    <div class="row" style="align-items:flex-end">
      <div style="flex:1 1 200px"><label for="nAv"><b>Aventura</b></label><select id="nAv">${avs.map((a) => `<option value="${a.n}">Faro ${a.n} · ${esc(a.faro)} (${esc(a.valor)})</option>`).join("")}</select></div>
      <fieldset style="flex:1 1 260px;border:0;padding:0;margin:0"><legend><b>Clases que juegan juntas</b></legend><div class="row" id="nClases">${st.clases.map((c, i) => `<label class="row" style="gap:6px"><input type="checkbox" value="${esc(c.id)}" style="width:auto" ${i < 2 ? "checked" : ""}> ${esc(c.name || c.id)}</label>`).join("") || '<span class="small">No tienes clases creadas.</span>'}</div></fieldset>
      <div style="flex:0 1 150px"><label for="nNum"><b>Cuadrillas</b></label><select id="nNum">${[2, 3, 4, 5, 6].map((n) => `<option ${n === 6 ? "selected" : ""}>${n}</option>`).join("")}</select></div>
      <button type="button" id="nAzar">Repartir al azar</button>
    </div>
    <p class="small" style="margin-top:10px">Pon a cada alumno en su cuadrilla. Quien quede en «Fuera» no entra en esta aventura. Con un ordenador por cuadrilla basta con que entre uno de cada una.</p>
    <div class="asig" id="nAsig"></div>
    <div class="row" style="margin-top:14px"><button type="button" class="main" id="nCrear">Abrir la aventura</button></div></div>`;
  const pintarAsig = () => {
    const elegidas = clasesElegidas();
    const n = Number($("nNum").value);
    const lista = st.alumnos.filter((a) => (!elegidas.length || elegidas.includes(a.classId)) && a.active !== false);
    const varias = elegidas.length !== 1;
    $("nAsig").innerHTML = lista.length ? lista.map((a) => `<label>${esc(a.nickname || a.code)}${varias ? ` <span class="small">(${esc(nombreClase(a.classId))})</span>` : ""}<select data-pid="${esc(a.publicId)}"><option value="">Fuera</option>${CUADRILLAS.slice(0, n).map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`).join("")}</select></label>`).join("")
      : '<p class="small">No hay alumnos en estas clases. Créalos en tu Panel docente.</p>';
  };
  const clasesElegidas = () => Array.from($("zona").querySelectorAll("#nClases input:checked")).map((i) => i.value);
  $("nClases").addEventListener("change", pintarAsig);
  $("nNum").addEventListener("change", pintarAsig);
  $("nAzar").addEventListener("click", () => {
    const n = Number($("nNum").value);
    const sels = Array.from($("nAsig").querySelectorAll("select"));
    for (let i = sels.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sels[i], sels[j]] = [sels[j], sels[i]]; }
    sels.forEach((s, i) => { s.value = CUADRILLAS[i % n].id; });
  });
  $("nCrear").addEventListener("click", async () => {
    const miembros = {};
    $("nAsig").querySelectorAll("select").forEach((s) => { if (s.value && s.dataset.pid) miembros[s.dataset.pid] = s.value; });
    if (!Object.keys(miembros).length) { aviso("Pon al menos a un alumno en una cuadrilla."); return; }
    const clases = clasesElegidas();
    // El Gran Faro se acumula por grupo: las partidas anteriores con las
    // mismas clases.
    const acumuladoPrevio = st.partidas.filter((p) => grupoDe(clasesDe(p)) === grupoDe(clases)).reduce((a, p) => a + totalLuz(p), 0);
    $("nCrear").disabled = true;
    try {
      const id = await crearPartida(st.docente.uid, { aventura: Number($("nAv").value), clases, miembros, acumuladoPrevio });
      aviso("Aventura abierta. El alumnado ya la ve en su tarjeta.");
      abrir(id);
    } catch (e) {
      aviso("No he podido abrirla: " + (e.message || e));
      $("nCrear").disabled = false;
    }
  });
  pintarAsig();
}

// ---------- partida abierta ----------

function cerrarEscuchas() { st.quitar.forEach((f) => f && f()); st.quitar = []; st.equipos = []; st.chat = []; }

function abrir(id) {
  cerrarEscuchas();
  st.partida = st.partidas.find((p) => p.id === id) || { id };
  pintarLista();
  st.quitar.push(escucharPartida(id, (p) => { if (p) { st.partida = p; pintar(); } }));
  st.quitar.push(escucharEquipos(id, st.docente.uid, (eqs) => { st.equipos = eqs; pintar(); }));
  st.quitar.push(escucharChatDocente(id, st.docente.uid, (msgs) => {
    const nuevos = msgs.filter((m) => m.estado === "pendiente").length;
    if (nuevos && nuevos > st.chat.filter((m) => m.estado === "pendiente").length && st.vista !== "chat") aviso("Hay " + nuevos + " mensaje(s) esperando tu revisión.");
    st.chat = msgs; pintar();
  }));
}

function pintar() {
  const p = st.partida;
  if (!p || !p.teacherId) return;
  // No se repinta mientras se escribe en un campo del panel.
  const a = document.activeElement;
  if (a && $("zona").contains(a) && a.tagName === "TEXTAREA") return;
  const A = AVENTURAS[p.aventura] || AVENTURAS[1];
  const pend = st.chat.filter((m) => m.estado === "pendiente").length;
  const clase = (Number(p.acumuladoPrevio) || 0) + totalLuz(p);
  const tabs = [["avances", "Avances y luz"], ["chat", "Chat" + (pend ? " (" + pend + ")" : "")], ["ajustes", "Cuadrillas y ajustes"]];
  let cuerpo = "";
  if (st.vista === "avances") cuerpo = vistaAvances(p, A);
  if (st.vista === "chat") cuerpo = vistaChat(p);
  if (st.vista === "ajustes") cuerpo = vistaAjustes(p);
  $("zona").innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Faro ${A.n} · ${esc(A.faro)}</h2><span class="small">${esc(claseDe(p))} · ${p.estado === "abierta" ? "abierta" : "cerrada"}</span></div>
    <div class="row" style="justify-content:space-between;margin-top:10px"><b>Gran Faro de la clase</b><span>${clase} de ${META_GRAN_FARO}</span></div><div class="meter" style="margin-top:6px"><i style="width:${Math.min(100, clase / META_GRAN_FARO * 100)}%"></i></div></div>
    <div class="tabs">${tabs.map((t) => `<button type="button" data-vista="${t[0]}" aria-pressed="${st.vista === t[0]}">${t[1]}</button>`).join("")}</div>${cuerpo}`;
}

function vistaAvances(p, A) {
  const orden = (p.cuadrillas || []).map((id) => st.equipos.find((e) => e.cuadrilla === id) || { cuadrilla: id });
  return `<p class="small">Criterio de justificación: 1, no da razón o repite la opción · 2, razón pensando solo en sí mismos · 3, tiene en cuenta a la otra persona o las consecuencias. La opción elegida no suma.</p>
  <div class="equipos">${orden.map((eq) => {
    const c = cuadrilla(eq.cuadrilla);
    const miembros = Object.entries(p.miembros || {}).filter(([, v]) => v === eq.cuadrilla).map(([k]) => nombreDe(k));
    const r = eq.r || {}, ch = eq.ch || {}, why = eq.why || {}, com = eq.com || {};
    return `<div class="card eq"><h3><i style="background:${c.color}"></i>${esc(c.nombre)} <span class="small" style="margin-left:auto">${luzDe(eq)} de ${LUZ_MAXIMA}</span></h3>
      <p class="small">${miembros.map(esc).join(", ") || "Sin alumnos"} · Va por: <b>${PASOS[Number(eq.paso) || 0]}</b></p>
      ${A.escenas.map((e, k) => { const o = ch[k] !== undefined ? Number(ch[k]) : null; return `<div style="border-top:1px solid var(--line);padding-top:8px;margin-top:8px"><b>Escena ${k + 1}</b> · ${o === null ? '<span class="small">sin elegir</span>' : "Opción " + "ABCD"[o]}
        <p style="margin:4px 0">${why[k] ? "«" + esc(why[k]) + "»" : '<span class="small">Sin justificación todavía</span>'}</p>
        <div class="rate">${[1, 2, 3].map((v) => `<button type="button" data-p="${eq.cuadrilla}:r.${k}:${v}" aria-pressed="${Number(r[k]) === v}">${v}</button>`).join("")}</div></div>`; }).join("")}
      <div style="border-top:1px solid var(--line);padding-top:8px;margin-top:8px"><b>Misión</b><ol class="list">${[0, 1, 2].map((i) => `<li>${esc(com[i] || "…")}</li>`).join("")}</ol>
        <div class="rate">${[0, 1, 2, 3].map((v) => `<button type="button" data-p="${eq.cuadrilla}:rm:${v}" aria-pressed="${Number(eq.rm || 0) === v}">${v}</button>`).join("")}</div></div>
      <div class="row" style="margin-top:10px"><span class="small">Consejos útiles</span><div class="rate">${[0, 1, 2].map((v) => `<button type="button" data-p="${eq.cuadrilla}:ayuda:${v}" aria-pressed="${Number(eq.ayuda || 0) === v}">${v}</button>`).join("")}</div>
      <span class="small">Roles y turno</span><div class="rate">${[0, 1].map((v) => `<button type="button" data-p="${eq.cuadrilla}:roles:${v}" aria-pressed="${Number(eq.roles || 0) === v}">${v}</button>`).join("")}</div></div></div>`;
  }).join("")}</div>`;
}

function vistaChat(p) {
  return `<div class="card"><label for="modoChat"><b>Modo del chat</b></label><select id="modoChat">${MODOS_CHAT.map((m) => `<option value="${m[0]}" ${p.chat === m[0] ? "selected" : ""}>${m[1]}</option>`).join("")}</select>
    <p class="small" style="margin-top:8px">No hay mensajes privados: todo va a un canal común que ves tú. El alumnado ve el nombre de la cuadrilla, no el del alumno; tú ves los dos.</p>
    <div class="row"><button type="button" id="copiarChat">Copiar el registro del chat</button></div></div>
    <div class="card">${st.chat.length ? st.chat.map((m) => { const c = cuadrilla(m.cuadrilla); return `<div class="msg ${m.estado === "pendiente" ? "pend" : ""}" style="margin-bottom:8px"><b style="color:${c.color}">${esc(c.nombre)} · ${esc(nombreDe(m.autorId))} · ${m.estado === "pendiente" ? "pendiente" : m.estado === "visible" ? "visible" : "oculto"}</b>${esc(m.texto)}
      <div class="row" style="margin-top:6px">${m.estado !== "visible" ? `<button type="button" class="mini" data-m="${esc(m.id)}:visible">Aprobar</button>` : `<button type="button" class="mini" data-m="${esc(m.id)}:oculto">Ocultar</button>`}<button type="button" class="mini" data-m="${esc(m.id)}:borrar">Borrar</button></div></div>`; }).join("") : '<p class="small">Sin mensajes.</p>'}</div>`;
}

function vistaAjustes(p) {
  const n = (p.cuadrillas || []).length;
  const cl = clasesDe(p);
  const enClase = st.alumnos.filter((a) => a.publicId && ((!cl.length || cl.includes(a.classId)) || (p.miembros || {})[a.publicId]));
  return `<div class="card"><h3>Ranking</h3><label class="row"><input type="checkbox" id="ranking" style="width:auto" ${p.ranking ? "checked" : ""}> Enseñar al alumnado la clasificación entre cuadrillas</label>
    <p class="small">Oculto por defecto: el Gran Faro es una meta común y el ranking puede desenganchar al equipo que va último.</p></div>
    <div class="card"><h3>Cuadrillas</h3><p class="small">Si cambias a alguien de cuadrilla, en su ordenador se cierra la aventura y tiene que recargar.</p>
    <div class="asig">${enClase.map((a) => `<label>${esc(a.nickname || a.code)}${cl.length !== 1 ? ` <span class="small">(${esc(nombreClase(a.classId))})</span>` : ""}<select data-pid="${esc(a.publicId)}"><option value="">Fuera</option>${(p.cuadrillas || []).map((id) => `<option value="${id}" ${(p.miembros || {})[a.publicId] === id ? "selected" : ""}>${esc(cuadrilla(id).nombre)}</option>`).join("")}</select></label>`).join("")}</div>
    <div class="row" style="margin-top:12px"><button type="button" id="guardarMiembros">Guardar cuadrillas</button><span class="small">${n} cuadrillas en esta aventura</span></div></div>
    <div class="card"><h3>Diario de a bordo</h3><p class="small">Copia las respuestas de todas las cuadrillas para tu cuaderno o tu portafolio de ATEDU.</p><button type="button" id="copiarDiario">Copiar el diario de a bordo</button></div>
    <div class="card"><h3>Estado</h3><div class="row"><button type="button" id="estado">${p.estado === "abierta" ? "Cerrar la aventura" : "Volver a abrirla"}</button><button type="button" id="borrar">Borrar la aventura</button></div>
    <p class="small">Al cerrarla, el alumnado deja de verla. La luz sigue contando para el Gran Faro. Borrarla elimina respuestas y chat.</p></div>`;
}

// ---------- acciones ----------

$("zona").addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b || !st.partida) return;
  const d = b.dataset, p = st.partida;
  try {
    if (d.vista) { st.vista = d.vista; pintar(); return; }
    if (d.p) {
      const [cuad, campo, v] = d.p.split(":");
      const eq = st.equipos.find((x) => x.cuadrilla === cuad);
      if (!eq) return;
      const valor = Number(v);
      const nuevo = JSON.parse(JSON.stringify(eq));
      if (campo.startsWith("r.")) { nuevo.r = nuevo.r || {}; nuevo.r[campo.slice(2)] = valor; } else nuevo[campo] = valor;
      await puntuar(p.id, cuad, { [campo]: valor }, luzDe(nuevo));
      return;
    }
    if (d.m) {
      const [id, accion] = d.m.split(":");
      if (accion === "borrar") await borrarMensaje(id); else await cambiarMensaje(id, accion);
      return;
    }
    if (b.id === "copiarChat") return copiar(st.chat.map((m) => `[${cuadrilla(m.cuadrilla).nombre} · ${nombreDe(m.autorId)} · ${m.estado}] ${m.texto}`).join("\n") || "Sin mensajes");
    if (b.id === "copiarDiario") return copiar(diario(p));
    if (b.id === "guardarMiembros") {
      const miembros = {};
      $("zona").querySelectorAll("select[data-pid]").forEach((s) => { if (s.value) miembros[s.dataset.pid] = s.value; });
      await actualizarPartida(p.id, { miembros });
      aviso("Cuadrillas guardadas.");
      return;
    }
    if (b.id === "estado") { await actualizarPartida(p.id, { estado: p.estado === "abierta" ? "cerrada" : "abierta" }); return; }
    if (b.id === "borrar") {
      if (b.dataset.seguro !== "1") { b.dataset.seguro = "1"; b.textContent = "Pulsa otra vez para borrar"; return; }
      cerrarEscuchas();
      await borrarPartida(p);
      st.partida = null;
      $("zona").innerHTML = '<div class="card"><p>Aventura borrada.</p></div>';
      return;
    }
  } catch (err) {
    aviso("No se ha podido guardar: " + (err.message || err));
  }
});

$("zona").addEventListener("change", async (e) => {
  if (!st.partida) return;
  try {
    if (e.target.id === "modoChat") await actualizarPartida(st.partida.id, { chat: e.target.value });
    if (e.target.id === "ranking") await actualizarPartida(st.partida.id, { ranking: e.target.checked });
  } catch (err) {
    aviso("No se ha podido guardar: " + (err.message || err));
  }
});

function diario(p) {
  const A = AVENTURAS[p.aventura] || AVENTURAS[1];
  const out = [`Diario de a bordo · ${A.faro} (${A.valor}) · ${claseDe(p)}`];
  (p.cuadrillas || []).forEach((id) => {
    const eq = st.equipos.find((x) => x.cuadrilla === id) || {};
    const miembros = Object.entries(p.miembros || {}).filter(([, v]) => v === id).map(([k]) => nombreDe(k)).join(", ");
    out.push("", `Cuadrilla ${cuadrilla(id).nombre} (${miembros}) · luz ${luzDe(eq)} de ${LUZ_MAXIMA}`);
    A.escenas.forEach((e, k) => {
      const o = (eq.ch || {})[k];
      out.push(`  Escena ${k + 1} (${e.t}): opción ${o === undefined ? "-" : "ABCD"[o]} · luz ${(eq.r || {})[k] || 0} · ${(eq.why || {})[k] || ""}`);
    });
    out.push(`  Misión (luz ${eq.rm || 0}): ${[0, 1, 2].map((i) => (eq.com || {})[i] || "").join(" | ")}`);
    out.push(`  Consejos: ${eq.ayuda || 0} · Roles: ${eq.roles || 0}`);
  });
  return out.join("\n");
}

async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); aviso("Copiado. Pégalo en un documento."); }
  catch (e) { aviso("El navegador no deja copiar."); }
}

document.addEventListener("ar:auth-ready", arrancar, { once: true });
if (window.Auth) arrancar();

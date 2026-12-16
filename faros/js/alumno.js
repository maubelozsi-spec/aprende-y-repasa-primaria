// ============================================================
// Los Faros Apagados — juego del alumnado.
//
// El alumno entra con su clave de Aprende y Repasa (acceso.js +
// auth.js). Aquí solo se juega: la puntuación y el control de la
// partida están en el panel docente (docente.html).
//
// Lo que hace la cuadrilla vive en farEquipos/{partida}__{cuadrilla}
// y se comparte entre los ordenadores de la cuadrilla. Se guarda al
// elegir, al pulsar Seguir y al salir de un cuadro de texto; nunca por
// pulsación (cuotas del plan gratuito, ver CLAUDE.md).
// ============================================================

import { AVENTURAS, CUADRILLAS, ROLES, CONSEJOS_RAPIDOS, LUZ_MAXIMA, META_GRAN_FARO } from "./aventuras.js";
import { candela, escena, mapa, barco, esc, aviso } from "./dibujos.js";
import {
  partidasDelAlumno, escucharPartida, escucharEquipo, guardarEquipo,
  enviarMensaje, escucharChatVisible,
} from "./datos.js";

const PASOS = ["Cuadrilla", "Mapa", "Llegada", "Vídeo", "Escena 1", "Escena 2", "Escena 3", "Misión", "Consejo", "Faro"];
const $ = (id) => document.getElementById(id);

const st = {
  ses: null, partida: null, eq: null, cuad: null, adv: null,
  why: {}, com: {}, chat: [], pendientes: [], ultimoEnvio: 0,
  quitar: [], quitarChat: null, tick: null,
};

const cuadrilla = (id) => CUADRILLAS.find((c) => c.id === id) || { nombre: "?", color: "#888" };
const paso = () => (st.eq ? Number(st.eq.paso) || 0 : 0);
const elegida = (k) => (st.eq && st.eq.ch && st.eq.ch[k] !== undefined ? Number(st.eq.ch[k]) : null);
const nota = (k) => (st.eq && st.eq.r ? Number(st.eq.r[k]) || 0 : 0);
const razonOK = (t) => {
  const w = String(t || "").trim().split(/\s+/).filter(Boolean).length;
  return w >= 8 && /\b(porque|para que|ya que|así que|como)\b/i.test(t);
};
const luzEquipo = () => (st.partida && st.partida.luz ? Number(st.partida.luz[st.cuad]) || 0 : 0);
const luzClase = () => (st.partida ? (Number(st.partida.acumuladoPrevio) || 0)
  + Object.values(st.partida.luz || {}).reduce((a, b) => a + (Number(b) || 0), 0) : 0);

// ---------- arranque ----------

let arrancado = false;
async function arrancar() {
  if (arrancado) return;
  arrancado = true;
  st.ses = window.Auth && window.Auth.loadStudentSession();
  if (!st.ses) {
    // Docente o vista previa: el juego es del alumnado.
    mensaje("Esta pantalla es la del alumnado", "Para ver avances, puntuar y moderar el chat, entra en el panel de Los Faros desde tu panel docente.",
      '<a class="main" href="docente.html">Ir al panel de Los Faros</a>');
    return;
  }
  mensaje("Buscando tu barco…", "Un momento.");
  try {
    if (window.Auth.dispositivoListo) await window.Auth.dispositivoListo;
    st.ses = window.Auth.loadStudentSession() || st.ses;
    if (!st.ses.publicId) {
      mensaje("Todavía no puedes embarcar", "Tu maestro o maestra tiene que abrir una vez el panel de Los Faros para prepararte. Prueba más tarde.");
      return;
    }
    const lista = await partidasDelAlumno(st.ses.publicId, st.ses.teacherId);
    if (!lista.length) {
      mensaje("No hay ninguna aventura abierta", "Cuando tu maestro o maestra abra una aventura y te ponga en una cuadrilla, aparecerá aquí. Recarga la página entonces.");
      return;
    }
    abrir(lista[0]);
  } catch (e) {
    mensaje("No he podido conectar", "Comprueba el wifi y recarga la página.");
  }
}

function mensaje(titulo, texto, extra) {
  $("juego").innerHTML = `<div class="hero"><div><h1>${esc(titulo)}</h1><p>${esc(texto)}</p>${extra || ""}</div>${escena(false)}</div>`;
}

function abrir(p) {
  st.cuad = p.miembros[st.ses.publicId];
  st.adv = AVENTURAS[p.aventura];
  if (!st.adv) { mensaje("Aventura en preparación", "Esta aventura todavía no está disponible."); return; }
  st.quitar.push(escucharPartida(p.id, (np) => {
    if (!np || np.estado !== "abierta" || !np.miembros || np.miembros[st.ses.publicId] !== st.cuad) {
      parar();
      mensaje("La aventura se ha cerrado", "Tu maestro o maestra ha cerrado esta aventura o te ha cambiado de cuadrilla. Recarga la página.");
      return;
    }
    const chatAntes = st.partida ? st.partida.chat : null;
    st.partida = np;
    if (chatAntes !== np.chat) ajustarChat();
    cabecera();
    pintarSiNoEscribe();
  }));
  st.quitar.push(escucharEquipo(p.id, st.cuad, (eq) => {
    st.eq = eq || st.eq;
    pintarSiNoEscribe();
  }));
}

function parar() {
  st.quitar.forEach((f) => f && f());
  st.quitar = [];
  if (st.quitarChat) { st.quitarChat(); st.quitarChat = null; }
  $("chat").classList.add("oculto");
}

window.addEventListener("pagehide", parar);

// Si alguien está escribiendo, no se repinta (perdería el cursor): se
// repinta al salir del cuadro.
function pintarSiNoEscribe() {
  const a = document.activeElement;
  if (a && $("juego").contains(a) && (a.tagName === "TEXTAREA" || a.tagName === "INPUT")) { cabecera(); return; }
  pintar();
}

function cabecera() {
  if (!st.cuad) return;
  $("hTeam").textContent = "Cuadrilla " + cuadrilla(st.cuad).nombre;
  $("hLuz").textContent = luzEquipo();
}

// ---------- pantallas ----------

const barra = () => `<ul class="steps">${PASOS.map((s, i) => `<li class="${i === paso() ? "on" : i < paso() ? "ok" : ""}">${s}</li>`).join("")}</ul>`;
const nav = (ok, label) => `<div class="row" style="margin-top:16px">${paso() > 0 ? '<button type="button" data-go="-1">Atrás</button>' : ""}<button type="button" class="main" data-go="1" ${ok === false ? "disabled" : ""}>${label || "Seguir"}</button></div>`;
const di = (t) => `<div class="candela">${candela}<p>${t}</p></div>`;
const reloj = (m) => `<div class="card row" style="justify-content:space-between"><div><div class="small">Reloj del guardián del tiempo</div><div class="timer" id="tm">${String(m).padStart(2, "0")}:00</div></div><div class="row"><button type="button" data-t="${m}">Empezar ${m} min</button><button type="button" data-t="0">Parar</button></div></div>`;
const texto = (k) => (st.why[k] !== undefined ? st.why[k] : (st.eq.why && st.eq.why[k]) || "");
const compromiso = (i) => (st.com[i] !== undefined ? st.com[i] : (st.eq.com && st.eq.com[i]) || "");
const escenaLista = (k) => { const c = elegida(k); return c !== null && razonOK(texto(k)); };
const misionLista = () => [0, 1, 2].every((i) => compromiso(i).trim().length > 12);

function pantalla() {
  const A = st.adv, P = paso(), c = cuadrilla(st.cuad);
  if (P === 0) return `<section class="hero"><div><h1>Los Faros Apagados</h1><p>Una niebla gris se ha tragado la costa. Crece cada vez que alguien dice «no es asunto mío». Vuestra cuadrilla navega en <b>La Brújula</b> para encender los diez faros.</p>
    <div class="card row">${barco(c.color)}<div><b>Sois la cuadrilla ${esc(c.nombre)}</b><br><span class="small">Os ha puesto juntos vuestro maestro o maestra.</span></div></div>
    <h3>Roles de hoy</h3><p class="small">Decidid quién hace cada papel. En la próxima aventura rotan.</p><div class="roles">${ROLES.map((r) => `<div><b>${r[0]}</b>${r[1]}</div>`).join("")}</div>${nav(true, "Zarpar")}</div>${escena(false)}</section>`;
  if (P === 1) {
    const clase = luzClase();
    const rk = st.partida.ranking ? `<div class="card"><h3>Luz de las cuadrillas</h3>${(st.partida.cuadrillas || []).map((id) => ({ id, l: Number((st.partida.luz || {})[id]) || 0 })).sort((a, b) => b.l - a.l)
      .map((x) => `<div class="bar"><span>${esc(cuadrilla(x.id).nombre)}</span><div class="meter"><i style="width:${x.l / LUZ_MAXIMA * 100}%"></i></div><b>${x.l}</b></div>`).join("")}</div>` : "";
    return `${barra()}<h2>Rumbo al faro ${A.n}</h2><p>Hoy desembarcáis en <b>${esc(A.pueblo)}</b>, donde está el ${esc(A.faro)}. Valor de hoy: <b>${esc(A.valor)}</b>.</p>${mapa(P === 9 ? [A.n] : [], A.n)}
    <div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><b>Luz de vuestra cuadrilla</b><span>${luzEquipo()} de ${LUZ_MAXIMA}</span></div><div class="meter" style="margin-top:8px"><i style="width:${luzEquipo() / LUZ_MAXIMA * 100}%"></i></div>
    <div class="row" style="justify-content:space-between;margin-top:14px"><b>Gran Faro de la clase</b><span>${clase} de ${META_GRAN_FARO}</span></div><div class="meter" style="margin-top:8px"><i style="width:${Math.min(100, clase / META_GRAN_FARO * 100)}%"></i></div></div>${rk}${nav()}`;
  }
  if (P === 2) return `${barra()}<section class="hero"><div><h2>${esc(A.faro)}</h2>${A.llegada.map(di).join("")}${nav()}</div>${escena(false)}</section>`;
  if (P === 3) return `${barra()}<h2>Mirad lo que pasó en otro puerto</h2>${di("Ved el vídeo con atención. Después lo comentamos en círculo antes de volver al ordenador.")}<div class="card"><h3>${esc(A.video.t)}</h3><p><a href="${A.video.u}" target="_blank" rel="noopener">Abrir el vídeo en YouTube</a></p><p class="small">Preguntas para el debate en círculo:</p><ol class="list">${A.video.q.map((q) => `<li>${esc(q)}</li>`).join("")}</ol></div>${reloj(15)}${nav()}`;
  if (P >= 4 && P <= 6) {
    const k = P - 4, e = A.escenas[k], ch = elegida(k), w = texto(k), ok = escenaLista(k);
    return `${barra()}<h2>Escena ${k + 1}. ${esc(e.t)}</h2><div class="card"><p>${esc(e.txt)}</p><h3>¿Qué hace vuestra cuadrilla?</h3><div class="opts">${e.o.map((o, i) => `<button type="button" class="opt" data-ch="${k}:${i}" aria-pressed="${ch === i}"><span>${"ABC"[i]}</span>${esc(o[0])}</button>`).join("")}<button type="button" class="opt" data-ch="${k}:3" aria-pressed="${ch === 3}"><span>D</span>Haríamos otra cosa (explicadla abajo)</button></div>
    ${ch !== null && ch < 3 ? `<div class="conseq"><b>Lo que pasa en ${esc(A.pueblo)}:</b> ${esc(e.o[ch][1])}</div>` : ""}
    <label for="why${k}"><b>${ch === 3 ? "¿Qué haríais y por qué?" : "¿Por qué lo elegís?"}</b></label><p class="hint">Pensad en cómo se siente ${esc(A.protagonista)} y en qué pasa después. Usad «porque» o «para que».</p>
    <textarea id="why${k}" data-why="${k}" maxlength="1200" placeholder="Lo elegimos porque…">${esc(w)}</textarea><p class="warn" id="ww${k}" ${ok || !w ? "hidden" : ""}>Falta una razón: escribid al menos una frase con «porque» o «para que».</p></div>${reloj(e.min)}${nav(ok)}`;
  }
  if (P === 7) return `${barra()}<h2>Misión del faro: ${esc(A.mision.t)}</h2>${di(esc(A.mision.txt))}<div class="card">${[0, 1, 2].map((i) => `<label for="com${i}"><b>Compromiso ${i + 1}</b></label><input id="com${i}" data-com="${i}" maxlength="200" value="${esc(compromiso(i))}" placeholder="Nos comprometemos a…" style="margin:6px 0 12px">`).join("")}<p class="small">${esc(A.mision.papel)}</p></div>${reloj(A.mision.min)}${nav(misionLista())}`;
  if (P === 8) {
    const todo = [0, 1, 2].every((k) => nota(k) > 0);
    return `${barra()}<h2>Consejo de la tripulación</h2>${di("El portavoz lee vuestras respuestas en voz alta. Vuestro maestro o maestra decide cuánta luz dan.")}
    ${A.escenas.map((e, k) => { const ch = elegida(k); return `<div class="card"><h3>Escena ${k + 1}. ${esc(e.t)}</h3><p><b>Opción ${ch === null ? "-" : "ABCD"[ch]}:</b> ${ch !== null && ch < 3 ? esc(e.o[ch][0]) : "Otra"}</p><p>«${esc(texto(k))}»</p><p class="${nota(k) ? "ok" : "small"}">${nota(k) ? "Luz: " + nota(k) + " de 3" : "Esperando la luz del Consejo…"}</p></div>`; }).join("")}
    <div class="card"><h3>Manual de ${esc(A.protagonista)}</h3><ol class="list">${[0, 1, 2].map((i) => `<li>${esc(compromiso(i))}</li>`).join("")}</ol></div>
    ${todo ? "" : '<p class="hint">Cuando el Consejo haya dado luz a las tres escenas, podréis encender el faro.</p>'}${nav(todo, "Encender el faro")}`;
  }
  const l = luzEquipo();
  return `${barra()}<section class="hero"><div><h2>¡El ${esc(A.faro)} vuelve a brillar!</h2><p>Vuestra cuadrilla ha conseguido <b>${l} de luz</b> de ${LUZ_MAXIMA}.</p><div class="meter"><i style="width:${l / LUZ_MAXIMA * 100}%"></i></div>
    ${l >= 9 ? `<div class="card" style="margin-top:16px;display:flex;gap:14px;align-items:center"><svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 L58 14 V32 C58 46 46 56 32 61 C18 56 6 46 6 32 V14Z" fill="#e9c46a"/><path d="M24 44 h16 l-4-8 h-8z M26 22 h12 v14 h-12z" fill="#0b5563"/><circle cx="32" cy="18" r="4" fill="#e2453b"/></svg><div><b>${esc(A.insignia)}</b><br><span class="small">Ganada por llegar a 9 de luz.</span></div></div>` : `<p class="small" style="margin-top:12px">La insignia se gana con 9 de luz. En el siguiente faro hay otra oportunidad.</p>`}
    ${di("Frase del día: «" + esc(A.frase) + "»")}<p class="small">Próximo destino: ${esc(A.siguiente)}.</p><div class="row"><button type="button" data-go="-1">Atrás</button></div></div>${escena(true)}</section>`;
}

function pintar() {
  if (!st.eq || !st.partida) return;
  cabecera();
  $("juego").innerHTML = pantalla();
}

// ---------- acciones ----------

async function guardar(cambios) {
  try {
    await guardarEquipo(st.partida.id, st.cuad, st.ses.publicId, cambios);
  } catch (e) {
    aviso("No se ha podido guardar. Comprueba el wifi.");
  }
}

function pendientesDeTexto() {
  const c = {};
  Object.keys(st.why).forEach((k) => { if ((st.eq.why || {})[k] !== st.why[k]) c["why." + k] = st.why[k].slice(0, 1200); });
  Object.keys(st.com).forEach((i) => { if ((st.eq.com || {})[i] !== st.com[i]) c["com." + i] = st.com[i].slice(0, 200); });
  return c;
}

async function mover(d) {
  const n = Math.max(0, Math.min(PASOS.length - 1, paso() + d));
  const c = Object.assign(pendientesDeTexto(), { paso: n });
  st.eq = Object.assign({}, st.eq, { paso: n });
  clearInterval(st.tick);
  pintar();
  scrollTo({ top: 0, behavior: "smooth" });
  await guardar(c);
}

$("juego").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.go) { mover(Number(d.go)); return; }
  if (d.ch) {
    const [k, i] = d.ch.split(":").map(Number);
    st.eq = Object.assign({}, st.eq, { ch: Object.assign({}, st.eq.ch, { [k]: i }) });
    pintar();
    const t = $("why" + k);
    if (t) t.focus();
    guardar({ ["ch." + k]: i });
    return;
  }
  if (d.t !== undefined) {
    clearInterval(st.tick);
    let s = Number(d.t) * 60;
    const el = $("tm");
    if (!s || !el) return;
    const f = () => {
      el.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
      if (s-- <= 0) { clearInterval(st.tick); el.textContent = "¡Tiempo!"; }
    };
    f();
    st.tick = setInterval(f, 1000);
  }
});

$("juego").addEventListener("input", (e) => {
  const t = e.target, d = t.dataset;
  const sig = $("juego").querySelector('[data-go="1"]');
  if (d.why !== undefined) {
    const k = Number(d.why);
    st.why[k] = t.value;
    const ok = elegida(k) !== null && razonOK(t.value);
    $("ww" + k).hidden = ok || !t.value;
    if (sig) sig.disabled = !ok;
  }
  if (d.com !== undefined) {
    st.com[Number(d.com)] = t.value;
    if (sig) sig.disabled = !misionLista();
  }
});

// Al salir de un cuadro se guarda lo escrito y se pinta lo que hayan
// cambiado los compañeros mientras tanto.
$("juego").addEventListener("focusout", (e) => {
  if (!e.target.dataset || (e.target.dataset.why === undefined && e.target.dataset.com === undefined)) return;
  const c = pendientesDeTexto();
  if (Object.keys(c).length) guardar(c);
  setTimeout(pintarSiNoEscribe, 50);
});

// ---------- chat de consejos ----------

function ajustarChat() {
  const modo = st.partida.chat;
  const caja = $("chat");
  $("juegoWrap").classList.toggle("sinchat", modo === "off");
  caja.classList.toggle("oculto", modo === "off");
  if (modo === "off") {
    if (st.quitarChat) { st.quitarChat(); st.quitarChat = null; }
    return;
  }
  if (!st.quitarChat) st.quitarChat = escucharChatVisible(st.partida, (lista) => { st.chat = lista; pintarChat(); });
  const abierto = modo === "directo" || modo === "revision";
  $("chatForm").classList.toggle("oculto", !abierto);
  $("chatCerrado").classList.toggle("oculto", abierto);
  $("chatModo").textContent = modo === "revision" ? "Tu maestro o maestra lee cada mensaje antes de que salga." : modo === "directo" ? "Tu maestro o maestra ve todos los mensajes." : "";
  pintarChat();
}

function pintarChat() {
  const vistos = new Set(st.chat.map((m) => m.texto + "|" + m.cuadrilla));
  st.pendientes = st.pendientes.filter((p) => !vistos.has(p.texto + "|" + p.cuadrilla));
  const todos = st.chat.concat(st.pendientes);
  $("msgs").innerHTML = todos.length ? todos.map((m) => {
    const c = cuadrilla(m.cuadrilla);
    return `<div class="msg ${m.cuadrilla === st.cuad ? "mia" : ""} ${m.pend ? "pend" : ""}"><b style="color:${c.color}">${esc(c.nombre)}${m.pend ? " · esperando al maestro" : ""}</b>${esc(m.texto)}</div>`;
  }).join("") : '<p class="small">Aquí aparecerán los consejos entre cuadrillas.</p>';
  $("msgs").scrollTop = $("msgs").scrollHeight;
}

async function mandar(textoMsg) {
  const t = String(textoMsg || "").trim();
  if (!t) return;
  const ahora = Date.now();
  if (ahora - st.ultimoEnvio < 15000) { aviso("Espera unos segundos antes de mandar otro consejo."); return; }
  st.ultimoEnvio = ahora;
  try {
    await enviarMensaje(st.partida, st.cuad, st.ses.publicId, t);
    if (st.partida.chat === "revision") { st.pendientes.push({ texto: t.slice(0, 280), cuadrilla: st.cuad, pend: true }); pintarChat(); }
    $("chatTxt").value = "";
  } catch (e) {
    aviso("No se ha podido enviar. El chat puede estar en pausa.");
  }
}

$("rapidos").innerHTML = CONSEJOS_RAPIDOS.map((c, i) => `<button type="button" data-r="${i}">${esc(c)}</button>`).join("");
$("rapidos").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) mandar(CONSEJOS_RAPIDOS[Number(b.dataset.r)]); });
$("chatForm").addEventListener("submit", (e) => { e.preventDefault(); mandar($("chatTxt").value); });

document.addEventListener("ar:auth-ready", arrancar, { once: true });
if (window.Auth) arrancar();

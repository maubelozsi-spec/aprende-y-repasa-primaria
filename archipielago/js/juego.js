// ============================================================
// Archipiélago de cifras — pantalla: opciones, tablero, turnos.
// Las reglas y las cuentas están en motor.js (window.Archipielago).
// No usa Firebase: todo pasa en este dispositivo. Solo guarda en el
// navegador los récords y las últimas opciones elegidas.
// ============================================================
(function () {
  "use strict";
  const A = window.Archipielago;
  const $ = (id) => document.getElementById(id);
  const CLAVE = "archipielago:v1";
  const SIMBOLOS = ["★", "●", "▲", "■"];
  const MAX_JUGADORES = 4;

  // ---------- guardado local (récords y opciones) ----------
  function leerGuardado() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; }
  }
  function escribirGuardado(d) {
    try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) { /* sin almacenamiento */ }
  }

  // ---------- elementos ----------
  function el(tag, props, hijos) {
    const n = document.createElement(tag);
    if (props) Object.keys(props).forEach((k) => {
      if (k === "texto") n.textContent = props[k];
      else if (k === "clase") n.className = props[k];
      else if (k.startsWith("aria-") || k === "role" || k.startsWith("data-")) n.setAttribute(k, props[k]);
      else n[k] = props[k];
    });
    (hijos || []).forEach((h) => n.appendChild(typeof h === "string" ? document.createTextNode(h) : h));
    return n;
  }

  // ---------- pantalla de opciones ----------
  let nombres = ["Jugador 1", "Jugador 2"];

  function pintarNiveles(elegido) {
    const cont = $("lista-niveles");
    cont.textContent = "";
    Object.keys(A.NIVELES).forEach((k) => {
      const n = A.NIVELES[k];
      const input = el("input", { type: "radio", name: "nivel", value: k, checked: String(elegido) === k });
      cont.appendChild(el("label", { clase: "opcion" }, [input, el("span", null, [el("strong", { texto: n.nombre }), el("small", { texto: n.resumen })])]));
    });
  }

  function pintarNombres() {
    const cont = $("lista-nombres");
    cont.textContent = "";
    nombres.forEach((nombre, i) => {
      const input = el("input", { type: "text", value: nombre, maxLength: 20, autocomplete: "off" });
      input.addEventListener("input", () => { nombres[i] = input.value; });
      cont.appendChild(el("label", null, [SIMBOLOS[i] + " Jugador " + (i + 1), input]));
    });
    $("btn-menos").disabled = nombres.length <= 2;
    $("btn-mas").disabled = nombres.length >= MAX_JUGADORES;
  }

  function modoElegido() {
    return document.querySelector('input[name="modo"]:checked').value;
  }
  function valorRadio(nombre) {
    const r = document.querySelector('input[name="' + nombre + '"]:checked');
    return r ? r.value : null;
  }

  function actualizarCajas() {
    const m = modoElegido();
    $("caja-jugadores").hidden = m !== "varios";
    $("caja-maquina").hidden = m !== "maquina";
  }

  function pintarRecords() {
    const g = leerGuardado(), r = g.records || {}, partes = [];
    Object.keys(A.NIVELES).forEach((k) => {
      [4, 5].forEach((t) => {
        const x = r["solo-" + k + "-" + t];
        if (x) partes.push("nivel " + k + " (" + t + "×" + t + "): " + x.fallos + (x.fallos === 1 ? " fallo" : " fallos"));
      });
    });
    const v = g.victoriasMaquina || 0;
    $("records").textContent = (partes.length ? "Tus mejores marcas conquistando el archipiélago — " + partes.join(" · ") + ". " : "") +
      (v ? "Has ganado " + v + (v === 1 ? " vez" : " veces") + " a la máquina." : "");
  }

  // ---------- estado de la partida ----------
  let partida = null, opciones = null;
  let camino = [], ops = [];
  let bloqueado = false;       // mientras se enseña un resultado o juega la máquina
  let esperandoSeguir = false;
  let reloj = null, segundos = 0;
  let inicioPartida = 0;

  function empezar(op) {
    opciones = op;
    const jugadores = [];
    if (op.modo === "solo") jugadores.push({ nombre: "Tú", tipo: "humano" });
    else if (op.modo === "maquina") { jugadores.push({ nombre: "Tú", tipo: "humano" }); jugadores.push({ nombre: "La máquina 🤖", tipo: "maquina" }); }
    else op.nombres.forEach((n, i) => jugadores.push({ nombre: (n || "").trim().slice(0, 20) || "Jugador " + (i + 1), tipo: "humano" }));
    partida = A.nuevaPartida({ tam: op.tam, nivel: op.nivel, jugadores: jugadores });
    A.prepararTurno(partida);
    inicioPartida = Date.now();
    $("pantalla-inicio").hidden = true;
    $("pantalla-juego").hidden = false;
    $("velo-fin").hidden = true;
    $("btn-pista").hidden = false;
    window.scrollTo(0, 0);
    comenzarTurno();
  }

  function jugadorActual() { return partida.jugadores[partida.turno]; }
  function txt(v) { return A.texto(v, A.NIVELES[partida.nivel].formato, partida.den); }

  function comenzarTurno() {
    camino = []; ops = [];
    bloqueado = false; esperandoSeguir = false;
    limpiarMensaje();
    pararReloj();
    const j = jugadorActual();
    if (j.tipo === "humano" && opciones.modo === "varios") {
      $("velo-nombre").textContent = SIMBOLOS[partida.turno] + " " + j.nombre;
      $("velo-turno").hidden = false;
      bloqueado = true;
      pintarTodo();
      $("btn-empezar-turno").focus();
      return;
    }
    pintarTodo();
    if (j.tipo === "maquina") turnoMaquina();
    else arrancarReloj();
  }

  // ---------- pintar ----------
  function pintarTodo() {
    pintarMarcador();
    pintarObjetivo();
    pintarTablero();
    pintarExpresion();
  }

  function pintarMarcador() {
    const cont = $("marcador");
    cont.textContent = "";
    partida.jugadores.forEach((j, i) => {
      const chip = el("span", { clase: "chip" + (i === partida.turno ? " activo" : "") }, [
        el("span", { clase: "simbolo", texto: SIMBOLOS[i], "aria-hidden": "true" }),
        el("span", { texto: j.nombre + ": " + j.islas + (j.islas === 1 ? " isla" : " islas") }),
      ]);
      chip.style.color = "var(--j" + i + ")";
      cont.appendChild(chip);
    });
    if (partida.jugadores.length === 1) {
      const libres = partida.celdas.filter((c) => c.dueno === null).length;
      const j = partida.jugadores[0];
      cont.appendChild(el("span", { clase: "chip", texto: "Quedan " + libres + " · fallos: " + j.fallos }));
    }
  }

  function pintarObjetivo() {
    const j = jugadorActual();
    $("objetivo-quien").textContent = partida.jugadores.length > 1 ? "Objetivo de " + j.nombre : "Objetivo";
    $("objetivo-numero").textContent = partida.objetivo ? txt(partida.objetivo.valor) : "—";
    $("btn-pista").textContent = "💡 Pista (" + j.pistas + ")";
    $("btn-pista").disabled = j.pistas <= 0 || j.tipo !== "humano" || bloqueado;
    $("btn-borrar").disabled = bloqueado;
  }

  function nombreDueno(d) {
    if (d === null) return "libre";
    if (d === partida.turno) return "tuya";
    return "de " + partida.jugadores[d].nombre;
  }

  function pintarTablero() {
    const t = $("tablero"), tam = partida.tam;
    t.style.gridTemplateColumns = "repeat(" + tam + ", 1fr)";
    t.style.gridTemplateRows = "repeat(" + tam + ", 1fr)";
    t.textContent = "";
    partida.celdas.forEach((c, i) => {
      const enCamino = camino.indexOf(i);
      const bloqueada = c.dueno !== null && c.dueno !== partida.turno;
      const clases = ["isla"];
      if (c.dueno !== null) clases.push("j" + c.dueno);
      if (enCamino !== -1) clases.push("en-camino");
      if (bloqueada) clases.push("bloqueada");
      const b = el("button", {
        type: "button", clase: clases.join(" "), "data-i": String(i),
        "aria-label": "Fila " + (Math.floor(i / tam) + 1) + ", columna " + (i % tam + 1) + ": " + txt(c.valor) + ", " + nombreDueno(c.dueno) +
          (enCamino !== -1 ? ", paso " + (enCamino + 1) + " del camino" : ""),
      }, [txt(c.valor)]);
      if (c.dueno !== null) b.appendChild(el("span", { clase: "dueno", texto: SIMBOLOS[c.dueno], "aria-hidden": "true" }));
      if (enCamino !== -1) b.appendChild(el("span", { clase: "orden", texto: String(enCamino + 1), "aria-hidden": "true" }));
      t.appendChild(b);
    });
    pintarPuentes();
  }

  function pintarPuentes() {
    const svg = $("puentes"), tam = partida.tam, ns = "http://www.w3.org/2000/svg";
    svg.setAttribute("viewBox", "0 0 " + tam + " " + tam);
    svg.textContent = "";
    for (let k = 1; k < camino.length; k++) {
      const a = camino[k - 1], b = camino[k];
      const l = document.createElementNS(ns, "line");
      l.setAttribute("x1", (a % tam) + 0.5); l.setAttribute("y1", Math.floor(a / tam) + 0.5);
      l.setAttribute("x2", (b % tam) + 0.5); l.setAttribute("y2", Math.floor(b / tam) + 0.5);
      svg.appendChild(l);
    }
  }

  function pintarExpresion() {
    const cont = $("expresion"), nivel = A.NIVELES[partida.nivel];
    cont.textContent = "";
    if (!camino.length) {
      cont.appendChild(el("span", { clase: "ayuda-camino", texto: "Todavía no has elegido ninguna isla." }));
    }
    camino.forEach((celda, k) => {
      if (k > 0) {
        const grupo = el("span", { clase: "ops", role: "group", "aria-label": "Operación entre la isla " + k + " y la " + (k + 1) });
        nivel.ops.forEach((o) => {
          const b = el("button", { type: "button", clase: "op", texto: A.SIMBOLO[o], "aria-pressed": String(ops[k - 1] === o), "aria-label": { "+": "más", "-": "menos", "*": "por", "/": "entre" }[o] });
          b.disabled = bloqueado;
          b.addEventListener("click", () => { ops[k - 1] = o; limpiarMensaje(); pintarExpresion(); });
          grupo.appendChild(b);
        });
        cont.appendChild(grupo);
      }
      cont.appendChild(el("span", { clase: "num", texto: txt(partida.celdas[celda].valor) }));
    });
    const completo = camino.length >= 3 && ops.length === camino.length - 1 && ops.every(Boolean);
    $("btn-comprobar").disabled = bloqueado || !completo;
    $("ayuda-camino").textContent = camino.length === 0
      ? "Toca una isla para empezar. Después, toca islas vecinas (arriba, abajo, izquierda o derecha). Toca la última para quitarla."
      : camino.length < 3
        ? "Sigue: necesitas al menos 3 islas."
        : ops.some((o) => !o) ? "Elige la operación que va entre cada dos islas." : "Cuando lo tengas, pulsa Comprobar. Puedes llegar hasta 5 islas.";
  }

  // ---------- mensajes ----------
  function limpiarMensaje() {
    const m = $("mensaje");
    m.textContent = ""; m.className = "tarjeta panel-mensaje";
  }
  function mensaje(tipo, titulo, pasos, texto, conBoton) {
    const m = $("mensaje");
    m.textContent = ""; m.className = "tarjeta panel-mensaje " + tipo;
    if (titulo) m.appendChild(el("h3", { texto: titulo }));
    if (pasos && pasos.length) {
      const ol = el("ol");
      pasos.forEach((p) => ol.appendChild(el("li", { texto: p })));
      m.appendChild(ol);
    }
    if (texto) m.appendChild(el("p", { texto: texto }));
    if (conBoton) {
      const b = el("button", { type: "button", clase: "boton principal", texto: "Seguir" });
      b.addEventListener("click", seguir);
      m.appendChild(b);
      esperandoSeguir = true;
      setTimeout(() => b.focus(), 50);
    }
  }

  // ---------- tocar islas ----------
  function tocarIsla(i) {
    if (bloqueado || !partida || partida.terminada) return;
    const c = partida.celdas[i], j = partida.turno;
    limpiarMensaje();
    if (camino.length && camino[camino.length - 1] === i) {
      camino.pop(); ops.length = Math.max(0, camino.length - 1);
    } else if (camino.indexOf(i) !== -1) {
      mensaje("aviso", null, null, "Esa isla ya está en tu camino. Para quitarla, toca primero las que van después.");
      return;
    } else if (c.dueno !== null && c.dueno !== j) {
      mensaje("aviso", null, null, "Esa isla es de " + partida.jugadores[c.dueno].nombre + ": no puedes pasar por ella.");
      return;
    } else if (camino.length >= 5) {
      mensaje("aviso", null, null, "Como mucho 5 islas. Toca la última para quitarla si quieres cambiar.");
      return;
    } else if (camino.length && !A.sonVecinas(camino[camino.length - 1], i, partida.tam)) {
      mensaje("aviso", null, null, "Tiene que tocar a la última isla del camino por un lado (no en diagonal).");
      return;
    } else {
      camino.push(i);
      if (camino.length > 1) ops.push(null);
    }
    pintarTablero();
    pintarExpresion();
  }

  // ---------- comprobar ----------
  function comprobar() {
    if (bloqueado) return;
    const r = A.intentar(partida, camino, ops);
    if (r.estado === "forma") { mensaje("aviso", null, null, r.mensaje); return; }
    if (r.estado === "invalido") { mensaje("aviso", "Esa cuenta no vale en este nivel", r.pasos, r.mensaje + " No pierdes el turno: cambia algo y vuelve a comprobar."); return; }
    pararReloj();
    bloqueado = true;
    const expr = A.expresion(camino.map((i) => partida.celdas[i].valor), ops, partida.nivel, partida.den);
    if (r.estado === "fallo") {
      mensaje("mal", "No da " + txt(partida.objetivo.valor) + ": da " + txt(r.valor), r.pasos, expr + " = " + txt(r.valor) + ". " + (partida.jugadores.length > 1 ? "Pierdes el turno." : "Cuenta como fallo; sale otro objetivo."), true);
    } else {
      mensaje("ok", "¡Exacto! " + expr + " = " + txt(r.valor), r.pasos, r.ganadas ? "Ganas " + r.ganadas + (r.ganadas === 1 ? " isla." : " islas.") : "", true);
      animarGanadas();
    }
    ultimoResultado = r;
    pintarTodo();
  }
  let ultimoResultado = null;

  function animarGanadas() {
    requestAnimationFrame(() => camino.forEach((i) => {
      const b = document.querySelector('.isla[data-i="' + i + '"]');
      if (b) b.classList.add("ganada");
    }));
  }

  function seguir() {
    if (!esperandoSeguir) return;
    esperandoSeguir = false;
    const sigue = A.siguienteTurno(partida, ultimoResultado);
    ultimoResultado = null;
    if (!sigue) { finPartida(); return; }
    comenzarTurno();
  }

  // ---------- pista ----------
  function pista() {
    const j = jugadorActual();
    if (j.pistas <= 0 || bloqueado || !partida.objetivo) return;
    j.pistas--;
    const sol = partida.objetivo.solucion, primera = sol.camino[0], tam = partida.tam;
    camino = []; ops = [];
    pintarTodo();
    const b = document.querySelector('.isla[data-i="' + primera + '"]');
    if (b) { b.classList.add("pista"); b.focus(); }
    mensaje("aviso", "💡 Pista", null, "Hay una solución que empieza en la isla de la fila " + (Math.floor(primera / tam) + 1) + ", columna " + (primera % tam + 1) +
      " (" + txt(partida.celdas[primera].valor) + ") y tiene " + sol.camino.length + " islas. Puede haber otras.");
  }

  // ---------- la máquina ----------
  function turnoMaquina() {
    bloqueado = true;
    pintarObjetivo();
    mensaje("aviso", null, null, "La máquina está pensando…");
    const sol = partida.objetivo.solucion;
    const seEquivoca = opciones.dificultad === "facil" ? Math.random() < 0.25 : Math.random() < 0.05;
    let k = 0;
    const paso = setInterval(() => {
      if (!partida || partida.terminada) { clearInterval(paso); return; }
      camino = sol.camino.slice(0, ++k);
      ops = sol.ops.slice(0, Math.max(0, k - 1));
      pintarTablero(); pintarExpresion();
      if (k >= sol.camino.length) {
        clearInterval(paso);
        setTimeout(() => {
          const expr = A.expresion(camino.map((i) => partida.celdas[i].valor), ops, partida.nivel, partida.den);
          if (seEquivoca) {
            partida.jugadores[partida.turno].fallos++;
            ultimoResultado = { estado: "fallo" };
            mensaje("mal", "La máquina se ha liado con las cuentas", null, "Quería hacer " + expr + ", pero se ha equivocado y pierde el turno.", true);
          } else {
            const r = A.intentar(partida, camino, ops);
            ultimoResultado = r;
            mensaje("ok", "La máquina: " + expr + " = " + txt(r.valor), r.pasos, r.ganadas ? "Gana " + r.ganadas + (r.ganadas === 1 ? " isla." : " islas.") : "", true);
            animarGanadas();
          }
          pintarTodo();
        }, 700);
      }
    }, 500);
  }

  // ---------- reloj ----------
  function arrancarReloj() {
    pararReloj();
    const r = $("reloj");
    if (!opciones.tiempo) { r.hidden = true; return; }
    segundos = opciones.tiempo;
    r.hidden = false;
    const pintar = () => { r.textContent = "⏱ " + segundos + " s"; r.classList.toggle("poco", segundos <= 10); };
    pintar();
    reloj = setInterval(() => {
      segundos--;
      pintar();
      if (segundos <= 0) {
        pararReloj();
        partida.jugadores[partida.turno].fallos++;
        bloqueado = true;
        ultimoResultado = { estado: "fallo" };
        mensaje("mal", "Se acabó el tiempo", null, "Una solución posible era: " + A.expresion(partida.objetivo.solucion.camino.map((i) => partida.celdas[i].valor), partida.objetivo.solucion.ops, partida.nivel, partida.den) + ".", true);
        pintarTodo();
      }
    }, 1000);
  }
  function pararReloj() { if (reloj) clearInterval(reloj); reloj = null; }

  // ---------- fin ----------
  function finPartida() {
    pararReloj();
    bloqueado = true;
    pintarTodo();
    const g = leerGuardado();
    let emoji = "🏆", titulo, texto;
    if (opciones.modo === "solo") {
      const j = partida.jugadores[0], minutos = Math.max(1, Math.round((Date.now() - inicioPartida) / 60000));
      titulo = partida.motivoFin === "lleno" ? "¡Archipiélago conquistado!" : "Fin de la partida";
      texto = "Has conseguido " + j.islas + " islas con " + j.fallos + (j.fallos === 1 ? " fallo" : " fallos") + " en unos " + minutos + (minutos === 1 ? " minuto." : " minutos.");
      if (partida.motivoFin === "lleno") {
        g.records = g.records || {};
        const clave = "solo-" + partida.nivel + "-" + partida.tam, antes = g.records[clave];
        if (!antes || j.fallos < antes.fallos) { g.records[clave] = { fallos: j.fallos }; texto += " ¡Es tu mejor marca en este nivel!"; }
      }
    } else if (partida.ganador === null) {
      emoji = "🤝"; titulo = "¡Empate!"; texto = "Habéis terminado con las mismas islas.";
    } else {
      const gan = partida.jugadores[partida.ganador];
      if (opciones.modo === "maquina" && gan.tipo === "maquina") {
        emoji = "🤖"; titulo = "Esta vez gana la máquina"; texto = "Ha terminado con más islas. ¡A por la revancha!";
      } else {
        titulo = (opciones.modo === "maquina" ? "¡Has ganado a la máquina!" : "¡Gana " + gan.nombre + "!");
        texto = "Ha terminado con más islas.";
        if (opciones.modo === "maquina") g.victoriasMaquina = (g.victoriasMaquina || 0) + 1;
      }
      texto += " Marcador: " + partida.jugadores.map((j) => j.nombre + " " + j.islas).join(" · ") + ".";
    }
    escribirGuardado(g);
    $("fin-emoji").textContent = emoji;
    $("fin-titulo").textContent = titulo;
    $("fin-texto").textContent = texto;
    $("velo-fin").hidden = false;
    $("btn-otra").focus();
  }

  function volverAOpciones() {
    pararReloj();
    partida = null;
    $("velo-fin").hidden = true;
    $("velo-turno").hidden = true;
    $("pantalla-juego").hidden = true;
    $("pantalla-inicio").hidden = false;
    pintarRecords();
    window.scrollTo(0, 0);
  }

  // ---------- arranque ----------
  document.addEventListener("DOMContentLoaded", () => {
    const g = leerGuardado(), u = g.ultimas || {};
    if (Array.isArray(u.nombres) && u.nombres.length >= 2) nombres = u.nombres.slice(0, MAX_JUGADORES).map((n) => String(n).slice(0, 20));
    pintarNiveles(A.NIVELES[u.nivel] ? u.nivel : 1);
    pintarNombres();
    ["modo", "tam", "tiempo", "dificultad"].forEach((n) => {
      if (u[n] === undefined) return;
      const r = document.querySelector('input[name="' + n + '"][value="' + String(u[n]).replace(/[^a-z0-9]/gi, "") + '"]');
      if (r) r.checked = true;
    });
    actualizarCajas();
    pintarRecords();

    document.querySelectorAll('input[name="modo"]').forEach((r) => r.addEventListener("change", actualizarCajas));
    $("btn-mas").addEventListener("click", () => { if (nombres.length < MAX_JUGADORES) { nombres.push("Jugador " + (nombres.length + 1)); pintarNombres(); } });
    $("btn-menos").addEventListener("click", () => { if (nombres.length > 2) { nombres.pop(); pintarNombres(); } });

    $("form-opciones").addEventListener("submit", (e) => {
      e.preventDefault();
      const op = {
        modo: modoElegido(),
        nivel: Number(valorRadio("nivel")) || 1,
        tam: Number(valorRadio("tam")) === 5 ? 5 : 4,
        tiempo: Number(valorRadio("tiempo")) || 0,
        dificultad: valorRadio("dificultad") === "normal" ? "normal" : "facil",
        nombres: nombres.slice(),
      };
      const guardado = leerGuardado();
      guardado.ultimas = op;
      escribirGuardado(guardado);
      empezar(op);
    });

    $("tablero").addEventListener("click", (e) => {
      const b = e.target.closest(".isla");
      if (b) tocarIsla(Number(b.dataset.i));
    });
    $("btn-comprobar").addEventListener("click", comprobar);
    $("btn-borrar").addEventListener("click", () => { if (bloqueado) return; camino = []; ops = []; limpiarMensaje(); pintarTablero(); pintarExpresion(); });
    $("btn-pista").addEventListener("click", pista);
    $("btn-empezar-turno").addEventListener("click", () => {
      $("velo-turno").hidden = true;
      bloqueado = false;
      pintarTodo();
      arrancarReloj();
    });
    $("btn-otra").addEventListener("click", () => empezar(opciones));
    $("btn-opciones").addEventListener("click", volverAOpciones);
    $("btn-salir").addEventListener("click", () => {
      if (window.confirm("¿Terminar esta partida? No se guardará.")) volverAOpciones();
    });
    $("btn-ayuda").addEventListener("click", () => {
      const d = $("dialogo-ayuda");
      if (d.showModal) d.showModal(); else d.setAttribute("open", "");
    });
  });
})();

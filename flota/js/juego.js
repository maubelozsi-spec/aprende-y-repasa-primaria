// ============================================================
// Hundir la flota en el plano de coordenadas — pantalla.
// Reglas y máquina en motor.js (window.Flota). Sin Firebase: solo
// guarda en el navegador los récords y las últimas opciones.
// ============================================================
(function () {
  "use strict";
  const F = window.Flota;
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const CLAVE = "flota-coordenadas:v1";

  function leerGuardado() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } }
  function escribirGuardado(d) { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) { /* sin almacenamiento */ } }

  function svgEl(tag, attrs, padre) {
    const n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach((k) => n.setAttribute(k, attrs[k]));
    if (padre) padre.appendChild(n);
    return n;
  }

  // ---------- estado ----------
  let op = null, plano = null, mio = null, rival = null, ia = null, azar = null;
  let turno = "jugador", terminada = false;
  let marca = null;           // disparo de la máquina pendiente de localizar: { x, y, intentos }
  let ultimoMio = null, ultimoRival = null, correcto = null;
  let stats = null;
  let temporizadores = [];
  const despues = (ms, fn) => temporizadores.push(setTimeout(fn, ms));

  // ---------- dibujo del plano ----------
  // Unidades del SVG: 1 por cada paso de la cuadrícula, con un margen de 1
  // alrededor para los números de los ejes.
  function dibujarPlano(svg, tablero, cfg) {
    const min = plano.min, max = plano.max, n = max - min + 2;
    const X = (x) => x - min + 1, Y = (y) => max - y + 1;
    svg.setAttribute("viewBox", "0 0 " + n + " " + n);
    svg.textContent = "";
    for (let v = min; v <= max; v++) {
      svgEl("line", { class: "rejilla", x1: X(v), y1: Y(min), x2: X(v), y2: Y(max) }, svg);
      svgEl("line", { class: "rejilla", x1: X(min), y1: Y(v), x2: X(max), y2: Y(v) }, svg);
    }
    // Ejes: en el primer cuadrante, el borde de abajo y el de la izquierda;
    // con los cuatro cuadrantes, se cruzan en el centro.
    svgEl("line", { class: "eje", x1: X(min) - (min < 0 ? 0.3 : 0), y1: Y(0), x2: X(max) + 0.4, y2: Y(0) }, svg);
    svgEl("line", { class: "eje", x1: X(0), y1: Y(min) + (min < 0 ? 0.3 : 0), x2: X(0), y2: Y(max) - 0.4 }, svg);
    const tx = svgEl("text", { class: "nombre-eje", x: X(max) + 0.45, y: Y(0) - 0.15 }, svg); tx.textContent = "x";
    const ty = svgEl("text", { class: "nombre-eje", x: X(0) + 0.15, y: Y(max) - 0.45 }, svg); ty.textContent = "y";
    for (let v = min; v <= max; v++) {
      const ex = svgEl("text", { class: "etiqueta", x: X(v), y: Y(0) + 0.55, "text-anchor": "middle" }, svg);
      ex.textContent = String(v).replace("-", "−");
      if (v !== 0) {
        const ey = svgEl("text", { class: "etiqueta", x: X(0) - 0.2, y: Y(v) + 0.15, "text-anchor": "end" }, svg);
        ey.textContent = String(v).replace("-", "−");
      }
    }
    // Barcos: los propios siempre; los del rival, solo cuando están hundidos.
    tablero.barcos.forEach((b) => {
      const h = F.hundido(b);
      if (!cfg.verBarcos && !h) return;
      const p0 = b.puntos[0], p1 = b.puntos[b.puntos.length - 1];
      svgEl("line", { class: "barco" + (h ? " hundido" : ""), x1: X(p0[0]), y1: Y(p0[1]), x2: X(p1[0]), y2: Y(p1[1]) }, svg);
    });
    // Disparos
    Object.keys(tablero.disparos).forEach((k) => {
      const [x, y] = k.split(",").map(Number), r = tablero.disparos[k];
      if (r === "agua") svgEl("circle", { class: "agua", cx: X(x), cy: Y(y), r: 0.22 }, svg);
      else {
        svgEl("line", { class: "tocado", x1: X(x) - 0.22, y1: Y(y) - 0.22, x2: X(x) + 0.22, y2: Y(y) + 0.22 }, svg);
        svgEl("line", { class: "tocado", x1: X(x) - 0.22, y1: Y(y) + 0.22, x2: X(x) + 0.22, y2: Y(y) - 0.22 }, svg);
      }
    });
    if (cfg.ultimo) svgEl("circle", { class: "ultimo", cx: X(cfg.ultimo[0]), cy: Y(cfg.ultimo[1]), r: 0.42 }, svg);
    if (cfg.correcto) svgEl("circle", { class: "correcto", cx: X(cfg.correcto[0]), cy: Y(cfg.correcto[1]), r: 0.45 }, svg);
    // Puntos que se pueden tocar
    svg.classList.toggle("inerte", !cfg.clicable);
    if (cfg.clicable) {
      for (let x = min; x <= max; x++) for (let y = min; y <= max; y++) {
        svgEl("circle", { class: "punto", cx: X(x), cy: Y(y), r: 0.42, "data-x": x, "data-y": y, tabindex: "0", role: "button", "aria-label": "Punto " + F.texto(x, y) }, svg);
      }
    }
  }

  function quedan(tablero) {
    const n = tablero.barcos.filter((b) => !F.hundido(b)).length;
    return n === 0 ? "toda hundida" : "quedan " + n + (n === 1 ? " barco" : " barcos");
  }

  function pintar() {
    const apuntando = turno === "jugador" && !terminada;
    dibujarPlano($("plano-maquina"), rival, { verBarcos: terminada, ultimo: ultimoMio, clicable: apuntando && op.tocar });
    dibujarPlano($("plano-mio"), mio, { verBarcos: true, ultimo: marca ? null : ultimoRival, correcto: correcto, clicable: !!marca });
    const pide = $("pide-punto");
    pide.hidden = !marca;
    if (marca) pide.textContent = "📍 Busca el punto " + F.texto(marca.x, marca.y);
    $("flota-maquina").textContent = "· " + quedan(rival);
    $("flota-mia").textContent = "· " + quedan(mio);
    $("form-disparo").querySelectorAll("input, button").forEach((e) => { e.disabled = !apuntando; });
    document.querySelectorAll(".col-plano")[0].classList.toggle("apagada", !apuntando && !terminada);
    document.querySelectorAll(".col-plano")[1].classList.toggle("apagada", turno === "jugador" && !terminada);
  }

  function estado(tipo, partes) {
    const e = $("estado");
    e.className = "estado" + (tipo ? " " + tipo : "");
    e.textContent = "";
    partes.forEach((p) => {
      if (typeof p === "string") e.appendChild(document.createTextNode(p));
      else { const s = document.createElement("strong"); s.textContent = p.fuerte; e.appendChild(s); }
    });
  }

  function anotar(texto) {
    const li = document.createElement("li");
    li.textContent = texto;
    const d = $("diario");
    d.insertBefore(li, d.firstChild);
    while (d.children.length > 30) d.removeChild(d.lastChild);
  }

  const NOMBRE_RESULTADO = { agua: "agua", tocado: "¡tocado!", hundido: "¡hundido!" };

  // ---------- partida ----------
  function empezar(opciones) {
    temporizadores.forEach(clearTimeout); temporizadores = [];
    op = opciones;
    plano = F.PLANOS[op.plano];
    azar = F.crearAzar(Math.floor(Math.random() * 2147483647));
    mio = F.nuevoTablero(plano, azar);
    rival = F.nuevoTablero(plano, azar);
    ia = F.crearIA(plano, op.dificultad, azar);
    turno = "jugador"; terminada = false; marca = null; ultimoMio = ultimoRival = correcto = null;
    stats = { disparos: 0, aciertos: 0, localizados: 0, fallosLocalizar: 0 };
    $("diario").textContent = "";
    ["campo-x", "campo-y"].forEach((id) => { const c = $(id); c.min = plano.min; c.max = plano.max; c.value = ""; });
    $("nota-disparo").textContent = "Escribe primero la x (horizontal) y después la y (vertical). Van de " +
      String(plano.min).replace("-", "−") + " a " + plano.max + ".";
    $("pantalla-inicio").hidden = true;
    $("pantalla-juego").hidden = false;
    $("velo-fin").hidden = true;
    estado("", ["Empiezas tú. Escribe las coordenadas de un punto del plano de la máquina y pulsa ", { fuerte: "¡Fuego!" }]);
    pintar();
    window.scrollTo(0, 0);
    $("campo-x").focus();
  }

  function leerCampo(id) {
    const t = $(id).value.trim().replace("−", "-");
    return t === "" ? NaN : Number(t);
  }

  function dispararJugador() {
    if (turno !== "jugador" || terminada) return;
    const x = leerCampo("campo-x"), y = leerCampo("campo-y");
    if (!Number.isInteger(x) || !Number.isInteger(y)) {
      estado("aviso", ["Escribe dos números enteros: la x en la primera casilla y la y en la segunda."]);
      return;
    }
    if (!F.dentro(plano, x, y)) {
      estado("aviso", [F.texto(x, y) + " está fuera del plano. Las coordenadas van de " + String(plano.min).replace("-", "−") + " a " + plano.max + "."]);
      return;
    }
    const r = F.disparar(plano, rival, x, y);
    if (r.repetido) {
      estado("aviso", ["Ya habías disparado a " + F.texto(x, y) + " (" + NOMBRE_RESULTADO[r.resultado] + "). Prueba otro punto."]);
      return;
    }
    stats.disparos++;
    ultimoMio = [x, y];
    $("campo-x").value = ""; $("campo-y").value = "";
    if (r.resultado === "agua") {
      anotar("Tú → " + F.texto(x, y) + ": agua");
      estado("", [{ fuerte: F.texto(x, y) + ": agua." }, " Ahora dispara la máquina…"]);
      turno = "maquina";
      pintar();
      despues(1100, turnoMaquina);
      return;
    }
    stats.aciertos++;
    anotar("Tú → " + F.texto(x, y) + ": " + NOMBRE_RESULTADO[r.resultado]);
    if (r.fin) { pintar(); fin(true); return; }
    estado("ok", [{ fuerte: F.texto(x, y) + ": " + NOMBRE_RESULTADO[r.resultado] }, r.resultado === "hundido"
      ? " Has hundido " + (r.barco.nombre === "Portaaviones" ? "el portaaviones" : "una " + r.barco.nombre.toLowerCase()) + " de " + r.barco.largo + " puntos. Vuelves a disparar."
      : " Vuelves a disparar. Prueba con los puntos de al lado."]);
    pintar();
    $("campo-x").focus();
  }

  // ---------- turno de la máquina ----------
  function turnoMaquina() {
    if (terminada) return;
    const [x, y] = F.eleccionIA(ia, mio);
    correcto = null;
    if (op.marcar) {
      marca = { x: x, y: y, intentos: 0 };
      estado("aviso", ["La máquina dispara a ", { fuerte: F.texto(x, y) }, ". Toca ese punto en tu plano."]);
      pintar();
      // En el móvil los planos van uno debajo del otro: se baja hasta el
      // propio para que se vea entero mientras se busca el punto.
      const caja = $("plano-mio").getBoundingClientRect();
      if (caja.top < 0 || caja.bottom > window.innerHeight) {
        const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        $("plano-mio").scrollIntoView({ block: "center", behavior: suave ? "smooth" : "auto" });
      }
      return;
    }
    estado("", ["La máquina dispara a ", { fuerte: F.texto(x, y) }, "…"]);
    despues(800, () => aplicarDisparoMaquina(x, y));
  }

  function tocarMiPlano(x, y) {
    if (!marca) return;
    if (x === marca.x && y === marca.y) {
      stats.localizados++;
      const m = marca; marca = null;
      aplicarDisparoMaquina(m.x, m.y, "¡Bien localizado! ");
      return;
    }
    marca.intentos++;
    stats.fallosLocalizar++;
    const pista = [];
    if (x !== marca.x && y !== marca.y) pista.push("las dos coordenadas no coinciden");
    else if (x !== marca.x) pista.push("la x (horizontal) no es " + String(x).replace("-", "−"));
    else pista.push("la y (vertical) no es " + String(y).replace("-", "−"));
    if (x === marca.y && y === marca.x) pista.push("¿has cambiado el orden? Primero va la x y después la y");
    if (marca.intentos >= 2) {
      const m = marca; marca = null;
      correcto = [m.x, m.y];
      estado("mal", ["Ese es el punto " + F.texto(x, y) + ". El punto ", { fuerte: F.texto(m.x, m.y) }, " es el que está marcado en verde."]);
      pintar();
      despues(1800, () => { correcto = null; aplicarDisparoMaquina(m.x, m.y); });
      return;
    }
    estado("mal", ["Ese es el punto " + F.texto(x, y) + ": " + pista.join("; ") + ". Busca ", { fuerte: F.texto(marca.x, marca.y) }, "."]);
    pintar();
  }

  function aplicarDisparoMaquina(x, y, prefijo) {
    if (terminada) return;
    const r = F.disparar(plano, mio, x, y);
    ultimoRival = [x, y];
    anotar("Máquina → " + F.texto(x, y) + ": " + NOMBRE_RESULTADO[r.resultado]);
    if (r.fin) { pintar(); fin(false); return; }
    if (r.resultado === "agua") {
      turno = "jugador";
      estado("", [(prefijo || "") + "La máquina: ", { fuerte: F.texto(x, y) + ", agua." }, " Te toca."]);
      pintar();
      $("campo-x").focus();
      return;
    }
    estado("mal", [(prefijo || "") + "La máquina: ", { fuerte: F.texto(x, y) + ", " + NOMBRE_RESULTADO[r.resultado] }, " Vuelve a disparar…"]);
    pintar();
    despues(1300, turnoMaquina);
  }

  // ---------- fin ----------
  function fin(gano) {
    terminada = true;
    marca = null;
    temporizadores.forEach(clearTimeout); temporizadores = [];
    pintar();
    const g = leerGuardado();
    const pct = stats.disparos ? Math.round((stats.aciertos / stats.disparos) * 100) : 0;
    let texto = "Has disparado " + stats.disparos + " veces y has acertado " + stats.aciertos + " (" + pct + " %).";
    if (op.marcar) {
      texto += " Has encontrado en tu plano " + stats.localizados + (stats.localizados === 1 ? " disparo" : " disparos") + " de la máquina" +
        (stats.fallosLocalizar ? " y te has equivocado de punto " + stats.fallosLocalizar + (stats.fallosLocalizar === 1 ? " vez." : " veces.") : " sin equivocarte nunca de punto.");
    }
    if (gano) {
      g.victorias = g.victorias || {};
      g.victorias[op.plano] = (g.victorias[op.plano] || 0) + 1;
      g.mejor = g.mejor || {};
      if (!g.mejor[op.plano] || stats.disparos < g.mejor[op.plano]) { g.mejor[op.plano] = stats.disparos; texto += " ¡Es tu récord: menos disparos que nunca!"; }
    }
    escribirGuardado(g);
    estado(gano ? "ok" : "mal", [{ fuerte: gano ? "¡Has ganado!" : "Has perdido esta vez." }, gano ? " Has hundido toda la flota de la máquina." : " Mira en el plano de la máquina dónde estaban sus barcos."]);
    $("fin-emoji").textContent = gano ? "🏆" : "⚓";
    $("fin-titulo").textContent = gano ? "¡Has hundido toda la flota!" : "La máquina ha hundido tu flota";
    $("fin-texto").textContent = texto + (gano ? "" : " En el plano de la máquina ya puedes ver dónde estaban sus barcos.");
    $("velo-fin").hidden = false;
    $("btn-otra").focus();
  }

  function pintarRecords() {
    const g = leerGuardado(), partes = [];
    Object.keys(F.PLANOS).forEach((k) => {
      const v = (g.victorias || {})[k], m = (g.mejor || {})[k];
      if (v) partes.push(F.PLANOS[k].nombre + ": " + v + (v === 1 ? " victoria" : " victorias") + (m ? ", récord " + m + " disparos" : ""));
    });
    $("records").textContent = partes.length ? "Tus marcas — " + partes.join(" · ") + "." : "";
  }

  function volverAOpciones() {
    temporizadores.forEach(clearTimeout); temporizadores = [];
    terminada = true; marca = null;
    $("velo-fin").hidden = true;
    $("pantalla-juego").hidden = true;
    $("pantalla-inicio").hidden = false;
    pintarRecords();
    window.scrollTo(0, 0);
  }

  function puntoDesdeEvento(e) {
    const c = e.target.closest && e.target.closest(".punto");
    return c ? [Number(c.getAttribute("data-x")), Number(c.getAttribute("data-y"))] : null;
  }

  // ---------- arranque ----------
  document.addEventListener("DOMContentLoaded", () => {
    const u = leerGuardado().ultimas || {};
    if (u.plano && F.PLANOS[u.plano]) document.querySelector('input[name=plano][value="' + (u.plano === "4" ? "4" : "1") + '"]').checked = true;
    if (u.dificultad === "normal") document.querySelector('input[name=dificultad][value="normal"]').checked = true;
    if (u.marcar === false) document.querySelector('input[name=marcar]').checked = false;
    if (u.tocar === true) document.querySelector('input[name=tocar]').checked = true;
    pintarRecords();

    $("form-opciones").addEventListener("submit", (e) => {
      e.preventDefault();
      const o = {
        plano: document.querySelector("input[name=plano]:checked").value === "4" ? "4" : "1",
        dificultad: document.querySelector("input[name=dificultad]:checked").value === "normal" ? "normal" : "facil",
        marcar: document.querySelector("input[name=marcar]").checked,
        tocar: document.querySelector("input[name=tocar]").checked,
      };
      const g = leerGuardado(); g.ultimas = o; escribirGuardado(g);
      empezar(o);
    });
    $("form-disparo").addEventListener("submit", (e) => { e.preventDefault(); dispararJugador(); });

    // Apuntar tocando el plano de la máquina (si está activada la ayuda)
    const apuntar = (e) => {
      const p = puntoDesdeEvento(e);
      if (!p || turno !== "jugador" || terminada || !op.tocar) return;
      $("campo-x").value = p[0]; $("campo-y").value = p[1];
      $("btn-fuego").focus();
    };
    // Localizar en mi plano el disparo de la máquina
    const localizar = (e) => { const p = puntoDesdeEvento(e); if (p) tocarMiPlano(p[0], p[1]); };
    $("plano-maquina").addEventListener("click", apuntar);
    $("plano-mio").addEventListener("click", localizar);
    [["plano-maquina", apuntar], ["plano-mio", localizar]].forEach(([id, fn]) => $(id).addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(e); }
    }));

    $("btn-otra").addEventListener("click", () => empezar(op));
    $("btn-opciones").addEventListener("click", volverAOpciones);
    $("btn-salir").addEventListener("click", () => { if (window.confirm("¿Terminar esta partida?")) volverAOpciones(); });
    $("btn-ayuda").addEventListener("click", () => { const d = $("dialogo-ayuda"); if (d.showModal) d.showModal(); else d.setAttribute("open", ""); });
  });
})();

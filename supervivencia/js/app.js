// Supervivencia · banco de memoria sin conexión
// Router por hash, buscador local, listas de comprobación, favoritos,
// herramientas de cálculo e impresión completa. Todo en el dispositivo.
(function () {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const main = $("#contenido");
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("sv:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("sv:" + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem("sv:" + k); } catch (e) {} },
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  // ---------- Índice ----------
  const ARTS = [];
  const POR_ID = {};
  const tmp = document.createElement("div");
  SECCIONES.forEach((sec) => {
    sec.articulos.forEach((a, i) => {
      tmp.innerHTML = a.html;
      const texto = tmp.textContent.replace(/\s+/g, " ").trim();
      const item = { ...a, sec, idx: i, texto, ntexto: norm(texto), ntitulo: norm(a.titulo) };
      ARTS.push(item);
      POR_ID[a.id] = item;
    });
  });
  const SEC_ID = Object.fromEntries(SECCIONES.map((s) => [s.id, s]));

  // ---------- Utilidades de render ----------
  function pintarFiguras(root) {
    root.querySelectorAll("figure[data-fig]").forEach((f) => {
      const svg = window.FIGS[f.dataset.fig];
      if (svg && !f.querySelector("svg")) f.insertAdjacentHTML("afterbegin", svg);
    });
  }

  function prepararChecklists(root, artId) {
    root.querySelectorAll("ul.checklist").forEach((ul, ui) => {
      const lis = [...ul.children];
      const prog = document.createElement("p");
      prog.className = "progreso";
      const actualizar = () => {
        const n = lis.filter((li) => li.classList.contains("hecho")).length;
        prog.textContent = `${n} de ${lis.length} comprobados`;
      };
      lis.forEach((li, i) => {
        const key = `chk:${artId}:${ui}:${i}`;
        const id = `c-${artId}-${ui}-${i}`;
        const contenido = li.innerHTML;
        li.innerHTML = `<input type="checkbox" id="${id}"><label for="${id}"><span>${contenido}</span></label>`;
        const cb = li.querySelector("input");
        cb.checked = !!LS.get(key, false);
        li.classList.toggle("hecho", cb.checked);
        cb.addEventListener("change", () => {
          if (cb.checked) LS.set(key, true); else LS.del(key);
          li.classList.toggle("hecho", cb.checked);
          actualizar();
        });
      });
      ul.before(prog);
      actualizar();
    });
  }

  function marcarNav(nombre) {
    document.querySelectorAll(".pie a").forEach((a) => a.classList.toggle("activo", a.dataset.nav === nombre));
  }

  function titulo(t) { document.title = t ? `${t} · Supervivencia` : "Supervivencia · Banco de memoria"; }

  // ---------- Vistas ----------
  function avisoDespensa() {
    if (!window.SV_DESPENSA_ALERTAS) return "";
    const { caducados, pronto } = window.SV_DESPENSA_ALERTAS();
    if (!caducados && !pronto) return "";
    const t = [caducados && `${caducados} caducado${caducados > 1 ? "s" : ""}`, pronto && `${pronto} caduca${pronto > 1 ? "n" : ""} en 30 días`].filter(Boolean).join(" · ");
    return `<a class="aviso-despensa" href="#/despensa">🥫 Despensa: ${t}. Revisar y reponer →</a>`;
  }
  function avisoDocumentos() {
    if (!window.SV_DOCS_ALERTAS) return "";
    const { caducados, pronto } = window.SV_DOCS_ALERTAS();
    if (!caducados && !pronto) return "";
    const t = [caducados && `${caducados} caducado${caducados > 1 ? "s" : ""}`, pronto && `${pronto} caduca${pronto > 1 ? "n" : ""} en menos de 60 días`].filter(Boolean).join(" · ");
    return `<a class="aviso-despensa" href="#/documentos">🪪 Documentos: ${t}. Renovar →</a>`;
  }
  function resumenPreparacion() {
    if (!window.SV_PREPARACION) return "";
    const p = window.SV_PREPARACION();
    const a = window.SV_AUTONOMIA ? window.SV_AUTONOMIA() : null;
    const dias = a ? (a.min >= 99 ? "más de una semana" : `${a.min.toLocaleString("es-ES", { maximumFractionDigits: 1 })} días`) : null;
    return `<a class="prep-portada" href="#/preparacion">🪜 Tu preparación: <strong>${p.nivel ? "nivel " + p.nivel : "nivel cero"}</strong> · ${p.hechas}/${p.total} tareas${dias ? ` · tu casa aguanta <strong>${dias}</strong>` : ""} <progress max="${p.total}" value="${p.hechas}"></progress></a>`;
  }

  function vistaInicio() {
    marcarNav("inicio");
    titulo("");
    const total = ARTS.length;
    main.innerHTML = `
      <section class="portada">
        <h1>Banco de memoria de supervivencia</h1>
        <p class="lema">${total} fichas con dibujos para apagones, crisis y emergencias. Funciona sin internet. Emergencias: <strong>112</strong>.</p>
        <a class="btn-urgencia" href="#/urgencia"><span aria-hidden="true">🆘</span>¿Qué hago ahora?<small>Pasos inmediatos para cada emergencia</small></a>
        <a class="llamar" href="#/ayuda">📞 112 · Mi posición · Avisar a la familia</a>
        ${avisoDespensa()}${avisoDocumentos()}
        ${resumenPreparacion()}
        <div class="urgente">
          <a href="#/a/primeros-minutos"><span>⚡</span>Se ha ido la luz</a>
          <a href="#/a/agua-desinfectar"><span>💧</span>Potabilizar agua</a>
          <a href="#/rcp"><span>❤️</span>RCP con metrónomo</a>
          <a href="#/a/hemorragias"><span>🩸</span>Hemorragia</a>
          <a href="#/a/intoxicaciones"><span>☠️</span>Monóxido / intoxicación</a>
          <a href="#/senales"><span>🔦</span>Linterna, silbato y SOS</a>
          <a href="#/brujula"><span>🧭</span>Brújula y volver al punto</a>
          <a href="#/s/plan"><span>📋</span>Plan de actuación</a>
          <a href="#/autonomia"><span>🏠</span>¿Cuántos días aguanta tu casa?</a>
          <a href="#/plan-familiar"><span>👪</span>Mi plan familiar</a>
          <a href="#/mapa-offline"><span>🗺️</span>Mapa sin conexión y compartir ubicación</a>
          <a href="#/mapa"><span>📍</span>Mi mapa (foto) y GPS</a>
          <a href="#/despensa"><span>🥫</span>Mi despensa</a>
          <a href="#/a/telefonos"><span>📞</span>Teléfonos</a>
        </div>
        <div class="grid">
          ${SECCIONES.map((s) => `
            <a class="tarjeta" href="#/s/${s.id}" style="--c:${s.color}">
              <h2><span aria-hidden="true">${s.icono}</span>${esc(s.titulo)}</h2>
              <p>${esc(s.resumen)}</p>
              <span class="num">${s.articulos.length} fichas</span>
            </a>`).join("")}
        </div>
      </section>`;
  }

  function vistaSeccion(id) {
    const s = SEC_ID[id];
    if (!s) return vistaInicio();
    marcarNav("inicio");
    titulo(s.titulo);
    main.innerHTML = `
      <div class="miga"><a href="#/">Inicio</a> › ${esc(s.titulo)}</div>
      <header class="cab-seccion" style="--c:${s.color}">
        <h1>${s.icono} ${esc(s.titulo)}</h1>
        <p>${esc(s.resumen)}</p>
      </header>
      <ul class="lista-art">
        ${s.articulos.map((a) => `<li><a href="#/a/${a.id}">${esc(a.titulo)}</a></li>`).join("")}
      </ul>`;
  }

  function vistaArticulo(id) {
    const a = POR_ID[id];
    if (!a) return vistaInicio();
    marcarNav("inicio");
    titulo(a.titulo);
    const favs = LS.get("favs", []);
    const esFav = favs.includes(id);
    const prev = a.sec.articulos[a.idx - 1];
    const sig = a.sec.articulos[a.idx + 1];
    main.innerHTML = `
      <div class="miga"><a href="#/">Inicio</a> › <a href="#/s/${a.sec.id}">${esc(a.sec.titulo)}</a></div>
      <article class="art" style="--c:${a.sec.color}">
        <h1>${esc(a.titulo)}</h1>
        <div class="acciones-art">
          <button class="btn ${esFav ? "on" : ""}" id="b-fav" aria-pressed="${esFav}">${esFav ? "★ Guardada" : "☆ Guardar"}</button>
          <button class="btn" id="b-imp">🖨️ Imprimir ficha</button>
          ${a.html.includes("checklist") ? `<button class="btn" id="b-reset">↺ Desmarcar lista</button>` : ""}
        </div>
        <div class="cuerpo">${a.html}</div>
      </article>
      <nav class="navart">
        ${prev ? `<a href="#/a/${prev.id}"><small>‹ Anterior</small>${esc(prev.titulo)}</a>` : "<span></span>"}
        ${sig ? `<a class="sig" href="#/a/${sig.id}"><small>Siguiente ›</small>${esc(sig.titulo)}</a>` : "<span></span>"}
      </nav>`;
    const cuerpo = $(".cuerpo", main);
    pintarFiguras(cuerpo);
    prepararChecklists(cuerpo, id);
    $("#b-fav").addEventListener("click", (e) => {
      let f = LS.get("favs", []);
      const on = !f.includes(id);
      f = on ? [...f, id] : f.filter((x) => x !== id);
      LS.set("favs", f);
      e.currentTarget.classList.toggle("on", on);
      e.currentTarget.setAttribute("aria-pressed", on);
      e.currentTarget.textContent = on ? "★ Guardada" : "☆ Guardar";
    });
    $("#b-imp").addEventListener("click", () => window.print());
    const r = $("#b-reset");
    if (r) r.addEventListener("click", () => {
      if (!confirm("¿Desmarcar todas las casillas de esta ficha?")) return;
      Object.keys(localStorage).filter((k) => k.startsWith(`sv:chk:${id}:`)).forEach((k) => localStorage.removeItem(k));
      vistaArticulo(id);
    });
  }

  function buscar(q) {
    const nq = norm(q.trim());
    if (!nq) return [];
    const palabras = nq.split(/\s+/).filter((w) => w.length > 1);
    if (!palabras.length) return [];
    const res = [];
    ARTS.forEach((a) => {
      let score = 0;
      for (const w of palabras) {
        const enTitulo = a.ntitulo.includes(w);
        let n = 0, pos = a.ntexto.indexOf(w);
        while (pos !== -1 && n < 30) { n++; pos = a.ntexto.indexOf(w, pos + w.length); }
        if (!enTitulo && n === 0) { score = 0; break; } // todas las palabras deben aparecer
        score += (enTitulo ? 20 : 0) + n + (a.sec.titulo && norm(a.sec.titulo).includes(w) ? 3 : 0);
      }
      if (score > 0) res.push({ a, score });
    });
    res.sort((x, y) => y.score - x.score);
    return res.map(({ a }) => ({ a, frag: fragmento(a, palabras) }));
  }

  function fragmento(a, palabras) {
    const i = Math.max(0, ...palabras.map((w) => a.ntexto.indexOf(w)).filter((x) => x >= 0).slice(0, 1));
    const ini = Math.max(0, i - 60);
    let t = a.texto.slice(ini, ini + 190);
    // Resalta respetando tildes: compara sobre texto normalizado (misma longitud tras NFD sin marcas en la mayoría de casos)
    let html = esc(t);
    palabras.forEach((w) => {
      const re = new RegExp(w.split("").map((ch) => {
        const m = { a: "[aáàä]", e: "[eéèë]", i: "[iíìï]", o: "[oóòö]", u: "[uúùü]", n: "[nñ]" }[ch];
        return m || ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      }).join(""), "gi");
      html = html.replace(re, (m) => `<mark>${m}</mark>`);
    });
    return (ini > 0 ? "… " : "") + html + " …";
  }

  function vistaBuscar(q = "") {
    marcarNav("buscar");
    titulo("Buscar");
    const sugerencias = ["agua", "lejía", "frigorífico", "quemadura", "torniquete", "monóxido", "conservas", "tomillo", "refugio", "panel solar", "nuclear", "diarrea", "fuego", "orientarse", "niños"];
    const res = buscar(q);
    main.innerHTML = `
      <h1>Buscar</h1>
      <form id="form-b2" class="campos no-imprimir" role="search">
        <label>Palabras clave<input id="q2" type="search" value="${esc(q)}" placeholder="Ejemplo: agua lejía" autocomplete="off"></label>
      </form>
      <div class="etiquetas">${sugerencias.map((s) => `<a class="btn" href="#/buscar/${encodeURIComponent(s)}">${s}</a>`).join("")}</div>
      ${q ? `<p class="progreso">${res.length} resultado${res.length === 1 ? "" : "s"} para «${esc(q)}»</p>` : ""}
      <ul class="resultados">
        ${res.map(({ a, frag }) => `<li><a href="#/a/${a.id}"><small>${a.sec.icono} ${esc(a.sec.titulo)}</small><strong>${esc(a.titulo)}</strong><p>${frag}</p></a></li>`).join("")}
      </ul>
      ${q && !res.length ? `<p>No hay resultados. Prueba con otra palabra o con menos palabras.</p>` : ""}`;
    const input = $("#q2");
    let t;
    input.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(() => { history.replaceState(null, "", "#/buscar/" + encodeURIComponent(input.value)); vistaBuscar(input.value); const i2 = $("#q2"); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); }, 250);
    });
    $("#form-b2").addEventListener("submit", (e) => { e.preventDefault(); input.blur(); });
    if (!q) input.focus();
  }

  function vistaFavoritos() {
    marcarNav("favoritos");
    titulo("Guardados");
    const favs = LS.get("favs", []).map((id) => POR_ID[id]).filter(Boolean);
    main.innerHTML = `
      <h1>Fichas guardadas</h1>
      ${favs.length ? `<ul class="lista-art">${favs.map((a) => `<li><a href="#/a/${a.id}">${a.sec.icono} ${esc(a.titulo)}</a></li>`).join("")}</ul>`
        : `<p>Aún no has guardado ninguna ficha. Pulsa «☆ Guardar» en cualquier ficha para tenerla aquí a mano.</p>`}`;
  }

  // ---------- Herramientas ----------
  function vistaHerramientas() {
    marcarNav("herramientas");
    titulo("Herramientas");
    const corte = LS.get("corte", null);
    main.innerHTML = `
      <h1>Herramientas</h1>

      <div class="urgente">
        <a href="#/plan-familiar" style="background:var(--nota);border-color:var(--nota-b)"><span>👪</span>Mi plan familiar (rellenar e imprimir)</a>
        <a href="#/mapa" style="background:var(--nota);border-color:var(--nota-b)"><span>📍</span>Mi mapa sin conexión y puntos GPS</a>
        <a href="#/mapa-offline" style="background:var(--nota);border-color:var(--nota-b)"><span>🗺️</span>Mapa sin conexión, ubicación y rutas</a>
        <a href="#/despensa" style="background:var(--nota);border-color:var(--nota-b)"><span>🥫</span>Mi despensa y caducidades</a>
        <a href="#/urgencia" style="background:var(--nota);border-color:var(--nota-b)"><span>🆘</span>¿Qué hago ahora?</a>
        <a href="#/ayuda" style="background:var(--nota);border-color:var(--nota-b)"><span>📞</span>112: mi posición y «estoy bien» a la familia</a>
        <a href="#/rcp" style="background:var(--nota);border-color:var(--nota-b)"><span>❤️</span>Metrónomo y registro de RCP</a>
        <a href="#/senales" style="background:var(--nota);border-color:var(--nota-b)"><span>📢</span>Linterna, luz roja, silbato y Morse</a>
        <a href="#/brujula" style="background:var(--nota);border-color:var(--nota-b)"><span>🧭</span>Brújula y volver al punto</a>
        <a href="#/autonomia" style="background:var(--nota);border-color:var(--nota-b)"><span>🏠</span>¿Cuántos días aguanta tu casa?</a>
        <a href="#/preparacion" style="background:var(--nota);border-color:var(--nota-b)"><span>🪜</span>Mi preparación por niveles</a>
        <a href="#/documentos" style="background:var(--nota);border-color:var(--nota-b)"><span>🪪</span>Mis documentos y caducidades</a>
        <a href="#/tarjetas" style="background:var(--nota);border-color:var(--nota-b)"><span>🧒</span>Tarjetas «Si me pierdo» y ficha médica (QR)</a>
      </div>

      <section class="herr">
        <h2>🔦 Linterna y SOS</h2>
        <p class="desc">Pantalla blanca a pleno brillo, o destellos SOS en morse (··· ––– ···) para pedir ayuda de noche.</p>
        <button class="btn prim" id="h-luz">Encender linterna</button>
        <button class="btn" id="h-sos">Señal SOS</button>
        <a class="btn" href="#/senales">Flash, luz roja, silbato y Morse →</a>
      </section>

      <section class="herr">
        <h2>⏱️ Cronómetro de apagón</h2>
        <p class="desc">Anota cuándo se fue la luz y te dice hasta cuándo aguantan el frigorífico y el congelador cerrados.</p>
        <div id="h-corte"></div>
      </section>

      <section class="herr">
        <h2>💧 Agua necesaria</h2>
        <div class="campos">
          <label>Personas<input type="number" id="a-p" min="1" value="${LS.get("t:ap", 4)}"></label>
          <label>Días<input type="number" id="a-d" min="1" value="${LS.get("t:ad", 3)}"></label>
          <label>Uso
            <select id="a-u">
              <option value="2">Solo beber (2 L/día)</option>
              <option value="4" selected>Beber y cocinar (4 L/día)</option>
              <option value="10">Con higiene básica (10 L/día)</option>
            </select></label>
        </div>
        <div class="resultado" id="a-r"></div>
      </section>

      <section class="herr">
        <h2>🧪 Gotas de lejía para potabilizar</h2>
        <p class="desc">Solo lejía «apta para la desinfección del agua de bebida». Si su etiqueta indica otra dosis, manda la etiqueta.</p>
        <div class="campos">
          <label>Litros de agua<input type="number" id="l-l" min="0.5" step="0.5" value="${LS.get("t:ll", 5)}"></label>
          <label>Cloro activo de la lejía (%)<input type="number" id="l-c" min="1" max="15" step="0.5" value="${LS.get("t:lc", 4)}"></label>
          <label>Agua
            <select id="l-t"><option value="5">Clara</option><option value="10">Turbia o muy fría</option></select></label>
        </div>
        <div class="resultado" id="l-r"></div>
      </section>

      <section class="herr">
        <h2>🔋 Autonomía de una batería</h2>
        <div class="campos">
          <label>Capacidad<input type="number" id="e-c" min="1" value="${LS.get("t:ec", 10000)}"></label>
          <label>Unidad
            <select id="e-u"><option value="mah">mAh (powerbank, 3,7 V)</option><option value="wh">Wh</option><option value="ah12">Ah a 12 V (batería coche)</option></select></label>
          <label>Aparato
            <select id="e-a">
              <option value="movil">Cargar un móvil (15 Wh)</option>
              <option value="led">Farol LED (3 W)</option>
              <option value="radio">Radio (2 W)</option>
              <option value="router">Router wifi (10 W)</option>
              <option value="portatil">Portátil (45 W)</option>
            </select></label>
        </div>
        <div class="resultado" id="e-r"></div>
      </section>

      <section class="herr">
        <h2>🥫 Comida necesaria</h2>
        <div class="campos">
          <label>Adultos<input type="number" id="c-a" min="0" value="${LS.get("t:ca", 2)}"></label>
          <label>Niños<input type="number" id="c-n" min="0" value="${LS.get("t:cn", 2)}"></label>
          <label>Días<input type="number" id="c-d" min="1" value="${LS.get("t:cd", 14)}"></label>
        </div>
        <div class="resultado" id="c-r"></div>
      </section>`;

    // Linterna / SOS
    const luz = $("#luz");
    let sosTimer = null, wake = null;
    const pedirWake = async () => { try { wake = await navigator.wakeLock?.request("screen"); } catch (e) {} };
    const apagar = () => {
      clearTimeout(sosTimer); sosTimer = null;
      luz.hidden = true; luz.classList.remove("negro");
      try { wake?.release(); } catch (e) {}
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    };
    luz.onclick = apagar;
    const encender = () => { luz.hidden = false; luz.requestFullscreen?.().catch(() => {}); pedirWake(); };
    $("#h-luz").onclick = encender;
    $("#h-sos").onclick = () => {
      encender();
      const u = 250; // unidad morse en ms
      const seq = [];
      const add = (on, n) => seq.push([on, n * u]);
      const letra = (s) => s.split("").forEach((c, i) => { if (i) add(false, 1); add(true, c === "." ? 1 : 3); });
      letra("..."); add(false, 3); letra("---"); add(false, 3); letra("..."); add(false, 7);
      let i = 0;
      const paso = () => {
        if (luz.hidden) return;
        const [on, t] = seq[i];
        luz.classList.toggle("negro", !on);
        i = (i + 1) % seq.length;
        sosTimer = setTimeout(paso, t);
      };
      paso();
    };

    // Cronómetro de apagón
    const hc = $("#h-corte");
    let tick = null;
    const fmt = (d) => d.toLocaleString("es-ES", { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    const dur = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return `${Math.floor(m / 60)} h ${m % 60} min`; };
    function pintarCorte() {
      const c = LS.get("corte", null);
      clearInterval(tick);
      if (!c) {
        hc.innerHTML = `<button class="btn prim" id="c-ini">Se ha ido la luz ahora</button>
          <label class="campos" style="margin-top:8px"><span style="font-size:.85rem;color:var(--suave)">…o se fue a esta hora:</span><input type="datetime-local" id="c-hora"></label>`;
        $("#c-ini").onclick = () => { LS.set("corte", Date.now()); pintarCorte(); };
        $("#c-hora").onchange = (e) => { const t = new Date(e.target.value).getTime(); if (t) { LS.set("corte", t); pintarCorte(); } };
        return;
      }
      const ini = new Date(c);
      const lim = (h) => new Date(c + h * 3600000);
      const render = () => {
        const ahora = Date.now();
        const estado = (h) => (ahora < c + h * 3600000 ? `quedan ${dur(c + h * 3600000 - ahora)}` : "<strong>superado</strong>");
        hc.innerHTML = `
          <div class="resultado">Sin luz desde ${fmt(ini)} · llevas ${dur(ahora - c)}
            <small>🧊 Frigorífico (4 h): hasta ${fmt(lim(4))} — ${estado(4)}<br>
            ❄️ Congelador medio lleno (24 h): hasta ${fmt(lim(24))} — ${estado(24)}<br>
            ❄️ Congelador lleno (48 h): hasta ${fmt(lim(48))} — ${estado(48)}<br>
            Siempre con la puerta cerrada. Ante la duda, termómetro: por encima de 4 °C más de 2 h, desechar perecederos.</small>
          </div>
          <button class="btn" id="c-fin" style="margin-top:8px">Ha vuelto la luz (reiniciar)</button>`;
        $("#c-fin").onclick = () => { LS.del("corte"); pintarCorte(); };
      };
      render();
      tick = setInterval(() => { if (!document.body.contains(hc)) return clearInterval(tick); render(); }, 30000);
    }
    pintarCorte();

    // Calculadoras
    const v = (id) => parseFloat($(id).value) || 0;
    const nf = (n, d = 0) => n.toLocaleString("es-ES", { maximumFractionDigits: d });
    function calcAgua() {
      const p = v("#a-p"), d = v("#a-d"), u = v("#a-u");
      LS.set("t:ap", p); LS.set("t:ad", d);
      const total = p * d * u;
      $("#a-r").innerHTML = `${nf(total)} litros<small>≈ ${nf(Math.ceil(total / 8))} garrafas de 8 L o ${nf(Math.ceil(total / 1.5))} botellas de 1,5 L. Con calor, niños pequeños, enfermos o lactancia, añade un 25–50 %.</small>`;
    }
    function calcLejia() {
      const l = v("#l-l"), c = v("#l-c"), obj = v("#l-t");
      LS.set("t:ll", l); LS.set("t:lc", c);
      if (!l || !c) { $("#l-r").textContent = "Introduce litros y concentración."; return; }
      // 1 gota ≈ 0,05 mL; mg de cloro por gota = % × 10 mg/mL × 0,05 mL
      const mgGota = c * 10 * 0.05;
      const gotas = Math.ceil((l * obj) / mgGota);
      const ml = gotas * 0.05;
      $("#l-r").innerHTML = `${gotas} gotas${ml >= 1 ? ` (≈ ${nf(ml, 1)} mL)` : ""}
        <small>Remueve y espera 30 min. Debe oler ligeramente a cloro; si no, repite la dosis y espera 15 min más. Cálculo para ≈ ${obj} mg de cloro por litro (1 gota ≈ 0,05 mL); es orientativo.</small>`;
    }
    function calcEnergia() {
      const cap = v("#e-c"), u = $("#e-u").value, ap = $("#e-a").value;
      LS.set("t:ec", cap);
      let wh = u === "mah" ? (cap * 3.7) / 1000 : u === "ah12" ? cap * 12 : cap;
      let util = u === "mah" ? wh * 0.65 : u === "ah12" ? wh * 0.5 * 0.85 : wh * 0.85;
      const nota = u === "mah" ? "Se cuenta un 65 % útil por pérdidas de conversión." : u === "ah12" ? "Se usa solo el 50 % de la batería de plomo (no descargarla del todo) y un 85 % de rendimiento del inversor o adaptador." : "Se cuenta un 85 % de rendimiento.";
      const aps = { movil: ["cargas de móvil", 15, true], led: ["horas de farol LED", 3], radio: ["horas de radio", 2], router: ["horas de router", 10], portatil: ["horas de portátil", 45] };
      const [txt, w, esCarga] = aps[ap];
      const n = util / w;
      $("#e-r").innerHTML = `≈ ${nf(n, 1)} ${txt}<small>Capacidad nominal ≈ ${nf(wh)} Wh, útil ≈ ${nf(util)} Wh. ${nota}${esCarga ? "" : ""}</small>`;
    }
    function calcComida() {
      const a = v("#c-a"), n = v("#c-n"), d = v("#c-d");
      LS.set("t:ca", a); LS.set("t:cn", n); LS.set("t:cd", d);
      const kcal = (a * 2000 + n * 1500) * d;
      const arroz = kcal / 3600; // kcal por kg de arroz crudo ≈ 3.600
      const aceite = kcal / 8800;
      $("#c-r").innerHTML = `${nf(kcal)} kcal en total
        <small>Referencia: 2.000 kcal/adulto y 1.500 kcal/niño al día (varía con edad y actividad). Como comparación, equivaldría a ≈ ${nf(arroz, 1)} kg de arroz crudo, o a ≈ ${nf(aceite, 1)} L de aceite de oliva: combina grupos de alimentos, no solo uno.</small>`;
    }
    ["#a-p", "#a-d", "#a-u"].forEach((s) => $(s).addEventListener("input", calcAgua));
    ["#l-l", "#l-c", "#l-t"].forEach((s) => $(s).addEventListener("input", calcLejia));
    ["#e-c", "#e-u", "#e-a"].forEach((s) => $(s).addEventListener("input", calcEnergia));
    ["#c-a", "#c-n", "#c-d"].forEach((s) => $(s).addEventListener("input", calcComida));
    calcAgua(); calcLejia(); calcEnergia(); calcComida();
  }

  // ---------- Ajustes ----------
  function vistaAjustes() {
    marcarNav("ajustes");
    titulo("Ajustes");
    const tema = LS.get("tema", null) || localStorage.getItem("sv:tema") || "auto";
    main.innerHTML = `
      <h1>Ajustes</h1>
      <section class="herr">
        <h2>Uso sin conexión</h2>
        <p id="aj-offline" class="desc">Comprobando…</p>
        <p class="desc">En el móvil, abre el menú del navegador y elige <strong>«Añadir a pantalla de inicio»</strong> o <strong>«Instalar aplicación»</strong>.</p>
      </section>
      <section class="herr">
        <h2>Aspecto</h2>
        <div class="campos">
          <label>Tema
            <select id="aj-tema">
              <option value="auto">Automático</option>
              <option value="claro">Claro</option>
              <option value="oscuro">Oscuro (ahorra batería en pantallas OLED)</option>
            </select></label>
          <label>Tamaño de letra
            <input type="range" id="aj-fs" min="14" max="24" step="1"></label>
        </div>
      </section>
      <section class="herr">
        <h2>Copia en papel</h2>
        <p class="desc">Un móvil sin batería no sirve de nada. Imprime toda la guía (o guárdala en PDF) y tenla junto al kit de emergencia.</p>
        <a class="btn prim" href="#/imprimir">📄 Ver todo para imprimir</a>
      </section>
      <section class="herr">
        <h2>Datos guardados</h2>
        <p class="desc">Las casillas marcadas, los favoritos y los cálculos solo se guardan en este dispositivo.</p>
        <button class="btn" id="aj-exp">⬇️ Exportar copia de mis datos</button>
        <label class="btn" style="cursor:pointer">⬆️ Importar copia<input type="file" id="aj-imp" accept="application/json,.json" hidden></label>
        <button class="btn" id="aj-borrar">Borrar mis marcas y favoritos</button>
        <p class="desc" style="margin-top:8px">La copia incluye plan familiar, despensa, puntos GPS, casillas y favoritos (no las imágenes de los mapas). Guárdala en otro móvil o en un USB.</p>
      </section>
      ${window.Android ? "" : `<section class="herr">
        <h2>App para Android</h2>
        <p class="desc">Descarga la app (APK) para tenerla instalada con todo el contenido dentro, sin depender del navegador. Necesitas conexión solo para descargarla.</p>
        <a class="btn prim" href="https://github.com/maubelozsi-spec/aprende-y-repasa-primaria/releases/download/supervivencia-apk/Supervivencia.apk">📲 Descargar APK</a>
        <p class="desc" style="margin-top:8px">Al instalarla, Android pedirá permitir «instalar apps de origen desconocido» para tu navegador. Tus datos de la web no pasan solos a la app: usa Exportar aquí e Importar en la app.</p>
      </section>`}
      <p><a href="#/a/acerca">Sobre esta aplicación</a> · <a href="#/s/fuentes">Fuentes</a></p>`;
    const sel = $("#aj-tema");
    sel.value = localStorage.getItem("sv:tema") || "auto";
    sel.onchange = () => { localStorage.setItem("sv:tema", sel.value); document.documentElement.dataset.tema = sel.value; };
    const fs = $("#aj-fs");
    fs.value = localStorage.getItem("sv:fuente") || 17;
    fs.oninput = () => { localStorage.setItem("sv:fuente", fs.value); document.documentElement.style.setProperty("--fs", fs.value + "px"); };
    $("#aj-borrar").onclick = () => {
      if (!confirm("¿Borrar todas las casillas marcadas, favoritos y valores de las calculadoras?")) return;
      Object.keys(localStorage).filter((k) => /^sv:(chk:|favs$|corte$|t:)/.test(k)).forEach((k) => localStorage.removeItem(k));
      alert("Hecho.");
    };
    $("#aj-exp").onclick = () => {
      const datos = Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("sv:")).map((k) => [k, localStorage.getItem(k)]));
      const nombre = "supervivencia-copia-" + new Date().toISOString().slice(0, 10) + ".json";
      if (window.Android && window.Android.guardarArchivo) { window.Android.guardarArchivo(nombre, JSON.stringify(datos, null, 1)); return; }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 1)], { type: "application/json" }));
      a.download = nombre;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    $("#aj-imp").onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const datos = JSON.parse(await f.text());
        const ks = Object.keys(datos).filter((k) => k.startsWith("sv:") && typeof datos[k] === "string");
        if (!ks.length) throw 0;
        if (!confirm(`¿Importar ${ks.length} datos? Sustituirán a los actuales con el mismo nombre.`)) return;
        ks.forEach((k) => localStorage.setItem(k, datos[k]));
        alert("Copia importada.");
      } catch (err) { alert("El archivo no es una copia válida."); }
    };
    const p = $("#aj-offline");
    if (window.Android) { p.textContent = "✅ App de Android: toda la guía está dentro del móvil y funciona sin internet."; return; }
    if (!("serviceWorker" in navigator)) { p.textContent = "Este navegador no permite guardar la app para usarla sin conexión. Usa «Imprimir todo»."; return; }
    navigator.serviceWorker.getRegistration().then(async (reg) => {
      const n = (await caches.keys()).some((k) => k.startsWith("supervivencia-"));
      p.innerHTML = reg && reg.active && n
        ? "✅ La guía completa está guardada en este dispositivo y funciona sin internet."
        : "⏳ Guardando la guía para usarla sin conexión… Mantén la página abierta unos segundos con internet.";
       }).catch(() => { p.textContent = "Abierta como archivo local: funciona sin conexión mientras tengas este archivo y su carpeta."; });
  }

  function vistaImprimir() {
    marcarNav("ajustes");
    titulo("Guía completa");
    main.innerHTML = `
      <div class="no-imprimir" style="margin-bottom:14px">
        <h1>Guía completa</h1>
        <p>${ARTS.length} fichas. Pulsa el botón y elige tu impresora o «Guardar como PDF». Con letra pequeña y a doble cara ocupa bastante menos.</p>
        <button class="btn prim" onclick="window.print()">🖨️ Imprimir / guardar PDF</button>
      </div>
      <div class="imprimir-todo">
        ${SECCIONES.map((s) => `
          <h1 class="sec" style="--c:${s.color}">${s.icono} ${esc(s.titulo)}</h1>
          ${s.articulos.map((a) => `<article class="art"><h1>${esc(a.titulo)}</h1>${a.html}</article>`).join("")}
        `).join("")}
      </div>`;
    pintarFiguras(main);
  }

  // ---------- Router ----------
  function router() {
    const h = decodeURIComponent(location.hash.slice(1) || "/");
    const [, ruta, arg = ""] = h.split("/");
    window.scrollTo(0, 0);
    (window.SV_LIMPIAR || []).splice(0).forEach((f) => { try { f(); } catch (e) {} });
    const extra = (window.SV_VISTAS || {})[ruta];
    if (extra) { marcarNav(extra.nav || "herramientas"); titulo(extra.titulo); extra.fn(main, arg); $("#q").value = ""; return; }
    switch (ruta) {
      case "s": vistaSeccion(arg); break;
      case "a": vistaArticulo(arg); break;
      case "buscar": vistaBuscar(h.slice("/buscar/".length) || ""); break;
      case "favoritos": vistaFavoritos(); break;
      case "herramientas": vistaHerramientas(); break;
      case "ajustes": vistaAjustes(); break;
      case "imprimir": vistaImprimir(); break;
      default: vistaInicio();
    }
    if (ruta !== "buscar") $("#q").value = "";
  }
  window.addEventListener("hashchange", router);

  $("#form-buscar").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#q").value.trim();
    location.hash = "#/buscar/" + encodeURIComponent(q);
    $("#q").blur();
  });

  // Estado de la red
  const er = $("#estado-red");
  const red = () => { er.classList.toggle("off", !navigator.onLine); er.title = navigator.onLine ? "Con conexión" : "Sin conexión (funciona igual)"; };
  window.addEventListener("online", red);
  window.addEventListener("offline", red);
  red();

  router();

  // Service worker (solo en http/https; abriendo el archivo directamente también funciona sin él)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !window.Android) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();

// Vistas extra: Mi plan familiar · Mi mapa (imagen con puntos, IndexedDB) · Mis puntos GPS
// Todo se guarda solo en el dispositivo.
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("sv:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("sv:" + k, JSON.stringify(v)); } catch (e) {} },
  };
  window.SV_LIMPIAR = window.SV_LIMPIAR || [];

  // ===================== Mi plan familiar =====================
  const CAMPOS = [
    ["Puntos de encuentro", [
      ["encuentro1", "Punto de encuentro cercano (junto a casa)"],
      ["encuentro2", "Punto de encuentro fuera del barrio"],
      ["destino", "Destino si hay que evacuar (dirección)"],
      ["destino2", "Destino alternativo"],
    ]],
    ["Contactos", [
      ["contactoExterior", "Contacto fuera de la localidad (nombre y teléfono)"],
      ["vecino", "Vecino de confianza (nombre, piso, teléfono)"],
      ["medico", "Centro de salud / médico (dirección y teléfono)"],
      ["hospital", "Hospital más cercano (dirección)"],
      ["colegio", "Colegio o trabajo (teléfono)"],
    ]],
    ["Niños y personas a cargo", [
      ["recogida", "Quién recoge a los niños y quién si esa persona no puede"],
      ["cuidados", "Personas mayores o dependientes a las que hay que atender"],
      ["mascotas", "Mascotas (nombre, chip, necesidades)"],
    ]],
    ["La casa", [
      ["cuadro", "Dónde está el cuadro eléctrico"],
      ["llaveAgua", "Dónde está la llave de paso del agua"],
      ["llaveGas", "Dónde está la llave del gas"],
      ["kit", "Dónde están el kit, la radio y el botiquín"],
      ["habitacion", "Habitación refugio"],
    ]],
    ["Información", [
      ["radio", "Emisoras de radio (frecuencias)"],
      ["walkie", "Canal de walkie y horario de escucha"],
      ["notas", "Otras notas"],
    ]],
  ];

  function vistaPlan(main) {
    const d = LS.get("planfam", {});
    d.miembros = d.miembros || [{}];
    const filaMiembro = (m, i) => `
      <div class="miembro" data-i="${i}">
        <div class="campos">
          <label>Nombre<input data-m="nombre" value="${esc(m.nombre)}"></label>
          <label>Teléfono<input data-m="tel" type="tel" value="${esc(m.tel)}"></label>
          <label>Nacimiento / edad<input data-m="edad" value="${esc(m.edad)}"></label>
          <label>Grupo sanguíneo<input data-m="sangre" value="${esc(m.sangre)}"></label>
          <label>Medicación y dosis<input data-m="medicacion" value="${esc(m.medicacion)}"></label>
          <label>Alergias / enfermedades<input data-m="alergias" value="${esc(m.alergias)}"></label>
        </div>
        <button class="btn" data-borrar="${i}">Quitar persona</button>
      </div>`;
    main.innerHTML = `
      <div class="miga"><a href="#/herramientas">Herramientas</a> › Mi plan familiar</div>
      <h1>Mi plan familiar</h1>
      <p class="no-imprimir">Rellénalo con calma. Se guarda solo en este dispositivo al escribir. Después pulsa <strong>Imprimir</strong> y guarda copias en papel.</p>
      <div class="no-imprimir acciones-art" style="margin:0 0 12px"><button class="btn prim" id="pf-imp">🖨️ Imprimir plan</button></div>
      <form id="pf" class="no-imprimir">
        <section class="herr"><h2>👪 Miembros de la familia</h2><div id="pf-miembros">${d.miembros.map(filaMiembro).join("")}</div>
          <button type="button" class="btn" id="pf-add">+ Añadir persona</button></section>
        ${CAMPOS.map(([tit, cs]) => `<section class="herr"><h2>${tit}</h2><div class="campos">${cs.map(([k, l]) => `<label>${l}<textarea rows="2" data-k="${k}">${esc(d[k])}</textarea></label>`).join("")}</div></section>`).join("")}
      </form>
      <div id="pf-print" class="solo-imprimir"></div>`;
    const guardar = () => {
      const nd = { miembros: [...main.querySelectorAll(".miembro")].map((el) => Object.fromEntries([...el.querySelectorAll("[data-m]")].map((i) => [i.dataset.m, i.value]))) };
      main.querySelectorAll("[data-k]").forEach((t) => (nd[t.dataset.k] = t.value));
      LS.set("planfam", nd);
      return nd;
    };
    $("#pf").addEventListener("input", guardar);
    $("#pf-add").onclick = () => { const nd = guardar(); nd.miembros.push({}); LS.set("planfam", nd); vistaPlan(main); };
    main.querySelectorAll("[data-borrar]").forEach((b) => (b.onclick = () => {
      const nd = guardar(); nd.miembros.splice(+b.dataset.borrar, 1); if (!nd.miembros.length) nd.miembros.push({}); LS.set("planfam", nd); vistaPlan(main);
    }));
    $("#pf-imp").onclick = () => {
      const nd = guardar();
      $("#pf-print").innerHTML = `
        <h2>Emergencias: 112 · Información Toxicológica: 91 562 04 20</h2>
        <table><thead><tr><th>Nombre</th><th>Teléfono</th><th>Edad</th><th>Sangre</th><th>Medicación</th><th>Alergias / enfermedades</th></tr></thead>
        <tbody>${nd.miembros.map((m) => `<tr><td>${esc(m.nombre)}</td><td>${esc(m.tel)}</td><td>${esc(m.edad)}</td><td>${esc(m.sangre)}</td><td>${esc(m.medicacion)}</td><td>${esc(m.alergias)}</td></tr>`).join("")}</tbody></table>
        ${CAMPOS.map(([tit, cs]) => `<h3>${tit}</h3><table><tbody>${cs.map(([k, l]) => `<tr><th style="width:40%">${l}</th><td>${esc(nd[k]).replace(/\n/g, "<br>")}</td></tr>`).join("")}</tbody></table>`).join("")}
        <p class="fuente">Actualizado: ${new Date().toLocaleDateString("es-ES")}</p>`;
      window.print();
    };
  }

  // ===================== IndexedDB =====================
  const DB = {
    abrir() {
      return new Promise((ok, ko) => {
        const r = indexedDB.open("supervivencia", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("mapas", { keyPath: "id" });
        r.onsuccess = () => ok(r.result);
        r.onerror = () => ko(r.error);
      });
    },
    async tx(modo, fn) {
      const db = await this.abrir();
      return new Promise((ok, ko) => {
        const t = db.transaction("mapas", modo);
        const st = t.objectStore("mapas");
        const res = fn(st);
        t.oncomplete = () => ok(res && res.result !== undefined ? res.result : undefined);
        t.onerror = () => ko(t.error);
      });
    },
    todos() { return this.tx("readonly", (s) => s.getAll()); },
    poner(m) { return this.tx("readwrite", (s) => s.put(m)); },
    borrar(id) { return this.tx("readwrite", (s) => s.delete(id)); },
  };

  const TIPOS = { casa: "🏠", encuentro: "🚩", salud: "🏥", farmacia: "💊", agua: "💧", comida: "🛒", gasolina: "⛽", refugio: "⛺", peligro: "⚠️", otro: "⭐" };
  const TIPO_TXT = { casa: "Casa", encuentro: "Encuentro", salud: "Sanidad", farmacia: "Farmacia", agua: "Agua", comida: "Comida", gasolina: "Gasolina", refugio: "Refugio/albergue", peligro: "Peligro", otro: "Otro" };

  // ===================== Mi mapa =====================
  async function vistaMapa(main, idAbrir) {
    main.innerHTML = `
      <div class="miga"><a href="#/herramientas">Herramientas</a> › Mi mapa</div>
      <h1>Mi mapa y puntos GPS</h1>
      <section class="herr">
        <h2>🗺️ Mis mapas</h2>
        <p class="desc">Sube una foto de tu mapa en papel, un plano del barrio o una captura de pantalla de un mapa. Se guarda en el dispositivo y podrás verlo sin conexión, ampliarlo y marcar puntos (encuentro, agua, centro de salud…).</p>
        <label class="btn prim" style="cursor:pointer">＋ Añadir mapa (imagen)<input type="file" id="m-file" accept="image/*" hidden></label>
        <div id="m-lista" class="grid" style="margin-top:12px"></div>
      </section>
      <div id="m-visor"></div>
      <section class="herr" id="gps"></section>`;
    $("#m-file").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const nombre = prompt("Nombre del mapa:", f.name.replace(/\.[^.]+$/, "")) || "Mapa";
      const m = { id: Date.now().toString(36), nombre, img: f, pins: [] };
      try { await DB.poner(m); } catch (err) { alert("No se pudo guardar el mapa (¿poco espacio?)."); return; }
      vistaMapa(main, m.id);
    };
    let mapas = [];
    try { mapas = await DB.todos(); } catch (e) { $("#m-lista").innerHTML = "<p>Este navegador no permite guardar mapas.</p>"; }
    const urls = [];
    window.SV_LIMPIAR.push(() => urls.forEach((u) => URL.revokeObjectURL(u)));
    $("#m-lista").innerHTML = mapas.length ? mapas.map((m) => {
      const u = URL.createObjectURL(m.img); urls.push(u);
      return `<a class="tarjeta" href="javascript:void 0" data-abrir="${m.id}" style="--c:#2e6b8a"><img src="${u}" alt="" style="width:100%;height:120px;object-fit:cover;border-radius:8px"><h2 style="margin-top:6px">${esc(m.nombre)}</h2><p>${m.pins.length} puntos</p></a>`;
    }).join("") : `<p class="desc">Todavía no hay mapas guardados.</p>`;
    main.querySelectorAll("[data-abrir]").forEach((a) => (a.onclick = () => abrirVisor(mapas.find((m) => m.id === a.dataset.abrir))));
    if (idAbrir) { const m = mapas.find((x) => x.id === idAbrir); if (m) abrirVisor(m); }
    pintarGPS($("#gps"));

    function abrirVisor(m) {
      const u = URL.createObjectURL(m.img); urls.push(u);
      const visor = $("#m-visor");
      visor.innerHTML = `
        <section class="herr">
          <h2>${esc(m.nombre)}</h2>
          <div class="barra-mapa">
            <button class="btn" id="v-mas" aria-label="Ampliar">＋</button>
            <button class="btn" id="v-menos" aria-label="Reducir">－</button>
            <button class="btn" id="v-ajustar">Ajustar</button>
            <select id="v-tipo" class="btn">${Object.keys(TIPOS).map((k) => `<option value="${k}">${TIPOS[k]} ${TIPO_TXT[k]}</option>`).join("")}</select>
            <button class="btn" id="v-pin">📍 Añadir punto</button>
            <button class="btn" id="v-ren">✏️ Renombrar</button>
            <button class="btn" id="v-del">🗑️ Borrar mapa</button>
          </div>
          <p class="desc" id="v-ayuda">Arrastra para moverte; pellizca o usa ＋/－ para ampliar. Pulsa «Añadir punto» y toca el mapa.</p>
          <div class="visor" id="v-cont"><div class="visor-in" id="v-in"><img id="v-img" src="${u}" alt="${esc(m.nombre)}" draggable="false"></div></div>
          <ul class="lista-pins" id="v-lista"></ul>
        </section>`;
      visor.scrollIntoView({ behavior: "smooth" });
      const cont = $("#v-cont"), inn = $("#v-in"), img = $("#v-img");
      let s = 1, x = 0, y = 0, W = 0, H = 0, modoPin = false;
      const aplicar = () => {
        inn.style.transform = `translate(${x}px,${y}px) scale(${s})`;
        inn.querySelectorAll(".pin").forEach((p) => (p.style.transform = `translate(-50%,-100%) scale(${1 / s})`));
      };
      const ajustar = () => { const r = cont.getBoundingClientRect(); s = Math.min(r.width / W, r.height / H); x = (r.width - W * s) / 2; y = (r.height - H * s) / 2; aplicar(); };
      const pintarPins = () => {
        inn.querySelectorAll(".pin").forEach((p) => p.remove());
        m.pins.forEach((p, i) => {
          const el = document.createElement("button");
          el.className = "pin"; el.textContent = TIPOS[p.tipo] || "📍"; el.title = p.nombre;
          el.style.left = p.fx * W + "px"; el.style.top = p.fy * H + "px";
          el.onclick = (ev) => { ev.stopPropagation(); alert(`${TIPOS[p.tipo] || ""} ${p.nombre}`); };
          inn.appendChild(el);
        });
        $("#v-lista").innerHTML = m.pins.map((p, i) => `<li><span>${TIPOS[p.tipo] || "📍"} ${esc(p.nombre)}</span><span><button class="btn" data-ir="${i}">Ver</button> <button class="btn" data-q="${i}">Quitar</button></span></li>`).join("");
        $("#v-lista").querySelectorAll("[data-q]").forEach((b) => (b.onclick = async () => { m.pins.splice(+b.dataset.q, 1); await DB.poner(m); pintarPins(); aplicar(); }));
        $("#v-lista").querySelectorAll("[data-ir]").forEach((b) => (b.onclick = () => {
          const p = m.pins[+b.dataset.ir]; const r = cont.getBoundingClientRect();
          s = Math.max(s, 1.5 * Math.min(r.width / W, r.height / H)); x = r.width / 2 - p.fx * W * s; y = r.height / 2 - p.fy * H * s; aplicar(); cont.scrollIntoView({ behavior: "smooth", block: "center" });
        }));
        aplicar();
      };
      const iniciar = () => { W = img.naturalWidth; H = img.naturalHeight; img.style.width = W + "px"; img.style.height = H + "px"; ajustar(); pintarPins(); };
      if (img.complete && img.naturalWidth) iniciar(); else img.onload = iniciar;

      const zoom = (f, cx, cy) => { const ns = Math.min(Math.max(s * f, 0.02), 20); f = ns / s; x = cx - (cx - x) * f; y = cy - (cy - y) * f; s = ns; aplicar(); };
      const centro = () => { const r = cont.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };
      $("#v-mas").onclick = () => zoom(1.4, ...centro());
      $("#v-menos").onclick = () => zoom(1 / 1.4, ...centro());
      $("#v-ajustar").onclick = ajustar;
      $("#v-pin").onclick = () => { modoPin = !modoPin; $("#v-pin").classList.toggle("on", modoPin); $("#v-ayuda").textContent = modoPin ? "Toca el mapa donde quieras poner el punto." : "Arrastra para moverte; pellizca o usa ＋/－ para ampliar."; };
      $("#v-ren").onclick = async () => { const n = prompt("Nuevo nombre:", m.nombre); if (n) { m.nombre = n; await DB.poner(m); vistaMapa(main, m.id); } };
      $("#v-del").onclick = async () => { if (confirm(`¿Borrar el mapa «${m.nombre}» y sus puntos?`)) { await DB.borrar(m.id); vistaMapa(main); } };
      cont.addEventListener("wheel", (e) => { e.preventDefault(); const r = cont.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });

      // Arrastrar, pellizcar y tocar
      const ptrs = new Map();
      let inicio = null, movido = false, distIni = 0, sIni = 1;
      cont.addEventListener("pointerdown", (e) => {
        if (e.target.classList.contains("pin")) return;
        cont.setPointerCapture(e.pointerId);
        ptrs.set(e.pointerId, [e.clientX, e.clientY]);
        if (ptrs.size === 1) { inicio = [e.clientX, e.clientY, x, y]; movido = false; }
        if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; distIni = Math.hypot(a[0] - b[0], a[1] - b[1]); sIni = s; movido = true; }
      });
      cont.addEventListener("pointermove", (e) => {
        if (!ptrs.has(e.pointerId)) return;
        ptrs.set(e.pointerId, [e.clientX, e.clientY]);
        const r = cont.getBoundingClientRect();
        if (ptrs.size === 2) {
          const [a, b] = [...ptrs.values()];
          const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
          zoom((sIni * d / distIni) / s, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
        } else if (inicio) {
          const dx = e.clientX - inicio[0], dy = e.clientY - inicio[1];
          if (Math.abs(dx) + Math.abs(dy) > 6) movido = true;
          if (movido) { x = inicio[2] + dx; y = inicio[3] + dy; aplicar(); }
        }
      });
      const fin = async (e) => {
        if (!ptrs.has(e.pointerId)) return;
        ptrs.delete(e.pointerId);
        if (ptrs.size === 1) { const [p] = [...ptrs.values()]; inicio = [p[0], p[1], x, y]; return; }
        if (ptrs.size === 0 && !movido && modoPin && e.type === "pointerup") {
          const r = cont.getBoundingClientRect();
          const fx = (e.clientX - r.left - x) / s / W, fy = (e.clientY - r.top - y) / s / H;
          if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return;
          const tipo = $("#v-tipo").value;
          const nombre = prompt("Nombre del punto:", TIPO_TXT[tipo]);
          if (!nombre) return;
          m.pins.push({ fx, fy, tipo, nombre });
          await DB.poner(m);
          modoPin = false; $("#v-pin").classList.remove("on");
          pintarPins();
        }
        if (ptrs.size === 0) inicio = null;
      };
      cont.addEventListener("pointerup", fin);
      cont.addEventListener("pointercancel", fin);
    }
  }

  // ===================== Mis puntos GPS =====================
  const R = 6371e3, rad = (g) => (g * Math.PI) / 180;
  const distancia = (a, b) => {
    const dφ = rad(b.lat - a.lat), dλ = rad(b.lon - a.lon);
    const h = Math.sin(dφ / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dλ / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  };
  const rumbo = (a, b) => {
    const y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat));
    const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  };
  const cardinal = (g) => ["N", "NE", "E", "SE", "S", "SO", "O", "NO"][Math.round(g / 45) % 8];
  const fmtD = (m) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toLocaleString("es-ES", { maximumFractionDigits: 1 })} km`);

  function pintarGPS(box) {
    let pos = null, rumboDisp = null, watch = null;
    box.innerHTML = `
      <h2>🛰️ Mis puntos GPS</h2>
      <p class="desc">El GPS funciona sin internet. Guarda la posición de lugares importantes y luego verás a qué distancia y en qué dirección están. Apunta también las coordenadas en papel.</p>
      <div class="acciones-art" style="margin:0">
        <button class="btn prim" id="g-pos">📡 Ver mi posición</button>
        <button class="btn" id="g-guardar">💾 Guardar posición actual</button>
        <button class="btn" id="g-manual">✍️ Añadir por coordenadas</button>
        <button class="btn" id="g-brujula">🧭 Activar brújula</button>
      </div>
      <div class="resultado" id="g-estado">Posición desconocida. Pulsa «Ver mi posición» (al aire libre funciona mejor).</div>
      <ul class="lista-pins" id="g-lista"></ul>`;
    const puntos = () => LS.get("puntos", []);
    const pintar = () => {
      const ps = puntos();
      $("#g-lista", box).innerHTML = ps.length ? ps.map((p, i) => {
        let info = "";
        if (pos) {
          const d = distancia(pos, p), b = rumbo(pos, p);
          const giro = rumboDisp != null ? b - rumboDisp : b;
          info = `<span class="flecha-gps" style="transform:rotate(${giro}deg)" aria-hidden="true">⬆</span> ${fmtD(d)} · ${Math.round(b)}° ${cardinal(b)}`;
        }
        return `<li><span>${TIPOS[p.tipo] || "📍"} <strong>${esc(p.nombre)}</strong><br><small>${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}</small><br>${info}</span>
          <span><a class="btn" href="geo:${Number(p.lat)},${Number(p.lon)}?q=${Number(p.lat)},${Number(p.lon)}(${encodeURIComponent(p.nombre)})">Abrir en mapa</a> <button class="btn" data-q="${i}">Quitar</button></span></li>`;
      }).join("") : `<li><span class="desc">Sin puntos guardados.</span></li>`;
      box.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { if (!confirm("¿Quitar este punto?")) return; const ps2 = puntos(); ps2.splice(+b.dataset.q, 1); LS.set("puntos", ps2); pintar(); }));
    };
    const nuevo = (lat, lon) => {
      const nombre = prompt("Nombre del lugar:"); if (!nombre) return;
      const tipo = (prompt("Tipo (casa, encuentro, salud, farmacia, agua, comida, gasolina, refugio, peligro, otro):", "otro") || "otro").trim().toLowerCase();
      const ps = puntos(); ps.push({ nombre, lat, lon, tipo: TIPOS[tipo] ? tipo : "otro" }); LS.set("puntos", ps); pintar();
    };
    const pedirPos = () => new Promise((ok, ko) => {
      if (!navigator.geolocation) return ko(new Error("Este dispositivo no tiene geolocalización."));
      navigator.geolocation.getCurrentPosition(ok, ko, { enableHighAccuracy: true, timeout: 120000, maximumAge: 10000 });
    });
    const estado = (t) => ($("#g-estado", box).innerHTML = t);
    $("#g-pos", box).onclick = () => {
      if (!navigator.geolocation) return estado("Este dispositivo no tiene geolocalización.");
      estado("Buscando satélites… puede tardar unos minutos sin internet.");
      if (watch != null) navigator.geolocation.clearWatch(watch);
      watch = navigator.geolocation.watchPosition((p) => {
        pos = { lat: p.coords.latitude, lon: p.coords.longitude };
        estado(`Tu posición: <strong>${pos.lat.toFixed(5)}, ${pos.lon.toFixed(5)}</strong><small>Precisión ±${Math.round(p.coords.accuracy)} m · ${new Date().toLocaleTimeString("es-ES")}</small>`);
        pintar();
      }, (err) => estado("No se pudo obtener la posición: " + (err.code === 1 ? "permiso denegado (actívalo en los ajustes del navegador)." : "sin señal. Sal al exterior y vuelve a intentarlo.")), { enableHighAccuracy: true, timeout: 120000, maximumAge: 5000 });
    };
    $("#g-guardar", box).onclick = async () => {
      try { estado("Obteniendo posición…"); const p = await pedirPos(); pos = { lat: p.coords.latitude, lon: p.coords.longitude }; estado(`Posición: ${pos.lat.toFixed(5)}, ${pos.lon.toFixed(5)} (±${Math.round(p.coords.accuracy)} m)`); nuevo(pos.lat, pos.lon); }
      catch (e) { estado("No se pudo obtener la posición. Comprueba los permisos y sal al exterior."); }
    };
    $("#g-manual", box).onclick = () => {
      const t = prompt("Coordenadas en grados decimales, por ejemplo: 37.38863, -5.98233");
      if (!t) return;
      const [lat, lon] = t.replace(/;/g, ",").split(/[,\s]+/).filter(Boolean).map(Number);
      if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return alert("Formato no válido. Ejemplo: 37.38863, -5.98233");
      nuevo(lat, lon);
    };
    const orient = (e) => {
      let h = null;
      if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading;
      else if (e.absolute && e.alpha != null) h = 360 - e.alpha;
      if (h == null) return;
      rumboDisp = h; pintar();
    };
    $("#g-brujula", box).onclick = async () => {
      try { if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission) { const r = await DeviceOrientationEvent.requestPermission(); if (r !== "granted") throw 0; } }
      catch (e) { return alert("No se concedió permiso para la brújula."); }
      window.addEventListener("deviceorientationabsolute", orient);
      window.addEventListener("deviceorientation", orient);
      alert("Brújula activada: las flechas apuntan hacia cada lugar si sostienes el móvil en horizontal. Aléjate de objetos metálicos. Si no se mueven, tu dispositivo no tiene brújula: usa los grados (0° = norte).");
    };
    window.SV_LIMPIAR.push(() => {
      if (watch != null) navigator.geolocation.clearWatch(watch);
      window.removeEventListener("deviceorientationabsolute", orient);
      window.removeEventListener("deviceorientation", orient);
    });
    pintar();
  }

  window.SV_VISTAS = {
    "plan-familiar": { titulo: "Mi plan familiar", fn: vistaPlan },
    mapa: { titulo: "Mi mapa", fn: (main) => vistaMapa(main) },
  };
})();

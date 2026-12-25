// Mapa sin conexión: descarga de zonas (teselas del IGN, CC BY 4.0), mi ubicación,
// puntos, compartir ubicación con la familia y grabar / compartir rutas (GPX).
// Todo se guarda en el dispositivo (IndexedDB y localStorage). Sin servidores propios.
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("sv:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("sv:" + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem("sv:" + k); } catch (e) {} },
  };
  const AND = () => window.Android || null;

  // ---------------------------------------------------------------- capas IGN
  const WMTS = (serv, capa) => (z, x, y) =>
    `https://www.ign.es/wmts/${serv}?layer=${capa}&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/jpeg&TileMatrix=${z}&TileCol=${x}&TileRow=${y}`;
  const CAPAS = {
    base: { nombre: "Callejero (IGN Base)", url: WMTS("ign-base", "IGNBaseTodo"), max: 19, kb: 14 },
    topo: { nombre: "Topográfico (MTN)", url: WMTS("mapa-raster", "MTN"), max: 17, kb: 24 },
    orto: { nombre: "Foto aérea (PNOA)", url: WMTS("pnoa-ma", "OI.OrthoimageCoverage"), max: 19, kb: 30 },
  };
  const ATRIB = 'Mapas: <a href="https://www.ign.es" target="_blank" rel="noopener">CC BY 4.0 ign.es</a>';
  const LIMITE_TESELAS = 6000;
  const Z_MIN_DESCARGA = 6;
  const TIPOS = { casa: "🏠", encuentro: "🚩", salud: "🏥", farmacia: "💊", agua: "💧", comida: "🛒", gasolina: "⛽", refugio: "⛺", peligro: "⚠️", familia: "👪", otro: "⭐" };
  const VACIA = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#e6e2d8"/><text x="128" y="132" font-family="sans-serif" font-size="13" fill="#8a847a" text-anchor="middle">sin descargar</text></svg>');

  // ---------------------------------------------------------------- IndexedDB
  const BD = {
    db: null,
    abrir() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise((ok, ko) => {
        const r = indexedDB.open("sv-mapas-offline", 2);
        r.onupgradeneeded = () => {
          const d = r.result, hay = (n) => d.objectStoreNames.contains(n);
          if (!hay("teselas")) d.createObjectStore("teselas");
          if (!hay("zonas")) d.createObjectStore("zonas", { keyPath: "id" });
          if (!hay("rutas")) d.createObjectStore("rutas", { keyPath: "id" });
          if (!hay("pois")) d.createObjectStore("pois", { keyPath: "id" });
        };
        r.onsuccess = () => { this.db = r.result; ok(this.db); };
        r.onerror = () => ko(r.error);
      });
    },
    async op(store, modo, fn) {
      const db = await this.abrir();
      return new Promise((ok, ko) => {
        const tx = db.transaction(store, modo);
        const req = fn(tx.objectStore(store));
        tx.oncomplete = () => ok(req ? req.result : undefined);
        tx.onerror = () => ko(tx.error);
        tx.onabort = () => ko(tx.error);
      });
    },
    get(s, k) { return this.op(s, "readonly", (st) => st.get(k)); },
    hay(s, k) { return this.op(s, "readonly", (st) => st.count(k)); },
    put(s, v, k) { return this.op(s, "readwrite", (st) => (k === undefined ? st.put(v) : st.put(v, k))); },
    del(s, k) { return this.op(s, "readwrite", (st) => st.delete(k)); },
    todos(s) { return this.op(s, "readonly", (st) => st.getAll()); },
    async ponerTeselas(pares) {
      const db = await this.abrir();
      return new Promise((ok, ko) => {
        const tx = db.transaction("teselas", "readwrite");
        const st = tx.objectStore("teselas");
        pares.forEach(([k, b]) => st.put(b, k));
        tx.oncomplete = ok; tx.onerror = () => ko(tx.error);
      });
    },
    async borrarTeselas(claves) {
      const db = await this.abrir();
      return new Promise((ok, ko) => {
        const tx = db.transaction("teselas", "readwrite");
        const st = tx.objectStore("teselas");
        claves.forEach((k) => st.delete(k));
        tx.oncomplete = ok; tx.onerror = () => ko(tx.error);
      });
    },
  };

  // ---------------------------------------------------------------- utilidades
  const R = 6371000;
  const rad = (g) => (g * Math.PI) / 180;
  function distancia(a, b) {
    const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function rumbo(a, b) {
    const y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat));
    const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }
  const PUNTOS_CARD = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  const card = (g) => PUNTOS_CARD[Math.round(g / 45) % 8];
  const fmtDist = (m) => (m < 1000 ? Math.round(m) + " m" : (m / 1000).toLocaleString("es-ES", { maximumFractionDigits: m < 10000 ? 2 : 1 }) + " km");
  const fmtDur = (ms) => { const m = Math.round(ms / 60000); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + (m % 60) + " min"; };
  const fmtMB = (b) => (b / 1048576).toLocaleString("es-ES", { maximumFractionDigits: 1 }) + " MB";
  const fmtHora = (t) => new Date(t).toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const c5 = (n) => Number(n).toFixed(5);
  const tx2 = (lon, z) => Math.floor(((lon + 180) / 360) * 2 ** z);
  const ty2 = (lat, z) => { const r = rad(Math.max(-85, Math.min(85, lat))); return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z); };
  function rangos(b, zmin, zmax) {
    const out = [];
    for (let z = zmin; z <= zmax; z++) {
      out.push({ z, x0: tx2(b.w, z), x1: tx2(b.e, z), y0: ty2(b.n, z), y1: ty2(b.s, z) });
    }
    return out;
  }
  const contar = (rs) => rs.reduce((a, r) => a + (r.x1 - r.x0 + 1) * (r.y1 - r.y0 + 1), 0);
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const longitud = (pts) => pts.reduce((a, p, i) => (i ? a + distancia(pts[i - 1], p) : 0), 0);

  // Compartir texto: app Android → hoja de compartir del sistema → copiar
  async function compartirTexto(texto, titulo) {
    const A = AND();
    if (A && A.compartir) { A.compartir(texto); return "ok"; }
    if (navigator.share) { try { await navigator.share({ title: titulo || "Supervivencia", text: texto }); return "ok"; } catch (e) { if (e.name === "AbortError") return "cancelado"; } }
    try { await navigator.clipboard.writeText(texto); alert("Copiado. Pégalo en un SMS o mensaje."); return "copiado"; } catch (e) { prompt("Copia este texto:", texto); return "copiado"; }
  }
  async function compartirArchivo(nombre, texto, mime, resumen) {
    const A = AND();
    if (A && A.compartirArchivo) { A.compartirArchivo(nombre, texto, mime, resumen || ""); return; }
    try {
      const f = new File([texto], nombre, { type: mime });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: nombre, text: resumen || "" }); return; }
    } catch (e) { if (e.name === "AbortError") return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([texto], { type: mime }));
    a.download = nombre; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    alert("Archivo guardado en Descargas. Envíalo por WhatsApp, Telegram, correo o Bluetooth.");
  }

  function textoUbicacion(p, nombre) {
    const hora = new Date(p.t || Date.now()).toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    const cab = nombre ? `📍 ${nombre}` : `📍 Estoy aquí${p.acc ? ` (precisión ±${Math.round(p.acc)} m)` : ""} · ${hora}`;
    return `${cab}\nCoordenadas: ${c5(p.lat)}, ${c5(p.lon)}\nMapa: https://www.openstreetmap.org/?mlat=${c5(p.lat)}&mlon=${c5(p.lon)}#map=17/${c5(p.lat)}/${c5(p.lon)}\nGoogle Maps: https://maps.google.com/?q=${c5(p.lat)},${c5(p.lon)}`;
  }
  // Lee coordenadas de un texto recibido (SMS, WhatsApp, enlaces de mapas)
  function leerCoordenadas(t) {
    const s = String(t || "");
    let m = s.match(/mlat=(-?\d+(?:\.\d+)?)&mlon=(-?\d+(?:\.\d+)?)/) || s.match(/[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) || s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || s.match(/(-?\d{1,2}\.\d{3,})\s*[,;\s]\s*(-?\d{1,3}\.\d{3,})/);
    if (!m) return null;
    const lat = parseFloat(m[1]), lon = parseFloat(m[2]);
    return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat, lon } : null;
  }
  const telefonosFamilia = () => (LS.get("planfam", {}).miembros || []).filter((m) => m.tel && m.tel.replace(/\D/g, "").length >= 6).map((m) => ({ nombre: m.nombre || "Sin nombre", tel: m.tel.replace(/[^\d+]/g, "") }));
  const enlaceSMS = (tels, cuerpo) => `sms:${tels.join(",")}?body=${encodeURIComponent(cuerpo)}`;

  // ---------------------------------------------------------------- GPX
  const xml = (s) => String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));
  function gpxRuta(r) {
    const pts = r.puntos.map((p) => `<trkpt lat="${p.lat.toFixed(6)}" lon="${p.lon.toFixed(6)}">${p.alt != null && isFinite(p.alt) ? `<ele>${p.alt.toFixed(1)}</ele>` : ""}${p.t ? `<time>${new Date(p.t).toISOString()}</time>` : ""}</trkpt>`).join("\n      ");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Supervivencia (banco de memoria)" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata><name>${xml(r.nombre)}</name><time>${new Date(r.fecha).toISOString()}</time></metadata>\n  <trk><name>${xml(r.nombre)}</name><trkseg>\n      ${pts}\n  </trkseg></trk>\n</gpx>\n`;
  }
  function gpxPuntos(ps) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Supervivencia (banco de memoria)" xmlns="http://www.topografix.com/GPX/1/1">\n${ps.map((p) => `  <wpt lat="${p.lat.toFixed(6)}" lon="${p.lon.toFixed(6)}"><name>${xml(p.nombre)}</name><type>${xml(p.tipo || "otro")}</type></wpt>`).join("\n")}\n</gpx>\n`;
  }
  function leerGPX(texto) {
    const doc = new DOMParser().parseFromString(texto, "application/xml");
    if (doc.querySelector("parsererror")) throw new Error("GPX no válido");
    const num = (el, a) => parseFloat(el.getAttribute(a));
    const pts = [...doc.querySelectorAll("trkpt, rtept")].map((e) => ({
      lat: num(e, "lat"), lon: num(e, "lon"),
      alt: e.querySelector("ele") ? parseFloat(e.querySelector("ele").textContent) : null,
      t: e.querySelector("time") ? Date.parse(e.querySelector("time").textContent) || null : null,
    })).filter((p) => isFinite(p.lat) && isFinite(p.lon));
    const wpts = [...doc.querySelectorAll("wpt")].map((e) => ({
      lat: num(e, "lat"), lon: num(e, "lon"),
      nombre: (e.querySelector("name") || {}).textContent || "Punto",
      tipo: (e.querySelector("type") || {}).textContent || "otro",
    })).filter((p) => isFinite(p.lat) && isFinite(p.lon));
    const nombre = (doc.querySelector("trk > name, rte > name, metadata > name") || {}).textContent || "";
    return { pts, wpts, nombre };
  }

  // ---------------------------------------------------------------- grabación de rutas
  // Continúa aunque se cambie de pantalla. En la app de Android la graba un servicio
  // nativo (sigue con la pantalla apagada); en el navegador, solo con la app abierta.
  const GRAB = {
    activo: false, puntos: [], watch: null, wake: null, oyentes: new Set(), poll: null, nativo: false,
    avisar() { this.oyentes.forEach((f) => { try { f(); } catch (e) {} }); pintarInsignia(); },
    async iniciar() {
      const A = AND();
      if (A && A.trackIniciar) {
        if (!A.trackIniciar()) { alert("Concede el permiso de ubicación (y de notificaciones) y vuelve a pulsar «Grabar ruta»."); return false; }
        this.nativo = true; this.activo = true; this.puntos = []; LS.set("ruta-actual", { inicio: Date.now(), nativo: true });
        this.sondear(); this.avisar(); return true;
      }
      if (!navigator.geolocation) { alert("Este dispositivo no tiene GPS disponible."); return false; }
      this.activo = true; this.nativo = false; this.puntos = [];
      LS.set("ruta-actual", { inicio: Date.now(), puntos: [] });
      this.vigilar(); this.mantener(true); this.avisar(); return true;
    },
    vigilar() {
      this.watch = navigator.geolocation.watchPosition((pos) => {
        const c = pos.coords;
        if (c.accuracy > 50 && this.puntos.length) return;
        const p = { lat: c.latitude, lon: c.longitude, t: pos.timestamp, alt: c.altitude, acc: c.accuracy };
        const u = this.puntos[this.puntos.length - 1];
        if (u && distancia(u, p) < Math.max(6, c.accuracy / 3)) return;
        this.puntos.push(p);
        const g = LS.get("ruta-actual", {}); g.puntos = this.puntos; LS.set("ruta-actual", g);
        this.avisar();
      }, (e) => { if (e.code === 1) { alert("Sin permiso de ubicación: no se puede grabar la ruta."); this.cancelar(); } }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 30000 });
    },
    sondear() {
      clearInterval(this.poll);
      const A = AND();
      this.poll = setInterval(() => {
        try {
          const nuevos = JSON.parse(A.trackPuntos(this.puntos.length) || "[]");
          if (nuevos.length) { nuevos.forEach((a) => this.puntos.push({ lat: a[0], lon: a[1], t: a[2], alt: a[3], acc: a[4] })); this.avisar(); }
          if (!A.trackActivo()) { /* servicio parado desde la notificación */ }
        } catch (e) {}
      }, 3000);
    },
    async mantener(si) {
      const A = AND();
      if (A && A.mantenerPantalla) { A.mantenerPantalla(si); return; }
      try {
        if (si && "wakeLock" in navigator) { this.wake = await navigator.wakeLock.request("screen"); }
        else if (!si && this.wake) { await this.wake.release(); this.wake = null; }
      } catch (e) {}
    },
    detener() {
      const A = AND();
      if (this.nativo && A) {
        try { const todos = JSON.parse(A.trackDetener() || "[]"); this.puntos = todos.map((a) => ({ lat: a[0], lon: a[1], t: a[2], alt: a[3], acc: a[4] })); } catch (e) {}
        clearInterval(this.poll);
      } else {
        if (this.watch !== null) navigator.geolocation.clearWatch(this.watch);
        this.watch = null; this.mantener(false);
      }
      const inicio = (LS.get("ruta-actual", {}) || {}).inicio || (this.puntos[0] && this.puntos[0].t) || Date.now();
      const pts = this.puntos; this.activo = false; this.puntos = []; LS.del("ruta-actual"); this.avisar();
      return { pts, inicio };
    },
    cancelar() { this.detener(); },
    // Al abrir la app: retoma una grabación que siguiera activa
    retomar() {
      const g = LS.get("ruta-actual", null);
      const A = AND();
      if (A && A.trackActivo && A.trackActivo()) {
        this.nativo = true; this.activo = true; this.puntos = [];
        try { this.puntos = JSON.parse(A.trackPuntos(0) || "[]").map((a) => ({ lat: a[0], lon: a[1], t: a[2], alt: a[3], acc: a[4] })); } catch (e) {}
        this.sondear(); this.avisar(); return;
      }
      if (g && !g.nativo) { this.activo = true; this.puntos = g.puntos || []; this.vigilar(); this.mantener(true); this.avisar(); }
      else if (g && g.nativo) LS.del("ruta-actual");
    },
  };

  function pintarInsignia() {
    let b = document.getElementById("insignia-ruta");
    if (!b) {
      b = document.createElement("a");
      b.id = "insignia-ruta"; b.className = "insignia-ruta"; b.href = "#/mapa-offline";
      document.body.appendChild(b);
    }
    b.hidden = !GRAB.activo;
    if (GRAB.activo) b.textContent = `● Grabando ruta · ${fmtDist(longitud(GRAB.puntos))}`;
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && GRAB.activo && !GRAB.nativo) GRAB.mantener(true); });

  // ---------------------------------------------------------------- capa de teselas con caché
  // Sin conexión y sin la tesela de ese nivel: amplía la del nivel descargado más cercano
  // (se ve borrosa, pero se ve), hasta 6 niveles por encima.
  async function ampliarPadre(capa, c) {
    for (let d = 1; d <= 6 && c.z - d >= 0; d++) {
      const f = 1 << d, px = Math.floor(c.x / f), py = Math.floor(c.y / f);
      const b = await BD.get("teselas", `${capa}/${c.z - d}/${px}/${py}`).catch(() => null);
      if (!b) continue;
      try {
        const bmp = await createImageBitmap(b);
        const lado = 256 / f, cv = document.createElement("canvas");
        cv.width = cv.height = 256;
        const g = cv.getContext("2d");
        g.imageSmoothingEnabled = true;
        g.drawImage(bmp, (c.x % f) * lado, (c.y % f) * lado, lado, lado, 0, 0, 256, 256);
        return cv.toDataURL("image/jpeg", 0.85);
      } catch (e) { return null; }
    }
    return null;
  }
  let CapaOffline = null;
  function crearClaseCapa() {
    if (CapaOffline) return CapaOffline;
    CapaOffline = L.TileLayer.extend({
      createTile(coords, done) {
        const img = document.createElement("img");
        img.alt = ""; img.setAttribute("role", "presentation");
        const capa = this.options.capa;
        img.onload = () => done(null, img);
        img.onerror = () => { img.onerror = null; img.src = VACIA; done(null, img); };
        BD.get("teselas", `${capa}/${coords.z}/${coords.x}/${coords.y}`).then(async (b) => {
          if (b) { img._obj = URL.createObjectURL(b); img.src = img._obj; }
          else if (navigator.onLine) { img.crossOrigin = "anonymous"; img.src = CAPAS[capa].url(coords.z, coords.x, coords.y); }
          else img.src = (await ampliarPadre(capa, coords)) || VACIA;
        }).catch(() => { img.src = navigator.onLine ? CAPAS[capa].url(coords.z, coords.x, coords.y) : VACIA; });
        return img;
      },
    });
    return CapaOffline;
  }

  // ---------------------------------------------------------------- lugares útiles (OpenStreetMap)
  // Desfibriladores, fuentes, hospitales, centros de salud, farmacias y refugios de la zona
  // visible, desde la API Overpass (gratuita, sin clave). Se guardan para verlos sin conexión.
  const POI = {
    dea: { ico: "❤️‍🩹", nom: "Desfibrilador (DEA)" },
    agua: { ico: "🚰", nom: "Fuente de agua potable" },
    manantial: { ico: "💧", nom: "Manantial (potabilizar)" },
    hospital: { ico: "🏥", nom: "Hospital" },
    salud: { ico: "🩺", nom: "Centro de salud / consultorio" },
    farmacia: { ico: "💊", nom: "Farmacia" },
    refugio: { ico: "⛺", nom: "Refugio" },
    bomberos: { ico: "🚒", nom: "Bomberos" },
    policia: { ico: "🚓", nom: "Policía / Guardia Civil" },
  };
  function tipoPOI(t) {
    if (t.emergency === "defibrillator") return "dea";
    if (t.amenity === "drinking_water" || (t.amenity === "water_point" && t.drinking_water !== "no")) return "agua";
    if (t.natural === "spring") return "manantial";
    if (t.amenity === "hospital") return "hospital";
    if (t.amenity === "clinic" || t.amenity === "doctors" || t.healthcare === "centre") return "salud";
    if (t.amenity === "pharmacy") return "farmacia";
    if (t.tourism === "alpine_hut" || t.tourism === "wilderness_hut" || (t.amenity === "shelter" && t.shelter_type !== "public_transport")) return "refugio";
    if (t.amenity === "fire_station") return "bomberos";
    if (t.amenity === "police") return "policia";
    return null;
  }
  const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  async function descargarPOIs(b) {
    const bb = `(${b.getSouth().toFixed(5)},${b.getWest().toFixed(5)},${b.getNorth().toFixed(5)},${b.getEast().toFixed(5)})`;
    const q = `[out:json][timeout:60];(nwr["emergency"="defibrillator"]${bb};nwr["amenity"~"^(drinking_water|water_point|hospital|clinic|doctors|pharmacy|shelter|fire_station|police)$"]${bb};nwr["healthcare"="centre"]${bb};nwr["natural"="spring"]${bb};nwr["tourism"~"^(alpine_hut|wilderness_hut)$"]${bb};);out center tags;`;
    let ultimoError = null;
    for (const url of OVERPASS) {
      try {
        const r = await fetch(url, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" } });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json();
        const items = [];
        (j.elements || []).forEach((e) => {
          const t = e.tags || {}, k = tipoPOI(t);
          const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
          if (!k || lat == null) return;
          const extra = [t.opening_hours && `Horario: ${t.opening_hours}`, t.phone && `Tel.: ${t.phone}`, t["defibrillator:location"] && `Dónde: ${t["defibrillator:location"]}`, t.indoor === "yes" && "Dentro de un edificio", t.access === "private" && "Acceso privado"].filter(Boolean).join(" · ");
          items.push({ k, lat, lon, n: t.name || "", x: extra });
        });
        return items;
      } catch (e) { ultimoError = e; }
    }
    throw ultimoError || new Error("sin respuesta");
  }

  // ---------------------------------------------------------------- descarga de zonas
  const DESC = { activa: false, cancelar: false };
  async function descargarZona(capa, b, zmax, nombre, progreso) {
    const rs = rangos(b, Z_MIN_DESCARGA, zmax);
    const total = contar(rs);
    const cola = [];
    rs.forEach((r) => { for (let x = r.x0; x <= r.x1; x++) for (let y = r.y0; y <= r.y1; y++) cola.push([r.z, x, y]); });
    let hechas = 0, bytes = 0, fallos = 0, lote = [];
    DESC.activa = true; DESC.cancelar = false;
    const guardarLote = async () => { if (lote.length) { const l = lote; lote = []; await BD.ponerTeselas(l); } };
    async function trabajador() {
      while (cola.length && !DESC.cancelar) {
        const [z, x, y] = cola.shift();
        const k = `${capa}/${z}/${x}/${y}`;
        if (await BD.hay("teselas", k)) { hechas++; progreso(hechas, total, bytes, fallos); continue; }
        let blob = null;
        for (let i = 0; i < 3 && !blob && !DESC.cancelar; i++) {
          try { const r = await fetch(CAPAS[capa].url(z, x, y), { mode: "cors" }); if (r.ok) blob = await r.blob(); else await espera(600 * (i + 1)); }
          catch (e) { await espera(600 * (i + 1)); }
        }
        if (blob) { lote.push([k, blob]); bytes += blob.size; if (lote.length >= 30) await guardarLote(); } else fallos++;
        hechas++; progreso(hechas, total, bytes, fallos);
      }
    }
    try {
      await Promise.all([trabajador(), trabajador(), trabajador(), trabajador()]);
      await guardarLote();
    } finally { DESC.activa = false; }
    const zona = { id: Date.now().toString(36), nombre, capa, b, zmin: Z_MIN_DESCARGA, zmax, n: hechas - fallos, total, bytes, fallos, fecha: Date.now(), completa: !DESC.cancelar && !fallos };
    if (hechas - fallos > 0) await BD.put("zonas", zona);
    return zona;
  }
  async function borrarZona(z) {
    const otras = (await BD.todos("zonas")).filter((o) => o.id !== z.id && o.capa === z.capa);
    const cubre = (zz, x, y) => otras.some((o) => zz >= o.zmin && zz <= o.zmax && (() => { const r = rangos(o.b, zz, zz)[0]; return x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1; })());
    const claves = [];
    rangos(z.b, z.zmin, z.zmax).forEach((r) => { for (let x = r.x0; x <= r.x1; x++) for (let y = r.y0; y <= r.y1; y++) if (!cubre(r.z, x, y)) claves.push(`${z.capa}/${r.z}/${x}/${y}`); });
    for (let i = 0; i < claves.length; i += 500) await BD.borrarTeselas(claves.slice(i, i + 500));
    await BD.del("zonas", z.id);
  }

  // ---------------------------------------------------------------- vista
  function vistaMapaOffline(main) {
    if (!window.L) { main.innerHTML = `<h1>Mapa sin conexión</h1><p>No se ha podido cargar el visor de mapas.</p>`; return; }
    crearClaseCapa();
    const limpiar = [];
    window.SV_LIMPIAR = window.SV_LIMPIAR || [];
    window.SV_LIMPIAR.push(() => limpiar.forEach((f) => { try { f(); } catch (e) {} }));

    const vista = LS.get("mapa-vista", { lat: 37.4, lon: -4.8, z: 7, capa: "base" });
    const fam = telefonosFamilia();
    main.innerHTML = `
      <div class="miga"><a href="#/herramientas">Herramientas</a> › Mapa sin conexión</div>
      <h1>Mapa sin conexión</h1>
      <div class="mapa-barra">
        <select id="mo-capa" aria-label="Tipo de mapa">${Object.entries(CAPAS).map(([k, c]) => `<option value="${k}">${c.nombre}</option>`).join("")}</select>
        <button class="btn prim" id="mo-yo">📡 Dónde estoy</button>
        <button class="btn" id="mo-seguir" aria-pressed="false">🎯 Seguirme</button>
        <button class="btn" id="mo-marcar">📍 Marcar punto</button>
      </div>
      <div class="mapa-caja">
        <div id="mo-mapa" class="mapa-offline"></div>
        <div id="mo-cruz" class="mapa-cruz" hidden>＋</div>
      </div>
      <div id="mo-marcar-bar" class="mapa-marcar" hidden>
        <span>Mueve el mapa hasta que la cruz quede sobre el sitio.</span>
        <button class="btn prim" id="mo-marcar-ok">Guardar aquí</button>
        <button class="btn" id="mo-marcar-no">Cancelar</button>
      </div>
      <p class="desc" id="mo-estado"></p>

      <section class="herr">
        <h2>👪 Compartir mi ubicación</h2>
        <p class="desc">El SMS funciona con cobertura aunque no haya internet. Los teléfonos salen de tu <a href="#/plan-familiar">plan familiar</a>.</p>
        <div id="mo-pos-txt" class="desc">Pulsa «Dónde estoy» para obtener tu posición.</div>
        <div class="botonera">
          <button class="btn prim" id="mo-comp">📤 Compartir…</button>
          ${fam.length ? `<button class="btn" id="mo-sms-todos">💬 SMS a toda la familia</button>` : ""}
          <button class="btn" id="mo-wa">WhatsApp</button>
          <button class="btn" id="mo-copiar">📋 Copiar</button>
        </div>
        ${fam.length ? `<div class="botonera">${fam.map((m, i) => `<button class="btn" data-sms="${i}">SMS a ${esc(m.nombre)}</button>`).join("")}</div>` : `<p class="desc">Añade teléfonos en el plan familiar para enviar SMS con un toque.</p>`}
        <button class="btn" id="mo-recibida">📥 Añadir ubicación recibida</button>
        <p class="desc">Pega el mensaje que te envíen (con coordenadas o un enlace de mapa) y aparecerá en tu mapa aunque no tengas internet.</p>
      </section>

      <section class="herr">
        <h2>🥾 Rutas (track)</h2>
        <div id="mo-grab"></div>
        <ul class="lista-pins" id="mo-rutas"></ul>
        <div class="botonera">
          <label class="btn" style="cursor:pointer">📂 Abrir GPX recibido<input type="file" id="mo-gpx" accept=".gpx,application/gpx+xml,application/xml,text/xml" hidden></label>
          <button class="btn" id="mo-gpx-puntos">📤 Compartir mis puntos (GPX)</button>
        </div>
        <p class="desc" id="mo-aviso-grab"></p>
      </section>

      <section class="herr">
        <h2>❤️‍🩹 Desfibriladores, fuentes y hospitales</h2>
        <p class="desc">Descarga de OpenStreetMap (gratis) los desfibriladores, fuentes de agua potable, manantiales, hospitales, centros de salud, farmacias, refugios, bomberos y policía de la zona visible. Se quedan guardados para verlos sin conexión. Son datos de voluntarios: pueden faltar lugares o estar desactualizados.</p>
        <button class="btn prim" id="mo-poi">⬇️ Descargar lugares de la zona visible</button>
        <button class="btn" id="mo-poi-borrar">🗑️ Borrar lugares</button>
        <p class="desc" id="mo-poi-info"></p>
      </section>

      <section class="herr">
        <h2>⬇️ Descargar mapas para usar sin internet</h2>
        <p class="desc">Se descarga la zona que ves en pantalla, con el tipo de mapa elegido. Hazlo hoy con wifi: tu barrio y el de la familia a máximo detalle, y la provincia con menos detalle.</p>
        <div class="campos">
          <label>Detalle máximo
            <select id="mo-zmax">
              <option value="13">Comarca (carreteras)</option>
              <option value="15">Pueblo (calles principales)</option>
              <option value="16" selected>Barrio (todas las calles)</option>
              <option value="17">Calle (máximo detalle)</option>
            </select></label>
          <label>Nombre de la zona<input id="mo-nombre" maxlength="40" placeholder="Mi barrio, casa de los abuelos…"></label>
        </div>
        <p id="mo-calc" class="desc"></p>
        <button class="btn prim" id="mo-desc">⬇️ Descargar la zona visible</button>
        <div id="mo-prog" hidden><progress id="mo-barra" max="100" value="0"></progress> <span id="mo-prog-txt"></span> <button class="btn" id="mo-cancel">Cancelar</button></div>
        <ul class="lista-pins" id="mo-zonas"></ul>
        <p class="desc" id="mo-espacio"></p>
      </section>
      <p class="desc">Mapas del Instituto Geográfico Nacional, licencia CC BY 4.0 (ign.es). Lugares: © colaboradores de OpenStreetMap, licencia ODbL. Todo se guarda solo en este dispositivo.</p>`;

    // --- mapa
    const mapa = L.map("mo-mapa", { zoomControl: true, attributionControl: true, maxZoom: 19, minZoom: 5, worldCopyJump: false }).setView([vista.lat, vista.lon], vista.z);
    limpiar.push(() => mapa.remove());
    let capaAct = null;
    function ponerCapa(k) {
      if (capaAct) mapa.removeLayer(capaAct);
      capaAct = new CapaOffline("", { capa: k, maxNativeZoom: CAPAS[k].max, maxZoom: 19, attribution: ATRIB, crossOrigin: true });
      capaAct.on("tileunload", (e) => { if (e.tile._obj) URL.revokeObjectURL(e.tile._obj); });
      capaAct.addTo(mapa);
      vista.capa = k; LS.set("mapa-vista", vista);
      calcular();
    }
    $("#mo-capa").value = CAPAS[vista.capa] ? vista.capa : "base";
    $("#mo-capa").onchange = (e) => ponerCapa(e.target.value);
    mapa.on("moveend", () => { const c = mapa.getCenter(); Object.assign(vista, { lat: c.lat, lon: c.lng, z: mapa.getZoom() }); LS.set("mapa-vista", vista); calcular(); });
    setTimeout(() => mapa.invalidateSize(), 50);

    // --- puntos
    const capaPuntos = L.layerGroup().addTo(mapa);
    function pintarPuntos() {
      capaPuntos.clearLayers();
      LS.get("puntos", []).forEach((p, i) => {
        const m = L.marker([p.lat, p.lon], { icon: L.divIcon({ className: "pin-mapa", html: `<span>${TIPOS[p.tipo] || "📍"}</span>`, iconSize: [30, 30], iconAnchor: [15, 28] }), title: p.nombre }).addTo(capaPuntos);
        m.bindPopup(() => {
          const d = document.createElement("div");
          const yo = ultimaPos ? `<br>${fmtDist(distancia(ultimaPos, p))} · ${Math.round(rumbo(ultimaPos, p))}° ${card(rumbo(ultimaPos, p))}` : "";
          d.innerHTML = `<strong>${esc(p.nombre)}</strong><br><small>${c5(p.lat)}, ${c5(p.lon)}</small>${yo}<br>
            <button class="btn" data-a="guia">🧭 Guiarme</button> <button class="btn" data-a="comp">Compartir</button> <button class="btn" data-a="quitar">Quitar</button>`;
          d.querySelector('[data-a="guia"]').onclick = () => { location.hash = "#/brujula/" + i; };
          d.querySelector('[data-a="comp"]').onclick = () => compartirTexto(textoUbicacion(p, p.nombre), p.nombre);
          d.querySelector('[data-a="quitar"]').onclick = () => { if (!confirm(`¿Quitar «${p.nombre}»?`)) return; const ps = LS.get("puntos", []); ps.splice(i, 1); LS.set("puntos", ps); pintarPuntos(); };
          return d;
        });
      });
    }
    function nuevoPunto(lat, lon, nombreDef, tipoDef) {
      const nombre = prompt("Nombre del punto:", nombreDef || ""); if (!nombre) return;
      let tipo = tipoDef;
      if (!tipo) tipo = (prompt("Tipo (" + Object.keys(TIPOS).join(", ") + "):", "otro") || "otro").trim().toLowerCase();
      const ps = LS.get("puntos", []); ps.push({ nombre, lat, lon, tipo: TIPOS[tipo] ? tipo : "otro" }); LS.set("puntos", ps); pintarPuntos();
    }
    pintarPuntos();

    // --- lugares útiles guardados
    const capaPOI = L.layerGroup().addTo(mapa);
    async function pintarPOIs() {
      capaPOI.clearLayers();
      const lotes = await BD.todos("pois").catch(() => []);
      const vistos = new Set();
      lotes.forEach((l) => l.items.forEach((p) => {
        const clave = `${p.k}${p.lat.toFixed(5)}${p.lon.toFixed(5)}`;
        if (vistos.has(clave) || !POI[p.k]) return; vistos.add(clave);
        L.marker([p.lat, p.lon], { icon: L.divIcon({ className: "pin-poi", html: `<span>${POI[p.k].ico}</span>`, iconSize: [24, 24], iconAnchor: [12, 12] }), title: p.n || POI[p.k].nom })
          .bindPopup(() => {
            const d = document.createElement("div");
            const yo = ultimaPos ? `<br>${fmtDist(distancia(ultimaPos, p))} · ${Math.round(rumbo(ultimaPos, p))}° ${card(rumbo(ultimaPos, p))}` : "";
            d.innerHTML = `<strong>${POI[p.k].ico} ${esc(p.n || POI[p.k].nom)}</strong><br><small>${POI[p.k].nom}${p.x ? " · " + esc(p.x) : ""}</small>${yo}<br><button class="btn" data-a="guardar">⭐ Guardar en mis puntos</button>`;
            d.querySelector('[data-a="guardar"]').onclick = () => {
              const tipo = { dea: "salud", agua: "agua", manantial: "agua", hospital: "salud", salud: "salud", farmacia: "farmacia", refugio: "refugio" }[p.k] || "otro";
              const ps = LS.get("puntos", []); ps.push({ nombre: p.n || POI[p.k].nom, lat: p.lat, lon: p.lon, tipo }); LS.set("puntos", ps); pintarPuntos(); mapa.closePopup();
            };
            return d;
          }).addTo(capaPOI);
      }));
      const n = vistos.size;
      const el = $("#mo-poi-info"); if (el) el.textContent = n ? `${n} lugares guardados en este dispositivo (${lotes.length} zona${lotes.length > 1 ? "s" : ""}).` : "Aún no has descargado lugares.";
    }
    pintarPOIs();
    mapa.on("contextmenu", (e) => nuevoPunto(e.latlng.lat, e.latlng.lng));
    const modoMarcar = (si) => { $("#mo-cruz").hidden = !si; $("#mo-marcar-bar").hidden = !si; };
    $("#mo-marcar").onclick = () => modoMarcar(true);
    $("#mo-marcar-no").onclick = () => modoMarcar(false);
    $("#mo-marcar-ok").onclick = () => { const c = mapa.getCenter(); modoMarcar(false); nuevoPunto(c.lat, c.lng); };

    // --- mi ubicación
    let ultimaPos = LS.get("ultima-pos", null), marcaYo = null, circYo = null, seguir = null;
    function ponerYo(p, centrar) {
      ultimaPos = p; LS.set("ultima-pos", p);
      if (!marcaYo) {
        circYo = L.circle([p.lat, p.lon], { radius: p.acc || 10, className: "circ-yo", interactive: false }).addTo(mapa);
        marcaYo = L.circleMarker([p.lat, p.lon], { radius: 8, className: "punto-yo" }).addTo(mapa);
      } else { marcaYo.setLatLng([p.lat, p.lon]); circYo.setLatLng([p.lat, p.lon]).setRadius(p.acc || 10); }
      if (centrar) mapa.setView([p.lat, p.lon], Math.max(mapa.getZoom(), 16));
      $("#mo-pos-txt").innerHTML = `Tu posición: <strong>${c5(p.lat)}, ${c5(p.lon)}</strong> (±${Math.round(p.acc || 0)} m) · ${fmtHora(p.t)}`;
    }
    if (ultimaPos) $("#mo-pos-txt").innerHTML = `Última posición conocida: <strong>${c5(ultimaPos.lat)}, ${c5(ultimaPos.lon)}</strong> · ${fmtHora(ultimaPos.t)}. Pulsa «Dónde estoy» para actualizarla.`;
    const aPos = (pos) => ({ lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy, t: pos.timestamp });
    const errGPS = (e) => { $("#mo-estado").textContent = e.code === 1 ? "Sin permiso de ubicación. Actívalo en los ajustes del móvil." : "No se pudo obtener la posición. Sal al exterior y espera un poco."; };
    $("#mo-yo").onclick = () => {
      if (!navigator.geolocation) return errGPS({});
      $("#mo-estado").textContent = "Buscando satélites… (al aire libre tarda menos)";
      navigator.geolocation.getCurrentPosition((pos) => { $("#mo-estado").textContent = ""; ponerYo(aPos(pos), true); }, errGPS, { enableHighAccuracy: true, timeout: 30000, maximumAge: 5000 });
    };
    $("#mo-seguir").onclick = (e) => {
      if (seguir !== null) { navigator.geolocation.clearWatch(seguir); seguir = null; e.target.setAttribute("aria-pressed", "false"); e.target.classList.remove("prim"); return; }
      if (!navigator.geolocation) return errGPS({});
      seguir = navigator.geolocation.watchPosition((pos) => ponerYo(aPos(pos), true), errGPS, { enableHighAccuracy: true, maximumAge: 2000 });
      e.target.setAttribute("aria-pressed", "true"); e.target.classList.add("prim");
    };
    limpiar.push(() => { if (seguir !== null) navigator.geolocation.clearWatch(seguir); });

    // --- compartir ubicación
    const necesitoPos = () => { if (!ultimaPos) { alert("Primero pulsa «Dónde estoy»."); return null; } return ultimaPos; };
    $("#mo-comp").onclick = () => { const p = necesitoPos(); if (p) compartirTexto(textoUbicacion(p), "Mi ubicación"); };
    $("#mo-wa").onclick = () => { const p = necesitoPos(); if (p) location.href = "https://wa.me/?text=" + encodeURIComponent(textoUbicacion(p)); };
    $("#mo-copiar").onclick = async () => { const p = necesitoPos(); if (!p) return; try { await navigator.clipboard.writeText(textoUbicacion(p)); alert("Copiado."); } catch (e) { prompt("Copia este texto:", textoUbicacion(p)); } };
    const sms = (tels) => { const p = necesitoPos(); if (p) location.href = enlaceSMS(tels, textoUbicacion(p)); };
    const bt = $("#mo-sms-todos"); if (bt) bt.onclick = () => sms(fam.map((m) => m.tel));
    main.querySelectorAll("[data-sms]").forEach((b) => (b.onclick = () => sms([fam[+b.dataset.sms].tel])));
    $("#mo-recibida").onclick = () => {
      const t = prompt("Pega aquí el mensaje recibido (coordenadas o enlace de mapa):"); if (!t) return;
      const c = leerCoordenadas(t);
      if (!c) { alert("No encuentro coordenadas en ese texto."); return; }
      mapa.setView([c.lat, c.lon], Math.max(mapa.getZoom(), 15));
      nuevoPunto(c.lat, c.lon, "Ubicación de ", "familia");
    };

    // --- rutas
    const capaRuta = L.layerGroup().addTo(mapa);
    let lineaGrab = null;
    function dibujarRuta(pts, color, ajustar) {
      if (!pts.length) return null;
      const ll = pts.map((p) => [p.lat, p.lon]);
      const g = L.layerGroup([
        L.polyline(ll, { color, weight: 5, opacity: 0.85 }),
        L.circleMarker(ll[0], { radius: 6, color: "#1e8449", fillColor: "#2ecc71", fillOpacity: 1 }),
        L.circleMarker(ll[ll.length - 1], { radius: 6, color: "#922b21", fillColor: "#e74c3c", fillOpacity: 1 }),
      ]).addTo(capaRuta);
      if (ajustar) mapa.fitBounds(L.latLngBounds(ll).pad(0.15));
      return g;
    }
    function pintarGrab() {
      const box = $("#mo-grab");
      if (GRAB.activo) {
        const d = longitud(GRAB.puntos), t0 = (LS.get("ruta-actual", {}) || {}).inicio || Date.now();
        box.innerHTML = `<p><span class="rec">● Grabando</span> ${fmtDist(d)} · ${fmtDur(Date.now() - t0)} · ${GRAB.puntos.length} puntos</p>
          <button class="btn prim" id="mo-stop">⏹️ Terminar y guardar</button>`;
        $("#mo-stop").onclick = guardarGrab;
        if (lineaGrab) capaRuta.removeLayer(lineaGrab);
        lineaGrab = GRAB.puntos.length ? L.polyline(GRAB.puntos.map((p) => [p.lat, p.lon]), { color: "#c0392b", weight: 5 }).addTo(capaRuta) : null;
        const u = GRAB.puntos[GRAB.puntos.length - 1];
        if (u) ponerYo({ lat: u.lat, lon: u.lon, acc: u.acc, t: u.t }, false);
      } else {
        box.innerHTML = `<button class="btn prim" id="mo-start">⏺️ Grabar ruta</button>`;
        $("#mo-start").onclick = async () => { if (await GRAB.iniciar()) pintarGrab(); };
        if (lineaGrab) { capaRuta.removeLayer(lineaGrab); lineaGrab = null; }
      }
      $("#mo-aviso-grab").textContent = AND() && AND().trackIniciar
        ? "La ruta se sigue grabando con la pantalla apagada (verás una notificación). Gasta batería: llévala cargada."
        : "En el navegador la ruta solo se graba con esta app abierta y la pantalla encendida. La app de Android graba también con la pantalla apagada.";
    }
    async function guardarGrab() {
      const { pts, inicio } = GRAB.detener();
      if (pts.length < 2) { alert("La ruta tiene menos de dos puntos: no se guarda."); pintarGrab(); return; }
      const nombre = prompt("Nombre de la ruta:", "Ruta " + fmtHora(inicio)) || "Ruta " + fmtHora(inicio);
      const r = { id: Date.now().toString(36), nombre, fecha: inicio, puntos: pts, dist: longitud(pts), dur: (pts[pts.length - 1].t || Date.now()) - (pts[0].t || inicio), origen: "propia" };
      await BD.put("rutas", r);
      pintarGrab(); pintarRutas(); dibujarRuta(pts, "#2471a3", true);
    }
    const oyente = () => pintarGrab();
    GRAB.oyentes.add(oyente);
    limpiar.push(() => GRAB.oyentes.delete(oyente));
    pintarGrab();

    async function pintarRutas() {
      const rs = (await BD.todos("rutas")).sort((a, b) => b.fecha - a.fecha);
      const ul = $("#mo-rutas"); if (!ul) return;
      ul.innerHTML = rs.length ? rs.map((r) => `<li><span>${r.origen === "recibida" ? "📥" : "🥾"} <strong>${esc(r.nombre)}</strong><br><small>${fmtHora(r.fecha)} · ${fmtDist(r.dist)}${r.dur > 0 ? " · " + fmtDur(r.dur) : ""} · ${r.puntos.length} puntos</small></span>
        <span><button class="btn" data-ver="${esc(r.id)}">Ver</button> <button class="btn" data-comp="${esc(r.id)}">Compartir</button> <button class="btn" data-borrar="${esc(r.id)}" aria-label="Borrar">🗑️</button></span></li>`).join("")
        : `<li><span class="desc">Sin rutas guardadas.</span></li>`;
      ul.onclick = async (e) => {
        const b = e.target.closest("button"); if (!b) return;
        const r = rs.find((x) => x.id === (b.dataset.ver || b.dataset.comp || b.dataset.borrar)); if (!r) return;
        if (b.dataset.ver) { capaRuta.clearLayers(); lineaGrab = null; dibujarRuta(r.puntos, "#2471a3", true); window.scrollTo({ top: 0, behavior: "smooth" }); }
        else if (b.dataset.comp) {
          const ini = r.puntos[0], fin = r.puntos[r.puntos.length - 1];
          const resumen = `🥾 ${r.nombre}: ${fmtDist(r.dist)}${r.dur > 0 ? ", " + fmtDur(r.dur) : ""}. Inicio ${c5(ini.lat)}, ${c5(ini.lon)} · Final ${c5(fin.lat)}, ${c5(fin.lon)}. Ábrelo en la app Supervivencia («Abrir GPX recibido») o en cualquier app de mapas.`;
          compartirArchivo(r.nombre.replace(/[^\wÀ-ÿ -]/g, "").trim().replace(/\s+/g, "-") + ".gpx", gpxRuta(r), "application/gpx+xml", resumen);
        } else if (b.dataset.borrar) { if (!confirm(`¿Borrar la ruta «${r.nombre}»?`)) return; await BD.del("rutas", r.id); capaRuta.clearLayers(); pintarRutas(); }
      };
    }
    pintarRutas();
    $("#mo-gpx").onchange = async (e) => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      try {
        const { pts, wpts, nombre } = leerGPX(await f.text());
        if (pts.length >= 2) {
          const r = { id: Date.now().toString(36), nombre: nombre || f.name.replace(/\.gpx$/i, ""), fecha: pts[0].t || Date.now(), puntos: pts, dist: longitud(pts), dur: pts[0].t && pts[pts.length - 1].t ? pts[pts.length - 1].t - pts[0].t : 0, origen: "recibida" };
          await BD.put("rutas", r); pintarRutas(); capaRuta.clearLayers(); dibujarRuta(pts, "#8e44ad", true);
        }
        if (wpts.length && confirm(`El archivo trae ${wpts.length} puntos. ¿Añadirlos a tus puntos?`)) {
          const ps = LS.get("puntos", []); wpts.forEach((w) => ps.push({ nombre: w.nombre, lat: w.lat, lon: w.lon, tipo: TIPOS[w.tipo] ? w.tipo : "otro" })); LS.set("puntos", ps); pintarPuntos();
        }
        if (pts.length < 2 && !wpts.length) alert("El archivo no contiene rutas ni puntos.");
      } catch (err) { alert("No se pudo leer el archivo GPX."); }
    };
    $("#mo-gpx-puntos").onclick = () => {
      const ps = LS.get("puntos", []);
      if (!ps.length) { alert("No tienes puntos guardados."); return; }
      compartirArchivo("puntos-familia.gpx", gpxPuntos(ps), "application/gpx+xml", `📍 ${ps.length} puntos (encuentro, agua, salud…). Ábrelo en la app Supervivencia («Abrir GPX recibido»).`);
    };

    // --- descargas
    function limites() { const b = mapa.getBounds(); return { s: b.getSouth(), w: b.getWest(), n: b.getNorth(), e: b.getEast() }; }
    function calcular() {
      if (!$("#mo-calc")) return;
      const zmax = Math.min(+$("#mo-zmax").value, CAPAS[vista.capa].max);
      const n = contar(rangos(limites(), Z_MIN_DESCARGA, zmax));
      const mb = (n * CAPAS[vista.capa].kb) / 1024;
      $("#mo-calc").innerHTML = n > LIMITE_TESELAS
        ? `<span class="cad-mal">Zona demasiado grande para ese detalle (${n.toLocaleString("es-ES")} teselas; máximo ${LIMITE_TESELAS.toLocaleString("es-ES")}).</span> Acerca el mapa o baja el detalle.`
        : `Zona visible: ${n.toLocaleString("es-ES")} teselas, unos ${mb < 1 ? "menos de 1" : mb.toLocaleString("es-ES", { maximumFractionDigits: 0 })} MB de «${CAPAS[vista.capa].nombre}».`;
      $("#mo-desc").disabled = n > LIMITE_TESELAS || DESC.activa;
    }
    $("#mo-zmax").onchange = calcular;
    $("#mo-poi").onclick = async () => {
      if (!navigator.onLine) { alert("Necesitas conexión para descargar los lugares. Después se ven sin internet."); return; }
      const b = mapa.getBounds();
      if ((b.getNorth() - b.getSouth()) * (b.getEast() - b.getWest()) > 1.5) { alert("La zona es demasiado grande. Acerca el mapa a tu comarca o ciudad y vuelve a probar."); return; }
      const bt = $("#mo-poi"); bt.disabled = true; bt.textContent = "Descargando…";
      try {
        const items = await descargarPOIs(b);
        await BD.put("pois", { id: "p" + Date.now(), fecha: Date.now(), items });
        await pintarPOIs();
        alert(items.length ? `Guardados ${items.length} lugares de esta zona.` : "No hay lugares registrados en esta zona.");
      } catch (e) { alert("No se pudo descargar ahora (el servicio gratuito puede estar saturado). Prueba en unos minutos."); }
      bt.disabled = false; bt.textContent = "⬇️ Descargar lugares de la zona visible";
    };
    $("#mo-poi-borrar").onclick = async () => {
      if (!confirm("¿Borrar todos los lugares descargados?")) return;
      const ls = await BD.todos("pois").catch(() => []);
      for (const l of ls) await BD.del("pois", l.id);
      pintarPOIs();
    };
    $("#mo-desc").onclick = async () => {
      if (!navigator.onLine) { alert("Necesitas conexión para descargar."); return; }
      const zmax = Math.min(+$("#mo-zmax").value, CAPAS[vista.capa].max);
      const nombre = $("#mo-nombre").value.trim() || `${CAPAS[vista.capa].nombre} · ${new Date().toLocaleDateString("es-ES")}`;
      if (navigator.storage && navigator.storage.persist) { try { await navigator.storage.persist(); } catch (e) {} }
      $("#mo-prog").hidden = false; $("#mo-desc").disabled = true;
      const z = await descargarZona(vista.capa, limites(), zmax, nombre, (h, t, by, f) => {
        if (!$("#mo-barra")) return;
        $("#mo-barra").value = Math.round((h / t) * 100);
        $("#mo-prog-txt").textContent = `${h}/${t} · ${fmtMB(by)}${f ? ` · ${f} fallos` : ""}`;
      });
      if (!$("#mo-prog")) return;
      $("#mo-prog").hidden = true; calcular();
      alert(DESC.cancelar ? "Descarga cancelada. Lo descargado se ha guardado." : z.fallos ? `Descargada con ${z.fallos} teselas fallidas. Repite la descarga para completarla.` : `Zona «${nombre}» lista para usar sin conexión.`);
      capaAct.redraw(); pintarZonas();
    };
    $("#mo-cancel").onclick = () => { DESC.cancelar = true; };
    limpiar.push(() => { DESC.cancelar = true; });
    async function pintarZonas() {
      const zs = (await BD.todos("zonas")).sort((a, b) => b.fecha - a.fecha);
      const ul = $("#mo-zonas"); if (!ul) return;
      ul.innerHTML = zs.length ? zs.map((z) => `<li><span>🗺️ <strong>${esc(z.nombre)}</strong><br><small>${CAPAS[z.capa] ? CAPAS[z.capa].nombre : z.capa} · ${z.n.toLocaleString("es-ES")} teselas · ${fmtMB(z.bytes)} · ${new Date(z.fecha).toLocaleDateString("es-ES")}${z.completa ? "" : " · incompleta"}</small></span>
        <span><button class="btn" data-zver="${esc(z.id)}">Ver</button> <button class="btn" data-zbor="${esc(z.id)}" aria-label="Borrar">🗑️</button></span></li>`).join("")
        : `<li><span class="desc">Aún no has descargado ninguna zona.</span></li>`;
      ul.onclick = async (e) => {
        const b = e.target.closest("button"); if (!b) return;
        const z = zs.find((x) => x.id === (b.dataset.zver || b.dataset.zbor)); if (!z) return;
        if (b.dataset.zver) { $("#mo-capa").value = z.capa; ponerCapa(z.capa); mapa.fitBounds([[z.b.s, z.b.w], [z.b.n, z.b.e]]); window.scrollTo({ top: 0, behavior: "smooth" }); }
        else { if (!confirm(`¿Borrar la zona «${z.nombre}»? Liberará unos ${fmtMB(z.bytes)}.`)) return; await borrarZona(z); pintarZonas(); capaAct.redraw(); }
      };
      if (navigator.storage && navigator.storage.estimate) {
        try { const est = await navigator.storage.estimate(); const p = $("#mo-espacio"); if (p) p.textContent = `Espacio usado por la app: ${fmtMB(est.usage || 0)} de ${fmtMB(est.quota || 0)} disponibles.`; } catch (e) {}
      }
    }
    pintarZonas();
    ponerCapa($("#mo-capa").value);
  }

  // ---------------------------------------------------------------- registro
  window.SV_VISTAS = Object.assign(window.SV_VISTAS || {}, {
    "mapa-offline": { titulo: "Mapa sin conexión", fn: (main) => vistaMapaOffline(main) },
  });
  window.SV_MAPA = { leerCoordenadas, leerGPX, gpxRuta, textoUbicacion, GRAB, distancia, rumbo, card, fmtDist };
  try { GRAB.retomar(); } catch (e) {}
  pintarInsignia();
})();

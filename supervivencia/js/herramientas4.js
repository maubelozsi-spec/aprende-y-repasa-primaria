// Vistas extra (ronda 5): Pedir ayuda (112 + posición dictable + «¿Estás a salvo?») ·
// Luz, silbato y Morse · Brújula y «Volver al punto» · Ayuda para RCP · Días que aguanta tu casa ·
// Mi preparación por niveles · Mis documentos · Tarjetas «Si me pierdo» y ficha médica con QR.
// Todo funciona sin conexión y se guarda solo en el dispositivo.
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("sv:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("sv:" + k, JSON.stringify(v)); } catch (e) {} },
  };
  window.SV_LIMPIAR = window.SV_LIMPIAR || [];
  const AND = () => window.Android || null;
  const DIA = 86400000;
  const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const diasHasta = (f) => (f ? Math.round((new Date(f + "T00:00:00") - hoy()) / DIA) : null);
  const fmtF = (f) => (f ? new Date(f + "T00:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }) : "sin fecha");
  const hora = (t) => new Date(t).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  // ---------------------------------------------------------------- voz
  // En el navegador usa la síntesis de voz del sistema; en la app Android, el motor de voz del móvil.
  // Funciona sin internet si el móvil tiene instalada la voz en español.
  function hablar(texto) {
    const A = AND();
    if (A && A.hablar) { A.hablar(texto); return true; }
    if (!("speechSynthesis" in window)) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = "es-ES"; u.rate = 0.95;
    const v = speechSynthesis.getVoices().find((x) => /^es(-|_)ES/i.test(x.lang)) || speechSynthesis.getVoices().find((x) => /^es/i.test(x.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
    return true;
  }
  function callar() {
    const A = AND();
    if (A && A.callar) A.callar();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }
  window.SV_HABLAR = hablar;
  window.SV_CALLAR = callar;
  window.SV_LIMPIAR.push(callar);

  // ---------------------------------------------------------------- sonido
  let ctxAudio = null;
  const audio = () => { if (!ctxAudio) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctxAudio = new C(); } if (ctxAudio && ctxAudio.state === "suspended") ctxAudio.resume(); return ctxAudio; };
  // Tono durante ms (programado en el reloj de audio, preciso)
  function tono(frec, ms, vol = 0.9, cuando = 0, forma = "square") {
    const c = audio(); if (!c) return;
    const t0 = c.currentTime + cuando / 1000;
    const o = c.createOscillator(), g = c.createGain();
    o.type = forma; o.frequency.value = frec;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    g.gain.setValueAtTime(vol, t0 + ms / 1000 - 0.01);
    g.gain.linearRampToValueAtTime(0, t0 + ms / 1000);
    o.connect(g).connect(c.destination);
    o.start(t0); o.stop(t0 + ms / 1000 + 0.02);
  }

  // ---------------------------------------------------------------- posición
  function posicion(ms = 20000) {
    return new Promise((ok) => {
      if (!navigator.geolocation) { ok(LS.get("ultima-pos", null)); return; }
      navigator.geolocation.getCurrentPosition(
        (p) => { const r = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, t: p.timestamp }; LS.set("ultima-pos", r); ok(r); },
        () => ok(LS.get("ultima-pos", null)),
        { enableHighAccuracy: true, timeout: ms, maximumAge: 15000 });
    });
  }
  const c5 = (n) => Number(n).toFixed(5);
  const DIG = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"];
  // «37,38910» → «tres siete, coma, tres ocho nueve uno cero»
  const deletrear = (n) => Math.abs(n).toFixed(5).replace(".", ",").split("").map((c) => (c === "," ? "coma" : DIG[+c])).join(" ");
  const textoPos = (p) => `Latitud ${deletrear(p.lat)} ${p.lat >= 0 ? "Norte" : "Sur"}. Longitud ${deletrear(p.lon)} ${p.lon >= 0 ? "Este" : "Oeste"}.`;
  const familia = () => (LS.get("planfam", {}).miembros || []).filter((m) => m.tel && m.tel.replace(/\D/g, "").length >= 6).map((m) => ({ nombre: m.nombre || "Sin nombre", tel: m.tel.replace(/[^\d+]/g, "") }));
  const enlaceSMS = (tels, cuerpo) => `sms:${tels.join(",")}?body=${encodeURIComponent(cuerpo)}`;

  // ================================================================ Pedir ayuda
  function vistaAyuda(main) {
    const fam = familia();
    const pf = LS.get("planfam", {});
    main.innerHTML = `
      <div class="miga"><a href="#/">Inicio</a> › Pedir ayuda</div>
      <h1>Pedir ayuda</h1>
      <a class="llamar" href="tel:112">📞 Llamar al 112</a>
      <p class="desc">Al llamar al 112 desde un móvil Android o iPhone con la ubicación activada, el teléfono envía tu posición automáticamente (sistema AML). Aun así, ten tu posición preparada por si te la piden.</p>

      <section class="herr">
        <h2>📍 Mi posición para dictarla</h2>
        <div id="ay-pos" class="pos-grande">Buscando tu posición con el GPS…</div>
        <div class="botonera">
          <button class="btn" id="ay-otra">🔄 Actualizar</button>
          <button class="btn" id="ay-voz">🔊 Leer en voz alta</button>
          <a class="btn" href="#/mapa-offline">🗺️ Ver en el mapa</a>
        </div>
        <p class="desc">Dicta primero la latitud y después la longitud, cifra a cifra. Si sabes la dirección o un punto conocido (gasolinera, kilómetro de la carretera, nombre de la senda), dilo también.</p>
      </section>

      <section class="herr">
        <h2>👪 ¿Estás a salvo? Avisa a tu familia</h2>
        ${fam.length ? `<p class="desc">Se abre un SMS ya escrito, con tu posición, para: ${fam.map((m) => esc(m.nombre)).join(", ")}. El SMS funciona sin internet si hay cobertura.</p>
        <div class="botonera">
          <button class="btn bien" id="ay-bien">✅ Estoy bien</button>
          <button class="btn mal" id="ay-mal">🆘 Necesito ayuda</button>
        </div>` : `<p class="desc">Añade los teléfonos de la familia en <a href="#/plan-familiar">Mi plan familiar</a> para avisar a todos con un toque.</p>`}
        ${pf.contactoExterior ? `<p class="desc">Contacto fuera de la localidad: <strong>${esc(pf.contactoExterior)}</strong></p>` : ""}
        ${pf.encuentro1 || pf.encuentro2 ? `<p class="desc">Puntos de encuentro: ${[pf.encuentro1, pf.encuentro2].filter(Boolean).map(esc).join(" · ")}</p>` : ""}
      </section>

      <section class="herr">
        <h2>🤟 Si no puedes hablar</h2>
        <ul>
          <li>En España el 112 no recibe SMS de cualquier número. Las personas sordas o con discapacidad auditiva o del habla pueden darse de alta en el servicio accesible del 112 de su comunidad.</li>
          <li><strong>AlertCops</strong>, la app gratuita del Ministerio del Interior, tiene un botón SOS que envía tu posición a la Policía o la Guardia Civil y un acceso para personas sordas. Necesita datos o wifi, e instalarla antes.</li>
          <li>Si llamas y no puedes hablar, no cuelgues: deja la línea abierta para que te localicen y oigan lo que pasa.</li>
        </ul>
      </section>

      <section class="herr">
        <h2>✈️ De viaje</h2>
        <table class="tabla"><thead><tr><th>País</th><th>Emergencias</th></tr></thead><tbody>
          <tr><td>Unión Europea, Andorra, Suiza, Noruega</td><td><a href="tel:112">112</a></td></tr>
          <tr><td>Reino Unido y Gibraltar</td><td><a href="tel:999">999</a> o <a href="tel:112">112</a></td></tr>
          <tr><td>Marruecos</td><td>Policía <a href="tel:19">19</a> (ciudades) · Gendarmería <a href="tel:177">177</a> (zonas rurales) · Bomberos y ambulancia <a href="tel:15">15</a></td></tr>
          <tr><td>Estados Unidos, Canadá, México</td><td><a href="tel:911">911</a></td></tr>
        </tbody></table>
        <p class="desc">Fuera de España, el consulado español también atiende emergencias de españoles. Consulta antes de viajar la ficha del país en exteriores.gob.es.</p>
      </section>`;

    let pos = null;
    const pintar = (p) => {
      pos = p;
      $("#ay-pos").innerHTML = p
        ? `<div><span class="et">Latitud</span> <strong>${c5(Math.abs(p.lat)).replace(".", ",")} ${p.lat >= 0 ? "N" : "S"}</strong></div>
           <div><span class="et">Longitud</span> <strong>${c5(Math.abs(p.lon)).replace(".", ",")} ${p.lon >= 0 ? "E" : "O (oeste)"}</strong></div>
           <small>Precisión ±${Math.round(p.acc || 0)} m · ${new Date(p.t || Date.now()).toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}${Date.now() - (p.t || 0) > 600000 ? " · <strong>posición antigua</strong>" : ""}</small>`
        : `No se pudo obtener la posición. Activa la ubicación del móvil y sal a un sitio despejado.`;
    };
    const buscar = async () => { $("#ay-pos").textContent = "Buscando tu posición con el GPS…"; pintar(await posicion()); };
    buscar();
    $("#ay-otra").onclick = buscar;
    $("#ay-voz").onclick = () => { if (!pos) { alert("Aún no hay posición."); return; } if (!hablar(textoPos(pos))) alert("Este dispositivo no tiene voz disponible."); };
    const avisar = async (bien) => {
      const p = pos || (await posicion(10000));
      const t = (bien ? "✅ Estoy bien." : "🆘 Necesito ayuda.") + (p ? `\n${window.SV_MAPA ? window.SV_MAPA.textoUbicacion(p) : `Coordenadas: ${c5(p.lat)}, ${c5(p.lon)}`}` : "\n(Sin posición GPS)");
      location.href = enlaceSMS(fam.map((m) => m.tel), t);
    };
    if (fam.length) { $("#ay-bien").onclick = () => avisar(true); $("#ay-mal").onclick = () => avisar(false); }
  }

  // ================================================================ Luz, silbato y Morse
  const MORSE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", Ñ: "--.--", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----." };
  const sinTilde = (s) => s.toUpperCase().replace(/[ÁÀÄ]/g, "A").replace(/[ÉÈË]/g, "E").replace(/[ÍÌÏ]/g, "I").replace(/[ÓÒÖ]/g, "O").replace(/[ÚÙÜ]/g, "U");
  const aMorse = (txt) => sinTilde(txt).split(/\s+/).filter(Boolean).map((w) => w.split("").map((c) => MORSE[c]).filter(Boolean).join(" ")).join(" / ");
  // Secuencia [encendido, unidades] con los tiempos estándar (punto 1, raya 3, entre letras 3, entre palabras 7)
  function secuencia(txt) {
    const seq = [];
    sinTilde(txt).split(/\s+/).filter(Boolean).forEach((w, wi) => {
      if (wi) seq.push([false, 7]);
      w.split("").filter((c) => MORSE[c]).forEach((c, ci) => {
        if (ci) seq.push([false, 3]);
        MORSE[c].split("").forEach((s, si) => { if (si) seq.push([false, 1]); seq.push([true, s === "." ? 1 : 3]); });
      });
    });
    return seq;
  }

  // Linterna real (flash): app Android → puente nativo; Chrome Android → cámara con «torch»
  const FLASH = {
    pista: null,
    async poner(si) {
      const A = AND();
      if (A && A.linterna) return A.linterna(!!si);
      try {
        if (!this.pista) {
          if (!si) return true;
          const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
          this.pista = s.getVideoTracks()[0];
          const cap = this.pista.getCapabilities ? this.pista.getCapabilities() : {};
          if (!cap.torch) { this.soltar(); return false; }
        }
        await this.pista.applyConstraints({ advanced: [{ torch: !!si }] });
        return true;
      } catch (e) { this.soltar(); return false; }
    },
    soltar() { try { this.pista && this.pista.stop(); } catch (e) {} this.pista = null; const A = AND(); if (A && A.linterna) A.linterna(false); },
  };

  function vistaSenales(main) {
    main.innerHTML = `
      <div class="miga"><a href="#/herramientas">Herramientas</a> › Luz, silbato y Morse</div>
      <h1>Luz, silbato y Morse</h1>
      <div id="sv-pantalla" class="luz-pantalla" hidden><span>Toca para apagar</span></div>

      <section class="herr">
        <h2>🔦 Linterna del móvil</h2>
        <p class="desc">Usa el flash de la cámara. Si tu navegador no lo permite, usa la pantalla en blanco.</p>
        <div class="botonera">
          <button class="btn prim" id="s-flash">Encender flash</button>
          <button class="btn" id="s-blanca">⬜ Pantalla blanca</button>
          <button class="btn" id="s-roja">🟥 Luz roja (noche)</button>
        </div>
        <p class="desc">La luz roja tenue no te deslumbra: mantienes la vista adaptada a la oscuridad y gastas menos batería.</p>
      </section>

      <section class="herr">
        <h2>📢 Silbato</h2>
        <div class="botonera">
          <button class="btn prim" id="s-pito">Mantén pulsado para pitar</button>
          <button class="btn" id="s-pito-sos">Señal de socorro (3 pitidos y pausa)</button>
        </div>
        <p class="desc">El altavoz del móvil se oye a unas decenas de metros; un silbato de verdad, mucho más lejos y sin gastar batería. Lleva uno en la mochila. Tres pitidos repetidos significan socorro.</p>
      </section>

      <section class="herr">
        <h2>·−· Morse</h2>
        <label class="campo-ancho">Mensaje<input id="s-txt" value="SOS" maxlength="60"></label>
        <p class="morse" id="s-cod"></p>
        <div class="botonera">
          <button class="btn prim" id="s-m-luz">Emitir con luz</button>
          <button class="btn" id="s-m-son">Emitir con sonido</button>
          <button class="btn" id="s-m-stop">Parar</button>
        </div>
        <details><summary>Tabla Morse</summary>
          <div class="tabla-morse">${Object.entries(MORSE).map(([k, v]) => `<span><b>${k}</b> ${v.replace(/\./g, "·").replace(/-/g, "−")}</span>`).join("")}</div>
        </details>
      </section>

      <section class="herr">
        <h2>🔋 Batería</h2>
        <div id="s-bat" class="desc">No disponible en este navegador.</div>
        <ul class="desc">
          <li>Activa el ahorro de energía y baja el brillo.</li>
          <li>Modo avión cuando no esperes llamadas: el móvil gasta mucho buscando cobertura. Para recibir avisos, enciéndelo a horas fijas.</li>
          <li>Cierra apps; el GPS, la linterna y la pantalla son lo que más gasta.</li>
          <li>En frío, guarda el móvil y la batería externa pegados al cuerpo.</li>
        </ul>
      </section>`;

    const pant = $("#sv-pantalla");
    let flashOn = false, timer = null, wake = null, sonando = null;
    const parar = () => {
      clearTimeout(timer); timer = null;
      pant.hidden = true; pant.className = "luz-pantalla";
      try { wake && wake.release(); } catch (e) {} wake = null;
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      if (flashOn) { FLASH.poner(false); flashOn = false; $("#s-flash").textContent = "Encender flash"; }
      clearInterval(sonando); sonando = null;
    };
    window.SV_LIMPIAR.push(() => { parar(); FLASH.soltar(); });
    const pantalla = async (clase) => {
      pant.hidden = false; pant.className = "luz-pantalla " + clase;
      pant.requestFullscreen?.().catch(() => {});
      try { wake = await navigator.wakeLock?.request("screen"); } catch (e) {}
    };
    pant.onclick = parar;
    $("#s-blanca").onclick = () => pantalla("blanca");
    $("#s-roja").onclick = () => pantalla("roja");
    $("#s-flash").onclick = async () => {
      if (flashOn) { await FLASH.poner(false); flashOn = false; $("#s-flash").textContent = "Encender flash"; return; }
      if (await FLASH.poner(true)) { flashOn = true; $("#s-flash").textContent = "Apagar flash"; }
      else { alert("Este navegador no deja usar el flash. Se enciende la pantalla en blanco."); pantalla("blanca"); }
    };

    // Silbato: 3150 Hz, cerca de la frecuencia de un silbato de emergencia
    let pitando = null;
    const empezarPito = (e) => {
      e.preventDefault();
      const c = audio(); if (!c) return;
      const o = c.createOscillator(), g = c.createGain();
      o.type = "square"; o.frequency.value = 3150; g.gain.value = 0.9;
      o.connect(g).connect(c.destination); o.start();
      pitando = o;
    };
    const acabarPito = () => { if (pitando) { try { pitando.stop(); } catch (e) {} pitando = null; } };
    const bp = $("#s-pito");
    bp.addEventListener("pointerdown", empezarPito);
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => bp.addEventListener(ev, acabarPito));
    $("#s-pito-sos").onclick = () => {
      if (sonando) { parar(); $("#s-pito-sos").textContent = "Señal de socorro (3 pitidos y pausa)"; return; }
      const ciclo = () => { for (let i = 0; i < 3; i++) tono(3150, 900, 0.9, i * 1400); };
      ciclo(); sonando = setInterval(ciclo, 12000);
      $("#s-pito-sos").textContent = "Parar la señal";
    };

    // Morse
    const cod = () => { $("#s-cod").textContent = aMorse($("#s-txt").value).replace(/\./g, "·").replace(/-/g, "−") || "—"; };
    $("#s-txt").oninput = cod; cod();
    const emitir = async (modo) => {
      parar();
      const seq = secuencia($("#s-txt").value);
      if (!seq.length) return;
      seq.push([false, 7]);
      const u = 240; // ms por unidad (≈ 5 palabras por minuto, legible a simple vista)
      let usarFlash = false;
      if (modo === "luz") {
        usarFlash = await FLASH.poner(false).then(() => FLASH.poner(true)).catch(() => false);
        if (usarFlash) { flashOn = true; await FLASH.poner(false); } else pantalla("blanca");
      }
      let i = 0;
      const paso = async () => {
        const [on, n] = seq[i];
        if (modo === "son") { if (on) tono(700, n * u, 0.7, 0, "sine"); }
        else if (usarFlash) FLASH.poner(on);
        else { if (pant.hidden) return; pant.classList.toggle("negro", !on); }
        i = (i + 1) % seq.length;
        timer = setTimeout(paso, n * u);
      };
      paso();
    };
    $("#s-m-luz").onclick = () => emitir("luz");
    $("#s-m-son").onclick = () => emitir("son");
    $("#s-m-stop").onclick = parar;

    // Batería
    if (navigator.getBattery) {
      navigator.getBattery().then((b) => {
        const pintar = () => {
          const pc = Math.round(b.level * 100);
          const resto = !b.charging && isFinite(b.dischargingTime) && b.dischargingTime > 0 ? ` · quedan unas ${Math.round(b.dischargingTime / 3600)} h al ritmo actual` : "";
          $("#s-bat").innerHTML = `<strong>${pc} %</strong>${b.charging ? " · cargando" : resto}${pc <= 20 && !b.charging ? " · <strong>batería baja: activa el ahorro</strong>" : ""}`;
        };
        pintar(); b.onlevelchange = pintar; b.onchargingchange = pintar;
      }).catch(() => {});
    }
  }

  // ================================================================ Brújula y volver al punto
  function vistaBrujula(main, arg) {
    const M = window.SV_MAPA || {};
    const puntos = LS.get("puntos", []);
    let destino = arg !== undefined && arg !== "" && puntos[+arg] ? puntos[+arg] : null;
    main.innerHTML = `
      <div class="miga"><a href="#/herramientas">Herramientas</a> › Brújula</div>
      <h1>Brújula y volver al punto</h1>
      <div class="brujula">
        <div class="rosa" id="b-rosa"><span class="n">N</span><span class="e">E</span><span class="s">S</span><span class="o">O</span></div>
        <div class="flecha" id="b-flecha" hidden>➤</div>
        <div class="aguja-fija">▲</div>
      </div>
      <p class="rumbo-grande" id="b-rumbo">—</p>
      <p class="desc" id="b-estado">Sujeta el móvil plano, lejos de objetos metálicos e imanes.</p>
      <button class="btn" id="b-permiso" hidden>Activar la brújula</button>

      <section class="herr">
        <h2>🎯 Volver al punto</h2>
        <div id="b-dest" class="desc"></div>
        <div class="botonera">
          <button class="btn prim" id="b-aqui">📍 Guardar este sitio (coche, campamento…)</button>
        </div>
        <label class="campo-ancho">Ir a uno de mis puntos
          <select id="b-sel"><option value="">— Elige —</option>${puntos.map((p, i) => `<option value="${i}">${esc(p.nombre)}</option>`).join("")}</select></label>
        <p class="desc">La flecha apunta al destino en línea recta: no conoce caminos, ríos ni barrancos. Úsala para orientarte y sigue sendas seguras. La brújula del móvil puede desviarse; si notas que falla, haz un ocho con el móvil en el aire para calibrarla.</p>
      </section>`;
    if (destino) $("#b-sel").value = arg;

    let rumboDisp = null, yo = null, watch = null, intNativo = null, ultimoEvento = 0;
    const card = (g) => ["N", "NE", "E", "SE", "S", "SO", "O", "NO"][Math.round(((g % 360) + 360) % 360 / 45) % 8];
    function pintar() {
      if (rumboDisp != null) {
        $("#b-rosa").style.transform = `rotate(${-rumboDisp}deg)`;
        $("#b-rumbo").textContent = `${Math.round(rumboDisp)}° ${card(rumboDisp)}`;
      }
      if (destino && yo && M.distancia) {
        const d = M.distancia(yo, destino), r = M.rumbo(yo, destino);
        $("#b-dest").innerHTML = `Destino: <strong>${esc(destino.nombre)}</strong> · <strong>${M.fmtDist(d)}</strong> en dirección ${Math.round(r)}° ${card(r)}${yo.acc ? ` · GPS ±${Math.round(yo.acc)} m` : ""}${d < Math.max(15, yo.acc || 0) ? "<br><strong>🎉 Has llegado (o estás muy cerca).</strong>" : ""}`;
        const f = $("#b-flecha"); f.hidden = false;
        f.style.transform = `rotate(${(rumboDisp != null ? r - rumboDisp : r) - 90}deg)`;
      } else if (destino) {
        $("#b-dest").innerHTML = `Destino: <strong>${esc(destino.nombre)}</strong>. Esperando al GPS…`;
      } else {
        $("#b-dest").textContent = "Elige un destino o guarda el sitio donde estás para poder volver.";
        $("#b-flecha").hidden = true;
      }
    }
    const suavizar = (nuevo) => {
      if (rumboDisp == null) return nuevo;
      let d = ((nuevo - rumboDisp + 540) % 360) - 180;
      return (rumboDisp + d * 0.3 + 360) % 360;
    };
    const alOrientar = (e) => {
      let h = null;
      if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading;
      else if (e.absolute && e.alpha != null) h = 360 - e.alpha;
      if (h == null) return;
      // Corrige por la orientación de la pantalla
      const ang = (screen.orientation && screen.orientation.angle) || 0;
      h = (h + ang + 360) % 360;
      ultimoEvento = Date.now();
      rumboDisp = suavizar(h); pintar();
    };
    const evAbs = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    const iniciar = () => {
      window.addEventListener(evAbs, alOrientar);
      const A = AND();
      if (A && A.brujulaIniciar && A.brujulaIniciar()) {
        intNativo = setInterval(() => {
          if (Date.now() - ultimoEvento < 1500) return; // ya llegan datos del navegador
          const r = Number(A.brujulaRumbo());
          if (r >= 0) { rumboDisp = suavizar(r); pintar(); }
        }, 200);
      }
      setTimeout(() => {
        if (rumboDisp != null) return;
        const pedir = typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function";
        if (pedir) {
          // iPhone/iPad: hay que pedir permiso con un toque
          const b = $("#b-permiso"); b.hidden = false;
          b.onclick = () => DeviceOrientationEvent.requestPermission().then((r) => { if (r === "granted") b.hidden = true; }).catch(() => {});
        }
        $("#b-estado").textContent = (pedir ? "Si no se mueve, pulsa «Activar la brújula». " : "") + "Si este dispositivo no da el rumbo (no tiene brújula o el navegador no la deja usar), la distancia y la dirección en grados al destino sí funcionan: oriéntate con el sol o una brújula de verdad.";
      }, 2500);
    };
    iniciar();
    if (navigator.geolocation) {
      watch = navigator.geolocation.watchPosition((p) => { yo = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, t: p.timestamp }; LS.set("ultima-pos", yo); pintar(); }, () => {}, { enableHighAccuracy: true, maximumAge: 3000, timeout: 30000 });
    }
    window.SV_LIMPIAR.push(() => {
      window.removeEventListener(evAbs, alOrientar);
      clearInterval(intNativo);
      const A = AND(); if (A && A.brujulaDetener) A.brujulaDetener();
      if (watch !== null) navigator.geolocation.clearWatch(watch);
    });
    $("#b-sel").onchange = (e) => { destino = e.target.value === "" ? null : LS.get("puntos", [])[+e.target.value]; pintar(); };
    $("#b-aqui").onclick = async () => {
      const p = yo || (await posicion());
      if (!p) { alert("No hay posición GPS todavía."); return; }
      const nombre = prompt("Nombre de este sitio:", "Mi coche") || "Volver aquí";
      const ps = LS.get("puntos", []); ps.push({ nombre, lat: p.lat, lon: p.lon, tipo: "casa" }); LS.set("puntos", ps);
      const sel = $("#b-sel"); sel.insertAdjacentHTML("beforeend", `<option value="${ps.length - 1}">${esc(nombre)}</option>`);
      alert(`Guardado «${nombre}». Cuando quieras volver, elígelo como destino.`);
    };
    pintar();
  }

  // ================================================================ Ayuda para RCP
  function vistaRCP(main) {
    main.innerHTML = `
      <div class="miga"><a href="#/urgencia">¿Qué hago ahora?</a> › Ayuda para RCP</div>
      <h1>Ayuda para RCP</h1>
      <a class="llamar" href="tel:112">📞 Llamar al 112 (pon el altavoz)</a>
      <ol class="pasos urg-pasos">
        <li>No responde y no respira con normalidad → llama al 112 y pide un desfibrilador (DEA).</li>
        <li>Talón de la mano en el centro del pecho, la otra encima, brazos rectos.</li>
        <li>Comprime 5–6 cm al ritmo del pitido (100–120 por minuto) y deja que el pecho vuelva arriba.</li>
        <li>Si sabes y quieres: 30 compresiones y 2 insuflaciones. Si no, solo compresiones, sin parar.</li>
        <li>En cuanto llegue el DEA, enciéndelo y haz lo que diga. No pares hasta que llegue ayuda o respire.</li>
      </ol>
      <div class="rcp-panel">
        <div class="rcp-latido" id="r-lat">❤️</div>
        <div class="rcp-cuenta" id="r-cuenta">—</div>
        <div class="rcp-tiempo" id="r-tiempo">00:00</div>
      </div>
      <div class="botonera">
        <button class="btn prim" id="r-ini">▶️ Empezar</button>
        <label class="btn"><input type="checkbox" id="r-302"> 30:2 (con insuflaciones)</label>
        <label class="btn"><input type="checkbox" id="r-voz" checked> Voz</label>
      </div>
      <h2>Registro para los sanitarios</h2>
      <div class="botonera">
        <button class="btn" data-ev="Llega el DEA y se conecta">DEA conectado</button>
        <button class="btn" data-ev="Descarga del DEA">⚡ Descarga</button>
        <button class="btn" data-ev="Cambio de reanimador">Cambio de reanimador</button>
        <button class="btn" data-ev="Respira o se mueve">Respira o se mueve</button>
        <button class="btn" data-ev="Llegan los sanitarios">Llegan los sanitarios</button>
      </div>
      <ol class="registro" id="r-reg"></ol>
      <button class="btn" id="r-comp">📤 Compartir registro</button>
      <p class="desc">Niños y bebés: si sabes hacerlo, empieza con 5 insuflaciones. Profundidad: un tercio del pecho (unos 5 cm en niños y 4 cm en bebés), con una mano o con dos dedos. Si no sabes, haz RCP como en un adulto: es mucho mejor que no hacer nada. <a href="#/a/rcp">Ficha completa de RCP</a>.</p>
      <p class="desc">Cambiad de reanimador cada 2 minutos si sois varios: comprimir bien cansa mucho.</p>`;

    const reg = LS.get("rcp-registro", []);
    const pintarReg = () => { $("#r-reg").innerHTML = reg.map((e) => `<li><strong>${hora(e.t)}</strong> · ${esc(e.txt)}</li>`).join(""); };
    const apuntar = (txt) => { reg.push({ t: Date.now(), txt }); LS.set("rcp-registro", reg); pintarReg(); };
    pintarReg();
    main.querySelectorAll("[data-ev]").forEach((b) => (b.onclick = () => apuntar(b.dataset.ev)));
    $("#r-comp").onclick = () => {
      const t = "Registro de RCP\n" + reg.map((e) => `${hora(e.t)} · ${e.txt}`).join("\n");
      const A = AND();
      if (A && A.compartir) A.compartir(t);
      else if (navigator.share) navigator.share({ text: t }).catch(() => {});
      else prompt("Copia el registro:", t);
    };

    let activo = false, ini = 0, n = 0, timerT = null, sigT = 0, pausaHasta = 0, wake = null, bucle = null;
    const BPM = 110, INT = 60000 / BPM;
    const voz = () => $("#r-voz").checked;
    function latido() {
      if (!activo) return;
      const ahora = performance.now();
      if (ahora >= pausaHasta) {
        n++;
        const con302 = $("#r-302").checked;
        tono(n % 30 === 0 && con302 ? 660 : 880, 70, 0.6, 0, "sine");
        const l = $("#r-lat"); l.classList.remove("pulso"); void l.offsetWidth; l.classList.add("pulso");
        $("#r-cuenta").textContent = con302 ? `${((n - 1) % 30) + 1} / 30` : `${n}`;
        if (con302 && n % 30 === 0) {
          pausaHasta = ahora + 5000;
          $("#r-cuenta").textContent = "2 insuflaciones";
          if (voz()) hablar("Dos insuflaciones");
        }
        if (!con302 && voz() && n % 220 === 0) hablar("Dos minutos. Si hay otra persona, cambiad de reanimador.");
      }
      sigT += INT;
      bucle = setTimeout(latido, Math.max(0, sigT - performance.now()));
    }
    const empezar = async () => {
      activo = true; n = 0; pausaHasta = 0; ini = Date.now();
      apuntar("Empieza la RCP");
      if (voz()) hablar("Comprime fuerte y rápido, al ritmo del pitido.");
      sigT = performance.now() + (voz() ? 2500 : 0);
      bucle = setTimeout(latido, voz() ? 2500 : 0);
      timerT = setInterval(() => { const s = Math.floor((Date.now() - ini) / 1000); $("#r-tiempo").textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; }, 500);
      try { wake = await navigator.wakeLock?.request("screen"); } catch (e) {}
      const A = AND(); if (A && A.mantenerPantalla) A.mantenerPantalla(true);
      $("#r-ini").textContent = "⏹️ Parar";
    };
    const detener = (anotar) => {
      if (!activo) return;
      activo = false; clearTimeout(bucle); clearInterval(timerT);
      try { wake && wake.release(); } catch (e) {} wake = null;
      const A = AND(); if (A && A.mantenerPantalla) A.mantenerPantalla(false);
      if (anotar) apuntar("Se para la RCP");
      $("#r-ini").textContent = "▶️ Empezar"; $("#r-cuenta").textContent = "—";
    };
    $("#r-ini").onclick = () => (activo ? detener(true) : empezar());
    window.SV_LIMPIAR.push(() => detener(false));
    if (reg.length) {
      const b = document.createElement("button"); b.className = "btn"; b.textContent = "🗑️ Borrar registro";
      b.onclick = () => { if (confirm("¿Borrar el registro?")) { reg.length = 0; LS.set("rcp-registro", reg); pintarReg(); } };
      $("#r-comp").after(" ", b);
    }
  }

  // ================================================================ Días que aguanta tu casa
  const REC = [
    ["agua", "💧 Agua (litros guardados)", "L", "4 L por persona y día: beber, cocinar e higiene mínima."],
    ["comida", "🥫 Comida que no necesita nevera (días)", "días", "Para todos, contando comidas completas."],
    ["coccion", "🔥 Forma de calentar comida sin luz (días)", "días", "Camping gas, cocina de alcohol… con ventilación. Pon 99 si tienes comida que no hay que cocinar."],
    ["luz", "🔦 Luz: pilas y linternas (días)", "días", "Unas 4 horas de luz al día."],
    ["energia", "🔋 Carga para el móvil y la radio (días)", "días", "Baterías externas, pilas de la radio, placa solar."],
    ["medicinas", "💊 Medicación imprescindible (días)", "días", "La de quien menos tenga. Pon 99 si nadie toma medicación crónica."],
  ];
  function calcAutonomia(d) {
    const personas = Math.max(1, Number(d.personas) || 1);
    const dias = {
      agua: (Number(d.agua) || 0) / (personas * 4),
      comida: Number(d.comida) || 0, coccion: Number(d.coccion) || 0, luz: Number(d.luz) || 0,
      energia: Number(d.energia) || 0, medicinas: Number(d.medicinas) || 0,
    };
    let min = Infinity, limita = null;
    for (const [k, v] of Object.entries(dias)) if (v < min) { min = v; limita = k; }
    return { dias, min, limita, personas };
  }
  window.SV_AUTONOMIA = () => { const d = LS.get("autonomia", null); return d ? calcAutonomia(d) : null; };
  function vistaAutonomia(main) {
    const desp = LS.get("despensa", []);
    const litrosDesp = desp.filter((it) => it.cat === "agua" && /^l/i.test(it.uni || "")).reduce((a, it) => a + (Number(it.cant) || 0), 0);
    const d = Object.assign({ personas: LS.get("t:ap", 4), agua: litrosDesp || "", comida: "", coccion: "", luz: "", energia: "", medicinas: "" }, LS.get("autonomia", {}));
    main.innerHTML = `
      <div class="miga"><a href="#/herramientas">Herramientas</a> › ¿Cuántos días aguanta tu casa?</div>
      <h1>¿Cuántos días aguanta tu casa?</h1>
      <p class="desc">Tu casa aguanta lo que dure el recurso que antes se acaba. La Unión Europea recomienda desde 2025 que cada hogar pueda aguantar al menos <strong>72 horas</strong> por su cuenta; con una semana estás mucho más tranquilo.</p>
      <div class="campos">
        <label>Personas en casa<input type="number" min="1" id="au-personas" value="${esc(d.personas)}"></label>
        ${REC.map(([k, t, u, ayuda]) => `<label>${t}<input type="number" min="0" step="any" id="au-${k}" value="${esc(d[k])}" placeholder="${u}"><small>${ayuda}</small></label>`).join("")}
      </div>
      ${litrosDesp ? `<p class="desc">Agua tomada de <a href="#/despensa">tu despensa</a>: ${litrosDesp.toLocaleString("es-ES")} L.</p>` : ""}
      <div class="resultado" id="au-res"></div>`;
    const pintar = () => {
      const datos = { personas: $("#au-personas").value };
      REC.forEach(([k]) => (datos[k] = $("#au-" + k).value));
      LS.set("autonomia", datos);
      if (Number(datos.personas) > 0) LS.set("t:ap", Number(datos.personas));
      const r = calcAutonomia(datos);
      const f = (v) => (v >= 99 ? "sin límite" : `${v.toLocaleString("es-ES", { maximumFractionDigits: 1 })} días`);
      const nombre = Object.fromEntries(REC.map(([k, t]) => [k, t]));
      const veredicto = r.min >= 7 ? "✅ Muy bien: más de una semana." : r.min >= 3 ? "👍 Cumples las 72 horas. Siguiente meta: una semana." : "⚠️ No llegas a las 72 horas. Empieza por lo que antes se acaba.";
      $("#au-res").innerHTML = `
        <p class="grande">Tu casa aguanta unos <strong>${f(r.min)}</strong></p>
        <p>${veredicto}</p>
        <p>Lo primero que se acaba: <strong>${nombre[r.limita]}</strong>.</p>
        <ul>${Object.entries(r.dias).map(([k, v]) => `<li${k === r.limita ? ' class="limita"' : ""}>${nombre[k]}: ${f(v)}</li>`).join("")}</ul>
        <p class="desc">Ver qué guardar: <a href="#/a/kit-72">Kit de 72 horas</a> · <a href="#/a/agua-guardar">Guardar agua</a> · <a href="#/a/cocinar-sin-luz">Cocinar sin luz</a> · <a href="#/a/powerbanks">Baterías</a></p>`;
    };
    main.querySelectorAll("input").forEach((i) => (i.oninput = pintar));
    pintar();
  }

  // ================================================================ Mi preparación por niveles
  const NIVELES = [
    { nom: "Nivel 1 · Lo básico (una tarde)", tareas: [
      ["n1-tel", "Guardar el 112 y los teléfonos útiles en papel y en el móvil", "#/a/telefonos"],
      ["n1-plan", "Rellenar el plan familiar con teléfonos y puntos de encuentro", "#/plan-familiar"],
      ["n1-llaves", "Saber dónde están el cuadro eléctrico y las llaves del agua y del gas", "#/plan-familiar"],
      ["n1-luz", "Tener una linterna con pilas de repuesto a mano", "#/a/iluminacion"],
      ["n1-radio", "Tener una radio a pilas y saber qué emisora poner", "#/a/comunicacion-apagon"],
      ["n1-efectivo", "Guardar algo de dinero en efectivo y en billetes pequeños", "#/a/kit-72"],
    ]},
    { nom: "Nivel 2 · Aguantar 72 horas en casa", tareas: [
      ["n2-agua", "Agua: 3 días a 4 L por persona y día", "#/a/agua-cuanta"],
      ["n2-comida", "Comida para 3 días que no necesite nevera", "#/a/kit-72"],
      ["n2-botiquin", "Botiquín completo y revisado", "#/a/botiquin"],
      ["n2-medic", "Reserva de la medicación crónica (al menos una semana)", "#/a/medicamentos"],
      ["n2-bateria", "Batería externa cargada", "#/a/powerbanks"],
      ["n2-despensa", "Apuntar la despensa y sus caducidades", "#/despensa"],
      ["n2-dias", "Calcular cuántos días aguanta tu casa", "#/autonomia"],
    ]},
    { nom: "Nivel 3 · Salir de casa en 10 minutos", tareas: [
      ["n3-mochila", "Mochila de emergencia preparada", "#/a/mochila"],
      ["n3-docs", "Copias de los documentos importantes (papel y pendrive)", "#/documentos"],
      ["n3-tarjetas", "Tarjeta «Si me pierdo» para cada niño y ficha médica", "#/tarjetas"],
      ["n3-mapa", "Descargar el mapa de tu zona y de la familia", "#/mapa-offline"],
      ["n3-ruta", "Elegir dos rutas para salir de tu localidad", "#/a/evacuacion"],
      ["n3-coche", "Kit del coche y depósito siempre por encima de la mitad", "#/a/eq-coche"],
    ]},
    { nom: "Nivel 4 · Saber hacer", tareas: [
      ["n4-curso", "Hacer un curso de primeros auxilios y RCP", "#/a/cursos"],
      ["n4-potab", "Practicar cómo potabilizar agua", "#/a/agua-desinfectar"],
      ["n4-simul", "Hacer un simulacro con la familia (apagón de una tarde)", "#/a/plan-fases"],
      ["n4-senales", "Aprender las señales de socorro", "#/a/senales-socorro"],
      ["n4-depend", "Plan para mayores, dependientes y mascotas", "#/a/dependientes"],
    ]},
    { nom: "Nivel 5 · Una semana o más", tareas: [
      ["n5-agua", "Agua para 7 días", "#/a/agua-guardar"],
      ["n5-comida", "Comida para 2 semanas, en rotación", "#/a/racionar"],
      ["n5-cocina", "Cocina alternativa con combustible y ventilación segura", "#/a/cocinar-sin-luz"],
      ["n5-energia", "Energía: placa solar pequeña o recarga desde el coche", "#/a/solar"],
      ["n5-revisar", "Revisar todo cada 6 meses (cambio de hora)", "#/a/eq-mantenimiento"],
    ]},
  ];
  const TOTAL_TAREAS = NIVELES.reduce((a, n) => a + n.tareas.length, 0);
  function progresoPrep() {
    const h = LS.get("preparacion", {});
    const hechas = NIVELES.reduce((a, n) => a + n.tareas.filter(([k]) => h[k]).length, 0);
    let nivel = 0;
    for (const n of NIVELES) { if (n.tareas.every(([k]) => h[k])) nivel++; else break; }
    return { hechas, total: TOTAL_TAREAS, nivel };
  }
  window.SV_PREPARACION = progresoPrep;
  function vistaPreparacion(main) {
    const h = LS.get("preparacion", {});
    const pintar = () => {
      const p = progresoPrep();
      main.innerHTML = `
        <div class="miga"><a href="#/herramientas">Herramientas</a> › Mi preparación</div>
        <h1>Mi preparación, paso a paso</h1>
        <p class="desc">Cinco niveles, de lo básico a aguantar una semana. Sin agobios: una tarea cada semana es suficiente.</p>
        <div class="prep-res"><strong>${p.nivel ? `Has completado el nivel ${p.nivel}` : "Nivel cero"}</strong> · ${p.hechas} de ${p.total} tareas
          <progress max="${p.total}" value="${p.hechas}"></progress></div>
        ${NIVELES.map((n, ni) => {
          const hechas = n.tareas.filter(([k]) => h[k]).length;
          return `<section class="herr nivel${hechas === n.tareas.length ? " hecho" : ""}">
            <h2>${hechas === n.tareas.length ? "✅ " : ""}${esc(n.nom)} <small>(${hechas}/${n.tareas.length})</small></h2>
            <ul class="check">${n.tareas.map(([k, t, url]) => `<li><label><input type="checkbox" data-k="${k}"${h[k] ? " checked" : ""}> ${esc(t)}</label> <a href="${url}">ver</a></li>`).join("")}</ul>
          </section>`;
        }).join("")}`;
      main.querySelectorAll("[data-k]").forEach((c) => (c.onchange = () => { if (c.checked) h[c.dataset.k] = Date.now(); else delete h[c.dataset.k]; LS.set("preparacion", h); const y = window.scrollY; pintar(); window.scrollTo(0, y); }));
    };
    pintar();
  }

  // ================================================================ Mis documentos
  const DOCS_TIPO = ["DNI", "Pasaporte", "Carné de conducir", "Tarjeta sanitaria", "Tarjeta sanitaria europea", "Seguro del hogar", "Seguro del coche", "ITV", "Seguro de salud o decesos", "Libro de familia", "Cartilla de vacunación", "Escrituras o contrato de alquiler"];
  window.SV_DOCS_ALERTAS = () => {
    let caducados = 0, pronto = 0;
    LS.get("documentos", []).forEach((d) => { const n = diasHasta(d.cad); if (n === null) return; if (n < 0) caducados++; else if (n <= 60) pronto++; });
    return { caducados, pronto };
  };
  function vistaDocumentos(main) {
    let docs = LS.get("documentos", []);
    const guardar = () => LS.set("documentos", docs);
    main.innerHTML = `
      <div class="miga"><a href="#/herramientas">Herramientas</a> › Mis documentos</div>
      <h1>Mis documentos</h1>
      <p class="desc">Apunta qué documentos tenéis, cuándo caducan y dónde están el original y la copia. La portada te avisa 60 días antes de que caduquen. No escribas aquí números completos ni contraseñas: el móvil se puede perder.</p>
      <div class="campos">
        <label>Documento<input id="dc-nom" list="dc-tipos" maxlength="60"></label>
        <datalist id="dc-tipos">${DOCS_TIPO.map((t) => `<option value="${esc(t)}">`).join("")}</datalist>
        <label>De quién<input id="dc-per" maxlength="40"></label>
        <label>Caduca<input type="date" id="dc-cad"></label>
        <label>Dónde están el original y las copias<input id="dc-donde" maxlength="80" placeholder="Carpeta azul; copia en la mochila y en el pendrive"></label>
      </div>
      <button class="btn prim" id="dc-add">➕ Añadir</button>
      <ul class="lista-despensa" id="dc-lista"></ul>
      <p class="desc">Qué copias llevar en la mochila: <a href="#/a/documentos">Documentos importantes</a>.</p>`;
    const pintar = () => {
      docs.sort((a, b) => (a.cad || "9999").localeCompare(b.cad || "9999"));
      $("#dc-lista").innerHTML = docs.length ? docs.map((d, i) => {
        const n = diasHasta(d.cad);
        const [cl, txt] = n === null ? ["", ""] : n < 0 ? ["cad-mal", `caducado hace ${-n} d`] : n <= 60 ? ["cad-pronto", `caduca en ${n} d`] : ["", ""];
        return `<li class="${cl}"><div><strong>${esc(d.nom)}</strong>${d.per ? ` · ${esc(d.per)}` : ""}<br><small>Caduca: ${fmtF(d.cad)}${txt ? ` · <b>${txt}</b>` : ""}${d.donde ? ` · ${esc(d.donde)}` : ""}</small></div><button class="btn" data-del="${i}" aria-label="Quitar">🗑️</button></li>`;
      }).join("") : `<li><small>Aún no hay documentos.</small></li>`;
      main.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => { if (!confirm("¿Quitar este documento?")) return; docs.splice(+b.dataset.del, 1); guardar(); pintar(); }));
    };
    $("#dc-add").onclick = () => {
      const nom = $("#dc-nom").value.trim(); if (!nom) { $("#dc-nom").focus(); return; }
      docs.push({ nom, per: $("#dc-per").value.trim(), cad: $("#dc-cad").value || "", donde: $("#dc-donde").value.trim() });
      guardar(); ["#dc-nom", "#dc-per", "#dc-cad", "#dc-donde"].forEach((s) => ($(s).value = "")); pintar();
    };
    pintar();
  }

  // ================================================================ Tarjetas con QR
  function qrSVG(texto) {
    if (typeof window.qrcode !== "function") return "";
    try {
      window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"];
      const q = window.qrcode(0, "M");
      q.addData(texto, "Byte"); q.make();
      return q.createSvgTag({ cellSize: 3, margin: 2, scalable: true });
    } catch (e) { return ""; }
  }
  function vistaTarjetas(main) {
    const pf = LS.get("planfam", {});
    const miembros = (pf.miembros || []).filter((m) => m.nombre);
    const tels = miembros.filter((m) => m.tel).map((m) => `${m.nombre}: ${m.tel}`);
    const encuentro = pf.encuentro1 || pf.encuentro2 || "";
    if (!miembros.length) {
      main.innerHTML = `<div class="miga"><a href="#/herramientas">Herramientas</a> › Tarjetas</div><h1>Tarjetas «Si me pierdo» y ficha médica</h1>
        <p>Primero rellena las personas de la familia en <a href="#/plan-familiar">Mi plan familiar</a> (nombre, teléfono, alergias, medicación).</p>`;
      return;
    }
    const sel = LS.get("tarjetas-sel", {});
    main.innerHTML = `
      <div class="miga no-imprimir"><a href="#/herramientas">Herramientas</a> › Tarjetas</div>
      <h1 class="no-imprimir">Tarjetas «Si me pierdo» y ficha médica</h1>
      <div class="no-imprimir">
        <p class="desc">Imprime, recorta, plastifica (o cubre con cinta adhesiva ancha) y guarda: la de los niños, en la mochila o en un bolsillo; la ficha médica, en la cartera. El código QR lleva el mismo texto: cualquier móvil lo lee con la cámara, sin internet.</p>
        <p class="desc">¿Qué tarjetas imprimir?</p>
        <ul class="check">${miembros.map((m, i) => `<li><label><input type="checkbox" data-n="${i}"${sel[i] ? " checked" : ""}> «Si me pierdo» de ${esc(m.nombre)}</label></li>`).join("")}</ul>
        <p><button class="btn prim" id="tj-imp">🖨️ Imprimir tarjetas</button></p>
      </div>
      <div class="tarjetas-imp" id="tj-lista"></div>`;
    const pintar = () => {
      const html = [];
      miembros.forEach((m, i) => {
        if (sel[i]) {
          const txt = `SI ME PIERDO\nMe llamo ${m.nombre}.\nLlama a mi familia:\n${tels.join("\n")}${m.alergias ? `\nAlergias/salud: ${m.alergias}` : ""}${encuentro ? `\nPunto de encuentro: ${encuentro}` : ""}\nEmergencias: 112`;
          html.push(`<div class="tarjeta-imp perdido"><h3>🧒 Si me pierdo</h3><p class="grande">Me llamo <strong>${esc(m.nombre)}</strong></p>
            <p>Por favor, llama a mi familia:</p><ul>${miembros.filter((x) => x.tel).map((x) => `<li><strong>${esc(x.tel)}</strong> (${esc(x.nombre)})</li>`).join("")}</ul>
            ${m.alergias ? `<p>⚠️ ${esc(m.alergias)}</p>` : ""}${encuentro ? `<p>Punto de encuentro: ${esc(encuentro)}</p>` : ""}
            <p>Emergencias: <strong>112</strong></p><div class="qr">${qrSVG(txt)}</div></div>`);
        }
        const med = `FICHA MÉDICA\n${m.nombre}${m.edad ? ` (${m.edad})` : ""}${m.sangre ? `\nGrupo sanguíneo: ${m.sangre}` : ""}\nAlergias/enfermedades: ${m.alergias || "ninguna conocida"}\nMedicación: ${m.medicacion || "ninguna"}\nContactos:\n${tels.join("\n")}`;
        html.push(`<div class="tarjeta-imp medica"><h3>🩺 Ficha médica</h3><p class="grande"><strong>${esc(m.nombre)}</strong>${m.edad ? ` · ${esc(m.edad)}` : ""}</p>
          ${m.sangre ? `<p>Grupo sanguíneo: <strong>${esc(m.sangre)}</strong></p>` : ""}
          <p>Alergias / enfermedades: <strong>${esc(m.alergias || "ninguna conocida")}</strong></p>
          <p>Medicación: <strong>${esc(m.medicacion || "ninguna")}</strong></p>
          <p>Contactos: ${miembros.filter((x) => x.tel && x !== m).map((x) => `${esc(x.nombre)} ${esc(x.tel)}`).join(" · ") || "—"}</p>
          <div class="qr">${qrSVG(med)}</div></div>`);
      });
      $("#tj-lista").innerHTML = html.join("");
    };
    main.querySelectorAll("[data-n]").forEach((c) => (c.onchange = () => { if (c.checked) sel[c.dataset.n] = 1; else delete sel[c.dataset.n]; LS.set("tarjetas-sel", sel); pintar(); }));
    $("#tj-imp").onclick = () => window.print();
    pintar();
  }

  Object.assign(window.SV_VISTAS || (window.SV_VISTAS = {}), {
    ayuda: { titulo: "Pedir ayuda", nav: "inicio", fn: vistaAyuda },
    senales: { titulo: "Luz, silbato y Morse", fn: vistaSenales },
    brujula: { titulo: "Brújula", fn: vistaBrujula },
    rcp: { titulo: "Ayuda para RCP", nav: "inicio", fn: vistaRCP },
    autonomia: { titulo: "¿Cuántos días aguanta tu casa?", fn: vistaAutonomia },
    preparacion: { titulo: "Mi preparación", fn: vistaPreparacion },
    documentos: { titulo: "Mis documentos", fn: vistaDocumentos },
    tarjetas: { titulo: "Tarjetas", fn: vistaTarjetas },
  });
})();

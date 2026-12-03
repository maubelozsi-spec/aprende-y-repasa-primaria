// ============================================================
// Cuaderno de evaluación: notas, dificultades por contenido
// y anotaciones de cada prueba, por número de lista (25 de partida,
// ampliable hasta MAX_ALUMNOS).
//
// Datos en Firestore, solo legibles por la cuenta de docente que los
// crea (ver «Cuaderno de evaluación» en firestore.rules):
//   cuadernoEval/{uid}                -> registro de pruebas editado y
//                                         fecha de la última copia
//   cuadernoEval/{uid}/alumnos/{1-40} -> perfil, notas, dificultades,
//                                         anotaciones, medidas y tutoría
//
// Consumo (plan Spark): al abrir la página se leen como mucho 26
// documentos con lecturas puntuales (sin onSnapshot). Los cambios se
// agrupan 1,5 s y se escriben en un único writeBatch con solo los
// alumnos tocados: corregir un examen de toda la clase son del orden
// de 100-200 escrituras, muy lejos de las 20.000 diarias.
//
// La copia .json (pestaña «Copia de seguridad») sigue existiendo como
// respaldo propio, fuera de Firebase.
//
// Registro de contenidos y criterios de cada prueba: js/pruebas.js.
// ============================================================
import { db, auth } from "../../js/firebase-init.js";
import {
  doc,
  getDoc,
  getDocs,
  collection,
  writeBatch,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
// Altas, entrada y salida de docentes: las mismas funciones (y la misma
// clave del centro) que el panel docente, así la cuenta sirve para los dos.
import "../../js/auth.js";

(function () {
  "use strict";

  var CLAVE = "ar_cuaderno_evaluacion_v1";
  // Alumnos por cuaderno: 25 de partida; se pueden añadir hasta
  // MAX_ALUMNOS (el mismo tope que comprueba firestore.rules).
  var N_ALUMNOS_INICIAL = 25;
  var MAX_ALUMNOS = 40;
  function nAlumnos() {
    var x = parseInt(S.numAlumnos, 10);
    return x >= 1 && x <= MAX_ALUMNOS ? x : N_ALUMNOS_INICIAL;
  }
  var DIAS_AVISO_COPIA = 30;
  var ESPERA_GUARDADO = 1500;

  var PERFIL = [
    { id: "acs_lengua", label: "ACS Lengua" },
    { id: "acs_mates", label: "ACS Matemáticas" },
    { id: "acns", label: "ACNS" },
    { id: "refuerzo", label: "Programa de refuerzo" },
    { id: "pt", label: "PT" },
    { id: "al", label: "AL" },
  ];
  var ESTADOS = [
    { v: 0, corto: "Lo controla", label: "Lo controla" },
    { v: 1, corto: "En proceso", label: "En proceso" },
    { v: 2, corto: "Lo falla", label: "Lo falla" },
  ];
  var VERSIONES = { ordinaria: "Ordinaria", acs: "Adaptada (ACS)" };

  // ---------------- Datos ----------------

  // Cada cuenta empieza con su cuaderno vacío.
  function estadoInicial() {
    return { version: 1, grupo: "", alumnos: {}, registros: {}, plantillas: {}, medidas: {}, tutoria: {}, seneca: {}, tareas: [], practica: {}, plastica: null, ultimaCopia: null };
  }
  var GRUPO_ORIGINAL = "5.º C · 2026-27";

  function completar(s) {
    s.alumnos = s.alumnos || {};
    s.registros = s.registros || {};
    s.plantillas = s.plantillas || {};
    s.medidas = s.medidas || {};
    s.tutoria = s.tutoria || {};
    s.seneca = s.seneca || {};
    s.tareas = s.tareas || [];
    s.practica = s.practica || {};
    return s;
  }

  var avisoAlmacen = "";
  var S = estadoInicial();
  var UID = null;
  var pendientes = {};
  var temporizador = null;
  var guardando = false;

  function base() {
    return doc(db, "cuadernoEval", UID);
  }

  async function cargarNube() {
    var b = base();
    var res = await Promise.all([getDoc(b), getDocs(collection(b, "alumnos"))]);
    var s = estadoInicial();
    var m = res[0].exists() ? res[0].data() : null;
    if (m) {
      s.plantillas = m.plantillas || {};
      s.ultimaCopia = m.ultimaCopia || null;
      s.grupo = m.grupo || "";
      s.seneca = m.seneca || {};
      s.tareas = m.tareas || [];
      s.practica = m.practica || {};
      s.plastica = m.plastica || null;
      if (m.numAlumnos) s.numAlumnos = m.numAlumnos;
    }
    res[1].forEach(function (d) {
      var x = d.data();
      s.alumnos[d.id] = { activo: x.activo !== false, perfil: x.perfil || {} };
      if (x.registros) s.registros[d.id] = x.registros;
      if (x.medidas) s.medidas[d.id] = x.medidas;
      if (x.tutoria) s.tutoria[d.id] = x.tutoria;
    });
    // Cuadernos creados antes de que hubiera varias cuentas (5.º C): se
    // conservan su nombre de grupo y la ACS de la alumna n.º 17, que hasta
    // ahora eran valores fijos y no estaban guardados.
    var conDatos = !!m || !res[1].empty;
    if (conDatos && !s.grupo) { s.grupo = GRUPO_ORIGINAL; pendientes.meta = true; }
    if (conDatos && !s.alumnos["17"]) {
      s.alumnos["17"] = { activo: true, perfil: { acs_lengua: true, acs_mates: true } };
      pendientes["17"] = true;
    }
    return s;
  }

  // que: número de alumno, o "meta" para el registro de pruebas.
  function guardar(que) {
    pendientes[String(que)] = true;
    estadoGuardado("Guardando…");
    clearTimeout(temporizador);
    temporizador = setTimeout(guardarYa, ESPERA_GUARDADO);
  }
  function guardarTodo() {
    pendientes.meta = true;
    for (var n = 1; n <= nAlumnos(); n++) pendientes[n] = true;
    return guardarYa();
  }
  function docAlumno(k) {
    var a = alumno(k);
    return {
      activo: a.activo !== false,
      perfil: a.perfil,
      registros: S.registros[k] || {},
      medidas: S.medidas[k] || [],
      tutoria: S.tutoria[k] || [],
      actualizado: serverTimestamp(),
    };
  }
  async function guardarYa() {
    clearTimeout(temporizador);
    temporizador = null;
    var claves = Object.keys(pendientes);
    if (!claves.length || !UID) return;
    pendientes = {};
    var lote = writeBatch(db);
    claves.forEach(function (k) {
      if (k === "meta") lote.set(base(), { grupo: S.grupo || "", numAlumnos: nAlumnos(), plantillas: S.plantillas, seneca: S.seneca || {}, tareas: S.tareas || [], practica: S.practica || {}, plastica: S.plastica || null, ultimaCopia: S.ultimaCopia || null, actualizado: serverTimestamp() });
      else lote.set(doc(base(), "alumnos", k), docAlumno(k));
    });
    guardando = true;
    if (!navigator.onLine) estadoGuardado("Sin conexión: guardado en este equipo, se subirá al volver la red");
    try {
      await lote.commit();
      guardando = false;
      if (!temporizador) estadoGuardado("Guardado");
      if (avisoAlmacen) { avisoAlmacen = ""; pintarAvisos(); }
    } catch (e) {
      guardando = false;
      claves.forEach(function (k) { pendientes[k] = true; });
      estadoGuardado("Sin guardar");
      avisoAlmacen = "No se ha podido guardar en Firestore (" + (e.code || e.message) + "). Si dice «permission-denied», falta publicar las reglas nuevas de firestore.rules en la consola de Firebase.";
      pintarAvisos();
    }
  }
  function estadoGuardado(t) {
    var el = document.getElementById("estado-guardado");
    if (el) el.textContent = t;
  }
  window.addEventListener("beforeunload", function (e) {
    if (temporizador) guardarYa();
    if (temporizador || guardando || Object.keys(pendientes).length) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  function alumno(n) {
    var k = String(n);
    if (!S.alumnos[k]) S.alumnos[k] = { activo: true, perfil: {} };
    if (!S.alumnos[k].perfil) S.alumnos[k].perfil = {};
    return S.alumnos[k];
  }
  function activos() {
    var r = [];
    for (var n = 1; n <= nAlumnos(); n++) if (alumno(n).activo !== false) r.push(n);
    return r;
  }
  function leerReg(n, area, pn) {
    var a = S.registros[n];
    return (a && a[area] && a[area][pn]) || null;
  }
  function reg(n, area, pn) {
    var a = (S.registros[n] = S.registros[n] || {});
    var b = (a[area] = a[area] || {});
    return (b[pn] = b[pn] || { items: {} });
  }
  function prueba(area, pn) {
    return CE_PRUEBAS[area][pn - 1];
  }
  function claveP(area, pn, version) {
    return area + "-" + pn + "-" + version;
  }
  function plantilla(area, pn, version) {
    var o = S.plantillas[claveP(area, pn, version)];
    if (o && o.items) return o.items;
    return prueba(area, pn)[version] || [];
  }
  function metaPrueba(area, pn) {
    var p = prueba(area, pn);
    var o = S.plantillas[area + "-" + pn + "-meta"] || {};
    return { titulo: o.titulo || p.titulo, fecha: o.fecha != null ? o.fecha : p.fecha, fuente: o.fuente || p.fuente };
  }
  function versionDe(n, area, pn) {
    var r = leerReg(n, area, pn);
    if (r && r.version) return r.version;
    return alumno(n).perfil["acs_" + area] ? "acs" : "ordinaria";
  }
  function num(v) {
    if (v === null || v === undefined || v === "") return null;
    var x = typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
    return isFinite(x) ? x : null;
  }
  // Nota que cuenta: la mayor entre la original y la recuperación.
  function notaEfectiva(r, conRecuperacion) {
    if (!r || r.np) return null;
    var a = num(r.nota), b = conRecuperacion === false ? null : num(r.recuperacion);
    if (a === null) return b;
    if (b === null) return a;
    return Math.max(a, b);
  }
  // Contenidos marcados en un registro: {controla, proceso, falla, total}.
  // Sin marcar = no evaluado (no cuenta ni a favor ni en contra).
  function cuentaMarcas(r) {
    var c = { controla: 0, proceso: 0, falla: 0, total: 0 };
    if (!r || !r.items) return c;
    for (var k in r.items) {
      var e = r.items[k];
      if (e === 0) c.controla++; else if (e === 1) c.proceso++; else if (e === 2) c.falla++; else continue;
      c.total++;
    }
    return c;
  }
  function itemsMarcados(r) {
    var c = cuentaMarcas(r);
    return c.proceso + c.falla;
  }
  function estadoItem(r, id) {
    var e = r && r.items ? r.items[id] : undefined;
    return e === 0 || e === 1 || e === 2 ? e : null;
  }
  // Valor de logro de una marca: controla 1, en proceso 0,5, falla 0.
  function valorLogro(e) {
    return e === 0 ? 1 : e === 1 ? 0.5 : 0;
  }
  function evaluado(r) {
    return !!r && !r.np && (num(r.nota) !== null || cuentaMarcas(r).total > 0);
  }
  function media(lista) {
    var v = lista.filter(function (x) { return x !== null; });
    if (!v.length) return null;
    return v.reduce(function (a, b) { return a + b; }, 0) / v.length;
  }
  function pruebasDeTrimestre(t) {
    return t ? [3 * t - 2, 3 * t - 1, 3 * t] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
  }
  function mediaPeriodo(n, area, t, conRec) {
    return media(pruebasDeTrimestre(t).map(function (pn) { return notaEfectiva(leerReg(n, area, pn), conRec); }));
  }
  function fmt(x) {
    if (x === null || x === undefined) return "";
    return (Math.round(x * 100) / 100).toLocaleString("es-ES", { maximumFractionDigits: 2 });
  }
  // Escala de notas del docente: suspenso (0-4,75), bien (5-6,75),
  // notable (7-8,75) y sobresaliente (9-10). Las notas intermedias
  // (p. ej. 4,8 o 6,9) caen en el tramo inferior.
  var NIVELES = [
    { clase: "nota-sus", label: "Suspenso", rango: "0 – 4,75" },
    { clase: "nota-b", label: "Bien", rango: "5 – 6,75" },
    { clase: "nota-n", label: "Notable", rango: "7 – 8,75" },
    { clase: "nota-sb", label: "Sobresaliente", rango: "9 – 10" },
  ];
  function indiceNivel(x) {
    return x < 5 ? 0 : x < 7 ? 1 : x < 9 ? 2 : 3;
  }
  function nivelNota(x) {
    if (x === null || x === undefined) return "";
    return NIVELES[indiceNivel(x)].clase;
  }
  function leyendaNotas() {
    return h("div", { class: "leyenda-notas" }, NIVELES.map(function (nv) {
      return h("span", { class: "ley-nota " + nv.clase, text: nv.label + " " + nv.rango });
    }));
  }
  function etiquetaPrueba(p) {
    return "SdA " + p.n;
  }
  function etqPn(pn) {
    return "SdA " + pn;
  }
  function etiquetaEje(area, id) {
    var e = CE_EJES[area].filter(function (x) { return x.id === id; })[0];
    return e ? e.label : id;
  }
  function fechaLarga(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T12:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  }
  // Dificultades de un registro: [{item, estado}]
  function dificultades(n, area, pn) {
    var r = leerReg(n, area, pn);
    if (!r || r.np) return [];
    var v = versionDe(n, area, pn);
    return plantilla(area, pn, v)
      .filter(function (it) { return estadoItem(r, it.id) > 0; })
      .map(function (it) { return { item: it, estado: r.items[it.id], version: v }; });
  }
  function controlados(n, area, pn) {
    var r = leerReg(n, area, pn);
    if (!r || r.np) return [];
    return plantilla(area, pn, versionDe(n, area, pn)).filter(function (it) { return estadoItem(r, it.id) === 0; });
  }
  function hayDatos() {
    for (var n in S.registros) for (var a in S.registros[n]) for (var p in S.registros[n][a]) {
      var r = S.registros[n][a][p];
      if (num(r.nota) !== null || cuentaMarcas(r).total || r.notas) return true;
    }
    return false;
  }

  // ---------------- Utilidades de DOM ----------------

  function h(tag, attrs, hijos) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else el.setAttribute(k, v);
    }
    (hijos || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return el;
  }
  function vaciar(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
    return el;
  }
  function opciones(sel, lista, actual) {
    lista.forEach(function (o) {
      var op = h("option", { value: o.v, text: o.t });
      if (String(o.v) === String(actual)) op.selected = true;
      sel.appendChild(op);
    });
    return sel;
  }
  function selectArea(actual, onchange, conAmbas) {
    var l = CE_AREAS.map(function (a) { return { v: a.id, t: a.label }; });
    if (conAmbas) l.unshift({ v: "ambas", t: "Lengua y Matemáticas" });
    return opciones(h("select", { class: "campo", onchange: onchange }), l, actual);
  }
  function selectPrueba(area, actual, onchange) {
    var a = area === "ambas" ? "lengua" : area;
    return opciones(h("select", { class: "campo", onchange: onchange }), CE_PRUEBAS[a].map(function (p) {
      return { v: p.n, t: etiquetaPrueba(p) + " · " + metaPrueba(a, p.n).titulo };
    }), actual);
  }
  function areasDe(sel) {
    return sel === "ambas" ? ["lengua", "mates"] : [sel];
  }
  function nombreArea(id) {
    return id === "lengua" ? "Lengua" : "Matemáticas";
  }
  function badgesPerfil(n) {
    var p = alumno(n).perfil;
    return PERFIL.filter(function (x) { return p[x.id]; }).map(function (x) {
      return h("span", { class: "badge", text: x.label });
    });
  }

  // ---------------- Estado de la interfaz ----------------

  var UI = {
    vista: "individual",
    alumno: 1,
    area: "lengua",
    grupoArea: "lengua",
    grupoPrueba: 1,
    susArea: "ambas",
    conTexto: "",
    conArea: "ambas",
    conEstado: "problema",
    conPeriodo: 0,
    practicaArea: "lengua",
    practicaSda: 1,
    plasticaGrupo: "5C",
    susCriterio: "prueba",
    susPrueba: 1,
    susTrimestre: 1,
    susRec: true,
    resSel: {},
    resArea: "todas",
    resPeriodo: 0,
    resNotas: true,
    resMedidas: true,
    resTutoria: true,
    resPagina: false,
    plArea: "lengua",
    plPrueba: 1,
    plVersion: "ordinaria",
  };
  try {
    var u = JSON.parse(localStorage.getItem(CLAVE + "_ui") || "null");
    if (u) ["vista", "alumno", "area", "grupoArea", "grupoPrueba", "sda", "panelDer"].forEach(function (k) { if (u[k] !== undefined) UI[k] = u[k]; });
  } catch (e) { /* preferencias de vista: opcionales */ }
  function recordarUI() {
    try {
      localStorage.setItem(CLAVE + "_ui", JSON.stringify({ vista: UI.vista, alumno: UI.alumno, area: UI.area, grupoArea: UI.grupoArea, grupoPrueba: UI.grupoPrueba, sda: UI.sda, panelDer: UI.panelDer }));
    } catch (e) { /* sin importancia */ }
  }

  var main = document.getElementById("vista");

  function irA(vista) {
    UI.vista = vista;
    recordarUI();
    document.querySelectorAll(".pestana").forEach(function (b) {
      var act = b.getAttribute("data-vista") === vista;
      b.classList.toggle("activa", act);
      b.setAttribute("aria-selected", act ? "true" : "false");
    });
    pintar();
  }
  document.querySelectorAll(".pestana").forEach(function (b) {
    b.addEventListener("click", function () { irA(b.getAttribute("data-vista")); });
  });

  function pintar() {
    pintarAvisos();
    pintarContadorTareas();
    vaciar(main);
    main.classList.remove("vista-fija");
    var VISTAS = { individual: vistaIndividual, grupo: vistaGrupo, suspensos: vistaSuspensos, contenidos: vistaContenidos, seneca: vistaSeneca, practica: vistaPractica, plastica: vistaPlastica, resumen: vistaResumen, pruebas: vistaPruebas, copia: vistaCopia };
    if (!VISTAS[UI.vista]) UI.vista = "individual";
    // Si una vista falla, se dice en pantalla en vez de dejarla en blanco.
    try {
      VISTAS[UI.vista]();
    } catch (er) {
      vaciar(main);
      main.classList.remove("vista-fija");
      main.appendChild(h("section", { class: "tarjeta" }, [
        h("h2", { text: "No se ha podido mostrar esta pestaña" }),
        h("p", { text: "Recarga la página con Ctrl+F5 (en Mac, Cmd+Mayús+R). Si sigue pasando, copia este mensaje y envíalo:" }),
        h("pre", { class: "error-vista", text: String((er && (er.stack || er.message)) || er) }),
      ]));
      if (window.console) console.error(er);
    }
    window.scrollTo(0, 0);
  }

  function pintarAvisos() {
    var caja = vaciar(document.getElementById("avisos"));
    vaciar(document.getElementById("aviso-copia"));
    if (avisoAlmacen) caja.appendChild(h("p", { class: "aviso aviso-error", role: "alert", text: avisoAlmacen }));
    if (hayDatos()) {
      var dias = S.ultimaCopia ? (Date.now() - new Date(S.ultimaCopia).getTime()) / 864e5 : Infinity;
      if (dias > DIAS_AVISO_COPIA) {
        // Recordatorio pequeño en la barra: no roba espacio a la ficha.
        vaciar(document.getElementById("aviso-copia")).appendChild(h("button", {
          type: "button", class: "btn-copia-aviso",
          title: (S.ultimaCopia ? "Hace más de " + DIAS_AVISO_COPIA + " días que no descargas una copia de seguridad." : "Todavía no has descargado ninguna copia de seguridad.") + " Firebase gratuito no guarda copias por ti. Pulsa para descargarla.",
          text: "⚠ Descargar copia", onclick: function () { exportar(); pintarAvisos(); },
        }));
        return;
      }
    }
  }

  // ---------------- Vista individual ----------------
  //
  // Todo en una pantalla (escritorio): tres columnas que no hacen
  // crecer la página. Izquierda: alumno y perfil. Centro: la SdA
  // elegida con sus contenidos. Derecha: avance, ejes, criterios y
  // medidas, en pestañas. En pantallas estrechas se apilan.

  var refrescosIndividual = [];
  function refrescarIndividual() {
    refrescosIndividual.forEach(function (f) { f(); });
  }

  function vistaIndividual() {
    if (!(UI.alumno >= 1 && UI.alumno <= nAlumnos())) UI.alumno = 1;
    var n = UI.alumno;
    var al = alumno(n);
    refrescosIndividual = [];
    main.classList.add("vista-fija");

    // ---- Columna izquierda: alumnado y perfil ----
    var rejilla = h("div", { class: "rejilla-alumnos rejilla-compacta", role: "group", "aria-label": "Elegir alumno" });
    for (var i = 1; i <= nAlumnos(); i++) (function (k) {
      var a = alumno(k);
      var sus = ["lengua", "mates"].some(function (ar) {
        return pruebasDeTrimestre(0).some(function (pn) { var x = notaEfectiva(leerReg(k, ar, pn)); return x !== null && x < 5; });
      });
      rejilla.appendChild(h("button", {
        type: "button",
        class: "chip-alumno" + (k === n ? " activo" : "") + (a.activo === false ? " inactivo" : ""),
        "aria-pressed": k === n ? "true" : "false",
        title: "Alumno/a n.º " + k + (sus ? " · alguna SdA por debajo de 5" : ""),
        onclick: function () { UI.alumno = k; recordarUI(); pintar(); },
      }, [String(k), sus ? h("span", { class: "punto-sus", "aria-hidden": "true" }) : null, (a.perfil.acs_lengua || a.perfil.acs_mates) ? h("span", { class: "mini-acs", text: "A" }) : null]));
    })(i);
    if (nAlumnos() < MAX_ALUMNOS) {
      rejilla.appendChild(h("button", {
        type: "button", class: "chip-alumno chip-mas",
        title: "Añadir un alumno (n.º " + (nAlumnos() + 1) + ")", "aria-label": "Añadir alumno",
        text: "+", onclick: function () {
          var nuevo = nAlumnos() + 1;
          if (!confirm("¿Añadir el alumno n.º " + nuevo + " a la lista?")) return;
          S.numAlumnos = nuevo;
          guardar("meta");
          UI.alumno = nuevo; recordarUI(); pintar();
        },
      }));
    }

    var perfil = h("div", { class: "perfil perfil-compacto" });
    PERFIL.forEach(function (p) {
      perfil.appendChild(h("label", { class: "chip-perfil" + (al.perfil[p.id] ? " activo" : "") }, [
        h("input", { type: "checkbox", checked: !!al.perfil[p.id], onchange: function (e) { al.perfil[p.id] = e.target.checked; guardar(n); pintar(); } }),
        " " + p.label,
      ]));
    });
    perfil.appendChild(h("label", { class: "chip-perfil chip-inactivo" + (al.activo === false ? " activo" : ""), title: "No sale en grupo ni en resúmenes" }, [
      h("input", { type: "checkbox", checked: al.activo === false, onchange: function (e) { al.activo = !e.target.checked; guardar(n); pintar(); } }),
      " Número sin alumno",
    ]));

    var colA = h("section", { class: "col col-a" }, [
      h("div", { class: "fila-titulo" }, [
        h("h2", { text: "N.º " + n }),
        h("div", { class: "nav-alumno" }, [
          h("button", { type: "button", class: "btn btn-mini", disabled: n <= 1, title: "Anterior", "aria-label": "Alumno anterior", text: "←", onclick: function () { UI.alumno = n - 1; recordarUI(); pintar(); } }),
          h("button", { type: "button", class: "btn btn-mini", disabled: n >= nAlumnos(), title: "Siguiente", "aria-label": "Alumno siguiente", text: "→", onclick: function () { UI.alumno = n + 1; recordarUI(); pintar(); } }),
        ]),
      ]),
      rejilla,
      h("p", { class: "leyenda-mini" }, [h("span", { class: "punto-sus", "aria-hidden": "true" }), " SdA < 5 · ", h("span", { class: "mini-acs", text: "A" }), " ACS"]),
      h("h3", { class: "subtit", text: "Perfil" }),
      perfil,
      h("p", { class: "nota-pie", text: "Sin nombres ni diagnósticos." }),
      (n === nAlumnos() && n > N_ALUMNOS_INICIAL && !S.registros[n] && !(S.medidas[n] || []).length && !(S.tutoria[n] || []).length)
        ? h("button", { type: "button", class: "btn-enlace", text: "Quitar el n.º " + n + " de la lista", title: "Solo mientras no tenga notas ni medidas", onclick: function () {
            if (S.registros[n] || (S.medidas[n] || []).length || (S.tutoria[n] || []).length) { alert("El n.º " + n + " ya tiene datos: márcalo como «Número sin alumno» en su lugar."); pintar(); return; }
            S.numAlumnos = n - 1;
            delete S.alumnos[n];
            guardar("meta");
            UI.alumno = n - 1; recordarUI(); pintar();
          } })
        : null,
      h("button", { type: "button", class: "btn btn-primario btn-bloque", text: "📋 Preparar tutoría", title: "Resumen imprimible de este alumno/a (todo el curso, las dos áreas)", onclick: function () {
        UI.resSel = {}; UI.resSel[n] = true; UI.resArea = "todas"; UI.resPeriodo = 0; UI.resNotas = true; UI.resMedidas = true; UI.resTutoria = true;
        irA("resumen");
      } }),
    ]);

    // ---- Columna central: SdA elegida ----
    var area = UI.area;
    var pnSel = UI.sda || 1;
    var areaSeg = h("div", { class: "seg", role: "tablist", "aria-label": "Área" });
    CE_AREAS.forEach(function (a) {
      areaSeg.appendChild(h("button", {
        type: "button", role: "tab", class: "seg-btn" + (area === a.id ? " activo" : ""), "aria-selected": area === a.id ? "true" : "false",
        text: a.label, onclick: function () { UI.area = a.id; recordarUI(); pintar(); },
      }));
    });
    var chips = h("div", { class: "chips-sda", role: "tablist", "aria-label": "SdA" });
    function pintarChips() {
      vaciar(chips);
      for (var t = 1; t <= 3; t++) {
        var grupo = h("div", { class: "chips-trim", title: t + ".º trimestre" });
        pruebasDeTrimestre(t).forEach(function (pn) {
          var r = leerReg(n, area, pn);
          var v = notaEfectiva(r);
          var cm = cuentaMarcas(r);
          grupo.appendChild(h("button", {
            type: "button", role: "tab", "aria-selected": pn === pnSel ? "true" : "false",
            class: "chip-sda" + (pn === pnSel ? " activo" : ""),
            title: etqPn(pn) + " · " + metaPrueba(area, pn).titulo,
            onclick: function () { UI.sda = pn; recordarUI(); pintar(); },
          }, [
            h("span", { class: "chip-sda-n", text: etqPn(pn) }),
            h("span", { class: "chip-sda-nota " + nivelNota(v), text: r && r.np ? "NP" : v === null ? "–" : fmt(v) }),
            cm.falla + cm.proceso ? h("span", { class: "chip-sda-dif", title: (cm.falla + cm.proceso) + " contenidos que falla o tiene en proceso", text: String(cm.falla + cm.proceso) }) : null,
          ]));
        });
        chips.appendChild(grupo);
      }
    }
    pintarChips();
    refrescosIndividual.push(pintarChips);

    var colB = h("section", { class: "col col-b" }, [
      h("div", { class: "fila-titulo fila-sda" }, [areaSeg, chips]),
      panelSdA(n, area, prueba(area, pnSel)),
    ]);

    // ---- Columna derecha: avance, ejes, criterios, medidas, tutoría ----
    var PANELES = [
      { id: "avance", t: "Avance" },
      { id: "ejes", t: "Ejes" },
      { id: "criterios", t: "Criterios" },
      { id: "medidas", t: "Medidas" + ((S.medidas[n] || []).length ? " (" + S.medidas[n].length + ")" : "") },
      { id: "tutoria", t: "Tutoría" + ((S.tutoria[n] || []).length ? " (" + S.tutoria[n].length + ")" : "") },
    ];
    var panelSel = UI.panelDer || "avance";
    var tabsDer = h("div", { class: "seg seg-ancho", role: "tablist", "aria-label": "Información del alumno" });
    PANELES.forEach(function (p) {
      tabsDer.appendChild(h("button", {
        type: "button", role: "tab", class: "seg-btn" + (panelSel === p.id ? " activo" : ""), "aria-selected": panelSel === p.id ? "true" : "false",
        text: p.t, onclick: function () { UI.panelDer = p.id; recordarUI(); pintar(); },
      }));
    });
    var cuerpoDer = h("div", { class: "col-scroll" });
    function pintarDer() {
      vaciar(cuerpoDer);
      if (panelSel === "avance") {
        cuerpoDer.appendChild(h("div", { class: "leyenda", "aria-hidden": "true" }, [
          h("span", { class: "ley ley-lengua", text: "Lengua" }),
          h("span", { class: "ley ley-mates", text: "Matemáticas" }),
          h("span", { class: "ley ley-hueca", text: "ACS" }),
        ]));
        cuerpoDer.appendChild(graficaAvance(n));
        cuerpoDer.appendChild(tablaNotas(n));
      } else if (panelSel === "ejes") {
        cuerpoDer.appendChild(h("p", { class: "nota-pie", text: nombreArea(area) + ": % de lo marcado que falla en cada SdA («en proceso» cuenta la mitad). Muestra si una destreza mejora o empeora." }));
        cuerpoDer.appendChild(mapaEjes(n, area));
      } else if (panelSel === "criterios") {
        cuerpoDer.appendChild(h("p", { class: "nota-pie", text: nombreArea(area) + (alumno(n).perfil["acs_" + area] ? " · criterios de " + CE_CRITERIOS_ACS.nivel + " (ACS)" : " · criterios de 5.º") + ": % de lo marcado que controla. Evidencia para calificar, no la calificación." }));
        cuerpoDer.appendChild(tablaCriterios(n, area));
      } else if (panelSel === "tutoria") {
        cuerpoDer.appendChild(panelTutoria(n));
      } else {
        cuerpoDer.appendChild(panelMedidas(n));
      }
    }
    pintarDer();
    if (panelSel !== "medidas" && panelSel !== "tutoria") refrescosIndividual.push(pintarDer);

    var colC = h("section", { class: "col col-c" }, [tabsDer, cuerpoDer]);

    main.appendChild(h("div", { class: "ficha-3col" }, [colA, colB, colC]));
  }

  function resumenNotaPrueba(n, area, pn) {
    var r = leerReg(n, area, pn);
    if (r && r.np) return h("span", { class: "pill pill-np", text: "NP" });
    var x = notaEfectiva(r);
    var cm = cuentaMarcas(r);
    var hijos = [];
    if (x !== null) hijos.push(h("span", { class: "pill " + nivelNota(x), text: fmt(x) + (r && num(r.recuperacion) !== null && num(r.recuperacion) >= num(r.nota) ? " (rec.)" : "") }));
    else hijos.push(h("span", { class: "pill pill-vacia", text: "Sin nota" }));
    if (cm.controla) hijos.push(h("span", { class: "pill pill-ok", text: cm.controla + " controla" }));
    if (cm.proceso) hijos.push(h("span", { class: "pill pill-dif", text: cm.proceso + " en proceso" }));
    if (cm.falla) hijos.push(h("span", { class: "pill nota-insuf", text: cm.falla + " falla" }));
    if (versionDe(n, area, pn) === "acs") hijos.push(h("span", { class: "pill pill-acs", text: "ACS" }));
    return h("span", { class: "resumen-pills" }, hijos);
  }

  function panelSdA(n, area, p) {
    var pn = p.n;
    var meta = metaPrueba(area, pn);
    var pills = h("span", {}, [resumenNotaPrueba(n, area, pn)]);
    var cuerpo = h("div", { class: "prueba-cuerpo", "data-pn": pn });
    var caja = h("div", { class: "panel-sda" }, [
      h("div", { class: "sda-cab" }, [
        h("strong", { class: "prueba-etq", text: etiquetaPrueba(p) }),
        h("span", { class: "prueba-tit" }, [meta.titulo, meta.fecha ? h("small", { text: " · " + fechaLarga(meta.fecha) }) : null]),
        pills,
      ]),
      cuerpo,
    ]);
    function refrescar() {
      vaciar(pills).appendChild(resumenNotaPrueba(n, area, pn));
      refrescarIndividual();
    }
    construirCuerpo();
    return caja;

    function construirCuerpo() {
      var r0 = leerReg(n, area, pn) || {};
      var version = versionDe(n, area, pn);
      var items = plantilla(area, pn, version);

      function campoNota(clave, etiqueta, ayuda) {
        var id = "f-" + area + pn + clave;
        return h("div", { class: "campo-grupo" }, [
          h("label", { for: id, text: etiqueta, title: ayuda || null }),
          h("input", {
            id: id, type: "number", inputmode: "decimal", min: "0", max: "10", step: "0.05", class: "campo campo-nota",
            value: r0[clave] !== undefined && r0[clave] !== null ? r0[clave] : "", title: ayuda || null,
            oninput: function (e) {
              var v = num(e.target.value);
              if (v !== null && (v < 0 || v > 10)) { e.target.setCustomValidity("Entre 0 y 10"); e.target.reportValidity(); return; }
              e.target.setCustomValidity("");
              reg(n, area, pn)[clave] = v;
              guardar(n); refrescar();
            },
          }),
        ]);
      }

      var selVersion = opciones(h("select", {
        id: "v-" + area + pn, class: "campo",
        onchange: function (e) { reg(n, area, pn).version = e.target.value; guardar(n); vaciar(cuerpo); construirCuerpo(); refrescar(); },
      }), [{ v: "ordinaria", t: VERSIONES.ordinaria }, { v: "acs", t: VERSIONES.acs }], version);

      cuerpo.appendChild(h("div", { class: "campos" }, [
        campoNota("nota", "Nota"),
        campoNota("recuperacion", "Recuperación", "Si la hay. Cuenta la mayor de las dos."),
        campoNota("reto", "Reto", "Reto o producto final. Opcional: no entra en la media."),
        h("div", { class: "campo-grupo" }, [h("label", { for: "v-" + area + pn, text: "Versión" }), selVersion]),
        h("label", { class: "check check-np" }, [
          h("input", { type: "checkbox", checked: !!r0.np, onchange: function (e) { reg(n, area, pn).np = e.target.checked; guardar(n); refrescar(); } }),
          " No presentado",
        ]),
      ]));

      if (meta.fuente === "provisional") {
        cuerpo.appendChild(h("p", { class: "aviso aviso-suave aviso-mini", text: "Contenidos provisionales: ajústalos en «Exámenes» cuando tengas el examen." }));
      }
      if (!items.length) {
        cuerpo.appendChild(h("p", { class: "aviso aviso-suave aviso-mini", text: "Esta versión aún no tiene contenidos. Créalos en «Exámenes» (o envía el examen)." }));
      } else {
        var tabla = h("table", { class: "tabla-items" }, [
          h("thead", {}, [h("tr", {}, [h("th", { text: "Contenido" }), h("th", { class: "col-preg", text: "Preg." }), h("th", { text: "¿Lo controla?" })])]),
        ]);
        var tb = h("tbody");
        items.forEach(function (it) {
          var actual = estadoItem(r0, it.id);
          var grupo = h("div", { class: "tri", role: "radiogroup", "aria-label": it.contenido });
          ESTADOS.forEach(function (es) {
            var idr = "r-" + area + pn + "-" + it.id + "-" + es.v;
            grupo.appendChild(h("input", {
              type: "radio", id: idr, name: "r-" + area + pn + "-" + it.id, value: es.v, checked: actual === es.v, class: "tri-in tri-" + es.v,
              onchange: function () {
                var rr = reg(n, area, pn);
                rr.items = rr.items || {};
                rr.items[it.id] = es.v;
                guardar(n); refrescar();
              },
            }));
            // Pulsar la opción ya marcada la desmarca (contenido no evaluado).
            grupo.appendChild(h("label", {
              for: idr, class: "tri-lab tri-lab-" + es.v, title: es.label + " (vuelve a pulsar para desmarcar)", text: es.corto,
              onclick: function (e) {
                var inp = document.getElementById(idr);
                if (!inp.checked) return;
                e.preventDefault();
                inp.checked = false;
                var rr = reg(n, area, pn);
                if (rr.items) delete rr.items[it.id];
                guardar(n); refrescar();
              },
            }));
          });
          tb.appendChild(h("tr", {}, [
            h("td", { title: etiquetaEje(area, it.eje) }, [it.contenido, chipsCriterios(area, it.criterios, version)]),
            h("td", { class: "col-preg", text: it.pregunta || "·" }),
            h("td", { class: "col-tri" }, [grupo]),
          ]));
        });
        tabla.appendChild(tb);
        cuerpo.appendChild(h("div", { class: "tabla-items-caja" }, [tabla]));
        cuerpo.appendChild(h("div", { class: "acciones acciones-mini" }, [
          h("span", { class: "acciones-etq", text: "Marcar todo:" }),
        ].concat(ESTADOS.map(function (es) {
          return h("button", { type: "button", class: "btn btn-todo btn-todo-" + es.v, text: es.corto, title: "Pone «" + es.label + "» en todos los contenidos de esta SdA; después cambia solo los que no sean así", onclick: function () {
            var rr = reg(n, area, pn);
            rr.items = rr.items || {};
            var distintos = items.filter(function (it) { var e = estadoItem(rr, it.id); return e !== null && e !== es.v; }).length;
            if (distintos && !confirm("Hay " + distintos + " contenido(s) ya marcados de otra forma. ¿Poner todos en «" + es.label + "»?")) return;
            items.forEach(function (it) { rr.items[it.id] = es.v; });
            guardar(n); vaciar(cuerpo); construirCuerpo(); refrescar();
          } });
        })).concat([
          h("button", { type: "button", class: "btn", text: "Quitar marcas", onclick: function () {
            if (!confirm("¿Quitar todas las marcas de contenidos de esta SdA?")) return;
            reg(n, area, pn).items = {};
            guardar(n); vaciar(cuerpo); construirCuerpo(); refrescar();
          } }),
        ])));
      }

      var idn = "n-" + area + pn;
      cuerpo.appendChild(h("div", { class: "campo-grupo campo-ancho campo-notas" }, [
        h("label", { for: idn, text: "Anotaciones de esta SdA" }),
        h("textarea", {
          id: idn, class: "campo", rows: "2", placeholder: "Qué has observado, qué medida vas a aplicar…",
          oninput: function (e) { reg(n, area, pn).notas = e.target.value; guardar(n); },
        }, [r0.notas || ""]),
      ]));
    }
  }

  function panelMedidas(n) {
    var lista = (S.medidas[n] = S.medidas[n] || []);
    var caja = h("div", { class: "medidas" }, [
      h("p", { class: "nota-pie", text: "Refuerzo, material adaptado, tutoría con la familia… y si funcionó." }),
    ]);
    var fF = h("input", { type: "date", class: "campo", value: new Date().toISOString().slice(0, 10), "aria-label": "Fecha" });
    var fA = selectArea("ambas", null, true);
    fA.setAttribute("aria-label", "Área");
    var fM = h("input", { type: "text", class: "campo", placeholder: "Medida", "aria-label": "Medida", required: true });
    var fR = h("input", { type: "text", class: "campo", placeholder: "Resultado (opcional)", "aria-label": "Resultado" });
    caja.appendChild(h("form", {
      class: "form-medida form-medida-col",
      onsubmit: function (e) {
        e.preventDefault();
        if (!fM.value.trim()) return;
        lista.push({ fecha: fF.value, area: fA.value, medida: fM.value.trim(), resultado: fR.value.trim() });
        guardar(n); pintar();
      },
    }, [fF, fA, fM, fR, h("button", { type: "submit", class: "btn btn-primario", text: "Añadir" })]));
    var ul = h("ul", { class: "lista-medidas-ficha" });
    lista.slice().sort(function (a, b) { return (b.fecha || "").localeCompare(a.fecha || ""); }).forEach(function (m) {
      ul.appendChild(h("li", {}, [
        h("div", {}, [h("strong", { text: fechaLarga(m.fecha) + " · " + (m.area === "ambas" ? "Ambas" : nombreArea(m.area)) })]),
        h("div", { text: m.medida + (m.resultado ? " → " + m.resultado : "") }),
        h("button", {
          type: "button", class: "btn-enlace", text: "Borrar",
          onclick: function () { if (confirm("¿Borrar esta medida?")) { lista.splice(lista.indexOf(m), 1); guardar(n); pintar(); } },
        }),
      ]));
    });
    if (!lista.length) ul.appendChild(h("li", { class: "vacio", text: "Sin medidas registradas." }));
    caja.appendChild(ul);
    return caja;
  }

  // Tutoría: incidencias y anotaciones de interés sobre el alumno, con
  // fecha, tipo y, si lo hay, el acuerdo o seguimiento.
  var TIPOS_TUTORIA = [
    { id: "incidencia", label: "Incidencia / convivencia" },
    { id: "familia", label: "Reunión con la familia" },
    { id: "observacion", label: "Observación" },
    { id: "positivo", label: "Aspecto positivo" },
    { id: "otro", label: "Otro" },
  ];
  function etiquetaTipoTutoria(id) {
    var t = TIPOS_TUTORIA.filter(function (x) { return x.id === id; })[0];
    return t ? t.label : "Otro";
  }
  function ordenarPorFecha(lista) {
    return lista.slice().sort(function (a, b) { return (b.fecha || "").localeCompare(a.fecha || ""); });
  }

  function panelTutoria(n) {
    var lista = (S.tutoria[n] = S.tutoria[n] || []);
    var editando = null;
    var caja = h("div", { class: "tutoria" }, [
      h("p", { class: "nota-pie", text: "Incidencias, reuniones con la familia y observaciones de interés. Hechos y acuerdos, sin nombres de otros alumnos ni diagnósticos." }),
    ]);
    var fF = h("input", { type: "date", class: "campo", value: new Date().toISOString().slice(0, 10), "aria-label": "Fecha" });
    var fT = opciones(h("select", { class: "campo", "aria-label": "Tipo" }), TIPOS_TUTORIA.map(function (t) { return { v: t.id, t: t.label }; }), "observacion");
    var fX = h("textarea", { class: "campo", rows: "3", placeholder: "Qué ha pasado o qué has observado", "aria-label": "Anotación", required: true });
    var fA = h("input", { type: "text", class: "campo", placeholder: "Acuerdo o seguimiento (opcional)", "aria-label": "Acuerdo o seguimiento" });
    var bG = h("button", { type: "submit", class: "btn btn-primario", text: "Añadir" });
    var bC = h("button", { type: "button", class: "btn", text: "Cancelar", hidden: true, onclick: function () { editando = null; form.reset(); fF.value = new Date().toISOString().slice(0, 10); bG.textContent = "Añadir"; bC.hidden = true; } });
    var form = h("form", {
      class: "form-tutoria",
      onsubmit: function (e) {
        e.preventDefault();
        var texto = fX.value.trim();
        if (!texto) return;
        var dato = { fecha: fF.value, tipo: fT.value, texto: texto, acuerdo: fA.value.trim() };
        if (editando) Object.assign(editando, dato); else lista.push(dato);
        guardar(n); pintar();
      },
    }, [h("div", { class: "form-tutoria-fila" }, [fF, fT]), fX, fA, h("div", { class: "acciones acciones-mini" }, [bG, bC])]);
    caja.appendChild(form);

    var ul = h("ul", { class: "lista-tutoria" });
    ordenarPorFecha(lista).forEach(function (t) {
      ul.appendChild(h("li", { class: "tut-" + (t.tipo || "otro") }, [
        h("div", { class: "tut-cab" }, [
          h("strong", { text: fechaLarga(t.fecha) }),
          h("span", { class: "tut-tipo", text: etiquetaTipoTutoria(t.tipo) }),
        ]),
        h("div", { class: "tut-texto", text: t.texto }),
        t.acuerdo ? h("div", { class: "tut-acuerdo" }, [h("strong", { text: "Acuerdo / seguimiento: " }), t.acuerdo]) : null,
        h("div", { class: "tut-acciones" }, [
          h("button", { type: "button", class: "btn-enlace", text: "Editar", onclick: function () {
            editando = t;
            fF.value = t.fecha || ""; fT.value = t.tipo || "otro"; fX.value = t.texto || ""; fA.value = t.acuerdo || "";
            bG.textContent = "Guardar cambios"; bC.hidden = false; fX.focus();
          } }),
          h("button", { type: "button", class: "btn-enlace", text: "Borrar", onclick: function () {
            if (confirm("¿Borrar esta anotación de tutoría?")) { lista.splice(lista.indexOf(t), 1); guardar(n); pintar(); }
          } }),
        ]),
      ]));
    });
    if (!lista.length) ul.appendChild(h("li", { class: "vacio", text: "Sin anotaciones de tutoría." }));
    caja.appendChild(ul);
    return caja;
  }

  // ---------------- Gráfica de avance ----------------

  var SVGNS = "http://www.w3.org/2000/svg";
  function s(tag, attrs, hijos) {
    var el = document.createElementNS(SVGNS, tag);
    for (var k in attrs || {}) if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, attrs[k]);
    (hijos || []).forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }

  function graficaAvance(n) {
    var W = 400, H = 210, mL = 24, mR = 14, mT = 10, mB = 36;
    var pw = W - mL - mR, ph = H - mT - mB;
    function X(pn) { return mL + 8 + (pn - 1) * ((pw - 16) / 8); }
    function Y(v) { return mT + ph - (v / 10) * ph; }

    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, class: "grafica", role: "img", "aria-label": "Notas de Lengua y Matemáticas del alumno/a " + n + " en las 9 SdA del curso" });
    [0, 2.5, 5, 7.5, 10].forEach(function (v) {
      svg.appendChild(s("line", { x1: mL, x2: mL + pw, y1: Y(v), y2: Y(v), class: v === 5 ? "g-aprobado" : "g-rejilla" }));
      if (v % 5 === 0) svg.appendChild(s("text", { x: mL - 5, y: Y(v) + 4, class: "g-eje", "text-anchor": "end" }, [String(v)]));
    });
    for (var t = 1; t <= 3; t++) {
      if (t > 1) svg.appendChild(s("line", { x1: (X(3 * t - 3) + X(3 * t - 2)) / 2, x2: (X(3 * t - 3) + X(3 * t - 2)) / 2, y1: mT, y2: mT + ph, class: "g-sep" }));
      svg.appendChild(s("text", { x: X(3 * t - 1), y: H - 4, class: "g-eje g-trim", "text-anchor": "middle" }, [t + ".º trim."]));
    }
    for (var pn = 1; pn <= 9; pn++) svg.appendChild(s("text", { x: X(pn), y: mT + ph + 14, class: "g-eje", "text-anchor": "middle" }, [String(pn)]));

    ["lengua", "mates"].forEach(function (area) {
      var puntos = [];
      for (var pn = 1; pn <= 9; pn++) {
        var v = notaEfectiva(leerReg(n, area, pn));
        if (v !== null) puntos.push({ pn: pn, v: v, acs: versionDe(n, area, pn) === "acs" });
      }
      if (puntos.length > 1) {
        svg.appendChild(s("polyline", { points: puntos.map(function (p) { return X(p.pn) + "," + Y(p.v); }).join(" "), class: "g-linea g-" + area }));
      }
      puntos.forEach(function (p) {
        var g = s("g", { class: "g-punto", tabindex: "0" });
        g.appendChild(s("title", {}, [nombreArea(area) + " · " + etqPn(p.pn) + ": " + fmt(p.v) + (p.acs ? " (prueba adaptada)" : "")]));
        g.appendChild(s("circle", { cx: X(p.pn), cy: Y(p.v), r: 12, class: "g-hit" }));
        if (area === "lengua") g.appendChild(s("circle", { cx: X(p.pn), cy: Y(p.v), r: 4.5, class: "g-m g-" + area + (p.acs ? " g-hueco" : "") }));
        else g.appendChild(s("rect", { x: X(p.pn) - 4.5, y: Y(p.v) - 4.5, width: 9, height: 9, rx: 1.5, class: "g-m g-" + area + (p.acs ? " g-hueco" : "") }));
        svg.appendChild(g);
      });
    });
    return h("div", { class: "grafica-caja grafica-compacta" }, [svg]);
  }

  // Las notas en tabla: el dato exacto de la gráfica, siempre visible.
  function tablaNotas(n) {
    return h("table", { class: "tabla-simple tabla-centrada tabla-notas" }, [
      h("thead", {}, [h("tr", {}, [h("th", { text: "SdA" })].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (pn) { return h("th", { text: String(pn) }); })))]),
      h("tbody", {}, ["lengua", "mates"].map(function (area) {
        return h("tr", {}, [h("th", { text: area === "lengua" ? "Len." : "Mat." })].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (pn) {
          var r = leerReg(n, area, pn);
          var v = notaEfectiva(r);
          return h("td", { class: nivelNota(v), text: r && r.np ? "NP" : v === null ? "" : fmt(v) });
        })));
      })),
    ]);
  }

  function chipsCriterios(area, lista, version) {
    if (!lista || !lista.length) return null;
    var set = ceCriterios(area, version);
    return h("span", { class: "crits" }, lista.map(function (c) {
      var d = set[c];
      return h("abbr", { class: "crit", title: d ? c + " · " + d.texto : c, text: c });
    }));
  }

  // Logro de cada criterio en un conjunto de pruebas (solo versión ordinaria).
  // Logro de cada criterio en un conjunto de SdA, con los contenidos
  // marcados de la versión indicada (ordinaria: criterios de 5.º; acs:
  // criterios del nivel de su ACS).
  function logroCriterios(n, area, pns, version) {
    var acc = {};
    pns.forEach(function (pn) {
      var r = leerReg(n, area, pn);
      if (!r || r.np || versionDe(n, area, pn) !== version) return;
      plantilla(area, pn, version).forEach(function (it) {
        var e = estadoItem(r, it.id);
        if (e === null) return;
        (it.criterios || []).forEach(function (c) {
          var a = (acc[c] = acc[c] || { suma: 0, total: 0 });
          a.total++;
          a.suma += valorLogro(e);
        });
      });
    });
    var res = {};
    Object.keys(acc).forEach(function (c) { res[c] = Math.round((acc[c].suma / acc[c].total) * 100); });
    return res;
  }
  function ordenCriterio(a, b) {
    var x = a.split("."), y = b.split(".");
    return (+x[0] - +y[0]) || (+x[1] - +y[1]);
  }

  function tablaCriterios(n, area) {
    var version = alumno(n).perfil["acs_" + area] ? "acs" : "ordinaria";
    var set = ceCriterios(area, version);
    var cols = [1, 2, 3, 0].map(function (t) { return logroCriterios(n, area, pruebasDeTrimestre(t), version); });
    var codigos = Object.keys(cols[3]).filter(function (c) { return set[c]; }).sort(ordenCriterio);
    if (!codigos.length) return h("p", { class: "vacio", text: "Aún no hay contenidos marcados en esta área." });
    var tb = h("tbody", {}, codigos.map(function (c) {
      return h("tr", {}, [h("th", {}, [h("abbr", { class: "crit", title: set[c].texto, text: c }), " " + set[c].corto])].concat(cols.map(function (col) {
        var v = col[c];
        var nivel = v === undefined ? "" : v < 50 ? "nota-insuf" : v < 70 ? "nota-suf" : "nota-bien";
        return h("td", { class: "celda-nota " + nivel, text: v === undefined ? "—" : v + " %" });
      })));
    }));
    return h("div", { class: "tabla-scroll" }, [h("table", { class: "tabla-simple tabla-centrada tabla-crit" }, [
      h("thead", {}, [h("tr", {}, ["Criterio", "T1", "T2", "T3", "Curso"].map(function (x) { return h("th", { text: x }); }))]), tb,
    ])]);
  }

  function porcentajeEje(n, area, pn, eje) {
    var r = leerReg(n, area, pn);
    if (!r || r.np) return null;
    var marcados = plantilla(area, pn, versionDe(n, area, pn))
      .filter(function (it) { return it.eje === eje && estadoItem(r, it.id) !== null; });
    if (!marcados.length) return null;
    var falla = marcados.reduce(function (a, it) { return a + 1 - valorLogro(estadoItem(r, it.id)); }, 0);
    return Math.round((falla / marcados.length) * 100);
  }


  function mapaEjes(n, area) {
    var tabla = h("table", { class: "mapa" });
    tabla.appendChild(h("thead", {}, [h("tr", {}, [h("th", { text: "Eje" })].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (pn) { return h("th", { text: etqPn(pn) }); })))]));
    var tb = h("tbody");
    CE_EJES[area].forEach(function (e) {
      var celdas = [];
      var alguno = false;
      for (var pn = 1; pn <= 9; pn++) {
        var v = porcentajeEje(n, area, pn, e.id);
        if (v !== null) alguno = true;
        var paso = v === null ? "" : v === 0 ? "m0" : v <= 25 ? "m1" : v <= 50 ? "m2" : v <= 75 ? "m3" : "m4";
        celdas.push(h("td", { class: "mapa-c " + paso, title: v === null ? "Sin datos" : e.label + " · falla el " + v + " %", text: v === null ? "" : v + " %" }));
      }
      if (alguno) tb.appendChild(h("tr", {}, [h("th", { text: e.label })].concat(celdas)));
    });
    if (!tb.firstChild) tb.appendChild(h("tr", {}, [h("td", { colspan: "10", class: "vacio", text: "Aún no hay pruebas evaluadas en esta área." })]));
    tabla.appendChild(tb);
    return h("div", { class: "tabla-scroll" }, [tabla, h("p", { class: "leyenda-mapa" }, [
      h("span", { class: "mapa-c m0", text: "0 %" }), h("span", { class: "mapa-c m1", text: "≤25 %" }), h("span", { class: "mapa-c m2", text: "≤50 %" }), h("span", { class: "mapa-c m3", text: "≤75 %" }), h("span", { class: "mapa-c m4", text: ">75 %" }),
    ])]);
  }

  // ---------------- Vista de grupo ----------------

  function selectAreaGrupo(area) {
    var l = CE_AREAS.map(function (a) { return { v: a.id, t: a.label }; });
    if (grupoPlasticaEnlazado()) l.push({ v: "plastica", t: "Plástica" });
    return opciones(h("select", { class: "campo", onchange: function (e) { UI.grupoArea = e.target.value; recordarUI(); pintar(); } }), l, area);
  }

  function vistaGrupo() {
    var area = UI.grupoArea;
    var lista = activos();
    main.classList.add("vista-fija");
    if (area === "plastica") {
      if (grupoPlasticaEnlazado()) { vistaGrupoPlastica(lista); return; }
      area = UI.grupoArea = "lengua";
    }
    var pn = UI.grupoPrueba;
    var izq = h("section", { class: "col col-grupo" }, [
      h("div", { class: "fila-titulo" }, [
        h("h2", { text: "Grupo clase" }),
        leyendaNotas(),
        selectAreaGrupo(area),
      ]),
      h("p", { class: "nota-pie", text: "Número en rojo = alguna SdA suspensa (pulsa para abrir su ficha) · A = ACS · (r) = recuperación · • = falla algún contenido · la media no incluye las ACS." }),
      h("div", { class: "col-scroll" }, [tablaGrupo(area, lista)]),
    ]);
    var dcha = h("section", { class: "col col-barras" }, [
      h("div", { class: "fila-titulo" }, [
        h("h3", { text: "Contenidos de la SdA" }),
        selectPrueba(area, pn, function (e) { UI.grupoPrueba = +e.target.value; recordarUI(); pintar(); }),
      ]),
      h("div", { class: "col-scroll" }, [barrasGrupo(area, pn, lista)]),
    ]);
    main.appendChild(h("div", { class: "ficha-2col" }, [izq, dcha]));
  }


  function tablaGrupo(area, lista) {
    var cab1 = h("tr", {}, [h("th", { rowspan: "2", text: "N.º" })]);
    var cab2 = h("tr");
    for (var t = 1; t <= 3; t++) {
      cab1.appendChild(h("th", { colspan: "3", class: "th-trim", text: t + ".º trimestre" }));
      [3 * t - 2, 3 * t - 1, 3 * t].forEach(function (pn) { cab2.appendChild(h("th", { text: etqPn(pn) })); });
    }
    cab1.appendChild(h("th", { colspan: "4", class: "th-trim", text: "Medias" }));
    ["T1", "T2", "T3", "Curso"].forEach(function (x) { cab2.appendChild(h("th", { text: x })); });
    var tb = h("tbody");
    var col = {}; // pn -> notas ordinarias
    var sus = {}; // pn -> nº de suspensos (incluidas las ACS)
    lista.forEach(function (n) {
      var algunSus = [1, 2, 3, 4, 5, 6, 7, 8, 9].some(function (pn) { var x = notaEfectiva(leerReg(n, area, pn)); return x !== null && x < 5; });
      var fila = h("tr", { class: "fila-clic" + (algunSus ? " fila-sus" : "") }, [h("th", {}, [h("button", {
        type: "button", class: "btn-num" + (algunSus ? " num-sus" : ""), text: String(n), title: "Abrir la ficha del n.º " + n + (algunSus ? " · tiene alguna SdA suspensa" : ""),
        onclick: function () { UI.alumno = n; UI.area = area; irA("individual"); },
      })].concat(alumno(n).perfil["acs_" + area] ? [h("span", { class: "mini-acs", text: "A" })] : []))]);
      for (var pn = 1; pn <= 9; pn++) {
        var r = leerReg(n, area, pn);
        var v = notaEfectiva(r);
        var acs = versionDe(n, area, pn) === "acs";
        var rec = r && num(r.recuperacion) !== null && (num(r.nota) === null || num(r.recuperacion) > num(r.nota));
        if (v !== null && !acs) (col[pn] = col[pn] || []).push(v);
        if (v !== null && v < 5) sus[pn] = (sus[pn] || 0) + 1;
        var marc = itemsMarcados(r);
        fila.appendChild(h("td", {
          class: "celda-nota " + nivelNota(v),
          title: r && r.notas ? r.notas : null,
          text: r && r.np ? "NP" : v === null ? "" : fmt(v) + (rec ? " (r)" : "") + (acs ? " A" : ""),
        }, marc ? [h("span", { class: "marca-dif", title: marc + " contenidos que falla o tiene en proceso", text: "•" })] : []));
      }
      [1, 2, 3, 0].forEach(function (t) {
        var m = mediaPeriodo(n, area, t);
        fila.appendChild(h("td", { class: "celda-nota celda-media " + nivelNota(m), text: fmt(m) }));
      });
      tb.appendChild(fila);
    });
    var pie = h("tr", { class: "fila-media" }, [h("th", { text: "Media" })]);
    for (var pn2 = 1; pn2 <= 9; pn2++) {
      var m = col[pn2] ? media(col[pn2]) : null;
      pie.appendChild(h("td", { class: "celda-nota " + nivelNota(m), text: fmt(m) }));
    }
    pie.appendChild(h("td", { colspan: "4" }));
    var pieSus = h("tr", { class: "fila-cuenta-sus" }, [h("th", { text: "Suspensos" })]);
    for (var pn3 = 1; pn3 <= 9; pn3++) {
      pieSus.appendChild(h("td", { class: sus[pn3] ? "cuenta-sus" : "", text: sus[pn3] ? String(sus[pn3]) : (col[pn3] ? "0" : "") }));
    }
    pieSus.appendChild(h("td", { colspan: "4" }));
    return h("table", { class: "tabla-grupo" }, [h("thead", {}, [cab1, cab2]), tb, h("tfoot", {}, [pie, pieSus])]);
  }

  function barrasGrupo(area, pn, lista) {
    var items = plantilla(area, pn, "ordinaria");
    var ev = lista.filter(function (n) { return versionDe(n, area, pn) === "ordinaria" && evaluado(leerReg(n, area, pn)); });
    var acsN = lista.filter(function (n) { return versionDe(n, area, pn) === "acs" && evaluado(leerReg(n, area, pn)); });
    var caja = h("div", { class: "barras" });
    if (!ev.length) {
      caja.appendChild(h("p", { class: "vacio", text: "Ningún alumno tiene aún esta SdA registrada." }));
      return caja;
    }
    caja.appendChild(h("p", { class: "nota-pie", text: ev.length + " alumnos con el examen ordinario." + (acsN.length ? " Con prueba adaptada: n.º " + acsN.join(", ") + " (ver su ficha)." : "") }));
    caja.appendChild(h("p", { class: "leyenda" }, [
      h("span", { class: "ley ley-ok", text: "Lo controla" }), h("span", { class: "ley ley-par", text: "En proceso" }), h("span", { class: "ley ley-dif", text: "Lo falla" }),
    ]));
    items.forEach(function (it) {
      var ok = [], par = [], mal = [];
      ev.forEach(function (n) {
        var e = estadoItem(leerReg(n, area, pn), it.id);
        if (e === 0) ok.push(n); else if (e === 1) par.push(n); else if (e === 2) mal.push(n);
      });
      var tot = ok.length + par.length + mal.length;
      function ancho(l) { return tot ? (l.length / tot) * 100 : 0; }
      caja.appendChild(h("div", { class: "barra-fila" }, [
        h("div", { class: "barra-etq" }, [it.contenido, it.pregunta ? h("small", { class: "muted", text: " · preg. " + it.pregunta }) : null]),
        h("div", { class: "barra-pista", title: ok.length + " lo controlan, " + par.length + " en proceso, " + mal.length + " lo fallan (de " + tot + " marcados)" }, [
          ok.length ? h("span", { class: "barra-seg seg-ok", style: "width:" + ancho(ok) + "%" }) : null,
          par.length ? h("span", { class: "barra-seg seg-par", style: "width:" + ancho(par) + "%" }) : null,
          mal.length ? h("span", { class: "barra-seg seg-dif", style: "width:" + ancho(mal) + "%" }) : null,
        ]),
        h("div", { class: "barra-val" }, tot ? [
          h("strong", { text: mal.length + " lo fallan" }), " · " + par.length + " en proceso · " + ok.length + " lo controlan" + (tot < ev.length ? " · " + (ev.length - tot) + " sin marcar" : ""),
          mal.length || par.length ? h("small", { text: (mal.length ? "Fallan: n.º " + mal.join(", ") : "") + (mal.length && par.length ? " · " : "") + (par.length ? "En proceso: n.º " + par.join(", ") : "") }) : null,
        ] : [h("span", { class: "muted", text: "Sin marcar" })]),
      ]));
    });
    return caja;
  }


  // ---------------- Suspensos ----------------

  function calcularSuspensos() {
    var res = [];
    activos().forEach(function (n) {
      areasDe(UI.susArea).forEach(function (area) {
        var fila = null;
        if (UI.susCriterio === "prueba") {
          var v = notaEfectiva(leerReg(n, area, UI.susPrueba), UI.susRec);
          if (v !== null && v < 5) fila = { pruebas: [{ pn: UI.susPrueba, v: v }], media: null };
        } else {
          var t = UI.susCriterio === "trimestre" ? UI.susTrimestre : 0;
          var sus = pruebasDeTrimestre(t).map(function (pn) { return { pn: pn, v: notaEfectiva(leerReg(n, area, pn), UI.susRec) }; })
            .filter(function (x) { return x.v !== null && x.v < 5; });
          var m = mediaPeriodo(n, area, t, UI.susRec);
          if (UI.susCriterio === "trimestre" ? m !== null && m < 5 : sus.length) fila = { pruebas: sus, media: m };
        }
        if (fila) {
          fila.n = n; fila.area = area;
          var difs = [];
          (UI.susCriterio === "prueba" ? [UI.susPrueba] : pruebasDeTrimestre(UI.susCriterio === "trimestre" ? UI.susTrimestre : 0)).forEach(function (pn) {
            dificultades(n, area, pn).forEach(function (d) { if (d.estado === 2) difs.push(d.item.contenido); });
          });
          fila.difs = difs;
          res.push(fila);
        }
      });
    });
    return res;
  }

  // ---------------- Plástica (varios grupos) ----------------
  //
  // Notas de trabajos de Plástica de 5.º A, B y C: una tabla por grupo,
  // alumnado por número y una columna por trabajo, que se pueden añadir,
  // renombrar y quitar. Va en el documento del cuaderno (plastica). La
  // primera vez se cargan las notas transcritas en js/plastica-datos.js.

  function plasticaDesdeInicial() {
    var p = { orden: CE_PLASTICA_INICIAL.orden.slice(), grupos: {} };
    p.orden.forEach(function (g) {
      var src = CE_PLASTICA_INICIAL.grupos[g];
      var notas = {};
      src.filas.forEach(function (fila, i) {
        var o = {};
        fila.forEach(function (v, j) { if (v !== "") o[src.trabajos[j].id] = v; });
        notas[String(i + 1)] = o;
      });
      p.grupos[g] = { nombre: src.nombre, n: src.filas.length, trabajos: JSON.parse(JSON.stringify(src.trabajos)), notas: notas };
    });
    return p;
  }
  // Las notas transcritas son del cuaderno original (5.º C · 2026-27);
  // una cuenta nueva empieza sin grupos y los crea con «+ Grupo».
  function plastica() {
    if (!S.plastica || !S.plastica.grupos) {
      S.plastica = S.grupo === GRUPO_ORIGINAL ? plasticaDesdeInicial() : { orden: [], grupos: {} };
      S.plastica.tardeMarcada = true;
      guardar("meta");
    }
    // Cuaderno cargado antes de existir la marca de entrega tardía: los
    // 5 que en el papel eran un 0 con un 5 encima pasan a "5t".
    if (!S.plastica.tardeMarcada) {
      Object.keys(CE_PLASTICA_TARDE).forEach(function (g) {
        var gr = S.plastica.grupos[g];
        if (!gr) return;
        CE_PLASTICA_TARDE[g].forEach(function (x) {
          var o = gr.notas[String(x[0])];
          if (o && o[x[1]] === "5") o[x[1]] = "5t";
        });
      });
      S.plastica.tardeMarcada = true;
      guardar("meta");
    }
    // Alumna nueva en 5.º B (3-dic-2026): entra como n.º 8 y los demás
    // avanzan un número (la clase pasa a 26). Se hace una sola vez.
    S.plastica.cambios = S.plastica.cambios || {};
    if (!S.plastica.cambios.alumna5B8 && S.grupo === GRUPO_ORIGINAL) {
      var g5b = S.plastica.grupos["5B"];
      var vacio26 = g5b && !Object.keys(g5b.notas["26"] || {}).length;
      if (g5b && (g5b.n === 25 || (g5b.n === 26 && vacio26))) {
        g5b.n = 25;
        insertarAlumnoPlastica(g5b, 8);
      }
      S.plastica.cambios.alumna5B8 = true;
      guardar("meta");
    }
    return S.plastica;
  }
  // Inserta un alumno en la posición pos: sus casillas quedan vacías y los
  // que van detrás avanzan un número con todas sus notas.
  function insertarAlumnoPlastica(gr, pos) {
    for (var k = gr.n; k >= pos; k--) {
      if (gr.notas[String(k)]) gr.notas[String(k + 1)] = gr.notas[String(k)];
      else delete gr.notas[String(k + 1)];
    }
    gr.notas[String(pos)] = {};
    gr.n++;
  }
  function nuevoGrupoPlastica() {
    var P = plastica();
    var nombre = prompt("Nombre del grupo (por ejemplo «5.º A»):");
    if (!nombre || !nombre.trim()) return;
    var n = parseInt(prompt("¿Cuántos alumnos tiene?", "25"), 10);
    if (!(n >= 1 && n <= MAX_ALUMNOS)) n = 25;
    var id = "g" + Date.now().toString(36);
    P.orden.push(id);
    P.grupos[id] = { nombre: nombre.trim().slice(0, 20), n: n, trabajos: [], notas: {} };
    UI.plasticaGrupo = id;
    guardar("meta"); pintar();
  }
  // "9+1" -> {base: 9, extra: 1}; "5t" -> entregado fuera de plazo;
  // "—" -> excluida; "" -> vacía.
  function leerNotaPlastica(t) {
    t = String(t == null ? "" : t).trim();
    if (!t) return { vacia: true };
    if (t === "—" || t === "-") return { excluida: true };
    var m = /^(\d{1,2}(?:[.,]\d{1,2})?)(?:\s*\+\s*(\d(?:[.,]\d)?))?\s*(t)?$/i.exec(t);
    if (!m) return { error: true };
    var base = parseFloat(m[1].replace(",", ".")), extra = m[2] ? parseFloat(m[2].replace(",", ".")) : 0;
    if (base > 10) return { error: true };
    return { base: base, extra: extra, valor: Math.min(10, base + extra), tarde: !!m[3] };
  }
  function normalizarNotaPlastica(t) {
    t = String(t || "").trim().replace(/\s+/g, "").replace(/T$/, "t");
    if (t === "-") t = "—";
    return t.replace(",", ".");
  }
  function verNotaPlastica(t) {
    return String(t || "").replace(".", ",");
  }
  function mediaPlastica(gr, num) {
    var vals = [];
    gr.trabajos.forEach(function (tr) {
      var r = leerNotaPlastica((gr.notas[num] || {})[tr.id]);
      if (r.valor !== undefined) vals.push(r.valor);
    });
    return media(vals);
  }

  // Grupo de Plástica que corresponde al alumnado de este cuaderno (mismos
  // números de lista): el elegido en la pestaña Plástica o, si no se ha
  // elegido, el que se llama como el grupo del cuaderno («5.º C»).
  function grupoPlasticaEnlazado() {
    var P = plastica();
    if (P.enlazado === "") return null;
    if (P.enlazado && P.grupos[P.enlazado]) return P.grupos[P.enlazado];
    var g = normalizar(S.grupo || "").replace(/\s+/g, "");
    var id = P.orden.filter(function (k) {
      var nom = normalizar(P.grupos[k].nombre).replace(/\s+/g, "");
      return nom && g.indexOf(nom) === 0;
    })[0];
    return id ? P.grupos[id] : null;
  }
  // Trimestre de un trabajo por su día de entrega (aprox.: sep-dic, ene-mar,
  // abr-jun); sin fecha, 0 = sale en cualquier periodo.
  function trimestreDeFecha(f) {
    if (!f) return 0;
    var m = +f.slice(5, 7);
    return m >= 9 ? 1 : m <= 3 ? 2 : 3;
  }
  function trabajosPlasticaPeriodo(gr, t) {
    return gr.trabajos.filter(function (tr) { return !t || !tr.fecha || trimestreDeFecha(tr.fecha) === t; });
  }
  function estadoNotaPlastica(r) {
    if (r.excluida) return "no se valora";
    if (r.tarde) return "entregado fuera de plazo";
    if (r.base === 0) return "no lo entregó el día de entrega";
    return "";
  }

  function bloquePlasticaResumen(n, t) {
    var gr = grupoPlasticaEnlazado();
    if (!gr || n > gr.n) return null;
    var trs = trabajosPlasticaPeriodo(gr, t);
    var notas = gr.notas[String(n)] || {};
    var vals = [];
    var filas = trs.map(function (tr) {
      var r = leerNotaPlastica(notas[tr.id]);
      if (r.valor !== undefined) vals.push(r.valor);
      return h("tr", {}, [
        h("td", { text: tr.nombre }),
        h("td", { text: tr.fecha ? fechaLarga(tr.fecha) : "—" }),
        h("td", { class: "celda-nota " + (r.valor !== undefined ? nivelNota(r.valor) : ""), text: r.vacia ? "Sin nota" : verNotaPlastica(String(notas[tr.id]).replace(/t$/, "")) }),
        h("td", { class: "td-notas", text: estadoNotaPlastica(r) }),
      ]);
    });
    if (!filas.length) return null;
    var m = media(vals);
    return [
      h("h4", { text: "Plástica" + (m !== null ? " · media " + fmt(m) : "") }),
      h("div", { class: "tabla-scroll" }, [h("table", { class: "tabla-simple tabla-res" }, [
        h("thead", {}, [h("tr", {}, ["Trabajo", "Entrega", "Nota", "Observación"].map(function (x) { return h("th", { text: x }); }))]),
        h("tbody", {}, filas),
      ])]),
    ];
  }

  function vistaGrupoPlastica(lista) {
    var gr = grupoPlasticaEnlazado();
    var tabla = h("table", { class: "tabla-grupo" });
    tabla.appendChild(h("thead", {}, [h("tr", {}, [h("th", { text: "N.º" })]
      .concat(gr.trabajos.map(function (tr) { return h("th", { title: tr.fecha ? "Entrega: " + fechaLarga(tr.fecha) : null, text: tr.nombre }); }))
      .concat([h("th", { text: "Media" })]))]));
    var tb = h("tbody");
    var resumen = gr.trabajos.map(function () { return { vals: [], ceros: [], tarde: [], sinNota: [], sus: [] }; });
    lista.forEach(function (n) {
      if (n > gr.n) return;
      var notas = gr.notas[String(n)] || {};
      var vals = [];
      var algunSus = false;
      var celdas = gr.trabajos.map(function (tr, j) {
        var r = leerNotaPlastica(notas[tr.id]);
        var R = resumen[j];
        if (r.valor !== undefined) { vals.push(r.valor); R.vals.push(r.valor); if (r.valor < 5) { R.sus.push(n); algunSus = true; } }
        if (r.base === 0 && !r.tarde) R.ceros.push(n);
        if (r.tarde) R.tarde.push(n);
        if (r.vacia) R.sinNota.push(n);
        return h("td", { class: "celda-nota " + (r.valor !== undefined ? nivelNota(r.valor) : "") + (r.tarde ? " pl-tarde-celda" : ""), title: estadoNotaPlastica(r) || null, text: r.vacia ? "" : verNotaPlastica(notas[tr.id]) });
      });
      var m = media(vals);
      tb.appendChild(h("tr", { class: algunSus ? "fila-sus" : "" }, [h("th", {}, [h("button", {
        type: "button", class: "btn-num" + (algunSus ? " num-sus" : ""), text: String(n), title: "Abrir la ficha del n.º " + n,
        onclick: function () { UI.alumno = n; irA("individual"); },
      })])].concat(celdas).concat([h("td", { class: "celda-nota celda-media " + nivelNota(m), text: fmt(m) })])));
    });
    tabla.appendChild(tb);
    tabla.appendChild(h("tfoot", {}, [h("tr", { class: "fila-media" }, [h("th", { text: "Media" })].concat(resumen.map(function (R) {
      var m = media(R.vals); return h("td", { class: "celda-nota " + nivelNota(m), text: fmt(m) });
    })).concat([h("td")]))]));

    var izq = h("section", { class: "col col-grupo" }, [
      h("div", { class: "fila-titulo" }, [h("h2", { text: "Grupo clase" }), leyendaNotas(), selectAreaGrupo("plastica")]),
      h("p", { class: "nota-pie", text: "Plástica de " + gr.nombre + " (se edita en la pestaña Plástica). 0 = no lo entregó el día de entrega · t = entregado fuera de plazo · la media no cuenta vacías ni «—»." }),
      h("div", { class: "col-scroll" }, [tabla]),
    ]);
    var lis = gr.trabajos.map(function (tr, j) {
      var R = resumen[j];
      var m = media(R.vals);
      return h("div", { class: "pl-res-trabajo" }, [
        h("div", { class: "pl-res-cab" }, [h("strong", { text: tr.nombre }), h("span", { class: "pill " + nivelNota(m), text: m === null ? "Sin notas" : "Media " + fmt(m) })]),
        h("p", { class: "nota-pie", text: tr.fecha ? "Entrega: " + fechaLarga(tr.fecha) : "Sin día de entrega" }),
        R.sus.length ? h("p", {}, [h("strong", { text: "Suspensos: " }), "n.º " + R.sus.join(", ")]) : null,
        R.ceros.length ? h("p", {}, [h("strong", { text: "Sin entregar (0): " }), "n.º " + R.ceros.join(", ")]) : null,
        R.tarde.length ? h("p", {}, [h("strong", { text: "Entregados tarde: " }), "n.º " + R.tarde.join(", ")]) : null,
        R.sinNota.length ? h("p", {}, [h("strong", { text: "Sin nota: " }), "n.º " + R.sinNota.join(", ")]) : null,
      ]);
    });
    var dcha = h("section", { class: "col col-barras" }, [
      h("div", { class: "fila-titulo" }, [h("h3", { text: "Trabajos de Plástica" })]),
      h("div", { class: "col-scroll" }, lis.length ? lis : [h("p", { class: "vacio", text: "Aún no hay trabajos." })]),
    ]);
    main.appendChild(h("div", { class: "ficha-2col" }, [izq, dcha]));
  }

  function vistaPlastica() {
    main.classList.add("vista-fija");
    var P = plastica();
    if (!P.orden.length) {
      main.classList.remove("vista-fija");
      main.appendChild(h("section", { class: "tarjeta" }, [
        h("h2", { text: "Plástica" }),
        h("p", { text: "Registra aquí las notas de los trabajos de Plástica de cada grupo al que das clase. Empieza creando un grupo." }),
        h("button", { type: "button", class: "btn btn-primario", text: "+ Grupo", onclick: nuevoGrupoPlastica }),
      ]));
      return;
    }
    var gid = P.grupos[UI.plasticaGrupo] ? UI.plasticaGrupo : P.orden[0];
    var gr = P.grupos[gid];

    var seg = h("div", { class: "seg", role: "tablist", "aria-label": "Grupo" });
    P.orden.forEach(function (g) {
      seg.appendChild(h("button", {
        type: "button", role: "tab", class: "seg-btn" + (g === gid ? " activo" : ""), "aria-selected": g === gid ? "true" : "false",
        text: P.grupos[g].nombre, onclick: function () { UI.plasticaGrupo = g; pintar(); },
      }));
    });

    var tabla = h("table", { class: "tabla-plastica" });
    var cab = h("tr", {}, [h("th", { class: "pl-num", text: "N.º" })]);
    gr.trabajos.forEach(function (tr, j) {
      cab.appendChild(h("th", { class: "pl-trabajo" }, [
        h("button", { type: "button", class: "pl-nombre", title: "Cambiar el nombre, moverlo o quitar este trabajo", text: tr.nombre, onclick: function () { menuTrabajo(gr, j); } }),
        h("label", { class: "pl-fecha", title: "Día de entrega" }, [
          h("span", { text: "Entrega" }),
          h("input", { type: "date", value: tr.fecha || "", "aria-label": "Día de entrega de " + tr.nombre, onchange: function (e) {
            tr.fecha = e.target.value || "";
            guardar("meta");
          } }),
        ]),
      ]));
    });
    cab.appendChild(h("th", { class: "pl-media", text: "Media" }));
    tabla.appendChild(h("thead", {}, [cab]));

    var tb = h("tbody");
    var celdasMedia = {};
    for (var n = 1; n <= gr.n; n++) (function (num) {
      var k = String(num);
      var fila = h("tr", {}, [h("th", { class: "pl-num", text: k })]);
      gr.trabajos.forEach(function (tr) {
        var val = (gr.notas[k] || {})[tr.id] || "";
        var r = leerNotaPlastica(val);
        var inp = h("input", {
          type: "text", class: "pl-celda " + claseNotaPlastica(r), value: verNotaPlastica(val),
          title: r.tarde ? "Entregado fuera de plazo" : r.base === 0 ? "No lo trajo el día de entrega" : null,
          "aria-label": "Alumno/a " + k + " · " + tr.nombre, maxlength: "7",
          onchange: function (e) {
            var t = normalizarNotaPlastica(e.target.value);
            var rr = leerNotaPlastica(t);
            if (rr.error) {
              e.target.setCustomValidity("Escribe una nota de 0 a 10 (8, 8,5, 9+1, 5t si lo entregó tarde) o — si no se valora");
              e.target.reportValidity();
              return;
            }
            e.target.setCustomValidity("");
            gr.notas[k] = gr.notas[k] || {};
            if (t) gr.notas[k][tr.id] = t; else delete gr.notas[k][tr.id];
            e.target.value = verNotaPlastica(t);
            e.target.className = "pl-celda " + claseNotaPlastica(rr);
            e.target.title = rr.tarde ? "Entregado fuera de plazo" : rr.base === 0 ? "No lo trajo el día de entrega" : "";
            var m = mediaPlastica(gr, k);
            celdasMedia[k].textContent = fmt(m);
            celdasMedia[k].className = "pl-media celda-nota " + nivelNota(m);
            guardar("meta");
          },
          onkeydown: function (e) {
            // Intro baja a la misma columna del alumno siguiente.
            if (e.key !== "Enter") return;
            e.preventDefault();
            e.target.dispatchEvent(new Event("change"));
            var td = e.target.parentNode, tr2 = td.parentNode.nextElementSibling;
            if (tr2) { var sig = tr2.children[Array.prototype.indexOf.call(td.parentNode.children, td)]; if (sig && sig.firstChild) sig.firstChild.focus(); }
          },
        });
        fila.appendChild(h("td", {}, [inp]));
      });
      var m = mediaPlastica(gr, k);
      celdasMedia[k] = h("td", { class: "pl-media celda-nota " + nivelNota(m), text: fmt(m) });
      fila.appendChild(celdasMedia[k]);
      tb.appendChild(fila);
    })(n);
    tabla.appendChild(tb);

    // Media del grupo por trabajo.
    var pie = h("tr", { class: "fila-media" }, [h("th", { class: "pl-num", text: "Media" })]);
    gr.trabajos.forEach(function (tr) {
      var vals = [];
      for (var n2 = 1; n2 <= gr.n; n2++) { var r2 = leerNotaPlastica((gr.notas[n2] || {})[tr.id]); if (r2.valor !== undefined) vals.push(r2.valor); }
      var m2 = media(vals);
      pie.appendChild(h("td", { class: "celda-nota " + nivelNota(m2), text: fmt(m2) }));
    });
    pie.appendChild(h("td"));
    tabla.appendChild(h("tfoot", {}, [pie]));

    main.appendChild(h("section", { class: "col col-plastica" }, [
      h("div", { class: "fila-titulo" }, [
        h("div", { class: "pl-titulo" }, [h("h2", { text: "Plástica" }), seg]),
        h("div", { class: "acciones" }, [
          h("button", { type: "button", class: "btn btn-primario", text: "+ Nuevo trabajo", onclick: function () {
            var nombre = prompt("Nombre del nuevo trabajo de " + gr.nombre + ":");
            if (!nombre || !nombre.trim()) return;
            var f = prompt("Día de entrega (dd/mm/aaaa), o déjalo vacío para ponerlo después:", "");
            var mF = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/.exec((f || "").trim());
            gr.trabajos.push({ id: "t" + Date.now().toString(36), nombre: nombre.trim().slice(0, 40), fecha: mF ? mF[3] + "-" + ("0" + mF[2]).slice(-2) + "-" + ("0" + mF[1]).slice(-2) : "" });
            guardar("meta"); pintar();
          } }),
          h("button", { type: "button", class: "btn", text: "Insertar alumno", title: "Meter un alumno nuevo en un número de la lista; los que van detrás avanzan uno", onclick: function () {
            if (gr.n >= MAX_ALUMNOS) { alert("Como mucho " + MAX_ALUMNOS + " alumnos por grupo."); return; }
            var r = prompt("¿Qué número de lista tiene el alumno nuevo en " + gr.nombre + "? (1 a " + (gr.n + 1) + ")\nLos que van detrás avanzan un número con sus notas.", "");
            if (r === null) return;
            var pos = parseInt(r, 10);
            if (!(pos >= 1 && pos <= gr.n + 1)) { alert("Escribe un número del 1 al " + (gr.n + 1) + "."); return; }
            if (!confirm("El nuevo alumno será el n.º " + pos + " de " + gr.nombre + " con las casillas vacías. Del " + pos + " al " + gr.n + " pasan a ser del " + (pos + 1) + " al " + (gr.n + 1) + ". ¿Seguir?")) return;
            insertarAlumnoPlastica(gr, pos);
            guardar("meta"); pintar();
          } }),
          h("button", { type: "button", class: "btn", text: "+ Alumno", title: "Añadir el n.º " + (gr.n + 1) + " a " + gr.nombre, onclick: function () {
            if (gr.n >= MAX_ALUMNOS) { alert("Como mucho " + MAX_ALUMNOS + " alumnos por grupo."); return; }
            if (!confirm("¿Añadir el alumno n.º " + (gr.n + 1) + " a " + gr.nombre + "?")) return;
            gr.n++; guardar("meta"); pintar();
          } }),
          h("button", { type: "button", class: "btn", text: "+ Grupo", title: "Crear otro grupo de Plástica", onclick: nuevoGrupoPlastica }),
        ]),
      ]),
      h("div", { class: "pl-enlace" }, [
        leyendaNotas(),
        h("label", { class: "check", title: "Sus notas de Plástica salen en Grupo clase y en el Resumen de este cuaderno" }, [
          "Grupo del cuaderno (sale en Grupo clase y Resumen): ",
          opciones(h("select", { class: "campo", onchange: function (e) { P.enlazado = e.target.value; guardar("meta"); pintar(); } }),
            [{ v: "", t: "Ninguno" }].concat(P.orden.map(function (g) { return { v: g, t: P.grupos[g].nombre }; })),
            (function () { var e = grupoPlasticaEnlazado(); return e ? P.orden.filter(function (g) { return P.grupos[g] === e; })[0] : ""; })()),
        ]),
      ]),
      h("p", { class: "nota-pie" }, [
        "Escribe la nota en la casilla: 8 · 8,5 · 9+1 (punto extra, hasta 10) · — si no se valora. Intro pasa al siguiente. ",
        h("strong", { text: "0" }), " = no lo trajo el día de entrega; si lo entrega después, escribe ", h("strong", { text: "5t" }),
        " (entregado tarde, se marca con ", h("span", { class: "pl-tarde-muestra", text: "t" }), "). La media no cuenta vacías ni «—». Pulsa el nombre de un trabajo para renombrarlo, moverlo o quitarlo.",
      ]),
      h("div", { class: "col-scroll" }, [tabla]),
    ]));
  }

  function claseNotaPlastica(r) {
    if (r.excluida) return "pl-excluida";
    if (r.valor === undefined) return "";
    return nivelNota(r.valor) + (r.base === 0 ? " pl-cero" : "") + (r.tarde ? " pl-tarde" : "");
  }

  function menuTrabajo(gr, j) {
    var tr = gr.trabajos[j];
    var op = prompt("«" + tr.nombre + "»\n\nEscribe un nombre nuevo para cambiarlo,\n< para moverlo a la izquierda, > a la derecha,\no BORRAR para quitarlo con sus notas.", tr.nombre);
    if (op === null) return;
    op = op.trim();
    if (!op || op === tr.nombre) return;
    if (op === "<" || op === ">") {
      var k = op === "<" ? j - 1 : j + 1;
      if (k < 0 || k >= gr.trabajos.length) return;
      gr.trabajos.splice(j, 1);
      gr.trabajos.splice(k, 0, tr);
    } else if (op.toUpperCase() === "BORRAR") {
      if (!confirm("¿Quitar «" + tr.nombre + "» y todas sus notas de " + gr.nombre + "?")) return;
      gr.trabajos.splice(j, 1);
      Object.keys(gr.notas).forEach(function (n) { delete gr.notas[n][tr.id]; });
    } else {
      tr.nombre = op.slice(0, 40);
    }
    guardar("meta"); pintar();
  }

  // ---------------- Práctica docente ----------------
  //
  // Las tres fichas del centro (js/practica.js) para cada SdA de cada
  // área: un nivel por indicador y propuestas de mejora por ficha. Se
  // guardan en el documento del cuaderno (practica) y se descargan en
  // PDF con html2pdf.js, que se carga del CDN solo al pedir el PDF.

  var LOGO_JUNTA = "img/logo-junta.png";
  var LOGO_CENTRO = "img/logo-centro.png";
  // Espera a que los logotipos estén cargados antes de dibujar el PDF.
  function logosListos(doc) {
    return Promise.all(Array.prototype.map.call(doc.querySelectorAll("img"), function (im) {
      if (im.complete && im.naturalWidth) return Promise.resolve();
      return new Promise(function (ok) { im.onload = ok; im.onerror = ok; });
    }));
  }
  var HTML2PDF_URL = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";

  function clavePractica(area, pn) {
    return area + "-" + pn;
  }
  function datosPractica(area, pn, crear) {
    var k = clavePractica(area, pn);
    if (!S.practica[k] && crear) S.practica[k] = { v: {}, mejoras: {}, fecha: "" };
    return S.practica[k] || { v: {}, mejoras: {}, fecha: "" };
  }
  function totalIndicadores() {
    return CE_PRACTICA.reduce(function (a, f) { return a + f.indicadores.length; }, 0);
  }
  function valoradosPractica(area, pn) {
    var d = datosPractica(area, pn);
    return Object.keys(d.v || {}).filter(function (k) { return d.v[k] >= 1 && d.v[k] <= 3; }).length;
  }

  function vistaPractica() {
    main.classList.add("vista-fija");
    var area = UI.practicaArea || "lengua";
    var pn = UI.practicaSda || 1;

    var areaSeg = h("div", { class: "seg", role: "tablist", "aria-label": "Área" });
    CE_AREAS.forEach(function (a) {
      areaSeg.appendChild(h("button", {
        type: "button", role: "tab", class: "seg-btn" + (area === a.id ? " activo" : ""), "aria-selected": area === a.id ? "true" : "false",
        text: a.label, onclick: function () { UI.practicaArea = a.id; pintar(); },
      }));
    });
    var total = totalIndicadores();
    var chips = h("div", { class: "chips-sda", role: "tablist", "aria-label": "SdA" });
    function pintarChipsPractica() {
    vaciar(chips);
    for (var t = 1; t <= 3; t++) {
      var grupo = h("div", { class: "chips-trim", title: t + ".º trimestre" });
      pruebasDeTrimestre(t).forEach(function (p) {
        var hechos = valoradosPractica(area, p);
        grupo.appendChild(h("button", {
          type: "button", role: "tab", "aria-selected": p === pn ? "true" : "false",
          class: "chip-sda" + (p === pn ? " activo" : ""), title: etqPn(p) + " · " + hechos + " de " + total + " indicadores valorados",
          onclick: function () { UI.practicaSda = p; pintar(); },
        }, [
          h("span", { class: "chip-sda-n", text: etqPn(p) }),
          h("span", { class: "chip-sda-nota " + (hechos === total ? "nota-n" : hechos ? "nota-b" : ""), text: hechos === total ? "✓" : hechos ? hechos + "/" + total : "–" }),
        ]));
      });
      chips.appendChild(grupo);
    }
    }
    pintarChipsPractica();

    var d = datosPractica(area, pn);
    var cuerpo = h("div", { class: "col-scroll practica-cuerpo" });
    CE_PRACTICA.forEach(function (ficha) {
      cuerpo.appendChild(tablaFichaEditable(area, pn, ficha, pintarChipsPractica));
    });
    var msg = h("span", { class: "nota-pie", role: "status" });

    main.appendChild(h("section", { class: "col col-practica" }, [
      h("div", { class: "fila-titulo fila-sda" }, [areaSeg, chips]),
      h("div", { class: "fila-titulo practica-cab" }, [
        h("div", {}, [
          h("h2", { text: "Ev.SdA · " + nombreArea(area) + " · " + etqPn(pn) + " · valoración de la práctica docente" }),
          h("p", { class: "nota-pie", text: metaPrueba(area, pn).titulo + (d.fecha ? " · última valoración: " + fechaLarga(d.fecha) : "") + ". Pulsa el nivel de cada indicador (vuelve a pulsarlo para quitarlo)." }),
        ]),
        h("div", { class: "acciones" }, [
          h("button", { type: "button", class: "btn btn-primario", text: "⬇ PDF de esta SdA", onclick: function () { descargarPractica(area, [pn], "practica-docente-" + area + "-sda" + pn, msg); } }),
          h("button", { type: "button", class: "btn", text: "⬇ PDF del trimestre", onclick: function () { var tr = Math.ceil(pn / 3); descargarPractica(area, pruebasDeTrimestre(tr), "practica-docente-" + area + "-trimestre" + tr, msg); } }),
          h("button", { type: "button", class: "btn", text: "⬇ PDF de todo el curso", onclick: function () { descargarPractica(area, pruebasDeTrimestre(0), "practica-docente-" + area + "-curso", msg); } }),
          msg,
        ]),
      ]),
      cuerpo,
    ]));
  }

  // alCambiar: repinta solo el contador de la SdA, sin redibujar la vista
  // (redibujarla devolvía la ficha al principio en cada clic).
  function tablaFichaEditable(area, pn, ficha, alCambiar) {
    var tabla = h("table", { class: "ficha-practica" }, [
      h("colgroup", {}, [h("col", { style: "width:17%" }), h("col"), h("col"), h("col")]),
    ]);
    tabla.appendChild(h("thead", {}, [
      h("tr", {}, [h("th", { colspan: "4", class: "ficha-titulo", text: ficha.titulo })]),
      h("tr", {}, [h("th", { class: "ficha-ind", text: "Indicador" })].concat(ficha.niveles.map(function (nv) { return h("th", { text: nv }); }))),
    ]));
    var tb = h("tbody");
    ficha.indicadores.forEach(function (ind) {
      var fila = h("tr");
      fila.appendChild(h("th", { class: "ficha-ind", text: ind.label }));
      ind.d.forEach(function (texto, i) {
        var nivel = i + 1;
        var sel = datosPractica(area, pn).v[ind.id] === nivel;
        fila.appendChild(h("td", { class: "ficha-celda" }, [h("button", {
          type: "button", class: "ficha-opcion nivel-" + nivel + (sel ? " activo" : ""), "aria-pressed": sel ? "true" : "false",
          title: sel ? "Marcado nivel " + nivel + " (pulsa para quitarlo)" : "Marcar nivel " + nivel,
          onclick: function () {
            var dd = datosPractica(area, pn, true);
            if (dd.v[ind.id] === nivel) delete dd.v[ind.id]; else dd.v[ind.id] = nivel;
            dd.fecha = hoyISO();
            guardar("meta");
            Array.prototype.forEach.call(fila.querySelectorAll(".ficha-opcion"), function (b, j) {
              var on = dd.v[ind.id] === j + 1;
              b.classList.toggle("activo", on);
              b.setAttribute("aria-pressed", on ? "true" : "false");
              b.title = on ? "Marcado nivel " + (j + 1) + " (pulsa para quitarlo)" : "Marcar nivel " + (j + 1);
            });
            if (alCambiar) alCambiar();
          },
        }, [h("span", { class: "ficha-num", text: String(nivel) })].concat(textoRico(texto)))]));
      });
      tb.appendChild(fila);
    });
    tabla.appendChild(tb);
    var idm = "mejora-" + area + pn + "-" + ficha.id;
    var mejora = h("div", { class: "campo-grupo campo-ancho ficha-mejora" }, [
      h("label", { for: idm, text: "Propuestas de mejora" }),
      h("textarea", { id: idm, class: "campo", rows: "2", oninput: function (e) {
        var dd = datosPractica(area, pn, true);
        dd.mejoras = dd.mejoras || {};
        dd.mejoras[ficha.id] = e.target.value;
        dd.fecha = hoyISO();
        guardar("meta");
      } }, [(datosPractica(area, pn).mejoras || {})[ficha.id] || ""]),
    ]);
    return h("div", { class: "ficha-bloque" }, [h("div", { class: "tabla-scroll" }, [tabla]), mejora]);
  }

  // Texto con **negritas** (las del original) como nodos.
  function textoRico(t) {
    return String(t).split("**").map(function (trozo, i) {
      return i % 2 ? h("strong", { text: trozo }) : document.createTextNode(trozo);
    });
  }

  // Documento para el PDF: cada ficha es una hoja A4 de tamaño exacto,
  // con la misma distribución que el original del centro (medida sobre
  // la ficha en papel): logotipos arriba, título general solo en la
  // primera ficha, tabla de 630 px con las mismas proporciones de
  // columna y el recuadro de propuestas de mejora. La línea de
  // identificación (grupo, área, SdA) va al pie, pequeña.
  function documentoPractica(area, pns) {
    var doc = h("div", { class: "pdf-practica" });
    var primera = true;
    pns.forEach(function (pn) {
      var d = datosPractica(area, pn);
      CE_PRACTICA.forEach(function (ficha, nf) {
        var pag = h("section", { class: "pdf-pagina" + (primera ? "" : " pdf-salto") });
        primera = false;
        pag.appendChild(h("div", { class: "pdf-logos" }, [
          h("img", { src: LOGO_JUNTA, alt: "Junta de Andalucía. Consejería de Desarrollo Educativo y Formación Profesional", class: "pdf-logo-junta" }),
          h("img", { src: LOGO_CENTRO, alt: "CEIP San Indalecio", class: "pdf-logo-centro" }),
        ]));
        if (nf === 0) pag.appendChild(h("h1", { text: CE_PRACTICA_TITULO }));
        var tabla = h("table", { class: "pdf-tabla" + (nf === 0 ? " pdf-tabla-tras-titulo" : "") }, [
          // Anchos medidos sobre el original; con table-layout fixed
          // mandaría la fila del título si no se fijan aquí.
          h("colgroup", {}, ["17.2%", "22.9%", "22%", "22.9%", "5.3%", "4.85%", "4.85%"].map(function (w) { return h("col", { style: "width:" + w }); })),
        ]);
        tabla.appendChild(h("thead", {}, [
          h("tr", {}, [h("th", { colspan: "7", class: "pdf-titulo", text: ficha.titulo })]),
          h("tr", { class: "pdf-cabecera" }, [h("th", { text: "Indicador" })].concat(ficha.niveles.map(function (nv) { return h("th", { text: nv }); })).concat([1, 2, 3].map(function (x) { return h("th", { class: "pdf-n", text: String(x) }); }))),
        ]));
        var tb = h("tbody");
        ficha.indicadores.forEach(function (ind) {
          var v = (d.v || {})[ind.id];
          tb.appendChild(h("tr", {}, [h("th", { text: ind.label })]
            .concat(ind.d.map(function (texto) { return h("td", {}, textoRico(texto)); }))
            .concat([1, 2, 3].map(function (x) { return h("td", { class: "pdf-n" + (v === x ? " pdf-marca" : ""), text: v === x ? "X" : "" }); }))));
        });
        tb.appendChild(h("tr", {}, [h("td", { colspan: "7", class: "pdf-mejora" }, [
          h("strong", { text: "PROPUESTAS DE MEJORA:" }),
          h("div", { class: "pdf-mejora-texto", text: (d.mejoras || {})[ficha.id] || "" }),
        ])]));
        tabla.appendChild(tb);
        pag.appendChild(tabla);
        pag.appendChild(h("p", { class: "pdf-pie", text: [S.grupo || "", nombreArea(area), etqPn(pn) + " · " + metaPrueba(area, pn).titulo, d.fecha ? "Valorado el " + new Date(d.fecha + "T12:00:00").toLocaleDateString("es-ES") : "Sin valorar"].filter(Boolean).join("   ·   ") }));
        doc.appendChild(pag);
      });
    });
    return doc;
  }

  var cargaHtml2pdf = null;
  function cargarHtml2pdf() {
    if (window.html2pdf) return Promise.resolve(window.html2pdf);
    if (!cargaHtml2pdf) {
      cargaHtml2pdf = new Promise(function (ok, mal) {
        var sc = document.createElement("script");
        sc.src = HTML2PDF_URL;
        sc.onload = function () { window.html2pdf ? ok(window.html2pdf) : mal(new Error("html2pdf")); };
        sc.onerror = function () { cargaHtml2pdf = null; mal(new Error("No se ha podido cargar el generador de PDF")); };
        document.head.appendChild(sc);
      });
    }
    return cargaHtml2pdf;
  }

  async function descargarPractica(area, pns, nombre, msg) {
    guardarYa();
    var doc = documentoPractica(area, pns);
    msg.textContent = "Preparando el PDF…";
    try {
      var html2pdf = await cargarHtml2pdf();
      await logosListos(doc);
      await html2pdf().set({
        margin: 0,
        filename: nombre + ".pdf",
        image: { type: "jpeg", quality: 0.95 },
        html2canvas: { scale: 2, backgroundColor: "#ffffff" },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        // Cada .pdf-pagina mide exactamente una hoja: no hace falta que
        // html2pdf calcule saltos (añadiría huecos por redondeo).
        pagebreak: { mode: [] },
      }).from(doc).save();
      msg.textContent = "PDF descargado.";
    } catch (er) {
      // Sin conexión con el CDN: se imprime, y el navegador permite
      // «Guardar como PDF» en el diálogo de impresión.
      msg.textContent = "Elige «Guardar como PDF» en la ventana de impresión.";
      imprimirDocumento(doc);
    }
  }

  function imprimirDocumento(doc) {
    var caja = document.getElementById("impresion-practica");
    if (!caja) {
      caja = h("div", { id: "impresion-practica" });
      document.body.appendChild(caja);
    }
    vaciar(caja).appendChild(doc);
    document.body.classList.add("imprimiendo-practica");
    var fin = function () {
      document.body.classList.remove("imprimiendo-practica");
      vaciar(caja);
      window.removeEventListener("afterprint", fin);
    };
    window.addEventListener("afterprint", fin);
    window.print();
  }

  // ---------------- Séneca y tareas pendientes ----------------
  //
  // Control de qué notas de SdA ya están pasadas al cuaderno de Séneca
  // (por área) y una lista de tareas pendientes del docente. Todo va en
  // el documento del cuaderno (meta): una escritura por cambio.

  function claveSeneca(area, pn) {
    return area + "-" + pn;
  }
  function tareasPendientes() {
    return (S.tareas || []).filter(function (t) { return !t.hecha; }).length;
  }
  function pintarContadorTareas() {
    var b = document.querySelector('.pestana[data-vista="seneca"]');
    if (!b) return;
    var p = tareasPendientes();
    b.textContent = "Séneca" + (p ? " (" + p + ")" : "");
  }
  function hoyISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function vistaSeneca() {
    main.classList.add("vista-fija");
    var lista = activos();

    // ---- Notas pasadas a Séneca ----
    var tabla = h("table", { class: "tabla-simple tabla-seneca" }, [h("thead", {}, [h("tr", {}, [
      h("th", { text: "SdA" }),
    ].concat(CE_AREAS.map(function (a) { return h("th", { text: a.label }); })))])]);
    var tb = h("tbody");
    for (var t = 1; t <= 3; t++) {
      tb.appendChild(h("tr", { class: "fila-trim" }, [h("th", { colspan: String(1 + CE_AREAS.length), text: t + ".º trimestre" })]));
      pruebasDeTrimestre(t).forEach(function (pn) {
        tb.appendChild(h("tr", {}, [h("th", {}, [
          h("strong", { text: etqPn(pn) }),
          h("small", { class: "muted", text: " " + (metaPrueba("lengua", pn).fecha ? fechaLarga(metaPrueba("lengua", pn).fecha) : "") }),
        ])].concat(CE_AREAS.map(function (a) {
          var k = claveSeneca(a.id, pn);
          var est = S.seneca[k] || {};
          var conNota = lista.filter(function (n) { var r = leerReg(n, a.id, pn); return r && (r.np || num(r.nota) !== null); }).length;
          var completo = conNota === lista.length && lista.length > 0;
          return h("td", { class: "celda-seneca" + (est.hecho ? " hecho" : "") }, [
            h("label", { class: "check-seneca", title: est.hecho ? "Pasadas a Séneca el " + fechaLarga(est.fecha) : "Marca cuando hayas pasado estas notas a Séneca" }, [
              h("input", { type: "checkbox", checked: !!est.hecho, onchange: function (e) {
                if (e.target.checked) S.seneca[k] = { hecho: true, fecha: hoyISO() };
                else delete S.seneca[k];
                guardar("meta"); pintar();
              } }),
              est.hecho ? " En Séneca · " + fechaLarga(est.fecha) : " Pendiente",
            ]),
            h("span", { class: "notas-cuaderno" + (completo ? " completo" : conNota ? " parcial" : ""), title: "Alumnos con nota (o NP) en este cuaderno", text: conNota + "/" + lista.length + " con nota" }),
          ]);
        }))));
      });
    }
    tabla.appendChild(tb);
    var hechas = Object.keys(S.seneca).filter(function (k) { return S.seneca[k] && S.seneca[k].hecho; }).length;
    var colSeneca = h("section", { class: "col col-seneca" }, [
      h("div", { class: "fila-titulo" }, [h("h2", { text: "Notas pasadas a Séneca" }), h("span", { class: "pill pill-ok", text: hechas + " de " + (9 * CE_AREAS.length) })]),
      h("p", { class: "nota-pie", text: "Marca cada SdA cuando hayas introducido sus notas en tu cuaderno de Séneca; se guarda la fecha. «x/y con nota» te avisa si en este cuaderno aún falta alguna nota antes de pasarlas." }),
      h("div", { class: "col-scroll" }, [tabla]),
    ]);

    // ---- Tareas pendientes ----
    var fT = h("input", { type: "text", class: "campo", placeholder: "Qué te falta por hacer", "aria-label": "Tarea", required: true, maxlength: "300" });
    var fF = h("input", { type: "date", class: "campo", "aria-label": "Fecha límite (opcional)", title: "Fecha límite (opcional)" });
    var form = h("form", { class: "form-tarea", onsubmit: function (e) {
      e.preventDefault();
      var texto = fT.value.trim();
      if (!texto) return;
      S.tareas.push({ id: Date.now().toString(36), texto: texto, limite: fF.value || "", creada: hoyISO(), hecha: false });
      guardar("meta"); pintar();
    } }, [fT, fF, h("button", { type: "submit", class: "btn btn-primario", text: "Añadir" })]);

    function itemTarea(t) {
      var vencida = !t.hecha && t.limite && t.limite < hoyISO();
      return h("li", { class: "tarea" + (t.hecha ? " hecha" : "") + (vencida ? " vencida" : "") }, [
        h("label", { class: "tarea-check" }, [
          h("input", { type: "checkbox", checked: !!t.hecha, onchange: function (e) {
            t.hecha = e.target.checked;
            t.hechaEl = t.hecha ? hoyISO() : "";
            guardar("meta"); pintar();
          } }),
          h("span", { class: "tarea-texto", text: t.texto }),
        ]),
        h("span", { class: "tarea-meta", text: t.hecha ? "Hecha · " + fechaLarga(t.hechaEl) : t.limite ? (vencida ? "Vencida · " : "Para el ") + fechaLarga(t.limite) : "" }),
        h("button", { type: "button", class: "btn-enlace", text: "Borrar", "aria-label": "Borrar tarea", onclick: function () {
          if (!confirm("¿Borrar esta tarea?")) return;
          S.tareas.splice(S.tareas.indexOf(t), 1);
          guardar("meta"); pintar();
        } }),
      ]);
    }
    var pend = S.tareas.filter(function (t) { return !t.hecha; }).sort(function (a, b) {
      return (a.limite || "9999").localeCompare(b.limite || "9999") || (a.creada || "").localeCompare(b.creada || "");
    });
    var hech = S.tareas.filter(function (t) { return t.hecha; }).sort(function (a, b) { return (b.hechaEl || "").localeCompare(a.hechaEl || ""); });
    var colTareas = h("section", { class: "col col-tareas" }, [
      h("div", { class: "fila-titulo" }, [h("h2", { text: "Me falta por hacer" }), pend.length ? h("span", { class: "pill pill-dif", text: pend.length + " pendiente" + (pend.length === 1 ? "" : "s") }) : null]),
      form,
      h("div", { class: "col-scroll" }, [
        h("ul", { class: "lista-tareas" }, pend.length ? pend.map(itemTarea) : [h("li", { class: "vacio", text: "Nada pendiente." })]),
        hech.length ? h("details", { class: "ver-datos" }, [
          h("summary", { text: "Hechas (" + hech.length + ")" }),
          h("ul", { class: "lista-tareas" }, hech.map(itemTarea)),
          h("button", { type: "button", class: "btn-enlace", text: "Borrar todas las hechas", onclick: function () {
            if (!confirm("¿Borrar las " + hech.length + " tareas hechas?")) return;
            S.tareas = S.tareas.filter(function (t) { return !t.hecha; });
            guardar("meta"); pintar();
          } }),
        ]) : null,
      ]),
    ]);
    main.appendChild(h("div", { class: "ficha-2col ficha-seneca" }, [colSeneca, colTareas]));
  }

  // ---------------- Buscar por contenido ----------------
  //
  // Un mismo contenido sale en varias SdA con nombres parecidos
  // («Divisiones y su prueba», «Divisiones», «Divisiones y ¿es divisor?»).
  // Esta vista los busca por texto en todas las SdA y dice qué alumnos
  // lo fallan o lo tienen en proceso en cada una.

  var SUGERENCIAS_CONTENIDO = {
    mates: ["divisiones", "multiplicaciones", "sumas", "restas", "problemas", "jerarquía", "múltiplos", "divisores", "redondeo", "ángulos", "coordenadas", "fracciones", "decimales"],
    lengua: ["comprensión lectora", "comprensión oral", "dictado", "acentuación", "agudas", "verbo", "sinónimos", "prefijos", "enunciado", "diptongos"],
  };
  function normalizar(t) {
    return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[«»"]/g, "");
  }
  // Términos separados por comas: basta con que coincida uno.
  function terminosBusqueda(t) {
    return String(t || "").split(",").map(normalizar).map(function (x) { return x.trim(); }).filter(Boolean);
  }

  // Contenidos que coinciden: [{area, pn, version, item}]
  function contenidosQueCoinciden(texto, areaSel, t) {
    var terms = terminosBusqueda(texto);
    if (!terms.length) return [];
    var res = [];
    areasDe(areaSel).forEach(function (area) {
      pruebasDeTrimestre(t).forEach(function (pn) {
        ["ordinaria", "acs"].forEach(function (version) {
          plantilla(area, pn, version).forEach(function (it) {
            var c = normalizar(it.contenido);
            if (terms.some(function (q) { return c.indexOf(q) !== -1; })) res.push({ area: area, pn: pn, version: version, item: it });
          });
        });
      });
    });
    return res;
  }

  function vistaContenidos() {
    var caja = h("section", { class: "tarjeta no-imprimir" });
    var entrada = h("input", {
      type: "search", class: "campo campo-buscar", value: UI.conTexto, placeholder: "Por ejemplo: divisiones   (varios: divisiones, problemas)",
      "aria-label": "Contenido que buscas",
    });
    var temporizadorBusqueda = null;
    entrada.addEventListener("input", function () {
      clearTimeout(temporizadorBusqueda);
      temporizadorBusqueda = setTimeout(function () { UI.conTexto = entrada.value; pintarResultado(); }, 250);
    });
    var sugerencias = h("div", { class: "sugerencias" });
    function pintarSugerencias() {
      vaciar(sugerencias);
      areasDe(UI.conArea).forEach(function (area) {
        SUGERENCIAS_CONTENIDO[area].forEach(function (sug) {
          sugerencias.appendChild(h("button", { type: "button", class: "chip-sug", text: sug, onclick: function () { entrada.value = sug; UI.conTexto = sug; pintarResultado(); } }));
        });
      });
    }
    var filtros = h("div", { class: "filtros" }, [
      h("label", { class: "campo-grupo campo-ancho" }, ["Contenido", entrada]),
      h("label", { class: "campo-grupo" }, ["Área", selectArea(UI.conArea, function (e) { UI.conArea = e.target.value; pintarSugerencias(); pintarResultado(); }, true)]),
      h("label", { class: "campo-grupo" }, ["Mostrar", opciones(h("select", { class: "campo", onchange: function (e) { UI.conEstado = e.target.value; pintarResultado(); } }), [
        { v: "problema", t: "Lo fallan o en proceso" },
        { v: "falla", t: "Solo lo fallan" },
        { v: "todos", t: "Todos los marcados" },
      ], UI.conEstado)]),
      h("label", { class: "campo-grupo" }, ["Periodo", opciones(h("select", { class: "campo", onchange: function (e) { UI.conPeriodo = +e.target.value; pintarResultado(); } }),
        [{ v: 0, t: "Todo el curso" }, { v: 1, t: "1.º trimestre" }, { v: 2, t: "2.º trimestre" }, { v: 3, t: "3.º trimestre" }], UI.conPeriodo)]),
    ]);
    var resultado = h("div", { class: "resultado-contenidos" });
    caja.appendChild(h("h2", { text: "¿Quién tiene problemas con…?" }));
    caja.appendChild(h("p", { class: "nota-pie", text: "Escribe un contenido y verás, en todas las SdA donde aparece, qué alumnos lo fallan o lo tienen en proceso. Solo cuenta lo que has marcado en la ficha de cada alumno." }));
    caja.appendChild(filtros);
    caja.appendChild(sugerencias);
    main.appendChild(caja);
    main.appendChild(resultado);
    pintarSugerencias();
    pintarResultado();

    function pintarResultado() {
      vaciar(resultado);
      var cols = contenidosQueCoinciden(UI.conTexto, UI.conArea, UI.conPeriodo);
      if (!terminosBusqueda(UI.conTexto).length) {
        resultado.appendChild(h("p", { class: "vacio", text: "Escribe un contenido o pulsa una de las sugerencias." }));
        return;
      }
      if (!cols.length) {
        resultado.appendChild(h("p", { class: "aviso aviso-suave", text: "Ningún contenido de las SdA contiene «" + UI.conTexto + "». Prueba con otra palabra (por ejemplo, «division» en vez de «dividir»)." }));
        return;
      }
      var filas = [];
      activos().forEach(function (n) {
        var celdas = cols.map(function (c) {
          if (versionDe(n, c.area, c.pn) !== c.version) return null;
          var r = leerReg(n, c.area, c.pn);
          if (!r || r.np) return null;
          return estadoItem(r, c.item.id);
        });
        var falla = celdas.filter(function (e) { return e === 2; }).length;
        var proceso = celdas.filter(function (e) { return e === 1; }).length;
        var controla = celdas.filter(function (e) { return e === 0; }).length;
        var incluir = UI.conEstado === "falla" ? falla > 0 : UI.conEstado === "problema" ? falla + proceso > 0 : falla + proceso + controla > 0;
        if (incluir) filas.push({ n: n, celdas: celdas, falla: falla, proceso: proceso, controla: controla });
      });
      filas.sort(function (a, b) { return (b.falla * 2 + b.proceso) - (a.falla * 2 + a.proceso) || a.n - b.n; });

      var cab = h("tr", {}, [h("th", { text: "N.º" }), h("th", { class: "th-cuenta", text: "Falla" }), h("th", { class: "th-cuenta", text: "En proceso" })].concat(cols.map(function (c) {
        return h("th", { class: "th-contenido", title: nombreArea(c.area) + " · " + etqPn(c.pn) + (c.version === "acs" ? " (ACS)" : "") + " · " + c.item.contenido }, [
          h("span", { class: "th-sda", text: (UI.conArea === "ambas" ? (c.area === "lengua" ? "Len. " : "Mat. ") : "") + etqPn(c.pn) + (c.version === "acs" ? " ACS" : "") }),
          h("span", { class: "th-nombre", text: c.item.contenido }),
        ]);
      })));
      var tb = h("tbody");
      filas.forEach(function (f) {
        tb.appendChild(h("tr", {}, [
          h("th", {}, [h("button", { type: "button", class: "btn-num", text: String(f.n), title: "Abrir la ficha del n.º " + f.n, onclick: function () { UI.alumno = f.n; irA("individual"); } })].concat(badgesPerfil(f.n))),
          h("td", { class: "td-cuenta" + (f.falla ? " cuenta-sus" : ""), text: String(f.falla) }),
          h("td", { class: "td-cuenta", text: String(f.proceso) }),
        ].concat(f.celdas.map(function (e) {
          var es = e === null ? null : ESTADOS[e];
          return h("td", { class: "celda-estado" + (e === null ? "" : " est-" + e), title: es ? es.label : "Sin marcar", text: e === 2 ? "✕" : e === 1 ? "~" : e === 0 ? "✓" : "" });
        }))));
      });
      var resumenTxt = filas.length
        ? filas.length + (filas.length === 1 ? " alumno" : " alumnos") + (UI.conEstado === "falla" ? " lo fallan" : UI.conEstado === "problema" ? " lo fallan o lo tienen en proceso" : " con algo marcado") + " en " + cols.length + (cols.length === 1 ? " contenido" : " contenidos") + "."
        : "Nadie lo falla ni lo tiene en proceso en los contenidos marcados.";
      var tarj = h("section", { class: "tarjeta" }, [
        h("div", { class: "fila-titulo" }, [
          h("h3", { text: resumenTxt }),
          filas.length ? h("div", { class: "acciones" }, [
            h("button", { type: "button", class: "btn", text: "🖨 Imprimir lista", onclick: function () { window.print(); } }),
            h("button", { type: "button", class: "btn btn-primario", text: "Resumen de estos alumnos", onclick: function () {
              UI.resSel = {};
              filas.forEach(function (f) { UI.resSel[f.n] = true; });
              UI.resArea = UI.conArea; UI.resPeriodo = UI.conPeriodo;
              irA("resumen");
            } }),
          ]) : null,
        ]),
        h("p", { class: "leyenda leyenda-estados" }, [
          h("span", { class: "est-ley est-2", text: "✕ Lo falla" }), h("span", { class: "est-ley est-1", text: "~ En proceso" }), h("span", { class: "est-ley est-0", text: "✓ Lo controla" }), h("span", { class: "muted", text: "vacío = sin marcar" }),
        ]),
        filas.length ? h("div", { class: "tabla-scroll" }, [h("table", { class: "tabla-contenidos" }, [h("thead", {}, [cab]), tb])]) : null,
      ]);
      resultado.appendChild(tarj);
    }
  }

  function vistaSuspensos() {
    var filtros = h("div", { class: "filtros" });
    filtros.appendChild(h("label", { class: "campo-grupo" }, ["Área", selectArea(UI.susArea, function (e) { UI.susArea = e.target.value; pintar(); }, true)]));
    filtros.appendChild(h("label", { class: "campo-grupo" }, ["Criterio", opciones(h("select", { class: "campo", onchange: function (e) { UI.susCriterio = e.target.value; pintar(); } }), [
      { v: "prueba", t: "Nota < 5 en una SdA" },
      { v: "trimestre", t: "Media del trimestre < 5" },
      { v: "curso", t: "Alguna SdA < 5 en el curso" },
    ], UI.susCriterio)]));
    if (UI.susCriterio === "prueba") filtros.appendChild(h("label", { class: "campo-grupo" }, ["SdA", opciones(h("select", { class: "campo", onchange: function (e) { UI.susPrueba = +e.target.value; pintar(); } }),
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (pn) { return { v: pn, t: etqPn(pn) + " (" + Math.ceil(pn / 3) + ".º trimestre)" }; }), UI.susPrueba)]));
    if (UI.susCriterio === "trimestre") filtros.appendChild(h("label", { class: "campo-grupo" }, ["Trimestre", opciones(h("select", { class: "campo", onchange: function (e) { UI.susTrimestre = +e.target.value; pintar(); } }),
      [{ v: 1, t: "1.º" }, { v: 2, t: "2.º" }, { v: 3, t: "3.º" }], UI.susTrimestre)]));
    filtros.appendChild(h("label", { class: "check" }, [h("input", { type: "checkbox", checked: UI.susRec, onchange: function (e) { UI.susRec = e.target.checked; pintar(); } }), " Contar la recuperación"]));

    var res = calcularSuspensos();
    var tabla = h("table", { class: "tabla-simple" }, [h("thead", {}, [h("tr", {}, ["N.º", "Área", "SdA por debajo de 5", UI.susCriterio === "prueba" ? null : "Media", "Contenidos que falla"].filter(Boolean).map(function (t) { return h("th", { text: t }); }))])]);
    var tb = h("tbody");
    res.forEach(function (f) {
      tb.appendChild(h("tr", {}, [
        h("th", {}, [h("button", { type: "button", class: "btn-num", text: String(f.n), onclick: function () { UI.alumno = f.n; UI.area = f.area; irA("individual"); } })].concat(badgesPerfil(f.n))),
        h("td", { text: nombreArea(f.area) }),
        h("td", {}, f.pruebas.map(function (p) { return h("span", { class: "pill nota-sus", text: etiquetaPrueba(prueba(f.area, p.pn)) + ": " + fmt(p.v) }); })),
        UI.susCriterio === "prueba" ? null : h("td", { class: "celda-nota " + nivelNota(f.media), text: fmt(f.media) }),
        h("td", { class: "td-difs", text: f.difs.length ? f.difs.join(" · ") : "Nada marcado" }),
      ]));
    });
    if (!res.length) tb.appendChild(h("tr", {}, [h("td", { colspan: "5", class: "vacio", text: "Nadie cumple este criterio con los datos registrados." })]));
    tabla.appendChild(tb);

    main.appendChild(h("section", { class: "tarjeta" }, [
      h("h2", { text: "Alumnado con pruebas suspensas" }),
      filtros,
      h("div", { class: "tabla-scroll" }, [tabla]),
      res.length ? h("div", { class: "acciones" }, [h("button", {
        type: "button", class: "btn btn-primario", text: "Hacer el resumen de estos alumnos",
        onclick: function () {
          UI.resSel = {};
          res.forEach(function (f) { UI.resSel[f.n] = true; });
          UI.resArea = UI.susArea;
          UI.resPeriodo = UI.susCriterio === "trimestre" ? UI.susTrimestre : UI.susCriterio === "prueba" ? Math.ceil(UI.susPrueba / 3) : 0;
          irA("resumen");
        },
      })]) : null,
    ]));
  }

  // ---------------- Resumen imprimible ----------------

  function vistaResumen() {
    var rej = h("div", { class: "rejilla-alumnos" });
    activos().forEach(function (n) {
      rej.appendChild(h("label", { class: "chip-check" + (UI.resSel[n] ? " activo" : "") }, [
        h("input", { type: "checkbox", checked: !!UI.resSel[n], onchange: function (e) { UI.resSel[n] = e.target.checked; e.target.parentNode.classList.toggle("activo", e.target.checked); } }),
        String(n),
      ]));
    });
    function marcarTodos(v) { activos().forEach(function (n) { UI.resSel[n] = v; }); pintar(); }

    var opc = h("div", { class: "filtros" }, [
      h("label", { class: "campo-grupo" }, ["Área", opciones(h("select", { class: "campo", onchange: function (e) { UI.resArea = e.target.value; } }), [
        { v: "todas", t: "Lengua, Matemáticas y Plástica" },
        { v: "ambas", t: "Lengua y Matemáticas" },
        { v: "lengua", t: "Lengua" },
        { v: "mates", t: "Matemáticas" },
        { v: "plastica", t: "Plástica" },
      ], UI.resArea)]),
      h("label", { class: "campo-grupo" }, ["Periodo", opciones(h("select", { class: "campo", onchange: function (e) { UI.resPeriodo = +e.target.value; } }),
        [{ v: 0, t: "Todo el curso" }, { v: 1, t: "1.º trimestre" }, { v: 2, t: "2.º trimestre" }, { v: 3, t: "3.º trimestre" }], UI.resPeriodo)]),
      h("label", { class: "check" }, [h("input", { type: "checkbox", checked: UI.resNotas, onchange: function (e) { UI.resNotas = e.target.checked; } }), " Incluir anotaciones"]),
      h("label", { class: "check" }, [h("input", { type: "checkbox", checked: UI.resMedidas, onchange: function (e) { UI.resMedidas = e.target.checked; } }), " Incluir medidas"]),
      h("label", { class: "check" }, [h("input", { type: "checkbox", checked: UI.resTutoria, onchange: function (e) { UI.resTutoria = e.target.checked; } }), " Incluir tutoría"]),
      h("label", { class: "check" }, [h("input", { type: "checkbox", checked: UI.resPagina, onchange: function (e) { UI.resPagina = e.target.checked; } }), " Un alumno por página al imprimir"]),
    ]);
    var salida = h("div", { id: "resumen-salida", class: "resumen-salida" });
    main.appendChild(h("section", { class: "tarjeta no-imprimir" }, [
      h("h2", { text: "Resumen para tutoría o equipo docente" }),
      h("p", { class: "nota-pie", text: "Elige a quién: un alumno para una tutoría, o varios para el equipo docente (con dos o más aparecen además los contenidos que fallan en común). Es de uso docente: si enseñas algo en una tutoría, que sea la ficha de ese alumno solo." }),
      h("div", { class: "acciones" }, [
        h("button", { type: "button", class: "btn", text: "Todos", onclick: function () { marcarTodos(true); } }),
        h("button", { type: "button", class: "btn", text: "Ninguno", onclick: function () { marcarTodos(false); } }),
      ]),
      rej,
      opc,
      h("div", { class: "acciones" }, [
        h("button", { type: "button", class: "btn btn-primario", text: "Generar resumen", onclick: function () { generarResumen(salida); } }),
        h("button", { type: "button", class: "btn", text: "🖨 Imprimir", onclick: function () { if (!salida.firstChild) generarResumen(salida); window.print(); } }),
      ]),
    ]));
    main.appendChild(salida);
    if (Object.keys(UI.resSel).some(function (k) { return UI.resSel[k]; })) generarResumen(salida);
  }

  function generarResumen(salida) {
    vaciar(salida);
    var sel = activos().filter(function (n) { return UI.resSel[n]; });
    if (!sel.length) {
      salida.appendChild(h("p", { class: "aviso", text: "Selecciona al menos un alumno." }));
      return;
    }
    // «todas» = Lengua, Matemáticas y Plástica; «plastica» = solo Plástica.
    var conPlastica = (UI.resArea === "todas" || UI.resArea === "plastica") && !!grupoPlasticaEnlazado();
    var areas = UI.resArea === "todas" ? ["lengua", "mates"] : UI.resArea === "plastica" ? [] : areasDe(UI.resArea);
    var pns = pruebasDeTrimestre(UI.resPeriodo);
    var periodo = UI.resPeriodo ? UI.resPeriodo + ".º trimestre" : "Todo el curso";
    salida.classList.toggle("una-por-pagina", UI.resPagina);

    salida.appendChild(h("header", { class: "res-cab" }, [
      h("h2", { text: "Seguimiento del alumnado" + (S.grupo ? " · " + S.grupo : "") }),
      h("p", { text: periodo + " · " + areas.map(nombreArea).concat(conPlastica ? ["Plástica"] : []).join(", ") + " · " + sel.length + (sel.length === 1 ? " alumno/a" : " alumnos") + " · " + new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }) }),
    ]));

    // Dificultades comunes (dos o más alumnos, áreas con contenidos).
    if (sel.length > 1 && areas.length) {
      var cuenta = {};
      sel.forEach(function (n) {
        areas.forEach(function (area) {
          pns.forEach(function (pn) {
            dificultades(n, area, pn).forEach(function (d) {
              var k = area + "|" + pn + "|" + d.version + "|" + d.item.id;
              var c = (cuenta[k] = cuenta[k] || { area: area, pn: pn, version: d.version, item: d.item, con: [], par: [] });
              (d.estado === 2 ? c.con : c.par).push(n);
            });
          });
        });
      });
      var filas = Object.keys(cuenta).map(function (k) { return cuenta[k]; })
        .sort(function (a, b) { return (b.con.length * 2 + b.par.length) - (a.con.length * 2 + a.par.length) || a.pn - b.pn; });
      var sec = h("section", { class: "res-bloque" }, [h("h3", { text: "Contenidos que más fallan los alumnos seleccionados" })]);
      if (!filas.length) sec.appendChild(h("p", { class: "vacio", text: "No hay contenidos marcados como «lo falla» o «en proceso» en este periodo." }));
      else {
        var t = h("table", { class: "tabla-simple" }, [h("thead", {}, [h("tr", {}, ["Contenido", "SdA", "Lo fallan", "En proceso"].map(function (x) { return h("th", { text: x }); }))])]);
        var tb = h("tbody");
        filas.slice(0, 20).forEach(function (f) {
          tb.appendChild(h("tr", {}, [
            h("td", { text: f.item.contenido + (f.version === "acs" ? " (ACS)" : "") }),
            h("td", { text: nombreArea(f.area) + " · " + etiquetaPrueba(prueba(f.area, f.pn)) }),
            h("td", { text: f.con.length ? f.con.length + " (n.º " + f.con.join(", ") + ")" : "—" }),
            h("td", { text: f.par.length ? f.par.length + " (n.º " + f.par.join(", ") + ")" : "—" }),
          ]));
        });
        t.appendChild(tb);
        sec.appendChild(h("div", { class: "tabla-scroll" }, [t]));
        if (filas.length > 20) sec.appendChild(h("p", { class: "nota-pie", text: "Se muestran las 20 más repetidas de " + filas.length + "." }));
      }
      salida.appendChild(sec);
    }

    sel.forEach(function (n) {
      var bloque = h("section", { class: "res-bloque res-alumno" }, [h("h3", {}, ["Alumno/a n.º " + n + " "].concat(badgesPerfil(n)))]);
      areas.forEach(function (area) {
        var t = h("table", { class: "tabla-simple tabla-res" }, [h("thead", {}, [h("tr", {}, ["SdA", "Nota", "Lo controla", "Lo falla / en proceso", UI.resNotas ? "Anotaciones" : null].filter(Boolean).map(function (x) { return h("th", { text: x }); }))])]);
        var tb = h("tbody");
        var ejes = {};
        var alguna = false;
        pns.forEach(function (pn) {
          var r = leerReg(n, area, pn);
          if (!r || (!evaluado(r) && !r.np && !r.notas)) return;
          alguna = true;
          var v = notaEfectiva(r);
          var difs = dificultades(n, area, pn);
          difs.forEach(function (d) { var k = d.item.eje; ejes[k] = (ejes[k] || 0) + (d.estado === 2 ? 1 : 0.5); });
          var acs = versionDe(n, area, pn) === "acs";
          tb.appendChild(h("tr", {}, [
            h("td", { text: etiquetaPrueba(prueba(area, pn)) + (acs ? " (ACS)" : "") }),
            h("td", { class: "celda-nota " + nivelNota(v), text: r.np ? "NP" : fmt(v) + (num(r.recuperacion) !== null ? " (rec.)" : "") }),
            h("td", {}, (function () {
              var ok = controlados(n, area, pn);
              return ok.length ? [h("ul", { class: "lista-difs lista-ok" }, ok.map(function (it) { return h("li", { text: it.contenido }); }))] : [h("span", { class: "muted", text: "—" })];
            })()),
            h("td", {}, difs.length ? [h("ul", { class: "lista-difs" }, difs.map(function (d) {
              return h("li", { class: d.estado === 2 ? "li-dif" : "li-par" }, [d.item.contenido, d.estado === 1 ? h("em", { text: " · en proceso" }) : null]);
            }))] : [h("span", { class: "muted", text: "Nada marcado" })]),
            UI.resNotas ? h("td", { class: "td-notas", text: r.notas || "" }) : null,
          ]));
        });
        if (!alguna) return;
        t.appendChild(tb);
        var m = mediaPeriodo(n, area, UI.resPeriodo);
        bloque.appendChild(h("h4", {}, [nombreArea(area) + (m !== null ? " · media " + fmt(m) : "")]));
        bloque.appendChild(h("div", { class: "tabla-scroll" }, [t]));
        var top = Object.keys(ejes).sort(function (a, b) { return ejes[b] - ejes[a]; }).slice(0, 3);
        if (top.length) bloque.appendChild(h("p", { class: "res-ejes" }, [h("strong", { text: "Donde más falla: " }), top.map(function (e) { return etiquetaEje(area, e); }).join(" · ")]));
        var ver = alumno(n).perfil["acs_" + area] ? "acs" : "ordinaria";
        var set = ceCriterios(area, ver);
        var lc = logroCriterios(n, area, pns, ver);
        var flojos = Object.keys(lc).filter(function (c) { return lc[c] < 50 && set[c]; }).sort(ordenCriterio);
        if (flojos.length) bloque.appendChild(h("p", { class: "res-ejes" }, [h("strong", { text: "Criterios" + (ver === "acs" ? " de su ACS (" + CE_CRITERIOS_ACS.nivel + ")" : "") + " por debajo del 50 % de logro: " }), flojos.map(function (c) { return c + " " + set[c].corto + " (" + lc[c] + " %)"; }).join(" · ")]));
      });
      if (conPlastica) {
        var bp = bloquePlasticaResumen(n, UI.resPeriodo);
        if (bp) bp.forEach(function (el) { bloque.appendChild(el); });
      }
      if (UI.resMedidas && (S.medidas[n] || []).length) {
        bloque.appendChild(h("h4", { text: "Medidas aplicadas" }));
        bloque.appendChild(h("ul", { class: "lista-medidas" }, S.medidas[n].map(function (m) {
          return h("li", { text: fechaLarga(m.fecha) + " · " + (m.area === "ambas" ? "Ambas áreas" : nombreArea(m.area)) + " · " + m.medida + (m.resultado ? " → " + m.resultado : "") });
        })));
      }
      if (UI.resTutoria && (S.tutoria[n] || []).length) {
        bloque.appendChild(h("h4", { text: "Tutoría" }));
        bloque.appendChild(h("ul", { class: "lista-tutoria lista-tutoria-res" }, ordenarPorFecha(S.tutoria[n]).map(function (t) {
          return h("li", { class: "tut-" + (t.tipo || "otro") }, [
            h("strong", { text: fechaLarga(t.fecha) + " · " + etiquetaTipoTutoria(t.tipo) + ": " }), t.texto,
            t.acuerdo ? h("em", { text: " Acuerdo: " + t.acuerdo }) : null,
          ]);
        })));
      }
      if (bloque.childNodes.length === 1) bloque.appendChild(h("p", { class: "vacio", text: "Sin datos registrados en este periodo." }));
      salida.appendChild(bloque);
    });
  }

  // ---------------- Pruebas (registro de contenidos) ----------------

  var borrador = null;

  function vistaPruebas() {
    var area = UI.plArea, pn = UI.plPrueba, version = UI.plVersion;
    var meta = metaPrueba(area, pn);
    var clave = claveP(area, pn, version);
    if (!borrador || borrador.clave !== clave) borrador = { clave: clave, items: JSON.parse(JSON.stringify(plantilla(area, pn, version))) };
    var modificada = !!S.plantillas[clave];

    function cambiar(k, v) { UI[k] = v; borrador = null; pintar(); }
    var filtros = h("div", { class: "filtros" }, [
      h("label", { class: "campo-grupo" }, ["Área", selectArea(area, function (e) { cambiar("plArea", e.target.value); })]),
      h("label", { class: "campo-grupo" }, ["SdA", selectPrueba(area, pn, function (e) { cambiar("plPrueba", +e.target.value); })]),
      h("label", { class: "campo-grupo" }, ["Versión", opciones(h("select", { class: "campo", onchange: function (e) { cambiar("plVersion", e.target.value); } }),
        [{ v: "ordinaria", t: VERSIONES.ordinaria }, { v: "acs", t: VERSIONES.acs }], version)]),
    ]);

    var inTit = h("input", { type: "text", class: "campo", value: meta.titulo, "aria-label": "Título de la prueba" });
    var inFecha = h("input", { type: "date", class: "campo", value: meta.fecha || "", "aria-label": "Fecha" });
    var ejeOps = CE_EJES[area].map(function (e) { return { v: e.id, t: e.label }; });

    var tb = h("tbody");
    borrador.items.forEach(function (it, i) {
      tb.appendChild(h("tr", {}, [
        h("td", {}, [h("input", { type: "text", class: "campo campo-preg", value: it.pregunta, "aria-label": "Preguntas del examen", oninput: function (e) { it.pregunta = e.target.value; } })]),
        h("td", {}, [h("input", { type: "text", class: "campo", value: it.contenido, "aria-label": "Contenido", oninput: function (e) { it.contenido = e.target.value; } })]),
        h("td", {}, [h("input", {
          type: "text", class: "campo campo-crit", value: (it.criterios || []).join(", "), "aria-label": "Criterios", placeholder: "4.1.a, 9.1.a",
          oninput: function (e) {
            var l = e.target.value.split(/[\s,;]+/).filter(Boolean);
            var malos = l.filter(function (c) { return !ceCriterios(area, version)[c]; });
            e.target.setCustomValidity(malos.length ? "No existe: " + malos.join(", ") : "");
            e.target.title = malos.length ? "No existe: " + malos.join(", ") : "";
            it.criterios = l.filter(function (c) { return ceCriterios(area, version)[c]; });
          },
        })]),
        h("td", {}, [opciones(h("select", { class: "campo", "aria-label": "Eje", onchange: function (e) { it.eje = e.target.value; } }), ejeOps, it.eje)]),
        h("td", {}, [h("button", { type: "button", class: "btn-enlace", text: "Quitar", onclick: function () { borrador.items.splice(i, 1); pintar(); } })]),
      ]));
    });
    var tabla = h("table", { class: "tabla-simple tabla-editar" }, [h("thead", {}, [h("tr", {}, ["Preguntas", "Contenido", version === "acs" ? "Criterios " + CE_CRITERIOS_ACS.nivel : "Criterios 5.º", "Eje", ""].map(function (x) { return h("th", { text: x }); }))]), tb]);

    main.appendChild(h("section", { class: "tarjeta" }, [
      h("h2", { text: "Contenidos y criterios de cada examen de SdA" }),
      h("p", { class: "nota-pie", text: "Cada fila es un contenido que marcarás en la ficha del alumno como «lo controla», «en proceso» o «lo falla». «Preguntas» indica dónde mirarlo en el examen. El 1.º trimestre viene de tus exámenes; el 2.º y el 3.º son provisionales hasta que los ajustes. Si borras una fila, las marcas ya hechas en ella dejan de verse." }),
      filtros,
      h("p", {}, [
        h("span", { class: "pill " + (meta.fuente === "examen" ? "pill-ok" : "pill-dif"), text: meta.fuente === "examen" ? "Sacado del examen" : "Provisional" }),
        modificada ? h("span", { class: "pill pill-acs", text: "Modificado por ti" }) : null,
      ]),
      h("div", { class: "filtros" }, [h("label", { class: "campo-grupo campo-ancho" }, ["Título", inTit]), h("label", { class: "campo-grupo" }, ["Fecha", inFecha])]),
      h("div", { class: "tabla-scroll" }, [tabla]),
      h("details", { class: "ver-datos" }, [h("summary", { text: "Criterios de evaluación de " + (version === "acs" ? CE_CRITERIOS_ACS.nivel + " (ACS)" : "5.º") + " (" + nombreArea(area) + "), Orden de 30 de mayo de 2023" }), h("ul", { class: "lista-criterios" }, Object.keys(ceCriterios(area, version)).sort(ordenCriterio).map(function (c) {
        return h("li", {}, [h("strong", { text: c + " " }), ceCriterios(area, version)[c].texto]);
      }))]),
      h("div", { class: "acciones" }, [
        h("button", { type: "button", class: "btn", text: "+ Añadir contenido", onclick: function () {
          borrador.items.push({ id: "x" + Date.now().toString(36), pregunta: "", contenido: "", eje: CE_EJES[area][0].id, criterios: [] });
          pintar();
        } }),
        h("button", { type: "button", class: "btn btn-primario", text: "Guardar cambios", onclick: function () {
          var items = borrador.items.filter(function (it) { return it.contenido.trim(); });
          S.plantillas[clave] = { items: items };
          var mk = area + "-" + pn + "-meta";
          S.plantillas[mk] = { titulo: inTit.value.trim() || prueba(area, pn).titulo, fecha: inFecha.value, fuente: items.length && version === "ordinaria" && prueba(area, pn).fuente === "provisional" ? "examen" : meta.fuente };
          guardar("meta"); borrador = null; pintar();
        } }),
        modificada ? h("button", { type: "button", class: "btn", text: "Volver al original", onclick: function () {
          if (!confirm("¿Descartar tus cambios en esta prueba y volver al registro original?")) return;
          delete S.plantillas[clave];
          delete S.plantillas[area + "-" + pn + "-meta"];
          guardar("meta"); borrador = null; pintar();
        } }) : null,
      ]),
    ]));
  }

  // ---------------- Copia de seguridad ----------------

  function exportar() {
    S.ultimaCopia = new Date().toISOString();
    guardar("meta");
    var copia = { version: S.version, exportado: S.ultimaCopia, grupo: S.grupo || "", numAlumnos: nAlumnos(), alumnos: S.alumnos, registros: S.registros, plantillas: S.plantillas, medidas: S.medidas, tutoria: S.tutoria, seneca: S.seneca, tareas: S.tareas, practica: S.practica, plastica: S.plastica, ultimaCopia: S.ultimaCopia };
    var blob = new Blob([JSON.stringify(copia, null, 1)], { type: "application/json" });
    var a = h("a", { href: URL.createObjectURL(blob), download: "cuaderno-evaluacion-" + S.ultimaCopia.slice(0, 10) + ".json" });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    pintarAvisos();
  }

  async function borrarNube() {
    var lote = writeBatch(db);
    for (var n = 1; n <= MAX_ALUMNOS; n++) lote.delete(doc(base(), "alumnos", String(n)));
    lote.delete(base());
    await lote.commit();
  }

  function vistaCopia() {
    var archivo = h("input", { type: "file", accept: ".json,application/json", class: "campo", "aria-label": "Archivo de copia" });
    var msg = h("p", { role: "status" });
    main.appendChild(h("section", { class: "tarjeta" }, [
      h("h2", { text: "Copia de seguridad" }),
      h("p", { text: "El cuaderno se guarda en Firestore, asociado a tu cuenta de docente: lo ves desde cualquier ordenador en el que entres con ella. Aun así:" }),
      h("ul", {}, [
        h("li", { text: "Descarga una copia .json al final de cada trimestre (o antes de cambios grandes) y guárdala en la unidad del centro. Firebase gratuito no hace copias de seguridad por ti." }),
        h("li", { text: "No tengas el cuaderno abierto en dos ordenadores a la vez: si tocas el mismo alumno en los dos, se queda el último cambio." }),
        h("li", { text: "Importar una copia sustituye todo el cuaderno guardado en tu cuenta." }),
      ]),
      h("p", { class: "nota-pie", text: S.ultimaCopia ? "Última copia descargada: " + new Date(S.ultimaCopia).toLocaleString("es-ES") : "Aún no has descargado ninguna copia." }),
      h("div", { class: "acciones" }, [h("button", { type: "button", class: "btn btn-primario", text: "⬇ Descargar copia (.json)", onclick: function () { exportar(); pintar(); } })]),
      h("h3", { text: "Importar una copia" }),
      h("div", { class: "acciones" }, [archivo, h("button", { type: "button", class: "btn", text: "Importar", onclick: function () {
        var f = archivo.files && archivo.files[0];
        if (!f) { msg.textContent = "Elige primero el archivo."; return; }
        var lector = new FileReader();
        lector.onload = function () {
          var d;
          try {
            d = JSON.parse(lector.result);
            if (!d || typeof d !== "object" || !d.registros || !d.alumnos) throw new Error("formato");
          } catch (e) {
            msg.textContent = "Ese archivo no es una copia válida del cuaderno.";
            return;
          }
          if (!confirm("Se sustituirá todo el cuaderno de tu cuenta por el de la copia. ¿Seguir?")) return;
          S = completar(d);
          guardarTodo();
          msg.textContent = "Copia importada.";
          pintar();
        };
        lector.readAsText(f);
      } })]),
      msg,
      h("h3", { text: "Borrar el cuaderno" }),
      h("p", { class: "nota-pie", text: "Por ejemplo, al terminar el curso. Descarga antes una copia: se borra de Firestore y no se puede recuperar." }),
      h("div", { class: "acciones" }, [h("button", { type: "button", class: "btn btn-peligro", text: "Borrar todos los datos del cuaderno", onclick: async function () {
        var t = prompt("Esto no se puede deshacer. Escribe BORRAR para confirmar.");
        if (t !== "BORRAR") return;
        clearTimeout(temporizador);
        temporizador = null;
        pendientes = {};
        try {
          await borrarNube();
          S = estadoInicial();
          pintar();
        } catch (e) {
          msg.textContent = "No se ha podido borrar (" + (e.code || e.message) + ").";
        }
      } })]),
    ]));
  }

  // ---------------- Acceso con la cuenta de docente ----------------

  var pAcceso = document.getElementById("acceso");
  var pApp = document.getElementById("app");
  var pCargando = document.getElementById("cargando");
  var formAcceso = document.getElementById("form-acceso");
  var msgAcceso = document.getElementById("acceso-msg");

  function mostrar(cual) {
    pCargando.hidden = cual !== "cargando";
    pAcceso.hidden = cual !== "acceso";
    pApp.hidden = cual !== "app";
  }

  var formRegistro = document.getElementById("form-registro");
  var msgRegistro = document.getElementById("registro-msg");
  function verForm(cual) {
    formAcceso.hidden = cual !== "acceso";
    formRegistro.hidden = cual !== "registro";
    msgAcceso.textContent = "";
    msgRegistro.textContent = "";
    (cual === "acceso" ? formAcceso.correo : formRegistro.correo).focus();
  }
  document.getElementById("ir-registro").addEventListener("click", function () { verForm("registro"); });
  document.getElementById("ir-acceso").addEventListener("click", function () { verForm("acceso"); });

  function mensajeError(er) {
    var c = (er && er.code) || "";
    if (/invalid-credential|wrong-password|user-not-found/.test(c)) return "Correo o contraseña incorrectos.";
    if (/invalid-email/.test(c)) return "Ese correo no es válido.";
    if (/email-already-in-use/.test(c)) return "Ya existe una cuenta con ese correo. Entra con ella o recupera la contraseña.";
    if (/weak-password/.test(c)) return "La contraseña es demasiado débil: usa al menos 6 caracteres.";
    if (/too-many-requests/.test(c)) return "Demasiados intentos. Espera unos minutos.";
    if (/network-request-failed/.test(c)) return "Sin conexión. Comprueba la red e inténtalo de nuevo.";
    return (er && er.message) || "No se ha podido completar (" + c + ").";
  }

  formAcceso.addEventListener("submit", async function (e) {
    e.preventDefault();
    msgAcceso.textContent = "Entrando…";
    try {
      await window.Auth.loginTeacher(formAcceso.correo.value.trim(), formAcceso.clave.value);
      msgAcceso.textContent = "";
    } catch (er) {
      msgAcceso.textContent = mensajeError(er);
    }
  });

  formRegistro.addEventListener("submit", async function (e) {
    e.preventDefault();
    var correo = formRegistro.correo.value.trim();
    if (formRegistro.clave.value !== formRegistro.clave2.value) {
      msgRegistro.textContent = "Las dos contraseñas no coinciden.";
      return;
    }
    msgRegistro.textContent = "Creando la cuenta…";
    try {
      await window.Auth.signUpTeacher(correo, formRegistro.clave.value, formRegistro.nombre.value.trim() || correo.split("@")[0], formRegistro.centro.value);
      msgRegistro.textContent = "";
      formRegistro.reset();
    } catch (er) {
      msgRegistro.textContent = mensajeError(er);
    }
  });

  document.getElementById("olvido").addEventListener("click", async function () {
    var correo = formAcceso.correo.value.trim();
    if (!correo) {
      msgAcceso.textContent = "Escribe tu correo arriba y vuelve a pulsar «He olvidado la contraseña».";
      formAcceso.correo.focus();
      return;
    }
    try {
      await sendPasswordResetEmail(auth, correo);
      msgAcceso.textContent = "Si existe una cuenta con ese correo, te llegará un enlace para cambiar la contraseña (mira también en spam).";
    } catch (er) {
      msgAcceso.textContent = mensajeError(er);
    }
  });

  document.getElementById("btn-salir").addEventListener("click", async function () {
    await guardarYa();
    await window.Auth.logoutTeacher();
  });

  function pintarGrupo() {
    var b = document.getElementById("grupo-nombre");
    b.textContent = S.grupo || "Ponle nombre al grupo";
    b.classList.toggle("sin-nombre", !S.grupo);
  }
  document.getElementById("grupo-nombre").addEventListener("click", function () {
    var t = prompt("Nombre del grupo y curso (por ejemplo «5.º C · 2026-27»):", S.grupo || "");
    if (t === null) return;
    S.grupo = t.trim().slice(0, 40);
    guardar("meta");
    pintarGrupo();
  });

  onAuthStateChanged(auth, async function (user) {
    if (!user || user.isAnonymous) {
      UID = null;
      S = estadoInicial();
      document.getElementById("acceso-anonimo").hidden = !(user && user.isAnonymous);
      mostrar("acceso");
      verForm("acceso");
      return;
    }
    UID = user.uid;
    document.getElementById("usuario").textContent = user.email || "";
    mostrar("cargando");
    try {
      S = await cargarNube();
    } catch (er) {
      pCargando.textContent = "No se ha podido leer el cuaderno (" + (er.code || er.message) + "). Si dice «permission-denied», falta publicar las reglas de firestore.rules en la consola de Firebase.";
      return;
    }
    mostrar("app");
    pintarGrupo();
    if (Object.keys(pendientes).length) guardar("meta");
    irA(UI.vista);
  });
})();

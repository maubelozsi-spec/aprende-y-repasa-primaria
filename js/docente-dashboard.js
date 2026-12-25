// ============================================================
// Panel docente: clases, alumnos (con clave individual) y control
// de qué contenidos ve cada clase o cada alumno concreto.
// Reutiliza el array NAV (definido como global en js/layout.js)
// para pintar el checklist de contenidos, igual que ya hace el
// generador de exámenes mixtos.
// ============================================================

import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";
import { db } from "./firebase-init.js";

// Firestore devuelve los documentos ordenados por su id, y el id de un
// alumno es su clave aleatoria de seis letras ("K7M2QP"). Por eso la
// lista salía en un orden que no significaba nada: ni el de la lista de
// clase, ni el orden en que se dieron de alta.
//
// Se ordena por nombre con comparación numérica, que es la que hace
// falta cuando los nombres llevan el número delante ("1. Ana",
// "2. Luis"): con la comparación normal, "10." se colaría entre "1." y
// "2.", porque compara letra a letra. Con nombres sin número, ordena
// alfabéticamente, tildes y mayúsculas incluidas.
const COMPARADOR_NOMBRES = new Intl.Collator("es", { numeric: true, sensitivity: "base" });

function ordenarPorNombre(docs, campo) {
  return docs.slice().sort((a, b) =>
    COMPARADOR_NOMBRES.compare(String(a.data()[campo] || ""), String(b.data()[campo] || ""))
  );
}

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// Carácter al azar con el generador criptográfico del navegador
// (Math.random es predecible y no sirve para claves de acceso).
function caracterAlAzar(alfabeto) {
  const limite = 256 - (256 % alfabeto.length);
  const b = new Uint8Array(1);
  do { crypto.getRandomValues(b); } while (b[0] >= limite);
  return alfabeto[b[0] % alfabeto.length];
}

function genCode() {
  let code = "";
  for (let i = 0; i < 6; i++) code += caracterAlAzar(CODE_CHARS);
  return code;
}

// Identificador público del alumno (lo usan las apps donde los
// compañeros leen lo que escribe, como la Novela Colectiva, en lugar de
// su clave). Aleatorio y sin relación con la clave.
function genPublicId() {
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  return "a" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function genUniqueCode() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = genCode();
    const snap = await getDoc(doc(db, "students", code));
    if (!snap.exists()) return code;
  }
  throw new Error("No se pudo generar una clave única. Inténtalo de nuevo.");
}

// ---------------- Progreso del alumnado ----------------

// Los datos de dailyStats y gamification los escribe el dispositivo del
// alumno (y cualquiera que conozca su clave), así que aquí no se confía en
// ellos: todo texto se escapa antes de ir a innerHTML y todo número se
// convierte en número. Si no, un "aciertos" con HTML dentro ejecutaría
// código en el panel del docente, con su sesión abierta.
function escHtml(v) {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function etiquetaDeTema(topicId) {
  for (const section of NAV) {
    for (const group of section.groups || []) {
      for (const item of group.items || []) {
        if (item.id === topicId) return escHtml(item.label);
      }
    }
  }
  return escHtml(topicId);
}

function formatearFechaHora(ts) {
  if (!ts || !ts.toDate) return "Nunca";
  return ts.toDate().toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function porcentaje(aciertos, fallos) {
  const total = aciertos + fallos;
  return total ? Math.round((aciertos / total) * 100) : null;
}

// Suma los dailyStats de un alumno (una fila por tema y día) para
// obtener su total y el desglose por contenido.
async function estadisticasDeAlumno(code) {
  const snap = await getDocs(collection(db, "students", code, "dailyStats"));
  const porTema = {};
  let aciertos = 0;
  let fallos = 0;
  snap.forEach((d) => {
    const s = d.data();
    if (!s.topicId) return;
    const tema = String(s.topicId);
    if (!Object.prototype.hasOwnProperty.call(porTema, tema)) porTema[tema] = { aciertos: 0, fallos: 0 };
    porTema[tema].aciertos += num(s.aciertos);
    porTema[tema].fallos += num(s.fallos);
    aciertos += num(s.aciertos);
    fallos += num(s.fallos);
  });
  return { porTema, aciertos, fallos };
}

// Progreso en «Chispa y la Fábrica de Robots» (Pensamiento
// computacional). La app guarda ya un resumen por ciclo en
// students/{clave}/gamification/chispa, ver
// pensamiento-computacional/js/nube.js.
const CICLOS_CHISPA = { 1: "1.er ciclo", 2: "2.º ciclo", 3: "3.er ciclo" };

async function progresoChispa(code) {
  const snap = await getDoc(doc(db, "students", code, "gamification", "chispa"));
  return snap.exists() ? snap.data().resumen || null : null;
}

// Solo los ciclos en los que ha superado algún reto.
function ciclosChispaJugados(resumen) {
  return Object.keys(CICLOS_CHISPA)
    .map((c) => {
      const r = (resumen || {})[c] || {};
      return {
        ciclo: CICLOS_CHISPA[c],
        retos: num(r.retos),
        total: num(r.total) || 1,
        estrellas: num(r.estrellas),
        zona: r.zona ? escHtml(r.zona) : "",
      };
    })
    .filter((r) => r.retos > 0);
}

function textoChispaCorto(resumen) {
  const jugados = ciclosChispaJugados(resumen);
  if (!jugados.length) return "—";
  return jugados.map((r) => r.ciclo + ": " + r.retos + "/" + r.total + (r.zona ? " (zona " + r.zona + ")" : "")).join(" · ");
}

function pintarProgresoChispa(container, resumen) {
  const jugados = ciclosChispaJugados(resumen);
  container.innerHTML =
    '<h4 class="progreso-chispa-titulo">🤖 Chispa y la Fábrica de Robots</h4>' +
    (jugados.length
      ? '<div class="progreso-temas">' +
        jugados
          .map((r) => {
            const pct = Math.round((r.retos / r.total) * 100);
            const nivel = pct >= 75 ? "bien" : pct >= 40 ? "regular" : "flojo";
            return (
              '<div class="progreso-tema ' + nivel + '">' +
              '<span class="progreso-tema-nombre">' + r.ciclo + "</span>" +
              '<span class="progreso-tema-datos">' + (r.zona ? "Zona " + r.zona + " · " : "") + r.retos + " de " + r.total + " retos · ⭐ " + (r.estrellas || 0) + " estrellas</span>" +
              '<span class="progreso-tema-pct">' + pct + "%</span>" +
              "</div>"
            );
          })
          .join("") +
        "</div>"
      : '<p class="content-subtitle">Todavía no ha superado ningún reto con su clave.</p>');
}

// Desglose por contenido, con lo peor primero: es lo que interesa para
// decidir qué reforzar.
function pintarProgresoPorTema(container, stats) {
  const temas = Object.keys(stats.porTema);
  if (!temas.length) {
    container.innerHTML = '<p class="content-subtitle">Este alumno todavía no ha practicado nada.</p>';
    return;
  }

  temas.sort((a, b) => {
    const pa = porcentaje(stats.porTema[a].aciertos, stats.porTema[a].fallos);
    const pb = porcentaje(stats.porTema[b].aciertos, stats.porTema[b].fallos);
    return pa - pb;
  });

  container.innerHTML =
    '<div class="progreso-temas">' +
    temas
      .map((id) => {
        const t = stats.porTema[id];
        const pct = porcentaje(t.aciertos, t.fallos);
        const nivel = pct >= 75 ? "bien" : pct >= 50 ? "regular" : "flojo";
        return (
          '<div class="progreso-tema ' + nivel + '">' +
          '<span class="progreso-tema-nombre">' + etiquetaDeTema(id) + "</span>" +
          '<span class="progreso-tema-datos">' + t.aciertos + " aciertos · " + t.fallos + " fallos</span>" +
          '<span class="progreso-tema-pct">' + pct + "%</span>" +
          "</div>"
        );
      })
      .join("") +
    "</div>";
}

// Construye la lista de contenidos con una casilla por tema. Devuelve
// un pequeño controlador para poder filtrar por texto y marcar o
// desmarcar todo de golpe (con ~65 contenidos, hacerlo a mano cansa).
function buildTopicChecklist(container, hiddenSet, onToggle) {
  container.innerHTML = "";
  const filas = [];

  NAV.forEach((section) => {
    (section.groups || []).forEach((group) => {
      const groupEl = document.createElement("div");
      groupEl.className = "exm-topic-group";
      const title = document.createElement("p");
      title.className = "exm-topic-group-title";
      title.textContent = section.label + (group.label ? " · " + group.label : "");
      groupEl.appendChild(title);

      let visiblesEnGrupo = 0;
      (group.items || []).forEach((item) => {
        // Las herramientas del profesorado nunca las ve el alumnado,
        // así que no tiene sentido ofrecerlas aquí como conmutables.
        if (item.soloDocente) return;
        visiblesEnGrupo++;
        const row = document.createElement("label");
        row.className = "exm-topic-row";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = !hiddenSet.has(item.id);
        checkbox.addEventListener("change", () => onToggle(item.id, checkbox.checked));
        const label = document.createElement("span");
        label.className = "exm-topic-label";
        label.textContent = item.label;
        row.appendChild(checkbox);
        row.appendChild(label);
        groupEl.appendChild(row);
        // Se busca también por el nombre del grupo: escribir «ACS» deja
        // a la vista todas las fichas de Apoyo ACS.
        filas.push({ row: row, groupEl: groupEl, checkbox: checkbox, id: item.id, texto: (title.textContent + " " + item.label).toLowerCase() });
      });

      if (visiblesEnGrupo) container.appendChild(groupEl);
    });
  });

  return {
    filtrar: function (texto) {
      const q = (texto || "").trim().toLowerCase();
      const gruposConResultados = new Set();
      filas.forEach((f) => {
        const coincide = !q || f.texto.indexOf(q) !== -1;
        f.row.style.display = coincide ? "" : "none";
        if (coincide) gruposConResultados.add(f.groupEl);
      });
      // Oculta también el título de los grupos que se quedan sin nada.
      const grupos = new Set(filas.map((f) => f.groupEl));
      grupos.forEach((g) => {
        g.style.display = !q || gruposConResultados.has(g) ? "" : "none";
      });
    },
    marcarTodo: function (visible) {
      filas.forEach((f) => {
        // Solo afecta a lo que se está viendo tras el filtro.
        if (f.row.style.display === "none") return;
        if (f.checkbox.checked === visible) return;
        f.checkbox.checked = visible;
        onToggle(f.id, visible);
      });
    },
  };
}

// Clase que estaba abierta la última vez. Se guarda aquí (y no en
// Firestore) porque es una comodidad de este equipo, no configuración:
// al volver de la vista del alumnado se reabre la misma clase en vez
// de la primera de la lista, que es lo que hacía perder el sitio.
const ULTIMA_CLASE_KEY = "ar_docente_ultima_clase";

function recordarClase(classId) {
  try {
    localStorage.setItem(ULTIMA_CLASE_KEY, classId);
  } catch (e) {
    // localStorage no disponible.
  }
}

function claseRecordada() {
  try {
    return localStorage.getItem(ULTIMA_CLASE_KEY) || "";
  } catch (e) {
    return "";
  }
}

// Entra en la vista del alumnado. Lo que se lleva es la lista de temas
// ocultos YA CALCULADA (clase, o clase ∪ alumno, igual que la fusión
// que hace js/cloud-sync.js en el dispositivo del alumno), porque al
// entrar se cierra la sesión de docente y desde ahí ya no se puede
// leer Firestore.
async function entrarEnVistaPrevia(preview) {
  try {
    await window.Auth.startStudentPreview(preview);
    window.location.href = "../index.html";
  } catch (err) {
    window.alert("No se ha podido abrir la vista del alumnado: " + err.message);
  }
}

// Lo que no ve un alumno. Misma regla que js/cloud-sync.js, que es
// quien la aplica en su dispositivo:
//  - Con contenidos personalizados (personalizado: true), manda SOLO su
//    selección individual y lo de la clase no se tiene en cuenta.
//  - Si no, lo oculto en su clase más lo oculto a él, menos lo que se
//    le dejó visible a propósito (shownTopics, de antes de existir el
//    modo personalizado).
function temasOcultosFusionados(claseData, alumnoData) {
  if (alumnoData && alumnoData.personalizado === true) return (alumnoData.hiddenTopics || []).slice();
  const visibles = new Set((alumnoData && alumnoData.shownTopics) || []);
  return Array.from(
    new Set([...(claseData.hiddenTopics || []), ...((alumnoData && alumnoData.hiddenTopics) || [])])
  ).filter((id) => !visibles.has(id));
}

document.addEventListener("DOMContentLoaded", () => {
  function withAuth(fn) {
    if (window.Auth) return fn();
    document.addEventListener("ar:auth-ready", fn, { once: true });
  }

  withAuth(() => {
    const teacher = window.Auth.loadTeacherSession();
    if (!teacher) {
      window.location.href = "login.html";
      return;
    }

    document.getElementById("teacher-greeting").textContent =
      "Sesión iniciada como " + (teacher.displayName || teacher.email) + ".";

    document.getElementById("logout-btn").addEventListener("click", () => {
      window.Auth.logoutTeacher().then(() => {
        window.location.href = "login.html";
      });
    });

    const classListEl = document.getElementById("class-list");
    const classDetailEl = document.getElementById("class-detail");
    const classDetailTitle = document.getElementById("class-detail-title");
    const studentListEl = document.getElementById("student-list");
    const classTopicListEl = document.getElementById("class-topic-list");
    const classPlaceholderEl = document.getElementById("class-placeholder");
    const classSummaryEl = document.getElementById("class-summary");
    const topicSearchEl = document.getElementById("class-topic-search");

    let currentClass = null;
    let classTopicCtrl = null;

    if (topicSearchEl) {
      topicSearchEl.addEventListener("input", () => {
        if (classTopicCtrl) classTopicCtrl.filtrar(topicSearchEl.value);
      });
    }
    const btnTodo = document.getElementById("class-topic-all");
    const btnNada = document.getElementById("class-topic-none");
    if (btnTodo) btnTodo.addEventListener("click", () => classTopicCtrl && classTopicCtrl.marcarTodo(true));
    if (btnNada) btnNada.addEventListener("click", () => classTopicCtrl && classTopicCtrl.marcarTodo(false));

    // Si el alumnado de la clase puede ver las hojas de soluciones de
    // los generadores. Se guarda en el momento de marcarla, como el
    // resto del panel: no hay "guardar cambios" que se pueda olvidar.
    const solucionesCheck = document.getElementById("class-soluciones-check");
    if (solucionesCheck) {
      solucionesCheck.addEventListener("change", async () => {
        if (!currentClass) return;
        const valor = solucionesCheck.checked;
        currentClass.data.verSoluciones = valor;
        try {
          await updateDoc(doc(db, "classes", currentClass.id), { verSoluciones: valor });
        } catch (err) {
          // Se devuelve la casilla a donde estaba: dejarla marcada
          // haría creer que se ha guardado algo que no se ha guardado.
          solucionesCheck.checked = !valor;
          currentClass.data.verSoluciones = !valor;
          window.alert("No se ha podido guardar el cambio: " + err.message);
        }
      });
    }

    const btnVerClase = document.getElementById("ver-como-clase-btn");
    if (btnVerClase) {
      btnVerClase.addEventListener("click", () => {
        if (!currentClass) return;
        entrarEnVistaPrevia({
          nombre: currentClass.data.name,
          classId: currentClass.id,
          className: currentClass.data.name,
          code: null,
          hiddenTopics: temasOcultosFusionados(currentClass.data, null),
          verSoluciones: currentClass.data.verSoluciones === true,
        });
      });
    }

    async function refreshClasses() {
      const snap = await getDocs(query(collection(db, "classes"), where("teacherId", "==", teacher.uid)));
      classListEl.innerHTML = "";
      if (snap.empty) {
        classListEl.innerHTML = '<p class="content-subtitle">Todavía no tienes ninguna clase creada. Crea una aquí abajo para poder elegir qué contenidos ve tu alumnado.</p>';
        classPlaceholderEl.style.display = "";
        classDetailEl.style.display = "none";
        return;
      }

      // Mismo motivo que con los alumnos: las clases también venían en
      // el orden del id que les pone Firestore, que es aleatorio.
      const clasesSnap = [];
      snap.forEach((docSnap) => clasesSnap.push(docSnap));

      const primeras = [];
      ordenarPorNombre(clasesSnap, "name").forEach((docSnap) => {
        const data = docSnap.data();
        const fila = document.createElement("div");
        fila.className = "class-row";
        fila.dataset.classId = docSnap.id;

        const abrir = document.createElement("button");
        abrir.type = "button";
        abrir.className = "content-list-item class-list-item";
        abrir.innerHTML = `<div class="content-list-text"><strong>${escHtml(data.name)}</strong></div>`;
        abrir.addEventListener("click", () => openClass(docSnap.id, data));

        const acciones = document.createElement("div");
        acciones.className = "class-row-actions";

        const btnNombre = document.createElement("button");
        btnNombre.type = "button";
        btnNombre.className = "btn btn-secondary";
        btnNombre.textContent = "Cambiar nombre";
        btnNombre.addEventListener("click", () => renombrarClase(docSnap.id, data));

        const btnBorrar = document.createElement("button");
        btnBorrar.type = "button";
        btnBorrar.className = "btn btn-secondary";
        btnBorrar.textContent = "Eliminar";
        btnBorrar.addEventListener("click", () => eliminarClase(docSnap.id, data));

        acciones.appendChild(btnNombre);
        acciones.appendChild(btnBorrar);
        fila.appendChild(abrir);
        fila.appendChild(acciones);
        classListEl.appendChild(fila);
        primeras.push({ id: docSnap.id, data: data });
      });

      // Abre automáticamente la clase que ya estaba seleccionada, o la
      // última que se abrió en este equipo (para volver al mismo sitio
      // después de mirar la app como el alumnado), o la primera.
      const previa = currentClass && primeras.find((c) => c.id === currentClass.id);
      const recordada = primeras.find((c) => c.id === claseRecordada());
      const aAbrir = previa || recordada || primeras[0];
      if (aAbrir) await openClass(aAbrir.id, aAbrir.data);
    }

    function marcarClaseActiva(classId) {
      classListEl.querySelectorAll(".class-row").forEach((fila) => {
        const activa = fila.dataset.classId === classId;
        const boton = fila.querySelector(".class-list-item");
        if (boton) boton.classList.toggle("active", activa);
      });
    }

    async function alumnosDeLaClase(classId) {
      // Las reglas solo permiten listar filtrando por teacherId.
      const snap = await getDocs(query(collection(db, "students"), where("teacherId", "==", teacher.uid)));
      const lista = [];
      snap.forEach((d) => {
        if (d.data().classId === classId) lista.push(d);
      });
      return ordenarPorNombre(lista, "nickname");
    }

    async function renombrarClase(classId, data) {
      const nuevo = window.prompt("Nuevo nombre para la clase:", data.name);
      if (nuevo === null) return;
      const nombre = nuevo.trim();
      if (!nombre || nombre === data.name) return;
      try {
        await updateDoc(doc(db, "classes", classId), { name: nombre });
        data.name = nombre;
        if (currentClass && currentClass.id === classId) {
          currentClass.data.name = nombre;
          classDetailTitle.textContent = nombre;
        }
        await refreshClasses();
      } catch (err) {
        window.alert("No se ha podido cambiar el nombre: " + err.message);
      }
    }

    async function eliminarClase(classId, data) {
      let alumnos;
      try {
        alumnos = await alumnosDeLaClase(classId);
      } catch (err) {
        window.alert("No se ha podido comprobar si la clase tiene alumnos: " + err.message);
        return;
      }

      // Al borrar la clase hay que borrar también a sus alumnos: si no,
      // quedarían en una clase inexistente, invisibles en el panel pero
      // con su clave todavía activa. Por eso se avisa de cuántos son.
      const aviso = alumnos.length
        ? 'Se va a eliminar la clase "' + data.name + '" y sus ' + alumnos.length +
          " alumno(s), con sus claves de acceso y su progreso.\n\nEsta acción NO se puede deshacer. ¿Continuar?"
        : 'Se va a eliminar la clase "' + data.name + '" (no tiene alumnos).\n\n¿Continuar?';
      if (!window.confirm(aviso)) return;

      if (alumnos.length && !window.confirm("Confirma otra vez: se borrarán " + alumnos.length + " alumno(s) de forma permanente.")) return;

      try {
        for (const alumno of alumnos) await deleteDoc(doc(db, "students", alumno.id));
        await deleteDoc(doc(db, "classes", classId));
        if (currentClass && currentClass.id === classId) {
          currentClass = null;
          classDetailEl.style.display = "none";
          classPlaceholderEl.style.display = "";
        }
        await refreshClasses();
      } catch (err) {
        window.alert("No se ha podido eliminar la clase: " + err.message);
      }
    }

    async function openClass(classId, data) {
      currentClass = { id: classId, data: data };
      recordarClase(classId);
      if (solucionesCheck) solucionesCheck.checked = data.verSoluciones === true;
      classPlaceholderEl.style.display = "none";
      classDetailEl.style.display = "";
      classDetailTitle.textContent = data.name;
      marcarClaseActiva(classId);

      // La lista de contenidos se pinta ANTES de tocar la red: no
      // depende de Firestore, así que un fallo al cargar los alumnos
      // ya no puede dejarla en blanco (era el motivo de que no se
      // viera ninguna casilla).
      classTopicCtrl = buildTopicChecklist(classTopicListEl, new Set(data.hiddenTopics || []), async (topicId, visible) => {
        const hidden = new Set(currentClass.data.hiddenTopics || []);
        if (visible) hidden.delete(topicId);
        else hidden.add(topicId);
        currentClass.data.hiddenTopics = Array.from(hidden);
        try {
          await updateDoc(doc(db, "classes", classId), { hiddenTopics: currentClass.data.hiddenTopics });
        } catch (err) {
          window.alert("No se ha podido guardar el cambio: " + err.message);
        }
      });
      if (topicSearchEl) topicSearchEl.value = "";

      try {
        await refreshStudents();
      } catch (err) {
        studentListEl.innerHTML =
          '<p class="content-subtitle">No se ha podido cargar la lista de alumnos: ' + escHtml(err.message) + "</p>";
      }
    }

    async function renderClassSummary(alumnos) {
      if (!classSummaryEl) return;
      classSummaryEl.innerHTML = '<p class="content-subtitle">Cargando actividad de la clase...</p>';

      const filas = [];
      for (const docSnap of alumnos) {
        const data = docSnap.data();
        let stats = { aciertos: 0, fallos: 0, porTema: {} };
        let chispa = null;
        try {
          [stats, chispa] = await Promise.all([
            estadisticasDeAlumno(docSnap.id),
            progresoChispa(docSnap.id).catch(() => null),
          ]);
        } catch (e) {
          // Si un alumno falla, el resto del resumen se sigue mostrando.
        }
        filas.push({
          nombre: data.nickname,
          ultimo: formatearFechaHora(data.lastLoginAt),
          conectado: !!data.lastLoginAt,
          temas: Object.keys(stats.porTema).length,
          aciertos: stats.aciertos,
          fallos: stats.fallos,
          pct: porcentaje(stats.aciertos, stats.fallos),
          chispa: textoChispaCorto(chispa),
        });
      }

      const sinConectar = filas.filter((f) => !f.conectado).length;
      classSummaryEl.innerHTML =
        '<table class="class-summary-table"><thead><tr>' +
        "<th>Alumno</th><th>Última conexión</th><th>Contenidos</th><th>Aciertos</th><th>Fallos</th><th>% acierto</th><th>Chispa 🤖 (retos)</th>" +
        "</tr></thead><tbody>" +
        filas
          .map(
            (f) =>
              "<tr>" +
              "<td><strong>" + escHtml(f.nombre) + "</strong></td>" +
              "<td>" + f.ultimo + "</td>" +
              "<td>" + (f.temas || "—") + "</td>" +
              '<td class="ok">' + f.aciertos + "</td>" +
              '<td class="ko">' + f.fallos + "</td>" +
              "<td>" + (f.pct === null ? "—" : f.pct + "%") + "</td>" +
              "<td>" + f.chispa + "</td>" +
              "</tr>"
          )
          .join("") +
        "</tbody></table>" +
        (sinConectar
          ? '<p class="content-subtitle">' + sinConectar + " alumno(s) todavía no han entrado con su clave.</p>"
          : "");
    }

    async function refreshStudents() {
      // Importante: las reglas de Firestore solo permiten listar alumnos
      // filtrando por teacherId. Si se consulta por classId, la consulta
      // entera se rechaza. Por eso se pide por docente y se filtra la
      // clase aquí (son pocos alumnos).
      const snap = await getDocs(query(collection(db, "students"), where("teacherId", "==", teacher.uid)));
      const sinOrdenar = [];
      snap.forEach((docSnap) => {
        if (docSnap.data().classId === currentClass.id) sinOrdenar.push(docSnap);
      });
      const deLaClase = ordenarPorNombre(sinOrdenar, "nickname");

      studentListEl.innerHTML = "";
      if (!deLaClase.length) {
        studentListEl.innerHTML = '<p class="content-subtitle">Todavía no hay alumnos en esta clase.</p>';
        if (classSummaryEl) classSummaryEl.innerHTML = '<p class="content-subtitle">Añade alumnos para ver aquí su actividad.</p>';
        return;
      }

      // El resumen se carga aparte y sin bloquear: la lista de alumnos
      // aparece enseguida y las cifras se rellenan en cuanto llegan.
      renderClassSummary(deLaClase);
      deLaClase.forEach((docSnap) => {
        const data = docSnap.data();
        const code = docSnap.id;
        const row = document.createElement("div");
        row.className = "student-row" + (data.active === false ? " inactive" : "");
        row.innerHTML = `
          <div class="student-row-main">
            <strong>${escHtml(data.nickname)}</strong>
            <span class="student-key">Clave: <span class="student-code">${escHtml(code)}</span></span>
            <button type="button" class="btn-copiar" data-action="copiar" title="Copiar la clave">Copiar</button>
            ${data.active === false ? '<span class="status-pill status-soon">Desactivado</span>' : ""}
            <span class="status-pill status-personalizado"${data.personalizado === true ? "" : " hidden"} title="Sus contenidos individuales mandan sobre los de la clase">Contenidos personalizados</span>
          </div>
          <div class="student-row-actions">
            <button type="button" class="btn btn-secondary" data-action="progreso">Ver progreso</button>
            <button type="button" class="btn btn-secondary" data-action="toggle">${data.active === false ? "Reactivar" : "Desactivar"}</button>
            <button type="button" class="btn btn-secondary" data-action="regen">Nueva clave</button>
            <button type="button" class="btn btn-secondary" data-action="visibility">Contenidos individuales</button>
            <button type="button" class="btn btn-secondary" data-action="vista">Ver como este alumno/a</button>
            <button type="button" class="btn btn-secondary" data-action="delete">Eliminar</button>
          </div>
          <div class="student-progress-panel" style="display:none;"></div>
          <div class="student-visibility-panel" style="display:none;"></div>
        `;

        const btnCopiar = row.querySelector('[data-action="copiar"]');
        btnCopiar.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(code);
            btnCopiar.textContent = "¡Copiada!";
          } catch (e) {
            // Navegador sin permiso de portapapeles: al menos se ve.
            btnCopiar.textContent = "Copia a mano: " + code;
          }
          setTimeout(() => (btnCopiar.textContent = "Copiar"), 2000);
        });

        const progPanel = row.querySelector(".student-progress-panel");
        row.querySelector('[data-action="progreso"]').addEventListener("click", async () => {
          const abierto = progPanel.style.display !== "none";
          progPanel.style.display = abierto ? "none" : "";
          if (abierto || progPanel.dataset.cargado) return;
          progPanel.innerHTML = '<p class="content-subtitle">Cargando progreso...</p>';
          try {
            const [stats, chispa] = await Promise.all([
              estadisticasDeAlumno(code),
              progresoChispa(code).catch(() => null),
            ]);
            pintarProgresoPorTema(progPanel, stats);
            const bloqueChispa = document.createElement("div");
            bloqueChispa.className = "progreso-chispa";
            pintarProgresoChispa(bloqueChispa, chispa);
            progPanel.appendChild(bloqueChispa);
            progPanel.dataset.cargado = "1";
          } catch (err) {
            progPanel.innerHTML = '<p class="content-subtitle">No se ha podido cargar el progreso: ' + escHtml(err.message) + "</p>";
          }
        });

        row.querySelector('[data-action="toggle"]').addEventListener("click", async () => {
          await updateDoc(doc(db, "students", code), { active: data.active === false });
          refreshStudents();
        });

        row.querySelector('[data-action="regen"]').addEventListener("click", async () => {
          if (!window.confirm("Se creará una clave nueva y la anterior dejará de funcionar. ¿Continuar?")) return;
          const newCode = await genUniqueCode();
          const fresh = await getDoc(doc(db, "students", code));
          const freshData = fresh.data();
          await setDoc(doc(db, "students", newCode), freshData);
          await deleteDoc(doc(db, "students", code));
          window.alert("Nueva clave para " + freshData.nickname + ": " + newCode);
          refreshStudents();
        });

        row.querySelector('[data-action="delete"]').addEventListener("click", async () => {
          if (!window.confirm("¿Eliminar a " + data.nickname + " de esta clase? Esta acción no se puede deshacer.")) return;
          await deleteDoc(doc(db, "students", code));
          refreshStudents();
        });

        row.querySelector('[data-action="vista"]').addEventListener("click", () => {
          entrarEnVistaPrevia({
            nombre: data.nickname,
            classId: currentClass.id,
            className: currentClass.data.name,
            code: code,
            // Lo que ve este alumno es lo de su clase MÁS lo que se le
            // haya ocultado a él en particular.
            hiddenTopics: temasOcultosFusionados(currentClass.data, data),
            verSoluciones: currentClass.data.verSoluciones === true,
          });
        });

        const visPanel = row.querySelector(".student-visibility-panel");
        const pastillaPersonalizado = row.querySelector(".status-personalizado");

        // Contenidos individuales. Las casillas enseñan lo que el alumno
        // ve DE VERDAD. En cuanto se cambia una, el alumno pasa a tener
        // contenidos personalizados: se copia lo que veía en ese momento
        // (para que no cambie nada más que esa casilla) y, desde ahí,
        // manda su selección y lo de la clase deja de tenerse en cuenta.
        function pintarContenidosIndividuales() {
          visPanel.innerHTML = "";
          const aviso = document.createElement("div");
          aviso.className = "personalizado-aviso";
          const texto = document.createElement("p");
          texto.className = "content-subtitle";
          aviso.appendChild(texto);
          if (data.personalizado === true) {
            texto.innerHTML =
              "<strong>Contenidos personalizados:</strong> lo que marques aquí es lo que ve " +
              "este alumno/a. Los cambios en los contenidos de la clase no le afectan.";
            const volver = document.createElement("button");
            volver.type = "button";
            volver.className = "btn btn-secondary";
            volver.textContent = "Volver a seguir los contenidos de la clase";
            volver.addEventListener("click", async () => {
              if (!window.confirm("¿Quitar la selección individual de " + data.nickname + "? Verá lo mismo que el resto de la clase.")) return;
              try {
                await updateDoc(doc(db, "students", code), { personalizado: false, hiddenTopics: [], shownTopics: [] });
                data.personalizado = false;
                data.hiddenTopics = [];
                data.shownTopics = [];
                pastillaPersonalizado.hidden = true;
                pintarContenidosIndividuales();
              } catch (err) {
                window.alert("No se ha podido guardar el cambio: " + err.message);
              }
            });
            aviso.appendChild(volver);
          } else {
            texto.innerHTML =
              "Ahora ve lo mismo que su clase. Si cambias cualquier casilla, este alumno/a pasará a tener " +
              "<strong>contenidos personalizados</strong>: mandará lo que marques aquí, por encima de lo de la clase.";
          }
          const herramientas = document.createElement("div");
          herramientas.className = "topic-tools";
          const buscar = document.createElement("input");
          buscar.type = "search";
          buscar.className = "generator-select";
          buscar.placeholder = "Buscar un contenido (p. ej. ACS)...";
          const todo = document.createElement("button");
          todo.type = "button";
          todo.className = "btn btn-secondary";
          todo.textContent = "Mostrar todo";
          const nada = document.createElement("button");
          nada.type = "button";
          nada.className = "btn btn-secondary";
          nada.textContent = "Ocultar todo";
          herramientas.append(buscar, todo, nada);
          const lista = document.createElement("div");
          lista.className = "exm-topic-list";
          visPanel.append(aviso, herramientas, lista);

          const control = buildTopicChecklist(lista, new Set(temasOcultosFusionados(currentClass.data, data)), async (topicId, visible) => {
            if (data.personalizado !== true) {
              data.hiddenTopics = temasOcultosFusionados(currentClass.data, data);
              data.shownTopics = [];
              data.personalizado = true;
              pastillaPersonalizado.hidden = false;
              texto.innerHTML =
                "<strong>Contenidos personalizados:</strong> lo que marques aquí es lo que ve " +
                "este alumno/a. Los cambios en los contenidos de la clase no le afectan.";
            }
            const hidden = new Set(data.hiddenTopics || []);
            if (visible) hidden.delete(topicId);
            else hidden.add(topicId);
            data.hiddenTopics = Array.from(hidden);
            try {
              await updateDoc(doc(db, "students", code), {
                personalizado: true,
                hiddenTopics: data.hiddenTopics,
                shownTopics: [],
              });
            } catch (err) {
              window.alert("No se ha podido guardar el cambio: " + err.message);
            }
          });
          // Igual que en la clase: solo afectan a lo que deja ver el buscador.
          buscar.addEventListener("input", () => control.filtrar(buscar.value));
          todo.addEventListener("click", () => control.marcarTodo(true));
          nada.addEventListener("click", () => control.marcarTodo(false));
        }

        row.querySelector('[data-action="visibility"]').addEventListener("click", () => {
          const showing = visPanel.style.display !== "none";
          visPanel.style.display = showing ? "none" : "";
          if (!showing && !visPanel.dataset.built) {
            visPanel.dataset.built = "1";
            pintarContenidosIndividuales();
          }
        });

        studentListEl.appendChild(row);
      });
    }

    // ---------------- Imprimir claves de acceso ----------------
    //
    // Una fila por alumno/a activo (nombre + clave), con una línea de
    // puntos entre filas para recortar y repartir. Se construye con
    // textContent (no innerHTML con el nickname interpolado, como hace
    // el resto del panel) porque aquí no hace falta ningún HTML dentro
    // del nombre, y así no se hereda el riesgo de que un apodo con
    // caracteres especiales rompa el marcado.
    function crearFilaClave(nombre, clave) {
      const fila = document.createElement("div");
      fila.className = "claves-imprimir-fila";
      const nombreEl = document.createElement("span");
      nombreEl.className = "claves-imprimir-nombre";
      nombreEl.textContent = nombre;
      const claveEl = document.createElement("span");
      claveEl.className = "claves-imprimir-clave";
      claveEl.textContent = clave;
      fila.appendChild(nombreEl);
      fila.appendChild(claveEl);
      return fila;
    }

    function imprimirClaves() {
      if (!currentClass) return;
      const filas = Array.from(studentListEl.querySelectorAll(".student-row:not(.inactive)")).map((row) => ({
        nombre: row.querySelector("strong").textContent,
        clave: row.querySelector(".student-code").textContent,
      }));
      if (!filas.length) {
        window.alert("No hay alumnos activos con clave para imprimir en esta clase.");
        return;
      }

      document.getElementById("claves-imprimir-clase").textContent = currentClass.data.name;
      const listaEl = document.getElementById("claves-imprimir-lista");
      listaEl.innerHTML = "";
      filas.forEach((f) => listaEl.appendChild(crearFilaClave(f.nombre, f.clave)));

      document.body.classList.add("printing-claves");
      window.print();
    }

    window.addEventListener("afterprint", () => document.body.classList.remove("printing-claves"));
    document.getElementById("imprimir-claves-btn").addEventListener("click", imprimirClaves);

    document.getElementById("new-class-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = document.getElementById("new-class-name");
      const name = input.value.trim();
      if (!name) return;
      await addDoc(collection(db, "classes"), {
        // Por defecto el alumnado NO ve las hojas de soluciones: es lo
        // que hay que pedir a propósito, no lo que pasa por descuido.
        verSoluciones: false,
        teacherId: teacher.uid,
        name: name,
        createdAt: serverTimestamp(),
        hiddenTopics: [],
      });
      input.value = "";
      refreshClasses();
    });

    document.getElementById("new-student-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!currentClass) return;
      const input = document.getElementById("new-student-nickname");
      const nickname = input.value.trim();
      if (!nickname) return;
      const code = await genUniqueCode();
      await setDoc(doc(db, "students", code), {
        teacherId: teacher.uid,
        classId: currentClass.id,
        nickname: nickname,
        publicId: genPublicId(),
        active: true,
        authUid: null,
        hiddenTopics: [],
        createdAt: serverTimestamp(),
        lastLoginAt: null,
      });
      input.value = "";
      document.getElementById("new-student-code").textContent =
        "Clave de acceso para " + nickname + ": " + code + " (queda siempre visible en su ficha, aquí abajo)";
      refreshStudents();
    });

    refreshClasses().catch((err) => {
      classListEl.innerHTML =
        '<p class="content-subtitle">No se han podido cargar tus clases: ' + escHtml(err.message) + "</p>";
    });
  });
});

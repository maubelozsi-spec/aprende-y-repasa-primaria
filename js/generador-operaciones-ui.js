// ============================================================
// Interfaz del generador de operaciones básicas: rellena los
// selectores de cifras, gestiona el curso y el número de
// sumandos, genera la semana y pinta una vista previa en pantalla
// (con opción de mostrar/ocultar las soluciones) además de
// descargar la ficha y la hoja de soluciones en Word.
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  const cursoBtns = document.querySelectorAll("#opgen-curso-picker [data-curso]");
  const sumaCountSelect = document.getElementById("opgen-suma-count");
  const sumaD3Field = document.getElementById("opgen-suma-d3-field");
  const restaMinuendoSelect = document.getElementById("opgen-resta-minuendo");
  const restaSustraendoSelect = document.getElementById("opgen-resta-sustraendo");
  const generateBtn = document.getElementById("opgen-generate-btn");
  const statusEl = document.getElementById("opgen-status");
  const previewWrap = document.getElementById("opgen-preview-wrap");
  const previewEl = document.getElementById("opgen-preview");
  const toggleSolutionsBtn = document.getElementById("opgen-toggle-solutions");
  const downloadBtn = document.getElementById("opgen-download-btn");

  // La clase decide si su alumnado ve las soluciones (ver
  // __puedeVerSoluciones en js/layout.js). Si no puede, el botón de
  // mostrarlas desaparece del todo: dejarlo puesto y que no haga nada
  // solo invita a insistir.
  const verSoluciones = !window.__puedeVerSoluciones || window.__puedeVerSoluciones();
  if (!verSoluciones) {
    if (toggleSolutionsBtn) toggleSolutionsBtn.style.display = "none";
    if (downloadBtn) downloadBtn.textContent = "Descargar en Word";
  }

  let curso = "5";
  let currentResult = null;
  let showSolutions = false;

  function fillDigitSelect(id, min, max, defaultValue) {
    const select = document.getElementById(id);
    select.innerHTML = "";
    for (let n = min; n <= max; n++) {
      const opt = document.createElement("option");
      opt.value = n;
      opt.textContent = `${n} cifra${n === 1 ? "" : "s"}`;
      if (n === defaultValue) opt.selected = true;
      select.appendChild(opt);
    }
    return select;
  }

  // Valores por defecto tomados de la ficha de 5º revisada por el
  // docente: sumas y restas de 5 cifras, multiplicación 4×2 y
  // división de 4 cifras entre 2.
  fillDigitSelect("opgen-suma-d1", 1, 6, 5);
  fillDigitSelect("opgen-suma-d2", 1, 6, 4);
  fillDigitSelect("opgen-suma-d3", 1, 6, 4);
  fillDigitSelect("opgen-resta-minuendo", 2, 6, 5);
  fillDigitSelect("opgen-resta-sustraendo", 1, 6, 5);
  fillDigitSelect("opgen-mult-multiplicando", 1, 5, 4);
  fillDigitSelect("opgen-mult-multiplicador", 1, 3, 2);
  fillDigitSelect("opgen-div-dividendo", 2, 6, 4);
  fillDigitSelect("opgen-div-divisor", 1, 3, 2);

  function updateSumaCount() {
    sumaD3Field.style.display = sumaCountSelect.value === "2" ? "none" : "";
  }
  sumaCountSelect.addEventListener("change", updateSumaCount);
  updateSumaCount();

  function capSustraendo() {
    const maxAllowed = Number(restaMinuendoSelect.value);
    [...restaSustraendoSelect.options].forEach((opt) => {
      opt.disabled = Number(opt.value) > maxAllowed;
    });
    if (Number(restaSustraendoSelect.value) > maxAllowed) {
      restaSustraendoSelect.value = String(maxAllowed);
    }
  }
  restaMinuendoSelect.addEventListener("change", capSustraendo);
  capSustraendo();

  // El divisor no puede tener más cifras que el dividendo.
  const divDividendoSelect = document.getElementById("opgen-div-dividendo");
  const divDivisorSelect = document.getElementById("opgen-div-divisor");
  function capDivisor() {
    const maxAllowed = Number(divDividendoSelect.value);
    [...divDivisorSelect.options].forEach((opt) => {
      opt.disabled = Number(opt.value) > maxAllowed;
    });
    if (Number(divDivisorSelect.value) > maxAllowed) divDivisorSelect.value = String(maxAllowed);
  }
  divDividendoSelect.addEventListener("change", capDivisor);
  capDivisor();

  cursoBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      cursoBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      curso = btn.dataset.curso;
    });
  });

  function readConfig() {
    const d1 = Number(document.getElementById("opgen-suma-d1").value);
    const d2 = Number(document.getElementById("opgen-suma-d2").value);
    const d3 = Number(document.getElementById("opgen-suma-d3").value);
    let sumaDigits;
    if (sumaCountSelect.value === "alternar") sumaDigits = { alternar: true, dos: [d1, d2], tres: [d1, d2, d3] };
    else if (sumaCountSelect.value === "3") sumaDigits = [d1, d2, d3];
    else sumaDigits = [d1, d2];
    return {
      sumaDigits,
      restaDigits: {
        minuendo: Number(restaMinuendoSelect.value),
        sustraendo: Number(restaSustraendoSelect.value),
      },
      multiplicacionDigits: {
        multiplicando: Number(document.getElementById("opgen-mult-multiplicando").value),
        multiplicador: Number(document.getElementById("opgen-mult-multiplicador").value),
      },
      divisionDigits: {
        dividendo: Number(document.getElementById("opgen-div-dividendo").value),
        divisor: Number(divDivisorSelect.value),
        conRestas: document.getElementById("opgen-div-restas").value === "si",
      },
    };
  }

  // La vista previa pinta el mismo modelo de líneas que el Word
  // (layoutDia en operaciones-generator.js), así que lo que se ve es
  // lo que se imprime.
  function renderItem(item) {
    const el = document.createElement("div");
    switch (item.type) {
      case "label":
        el.className = "opgen-op-label";
        el.textContent = item.text;
        return el;
      case "sep":
        el.className = "opgen-sep";
        return el;
      case "divExpr":
        el.className = "opgen-div-expr";
        el.textContent = item.text;
        return el;
      case "answer":
        el.className = "opgen-div-answer";
        el.innerHTML = item.show
          ? `<strong>Cociente:</strong> <span class="opgen-sol"><strong>${item.cociente}</strong></span><br><strong>Resto:</strong> <span class="opgen-sol"><strong>${item.resto}</strong></span>`
          : `<strong>Cociente:</strong> ________ &nbsp; <strong>Resto:</strong> ________`;
        return el;
      default:
        el.className = "opgen-mono-line" + (item.align === "left" ? " left" : "");
        item.segs.forEach((seg) => {
          const span = document.createElement("span");
          span.textContent = seg.text;
          if (seg.underline) span.classList.add("opgen-u");
          if (seg.sol) span.classList.add("opgen-sol");
          if (seg.bold) span.classList.add("opgen-b");
          el.appendChild(span);
        });
        return el;
    }
  }

  function renderPreview(weekData, show) {
    previewEl.innerHTML = "";
    const medidas = medidasSemana(weekData);
    weekData.forEach((dayOps, i) => {
      const col = document.createElement("div");
      col.className = "opgen-day-col";
      const header = document.createElement("div");
      header.className = "opgen-day-header";
      header.textContent = DAY_NAMES[i];
      col.appendChild(header);
      const body = document.createElement("div");
      body.className = "opgen-day-body";
      layoutDia(dayOps, medidas, show).forEach((item) => body.appendChild(renderItem(item)));
      col.appendChild(body);
      previewEl.appendChild(col);
    });
  }

  generateBtn.addEventListener("click", () => {
    statusEl.classList.remove("show", "ok", "ko");
    statusEl.innerHTML = "";

    try {
      const config = readConfig();
      currentResult = generarOperacionesYSoluciones(config, curso);
      showSolutions = false;
      toggleSolutionsBtn.textContent = "Mostrar soluciones";
      renderPreview(currentResult.weekData, showSolutions);
      previewWrap.style.display = "";

      statusEl.classList.add("show", "ok");
      statusEl.innerHTML = `<p class="feedback-title">¡Ficha generada!</p><p>Semana de lunes a viernes con suma, resta, multiplicación y división cada día (${curso}º de Primaria).</p>`;
    } catch (err) {
      statusEl.classList.add("show", "ko");
      statusEl.innerHTML = `<p class="feedback-title">Ha ocurrido un error</p><p>${err.message}</p>`;
    }
  });

  toggleSolutionsBtn.addEventListener("click", () => {
    if (!currentResult) return;
    showSolutions = !showSolutions;
    toggleSolutionsBtn.textContent = showSolutions ? "Ocultar soluciones" : "Mostrar soluciones";
    renderPreview(currentResult.weekData, showSolutions);
  });

  downloadBtn.addEventListener("click", () => {
    if (!currentResult) return;
    // Un solo archivo: con soluciones en la 2ª página si la clase
    // puede verlas; si no, solo la ficha.
    downloadBlob(verSoluciones ? currentResult.completoBlob : currentResult.fichaBlob, `operaciones_basicas_${curso}.docx`);
  });
});

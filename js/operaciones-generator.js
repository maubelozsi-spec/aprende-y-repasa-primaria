// ============================================================
// Generador de operaciones básicas (sumas, restas, multiplicaciones
// y divisiones): crea una ficha semanal con 5 columnas (lunes a
// viernes), cada una con las 4 operaciones colocadas como se hacen
// en el cuaderno:
//   - fuente monoespaciada y signo en una columna fija, para que
//     unidades, decenas, centenas... queden alineadas;
//   - el último término subrayado (la raya de la operación);
//   - en las soluciones, los productos parciales de la multiplicación
//     y la división "en casita" con los restos parciales, en rojo.
// La vista previa en pantalla y el Word se construyen a partir del
// mismo modelo de líneas (layoutDia), así que siempre coinciden.
// ============================================================

const MONO_FONT = "Consolas";
const DAY_NAMES = ["LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES"];
const SOL_COLOR = "C00000";
// Espacio de cifra (U+2007): mide lo mismo que un dígito y no se
// recorta al final de una línea alineada a la derecha (varios
// espacios duros seguidos sí se juntan en algunos procesadores).
const NBSP = "\u2007";
// Líneas mínimas que ocupa la división (enunciado + hueco para la
// casita), igual en todos los días para que las columnas cuadren.
const DIV_MIN_LINES = 6;

function opRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomWithDigits(digits) {
  const d = Math.max(1, digits);
  const min = d === 1 ? 1 : Math.pow(10, d - 1);
  const max = Math.pow(10, d) - 1;
  return opRandomInt(min, max);
}

function todayEsOperaciones() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

// ---------------- Generación de operaciones ----------------

function generarSuma(digitsList) {
  const addends = digitsList.map(randomWithDigits);
  const total = addends.reduce((a, b) => a + b, 0);
  return { addends, total };
}

function generarResta(digitsMinuendo, digitsSustraendo) {
  const minuendo = randomWithDigits(digitsMinuendo);
  let sustraendo;
  if (digitsSustraendo < digitsMinuendo) {
    sustraendo = randomWithDigits(digitsSustraendo);
  } else {
    const d = digitsSustraendo;
    const minD = d === 1 ? 1 : Math.pow(10, d - 1);
    const maxD = Math.min(Math.pow(10, d) - 1, minuendo);
    sustraendo = opRandomInt(minD, Math.max(minD, maxD));
  }
  return { minuendo, sustraendo, resultado: minuendo - sustraendo };
}

// Productos parciales tal y como se escriben en el cuaderno: uno por
// cifra del multiplicador (de las unidades hacia la izquierda),
// desplazado un lugar a la izquierda por cada cifra. Si la cifra es
// 0 no se escribe fila y la siguiente se corre un lugar más.
// Con un solo producto parcial no hace falta escribirlo: es el
// resultado.
function productosParciales(multiplicando, multiplicador) {
  const cifras = String(multiplicador);
  const filas = [];
  let desplazamiento = 0;
  for (let k = cifras.length - 1; k >= 0; k--) {
    const d = Number(cifras[k]);
    if (d !== 0) filas.push({ valor: multiplicando * d, desplazamiento });
    desplazamiento++;
  }
  return filas.length >= 2 ? filas : [];
}

function generarMultiplicacion(digitsA, digitsB) {
  const multiplicando = randomWithDigits(digitsA);
  const multiplicador = randomWithDigits(digitsB);
  return {
    multiplicando,
    multiplicador,
    parciales: productosParciales(multiplicando, multiplicador),
    resultado: multiplicando * multiplicador,
  };
}

// Pasos de la división por el método largo (con las restas), tal y
// como se escribe en
// el cuaderno: debajo de cada dividendo parcial se resta el producto
// (cifra del cociente × divisor) y debajo queda el resto con la cifra
// que se baja. Cada fila guarda la columna (índice de la cifra del
// dividendo) donde termina, para colocarla debajo de esa cifra.
// Si al bajar una cifra el número no llega al divisor, en el
// cociente va un 0 y se baja la siguiente en la misma fila, sin
// restar (por eso pueden salir filas como "101" o "001").
// La última fila es siempre el resto.
function pasosDivisionConRestas(dividendo, divisor) {
  const cifras = String(dividendo);
  let i = 0;
  let valor = 0;
  while (i < cifras.length && valor < divisor) {
    valor = valor * 10 + Number(cifras[i]);
    i++;
  }
  let fin = i - 1;
  const filas = [];
  for (;;) {
    const producto = Math.floor(valor / divisor) * divisor;
    filas.push({ texto: String(producto), fin, resta: true });
    const resto = valor - producto;
    if (i >= cifras.length) {
      filas.push({ texto: String(resto), fin });
      break;
    }
    let texto = String(resto);
    valor = resto;
    do {
      texto += cifras[i];
      valor = valor * 10 + Number(cifras[i]);
      i++;
    } while (valor < divisor && i < cifras.length);
    fin = i - 1;
    filas.push({ texto, fin });
    // Se acabaron las cifras sin llegar al divisor: esa fila es el resto.
    if (valor < divisor) break;
  }
  return filas;
}

// Pasos de la división por el método abreviado (el habitual en
// Primaria): solo se escriben los restos parciales con la cifra que
// se baja. Cada fila guarda la columna (índice de la cifra del
// dividendo) donde termina, para colocarla debajo de esa cifra.
// Si al bajar una cifra el número no llega al divisor, en el
// cociente va un 0 y se baja la siguiente en la misma fila.
// La última fila es siempre el resto.
function pasosDivisionAbreviada(dividendo, divisor) {
  const cifras = String(dividendo);
  let i = 0;
  let actual = 0;
  while (i < cifras.length && actual < divisor) {
    actual = actual * 10 + Number(cifras[i]);
    i++;
  }
  let resto = actual % divisor;
  const filas = [];
  let ultimaLlega = true;
  while (i < cifras.length) {
    let texto = String(resto);
    let valor = resto;
    do {
      texto += cifras[i];
      valor = valor * 10 + Number(cifras[i]);
      i++;
    } while (valor < divisor && i < cifras.length);
    filas.push({ texto, fin: i - 1 });
    ultimaLlega = valor >= divisor;
    resto = valor % divisor;
  }
  // Si la última fila no llegaba al divisor, esa fila ya es el resto.
  if (ultimaLlega) filas.push({ texto: String(resto), fin: cifras.length - 1 });
  return filas;
}

// conRestas: las soluciones muestran cada resta (método largo) o solo
// los restos parciales (método abreviado).
function generarDivision(digitsDividendo, digitsDivisor, conRestas) {
  let dividendo;
  let divisor;
  // El dividendo nunca menor que el divisor (cociente 0 no tiene
  // sentido como práctica del algoritmo).
  do {
    dividendo = randomWithDigits(digitsDividendo);
    divisor = randomWithDigits(Math.min(digitsDivisor, digitsDividendo));
  } while (dividendo < divisor || divisor < 2);
  return {
    dividendo,
    divisor,
    cociente: Math.floor(dividendo / divisor),
    resto: dividendo % divisor,
    pasos: conRestas ? pasosDivisionConRestas(dividendo, divisor) : pasosDivisionAbreviada(dividendo, divisor),
  };
}

// sumaDigits puede ser una lista de cifras (mismo número de
// sumandos todos los días) o { alternar: true, dos: [...], tres: [...] }:
// lunes, miércoles y viernes 2 sumandos; martes y jueves 3.
function cifrasSumaDelDia(sumaDigits, i) {
  if (Array.isArray(sumaDigits)) return sumaDigits;
  return i % 2 === 0 ? sumaDigits.dos : sumaDigits.tres;
}

function generarSemana(config) {
  const dias = [];
  for (let i = 0; i < 5; i++) {
    dias.push({
      suma: generarSuma(cifrasSumaDelDia(config.sumaDigits, i)),
      resta: generarResta(config.restaDigits.minuendo, config.restaDigits.sustraendo),
      multiplicacion: generarMultiplicacion(config.multiplicacionDigits.multiplicando, config.multiplicacionDigits.multiplicador),
      division: generarDivision(config.divisionDigits.dividendo, config.divisionDigits.divisor, config.divisionDigits.conRestas !== false),
    });
  }
  return dias;
}

// ---------------- Modelo de líneas (común a Word y vista previa) ----------------
//
// Cada día es una lista de elementos:
//   { type: "label", text }                      título de la operación
//   { type: "line", segs, align, after }         línea monoespaciada
//        segs: [{ text, underline, sol, bold }]  (sol = color de solución)
//   { type: "sep" }                              separación entre operaciones
//   { type: "divExpr", text }                    enunciado de la división
//   { type: "answer", cociente, resto, show }    línea de cociente y resto

// Medidas comunes a toda la semana, para que las cinco columnas
// tengan la misma altura en cada operación.
function medidasSemana(weekData) {
  const maxSumandos = Math.max(...weekData.map((d) => d.suma.addends.length));
  const filasMult = Math.max(...weekData.map((d) => {
    const n = String(d.multiplicacion.multiplicador).length;
    return n > 1 ? n : 0;
  }));
  // Hueco para la división: el método largo (escribiendo cada resta)
  // necesita unas dos líneas por cifra del dividendo más el resto.
  const filasDiv = Math.max(
    DIV_MIN_LINES,
    ...weekData.map((d) => Math.max(1 + d.division.pasos.length, 2 * String(d.division.dividendo).length + 2))
  );
  return { maxSumandos, filasMult, filasDiv };
}

function line(segs, opts) {
  return { type: "line", segs, align: (opts && opts.align) || "right", after: opts && opts.after };
}

function blankLine(opts) {
  return line([{ text: " " }], opts);
}

// Primer término sin signo y el último con el signo en una columna
// fija (dos posiciones a la izquierda de la cifra más larga), como
// "  47136" / "+  4273". El último va subrayado: es la raya.
function lineasOperandos(numeros, signo) {
  const ancho = Math.max(...numeros.map((n) => String(n).length)) + 2;
  return numeros.map((n, i) => {
    const ultimo = i === numeros.length - 1;
    if (!ultimo) return line([{ text: String(n) }], { after: 0 });
    return line([{ text: signo + String(n).padStart(ancho - 1), underline: true }], { after: 80 });
  });
}

function layoutSuma(data, medidas, show) {
  const items = [{ type: "label", text: "Suma" }];
  for (let k = data.addends.length; k < medidas.maxSumandos; k++) items.push(blankLine({ after: 0 }));
  items.push(...lineasOperandos(data.addends, "+"));
  items.push(show ? line([{ text: String(data.total), sol: true, bold: true }]) : blankLine());
  return items;
}

function layoutResta(data, show) {
  const items = [{ type: "label", text: "Resta" }];
  items.push(...lineasOperandos([data.minuendo, data.sustraendo], "-"));
  items.push(show ? line([{ text: String(data.resultado), sol: true, bold: true }]) : blankLine());
  return items;
}

function layoutMultiplicacion(data, medidas, show) {
  const items = [{ type: "label", text: "Multiplicación" }];
  items.push(...lineasOperandos([data.multiplicando, data.multiplicador], "×"));
  // Hueco para los productos parciales (mismo alto en ficha y soluciones).
  const parciales = show ? data.parciales : [];
  for (let k = 0; k < medidas.filasMult; k++) {
    const p = parciales[k];
    const esUltimo = k === parciales.length - 1;
    if (p) {
      // Espacios de cifra a la derecha: con alineación a la derecha
      // los espacios normales del final se ignoran.
      items.push(line([{ text: String(p.valor) + NBSP.repeat(p.desplazamiento), sol: true, underline: esUltimo }], { after: esUltimo ? 80 : 0 }));
    } else {
      items.push(blankLine({ after: 0 }));
    }
  }
  items.push(show ? line([{ text: String(data.resultado), sol: true, bold: true }]) : blankLine());
  return items;
}

function layoutDivision(data, medidas, show) {
  const items = [{ type: "label", text: "División" }];
  if (!show) {
    items.push({ type: "divExpr", text: `${data.dividendo} : ${data.divisor}` });
    for (let k = 1; k < medidas.filasDiv; k++) items.push(blankLine({ align: "left", after: 0 }));
    items.push({ type: "answer", show: false });
    return items;
  }
  const dividendo = String(data.dividendo);
  const cociente = String(data.cociente);
  const anchoCasita = Math.max(String(data.divisor).length, cociente.length);
  // Con restas, una columna libre a la izquierda para el signo "-" de
  // la primera resta, que va delante de la primera cifra del dividendo.
  const MARGEN = data.pasos.some((p) => p.resta) ? 1 : 0;
  const colocar = (texto, fin) => texto.padStart(MARGEN + fin + 1);
  // Fila 1: dividendo │ divisor (subrayado hasta el ancho del cociente).
  items.push(line([
    { text: " ".repeat(MARGEN) + `${dividendo} │` },
    { text: String(data.divisor).padEnd(anchoCasita, NBSP), underline: true },
  ], { align: "left", after: 0 }));
  // Fila 2: primera resta (o primer resto, sin restas) │ cociente.
  // Debajo, el resto con la cifra bajada, la siguiente resta
  // (subrayada, como la raya de la resta) y así hasta el resto final.
  data.pasos.forEach((paso, k) => {
    const texto = colocar(paso.resta ? "-" + paso.texto : paso.texto, paso.fin);
    const inicio = texto.length - texto.trimStart().length;
    const segs = [];
    if (inicio > 0) segs.push({ text: texto.slice(0, inicio) });
    segs.push({ text: texto.slice(inicio), sol: true, underline: !!paso.resta });
    if (k === 0) {
      const relleno = MARGEN + dividendo.length - texto.length;
      segs.push({ text: " ".repeat(Math.max(0, relleno)) + " " });
      segs.push({ text: "│" });
      segs.push({ text: cociente, sol: true });
    }
    items.push(line(segs, { align: "left", after: 0 }));
  });
  for (let k = 1 + data.pasos.length; k < medidas.filasDiv; k++) items.push(blankLine({ align: "left", after: 0 }));
  items.push({ type: "answer", show: true, cociente, resto: String(data.resto) });
  return items;
}

function layoutDia(dayOps, medidas, show) {
  return [
    ...layoutSuma(dayOps.suma, medidas, show),
    { type: "sep" },
    ...layoutResta(dayOps.resta, show),
    { type: "sep" },
    ...layoutMultiplicacion(dayOps.multiplicacion, medidas, show),
    { type: "sep" },
    ...layoutDivision(dayOps.division, medidas, show),
  ];
}

// ---------------- Construcción del documento (docx) ----------------

function allBorders(color, sz) {
  return { top: { color, sz }, left: { color, sz }, bottom: { color, sz }, right: { color, sz } };
}

function labelCell(text) {
  return {
    shading: "D9D9D9",
    borders: allBorders("808080", 4),
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    paragraphs: [{ runs: [{ text, bold: true, size: 20 }] }],
  };
}

function valueCell(text) {
  return {
    borders: allBorders("808080", 4),
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    paragraphs: [{ runs: [{ text, bold: true, size: 20 }] }],
  };
}

function buildHeaderBlocks(curso, fecha) {
  const blocks = [];
  blocks.push({ runs: [{ text: "Aprende y Repasa", bold: true, size: 18, color: "595959" }], spacingAfter: 30 });
  blocks.push({ runs: [{ text: "Operaciones básicas", bold: true, size: 32 }], spacingAfter: 100 });

  blocks.push({
    table: {
      columnWidths: [1600, 3300, 1200, 3538],
      rows: [
        { cells: [labelCell("Nombre:"), valueCell(""), labelCell("Curso:"), valueCell(`${curso}º de Primaria`)] },
        { cells: [labelCell("Contenido:"), valueCell("Sumas, restas, multiplicaciones y divisiones"), labelCell("Fecha:"), valueCell(fecha)] },
      ],
    },
  });
  blocks.push({ runs: [{ text: " " }], spacingAfter: 200 });
  return blocks;
}

function itemToParagraph(item) {
  switch (item.type) {
    case "label":
      return { runs: [{ text: item.text, bold: true, size: 17 }], spacingBefore: 100, spacingAfter: 20 };
    case "sep":
      return { runs: [{ text: " " }] };
    case "divExpr":
      return { runs: [{ text: item.text, bold: true, size: 19 }], spacingAfter: 0 };
    case "answer":
      if (!item.show) {
        return {
          runs: [
            { text: "Cociente: ", bold: true, size: 17 }, { text: "________", size: 17 },
            { text: "   Resto: ", bold: true, size: 17 }, { text: "________", size: 17 },
          ],
        };
      }
      return {
        runs: [
          { text: "Cociente: ", bold: true, size: 17 }, { text: item.cociente, bold: true, size: 17, color: SOL_COLOR },
          { break: true },
          { text: "Resto: ", bold: true, size: 17 }, { text: item.resto, bold: true, size: 17, color: SOL_COLOR },
        ],
      };
    default: {
      const p = {
        runs: item.segs.map((s) => ({
          text: s.text,
          font: MONO_FONT,
          size: 19,
          bold: !!s.bold,
          underline: !!s.underline,
          color: s.sol ? SOL_COLOR : undefined,
        })),
        align: item.align === "left" ? undefined : "right",
      };
      if (item.after !== undefined) p.spacingAfter = item.after;
      return p;
    }
  }
}

function buildDayCellParagraphs(dayName, dayOps, medidas, showSolutions) {
  const paragraphs = [];
  paragraphs.push({ runs: [{ text: dayName, bold: true, color: "FFFFFF", size: 18 }], shading: "595959", align: "center", spacingAfter: 100 });
  layoutDia(dayOps, medidas, showSolutions).forEach((item) => paragraphs.push(itemToParagraph(item)));
  return paragraphs;
}

function buildWeekTableBlock(weekData, showSolutions) {
  const totalWidth = 9638;
  const base = Math.floor(totalWidth / 5);
  const remainder = totalWidth - base * 5;
  const columnWidths = [0, 1, 2, 3, 4].map((i) => base + (i < remainder ? 1 : 0));
  const medidas = medidasSemana(weekData);

  const cells = weekData.map((dayOps, i) => ({
    borders: allBorders("D9D9D9", 4),
    margins: { top: 80, bottom: 80, left: 80, right: 80 },
    vAlign: "top",
    paragraphs: buildDayCellParagraphs(DAY_NAMES[i], dayOps, medidas, showSolutions),
  }));

  return { table: { columnWidths, rows: [{ cantSplit: true, cells }] } };
}

function buildFichaBlocks({ curso, fecha, weekData }) {
  const blocks = [];
  blocks.push(...buildHeaderBlocks(curso, fecha));
  blocks.push(buildWeekTableBlock(weekData, false));
  blocks.push({ runs: [{ text: " " }] });
  return blocks;
}

// Hoja de soluciones: en una página nueva del mismo documento, sin
// repetir la cabecera de nombre y fecha.
function buildSolucionesBlocks({ weekData }) {
  return [
    { runs: [{ text: "Soluciones", bold: true, size: 32 }], pageBreakBefore: true, spacingAfter: 100 },
    buildWeekTableBlock(weekData, true),
    { runs: [{ text: " " }] },
  ];
}

// ---------------- API pública ----------------

// Devuelve dos documentos: la ficha sola (para quien no puede ver
// soluciones) y la ficha con las soluciones en la segunda página
// (un único archivo para el docente: se imprime la hoja 1 para la
// clase y se guarda la 2).
function generarOperacionesYSoluciones(config, curso) {
  const weekData = generarSemana(config);
  const fecha = todayEsOperaciones();
  const fichaBlocks = buildFichaBlocks({ curso, fecha, weekData });
  const fichaBlob = createDocxBlob(fichaBlocks);
  const completoBlob = createDocxBlob([...fichaBlocks, ...buildSolucionesBlocks({ weekData })]);
  return { weekData, fichaBlob, completoBlob };
}

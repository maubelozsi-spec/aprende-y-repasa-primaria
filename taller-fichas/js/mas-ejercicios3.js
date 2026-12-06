// Cuarta tanda: cifras ocultas, áreas en cuadrícula, simetrías, cruces de operaciones, estimaciones y ordinales.
'use strict';

// ---------- Cifras ocultas ----------
// Una cifra oculta como mucho por columna: así cada columna se resuelve de derecha a izquierda sin dudas.
function tablaCifras(filas, ocultas, signo, ver) {
  const ancho = Math.max(...filas.map((f) => f.length)) + 1;
  const celdas = (txt, i, s) => {
    const pad = ancho - txt.length;
    const tds = [];
    for (let c = 0; c < ancho; c++) {
      const d = c < pad ? '' : txt[c - pad];
      const col = ancho - 1 - c; // 0 = unidades
      if (c === 0 && s) tds.push(`<td>${s}</td>`);
      else if (d && ocultas[i].has(col)) tds.push(`<td class="cifra-oculta">${ver ? sol(d) : ''}</td>`);
      else tds.push(`<td>${d}</td>`);
    }
    return tds.join('');
  };
  return `<table class="vertical cifras">${filas.map((f, i) => `<tr class="${i === filas.length - 1 ? 'raya' : ''}">${celdas(f, i, i === filas.length - 2 ? signo : '')}</tr>`).join('')}</table>`;
}
ejercicio({
  id: 'cifras-ocultas', grupo: 'Operaciones', nombre: 'Cifras ocultas', cursos: [2, 3, 4, 5, 6],
  enunciado: 'Escribe las cifras que faltan.', cantidad: 6, columnas: 3,
  opciones: [opSel('op', 'Operación', '+', [['+', 'Sumas'], ['−', 'Restas'], ['×', 'Multiplicaciones por una cifra'], ['mezcla', 'Mezcla']]),
    opNum('cifras', 'Cifras de los números', 3, 2, 5), opNum('huecos', 'Cifras ocultas', 3, 1, 6)],
  gen(r, o) {
    const op = o.op === 'mezcla' ? r.elige(['+', '−', '×']) : o.op;
    const min = 10 ** (o.cifras - 1);
    let a = r.cifras(o.cifras), b = op === '×' ? r.ent(2, 9) : r.cifras(o.cifras);
    if (op === '−') { a = r.ent(2 * min, 10 * min - 1); b = r.ent(min, a - min); } // la diferencia conserva las cifras
    const c = op === '+' ? a + b : op === '−' ? a - b : a * b;
    const filas = [String(a), String(b), String(c)];
    const ocultas = [new Set(), new Set(), new Set()];
    const columnas = r.baraja([...Array(String(Math.max(a, c)).length).keys()]).slice(0, o.huecos);
    for (const col of columnas) {
      // en la multiplicación solo se oculta una cifra del primer factor si el multiplicador no deja dudas (3, 7 o 9)
      const candidatas = [0, 1, 2].filter((i) => col < filas[i].length && !(op === '×' && i === 1) && !(op === '×' && i === 0 && ![3, 7, 9].includes(b)));
      if (candidatas.length) ocultas[r.elige(candidatas)].add(col);
    }
    return { p: tablaCifras(filas, ocultas, op, false), s: tablaCifras(filas, ocultas, op, true) };
  },
});

// ---------- Área y perímetro en cuadrícula ----------
function figuraCuadricula(r, cols, filas, rects) {
  const llenas = new Set();
  for (let k = 0; k < rects; k++) { // unión de rectángulos que se tocan: figura sin agujeros
    const w = r.ent(2, Math.max(2, cols - 3)), h = r.ent(2, Math.max(2, filas - 3));
    let x, y;
    if (!llenas.size) { x = r.ent(0, cols - w); y = r.ent(0, filas - h); }
    else {
      const [cx, cy] = r.elige([...llenas]).split(',').map(Number);
      x = Math.min(Math.max(0, cx - r.ent(0, w - 1)), cols - w); y = Math.min(Math.max(0, cy - r.ent(0, h - 1)), filas - h);
    }
    for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) llenas.add(`${i},${j}`);
  }
  let per = 0;
  for (const c of llenas) {
    const [x, y] = c.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!llenas.has(`${x + dx},${y + dy}`)) per++;
  }
  return { llenas, area: llenas.size, per };
}
ejercicio({
  id: 'area-cuadricula', grupo: 'Geometría', nombre: 'Área y perímetro en cuadrícula', cursos: [2, 3, 4, 5, 6],
  enunciado: 'Cuenta los cuadraditos y los lados.', cantidad: 4, columnas: 2,
  opciones: [opSel('pide', 'Qué se pide', 'ambos', [['area', 'Área (cuadraditos)'], ['perimetro', 'Perímetro (lados)'], ['ambos', 'Área y perímetro']]),
    opNum('piezas', 'Rectángulos que forman la figura', 2, 1, 3)],
  gen(r, o) {
    const cols = 12, filas = 8;
    const f = figuraCuadricula(r, cols, filas, o.piezas);
    const dib = svgCuadricula(cols, filas, (X, Y) => [...f.llenas].map((c) => { const [x, y] = c.split(',').map(Number); return `<rect x="${X(x)}" y="${Y(y)}" width="16" height="16" fill="#9cc7ee" stroke="#2d5f8a" stroke-width="0.8"/>`; }).join(''));
    const linea = (s) => [o.pide !== 'perimetro' ? `Área: ${s ? sol(f.area + ' cuadraditos') : hueco(2) + ' cuadraditos'}` : '', o.pide !== 'area' ? `Perímetro: ${s ? sol(f.per + ' lados') : hueco(2) + ' lados'}` : ''].filter(Boolean).join('<br>');
    return { p: `${dib}<br>${linea(false)}`, s: `${dib}<br>${linea(true)}`, t: [o.pide !== 'perimetro' ? f.area : '', o.pide !== 'area' ? f.per : ''].filter(String).join(' / ') };
  },
});

// ---------- Simetría ----------
ejercicio({
  id: 'simetria', grupo: 'Geometría', nombre: 'Completar figuras simétricas', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Colorea los cuadraditos para que la figura sea simétrica respecto a la línea roja.', cantidad: 4, columnas: 2,
  opciones: [opSel('eje', 'Eje de simetría', 'vertical', [['vertical', 'Vertical'], ['horizontal', 'Horizontal'], ['mezcla', 'Mezcla']]), opNum('celdas', 'Cuadraditos coloreados de una mitad', 7, 3, 16)],
  gen(r, o) {
    const eje = o.eje === 'mezcla' ? r.elige(['vertical', 'horizontal']) : o.eje;
    const [cols, filas] = eje === 'vertical' ? [10, 7] : [12, 6];
    const mitad = eje === 'vertical' ? [cols / 2, filas] : [cols, filas / 2];
    // figura conexa en la mitad, pegada al eje
    const lado = new Set();
    let x = eje === 'vertical' ? mitad[0] - 1 : r.ent(0, cols - 1), y = eje === 'vertical' ? r.ent(0, filas - 1) : mitad[1] - 1;
    lado.add(`${x},${y}`);
    while (lado.size < Math.min(o.celdas, mitad[0] * mitad[1])) {
      const [cx, cy] = r.elige([...lado]).split(',').map(Number);
      const [dx, dy] = r.elige([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      const nx = cx + dx, ny = cy + dy;
      if (nx >= 0 && ny >= 0 && nx < mitad[0] && ny < mitad[1]) lado.add(`${nx},${ny}`);
    }
    const espejo = [...lado].map((c) => { const [a, b] = c.split(',').map(Number); return eje === 'vertical' ? `${cols - 1 - a},${b}` : `${a},${filas - 1 - b}`; });
    const dibujo = (conEspejo) => svgCuadricula(cols, filas, (X, Y) => {
      const cuadro = (c, color) => { const [a, b] = c.split(',').map(Number); return `<rect x="${X(a)}" y="${Y(b)}" width="16" height="16" fill="${color}" stroke="#555" stroke-width="0.6"/>`; };
      const linea = eje === 'vertical' ? `<line x1="${X(cols / 2)}" y1="${Y(0) - 2}" x2="${X(cols / 2)}" y2="${Y(filas) + 2}" stroke="#d62828" stroke-width="2"/>` : `<line x1="${X(0) - 2}" y1="${Y(filas / 2)}" x2="${X(cols) + 2}" y2="${Y(filas / 2)}" stroke="#d62828" stroke-width="2"/>`;
      return [...lado].map((c) => cuadro(c, '#6fa8dc')).join('') + (conEspejo ? espejo.map((c) => cuadro(c, '#f4a6a6')).join('') : '') + linea;
    });
    return { p: dibujo(false), s: dibujo(true) };
  },
});

// ---------- Cruces de operaciones ----------
// a ○ b = c / d ○ e = f / g ○ h = i, con las columnas también operadas (○ fila, ◇ columna)
ejercicio({
  id: 'cruces', grupo: 'Pasatiempos', nombre: 'Cruces de operaciones', cursos: [2, 3, 4, 5, 6],
  enunciado: 'Completa: las filas y las columnas tienen que dar bien.', cantidad: 4, columnas: 2,
  opciones: [opSel('ops', 'Operaciones', '+', [['+', 'Solo sumas'], ['+−', 'Sumas y restas']]), opNum('max', 'Números hasta', 20, 5, 1000), opNum('huecos', 'Casillas vacías', 5, 3, 5)],
  gen(r, o) {
    let v, f, cO;
    for (;;) {
      f = o.ops === '+' ? '+' : r.elige(['+', '−']); cO = o.ops === '+' ? '+' : r.elige(['+', '−']);
      const a = r.ent(1, o.max), b = r.ent(1, o.max), d = r.ent(1, o.max), e = r.ent(1, o.max);
      const opF = (x, y) => (f === '+' ? x + y : x - y), opC = (x, y) => (cO === '+' ? x + y : x - y);
      v = [a, b, opF(a, b), d, e, opF(d, e), opC(a, d), opC(b, e), opF(opC(a, d), opC(b, e))];
      if (v.every((x) => x > 0)) break;
    }
    const eqs = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];
    let ocultas;
    for (;;) { // solo huecos que se pueden deducir uno a uno
      ocultas = new Set(r.baraja([...Array(9).keys()]).slice(0, o.huecos));
      const des = new Set(ocultas);
      let cambio = true;
      while (cambio) { cambio = false; for (const q of eqs) { const u = q.filter((i) => des.has(i)); if (u.length === 1) { des.delete(u[0]); cambio = true; } } }
      if (!des.size) break;
    }
    const celda = (i, s) => `<td>${ocultas.has(i) ? (s ? sol(v[i]) : '') : v[i]}</td>`;
    const op = (x) => `<td class="op">${x}</td>`;
    const tabla = (s) => `<table class="rejilla cruce">
      <tr>${celda(0, s)}${op(f)}${celda(1, s)}${op('=')}${celda(2, s)}</tr>
      <tr>${op(cO)}<td class="op"></td>${op(cO)}<td class="op"></td>${op(cO)}</tr>
      <tr>${celda(3, s)}${op(f)}${celda(4, s)}${op('=')}${celda(5, s)}</tr>
      <tr>${op('=')}<td class="op"></td>${op('=')}<td class="op"></td>${op('=')}</tr>
      <tr>${celda(6, s)}${op(f)}${celda(7, s)}${op('=')}${celda(8, s)}</tr></table>`;
    return { p: tabla(false), s: tabla(true) };
  },
});

// ---------- Estimaciones ----------
ejercicio({
  id: 'estimar', grupo: 'Operaciones', nombre: 'Estimar resultados', cursos: [3, 4, 5, 6],
  enunciado: 'Redondea los números y estima el resultado.', cantidad: 6, columnas: 2,
  opciones: [opSel('op', 'Operación', '+−', [['+', 'Sumas'], ['−', 'Restas'], ['+−', 'Sumas y restas'], ['×', 'Multiplicaciones']]),
    opSel('a', 'Redondear a la', 'centena', [['decena', 'Decena'], ['centena', 'Centena'], ['millar', 'Unidad de millar']]), opChk('exacto', 'Pedir también el resultado exacto', false)],
  gen(r, o) {
    const u = { decena: 10, centena: 100, millar: 1000 }[o.a];
    const op = o.op === '+−' ? r.elige(['+', '−']) : o.op;
    const red = (n) => Math.round(n / u) * u;
    let a, b;
    do {
      a = r.ent(u + u / 5, u * 10 - u / 5); b = op === '×' ? r.ent(2, 9) : r.ent(u + u / 5, u * 10 - u / 5);
      if (op === '−' && b > a) [a, b] = [b, a];
    } while (a % u === 0 || (op !== '×' && b % u === 0) || (op === '−' && red(a) <= red(b)));
    const ra = red(a), rb = op === '×' ? b : red(b);
    const est = OPS[op](ra, rb), exac = OPS[op](a, b);
    const linea = (s) => `${num(a)} ${op} ${num(b)} ≈ ${s ? sol(num(ra)) : hueco(3)} ${op} ${s ? sol(num(rb)) : hueco(op === '×' ? 1.5 : 3)} = ${s ? sol(num(est)) : hueco(3)}` +
      (o.exacto ? `<br><small>Resultado exacto:</small> ${s ? sol(num(exac)) : hueco(3)}` : '');
    return { p: linea(false), s: linea(true), t: num(est) };
  },
});

// ---------- Ordinales ----------
const ORDINAL_UNI = ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno'];
const ORDINAL_DEC = ['', 'décimo', 'vigésimo', 'trigésimo', 'cuadragésimo', 'quincuagésimo', 'sexagésimo', 'septuagésimo', 'octogésimo', 'nonagésimo'];
function ordinal(n) {
  if (n === 100) return 'centésimo';
  if (n === 11) return 'undécimo';
  if (n === 12) return 'duodécimo';
  const d = Math.floor(n / 10), u = n % 10;
  if (d === 1 && u) return 'decimo' + ORDINAL_UNI[u]; // decimotercero, decimoséptimo
  return [ORDINAL_DEC[d], ORDINAL_UNI[u]].filter(Boolean).join(' ');
}
ejercicio({
  id: 'ordinales', grupo: 'Números', nombre: 'Números ordinales', cursos: [1, 2, 3, 4],
  enunciado: 'Escribe el número ordinal.', cantidad: 8, columnas: 2,
  opciones: [opNum('max', 'Hasta el', 10, 5, 100), opSel('modo', 'Qué se pide', 'palabra', [['palabra', 'De número a palabra (5.º → quinto)'], ['numero', 'De palabra a número (quinto → 5.º)'], ['mezcla', 'Mezcla']])],
  gen(r, o) {
    const n = eligeDeBolsa(r, 'ordinales' + o.max, Array.from({ length: o.max }, (_, i) => i + 1)), modo = o.modo === 'mezcla' ? r.elige(['palabra', 'numero']) : o.modo;
    const p = ordinal(n);
    return modo === 'palabra'
      ? { p: `${n}.º → <span class="linea-larga corta"></span>`, s: `${n}.º → ${sol(p)}`, t: p }
      : { p: `${p} → ${hueco(2)}`, s: `${p} → ${sol(n + '.º')}`, t: n + '.º' };
  },
});

// Catálogo de ejercicios (parte 1): registro, operaciones y numeración.
'use strict';

const EJERCICIOS = [];
const GRUPOS = ['Del docente', 'Operaciones', 'Números', 'Fracciones y porcentajes', 'Medida y tiempo', 'Geometría', 'Problemas', 'Pasatiempos'];
function ejercicio(def) { EJERCICIOS.push(def); }
const buscarEjercicio = (id) => EJERCICIOS.find((e) => e.id === id);

// Opciones reutilizables
const opNum = (id, etiqueta, def, min, max) => ({ id, etiqueta, tipo: 'num', def, min, max });
const opSel = (id, etiqueta, def, valores) => ({ id, etiqueta, tipo: 'sel', def, valores });
const opChk = (id, etiqueta, def) => ({ id, etiqueta, tipo: 'chk', def });
const LLEVADAS = opSel('llevadas', 'Llevadas', 'indif', [['indif', 'Indiferente'], ['sin', 'Sin llevadas'], ['con', 'Con llevadas']]);

// ---------- Operaciones en vertical ----------
// Cada número es una cadena "1234,56"; se alinea por la coma.
function vertical(numeros, signo, resultado, parciales) {
  const partes = (s) => { const [e, d = ''] = String(s).split(','); return { e, d, coma: String(s).includes(',') }; };
  const todos = [...numeros, ...(parciales || []), resultado || ''].map(partes);
  const maxE = Math.max(...todos.map((p) => p.e.length)) + (signo ? 1 : 0);
  const maxD = Math.max(...todos.map((p) => p.d.length));
  const hayComa = todos.some((p) => p.coma);
  const fila = (txt, cls = '', conSigno = '') => {
    const p = partes(txt);
    const celdas = [];
    const ent = conSigno + p.e;
    for (let i = 0; i < maxE - ent.length; i++) celdas.push('');
    celdas.push(...ent);
    if (hayComa) celdas.push(p.coma ? ',' : '');
    for (let i = 0; i < maxD; i++) celdas.push(p.d[i] || '');
    return `<tr class="${cls}">${celdas.map((c) => `<td${c === ',' ? ' class="coma"' : ''}>${c}</td>`).join('')}</tr>`;
  };
  let h = '<table class="vertical">';
  numeros.forEach((n, i) => { h += fila(n, '', i === numeros.length - 1 ? signo : ''); });
  if (parciales && parciales.length) {
    parciales.forEach((p, i) => { h += fila(p, (i === 0 ? 'raya ' : '') + 'solucion'); });
    h += fila(resultado, 'raya solucion');
  } else if (resultado != null) {
    h += fila(resultado, 'raya solucion');
  } else {
    h += fila(' ', 'raya hueco-fila');
  }
  return h + '</table>';
}
const conDec = (n, dec) => num(n, dec).replace(/\./g, '');
const EN_LINEA = opChk('linea', 'En horizontal: el alumnado coloca la operación', false);
// Con la opción "en horizontal" el enunciado muestra la operación en línea y deja sitio para colocarla
const enLinea = (o, nums, signo, filas) => o.linea ? `${nums.map((n) => num(Number(n.replace(',', '.')))).join(` ${signo} `)} =<div class="espacio" style="height:${filas * 1.6}em"></div>` : null;

// Genera un número con 'cif' cifras enteras y 'dec' decimales, devuelto como entero escalado
const entero = (r, cif, dec) => r.cifras(cif) * 10 ** dec + (dec ? r.ent(0, 10 ** dec - 1) : 0);
const digitos = (n, largo) => String(n).padStart(largo, '0').split('').map(Number).reverse();

ejercicio({
  id: 'suma', grupo: 'Operaciones', nombre: 'Sumas en vertical', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Resuelve las sumas.', cantidad: 12, columnas: 4,
  opciones: [opNum('sumandos', 'Número de sumandos', 2, 2, 5), opNum('c1', 'Cifras del 1.er sumando', 3, 1, 7),
    opNum('c2', 'Cifras de los demás sumandos', 3, 1, 7), opNum('dec', 'Decimales', 0, 0, 3), LLEVADAS, EN_LINEA],
  gen(r, o) {
    let ns;
    for (let intento = 0; intento < 300; intento++) {
      ns = Array.from({ length: o.sumandos }, (_, i) => entero(r, i ? o.c2 : o.c1, o.dec));
      if (o.llevadas === 'sin') {
        // reparte cada columna para que no sume más de 9
        const largo = Math.max(...ns.map((n) => String(n).length));
        const cols = ns.map((n) => digitos(n, largo));
        for (let c = 0; c < largo; c++) {
          let suma = cols.reduce((s, d) => s + d[c], 0);
          while (suma > 9) { const k = r.ent(0, cols.length - 1); if (cols[k][c] > (c === String(ns[k]).length - 1 ? 1 : 0)) { cols[k][c]--; suma--; } }
        }
        ns = cols.map((d) => Number(d.slice().reverse().join('')));
      }
      const l = Math.max(...ns.map((n) => String(n).length));
      const lleva = ns.map((n) => digitos(n, l)).reduce((acc, d) => acc.map((s, c) => s + d[c]), Array(l).fill(0)).some((s) => s > 9);
      if (o.llevadas === 'indif' || (o.llevadas === 'con') === lleva) break;
    }
    const f = (n) => conDec(n / 10 ** o.dec, o.dec || undefined);
    const total = ns.reduce((a, b) => a + b, 0);
    return { p: enLinea(o, ns.map(f), '+', o.sumandos + 1) || vertical(ns.map(f), '+', null), s: vertical(ns.map(f), '+', f(total)), t: num(total / 10 ** o.dec) };
  },
});

ejercicio({
  id: 'resta', grupo: 'Operaciones', nombre: 'Restas en vertical', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Resuelve las restas.', cantidad: 12, columnas: 4,
  opciones: [opNum('c1', 'Cifras del minuendo', 3, 1, 7), opNum('c2', 'Cifras del sustraendo', 2, 1, 7), opNum('dec', 'Decimales', 0, 0, 3), LLEVADAS, EN_LINEA],
  gen(r, o) {
    const c2 = Math.min(o.c2, o.c1);
    let a, b;
    for (let intento = 0; intento < 300; intento++) {
      a = entero(r, o.c1, o.dec);
      const l = String(a).length, lb = c2 + o.dec, da = digitos(a, l);
      if (o.llevadas === 'sin') {
        // cada cifra del sustraendo no supera la del minuendo
        b = Number(da.slice(0, lb).map((d, i) => r.ent(i === lb - 1 ? Math.min(1, d) : 0, d)).reverse().join(''));
      } else b = entero(r, c2, o.dec);
      if (b >= a || b === 0 || String(b).length < lb) continue;
      const lleva = da.some((d, i) => d < digitos(b, l)[i]);
      if (o.llevadas === 'indif' || (o.llevadas === 'con') === lleva) break;
    }
    const f = (n) => conDec(n / 10 ** o.dec, o.dec || undefined);
    return { p: enLinea(o, [f(a), f(b)], '−', 3) || vertical([f(a), f(b)], '−', null), s: vertical([f(a), f(b)], '−', f(a - b)), t: num((a - b) / 10 ** o.dec) };
  },
});

ejercicio({
  id: 'multiplicacion', grupo: 'Operaciones', nombre: 'Multiplicaciones en vertical', cursos: [2, 3, 4, 5, 6],
  enunciado: 'Resuelve las multiplicaciones.', cantidad: 9, columnas: 3,
  opciones: [opNum('c1', 'Cifras del multiplicando', 3, 1, 6), opNum('c2', 'Cifras del multiplicador', 1, 1, 4), opNum('dec', 'Decimales del multiplicando', 0, 0, 3), opChk('dec2', 'Multiplicador con decimales', false), EN_LINEA],
  gen(r, o) {
    const a = entero(r, o.c1, o.dec);
    let b = r.cifras(o.c2); if (o.c2 === 1) b = r.ent(2, 9);
    const decB = o.dec2 && o.c2 > 1 ? 1 : 0;
    while (decB && b % 10 === 0) b++;
    const total = o.dec + decB;
    const fa = conDec(a / 10 ** o.dec, o.dec || undefined), fb = conDec(b / 10 ** decB, decB || undefined);
    const parciales = o.c2 > 1 ? digitos(b, o.c2).map((d, i) => String(a * d) + ' '.repeat(i)).map((s) => s.replace(/ /g, ' ')) : null;
    const res = conDec((a * b) / 10 ** total, total || undefined);
    return { p: enLinea(o, [fa, fb], '×', o.c2 + 3) || vertical([fa, fb], '×', null) + (o.c2 > 1 ? '<div class="espacio" style="height:' + (o.c2 * 1.3) + 'em"></div>' : ''), s: vertical([fa, fb], '×', res, parciales && !total ? parciales : null), t: num(a * b / 10 ** total) };
  },
});

// División con la disposición española: dividendo | divisor, cociente debajo del divisor
function divisionEsp(dvdo, dvsr, cociente, resto, pasos) {
  const ds = String(dvdo).split('');
  let filas = '';
  if (pasos) for (const p of pasos) {
    const celdas = ds.map((_, i) => { const k = i - (p.fin - p.txt.length + 1); return k >= 0 && k < p.txt.length ? p.txt[k] : ''; });
    filas += `<tr class="solucion">${celdas.map((c) => `<td>${c}</td>`).join('')}</tr>`;
  }
  const hueco = pasos ? '' : `<tr class="hueco-fila"><td colspan="${ds.length}"></td></tr>`.repeat(Math.max(2, ds.length - String(dvsr).length + 1));
  return `<div class="division"><table class="vertical dvdo"><tr>${ds.map((d) => `<td>${d}</td>`).join('')}</tr>${filas}${hueco}</table>` +
    `<div class="dvsr-col"><div class="dvsr">${dvsr}</div><div class="coc">${cociente != null ? sol(cociente) : '&nbsp;'}</div></div></div>`;
}
function pasosDivision(dvdo, dvsr) {
  const D = String(dvdo), pasos = [];
  let pos = 0, parcial = Number(D[0]);
  while (parcial < dvsr && pos < D.length - 1) { pos++; parcial = parcial * 10 + Number(D[pos]); }
  for (;;) {
    const rr = parcial % dvsr;
    if (pos + 1 < D.length) { pasos.push({ txt: String(rr) + D[pos + 1], fin: pos + 1 }); parcial = rr * 10 + Number(D[pos + 1]); pos++; }
    else { if (pasos.length && pasos[pasos.length - 1].txt !== String(rr)) pasos.push({ txt: String(rr), fin: pos }); else if (!pasos.length) pasos.push({ txt: String(rr), fin: pos }); break; }
  }
  return pasos;
}

ejercicio({
  id: 'division', grupo: 'Operaciones', nombre: 'Divisiones', cursos: [3, 4, 5, 6],
  enunciado: 'Resuelve las divisiones.', cantidad: 6, columnas: 3,
  opciones: [opNum('c1', 'Cifras del dividendo', 3, 2, 7), opNum('c2', 'Cifras del divisor', 1, 1, 3),
    opSel('resto', 'Tipo', 'indif', [['indif', 'Indiferente'], ['exacta', 'Exactas'], ['resto', 'Con resto']]),
    opChk('prueba', 'Pedir la prueba de la división', false), opChk('pasos', 'Restos parciales en las soluciones', true)],
  gen(r, o) {
    const c2 = Math.min(o.c2, o.c1 - 1);
    let a, b;
    for (let i = 0; i < 300; i++) {
      b = c2 === 1 ? r.ent(2, 9) : r.cifras(c2);
      a = r.cifras(o.c1);
      if (o.resto === 'exacta') a -= a % b;
      if (String(a).length !== o.c1 || a < b) continue;
      if (o.resto === 'resto' && a % b === 0) continue;
      break;
    }
    const q = Math.floor(a / b), rr = a % b;
    const prueba = o.prueba ? `<div class="prueba">Prueba: ${hueco(3)} × ${hueco(2)} + ${hueco(2)} = ${hueco(4)}</div>` : '';
    const pruebaS = o.prueba ? `<div class="prueba">Prueba: ${sol(`${q} × ${b} + ${rr} = ${a}`)}</div>` : '';
    return {
      p: divisionEsp(a, b, null, null, null) + prueba,
      s: divisionEsp(a, b, q, rr, o.pasos ? pasosDivision(a, b) : [{ txt: String(rr), fin: String(a).length - 1 }]) + pruebaS,
      t: rr ? `c = ${q}, r = ${rr}` : String(q),
    };
  },
});

// ---------- Cálculo en línea ----------
const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
function parOperacion(r, op, max, tablaMin = 1, tablaMax = 10) {
  if (op === '+') { const t = r.ent(Math.ceil(max / 3), max), a = r.ent(1, t - 1); return [a, t - a]; }
  if (op === '−') { const a = r.ent(Math.max(2, Math.ceil(max / 3)), max), b = r.ent(1, a - 1); return [a, b]; }
  if (op === '×') return [r.ent(tablaMin, tablaMax), r.ent(1, 10)];
  const b = r.ent(Math.max(2, tablaMin), tablaMax), q = r.ent(1, 10); return [b * q, b];
}
const OPCION_OP = opSel('op', 'Operación', '+', [['+', 'Sumas'], ['−', 'Restas'], ['×', 'Multiplicaciones'], ['÷', 'Divisiones'], ['+−', 'Sumas y restas'], ['×÷', 'Multiplicaciones y divisiones'], ['todas', 'Las cuatro']]);
const eligeOp = (r, op) => r.elige(op === 'todas' ? ['+', '−', '×', '÷'] : op === '+−' ? ['+', '−'] : op === '×÷' ? ['×', '÷'] : [op]);

ejercicio({
  id: 'calculo-mental', grupo: 'Operaciones', nombre: 'Cálculo mental rápido', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Calcula mentalmente.', cantidad: 30, columnas: 3,
  opciones: [OPCION_OP, opNum('max', 'Sumas y restas hasta', 20, 5, 10000), opNum('tmin', 'Tablas desde el', 1, 1, 10), opNum('tmax', 'Tablas hasta el', 10, 1, 12)],
  gen(r, o) {
    const op = eligeOp(r, o.op);
    const [a, b] = parOperacion(r, op, o.max, o.tmin, Math.max(o.tmin, o.tmax));
    const res = OPS[op](a, b);
    return { p: `${num(a)} ${op} ${num(b)} = ${hueco(3)}`, s: `${num(a)} ${op} ${num(b)} = ${sol(num(res))}`, t: num(res) };
  },
});

ejercicio({
  id: 'tablas', grupo: 'Operaciones', nombre: 'Tablas de multiplicar', cursos: [2, 3, 4],
  enunciado: 'Completa.', cantidad: 20, columnas: 4,
  opciones: [opNum('desde', 'Desde la tabla del', 2, 1, 12), opNum('hasta', 'Hasta la tabla del', 9, 1, 12),
    opSel('modo', 'Qué se pregunta', 'producto', [['producto', 'El resultado'], ['factor', 'El factor que falta'], ['division', 'Divisiones de la tabla'], ['mezcla', 'Mezcla']])],
  gen(r, o) {
    const t = r.ent(o.desde, Math.max(o.desde, o.hasta)), k = r.ent(1, 10), modo = o.modo === 'mezcla' ? r.elige(['producto', 'factor', 'division']) : o.modo;
    if (modo === 'producto') return { p: `${t} × ${k} = ${hueco(2)}`, s: `${t} × ${k} = ${sol(t * k)}`, t: String(t * k) };
    if (modo === 'factor') return { p: `${t} × ${hueco(2)} = ${t * k}`, s: `${t} × ${sol(k)} = ${t * k}`, t: String(k) };
    return { p: `${t * k} ÷ ${t} = ${hueco(2)}`, s: `${t * k} ÷ ${t} = ${sol(k)}`, t: String(k) };
  },
});

ejercicio({
  id: 'numero-falta', grupo: 'Operaciones', nombre: 'El número que falta', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Escribe el número que falta.', cantidad: 15, columnas: 3,
  opciones: [OPCION_OP, opNum('max', 'Sumas y restas hasta', 100, 5, 100000)],
  gen(r, o) {
    const op = eligeOp(r, o.op);
    const [a, b] = parOperacion(r, op, o.max);
    const c = OPS[op](a, b), cual = r.ent(0, 1);
    const fa = cual === 0 ? hueco(3) : num(a), fb = cual === 1 ? hueco(3) : num(b);
    const sa = cual === 0 ? sol(num(a)) : num(a), sb = cual === 1 ? sol(num(b)) : num(b);
    return { p: `${fa} ${op} ${fb} = ${num(c)}`, s: `${sa} ${op} ${sb} = ${num(c)}`, t: num(cual ? b : a) };
  },
});

ejercicio({
  id: 'signo-falta', grupo: 'Operaciones', nombre: '¿Qué signo falta?', cursos: [2, 3, 4, 5, 6],
  enunciado: 'Escribe el signo que falta: +, −, × o ÷.', cantidad: 15, columnas: 3,
  opciones: [OPCION_OP, opNum('max', 'Sumas y restas hasta', 50, 5, 10000)],
  gen(r, o) {
    for (;;) {
      const op = eligeOp(r, o.op === '+' || o.op === '−' ? '+−' : o.op === '×' || o.op === '÷' ? '×÷' : o.op);
      const [a, b] = parOperacion(r, op, o.max);
      const c = OPS[op](a, b);
      const validos = Object.keys(OPS).filter((s) => OPS[s](a, b) === c);
      if (validos.length === 1) return { p: `${num(a)} ${hueco(1.5)} ${num(b)} = ${num(c)}`, s: `${num(a)} ${sol(op)} ${num(b)} = ${num(c)}`, t: op };
    }
  },
});

// Operaciones combinadas con jerarquía y paréntesis
const PATRONES_COMB = {
  sin: ['a + b × c', 'a × b − c', 'a − b × c', 'a × b + c × d', 'a + b ÷ c', 'a × b − c ÷ d', 'a ÷ b + c'],
  con: ['(a + b) × c', 'a × (b − c)', '(a − b) × c + d', 'a + (b − c) × d', '(a + b) ÷ c', 'a × (b + c) − d', '(a − b) ÷ c'],
};
function evalua(expr) {
  // Solo números, + − × ÷ y paréntesis: evaluación con jerarquía estándar
  return Function('"use strict";return (' + expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-') + ')')();
}
ejercicio({
  id: 'combinadas', grupo: 'Operaciones', nombre: 'Operaciones combinadas', cursos: [4, 5, 6],
  enunciado: 'Resuelve las operaciones combinadas.', cantidad: 8, columnas: 2,
  opciones: [opSel('tipo', 'Tipo', 'mezcla', [['sin', 'Sin paréntesis'], ['con', 'Con paréntesis'], ['mezcla', 'Mezcla']]), opNum('max', 'Números hasta', 20, 5, 100)],
  gen(r, o) {
    for (;;) {
      const lista = o.tipo === 'mezcla' ? [...PATRONES_COMB.sin, ...PATRONES_COMB.con] : PATRONES_COMB[o.tipo];
      const pat = r.elige(lista);
      const e = pat.replace(/[abcd]/g, () => r.ent(2, o.max));
      // las divisiones deben ser exactas en cada paso: se comprueba con evaluaciones parciales
      const v = evalua(e);
      if (!Number.isInteger(v) || v < 0) continue;
      if ([...e.matchAll(/(\d+|\([^)]*\)) ÷ (\d+)/g)].some((m) => !Number.isInteger(evalua(m[1]) / Number(m[2])))) continue;
      if ([...e.matchAll(/\(([^)]*)\)/g)].some((m) => evalua(m[1]) < 0)) continue;
      return { p: `${e} = ${hueco(3)}<div class="espacio" style="height:3em"></div>`, s: `${e} = ${sol(num(v))}`, t: num(v) };
    }
  },
});

ejercicio({
  id: 'familias', grupo: 'Operaciones', nombre: 'Familias de operaciones', cursos: [1, 2, 3, 4],
  enunciado: 'Con los tres números, escribe dos operaciones y sus inversas.', cantidad: 6, columnas: 2,
  opciones: [opSel('tipo', 'Tipo', '+', [['+', 'Suma y resta'], ['×', 'Multiplicación y división']]), opNum('max', 'Números hasta', 20, 5, 1000)],
  gen(r, o) {
    let a, b, c, ops;
    if (o.tipo === '+') { a = r.ent(1, o.max - 1); b = r.ent(1, o.max - a); c = a + b; ops = [`${a} + ${b} = ${c}`, `${b} + ${a} = ${c}`, `${c} − ${a} = ${b}`, `${c} − ${b} = ${a}`]; }
    else { a = r.ent(2, 10); b = r.ent(2, 10); c = a * b; ops = [`${a} × ${b} = ${c}`, `${b} × ${a} = ${c}`, `${c} ÷ ${a} = ${b}`, `${c} ÷ ${b} = ${a}`]; }
    const caja = `<div class="familia">${r.baraja([a, b, c]).join(' &nbsp; ')}</div>`;
    return { p: caja + '<div class="lineas">' + '<div class="linea"></div>'.repeat(4) + '</div>', s: caja + ops.map((x) => `<div>${sol(x)}</div>`).join('') };
  },
});

// ---------- Números ----------
const ORDENES = ['unidades', 'decenas', 'centenas', 'unidades de millar', 'decenas de millar', 'centenas de millar', 'unidades de millón', 'decenas de millón', 'centenas de millón'];
const ORD_ABR = ['U', 'D', 'C', 'UM', 'DM', 'CM', 'U. mill.', 'D. mill.', 'C. mill.'];
const ORD_DEC = ['décimas', 'centésimas', 'milésimas'];
const ORD_DEC_ABR = ['d', 'c', 'm'];

ejercicio({
  id: 'valor-posicional', grupo: 'Números', nombre: 'Valor posicional', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Escribe el orden y el valor de la cifra subrayada.', cantidad: 10, columnas: 2,
  opciones: [opNum('cifras', 'Cifras enteras', 4, 2, 9), opNum('dec', 'Decimales', 0, 0, 3)],
  gen(r, o) {
    const n = r.cifras(o.cifras), d = o.dec ? r.ent(10 ** (o.dec - 1), 10 ** o.dec - 1) : 0;
    const txtE = String(n), txtD = o.dec ? String(d).padStart(o.dec, '0') : '';
    const total = txtE.length + txtD.length;
    let k = r.ent(0, total - 1);
    while ((k < txtE.length ? txtE[k] : txtD[k - txtE.length]) === '0') k = r.ent(0, total - 1);
    let orden, valor;
    if (k < txtE.length) { const pos = txtE.length - 1 - k; orden = ORDENES[pos]; valor = num(Number(txtE[k]) * 10 ** pos); }
    else { const pos = k - txtE.length; orden = ORD_DEC[pos]; valor = num(Number(txtD[pos]) / 10 ** (pos + 1), pos + 1); }
    const marca = (s, i0) => s.split('').map((c, i) => (i + i0 === k ? `<u><b>${c}</b></u>` : c)).join('');
    const nEnt = num(n).split('');
    let idx = 0; const conMarca = nEnt.map((c) => (/\d/.test(c) ? (idx++ === k ? `<u><b>${c}</b></u>` : c) : c)).join('');
    const mostrado = conMarca + (o.dec ? ',' + marca(txtD, txtE.length) : '');
    return { p: `<span class="grande">${mostrado}</span><br>Orden: ${hueco(6)} Valor: ${hueco(5)}`, s: `<span class="grande">${mostrado}</span><br>${sol(orden)} → ${sol(valor)}`, t: valor };
  },
});

ejercicio({
  id: 'descomposicion', grupo: 'Números', nombre: 'Descomponer y componer números', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Descompón los números.', cantidad: 8, columnas: 1,
  opciones: [opNum('cifras', 'Cifras', 4, 2, 9), opNum('dec', 'Decimales', 0, 0, 3), opSel('modo', 'Forma', 'ordenes', [['ordenes', 'En órdenes (3 UM + 4 C…)'], ['suma', 'En sumas (3.000 + 400…)']]), opChk('componer', 'Al revés: componer el número', false)],
  gen(r, o) {
    const n = r.cifras(o.cifras), d = o.dec ? r.ent(1, 10 ** o.dec - 1) : 0;
    const e = String(n), dd = o.dec ? String(d).padStart(o.dec, '0') : '';
    const partes = [];
    e.split('').forEach((c, i) => { const pos = e.length - 1 - i; if (c !== '0') partes.push(o.modo === 'ordenes' ? `${c} ${ORD_ABR[pos]}` : num(Number(c) * 10 ** pos)); });
    dd.split('').forEach((c, i) => { if (c !== '0') partes.push(o.modo === 'ordenes' ? `${c} ${ORD_DEC_ABR[i]}` : num(Number(c) / 10 ** (i + 1), i + 1)); });
    const valor = num(n) + (o.dec ? ',' + dd : '');
    const desc = partes.join(' + ');
    if (o.componer) { const orden = r.baraja(partes).join(' + '); return { p: `${orden} = ${hueco(6)}`, s: `${orden} = ${sol(valor)}`, t: valor }; }
    return { p: `${valor} = ${hueco(18)}`, s: `${valor} = ${sol(desc)}` };
  },
});

ejercicio({
  id: 'comparar', grupo: 'Números', nombre: 'Comparar números (<, >, =)', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Escribe <, > o =.', cantidad: 15, columnas: 3,
  opciones: [opNum('cifras', 'Cifras enteras', 3, 1, 9), opNum('dec', 'Decimales', 0, 0, 3), opChk('negativos', 'Incluir números negativos', false)],
  gen(r, o) {
    const gen = () => { let v = r.ent(0, 10 ** o.cifras - 1) + (o.dec ? r.ent(0, 10 ** o.dec - 1) / 10 ** o.dec : 0); if (o.negativos && r() < 0.5) v = -v; return +v.toFixed(o.dec); };
    let a = gen(), b = r() < 0.15 ? a : gen();
    if (r() < 0.4 && a !== b && !o.negativos) b = +(Math.abs(a) + (r() < 0.5 ? 1 : -1) * 10 ** r.ent(0, Math.max(0, o.cifras - 1)) / (o.dec ? 10 ** r.ent(0, o.dec) : 1)).toFixed(o.dec);
    if (b < 0 && !o.negativos) b = a;
    const s = a < b ? '<' : a > b ? '>' : '=';
    const f = (x) => num(x, o.dec || undefined);
    return { p: `${f(a)} ${hueco(1.5)} ${f(b)}`, s: `${f(a)} ${sol(s)} ${f(b)}`, t: s };
  },
});

ejercicio({
  id: 'ordenar', grupo: 'Números', nombre: 'Ordenar números', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Ordena los números.', cantidad: 6, columnas: 1,
  opciones: [opNum('cuantos', 'Números en cada serie', 5, 3, 8), opNum('cifras', 'Cifras enteras', 3, 1, 9), opNum('dec', 'Decimales', 0, 0, 3), opSel('orden', 'Orden', 'asc', [['asc', 'De menor a mayor (<)'], ['desc', 'De mayor a menor (>)']])],
  gen(r, o) {
    const set = new Set();
    const base = r.cifras(o.cifras);
    while (set.size < o.cuantos) {
      const v = o.cifras > 1 && r() < 0.6 ? base + r.ent(-(10 ** (o.cifras - 1)) + 1, 10 ** (o.cifras - 1) - 1) : r.cifras(o.cifras);
      set.add(+(Math.max(0, v) + (o.dec ? r.ent(0, 10 ** o.dec - 1) / 10 ** o.dec : 0)).toFixed(o.dec));
    }
    const ns = [...set], f = (x) => num(x, o.dec ? undefined : 0);
    const ord = ns.slice().sort((a, b) => (o.orden === 'asc' ? a - b : b - a));
    const sig = o.orden === 'asc' ? ' &lt; ' : ' &gt; ';
    return { p: `<b>${ns.map(f).join(' &nbsp;·&nbsp; ')}</b><br>${Array(o.cuantos).fill(hueco(3.5)).join(sig)}`, s: `<b>${ns.map(f).join(' &nbsp;·&nbsp; ')}</b><br>${sol(ord.map(f).join(sig))}` };
  },
});

ejercicio({
  id: 'anterior-posterior', grupo: 'Números', nombre: 'Anterior, posterior y entre', cursos: [1, 2, 3],
  enunciado: 'Escribe el número anterior y el posterior.', cantidad: 12, columnas: 3,
  opciones: [opNum('max', 'Números hasta', 100, 10, 1000000), opNum('salto', 'Saltos de', 1, 1, 1000)],
  gen(r, o) {
    const n = r.ent(o.salto, o.max - o.salto);
    return { p: `${hueco(2.5)} , <b>${num(n)}</b> , ${hueco(2.5)}`, s: `${sol(num(n - o.salto))} , <b>${num(n)}</b> , ${sol(num(n + o.salto))}` };
  },
});

ejercicio({
  id: 'series', grupo: 'Números', nombre: 'Series numéricas', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Completa las series.', cantidad: 6, columnas: 1,
  opciones: [opNum('pasoMin', 'Salto mínimo', 2, 1, 1000), opNum('pasoMax', 'Salto máximo', 10, 1, 1000), opNum('max', 'Empezar hasta el', 100, 0, 100000),
    opSel('sentido', 'Sentido', 'mezcla', [['asc', 'Ascendente'], ['desc', 'Descendente'], ['mezcla', 'Mezcla']]), opChk('decimales', 'Saltos decimales (0,1 · 0,5…)', false)],
  gen(r, o) {
    let paso = r.ent(o.pasoMin, Math.max(o.pasoMin, o.pasoMax));
    if (o.decimales) paso = r.elige([0.1, 0.2, 0.25, 0.5, 1.5, 0.01, 0.05]);
    const baja = o.sentido === 'desc' || (o.sentido === 'mezcla' && r() < 0.5);
    let ini = r.ent(0, o.max); if (baja) ini += paso * 8;
    const vals = Array.from({ length: 8 }, (_, i) => +(ini + (baja ? -1 : 1) * paso * i).toFixed(2));
    const ocultos = new Set(r.baraja([2, 3, 4, 5, 6, 7]).slice(0, 4));
    return { p: vals.map((v, i) => (ocultos.has(i) ? hueco(3) : num(v))).join(' , '), s: vals.map((v, i) => (ocultos.has(i) ? sol(num(v)) : num(v))).join(' , ') + ` &nbsp; <i>(${baja ? '−' : '+'}${num(paso)})</i>` };
  },
});

ejercicio({
  id: 'redondeo', grupo: 'Números', nombre: 'Aproximar y redondear', cursos: [3, 4, 5, 6],
  enunciado: 'Redondea cada número.', cantidad: 12, columnas: 2,
  opciones: [opSel('a', 'Redondear a la', 'decena', [['decena', 'decena'], ['centena', 'centena'], ['millar', 'unidad de millar'], ['unidad', 'unidad (decimales)'], ['decima', 'décima'], ['centesima', 'centésima'], ['mezcla', 'Mezcla']]), opNum('cifras', 'Cifras enteras', 4, 1, 7)],
  gen(r, o) {
    const nombres = { decena: ['decena', 10], centena: ['centena', 100], millar: ['unidad de millar', 1000], unidad: ['unidad', 1], decima: ['décima', 0.1], centesima: ['centésima', 0.01] };
    const clave = o.a === 'mezcla' ? r.elige(Object.keys(nombres).filter((k) => nombres[k][1] < 10 ** o.cifras)) : o.a;
    const [nom, u] = nombres[clave];
    const dec = u < 1 ? (u === 0.1 ? 2 : 3) : u === 1 ? 2 : 0;
    const v = +(r.ent(10 ** (o.cifras - 1), 10 ** o.cifras - 1) + (dec ? r.ent(1, 10 ** dec - 1) / 10 ** dec : 0)).toFixed(dec);
    const res = +(Math.round(v / u) * u).toFixed(u < 1 ? -Math.log10(u) : 0);
    return { p: `${num(v)} → a la ${nom}: ${hueco(4)}`, s: `${num(v)} → a la ${nom}: ${sol(num(res))}`, t: num(res) };
  },
});

ejercicio({
  id: 'romanos', grupo: 'Números', nombre: 'Números romanos', cursos: [3, 4, 5, 6],
  enunciado: 'Escribe en números romanos o en cifras.', cantidad: 12, columnas: 3,
  opciones: [opNum('max', 'Números hasta', 100, 5, 3999), opSel('sentido', 'Pasar', 'mezcla', [['aRomano', 'De cifras a romanos'], ['aDecimal', 'De romanos a cifras'], ['mezcla', 'Mezcla']])],
  gen(r, o) {
    const n = r.ent(1, o.max), rom = aRomano(n);
    const aRom = o.sentido === 'aRomano' || (o.sentido === 'mezcla' && r() < 0.5);
    return aRom ? { p: `${n} = ${hueco(4)}`, s: `${n} = ${sol(rom)}`, t: rom } : { p: `${rom} = ${hueco(3)}`, s: `${rom} = ${sol(n)}`, t: String(n) };
  },
});

ejercicio({
  id: 'letra', grupo: 'Números', nombre: 'Números en letra', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Escribe cómo se leen o escribe el número en cifras.', cantidad: 8, columnas: 1,
  opciones: [opNum('cifras', 'Cifras', 3, 1, 9), opSel('sentido', 'Pasar', 'aLetra', [['aLetra', 'De cifras a letra'], ['aCifras', 'De letra a cifras'], ['mezcla', 'Mezcla']])],
  gen(r, o) {
    const n = r.cifras(o.cifras), l = enLetra(n);
    const aL = o.sentido === 'aLetra' || (o.sentido === 'mezcla' && r() < 0.5);
    return aL ? { p: `<b>${num(n)}</b>: <span class="linea-larga"></span>`, s: `<b>${num(n)}</b>: ${sol(l)}` } : { p: `${l}: ${hueco(5)}`, s: `${l}: ${sol(num(n))}`, t: num(n) };
  },
});

ejercicio({
  id: 'multiplos-divisores', grupo: 'Números', nombre: 'Múltiplos y divisores', cursos: [4, 5, 6],
  enunciado: 'Responde.', cantidad: 8, columnas: 2,
  opciones: [opSel('modo', 'Tipo', 'mezcla', [['multiplos', 'Escribe 5 múltiplos'], ['divisores', 'Escribe todos los divisores'], ['es', '¿Es múltiplo de…?'], ['criterios', 'Criterios de divisibilidad (2, 3, 5, 10)'], ['mezcla', 'Mezcla']]), opNum('max', 'Números hasta', 60, 10, 1000)],
  gen(r, o) {
    const modo = o.modo === 'mezcla' ? r.elige(['multiplos', 'divisores', 'es', 'criterios']) : o.modo;
    if (modo === 'multiplos') { const n = r.ent(2, 15); return { p: `Cinco múltiplos de ${n}: ${hueco(12)}`, s: `Múltiplos de ${n}: ${sol([1, 2, 3, 4, 5].map((k) => n * k).join(', '))}` }; }
    if (modo === 'divisores') { const n = r.ent(6, Math.min(o.max, 100)); return { p: `Divisores de ${n}: ${hueco(12)}`, s: `Divisores de ${n}: ${sol(divisores(n).join(', '))}` }; }
    if (modo === 'es') { const b = r.ent(2, 12), a = r() < 0.5 ? b * r.ent(2, Math.max(2, Math.floor(o.max / b))) : r.ent(b + 1, o.max); const si = a % b === 0; return { p: `¿Es ${a} múltiplo de ${b}? ${hueco(2)}`, s: `¿Es ${a} múltiplo de ${b}? ${sol(si ? 'Sí' : 'No')}`, t: si ? 'Sí' : 'No' }; }
    const n = r.ent(10, Math.max(20, o.max * 10));
    const fila = (s) => [2, 3, 5, 10].map((d) => `${d}: ${s ? sol(n % d === 0 ? 'sí' : 'no') : hueco(1.5)}`).join(' &nbsp; ');
    return { p: `¿${num(n)} es divisible entre…? ${fila(false)}`, s: `${num(n)}: ${fila(true)}` };
  },
});

ejercicio({
  id: 'primos', grupo: 'Números', nombre: 'Primos y compuestos', cursos: [5, 6],
  enunciado: 'Escribe P si el número es primo y C si es compuesto.', cantidad: 20, columnas: 5,
  opciones: [opNum('max', 'Números hasta', 100, 10, 500), opChk('factorizar', 'Descomponer en factores primos los compuestos', false)],
  gen(r, o) {
    const n = r.ent(2, o.max), p = esPrimo(n);
    if (o.factorizar && !p) {
      const f = []; let m = n; for (let d = 2; m > 1; d++) while (m % d === 0) { f.push(d); m /= d; }
      return { p: `${n} = ${hueco(6)}`, s: `${n} = ${sol(f.join(' × '))}` };
    }
    return { p: `${n} ${hueco(1.5)}`, s: `${n} ${sol(p ? 'P' : 'C')}`, t: p ? 'P' : 'C' };
  },
});

ejercicio({
  id: 'mcd-mcm', grupo: 'Números', nombre: 'm.c.d. y m.c.m.', cursos: [5, 6],
  enunciado: 'Calcula el máximo común divisor y el mínimo común múltiplo.', cantidad: 6, columnas: 2,
  opciones: [opNum('max', 'Números hasta', 60, 6, 500), opSel('que', 'Calcular', 'ambos', [['ambos', 'Los dos'], ['mcd', 'Solo m.c.d.'], ['mcm', 'Solo m.c.m.']])],
  gen(r, o) {
    let a, b; do { a = r.ent(4, o.max); b = r.ent(4, o.max); } while (a === b || mcd(a, b) === 1 && r() < 0.7);
    const p = [], s = [];
    if (o.que !== 'mcm') { p.push(`m.c.d.(${a}, ${b}) = ${hueco(3)}`); s.push(`m.c.d.(${a}, ${b}) = ${sol(mcd(a, b))}`); }
    if (o.que !== 'mcd') { p.push(`m.c.m.(${a}, ${b}) = ${hueco(3)}`); s.push(`m.c.m.(${a}, ${b}) = ${sol(mcm(a, b))}`); }
    return { p: p.join('<br>') + '<div class="espacio" style="height:4em"></div>', s: s.join('<br>') };
  },
});

ejercicio({
  id: 'potencias', grupo: 'Números', nombre: 'Potencias y raíces cuadradas', cursos: [5, 6],
  enunciado: 'Calcula.', cantidad: 15, columnas: 3,
  opciones: [opSel('modo', 'Tipo', 'mezcla', [['valor', 'Valor de la potencia'], ['producto', 'Escribir como producto'], ['raiz', 'Raíz cuadrada exacta'], ['diez', 'Potencias de 10'], ['mezcla', 'Mezcla']])],
  gen(r, o) {
    const modo = o.modo === 'mezcla' ? r.elige(['valor', 'producto', 'raiz', 'diez']) : o.modo;
    if (modo === 'raiz') { const k = r.ent(1, 15); return { p: `√${k * k} = ${hueco(2)}`, s: `√${k * k} = ${sol(k)}`, t: String(k) }; }
    if (modo === 'diez') { const e = r.ent(1, 7); return { p: `10<sup>${e}</sup> = ${hueco(5)}`, s: `10<sup>${e}</sup> = ${sol(num(10 ** e))}`, t: num(10 ** e) }; }
    const b = r.ent(2, 10), e = r.ent(2, b > 5 ? 3 : 4);
    if (modo === 'producto') return { p: `${b}<sup>${e}</sup> = ${hueco(6)}`, s: `${b}<sup>${e}</sup> = ${sol(Array(e).fill(b).join(' × ') + ' = ' + num(b ** e))}` };
    return { p: `${b}<sup>${e}</sup> = ${hueco(3)}`, s: `${b}<sup>${e}</sup> = ${sol(num(b ** e))}`, t: num(b ** e) };
  },
});

ejercicio({
  id: 'enteros', grupo: 'Números', nombre: 'Números enteros: sumas y restas', cursos: [6],
  enunciado: 'Calcula.', cantidad: 15, columnas: 3,
  opciones: [opNum('max', 'Números hasta', 10, 5, 100)],
  gen(r, o) {
    const a = r.ent(-o.max, o.max), b = r.ent(-o.max, o.max), op = r.elige(['+', '−']);
    const f = (x) => `(${x < 0 ? '−' : '+'}${Math.abs(x)})`;
    const v = op === '+' ? a + b : a - b;
    return { p: `${f(a)} ${op} ${f(b)} = ${hueco(2.5)}`, s: `${f(a)} ${op} ${f(b)} = ${sol(num(v))}`, t: num(v) };
  },
});

ejercicio({
  id: 'estadistica', grupo: 'Números', nombre: 'Media, mediana, moda y rango', cursos: [5, 6],
  enunciado: 'Calcula con cada grupo de datos.', cantidad: 4, columnas: 2,
  opciones: [opNum('cuantos', 'Datos por grupo', 7, 3, 12), opNum('max', 'Datos hasta', 20, 5, 100)],
  gen(r, o) {
    // media entera y una sola moda
    const modas = (d) => { const f = {}; d.forEach((x) => (f[x] = (f[x] || 0) + 1)); const m = Math.max(...Object.values(f)); return Object.keys(f).filter((k) => f[k] === m).length; };
    let d;
    do { d = Array.from({ length: o.cuantos }, () => r.ent(1, o.max)); d[r.ent(1, o.cuantos - 1)] = d[0]; } while (d.reduce((a, b) => a + b, 0) % o.cuantos !== 0 || modas(d) !== 1);
    const ord = d.slice().sort((a, b) => a - b);
    const media = d.reduce((a, b) => a + b, 0) / d.length;
    const mediana = ord.length % 2 ? ord[(ord.length - 1) / 2] : (ord[ord.length / 2 - 1] + ord[ord.length / 2]) / 2;
    const frec = {}; d.forEach((x) => (frec[x] = (frec[x] || 0) + 1));
    const max = Math.max(...Object.values(frec));
    const moda = Object.keys(frec).filter((k) => frec[k] === max).join(' y ');
    const datos = `<b>${d.join(', ')}</b>`;
    return { p: `${datos}<br>Media: ${hueco(2)} Mediana: ${hueco(2)}<br>Moda: ${hueco(2)} Rango: ${hueco(2)}`,
      s: `${datos}<br>Media: ${sol(num(media))} · Mediana: ${sol(num(mediana))}<br>Moda: ${sol(moda)} · Rango: ${sol(ord[ord.length - 1] - ord[0])}` };
  },
});

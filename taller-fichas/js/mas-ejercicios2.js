// Catálogo de ejercicios (parte 3): preguntas propias, texto libre, primeros cursos, gráficos y medida.
'use strict';

const opTxt = (id, etiqueta, def) => ({ id, etiqueta, tipo: 'txt', def });
const lineasDe = (txt) => String(txt || '').split('\n').map((l) => l.trim()).filter(Boolean);

// ---------- Del docente ----------
ejercicio({
  id: 'preguntas-propias', grupo: 'Del docente', nombre: 'Preguntas propias', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Responde.', cantidad: 4, columnas: 1,
  // una pregunta por línea; la respuesta va detrás de "=" o de "|"
  cantidadFija: (o) => lineasDe(o.texto).length || 1,
  opciones: [opTxt('texto', 'Una pregunta por línea. Si quieres soluciones, escribe la respuesta detrás de | (ejemplo: ¿Cuántos lados tiene un hexágono? | 6)',
    '¿Cuántos lados tiene un hexágono? | 6\n¿Cuántos minutos tiene una hora? | 60\nEscribe el número que va después de 99. | 100\n¿Cuánto es la mitad de 50? | 25'),
  opSel('respuesta', 'Espacio para responder', 'linea', [['linea', 'Una línea'], ['dos', 'Dos líneas'], ['caja', 'Recuadro grande'], ['nada', 'Sin espacio']]),
  opChk('barajar', 'Cambiar el orden con cada código', false)],
  gen(r, o, k) {
    let lineas = lineasDe(o.texto);
    if (!lineas.length) return { p: '<i>Escribe tus preguntas en el panel.</i>', s: '' };
    if (o.barajar) lineas = r.baraja(lineas); // misma semilla => mismo orden para todas las llamadas
    const [preg, resp = ''] = lineas[k % lineas.length].split('|').map((x) => x.trim());
    const espacio = { linea: '<div class="linea"></div>', dos: '<div class="linea"></div><div class="linea"></div>', caja: '<div class="caja-respuesta"></div>', nada: '' }[o.respuesta];
    return { p: `${esc(preg)}<div class="lineas">${espacio}</div>`, s: `${esc(preg)}<br>${resp ? sol(esc(resp)) : '<i>(sin respuesta escrita)</i>'}`, t: resp ? esc(resp) : null };
  },
});

ejercicio({
  id: 'texto-libre', grupo: 'Del docente', nombre: 'Texto o instrucciones', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Lee con atención.', cantidad: 1, columnas: 1, sinNumero: true, cantidadFija: () => 1,
  opciones: [opTxt('texto', 'Texto que aparecerá en la ficha', 'Recuerda: primero resolvemos los paréntesis, después las multiplicaciones y divisiones, y por último las sumas y restas.'),
    opChk('recuadro', 'Dentro de un recuadro', true), opChk('enSoluciones', 'Mostrar también en la hoja de soluciones', false)],
  gen(r, o) {
    const html = lineasDe(o.texto).map((l) => `<p>${esc(l)}</p>`).join('');
    const bloque = `<div class="texto-libre${o.recuadro ? ' con-recuadro' : ''}">${html}</div>`;
    return { p: bloque, s: o.enSoluciones ? bloque : '' };
  },
});

// ---------- Primeros cursos ----------
const FORMAS = {
  circulo: (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#f5c542" stroke="#333" stroke-width="1.5"/>`,
  cuadrado: (x, y) => `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" fill="#7fb8e8" stroke="#333" stroke-width="1.5"/>`,
  triangulo: (x, y) => `<polygon points="${x},${y - 10} ${x + 10},${y + 8} ${x - 10},${y + 8}" fill="#8fd18f" stroke="#333" stroke-width="1.5"/>`,
  estrella: (x, y) => `<polygon points="${[...Array(10)].map((_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? 4.5 : 11; return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}" fill="#f29a9a" stroke="#333" stroke-width="1.3"/>`,
};
function svgObjetos(r, n, forma, cols = 5, filas = 4) {
  const celdas = r.baraja([...Array(cols * filas).keys()]).slice(0, n);
  const f = FORMAS[forma];
  return `<svg class="dib" viewBox="0 0 ${cols * 28} ${filas * 28}" width="${cols * 28}" height="${filas * 28}"><rect x="1" y="1" width="${cols * 28 - 2}" height="${filas * 28 - 2}" rx="6" fill="#fff" stroke="#999"/>` +
    celdas.map((c) => f(14 + (c % cols) * 28 + r.ent(-3, 3), 14 + Math.floor(c / cols) * 28 + r.ent(-3, 3))).join('') + '</svg>';
}

ejercicio({
  id: 'contar', grupo: 'Números', nombre: 'Contar objetos', cursos: [1, 2],
  enunciado: 'Cuenta y escribe cuántos hay.', cantidad: 6, columnas: 3,
  opciones: [opNum('max', 'Hasta', 10, 3, 20), opChk('letra', 'Escribir también el número en letra', false)],
  gen(r, o) {
    const n = r.ent(1, o.max), forma = r.elige(Object.keys(FORMAS));
    const dib = svgObjetos(r, n, forma, 5, Math.ceil(Math.max(o.max, 10) / 5));
    const extra = o.letra ? (s) => `<br>${s ? sol(enLetra(n)) : '<span class="linea-larga corta"></span>'}` : () => '';
    return { p: `${dib}<br>${hueco(2)}${extra(false)}`, s: `${dib}<br>${sol(n)}${extra(true)}`, t: String(n) };
  },
});

function svgPuntos(n, tachados = 0) {
  const cols = 5, filas = Math.max(1, Math.ceil(n / cols));
  let s = `<svg class="dib" viewBox="0 0 ${cols * 16 + 6} ${filas * 16 + 6}" width="${cols * 16 + 6}" height="${filas * 16 + 6}"><rect x="1" y="1" width="${cols * 16 + 4}" height="${filas * 16 + 4}" rx="4" fill="#fff" stroke="#999"/>`;
  for (let i = 0; i < n; i++) {
    const x = 11 + (i % cols) * 16, y = 11 + Math.floor(i / cols) * 16;
    s += `<circle cx="${x}" cy="${y}" r="5.5" fill="#f5c542" stroke="#333" stroke-width="1.2"/>`;
    if (i >= n - tachados) s += `<line x1="${x - 7}" y1="${y + 7}" x2="${x + 7}" y2="${y - 7}" stroke="#c33" stroke-width="2"/>`;
  }
  return s + '</svg>';
}
ejercicio({
  id: 'sumas-dibujos', grupo: 'Operaciones', nombre: 'Sumas y restas con dibujos', cursos: [1, 2],
  enunciado: 'Cuenta y completa.', cantidad: 6, columnas: 2,
  opciones: [opSel('op', 'Operación', '+', [['+', 'Sumas'], ['−', 'Restas (se tachan)'], ['+−', 'Mezcla']]), opNum('max', 'Resultado hasta', 10, 4, 20)],
  gen(r, o) {
    const op = o.op === '+−' ? r.elige(['+', '−']) : o.op;
    if (op === '+') {
      const a = r.ent(1, o.max - 1), b = r.ent(1, o.max - a);
      return { p: `${svgPuntos(a)} + ${svgPuntos(b)}<br>${hueco(1.5)} + ${hueco(1.5)} = ${hueco(1.5)}`, s: `${svgPuntos(a)} + ${svgPuntos(b)}<br>${sol(`${a} + ${b} = ${a + b}`)}`, t: String(a + b) };
    }
    const a = r.ent(2, o.max), b = r.ent(1, a - 1);
    return { p: `${svgPuntos(a, b)}<br>${hueco(1.5)} − ${hueco(1.5)} = ${hueco(1.5)}`, s: `${svgPuntos(a, b)}<br>${sol(`${a} − ${b} = ${a - b}`)}`, t: String(a - b) };
  },
});

ejercicio({
  id: 'tabla-doble', grupo: 'Operaciones', nombre: 'Tablas de doble entrada (sumar o multiplicar)', cursos: [1, 2, 3, 4],
  enunciado: 'Completa la tabla.', cantidad: 1, columnas: 1,
  opciones: [opSel('op', 'Operación', '×', [['+', 'Sumar'], ['×', 'Multiplicar']]), opNum('filas', 'Filas', 5, 2, 8), opNum('cols', 'Columnas', 5, 2, 8),
    opNum('max', 'Números de la cabecera hasta', 10, 2, 100), opNum('huecos', '% de casillas vacías', 100, 20, 100)],
  gen(r, o) {
    const fila = r.baraja([...Array(o.max).keys()].map((x) => x + 1)).slice(0, o.filas), col = r.baraja([...Array(o.max).keys()].map((x) => x + 1)).slice(0, o.cols);
    const f = o.op === '+' ? (a, b) => a + b : (a, b) => a * b;
    const tabla = (s) => `<table class="rejilla doble"><tr><th>${o.op}</th>${col.map((c) => `<th>${c}</th>`).join('')}</tr>` +
      fila.map((a, i) => `<tr><th>${a}</th>${col.map((b, j) => { const vacia = crearAzar(i * 31 + j * 7 + a * b)() * 100 < o.huecos; return `<td>${vacia ? (s ? sol(f(a, b)) : '') : f(a, b)}</td>`; }).join('')}</tr>`).join('') + '</table>';
    return { p: tabla(false), s: tabla(true) };
  },
});

const REGLAS = [['+', (x, k) => x + k], ['−', (x, k) => x - k], ['×', (x, k) => x * k], ['÷', (x, k) => x / k]];
ejercicio({
  id: 'maquina', grupo: 'Operaciones', nombre: 'Máquinas de números (entrada y salida)', cursos: [1, 2, 3, 4, 5],
  enunciado: 'Completa la tabla de la máquina.', cantidad: 4, columnas: 2,
  opciones: [opSel('ops', 'Reglas', '+−', [['+−', 'Sumar y restar'], ['×÷', 'Multiplicar y dividir'], ['todas', 'Todas']]), opNum('max', 'Números hasta', 20, 5, 1000), opChk('regla', 'A veces hay que descubrir la regla', true)],
  gen(r, o) {
    const lista = REGLAS.filter(([s]) => o.ops === 'todas' || o.ops.includes(s));
    const [sig, f] = r.elige(lista);
    const k = sig === '×' || sig === '÷' ? r.ent(2, 10) : r.ent(1, Math.max(2, Math.round(o.max / 4)));
    const entradas = r.baraja([...Array(o.max).keys()].map((x) => x + 1)).slice(0, 5).map((x) => (sig === '÷' ? x * k : sig === '−' ? x + k : x));
    const ocultaRegla = o.regla && r() < 0.4;
    const ocultas = new Set(r.baraja([0, 1, 2, 3, 4]).slice(0, ocultaRegla ? 2 : 3));
    const cab = (s) => `<div class="regla">Regla: ${ocultaRegla && !s ? hueco(2.5) : ocultaRegla ? sol(sig + ' ' + k) : `<b>${sig} ${k}</b>`}</div>`;
    const tabla = (s) => `<table class="rejilla maquina"><tr><th>Entra</th>${entradas.map((x) => `<td>${x}</td>`).join('')}</tr><tr><th>Sale</th>${entradas.map((x, i) => `<td>${ocultas.has(i) ? (s ? sol(f(x, k)) : '') : f(x, k)}</td>`).join('')}</tr></table>`;
    return { p: cab(false) + tabla(false), s: cab(true) + tabla(true) };
  },
});

// ---------- Gráficos ----------
const TEMAS_GRAFICO = [
  ['Fruta favorita de la clase', ['Manzana', 'Plátano', 'Naranja', 'Fresa', 'Uva'], 'alumnos'],
  ['Libros leídos este trimestre', ['Ana', 'Luis', 'Marta', 'Pablo', 'Rocío'], 'libros'],
  ['Deporte preferido', ['Fútbol', 'Baloncesto', 'Natación', 'Tenis', 'Atletismo'], 'alumnos'],
  ['Mascotas en casa', ['Perro', 'Gato', 'Pez', 'Pájaro', 'Tortuga'], 'familias'],
  ['Días de lluvia', ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo'], 'días'],
];
ejercicio({
  id: 'grafico-barras', grupo: 'Números', nombre: 'Gráficos de barras', cursos: [2, 3, 4, 5, 6],
  enunciado: 'Observa el gráfico y responde.', cantidad: 1, columnas: 1,
  opciones: [opNum('categorias', 'Barras', 5, 3, 5), opSel('escala', 'Cada línea vale', '1', [['1', '1'], ['2', '2'], ['5', '5'], ['10', '10']]), opChk('dibujar', 'Al revés: dibujar el gráfico a partir de la tabla', false)],
  gen(r, o) {
    const [titulo, cats0, unidad] = r.elige(TEMAS_GRAFICO), cats = cats0.slice(0, o.categorias), esc_ = Number(o.escala);
    let vals; do { vals = cats.map(() => r.ent(1, 10) * esc_); } while (new Set(vals).size < vals.length);
    const max = 10 * esc_, H = 160, W = 60 + cats.length * 60;
    const grafico = (barras) => {
      let s = `<svg class="dib" viewBox="0 0 ${W} ${H + 50}" width="${W}" height="${H + 50}"><text x="${W / 2}" y="12" font-size="12" font-weight="bold" text-anchor="middle" font-family="Arial">${titulo}</text>`;
      for (let i = 0; i <= 10; i++) { const y = 20 + H - i * H / 10; s += `<line x1="40" y1="${y}" x2="${W - 5}" y2="${y}" stroke="#ccc" stroke-width="0.8"/><text x="35" y="${y + 4}" font-size="10" text-anchor="end" font-family="Arial">${i * esc_}</text>`; }
      cats.forEach((c, i) => {
        const x = 55 + i * 60, h = vals[i] / max * H;
        if (barras) s += `<rect x="${x}" y="${20 + H - h}" width="34" height="${h}" fill="#7fb8e8" stroke="#1a4d80" stroke-width="1.5"/>`;
        s += `<text x="${x + 17}" y="${H + 36}" font-size="11" text-anchor="middle" font-family="Arial">${c}</text>`;
      });
      return s + `<line x1="40" y1="20" x2="40" y2="${H + 20}" stroke="#222" stroke-width="1.5"/><line x1="40" y1="${H + 20}" x2="${W - 5}" y2="${H + 20}" stroke="#222" stroke-width="1.5"/></svg>`;
    };
    if (o.dibujar) {
      const tabla = `<table class="rejilla datos"><tr>${cats.map((c) => `<th>${c}</th>`).join('')}</tr><tr>${vals.map((v) => `<td>${v}</td>`).join('')}</tr></table>`;
      return { p: tabla + grafico(false), s: tabla + grafico(true) };
    }
    const iMax = vals.indexOf(Math.max(...vals)), iMin = vals.indexOf(Math.min(...vals));
    let a = r.ent(0, cats.length - 1), b; do { b = r.ent(0, cats.length - 1); } while (b === a);
    if (vals[a] < vals[b]) [a, b] = [b, a];
    const total = vals.reduce((x, y) => x + y, 0);
    const preguntas = [
      [`¿Qué tiene el valor más alto?`, cats[iMax]], [`¿Y el más bajo?`, cats[iMin]],
      [`¿Cuántos ${unidad} corresponden a ${cats[a]}?`, vals[a]], [`¿Cuántos más tiene ${cats[a]} que ${cats[b]}?`, vals[a] - vals[b]], [`¿Cuántos ${unidad} hay en total?`, total],
    ];
    const lista = (s) => `<ol class="preguntas">${preguntas.map(([q, v]) => `<li>${q} ${s ? sol(v) : hueco(4)}</li>`).join('')}</ol>`;
    return { p: `<div class="coord-bloque">${grafico(true)}${lista(false)}</div>`, s: `<div class="coord-bloque">${grafico(true)}${lista(true)}</div>` };
  },
});

// ---------- Medida ----------
function svgTermometro(t, min, max, conLiquido = true) {
  const H = 200, y = (v) => 15 + (max - v) / (max - min) * H;
  let s = `<svg class="dib" viewBox="0 0 70 ${H + 50}" width="70" height="${H + 50}"><rect x="28" y="8" width="14" height="${H + 14}" rx="7" fill="#fff" stroke="#333" stroke-width="1.5"/><circle cx="35" cy="${H + 32}" r="13" fill="${conLiquido ? '#e05555' : '#fff'}" stroke="#333" stroke-width="1.5"/>`;
  for (let v = min; v <= max; v++) {
    const largo = v % 10 === 0 ? 10 : v % 5 === 0 ? 7 : 4;
    s += `<line x1="42" y1="${y(v)}" x2="${42 + largo}" y2="${y(v)}" stroke="#333" stroke-width="${v % 5 ? 0.6 : 1}"/>`;
    if (v % 10 === 0) s += `<text x="55" y="${y(v) + 3.5}" font-size="10" font-family="Arial">${num(v)}</text>`;
  }
  if (conLiquido) s += `<rect x="31.5" y="${y(t)}" width="7" height="${H + 22 - y(t)}" fill="#e05555"/>`;
  return s + '</svg>';
}
ejercicio({
  id: 'termometro', grupo: 'Medida y tiempo', nombre: 'Leer termómetros', cursos: [2, 3, 4, 5, 6],
  enunciado: '¿Qué temperatura marca cada termómetro?', cantidad: 5, columnas: 5,
  opciones: [opChk('negativos', 'Incluir temperaturas bajo cero', false), opSel('modo', 'Tipo', 'leer', [['leer', 'Leer la temperatura'], ['colorear', 'Colorear la temperatura']])],
  gen(r, o) {
    const min = o.negativos ? -20 : 0, max = 40, t = r.ent(min, max);
    if (o.modo === 'colorear') return { p: `<b>${num(t)} °C</b><br>${svgTermometro(t, min, max, false)}`, s: `<b>${num(t)} °C</b><br>${svgTermometro(t, min, max)}` };
    return { p: `${svgTermometro(t, min, max)}<br>${hueco(2)} °C`, s: `${svgTermometro(t, min, max)}<br>${sol(num(t) + ' °C')}`, t: num(t) + ' °C' };
  },
});

ejercicio({
  id: 'medir', grupo: 'Medida y tiempo', nombre: 'Medir con la regla', cursos: [1, 2, 3, 4],
  enunciado: 'Mide cada línea con tu regla. (Imprime al 100 %, sin ajustar a la página.)', cantidad: 6, columnas: 1,
  opciones: [opSel('precision', 'Medidas', 'cm', [['cm', 'Centímetros enteros'], ['mm', 'Centímetros y milímetros']]), opNum('max', 'Longitud máxima (cm)', 12, 3, 16)],
  gen(r, o) {
    const mm = o.precision === 'cm' ? r.ent(2, o.max) * 10 : r.ent(15, o.max * 10);
    const cm = Math.floor(mm / 10), resto = mm % 10;
    // el dibujo usa milímetros reales para que la medida coincida al imprimir al 100 %
    const linea = `<svg class="dib" viewBox="0 0 ${mm + 4} 6" width="${mm + 4}mm" height="6mm"><line x1="2" y1="3" x2="${mm + 2}" y2="3" stroke="#222" stroke-width="0.7"/><line x1="2" y1="1" x2="2" y2="5" stroke="#222" stroke-width="0.5"/><line x1="${mm + 2}" y1="1" x2="${mm + 2}" y2="5" stroke="#222" stroke-width="0.5"/></svg>`;
    const txt = resto ? `${cm} cm ${resto} mm` : `${cm} cm`;
    return { p: `${linea} ${hueco(4)}`, s: `${linea} ${sol(txt)}`, t: txt };
  },
});

// ---------- Geometría ----------
const NOMBRES_POLIGONOS = { 3: 'triángulo', 4: 'cuadrilátero', 5: 'pentágono', 6: 'hexágono', 7: 'heptágono', 8: 'octógono', 9: 'eneágono', 10: 'decágono' };
ejercicio({
  id: 'poligonos', grupo: 'Geometría', nombre: 'Polígonos', cursos: [2, 3, 4, 5, 6],
  enunciado: 'Escribe el nombre del polígono y cuántos lados y vértices tiene.', cantidad: 6, columnas: 3,
  opciones: [opNum('max', 'Lados hasta', 8, 4, 10), opChk('irregulares', 'Incluir polígonos irregulares', true)],
  gen(r, o) {
    const n = r.ent(3, o.max), giro = r() * Math.PI * 2, irr = o.irregulares && r() < 0.5;
    const pts = [...Array(n)].map((_, i) => { const a = giro + i * 2 * Math.PI / n + (irr ? (r() - 0.5) * 0.6 : 0), rr = irr ? 30 + r() * 14 : 40; return `${(50 + rr * Math.cos(a)).toFixed(1)},${(50 + rr * Math.sin(a)).toFixed(1)}`; });
    const dib = `<svg class="dib" viewBox="0 0 100 100" width="95" height="95"><polygon points="${pts.join(' ')}" fill="#e6f0d8" stroke="#2f6b2f" stroke-width="2.2"/></svg>`;
    return { p: `${dib}<br>Nombre: ${hueco(5)}<br>Lados: ${hueco(1.5)} Vértices: ${hueco(1.5)}`, s: `${dib}<br>${sol(NOMBRES_POLIGONOS[n])}<br>Lados: ${sol(n)} · Vértices: ${sol(n)}`, t: NOMBRES_POLIGONOS[n] };
  },
});

// ---------- Probabilidad ----------
const COLORES_BOLAS = [['roja', '#e05555', 'R'], ['azul', '#5b8fd9', 'A'], ['verde', '#5bb85b', 'V'], ['amarilla', '#f2cf4a', 'M']];
ejercicio({
  id: 'probabilidad', grupo: 'Fracciones y porcentajes', nombre: 'Probabilidad con bolas', cursos: [3, 4, 5, 6],
  enunciado: 'Se saca una bola sin mirar. Responde.', cantidad: 4, columnas: 2,
  opciones: [opSel('modo', 'Tipo', 'suceso', [['suceso', 'Seguro, posible o imposible'], ['fraccion', 'Probabilidad en fracción']])],
  gen(r, o) {
    const usados = r.baraja(COLORES_BOLAS).slice(0, r.ent(1, 3));
    const bolas = usados.flatMap((c) => Array(r.ent(1, 4)).fill(c));
    const dib = `<svg class="dib" viewBox="0 0 ${bolas.length * 24 + 8} 34" width="${bolas.length * 24 + 8}" height="34"><rect x="1" y="1" width="${bolas.length * 24 + 6}" height="32" rx="10" fill="#fff" stroke="#999"/>${r.baraja(bolas).map(([, c, l], i) => `<circle cx="${16 + i * 24}" cy="17" r="10" fill="${c}" stroke="#333"/><text x="${16 + i * 24}" y="21" font-size="10" font-weight="bold" text-anchor="middle" font-family="Arial">${l}</text>`).join('')}</svg>`;
    const leyenda = '<small>R roja · A azul · V verde · M amarilla</small>';
    const [nom] = r() < 0.25 ? r.elige(COLORES_BOLAS.filter((c) => !usados.includes(c))) || usados[0] : r.elige(usados);
    const cuantas = bolas.filter(([n]) => n === nom).length;
    if (o.modo === 'fraccion') {
      const [a, b] = simplifica(cuantas, bolas.length);
      return { p: `${dib}<br>${leyenda}<br>Probabilidad de sacar una bola ${nom}: ${hueco(3)}`, s: `${dib}<br>Bola ${nom}: ${sol(cuantas ? fraccion(cuantas, bolas.length) + (a !== cuantas ? ' = ' + fracTxt(a, b) : '') : '0')}` };
    }
    const tipo = cuantas === 0 ? 'imposible' : cuantas === bolas.length ? 'seguro' : 'posible';
    return { p: `${dib}<br>${leyenda}<br>Sacar una bola ${nom} es ${hueco(4)}`, s: `${dib}<br>Bola ${nom}: ${sol(tipo)}`, t: tipo };
  },
});

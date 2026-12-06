// Sexta tanda: patrones, pictogramas, ecuaciones, proporcionalidad y escalas.
'use strict';

// ---------- Patrones (sentido algebraico, 1.º-3.º) ----------
const PIEZAS_PATRON = {
  A: (x) => FORMAS.circulo(x, 15),
  B: (x) => FORMAS.cuadrado(x, 15),
  C: (x) => FORMAS.triangulo(x, 15),
  D: (x) => FORMAS.estrella(x, 15),
  E: (x) => `<circle cx="${x}" cy="15" r="9" fill="#e05555" stroke="#333" stroke-width="1.5"/>`,
  F: (x) => `<rect x="${x - 8}" y="7" width="16" height="16" fill="#b48ad8" stroke="#333" stroke-width="1.5"/>`,
};
const NUCLEOS = { 1: ['AB', 'AAB', 'ABB', 'ABC'], 2: ['AAB', 'ABB', 'ABC', 'AABB', 'ABCC'], 3: ['ABCD', 'AABC', 'ABAC', 'ABCB', 'AABBC'] };
ejercicio({
  id: 'patrones', grupo: 'Números', nombre: 'Patrones de figuras', cursos: [1, 2, 3],
  enunciado: 'Descubre el patrón y dibuja las figuras que faltan.', cantidad: 4, columnas: 1,
  opciones: [opSel('nivel', 'Dificultad', 'ficha', [['ficha', 'Según el curso'], ['1', 'Fácil'], ['2', 'Media'], ['3', 'Difícil']])],
  gen(r, o) {
    const nivel = o.nivel === 'ficha' ? Math.min(3, o._curso || 1) : Number(o.nivel);
    const nucleo = r.elige(NUCLEOS[nivel]);
    const letras = r.baraja(Object.keys(PIEZAS_PATRON)).slice(0, new Set(nucleo).size);
    const mapa = {}; [...new Set(nucleo)].forEach((c, i) => { mapa[c] = letras[i]; });
    const vistos = Math.max(7, nucleo.length * 2 + 1), faltan = 3, total = vistos + faltan;
    const svg = (ver) => {
      let s = `<svg class="dib" viewBox="0 0 ${total * 30 + 4} 32" width="${total * 30 + 4}" height="32">`;
      for (let i = 0; i < total; i++) {
        const x = 17 + i * 30, pieza = PIEZAS_PATRON[mapa[nucleo[i % nucleo.length]]](x);
        if (i < vistos || ver) s += pieza;
        if (i >= vistos) s += `<rect x="${x - 13}" y="2" width="26" height="26" rx="3" fill="none" stroke="#888" stroke-dasharray="3 2"/>`;
      }
      return s + '</svg>';
    };
    return { p: svg(false), s: svg(true) };
  },
});

// ---------- Pictogramas (sentido estocástico, 1.º-4.º) ----------
function svgIcono(x, y, mitad) {
  if (!mitad) return `<circle cx="${x}" cy="${y}" r="8" fill="#f5c542" stroke="#333" stroke-width="1.3"/>`;
  return `<path d="M${x} ${y - 8} A8 8 0 0 0 ${x} ${y + 8} Z" fill="#f5c542" stroke="#333" stroke-width="1.3"/>`;
}
ejercicio({
  id: 'pictograma', grupo: 'Números', nombre: 'Pictogramas', cursos: [1, 2, 3, 4],
  enunciado: 'Observa el pictograma y responde.', cantidad: 1, columnas: 1,
  opciones: [opNum('categorias', 'Filas', 4, 3, 5), opSel('vale', 'Cada dibujo vale', '1', [['1', '1'], ['2', '2'], ['5', '5'], ['10', '10']]), opChk('dibujar', 'Al revés: dibujar el pictograma a partir de la tabla', false)],
  gen(r, o) {
    const [titulo, cats0, unidad] = r.elige(TEMAS_GRAFICO), cats = cats0.slice(0, o.categorias), vale = Number(o.vale);
    const paso = vale % 2 ? vale : vale / 2; // con valores pares se usan medios dibujos
    let vals; do { vals = cats.map(() => r.ent(1, 8 * vale / paso) * paso); } while (new Set(vals).size < vals.length);
    const W = 100 + 8 * 20;
    const fila = (v, i, ver) => {
      let s = `<text x="4" y="${i * 24 + 40}" font-size="11" font-family="Arial">${cats[i]}</text><line x1="0" y1="${i * 24 + 46}" x2="${W}" y2="${i * 24 + 46}" stroke="#ccc"/>`;
      if (ver) for (let k = 0; k * vale < v; k++) s += svgIcono(105 + k * 20, i * 24 + 36, v - k * vale < vale);
      return s;
    };
    const dibujo = (ver) => `<svg class="dib" viewBox="0 0 ${W} ${cats.length * 24 + 52}" width="${W}" height="${cats.length * 24 + 52}"><text x="${W / 2}" y="14" font-size="12" font-weight="bold" text-anchor="middle" font-family="Arial">${titulo}</text>` +
      vals.map((v, i) => fila(v, i, ver)).join('') + `${svgIcono(12, cats.length * 24 + 42)}<text x="24" y="${cats.length * 24 + 46}" font-size="11" font-family="Arial">= ${vale} ${vale === 1 ? unidad.replace(/s$/, '') : unidad}</text></svg>`;
    if (o.dibujar) {
      const tabla = `<table class="rejilla datos"><tr>${cats.map((c) => `<th>${c}</th>`).join('')}</tr><tr>${vals.map((v) => `<td>${v}</td>`).join('')}</tr></table>`;
      return { p: tabla + dibujo(false), s: tabla + dibujo(true) };
    }
    const iMax = vals.indexOf(Math.max(...vals)), iMin = vals.indexOf(Math.min(...vals));
    let a = r.ent(0, cats.length - 1), b; do { b = r.ent(0, cats.length - 1); } while (b === a);
    if (vals[a] < vals[b]) [a, b] = [b, a];
    const preguntas = [[`¿Qué fila tiene más?`, cats[iMax]], [`¿Y cuál tiene menos?`, cats[iMin]], [`¿Cuántos ${unidad} hay en ${cats[a]}?`, vals[a]],
      [`¿Cuántos más hay en ${cats[a]} que en ${cats[b]}?`, vals[a] - vals[b]], [`¿Cuántos ${unidad} hay en total?`, vals.reduce((x, y) => x + y, 0)]];
    const lista = (s) => `<ol class="preguntas">${preguntas.map(([q, v]) => `<li>${q} ${s ? sol(v) : hueco(4)}</li>`).join('')}</ol>`;
    return { p: `<div class="coord-bloque">${dibujo(true)}${lista(false)}</div>`, s: `<div class="coord-bloque">${dibujo(true)}${lista(true)}</div>` };
  },
});

// ---------- Ecuaciones sencillas (5.º-6.º) ----------
ejercicio({
  id: 'ecuaciones', grupo: 'Operaciones', nombre: 'Ecuaciones sencillas', cursos: [4, 5, 6],
  enunciado: 'Calcula el valor de x.', cantidad: 8, columnas: 2,
  opciones: [opSel('pasos', 'Tipo', 'uno', [['uno', 'Un paso (x + 7 = 15, 3x = 21…)'], ['dos', 'Dos pasos (2x + 3 = 11…)'], ['mezcla', 'Mezcla']]), opNum('max', 'Valor máximo de x', 20, 2, 100)],
  gen(r, o) {
    // x es siempre la solución; cada forma se construye a partir de ella
    const x = r.ent(2, o.max), dos = o.pasos === 'dos' || (o.pasos === 'mezcla' && r() < 0.5);
    let e;
    if (dos) {
      const a = r.ent(2, 9), b = r.ent(1, Math.min(20, a * x - 1));
      e = r() < 0.5 ? `${a}x + ${b} = ${num(a * x + b)}` : `${a}x − ${b} = ${num(a * x - b)}`;
    } else {
      const a = r.ent(2, 12), b = r.ent(1, 50), c = r.ent(1, x - 1);
      e = r.elige([`x + ${b} = ${num(x + b)}`, `${num(x + b)} − x = ${b}`, `x − ${c} = ${x - c}`, `${a}x = ${num(a * x)}`, `x : ${a} = ${num(x / a)}`]);
      if (e.startsWith('x :')) { const q = r.ent(2, Math.max(2, Math.floor(o.max / a))); e = `x : ${a} = ${q}`; return { p: `${e} &nbsp; → &nbsp; x = ${hueco(3)}`, s: `${e} &nbsp; → &nbsp; x = ${sol(num(a * q))}`, t: `x = ${num(a * q)}` }; }
    }
    const sx = x;
    return { p: `${e} &nbsp; → &nbsp; x = ${hueco(3)}`, s: `${e} &nbsp; → &nbsp; x = ${sol(num(sx))}`, t: `x = ${num(sx)}` };
  },
});

// ---------- Proporcionalidad (5.º-6.º) ----------
const CONTEXTOS_PROP = [
  ['Kilos de naranjas', 'Precio (€)', 'Si {a} kg de naranjas cuestan {pa} €, ¿cuánto cuestan {b} kg?', '€', true],
  ['Cuadernos', 'Precio (€)', 'Si {a} cuadernos cuestan {pa} €, ¿cuánto cuestan {b} cuadernos?', '€', true],
  ['Horas', 'Kilómetros', 'Un tren recorre {pa} km en {a} horas. A la misma velocidad, ¿cuántos km recorre en {b} horas?', 'km', false],
  ['Paquetes', 'Galletas', 'En {a} paquetes hay {pa} galletas. ¿Cuántas galletas hay en {b} paquetes?', 'galletas', false],
  ['Minutos', 'Litros', 'Un grifo echa {pa} litros en {a} minutos. ¿Cuántos litros echa en {b} minutos?', 'litros', false],
  ['Cajas', 'Botellas', 'En {a} cajas caben {pa} botellas. ¿Cuántas botellas caben en {b} cajas?', 'botellas', false],
];
ejercicio({
  id: 'proporcionalidad', grupo: 'Problemas', nombre: 'Proporcionalidad (tablas y regla de tres)', cursos: [5, 6],
  enunciado: 'Completa y resuelve.', cantidad: 4, columnas: 1,
  opciones: [opSel('modo', 'Ejercicios', 'mezcla', [['tabla', 'Tablas de proporcionalidad'], ['regla', 'Problemas de regla de tres'], ['mezcla', 'Mezcla']])],
  gen(r, o) {
    const [t1, t2, frase, unidad, dinero] = r.elige(CONTEXTOS_PROP);
    const k = dinero ? r.elige([0.5, 1.5, 2, 2.5, 3, 4, 1.25, 0.75]) : r.ent(2, 15);
    const fmt = (n) => dinero ? num(n, 2) : num(n);
    if (o.modo === 'tabla' || (o.modo === 'mezcla' && r() < 0.5)) {
      const xs = r.baraja([1, 2, 3, 4, 5, 6, 8, 10, 12]).slice(0, 5).sort((p, q) => p - q);
      const ocultos = new Set(r.baraja([0, 1, 2, 3, 4]).slice(0, 3));
      const tabla = (ver) => `<table class="rejilla datos"><tr><th>${t1}</th>${xs.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th>${t2}</th>${xs.map((v, i) => `<td>${ocultos.has(i) ? (ver ? sol(fmt(v * k)) : '') : fmt(v * k)}</td>`).join('')}</tr></table>`;
      return { p: tabla(false), s: tabla(true) + `<i>(× ${fmt(k)})</i>` };
    }
    let a, b; do { a = r.ent(2, 9); b = r.ent(2, 12); } while (a === b);
    const txt = frase.replace('{a}', a).replace('{pa}', fmt(a * k)).replace('{b}', b);
    return { p: `${txt}<div class="espacio" style="height:3.2em"></div>Solución: ${hueco(5)} ${unidad}`, s: `${txt}<br>${fmt(a * k)} : ${a} = ${fmt(k)} &nbsp; → &nbsp; ${fmt(k)} × ${b} = ${fmt(b * k)}<br>Solución: ${sol(fmt(b * k))} ${unidad}`, t: `${fmt(b * k)} ${unidad}` };
  },
});

// ---------- Escalas (5.º-6.º) ----------
const ESCALAS = [[100, 'plano'], [200, 'plano'], [500, 'plano'], [1000, 'plano'], [50000, 'mapa'], [100000, 'mapa'], [200000, 'mapa'], [500000, 'mapa']];
ejercicio({
  id: 'escalas', grupo: 'Medida y tiempo', nombre: 'Planos y mapas a escala', cursos: [5, 6],
  enunciado: 'Calcula usando la escala.', cantidad: 6, columnas: 1,
  opciones: [opSel('pide', 'Calcular', 'mezcla', [['real', 'La distancia real'], ['plano', 'La distancia en el plano o mapa'], ['mezcla', 'Mezcla']])],
  gen(r, o) {
    const [esc, tipo] = r.elige(ESCALAS), cm = r.ent(2, 15);
    const km = esc >= 10000, real = km ? cm * esc / 100000 : cm * esc / 100, u = km ? 'km' : 'm';
    const e = `escala 1 : ${num(esc)}`;
    if (o.pide === 'real' || (o.pide === 'mezcla' && r() < 0.5)) {
      const q = `En un ${tipo} a ${e}, dos puntos están a ${cm} cm. ¿Qué distancia real hay?`;
      return { p: `${q} ${hueco(4)} ${u}`, s: `${q} ${sol(num(real))} ${u}`, t: `${num(real)} ${u}` };
    }
    const q = `En un ${tipo} a ${e}, ¿cuántos cm ocupa${real === 1 ? '' : 'n'} ${num(real)} ${u} ${real === 1 ? 'real' : 'reales'}?`;
    return { p: `${q} ${hueco(4)} cm`, s: `${q} ${sol(cm)} cm`, t: `${cm} cm` };
  },
});

// Catálogo de ejercicios (parte 2): fracciones, medida, geometría, problemas y pasatiempos.
'use strict';

// ---------- Fracciones y porcentajes ----------
const simplifica = (n, d) => { const g = mcd(n, d) || 1; return [n / g, d / g]; };
const fracTxt = (n, d) => (d === 1 ? String(n) : fraccion(n, d));

ejercicio({
  id: 'fraccion-dibujo', grupo: 'Fracciones y porcentajes', nombre: 'Fracciones con dibujos', cursos: [2, 3, 4, 5],
  enunciado: 'Escribe la fracción coloreada.', cantidad: 8, columnas: 4,
  opciones: [opNum('max', 'Denominador hasta', 8, 2, 12), opSel('forma', 'Dibujo', 'mezcla', [['circulo', 'Círculos'], ['barra', 'Barras'], ['mezcla', 'Mezcla']]), opChk('colorear', 'Al revés: colorea la fracción', false)],
  gen(r, o) {
    const d = r.ent(2, o.max), n = r.ent(1, d - 1), forma = o.forma === 'mezcla' ? r.elige(['circulo', 'barra']) : o.forma;
    if (o.colorear) return { p: `Colorea ${fraccion(n, d)}<br>${svgFraccion(0, d, forma)}`, s: `${fraccion(n, d)}<br>${svgFraccion(n, d, forma)}` };
    return { p: `${svgFraccion(n, d, forma)}<br>${hueco(2.5)}`, s: `${svgFraccion(n, d, forma)}<br>${sol(fraccion(n, d))}`, t: `${n}/${d}` };
  },
});

ejercicio({
  id: 'fraccion-equivalente', grupo: 'Fracciones y porcentajes', nombre: 'Fracciones equivalentes', cursos: [4, 5, 6],
  enunciado: 'Completa para que las fracciones sean equivalentes.', cantidad: 12, columnas: 4,
  opciones: [opNum('max', 'Denominador inicial hasta', 10, 2, 20)],
  gen(r, o) {
    const d = r.ent(2, o.max), n = r.ent(1, d - 1), k = r.ent(2, 6), cual = r.ent(0, 1);
    const p = cual ? `${fraccion(n, d)} = ${fraccion(hueco(1.5), d * k)}` : `${fraccion(n, d)} = ${fraccion(n * k, hueco(1.5))}`;
    const s = cual ? `${fraccion(n, d)} = ${fraccion(sol(n * k), d * k)}` : `${fraccion(n, d)} = ${fraccion(n * k, sol(d * k))}`;
    return { p, s, t: String(cual ? n * k : d * k) };
  },
});

ejercicio({
  id: 'fraccion-comparar', grupo: 'Fracciones y porcentajes', nombre: 'Comparar fracciones', cursos: [4, 5, 6],
  enunciado: 'Escribe <, > o =.', cantidad: 12, columnas: 3,
  opciones: [opSel('tipo', 'Tipo', 'igualDen', [['igualDen', 'Mismo denominador'], ['igualNum', 'Mismo numerador'], ['distinto', 'Distinto numerador y denominador'], ['mezcla', 'Mezcla']]), opNum('max', 'Denominador hasta', 12, 3, 20)],
  gen(r, o) {
    const tipo = o.tipo === 'mezcla' ? r.elige(['igualDen', 'igualNum', 'distinto']) : o.tipo;
    let a, b, c, d;
    if (tipo === 'igualDen') { b = d = r.ent(3, o.max); a = r.ent(1, b - 1); c = r.ent(1, b - 1); }
    else if (tipo === 'igualNum') { a = c = r.ent(1, 6); b = r.ent(a, o.max); d = r.ent(a, o.max); }
    else { b = r.ent(2, o.max); d = r.ent(2, o.max); a = r.ent(1, b - 1); c = r.ent(1, d - 1); }
    const s = a * d < c * b ? '<' : a * d > c * b ? '>' : '=';
    return { p: `${fraccion(a, b)} ${hueco(1.5)} ${fraccion(c, d)}`, s: `${fraccion(a, b)} ${sol(s)} ${fraccion(c, d)}`, t: s };
  },
});

ejercicio({
  id: 'fraccion-simplificar', grupo: 'Fracciones y porcentajes', nombre: 'Simplificar fracciones', cursos: [5, 6],
  enunciado: 'Simplifica hasta obtener la fracción irreducible.', cantidad: 12, columnas: 4,
  opciones: [opNum('max', 'Denominador irreducible hasta', 10, 3, 20)],
  gen(r, o) {
    let n, d; do { d = r.ent(2, o.max); n = r.ent(1, d - 1); } while (mcd(n, d) !== 1);
    const k = r.ent(2, 8);
    return { p: `${fraccion(n * k, d * k)} = ${hueco(2.5)}`, s: `${fraccion(n * k, d * k)} = ${sol(fraccion(n, d))}`, t: `${n}/${d}` };
  },
});

ejercicio({
  id: 'fraccion-operaciones', grupo: 'Fracciones y porcentajes', nombre: 'Operaciones con fracciones', cursos: [4, 5, 6],
  enunciado: 'Calcula y simplifica el resultado si se puede.', cantidad: 12, columnas: 3,
  opciones: [opSel('op', 'Operación', '+', [['+', 'Sumas'], ['−', 'Restas'], ['+−', 'Sumas y restas'], ['×', 'Multiplicaciones'], ['÷', 'Divisiones'], ['todas', 'Las cuatro']]),
    opChk('igualDen', 'Mismo denominador (en sumas y restas)', true), opNum('max', 'Denominador hasta', 10, 2, 20), opChk('simplificar', 'Dar el resultado simplificado', true)],
  gen(r, o) {
    const op = eligeOp(r, o.op);
    let a, b, c, d;
    for (;;) {
      b = r.ent(2, o.max); d = (op === '+' || op === '−') && o.igualDen ? b : r.ent(2, o.max);
      a = r.ent(1, b - 1); c = r.ent(1, d - 1);
      if (op === '−' && a * d < c * b) continue;
      break;
    }
    let n, m;
    if (op === '+') [n, m] = [a * d + c * b, b * d]; else if (op === '−') [n, m] = [a * d - c * b, b * d];
    else if (op === '×') [n, m] = [a * c, b * d]; else [n, m] = [a * d, b * c];
    if ((op === '+' || op === '−') && b === d) [n, m] = [op === '+' ? a + c : a - c, b];
    if (o.simplificar) [n, m] = simplifica(n, m);
    const res = n === 0 ? '0' : fracTxt(n, m);
    return { p: `${fraccion(a, b)} ${op} ${fraccion(c, d)} = ${hueco(2.5)}`, s: `${fraccion(a, b)} ${op} ${fraccion(c, d)} = ${sol(res)}` };
  },
});

ejercicio({
  id: 'fraccion-cantidad', grupo: 'Fracciones y porcentajes', nombre: 'Fracción de una cantidad', cursos: [4, 5, 6],
  enunciado: 'Calcula.', cantidad: 12, columnas: 3,
  opciones: [opNum('max', 'Denominador hasta', 10, 2, 12), opNum('kmax', 'Tamaño de la cantidad (×)', 10, 2, 50)],
  gen(r, o) {
    const d = r.ent(2, o.max), n = r.ent(1, d - 1), q = d * r.ent(2, o.kmax);
    return { p: `${fraccion(n, d)} de ${num(q)} = ${hueco(2.5)}`, s: `${fraccion(n, d)} de ${num(q)} = ${sol(num(q / d * n))}`, t: num(q / d * n) };
  },
});

ejercicio({
  id: 'fraccion-decimal', grupo: 'Fracciones y porcentajes', nombre: 'Fracciones, decimales y mixtos', cursos: [4, 5, 6],
  enunciado: 'Escribe en la otra forma.', cantidad: 12, columnas: 3,
  opciones: [opSel('modo', 'Tipo', 'mezcla', [['decimal', 'Fracción decimal → número decimal'], ['fraccion', 'Número decimal → fracción decimal'], ['mixto', 'Impropia → número mixto'], ['impropia', 'Número mixto → impropia'], ['mezcla', 'Mezcla']])],
  gen(r, o) {
    const modo = o.modo === 'mezcla' ? r.elige(['decimal', 'fraccion', 'mixto', 'impropia']) : o.modo;
    if (modo === 'decimal' || modo === 'fraccion') {
      const den = r.elige([10, 100, 1000]), n = r.ent(1, den * 3);
      const dec = num(n / den, String(den).length - 1);
      return modo === 'decimal' ? { p: `${fraccion(n, den)} = ${hueco(3)}`, s: `${fraccion(n, den)} = ${sol(dec)}`, t: dec } : { p: `${dec} = ${hueco(2.5)}`, s: `${dec} = ${sol(fraccion(n, den))}` };
    }
    const d = r.ent(2, 9), e = r.ent(1, 5), n = r.ent(1, d - 1);
    const mixto = `${e}${fraccion(n, d)}`;
    return modo === 'mixto' ? { p: `${fraccion(e * d + n, d)} = ${hueco(3)}`, s: `${fraccion(e * d + n, d)} = ${sol(mixto)}` } : { p: `${mixto} = ${hueco(2.5)}`, s: `${mixto} = ${sol(fraccion(e * d + n, d))}` };
  },
});

ejercicio({
  id: 'porcentajes', grupo: 'Fracciones y porcentajes', nombre: 'Porcentajes', cursos: [5, 6],
  enunciado: 'Calcula.', cantidad: 12, columnas: 3,
  opciones: [opSel('modo', 'Tipo', 'cantidad', [['cantidad', 'Porcentaje de una cantidad'], ['descuento', 'Precio con descuento'], ['equivalencia', 'Porcentaje ↔ fracción ↔ decimal'], ['mezcla', 'Mezcla']])],
  gen(r, o) {
    const modo = o.modo === 'mezcla' ? r.elige(['cantidad', 'descuento', 'equivalencia']) : o.modo;
    const p = r.elige([5, 10, 20, 25, 30, 40, 50, 60, 75, 15]);
    if (modo === 'equivalencia') { const [n, d] = simplifica(p, 100); return { p: `${p} % = ${fraccion(hueco(1.5), hueco(1.5))} = ${hueco(2.5)}`, s: `${p} % = ${sol(fraccion(n, d))} = ${sol(num(p / 100))}` }; }
    const q = r.elige([20, 40, 60, 80, 100, 120, 200, 240, 300, 400, 500, 800]);
    if (modo === 'descuento') return { p: `${euros(q)} con un ${p} % de descuento: ${hueco(3)}`, s: `${euros(q)} − ${euros(q * p / 100)} = ${sol(euros(q - q * p / 100))}`, t: euros(q - q * p / 100) };
    return { p: `${p} % de ${num(q)} = ${hueco(2.5)}`, s: `${p} % de ${num(q)} = ${sol(num(q * p / 100))}`, t: num(q * p / 100) };
  },
});

// ---------- Medida y tiempo ----------
ejercicio({
  id: 'reloj', grupo: 'Medida y tiempo', nombre: 'La hora en relojes', cursos: [1, 2, 3, 4],
  enunciado: '¿Qué hora es?', cantidad: 8, columnas: 4,
  opciones: [opSel('precision', 'Precisión', 'cuartos', [['punto', 'En punto'], ['media', 'En punto y medias'], ['cuartos', 'Cuartos'], ['cinco', 'De 5 en 5 minutos'], ['minuto', 'Minuto a minuto']]),
    opSel('modo', 'Tipo', 'leer', [['leer', 'Leer el reloj'], ['dibujar', 'Dibujar las agujas']]), opChk('palabras', 'Escribir también en palabras', false), opChk('veinticuatro', 'Formato de 24 horas (tarde)', false)],
  gen(r, o) {
    const paso = { punto: 60, media: 30, cuartos: 15, cinco: 5, minuto: 1 }[o.precision];
    const h = r.ent(1, 12), m = r.ent(0, 60 / paso - 1) * paso;
    const dig = o.veinticuatro ? hhmm(h === 12 ? 12 : h + 12, m) : hhmm(h, m);
    const resp = dig + (o.palabras ? `<br><small>${horaEnPalabras(h, m)}</small>` : '');
    const lineaP = o.palabras ? `<br>${hueco(4)}<br><span class="linea-larga corta"></span>` : `<br>${hueco(4)}`;
    if (o.modo === 'dibujar') return { p: `${svgReloj(h, m, false)}<br><b>${dig}</b>`, s: `${svgReloj(h, m)}<br><b>${dig}</b>` };
    return { p: svgReloj(h, m) + lineaP, s: svgReloj(h, m) + '<br>' + sol(resp), t: dig };
  },
});

ejercicio({
  id: 'tiempo-transcurrido', grupo: 'Medida y tiempo', nombre: 'Tiempo transcurrido', cursos: [3, 4, 5, 6],
  enunciado: 'Calcula.', cantidad: 8, columnas: 2,
  opciones: [opSel('modo', 'Qué se calcula', 'mezcla', [['fin', 'La hora final'], ['duracion', 'El tiempo que pasa'], ['mezcla', 'Mezcla']]), opNum('paso', 'Minutos de 5 en 5 (5) o de 1 en 1 (1)', 5, 1, 30)],
  gen(r, o) {
    const ini = r.ent(7, 18) * 60 + r.ent(0, 59 / o.paso) * o.paso, dur = r.ent(1, 36) * o.paso + r.elige([0, 60, 120]);
    const fin = ini + dur, hm = (t) => hhmm(Math.floor(t / 60) % 24, t % 60);
    const durTxt = (Math.floor(dur / 60) ? Math.floor(dur / 60) + ' h ' : '') + (dur % 60 ? (dur % 60) + ' min' : '');
    const modo = o.modo === 'mezcla' ? r.elige(['fin', 'duracion']) : o.modo;
    if (modo === 'fin') return { p: `Empieza a las ${hm(ini)} y dura ${durTxt}. Termina a las ${hueco(3)}`, s: `Termina a las ${sol(hm(fin))}`, t: hm(fin) };
    return { p: `De las ${hm(ini)} a las ${hm(fin)} pasan ${hueco(5)}`, s: `De las ${hm(ini)} a las ${hm(fin)} pasan ${sol(durTxt)}`, t: durTxt };
  },
});

const MAGNITUDES = {
  longitud: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
  masa: ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'],
  capacidad: ['kl', 'hl', 'dal', 'l', 'dl', 'cl', 'ml'],
};
ejercicio({
  id: 'unidades', grupo: 'Medida y tiempo', nombre: 'Cambios de unidades', cantidad: 15, columnas: 3, cursos: [3, 4, 5, 6],
  enunciado: 'Expresa en la unidad que se indica.',
  opciones: [opSel('mag', 'Magnitud', 'longitud', [['longitud', 'Longitud'], ['masa', 'Masa'], ['capacidad', 'Capacidad'], ['tiempo', 'Tiempo (h, min, s)'], ['mezcla', 'Mezcla']]),
    opSel('nivel', 'Unidades', 'comunes', [['comunes', 'Las más usadas (km, m, cm, mm; kg, g; l, ml)'], ['todas', 'Todas']]), opChk('decimales', 'Con resultados decimales', false)],
  gen(r, o) {
    const mag = o.mag === 'mezcla' ? r.elige(['longitud', 'masa', 'capacidad', 'tiempo']) : o.mag;
    if (mag === 'tiempo') {
      const pares = [['h', 'min', 60], ['min', 's', 60], ['h', 's', 3600], ['día', 'h', 24]];
      const [a, b, f] = r.elige(pares), v = r.ent(2, 9);
      return r() < 0.5 ? { p: `${v} ${a} = ${hueco(3)} ${b}`, s: `${v} ${a} = ${sol(num(v * f))} ${b}`, t: num(v * f) } : { p: `${num(v * f)} ${b} = ${hueco(2)} ${a}`, s: `${num(v * f)} ${b} = ${sol(v)} ${a}`, t: String(v) };
    }
    const lista = MAGNITUDES[mag];
    const usables = o.nivel === 'comunes' ? { longitud: [0, 3, 5, 6], masa: [0, 3, 6], capacidad: [3, 5, 6] }[mag] : lista.map((_, i) => i);
    let i, j; do { i = r.elige(usables); j = r.elige(usables); } while (i === j || Math.abs(i - j) > 3);
    const exp = j - i; // positivo: a unidad menor (multiplicar)
    let v;
    if (o.decimales) v = exp > 0 ? r.ent(1, 999) / 10 ** r.ent(0, Math.min(2, exp)) : r.ent(1, 9999);
    else v = exp > 0 ? r.ent(1, 99) : r.ent(1, 99) * 10 ** -exp;
    const res = +(v * 10 ** exp).toFixed(8);
    return { p: `${num(v)} ${lista[i]} = ${hueco(3)} ${lista[j]}`, s: `${num(v)} ${lista[i]} = ${sol(num(res))} ${lista[j]}`, t: num(res) };
  },
});

ejercicio({
  id: 'dinero', grupo: 'Medida y tiempo', nombre: 'Contar dinero (euros)', cursos: [1, 2, 3, 4],
  enunciado: '¿Cuánto dinero hay?', cantidad: 6, columnas: 2,
  opciones: [opSel('tipo', 'Qué aparece', 'mezcla', [['monedasEuro', 'Monedas de 1 € y 2 €'], ['centimos', 'Monedas de céntimos'], ['monedas', 'Todas las monedas'], ['billetes', 'Billetes'], ['mezcla', 'Billetes y monedas']]), opNum('piezas', 'Piezas como máximo', 6, 2, 10)],
  gen(r, o) {
    const valores = { monedasEuro: [2, 1], centimos: [0.5, 0.2, 0.1, 0.05, 0.02, 0.01], monedas: [2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01], billetes: [50, 20, 10, 5], mezcla: [20, 10, 5, 2, 1, 0.5, 0.2, 0.1] }[o.tipo];
    const piezas = Array.from({ length: r.ent(2, o.piezas) }, () => r.elige(valores)).sort((a, b) => b - a);
    const total = +piezas.reduce((a, b) => a + b, 0).toFixed(2);
    const dib = `<div class="dinero">${piezas.map(svgDinero).join('')}</div>`;
    return { p: `${dib}Total: ${hueco(4)}`, s: `${dib}Total: ${sol(euros(total))}`, t: euros(total) };
  },
});

// ---------- Geometría ----------
ejercicio({
  id: 'perimetro-area', grupo: 'Geometría', nombre: 'Perímetro y área en cuadrícula', cursos: [3, 4, 5, 6],
  enunciado: 'Cada cuadradito mide 1 cm de lado. Calcula el perímetro y el área.', cantidad: 4, columnas: 2,
  opciones: [opSel('forma', 'Figuras', 'mezcla', [['rect', 'Rectángulos'], ['L', 'Figuras en L'], ['mezcla', 'Mezcla']]), opSel('que', 'Calcular', 'ambos', [['ambos', 'Perímetro y área'], ['perimetro', 'Perímetro'], ['area', 'Área']])],
  gen(r, o) {
    const forma = o.forma === 'mezcla' ? r.elige(['rect', 'L']) : o.forma;
    const w = r.ent(3, 9), h = r.ent(2, 6);
    let pts, area, per;
    if (forma === 'rect') { pts = [[0, 0], [w, 0], [w, h], [0, h]]; area = w * h; per = 2 * (w + h); }
    else { const cw = r.ent(1, w - 2), ch = r.ent(1, h - 1); pts = [[0, 0], [w - cw, 0], [w - cw, ch], [w, ch], [w, h], [0, h]]; area = w * h - cw * ch; per = 2 * (w + h); }
    const fig = svgCuadricula(11, 8, (X, Y) => `<polygon points="${pts.map(([x, y]) => `${X(x + 1)},${Y(y + 1)}`).join(' ')}" fill="#cfe3f5" stroke="#1a4d80" stroke-width="2.2"/>`);
    const preg = (s) => [o.que !== 'area' ? `Perímetro: ${s ? sol(per + ' cm') : hueco(3)}` : '', o.que !== 'perimetro' ? `Área: ${s ? sol(area + ' cm²') : hueco(3)}` : ''].filter(Boolean).join(' &nbsp; ');
    return { p: fig + '<br>' + preg(false), s: fig + '<br>' + preg(true) };
  },
});

ejercicio({
  id: 'angulos', grupo: 'Geometría', nombre: 'Ángulos', cursos: [3, 4, 5, 6],
  enunciado: 'Clasifica cada ángulo.', cantidad: 8, columnas: 4,
  opciones: [opSel('modo', 'Tipo', 'clasificar', [['clasificar', 'Clasificar (agudo, recto, obtuso, llano)'], ['medir', 'Medir con el transportador']])],
  gen(r, o) {
    const g = o.modo === 'medir' ? r.ent(2, 34) * 5 : r.elige([r.ent(3, 17) * 5, 90, r.ent(19, 35) * 5, 180]);
    const tipo = g < 90 ? 'agudo' : g === 90 ? 'recto' : g < 180 ? 'obtuso' : 'llano';
    if (o.modo === 'medir') return { p: svgAngulo(g) + `<br>${hueco(2.5)}°`, s: svgAngulo(g) + `<br>${sol(g + '°')} (${tipo})`, t: g + '°' };
    return { p: svgAngulo(g) + `<br>${hueco(4)}`, s: svgAngulo(g) + `<br>${sol(tipo)}`, t: tipo };
  },
});

ejercicio({
  id: 'coordenadas', grupo: 'Geometría', nombre: 'Coordenadas en cuadrícula', cursos: [4, 5, 6],
  enunciado: 'Escribe las coordenadas de cada punto.', cantidad: 1, columnas: 1,
  opciones: [opNum('puntos', 'Número de puntos', 8, 3, 12), opSel('modo', 'Tipo', 'leer', [['leer', 'Escribir las coordenadas'], ['situar', 'Situar los puntos']])],
  gen(r, o) {
    const usados = new Set(), pts = [];
    while (pts.length < o.puntos) { const x = r.ent(0, 10), y = r.ent(1, 10); if (!usados.has(x + ',' + y)) { usados.add(x + ',' + y); pts.push([x, y, String.fromCharCode(65 + pts.length)]); } }
    const dibujo = (mostrar) => svgCuadricula(10, 10, (X, Y) => mostrar ? pts.map(([x, y, l]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="3.5" fill="#c33"/><text x="${X(x) + 5}" y="${Y(y) - 5}" font-size="12" font-weight="bold" font-family="Arial">${l}</text>`).join('') : '', 26, true);
    const lista = (s) => `<div class="coords">${pts.map(([x, y, l]) => `<div>${l} = ${s || o.modo === 'situar' ? (s ? sol(`(${x}, ${y})`) : `(${x}, ${y})`) : `(${hueco(1.5)}, ${hueco(1.5)})`}</div>`).join('')}</div>`;
    return { p: `<div class="coord-bloque">${dibujo(o.modo === 'leer')}${lista(false)}</div>`, s: `<div class="coord-bloque">${dibujo(true)}${lista(true)}</div>` };
  },
});

ejercicio({
  id: 'recta-numerica', grupo: 'Geometría', nombre: 'Recta numérica', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Completa los números que faltan en la recta.', cantidad: 4, columnas: 1,
  opciones: [opSel('tipo', 'Números', 'enteros', [['enteros', 'Naturales'], ['negativos', 'Enteros con negativos'], ['decimales', 'Decimales'], ['fracciones', 'Fracciones']]), opNum('salto', 'Salto (naturales)', 1, 1, 1000)],
  gen(r, o) {
    const n = 11; let val;
    if (o.tipo === 'enteros') { const ini = r.ent(0, 10) * o.salto; val = (i) => num(ini + i * o.salto); }
    else if (o.tipo === 'negativos') { const ini = -r.ent(2, 8); val = (i) => num(ini + i); }
    else if (o.tipo === 'decimales') { const paso = r.elige([0.1, 0.01, 0.5]); const ini = r.ent(0, 20) * paso; val = (i) => num(+(ini + i * paso).toFixed(2)); }
    else { const d = r.elige([2, 3, 4, 5]); val = (i) => (i % d === 0 ? String(i / d) : `${i}/${d}`); }
    const ocultos = new Set(r.baraja([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 5));
    const marcas = (s) => Array.from({ length: n }, (_, i) => ({ pos: i / (n - 1), texto: ocultos.has(i) ? null : val(i), sol: s ? val(i) : null }));
    return { p: svgRecta(marcas(false)), s: svgRecta(marcas(true)) };
  },
});

// ---------- Problemas ----------
const NOMBRES = ['Lucía', 'Hugo', 'Martina', 'Mateo', 'Sofía', 'Leo', 'Valeria', 'Daniel', 'Carmen', 'Manuel', 'Paula', 'Álvaro', 'Rocío', 'Pablo', 'Triana', 'Antonio', 'Alba', 'Javier', 'Marta', 'Adrián'];
// Los problemas con enunciado están en problemas.js

const PRODUCTOS = [['un lápiz', 0.6, 1.2], ['un cuaderno', 1.5, 3.5], ['una goma', 0.4, 1], ['un estuche', 4, 9], ['una mochila', 15, 35], ['un libro', 8, 18], ['un balón', 6, 15], ['una camiseta', 7, 16], ['unas zapatillas', 25, 45], ['un bocadillo', 2, 4], ['un zumo', 0.8, 1.8], ['una entrada de cine', 5, 8]];
ejercicio({
  id: 'compras', grupo: 'Problemas', nombre: 'Problemas de compras', cursos: [2, 3, 4, 5, 6],
  enunciado: 'Calcula cuánto cuesta y cuánto te devuelven.', cantidad: 6, columnas: 2,
  opciones: [opNum('articulos', 'Artículos por compra', 2, 1, 4), opChk('centimos', 'Precios con céntimos', true), opChk('vuelta', 'Preguntar la vuelta', true)],
  gen(r, o) {
    const elegidos = r.baraja(PRODUCTOS).slice(0, o.articulos).map(([n, a, b]) => [n, o.centimos ? Math.round((a + r() * (b - a)) * 10) / 10 : Math.max(1, Math.round(a + r() * (b - a)))]);
    const total = +elegidos.reduce((s, [, p]) => s + p, 0).toFixed(2);
    const pago = [5, 10, 20, 50, 100].find((b) => b > total);
    const lista = `<ul class="compra">${elegidos.map(([n, p]) => `<li>${n}: <b>${euros(p)}</b></li>`).join('')}</ul>`;
    const vuelta = o.vuelta && pago ? (s) => `<br>Pagas con ${euros(pago)}. Te devuelven: ${s ? sol(euros(+(pago - total).toFixed(2))) : hueco(3)}` : () => '';
    return { p: `${lista}Total: ${hueco(3)}${vuelta(false)}`, s: `${lista}Total: ${sol(euros(total))}${vuelta(true)}` };
  },
});

// ---------- Pasatiempos ----------
ejercicio({
  id: 'cuadrado-magico', grupo: 'Pasatiempos', nombre: 'Cuadrados mágicos', cursos: [2, 3, 4, 5, 6],
  enunciado: 'Completa: todas las filas, columnas y diagonales suman lo mismo.', cantidad: 4, columnas: 2,
  opciones: [opNum('huecos', 'Casillas vacías', 5, 2, 7), opNum('base', 'Empezar en números hasta', 10, 1, 100)],
  gen(r, o) {
    const ini = r.ent(1, o.base), salto = r.ent(1, 3);
    let m = [[8, 1, 6], [3, 5, 7], [4, 9, 2]].map((f) => f.map((v) => ini + (v - 1) * salto));
    for (let k = r.ent(0, 3); k > 0; k--) m = m[0].map((_, i) => m.map((f) => f[i]).reverse());
    if (r() < 0.5) m = m.map((f) => f.slice().reverse());
    const ocultos = new Set(r.baraja([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, o.huecos));
    const tabla = (s) => `<table class="rejilla">${m.map((f, i) => `<tr>${f.map((v, j) => `<td>${ocultos.has(i * 3 + j) ? (s ? sol(v) : '') : v}</td>`).join('')}</tr>`).join('')}</table>`;
    const suma = m[0].reduce((a, b) => a + b, 0);
    return { p: tabla(false) + `<small>Suma mágica: ${hueco(2)}</small>`, s: tabla(true) + `<small>Suma mágica: ${sol(suma)}</small>` };
  },
});

ejercicio({
  id: 'piramide', grupo: 'Pasatiempos', nombre: 'Pirámides de sumas', cursos: [1, 2, 3, 4],
  enunciado: 'Cada ladrillo es la suma de los dos de debajo.', cantidad: 4, columnas: 2,
  opciones: [opNum('pisos', 'Pisos', 4, 3, 5), opNum('max', 'Números de la base hasta', 10, 2, 100), opChk('dificil', 'Más difícil (huecos también abajo)', false)],
  gen(r, o) {
    const filas = [Array.from({ length: o.pisos }, () => r.ent(1, o.max))];
    while (filas[0].length > 1) filas.unshift(filas[0].slice(1).map((v, i) => v + filas[0][i]));
    // visibles: base completa (fácil) o una mezcla resoluble (difícil: se oculta un ladrillo de la base y se muestra su padre)
    const vis = filas.map((f, i) => f.map(() => i === filas.length - 1));
    if (o.dificil) { const k = r.ent(0, o.pisos - 2); vis[o.pisos - 1][k] = false; vis[o.pisos - 2][k] = true; }
    const dib = (s) => `<div class="piramide">${filas.map((f, i) => `<div>${f.map((v, j) => `<span>${vis[i][j] ? v : s ? sol(v) : ''}</span>`).join('')}</div>`).join('')}</div>`;
    return { p: dib(false), s: dib(true) };
  },
});

// Sudoku con solución única (comprobada con un pequeño resolvedor)
function cuentaSoluciones(t, N, br, bc, limite = 2) {
  const i = t.indexOf(0);
  if (i < 0) return 1;
  const f = Math.floor(i / N), c = i % N;
  let total = 0;
  for (let v = 1; v <= N && total < limite; v++) {
    let ok = true;
    for (let k = 0; k < N && ok; k++) if (t[f * N + k] === v || t[k * N + c] === v) ok = false;
    const f0 = f - f % br, c0 = c - c % bc;
    for (let a = 0; a < br && ok; a++) for (let b = 0; b < bc && ok; b++) if (t[(f0 + a) * N + c0 + b] === v) ok = false;
    if (ok) { t[i] = v; total += cuentaSoluciones(t, N, br, bc, limite - total); t[i] = 0; }
  }
  return total;
}
ejercicio({
  id: 'sudoku', grupo: 'Pasatiempos', nombre: 'Sudoku', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Completa el sudoku: cada número aparece una vez en cada fila, columna y recuadro.', cantidad: 2, columnas: 2,
  opciones: [opSel('tam', 'Tamaño', '6', [['4', '4 × 4'], ['6', '6 × 6'], ['9', '9 × 9']]), opSel('dificultad', 'Dificultad', 'media', [['facil', 'Fácil'], ['media', 'Media'], ['dificil', 'Difícil']])],
  gen(r, o) {
    const N = Number(o.tam), [br, bc] = { 4: [2, 2], 6: [2, 3], 9: [3, 3] }[N];
    const perm = r.baraja(Array.from({ length: N }, (_, i) => i + 1));
    const filasOrden = r.baraja([...Array(N / br).keys()]).flatMap((b) => r.baraja([...Array(br).keys()]).map((k) => b * br + k));
    const colsOrden = r.baraja([...Array(N / bc).keys()]).flatMap((b) => r.baraja([...Array(bc).keys()]).map((k) => b * bc + k));
    const solucion = [];
    for (const f of filasOrden) for (const c of colsOrden) solucion.push(perm[(bc * (f % br) + Math.floor(f / br) + c) % N]);
    const objetivo = Math.round(N * N * { facil: 0.35, media: 0.5, dificil: 0.62 }[o.dificultad]);
    const t = solucion.slice();
    let quitados = 0;
    for (const i of r.baraja([...t.keys()])) {
      if (quitados >= objetivo) break;
      const v = t[i]; t[i] = 0;
      if (cuentaSoluciones(t.slice(), N, br, bc) === 1) quitados++; else t[i] = v;
    }
    const tabla = (s) => `<table class="rejilla sudoku s${N}">${Array.from({ length: N }, (_, f) => `<tr>${Array.from({ length: N }, (_, c) => {
      const i = f * N + c, cls = [(c + 1) % bc === 0 && c < N - 1 ? 'bd' : '', (f + 1) % br === 0 && f < N - 1 ? 'bb' : ''].join(' ');
      return `<td class="${cls}">${t[i] ? t[i] : s ? sol(solucion[i]) : ''}</td>`;
    }).join('')}</tr>`).join('')}</table>`;
    return { p: tabla(false), s: tabla(true) };
  },
});

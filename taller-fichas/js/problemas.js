// Problemas con enunciado. Un solo motor de plantillas con datos que cambian, que usan
// tanto el banco de problemas por contenidos como los problemas que escribe el docente.
//
// Formato de una plantilla (una línea):
//   {n} tiene {a:20-60} cromos y regala {b:5-a-5}. ¿Cuántos le quedan? = a - b cromos
//   {a:10-50}            número entero del 10 al 50 (los límites pueden usar otras letras y M)
//   {p:1,20-9,90}        decimal: tantas cifras decimales como se escriban
//   {c:20-200 de 5 en 5} solo múltiplos de 5 (vale «de b en b» para repartos exactos)
//   {f:peras|manzanas}   una palabra (o un número) de la lista
//   {t=a*b}              dato calculado que también se escribe
//   {b}                  vuelve a escribir un dato ya elegido; {k/d} lo escribe como fracción
//   {n} {n2} {n3}        nombres distintos
//   {.q:2-9}             dato oculto (sirve para que una división salga exacta)
//   {h:hora 540-720 de 5 en 5}  hora en minutos desde las 0:00 (540 = 9:00)
//   {negativos}          admite resultados negativos
// Detrás de «=» va la operación de la respuesta y su unidad; otra pregunta, otro «=».
// Unidades especiales: [hora] escribe 10:35 y [duración] escribe 1 h 25 min.
'use strict';

// ---------- Expresiones (sin eval) ----------
const FUNCIONES = {
  resto: (a, b) => a % b, cociente: (a, b) => Math.floor(a / b), mcd, mcm,
  max: Math.max, min: Math.min, redondea: (x, d = 0) => +x.toFixed(d),
};
const NUMERO_ES = /^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?/; // 1.500 son mil quinientos; 1,5 es uno y medio

function tokeniza(src) {
  const tk = [];
  let i = 0;
  while (i < src.length) {
    const resto = src.slice(i);
    if (/^\s/.test(resto)) { i++; continue; }
    let m;
    if ((m = NUMERO_ES.exec(resto))) {
      const [ent, dec = ''] = m[0].replace(/\./g, '').split(',');
      tk.push({ t: 'n', v: parseFloat(ent + '.' + (dec || '0')), d: dec.length, i });
    } else if ((m = /^[a-zA-ZáéíóúñÁÉÍÓÚÑ_][\wáéíóúñÁÉÍÓÚÑ]*/.exec(resto))) {
      tk.push(m[0] === 'x' ? { t: 'op', v: '*', i } : { t: 'id', v: m[0], i });
    } else if ((m = /^[-+−*×·/÷:()%;,]/.exec(resto))) {
      tk.push({ t: 'op', v: { '−': '-', '×': '*', '·': '*', '÷': '/', ':': '/', ',': ';' }[m[0]] || m[0], i });
    } else break; // «€», «°C», «[hora]»…: aquí empieza la unidad
    i += m[0].length;
  }
  return { tk, fin: i };
}

// Devuelve { arbol, fin }: fin es donde acaba la expresión (lo que sigue es la unidad).
function analiza(src) {
  const { tk, fin } = tokeniza(src);
  let p = 0;
  const es = (v) => tk[p] && tk[p].t === 'op' && tk[p].v === v;
  const falla = (m) => { throw new Error(m); };
  function primario() {
    const t = tk[p];
    if (!t) falla('falta un número o una letra al final de la operación');
    if (t.t === 'n') { p++; return { n: t.v, d: t.d }; }
    if (t.t === 'id') {
      p++;
      if (!es('(')) return { v: t.v };
      if (!FUNCIONES[t.v]) falla(`no conozco «${t.v}»`);
      p++;
      const args = [expr()];
      while (es(';')) { p++; args.push(expr()); }
      if (!es(')')) falla('falta cerrar un paréntesis');
      p++;
      return { fn: t.v, args };
    }
    if (es('(')) {
      p++;
      const x = expr();
      if (!es(')')) falla('falta cerrar un paréntesis');
      p++;
      return { par: x };
    }
    return falla(`sobra «${src.slice(t.i, t.i + 3)}»`);
  }
  function factor() {
    if (es('-')) { p++; return { neg: factor() }; }
    if (es('+')) { p++; return factor(); }
    let x = primario();
    // «25 %» dentro de una cuenta es 25/100; un «%» final es la unidad
    while (es('%') && tk[p + 1] && tk[p + 1].t === 'op') { p++; x = { pct: x }; }
    return x;
  }
  function termino() {
    let x = factor();
    while (es('*') || es('/')) { const op = tk[p++].v; x = { op, a: x, b: factor() }; }
    return x;
  }
  function expr() {
    let x = termino();
    while (es('+') || es('-')) { const op = tk[p++].v; x = { op, a: x, b: termino() }; }
    return x;
  }
  const arbol = expr();
  return { arbol, fin: p < tk.length ? tk[p].i : fin };
}

function calcula(x, vars) {
  if ('n' in x) return x.n;
  if ('v' in x) {
    if (!(x.v in vars)) throw new Error(`la letra «${x.v}» no tiene valor todavía`);
    if (typeof vars[x.v] !== 'number') throw new Error(`«${x.v}» es una palabra, no un número`);
    return vars[x.v];
  }
  if ('par' in x) return calcula(x.par, vars);
  if ('neg' in x) return -calcula(x.neg, vars);
  if ('pct' in x) return calcula(x.pct, vars) / 100;
  if ('fn' in x) return FUNCIONES[x.fn](...x.args.map((a) => calcula(a, vars)));
  const a = calcula(x.a, vars), b = calcula(x.b, vars);
  if (x.op === '/' && b === 0) throw new Error('una división entre 0');
  return x.op === '+' ? a + b : x.op === '-' ? a - b : x.op === '*' ? a * b : a / b;
}
const decimalesDe = (x) => ('n' in x ? x.d : Math.max(0, ...['par', 'neg', 'pct', 'a', 'b'].filter((k) => k in x).map((k) => decimalesDe(x[k])), ...(x.args || []).map(decimalesDe)));
const usaFuncion = (x) => 'fn' in x || ['par', 'neg', 'pct', 'a', 'b'].some((k) => k in x && usaFuncion(x[k]));
const letrasDe = (x) => ('v' in x ? [x.v] : [...['par', 'neg', 'pct', 'a', 'b'].filter((k) => k in x).flatMap((k) => letrasDe(x[k])), ...(x.args || []).flatMap(letrasDe)]);

// La operación con los datos puestos: «2 × 12 + 5»
function muestra(x, txt) {
  if ('n' in x) return num(x.n);
  if ('v' in x) return txt[x.v];
  if ('par' in x) return `(${muestra(x.par, txt)})`;
  if ('neg' in x) return '−' + muestra(x.neg, txt);
  if ('pct' in x) return muestra(x.pct, txt) + ' %';
  return `${muestra(x.a, txt)} ${{ '+': '+', '-': '−', '*': '×', '/': '÷' }[x.op]} ${muestra(x.b, txt)}`;
}

// ---------- Plantillas ----------
// Busca el primer carácter c fuera de llaves (y de paréntesis si se pide)
function partePor(s, c, desde = 0, parentesis = false) {
  let llaves = 0, par = 0;
  for (let i = desde; i < s.length; i++) {
    const ch = s[i];
    if (ch === '{') llaves++; else if (ch === '}') llaves--;
    else if (ch === '(') par++; else if (ch === ')') par--;
    else if (ch === c && !llaves && (!parentesis || !par)) return i;
  }
  return -1;
}

function leeDato(spec) {
  let s = spec.trim(), oculto = false, m;
  if (s === 'negativos') return { tipo: 'negativos' };
  if ((m = /^si\s+(.+?)\s*(<=|>=|≠|!=|<|>|=)\s*(.+)$/i.exec(s))) return { tipo: 'condicion', izq: analizaEntera(m[1]).arbol, cmp: m[2], der: analizaEntera(m[3]).arbol, txt: s };
  if (s.startsWith('.')) { oculto = true; s = s.slice(1).trim(); }
  if ((m = /^(\w+)\s*\/\s*(\w+)$/.exec(s))) return { tipo: 'fraccion', n: m[1], d: m[2] };
  if ((m = /^(\w+)\s*=\s*(.+)$/.exec(s))) return { tipo: 'calculo', nombre: m[1], oculto, expr: analizaEntera(m[2]) };
  if ((m = /^(\w+)\s*:\s*(.+)$/.exec(s))) {
    const nombre = m[1];
    if (nombre === 'x') throw new Error('la x se usa para multiplicar: elige otra letra');
    let r = m[2].trim(), formato = '';
    if (/^hora\s/i.test(r)) { formato = 'hora'; r = r.replace(/^hora\s+/i, ''); }
    if (r.includes('|')) {
      const lista = r.split('|').map((x) => x.trim()).filter(Boolean);
      const nums = lista.map((x) => (NUMERO_ES.exec(x) || [])[0] === x ? analizaEntera(x).arbol.n : null);
      return { tipo: 'lista', nombre, oculto, formato, lista: nums.every((x) => x != null) ? nums : lista };
    }
    let paso = null;
    const mp = /^(.*?)\s+de\s+(.+?)\s+en\s+.+$/i.exec(r);
    if (mp) { r = mp[1]; paso = analizaEntera(mp[2]).arbol; }
    let corte = -1, par = 0;
    for (let i = 0; i < r.length; i++) { // el primer guion que separa los dos límites
      if (r[i] === '(') par++; else if (r[i] === ')') par--;
      else if ((r[i] === '-' || r[i] === '−') && !par && i > 0 && !/[-−+*×·/÷:(]\s*$/.test(r.slice(0, i))) { corte = i; break; }
    }
    if (corte < 0) throw new Error(`en {${spec}} falta el guion entre el mínimo y el máximo, por ejemplo {a:10-50}`);
    const min = analizaEntera(r.slice(0, corte)).arbol, max = analizaEntera(r.slice(corte + 1)).arbol;
    return { tipo: 'rango', nombre, oculto, formato, min, max, paso, dec: Math.max(decimalesDe(min), decimalesDe(max), paso ? decimalesDe(paso) : 0) };
  }
  if (/^\w+$/.test(s)) return { tipo: 'ver', nombre: s };
  throw new Error(`no entiendo {${spec}}`);
}
function analizaEntera(src) {
  const a = analiza(src);
  if (src.slice(a.fin).trim()) throw new Error(`no entiendo «${src.trim()}»`);
  return a;
}

const cachePlantillas = new Map();
function leePlantilla(txt) {
  if (cachePlantillas.has(txt)) return cachePlantillas.get(txt);
  let pl;
  try {
    if (txt.split('{').length !== txt.split('}').length) throw new Error('hay una llave { } sin cerrar');
    const igual = partePor(txt, '=');
    if (igual < 0) throw new Error('falta la respuesta: escribe «=» y la operación al final');
    const enunciado = txt.slice(0, igual), respuestas = [], partes = [];
    let k = 0;
    for (const m of enunciado.matchAll(/\{([^{}]*)\}/g)) {
      partes.push(enunciado.slice(k, m.index), leeDato(m[1]));
      k = m.index + m[0].length;
    }
    partes.push(enunciado.slice(k));
    for (let i = igual; i >= 0;) {
      const j = partePor(txt, '=', i + 1);
      const src = txt.slice(i + 1, j < 0 ? txt.length : j);
      const { arbol, fin } = analiza(src);
      respuestas.push({ arbol, unidad: src.slice(fin).trim() });
      i = j;
    }
    if (/[{}]/.test(partes.filter((x) => typeof x === 'string').join(''))) throw new Error('hay una llave { } sin cerrar');
    pl = { partes, respuestas, negativos: partes.some((x) => x.tipo === 'negativos') };
  } catch (err) { pl = { error: err.message }; }
  cachePlantillas.set(txt, pl);
  return pl;
}

// ---------- Formato ----------
const minutosAHora = (v) => hhmm(Math.floor(v / 60) % 24, v % 60);
const duracion = (v) => (v >= 60 ? `${Math.floor(v / 60)} h${v % 60 ? ` ${v % 60} min` : ''}` : `${v} min`);
function singular(u) {
  return u.replace(/^(\S+)/, (w) => (/ces$/.test(w) ? w.slice(0, -3) + 'z' : /[rlndj]es$/.test(w) ? w.slice(0, -2) : /[aeiouáéíóú]s$/.test(w) ? w.slice(0, -1) : w));
}
function textoRespuesta(v, unidad) {
  if (unidad === '[hora]') return minutosAHora(v);
  if (unidad === '[duración]' || unidad === '[duracion]') return duracion(v);
  if (unidad.startsWith('€')) return euros(v) + unidad.slice(1);
  return (num(v) + ' ' + (v === 1 ? singular(unidad) : unidad)).trim();
}
const cifrasDecimales = (v) => (String(+v.toFixed(6)).split('.')[1] || '').length;

// ---------- Generar un problema ----------
function creaProblema(r, txt, M = 100) {
  const pl = leePlantilla(txt);
  if (pl.error) return { error: pl.error };
  let ultimo = 'los datos no dan un resultado válido';
  for (let intento = 0; intento < 400; intento++) {
    const exigente = intento < 300; // al principio evita resultados 0
    try {
      const vars = { M }, txtVar = { M: num(M) }, horas = new Set(), nombres = r.baraja(NOMBRES).slice(0, 3);
      let html = '', conDecimales = false;
      const valida = (v, que) => {
        if (!isFinite(v)) throw new Error(`${que} no se puede calcular`);
        if (v < 0 && !pl.negativos) throw new Error(`${que} sale negativo`);
        if (!Number.isInteger(+v.toFixed(6)) && !conDecimales) throw new Error(`${que} no sale exacto`);
        if (cifrasDecimales(v) > 2) throw new Error(`${que} tiene demasiados decimales`);
        if (v === 0 && exigente) throw new Error(`${que} sale 0`);
        return +v.toFixed(6);
      };
      const escribe = (nombre, oculto) => (oculto ? '' : `<span class="dato">${txtVar[nombre]}</span>`);
      for (let i = 0; i < pl.partes.length; i++) {
        const d = pl.partes[i], moneda = /^\s*€/.test(pl.partes[i + 1] || '');
        if (typeof d === 'string') { html += esc(d); continue; }
        if (d.tipo === 'negativos') continue;
        if (d.tipo === 'condicion') {
          const a = calcula(d.izq, vars), b = calcula(d.der, vars), iguales = Math.abs(a - b) < 1e-9;
          const ok = { '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b, '=': iguales, '≠': !iguales, '!=': !iguales }[d.cmp];
          if (!ok) throw new Error(`no se cumple «${d.txt}»`);
          continue;
        }
        if (d.tipo === 'ver') {
          if (d.nombre in vars) html += escribe(d.nombre);
          else if (/^n[23]?$/.test(d.nombre)) html += nombres[d.nombre === 'n' ? 0 : +d.nombre[1] - 1];
          else throw new Error(`{${d.nombre}} no tiene valor: defínelo antes, por ejemplo {${d.nombre}:1-10}`);
          continue;
        }
        if (d.tipo === 'fraccion') {
          for (const x of [d.n, d.d]) if (typeof vars[x] !== 'number') throw new Error(`{${d.n}/${d.d}}: «${x}» no tiene valor todavía`);
          html += `<span class="dato">${fraccion(vars[d.n], vars[d.d])}</span>`;
          continue;
        }
        let v;
        if (d.tipo === 'lista') v = r.elige(d.lista);
        else if (d.tipo === 'calculo') v = valida(calcula(d.expr.arbol, vars), `«${d.nombre}»`);
        else {
          const lo = calcula(d.min, vars), hi = calcula(d.max, vars);
          const paso = d.paso ? calcula(d.paso, vars) : 10 ** -d.dec;
          if (!(paso > 0)) throw new Error(`el salto de {${d.nombre}} tiene que ser mayor que 0`);
          const kmin = Math.ceil(lo / paso - 1e-9), kmax = Math.max(kmin, Math.floor(hi / paso + 1e-9));
          v = +(r.ent(kmin, kmax) * paso).toFixed(Math.max(d.dec, 6));
          if (lo < 0) pl.negativos = true;
          if (d.dec) conDecimales = true;
        }
        vars[d.nombre] = v;
        if (typeof v !== 'number') txtVar[d.nombre] = esc(v);
        else if (d.formato === 'hora') { horas.add(d.nombre); txtVar[d.nombre] = minutosAHora(v); }
        else txtVar[d.nombre] = (d.tipo === 'rango' && d.dec === 2) || (moneda && !Number.isInteger(v)) ? num(v, 2) : num(v);
        if (typeof v === 'number' && !Number.isInteger(v)) conDecimales = true;
        html += escribe(d.nombre, d.oculto);
      }
      const vistas = new Set();
      const respuestas = pl.respuestas.map(({ arbol, unidad }, i) => {
        const v = valida(calcula(arbol, vars), pl.respuestas.length > 1 ? `La respuesta ${i + 1}` : 'La respuesta');
        const especial = unidad.startsWith('[');
        let operacion = !especial && !usaFuncion(arbol) && ('op' in arbol || 'pct' in arbol)
          ? `${muestra(arbol, txtVar)} = ${unidad.startsWith('€') && !Number.isInteger(v) ? num(v, 2) : num(v)}` : '';
        // división con resto: «69 ÷ 8 = 8 y sobran 5»
        if (['cociente', 'resto'].includes(arbol.fn) && arbol.args.every((x) => 'v' in x || 'n' in x)) {
          const [x, y] = arbol.args.map((q) => calcula(q, vars));
          operacion = `${muestra(arbol.args[0], txtVar)} ÷ ${muestra(arbol.args[1], txtVar)} = ${num(Math.floor(x / y))} y sobran ${num(x % y)}`;
        }
        if (vistas.has(operacion)) operacion = '';
        vistas.add(operacion);
        return { texto: textoRespuesta(v, unidad), operacion };
      });
      return { html, respuestas };
    } catch (err) { ultimo = err.message; }
  }
  return { error: ultimo };
}

// ---------- Presentación ----------
const ESPACIOS = [['caja', 'Datos, operaciones y solución'], ['caja2', 'Operaciones y solución'], ['cuadricula', 'Cuadrícula para operar'], ['lineas', 'Líneas'], ['nada', 'Sin espacio']];
const OPCIONES_PRESENTACION = [
  opSel('espacio', 'Espacio para resolver', 'caja', ESPACIOS),
  opChk('frase', 'Línea para contestar con una frase', false),
  opChk('resaltar', 'Datos en negrita', false),
];
function espacioProblema(o) {
  const caja = (cols) => `<div class="caja-problema${cols.length === 2 ? ' dos' : ''}">${cols.map((c) => `<div><small>${c}</small></div>`).join('')}</div>`;
  return ({ caja: caja(['Datos', 'Operaciones', 'Solución']), caja2: caja(['Operaciones', 'Solución']), cuadricula: '<div class="cuadricula-calculo"></div>',
    lineas: '<div class="lineas"><div class="linea"></div><div class="linea"></div><div class="linea"></div></div>', nada: '' }[o.espacio] || '') +
    (o.frase ? '<div class="respuesta-frase">Respuesta: <span class="linea-larga"></span></div>' : '');
}
function itemProblema(res, o, txt) {
  if (res.error) {
    const aviso = `<div class="aviso-problema"><b>No puedo crear este problema:</b> ${esc(res.error)}.<br><small>${esc(txt)}</small></div>`;
    return { p: aviso, s: aviso, t: '—' };
  }
  const enun = `<p class="enunciado-problema${o.resaltar ? ' resaltar' : ''}">${res.html}</p>`;
  const sols = res.respuestas.map((x) => `<div class="sol-problema">${x.operacion ? x.operacion + ' → ' : ''}${sol(x.texto)}</div>`).join('');
  return { p: enun + espacioProblema(o), s: enun + sols, t: res.respuestas.map((x) => x.texto).join(' · ') };
}

// ---------- Banco de problemas por contenidos ----------
// [contenido, desde qué curso, plantilla]. M es el tamaño de los números según el curso.
const TEMAS_PROBLEMA = [
  ['suma-resta', 'Sumas y restas'], ['mult-div', 'Multiplicaciones y divisiones'], ['resto', 'Divisiones con resto'],
  ['dos-pasos', 'Dos o más operaciones'], ['dinero', 'Dinero'], ['medida', 'Medidas (longitud, masa, capacidad)'], ['tiempo', 'Tiempo y horas'],
  ['geometria', 'Perímetros y áreas'], ['fracciones', 'Fracciones'], ['decimales', 'Números decimales'], ['porcentajes', 'Porcentajes'],
  ['proporcionalidad', 'Proporcionalidad'], ['estadistica', 'Media y estadística'], ['enteros', 'Números negativos'],
];
const BANCO_PROBLEMAS = [
  ['suma-resta', 1, '{n} tiene {a:5-min(M/2; 500)} cromos y su abuela le regala {b:2-min(M/2; 300)} más. ¿Cuántos cromos tiene ahora? = a + b cromos'],
  ['suma-resta', 1, 'En la biblioteca del cole hay {a:5-min(M/2; 3000)} libros de aventuras y {b:5-min(M/2; 3000)} de poesía. ¿Cuántos libros hay en total? = a + b libros'],
  ['suma-resta', 1, 'Un tren lleva {a:5-min(M/2; 400)} pasajeros. En la siguiente estación suben {b:2-min(M/2; 200)}. ¿Cuántos pasajeros lleva ahora? = a + b pasajeros'],
  ['suma-resta', 1, 'En el patio hay {a:5-min(M/2; 300)} niños y {b:5-min(M/2; 300)} niñas. ¿Cuántos niños y niñas hay en total? = a + b alumnos'],
  ['suma-resta', 1, '{n} tenía {a:10-min(M; 200)} canicas y ha perdido {b:2-a-2}. ¿Cuántas canicas le quedan? = a - b canicas'],
  ['suma-resta', 1, 'Un autobús tiene {a:20-min(M; 60)} plazas y ya están ocupadas {b:2-a-2}. ¿Cuántas plazas quedan libres? = a - b plazas'],
  ['suma-resta', 1, 'Para la feria se han hecho {a:10-min(M; 2000)} farolillos y ya se han colgado {b:2-a-2}. ¿Cuántos faltan por colgar? = a - b farolillos'],
  ['suma-resta', 1, '{n} quiere leer un libro de {a:20-min(M; 600)} páginas y ya ha leído {b:2-a-2}. ¿Cuántas páginas le faltan? = a - b páginas'],
  ['suma-resta', 1, '{n} tiene {a:10-min(M; 500)} pegatinas y {n2} tiene {b:2-a-2}. ¿Cuántas pegatinas más tiene {n}? = a - b pegatinas'],
  ['suma-resta', 1, '{.b:2-min(M/2; 300)}{n} tenía {a:5-min(M/2; 500)} cromos. Le han regalado algunos y ahora tiene {c=a+b}. ¿Cuántos cromos le han regalado? = c - a cromos'],
  ['suma-resta', 3, 'Un pueblo tenía {a:1000-M} habitantes y este año han llegado {b:100-M/4} más. ¿Cuántos habitantes tiene ahora? = a + b habitantes'],
  ['suma-resta', 3, 'Un museo recibió {a:1000-M} visitas en julio y {b:1000-M} en agosto. ¿Cuántas visitas recibió en los dos meses? = a + b visitas'],
  ['suma-resta', 3, 'Un coche cuesta {a:8000-max(9000; M/2)} € y {n} tiene ahorrados {b:1000-a-500} €. ¿Cuánto dinero le falta? = a - b €'],
  ['suma-resta', 3, 'Un avión hace un viaje de {c:2000-max(3000; M/5)} km y ya ha recorrido {a:500-c-100} km. ¿Cuántos kilómetros le faltan? = c - a km'],
  ['suma-resta', 2, 'En un olivar se recogieron {a:10-M/2} kg de aceitunas por la mañana y {b:10-M/2} kg por la tarde. ¿Cuántos kilos se recogieron en total? = a + b kg'],

  ['mult-div', 2, 'En cada caja hay {b:2-10} naranjas. ¿Cuántas naranjas hay en {a:2-max(10; min(M/50; 100))} cajas? = a * b naranjas'],
  ['mult-div', 2, 'Una entrada del cine cuesta {b:3-9} €. ¿Cuánto cuestan {a:2-10} entradas? = a * b €'],
  ['mult-div', 2, 'En un aparcamiento hay {a:2-max(10; min(M/40; 500))} coches. ¿Cuántas ruedas hay en total? = a * 4 ruedas'],
  ['mult-div', 2, '{n} ahorra {b:2-10} € cada semana. ¿Cuánto habrá ahorrado en {a:2-12} semanas? = a * b €'],
  ['mult-div', 2, '{.b:2-10}Se reparten {a:b*2-b*10 de b en b} caramelos entre {b} niños a partes iguales. ¿Cuántos caramelos recibe cada niño? = a / b caramelos'],
  ['mult-div', 3, 'Un colegio tiene {a:6-30} clases con {b:18-28} alumnos en cada una. ¿Cuántos alumnos hay? = a * b alumnos'],
  ['mult-div', 3, 'Un camión hace {a:2-15} viajes y en cada viaje lleva {b:20-80} sacos. ¿Cuántos sacos lleva en total? = a * b sacos'],
  ['mult-div', 3, '{.q:2-max(10; min(M/100; 500))}Una granja ha recogido {a=q*12} huevos y los guarda en hueveras de 12. ¿Cuántas hueveras se llenan? = a / 12 hueveras'],
  ['mult-div', 3, '{.b:20-30}{.q:5-25}Una excursión cuesta {a=b*q} € en total para {b} alumnos. ¿Cuánto paga cada alumno? = a / b €'],
  ['mult-div', 3, '{.b:4-9}{n} coloca {a:b*3-b*20 de b en b} fotos en un álbum, {b} en cada página. ¿Cuántas páginas usa? = a / b páginas'],
  ['mult-div', 3, '{.b:2-7}Un ciclista recorre {a:b*10-b*60 de b en b} km en {b} días, los mismos cada día. ¿Cuántos km recorre al día? = a / b km'],

  ['mult-div', 4, 'Una almazara produce {a:1000-M/10} kg de aceite cada mes. ¿Cuántos kilos produce en un año? = a * 12 kg'],
  ['mult-div', 4, '{.b:12-40}{.q:100-999}Una fábrica ha hecho {a=b*q} galletas y las mete en paquetes de {b}. ¿Cuántos paquetes llena? = a / b paquetes'],
  ['resto', 3, 'Se quieren guardar {a:20-max(100; M/20)} huevos en hueveras de {b:6|12}. ¿Cuántas hueveras se llenan? ¿Cuántos huevos sobran? = cociente(a; b) hueveras = resto(a; b) huevos'],
  ['resto', 3, 'Van de excursión {a:30-120} personas y en cada barca caben {b:4-9}. ¿Cuántas barcas hacen falta para que vayan todas? = cociente(a + b - 1; b) barcas'],
  ['resto', 3, '{n} pega {a:20-99} cromos en un álbum, {b:6|8|9} en cada página. ¿Cuántas páginas llena? ¿Cuántos cromos le sobran? = cociente(a; b) páginas = resto(a; b) cromos'],
  ['resto', 4, 'En una fiesta hay {a:50-200} globos para repartir entre {b:6-15} mesas, los mismos en cada una. ¿Cuántos globos van en cada mesa? ¿Cuántos sobran? = cociente(a; b) globos = resto(a; b) globos'],

  ['dos-pasos', 3, '{n} tenía {a:10-min(M/2; 500)} €, gastó {b:2-a-1} € en un libro y luego le dieron {c:2-min(M/4; 100)} €. ¿Cuánto dinero tiene ahora? = a - b + c €'],
  ['dos-pasos', 3, 'En un cine hay {a:8-25} filas de {b:10-20} butacas. Si hay {c:10-a*b-1} butacas ocupadas, ¿cuántas están libres? = a * b - c butacas'],
  ['dos-pasos', 3, '{.c:2-6}Se compran {a:2-9} cajas de {b:6-24 de c en c} lápices y se reparten entre {c} mesas a partes iguales. ¿Cuántos lápices hay en cada mesa? = a * b / c lápices'],
  ['dos-pasos', 3, '{n} compra {a:2-6} cuadernos a {b:2-5} € cada uno y paga con un billete de {c:20|50} €. ¿Cuánto le devuelven? = c - a * b €'],
  ['dos-pasos', 3, '{.c:2-6}Una panadería hace {a:20-M/4} barras por la mañana y {b:20-M/4} por la tarde. Las reparte en {c} cestas iguales. ¿Cuántas barras van en cada cesta? = (a + b) / c barras'],
  ['dos-pasos', 3, 'En una granja hay {a:10-40} gallinas y {b:5-20} conejos. ¿Cuántas patas hay en total? = a * 2 + b * 4 patas'],
  ['dos-pasos', 3, '{n} tiene {a:20-min(M/2; 1000)} € y {n2} tiene {b:5-a-5} € menos. ¿Cuánto dinero tienen entre los dos? = a + (a - b) €'],
  ['dos-pasos', 5, 'Una familia compra {a:2-5} entradas de adulto a {b:8-15} € y {c:2-4} entradas infantiles a {d:4-7} €. Paga con un billete de {e:50|100} €. ¿Cuánto cuestan las entradas? ¿Cuánto le devuelven? = a * b + c * d € = e - (a * b + c * d) €'],

  ['dinero', 2, '{n} compra un {o:cuaderno|estuche|libro|balón} que cuesta {p:2-9} € y paga con un billete de {b:10|20} €. ¿Cuánto le devuelven? = b - p €'],
  ['dinero', 2, '{n} tiene en la hucha {a:2-9} monedas de 2 € y {b:2-9} monedas de 1 €. ¿Cuánto dinero tiene? = a * 2 + b €'],
  ['dinero', 3, '{n} compra un bocadillo de {p:1,50-3,50 de 0,10 en 0,10} € y un zumo de {q:0,60-1,80 de 0,10 en 0,10} €. ¿Cuánto gasta? = p + q €'],
  ['dinero', 3, 'Un {o:cuaderno|rotulador|cuento} cuesta {p:1,05-9,95 de 0,05 en 0,05} €. {n} paga con un billete de {b:10|20} €. ¿Cuánto le devuelven? = b - p €'],
  ['dinero', 3, '{.s:3-12}{n} ahorra {a:2-10} € cada semana. ¿Cuántas semanas necesita para comprar un juego de {c=a*s} €? = c / a semanas'],
  ['dinero', 4, 'Un kilo de {f:naranjas|manzanas|peras|tomates} cuesta {p:1,20-2,80 de 0,10 en 0,10} €. ¿Cuánto cuestan {k:2-5} kilos? = p * k €'],
  ['dinero', 4, '{.q:3-9}Entre {b:2-6} amigos compran un regalo de {p=b*q} € y pagan a partes iguales. ¿Cuánto paga cada uno? = p / b €'],
  ['dinero', 5, '{.q:2,50-9,50 de 0,50 en 0,50}Entre {b:2-6} amigos pagan {p=b*q} € por unas pizzas, a partes iguales. ¿Cuánto paga cada uno? = p / b €'],

  ['medida', 2, 'Un saco de patatas pesa {a:5-25} kg. ¿Cuántos kilos pesan {b:2-10} sacos? = a * b kg'],
  ['medida', 2, 'Una cuerda mide {a:20-90} cm y se corta un trozo de {b:5-a-5} cm. ¿Cuántos centímetros quedan? = a - b cm'],
  ['medida', 3, 'Una botella tiene {a:1-2} l y {b:100-900 de 50 en 50} ml de zumo. ¿Cuántos mililitros de zumo hay? = a * 1000 + b ml'],
  ['medida', 3, '{n} ha recorrido {a:2-9} km y {b:100-900 de 100 en 100} m en bici. ¿Cuántos metros ha recorrido? = a * 1000 + b m'],
  ['medida', 3, 'Una cinta mide {a:2-9} m. Se cortan trozos de {b:20|25|50} cm. ¿Cuántos trozos salen? = a * 100 / b trozos'],
  ['medida', 3, 'Una jarra tiene {a:2-3} litros de limonada y se sirven vasos de {b:200|250} ml. ¿Cuántos vasos se llenan? = a * 1000 / b vasos'],
  ['medida', 3, 'Un paquete de harina pesa {a:250|500} g. ¿Cuántos gramos pesan {b:2-8} paquetes? = a * b g'],
  ['medida', 4, '{n} mide {a:1,20-1,50 de 0,01 en 0,01} m y su padre mide {b:1,65-1,90 de 0,01 en 0,01} m. ¿Cuántos centímetros más mide su padre? = (b - a) * 100 cm'],
  ['medida', 4, 'Un camión lleva {a:2-6} t de arena. Si ya ha descargado {b:200-1800 de 100 en 100} kg, ¿cuántos kilos le quedan? = a * 1000 - b kg'],

  ['tiempo', 2, '{n} se fue de vacaciones {a:2-4} semanas. ¿Cuántos días estuvo de vacaciones? = a * 7 días'],
  ['tiempo', 2, '{n} entrena {a:20-50 de 5 en 5} minutos cada día. ¿Cuántos minutos entrena en {b:2-5} días? = a * b minutos'],
  ['tiempo', 3, 'La película empieza a las {h:hora 960-1140 de 5 en 5} y dura {d:80-130 de 5 en 5} minutos. ¿A qué hora termina? = h + d [hora]'],
  ['tiempo', 3, '{n} sale de casa a las {h:hora 480-530 de 5 en 5} y llega al colegio a las {g:hora h+10-h+40 de 5 en 5}. ¿Cuántos minutos tarda? = g - h minutos'],
  ['tiempo', 3, 'Un partido tiene dos partes de {a:20-45 de 5 en 5} minutos y un descanso de 15 minutos. ¿Cuánto dura en total? = 2 * a + 15 [duración]'],
  ['tiempo', 4, 'El tren sale a las {h:hora 600-900 de 15 en 15} y el viaje dura {a:1-3} h y {b:5-55 de 5 en 5} min. ¿A qué hora llega? = h + a * 60 + b [hora]'],

  ['geometria', 3, 'Un huerto rectangular mide {a:6-30} m de largo y {b:3-a-1} m de ancho. ¿Cuántos metros de valla hacen falta para rodearlo? = 2 * a + 2 * b m'],
  ['geometria', 3, 'Un cuadrado tiene {a:3-25} cm de lado. ¿Cuánto mide su perímetro? = 4 * a cm'],
  ['geometria', 3, 'Un triángulo equilátero tiene {a:4-20} cm de lado. ¿Cuál es su perímetro? = 3 * a cm'],
  ['geometria', 4, '{.l:3-25}El perímetro de un cuadrado mide {p=4*l} cm. ¿Cuánto mide cada lado? = p / 4 cm'],
  ['geometria', 4, 'Un pentágono regular tiene {a:3-15} cm de lado. ¿Cuánto mide su perímetro? = 5 * a cm'],
  ['geometria', 5, 'Una habitación rectangular mide {a:3-8} m de largo y {b:2-a} m de ancho. ¿Cuál es su área? = a * b m²'],
  ['geometria', 5, 'Un patio cuadrado mide {a:4-15} m de lado. ¿Cuántas baldosas de 1 m² hacen falta para cubrirlo? = a * a baldosas'],
  ['geometria', 5, 'Un jardín rectangular mide {a:10-30} m por {b:5-20} m. Cada metro cuadrado de césped cuesta {c:3-9} €. ¿Cuánto cuesta cubrirlo de césped? = a * b * c €'],
  ['geometria', 6, 'Un triángulo tiene {b:4-20 de 2 en 2} cm de base y {h:3-15} cm de altura. ¿Cuál es su área? = b * h / 2 cm²'],

  ['fracciones', 2, '{n} tiene {a:4-40 de 2 en 2} caramelos y regala la mitad. ¿Cuántos caramelos regala? = a / 2 caramelos'],
  ['fracciones', 3, 'En una caja hay {a:8-48 de 4 en 4} galletas y se comen la cuarta parte. ¿Cuántas galletas se comen? = a / 4 galletas'],
  ['fracciones', 4, '{.d:2|3|4|5|6|8|10}{.k:1-d-1}{si mcd(k; d) = 1}En una clase hay {a:12-30 de d en d} alumnos y {k/d} de ellos llevan gafas. ¿Cuántos alumnos llevan gafas? = a / d * k alumnos'],
  ['fracciones', 4, '{.d:2|4|5|10}{.k:1-d-1}{si mcd(k; d) = 1}{n} tiene {a:d*2-d*10 de d en d} € y se gasta {k/d} en un regalo. ¿Cuánto cuesta el regalo? = a / d * k €'],
  ['fracciones', 4, '{.d:2|3|4|5|6|8|10}{.k:1-d-1}{si mcd(k; d) = 1}Un libro tiene {a:d*10-d*30 de d en d} páginas y {n} ha leído {k/d}. ¿Cuántas páginas le faltan por leer? = a - a / d * k páginas'],
  ['fracciones', 4, '{.d:2|3|4|5}{.k:1-d-1}{si mcd(k; d) = 1}Un depósito tiene {a:d*10-d*100 de d en d} litros de agua y se han usado {k/d}. ¿Cuántos litros se han usado? = a / d * k litros'],

  ['decimales', 5, '{n} salta {a:1,20-2,80 de 0,01 en 0,01} m y {n2} salta {b:1,20-2,80 de 0,01 en 0,01} m. ¿Cuántos metros más salta {n}? = a - b m'],
  ['decimales', 5, 'Una corredora hace {a:2,5-9,5 de 0,1 en 0,1} km por la mañana y {b:2,5-9,5 de 0,1 en 0,1} km por la tarde. ¿Cuántos kilómetros recorre en total? = a + b km'],
  ['decimales', 5, 'Una botella tiene {a:0,25|0,33|0,5|1,5} l de agua. ¿Cuántos litros hay en {b:2-12} botellas? = a * b l'],
  ['decimales', 5, '{.b:2-6}{.q:1,25-4,75 de 0,25 en 0,25}Se reparten {a=q*b} kg de cerezas en {b} cajas iguales. ¿Cuántos kilos van en cada caja? = a / b kg'],
  ['decimales', 5, 'Un lápiz cuesta {p:0,35-0,95 de 0,05 en 0,05} €. ¿Cuánto cuestan {b:10|100} lápices? = p * b €'],

  ['porcentajes', 5, 'Una bicicleta cuesta {a:100-500 de 20 en 20} € y tiene un descuento del {p:10|20|25|50} %. ¿Cuántos euros se descuentan? ¿Cuánto cuesta con el descuento? = a * p / 100 € = a - a * p / 100 €'],
  ['porcentajes', 5, 'En un colegio hay {a:200-600 de 20 en 20} alumnos y el {p:5|10|20|25|30|40|75} % va al comedor. ¿Cuántos alumnos van al comedor? = a * p / 100 alumnos'],
  ['porcentajes', 5, 'De {a:200-2000 de 100 en 100} entradas para el concierto se ha vendido el {p:10|20|25|30|40|50|75|80} %. ¿Cuántas entradas quedan por vender? = a - a * p / 100 entradas'],
  ['porcentajes', 5, '{n} tiene que andar {a:400-2000 de 100 en 100} metros y ya ha recorrido el {p:10|20|25|50|75} %. ¿Cuántos metros ha recorrido? = a * p / 100 metros'],
  ['porcentajes', 6, 'En una clase de {a:20|25} alumnos, {b:2-a-2} han aprobado todo. ¿Qué porcentaje de la clase ha aprobado todo? = b * 100 / a %'],
  ['porcentajes', 6, 'Una camiseta costaba {a:10-40} € y ha subido un {p:10|20|50} %. ¿Cuánto cuesta ahora? = a + a * p / 100 €'],

  ['proporcionalidad', 4, '{.u:2-9}{a:2-6} cuadernos cuestan {p=a*u} €. ¿Cuánto cuestan {b:2-12} cuadernos? = p / a * b €'],
  ['proporcionalidad', 4, 'En un plano, cada centímetro son {e:2|5|10|50} metros de verdad. ¿Cuántos metros son {a:3-15} cm del plano? = a * e metros'],
  ['proporcionalidad', 5, '{.u:2-4}Para hacer bizcocho para {a:2-6} personas hacen falta {h=a*u} huevos. ¿Cuántos huevos hacen falta para {b:2-12} personas? = h / a * b huevos'],
  ['proporcionalidad', 5, '{.v:40-90 de 5 en 5}Un coche recorre {d=v*2} km en 2 horas. A la misma velocidad, ¿cuántos kilómetros recorre en {b:3-6} horas? = d / 2 * b km'],
  ['proporcionalidad', 5, '{.t:5-30}Un grifo echa {a:5-20} litros cada minuto. ¿Cuántos minutos tarda en llenar un depósito de {c=a*t} litros? = c / a minutos'],

  ['estadistica', 4, 'Las notas de {n} en tres exámenes son {a:4-10}, {b:4-10} y {c:4-10}. ¿Cuál es su nota media? = (a + b + c) / 3'],
  ['estadistica', 4, 'Durante cuatro días, {n} leyó {a:5-30}, {b:5-30}, {c:5-30} y {d:5-30} páginas. ¿Cuántas páginas leyó de media cada día? = (a + b + c + d) / 4 páginas'],
  ['estadistica', 4, 'Las temperaturas máximas de la semana fueron {a:15-30}, {b:15-30}, {c:15-30}, {d:15-30} y {e:15-30} grados. ¿Cuál es la diferencia entre la más alta y la más baja? = max(a; b; c; d; e) - min(a; b; c; d; e) grados'],
  ['estadistica', 5, 'En cinco partidos, un equipo marcó {a:1-6}, {b:1-6}, {c:1-6}, {d:1-6} y {e:1-6} goles. ¿Cuántos goles marcó de media? = (a + b + c + d + e) / 5 goles'],

  ['enteros', 5, 'A las 8 de la mañana el termómetro marcaba {a:-8--1} °C y a mediodía había subido {b:3-15} grados. ¿Qué temperatura marcaba a mediodía? = a + b °C'],
  ['enteros', 5, '{negativos}Por la tarde había {a:2-10} °C y por la noche la temperatura bajó {b:a+1-a+10} grados. ¿Qué temperatura hizo por la noche? = a - b °C'],
  ['enteros', 5, 'Un edificio tiene {a:3-12} plantas y {b:2-4} sótanos. Un ascensor sube desde el sótano −{b} hasta la planta {a}. ¿Cuántas plantas sube? = a + b plantas'],
];
const TAMANO_CURSO = { 1: 99, 2: 500, 3: 2000, 4: 10000, 5: 50000, 6: 100000 };

function eligeDeBolsa(r, clave, lista) {
  r._bolsas = r._bolsas || {}; // sin repetir enunciado hasta haber usado todos
  if (!r._bolsas[clave] || !r._bolsas[clave].length) r._bolsas[clave] = r.baraja(lista);
  return r._bolsas[clave].pop();
}

ejercicio({
  id: 'problemas', grupo: 'Problemas', nombre: 'Problemas por contenidos', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Lee y resuelve los problemas.', cantidad: 4, columnas: 1,
  opciones: [
    opSel('tema', 'Contenido', 'auto', [['auto', 'Variados, según el curso'], ['operaciones', 'Las cuatro operaciones'], ...TEMAS_PROBLEMA]),
    opSel('nivel', 'Números de', 'ficha', [['ficha', 'El curso de la ficha'], ...[1, 2, 3, 4, 5, 6].map((c) => [String(c), `${c}.º`])]),
    opNum('max', 'Números hasta (0 = según el curso)', 0, 0, 1000000),
    ...OPCIONES_PRESENTACION,
  ],
  gen(r, o) {
    const curso = o.nivel && o.nivel !== 'ficha' ? +o.nivel : o._curso || 3;
    // fichas guardadas con la versión anterior
    const tema = o.tema || { '+': 'suma-resta', '−': 'suma-resta', '+−': 'suma-resta', '×': 'mult-div', '÷': 'mult-div', todas: 'operaciones', dos: 'dos-pasos', fr: 'fracciones', '%': 'porcentajes' }[o.op] || 'auto';
    const delCurso = BANCO_PROBLEMAS.filter((b) => b[1] <= curso);
    let temas = tema === 'auto' ? [...new Set(delCurso.map((b) => b[0]))] : tema === 'operaciones' ? ['suma-resta', 'mult-div'] : [tema];
    const t = eligeDeBolsa(r, 'temas:' + temas.join(), temas);
    let lista = delCurso.filter((b) => b[0] === t);
    if (!lista.length) lista = BANCO_PROBLEMAS.filter((b) => b[0] === t); // contenido elegido por encima del curso
    const plantilla = eligeDeBolsa(r, t + curso, lista.map((b) => b[2]));
    return itemProblema(creaProblema(r, plantilla, o.max || TAMANO_CURSO[curso]), o, plantilla);
  },
});

// ---------- Problemas del docente ----------
const AYUDA_PROBLEMAS = 'Un problema por línea. Entre llaves, los datos que cambian en cada versión: {a:10-50} número del 10 al 50 · {p:1,50-9,90} decimal · {b:2-a} puede usar otra letra · {c:20-200 de 5 en 5} va de 5 en 5 · {f:peras|manzanas} elige una palabra · {t=a*b} dato calculado · {n} un nombre · {si a > b} condición que deben cumplir los datos. Al final, «=» y la operación que da la respuesta con su unidad (otra pregunta, otro «=»). Para que una división salga exacta: {b:2-9} … {a:10-90 de b en b}.';
ejercicio({
  id: 'problemas-propios', grupo: 'Del docente', nombre: 'Problemas propios (con datos que cambian)', cursos: [1, 2, 3, 4, 5, 6],
  enunciado: 'Lee y resuelve los problemas.', cantidad: 3, columnas: 1,
  cantidadFija: (o) => (lineasDe(o.texto).length || 1) * (o.repetir || 1),
  opciones: [
    opTxt('texto', AYUDA_PROBLEMAS,
      '{n} tiene {a:20-60} cromos y regala {b:5-a-5} a su hermano. ¿Cuántos cromos le quedan? = a - b cromos\n' +
      'Un kilo de {f:naranjas|manzanas|peras} cuesta {p:1,20-2,50 de 0,10 en 0,10} €. ¿Cuánto cuestan {k:2-5} kilos? = p * k €\n' +
      '{.m:3-6}Se reparten {a:24-96 de m en m} lápices entre {m} mesas. ¿Cuántos lápices hay en cada mesa? = a / m lápices'),
    opNum('repetir', 'Veces que sale cada problema (con otros datos)', 1, 1, 5),
    ...OPCIONES_PRESENTACION,
  ],
  gen(r, o, k = 0) {
    const lineas = lineasDe(o.texto);
    if (!lineas.length) return { p: '<i>Escribe tus problemas en el panel.</i>', s: '' };
    const txt = lineas[k % lineas.length];
    return itemProblema(creaProblema(r, txt, o.max || 100), o, txt);
  },
});

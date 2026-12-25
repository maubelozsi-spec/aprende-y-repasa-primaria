// Pantalla principal: construir la ficha por secciones, vista previa, soluciones, impresión, Word y plantillas.
'use strict';

const CLAVE_DOC = 'taller-fichas:doc';
const CLAVE_PLANTILLAS = 'taller-fichas:plantillas';
const $ = (s) => document.querySelector(s);

const nuevaSemilla = () => Math.floor(Math.random() * 9000) + 1000;
function seccionNueva(tipo, extra = {}) {
  const e = buscarEjercicio(tipo);
  const opciones = {};
  e.opciones.forEach((op) => (opciones[op.id] = op.def));
  return { tipo, enunciado: e.enunciado, cantidad: e.cantidad, columnas: e.columnas, banco: false, abierta: true, ...extra, opciones: { ...opciones, ...(extra.opciones || {}) } };
}
function docNuevo() {
  return { titulo: 'Ficha de matemáticas', letra: 'normal', curso: 3, centro: '', nombre: true, fecha: true, soluciones: true, verTodos: false, semilla: nuevaSemilla(), version: 'A', secciones: [], miles: '.' };
}

// Una ficha que llega de fuera (plantillas importadas de otro docente, o
// lo guardado en este navegador) se reconstruye campo a campo: solo las
// claves conocidas, números de verdad y valores de las listas cerradas.
// Muchos de estos campos se pintan dentro de atributos HTML sin escapar
// (data-version, class, value...), así que una plantilla manipulada podía
// ejecutar código en la web, que comparte origen con las apps de Firebase.
const LETRAS_OK = ['normal', 'grande', 'muy-grande'];
const MILES_OK = ['.', ' ', ''];
function numeroEntre(v, def, min, max) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : def;
}
function sanearSeccion(s) {
  const e = buscarEjercicio(s.tipo), base = seccionNueva(s.tipo), opciones = {}, o = (s.opciones && typeof s.opciones === 'object') ? s.opciones : {};
  e.opciones.forEach((op) => {
    const v = o[op.id];
    if (op.tipo === 'txt') opciones[op.id] = typeof v === 'string' ? v.slice(0, 5000) : op.def;
    else if (op.tipo === 'chk') opciones[op.id] = typeof v === 'boolean' ? v : op.def;
    else if (op.tipo === 'sel') { const m = op.valores.find(([w]) => String(w) === String(v)); opciones[op.id] = m ? m[0] : op.def; }
    else opciones[op.id] = numeroEntre(v, op.def, Number.isFinite(op.min) ? op.min : -1e9, Number.isFinite(op.max) ? op.max : 1e9);
  });
  return {
    tipo: s.tipo,
    enunciado: typeof s.enunciado === 'string' ? s.enunciado.slice(0, 300) : base.enunciado,
    cantidad: numeroEntre(s.cantidad, base.cantidad, 1, 60),
    columnas: numeroEntre(s.columnas, base.columnas, 1, 6),
    banco: !!s.banco, abierta: !!s.abierta, opciones,
  };
}
function sanearDoc(d) {
  const base = docNuevo(), x = (d && typeof d === 'object') ? d : {};
  const txt = (v, def) => (typeof v === 'string' ? v.slice(0, 200) : def);
  const bool = (v, def) => (typeof v === 'boolean' ? v : def);
  return {
    titulo: txt(x.titulo, base.titulo), centro: txt(x.centro, ''),
    letra: LETRAS_OK.includes(x.letra) ? x.letra : 'normal',
    curso: numeroEntre(x.curso, base.curso, 1, 6),
    nombre: bool(x.nombre, base.nombre), fecha: bool(x.fecha, base.fecha), soluciones: bool(x.soluciones, base.soluciones),
    verTodos: bool(x.verTodos, false), todas: bool(x.todas, false),
    semilla: numeroEntre(x.semilla, base.semilla, 0, 999999999),
    version: ['A', 'B', 'C', 'D'].includes(x.version) ? x.version : 'A',
    miles: MILES_OK.includes(x.miles) ? x.miles : '.',
    secciones: (Array.isArray(x.secciones) ? x.secciones : []).filter((s) => s && buscarEjercicio(s.tipo)).slice(0, 40).map(sanearSeccion),
  };
}

let doc = (() => { try { return sanearDoc(JSON.parse(localStorage.getItem(CLAVE_DOC))); } catch { return docNuevo(); } })();
const guardar = () => localStorage.setItem(CLAVE_DOC, JSON.stringify(doc));

// ---------- Fichas de ejemplo por curso ----------
const EJEMPLOS = {
  1: [['suma', { cantidad: 8, opciones: { c1: 2, c2: 1, llevadas: 'sin' } }], ['resta', { cantidad: 8, opciones: { c1: 2, c2: 1, llevadas: 'sin' } }], ['anterior-posterior', { cantidad: 6, opciones: { max: 99 } }], ['reloj', { cantidad: 4, opciones: { precision: 'media' } }], ['dinero', { cantidad: 2, opciones: { tipo: 'monedasEuro', piezas: 5 } }], ['sumas-dibujos', { cantidad: 4 }], ['problemas', { cantidad: 2, opciones: { tema: 'suma-resta', espacio: 'caja2' } }]],
  2: [['suma', { cantidad: 8, opciones: { c1: 3, c2: 2, llevadas: 'con' } }], ['resta', { cantidad: 8, opciones: { c1: 3, c2: 2, llevadas: 'con' } }], ['tablas', { cantidad: 12, opciones: { desde: 2, hasta: 5 } }], ['series', { cantidad: 3, opciones: { pasoMin: 2, pasoMax: 10, max: 50, sentido: 'asc' } }], ['maquina', { cantidad: 2 }], ['problemas', { cantidad: 2, opciones: { tema: 'auto' } }]],
  3: [['suma', { cantidad: 4, opciones: { c1: 4, c2: 4, llevadas: 'con' } }], ['resta', { cantidad: 4, opciones: { c1: 4, c2: 3, llevadas: 'con' } }], ['multiplicacion', { cantidad: 6, opciones: { c1: 3, c2: 1 } }], ['division', { cantidad: 3, opciones: { c1: 2, c2: 1 } }], ['redondeo', { cantidad: 6, opciones: { a: 'decena', cifras: 3 } }], ['problemas', { cantidad: 2, opciones: { tema: 'auto' } }]],
  4: [['multiplicacion', { cantidad: 6, opciones: { c1: 3, c2: 2 } }], ['division', { cantidad: 3, opciones: { c1: 3, c2: 1, prueba: true } }], ['descomposicion', { cantidad: 4, opciones: { cifras: 6 } }], ['fraccion-equivalente', { cantidad: 8 }], ['unidades', { cantidad: 9, opciones: { mag: 'longitud' } }], ['grafico-barras', { cantidad: 1 }], ['problemas', { cantidad: 2, opciones: { tema: 'auto' } }]],
  5: [['suma', { cantidad: 4, opciones: { c1: 3, c2: 2, dec: 2 } }], ['multiplicacion', { cantidad: 3, opciones: { c1: 3, c2: 2, dec: 1 } }], ['division', { cantidad: 3, opciones: { c1: 4, c2: 2 } }], ['combinadas', { cantidad: 4, opciones: { tipo: 'sin' } }], ['fraccion-operaciones', { cantidad: 6, opciones: { op: '+−' } }], ['potencias', { cantidad: 6 }], ['problemas', { cantidad: 2, opciones: { tema: 'auto' } }]],
  6: [['combinadas', { cantidad: 4, opciones: { tipo: 'con' } }], ['fraccion-operaciones', { cantidad: 6, opciones: { op: 'todas', igualDen: false } }], ['mcd-mcm', { cantidad: 4 }], ['enteros', { cantidad: 9 }], ['porcentajes', { cantidad: 6, opciones: { modo: 'mezcla' } }], ['estadistica', { cantidad: 2 }], ['problemas', { cantidad: 2, opciones: { tema: 'auto' } }]],
};

// ---------- Generación ----------
function semillaSeccion(i) { return (doc.semilla * 7919 + i * 104729 + doc.version.charCodeAt(0) * 15485863) >>> 0; }
function generar() {
  AJUSTES.miles = doc.miles;
  return doc.secciones.map((s, i) => {
    const r = crearAzar(semillaSeccion(i)), e = buscarEjercicio(s.tipo);
    const items = [];
    const n = e.cantidadFija ? e.cantidadFija(s.opciones) : s.cantidad;
    for (let k = 0; k < n; k++) {
      try { items.push(e.gen(r, { ...s.opciones, _curso: doc.curso }, k)); } catch (err) { console.error(err); items.push({ p: '—', s: '—' }); }
    }
    return { s, e, items };
  });
}

function cabeceraHTML(soluciones) {
  const campos = [];
  if (doc.nombre) campos.push('<span>Nombre: <span class="linea-campo largo"></span></span>');
  if (doc.fecha) campos.push('<span>Fecha: <span class="linea-campo"></span></span>');
  return `<header class="ficha-cab">${doc.centro ? `<div class="centro">${esc(doc.centro)}</div>` : ''}<h1>${esc(doc.titulo)}${soluciones ? ' · Soluciones' : ''}</h1>` +
    `<div class="campos">${soluciones ? '' : campos.join('')}<span class="codigo">${doc.curso}.º · Código ${doc.semilla}-${doc.version}</span></div></header>`;
}

function hojaHTML(gen, soluciones) {
  let h = `<div data-version="${doc.version}" class="hoja letra-${doc.letra || 'normal'}${soluciones ? ' hoja-soluciones' : ''}">` + cabeceraHTML(soluciones);
  gen.forEach(({ s, e, items }, i) => {
    h += `<section class="seccion"><h2><span class="num-seccion">${i + 1}</span> ${esc(s.enunciado)}</h2>`;
    h += `<div class="items" style="grid-template-columns:repeat(${s.columnas},1fr)">`;
    items.forEach((it, k) => { h += `<div class="item">${e.sinNumero ? '' : `<span class="num-item">${String.fromCharCode(97 + (k % 26))}${k >= 26 ? Math.floor(k / 26) : ''})</span>`}<div class="cont">${soluciones ? it.s : it.p}</div></div>`; });
    h += '</div>';
    if (s.banco && !soluciones) {
      const resp = items.map((it) => it.t).filter(Boolean);
      if (resp.length) h += `<div class="banco"><b>Banco de respuestas:</b> ${crearAzar(semillaSeccion(i) + 1).baraja(resp).map(esc).join(' · ')}</div>`;
    }
    h += '</section>';
  });
  return h + '</div>';
}

let ultimo = [];
function pintarVista() {
  const actual = doc.version;
  let alumno = '', soluciones = '';
  for (const v of doc.todas ? ['A', 'B', 'C', 'D'] : [actual]) {
    doc.version = v;
    ultimo = generar();
    alumno += hojaHTML(ultimo, false);
    if (doc.soluciones) soluciones += hojaHTML(ultimo, true);
  }
  doc.version = actual;
  $('#vista').innerHTML = doc.secciones.length
    ? alumno + soluciones
    : '<div class="hoja vacia"><p>Añade ejercicios desde el panel de la izquierda o pulsa <b>Ficha de ejemplo</b>.</p></div>';
}

// ---------- Panel ----------
function campoOpcion(op, valor, i) {
  const id = `op-${i}-${op.id}`;
  if (op.tipo === 'txt') return `<label for="${id}">${op.etiqueta}<textarea id="${id}" rows="5" data-sec="${i}" data-op="${op.id}">${esc(valor)}</textarea></label>`;
  if (op.tipo === 'chk') return `<label class="chk"><input type="checkbox" data-sec="${i}" data-op="${op.id}" ${valor ? 'checked' : ''}> ${op.etiqueta}</label>`;
  if (op.tipo === 'sel') return `<label for="${id}">${op.etiqueta}<select id="${id}" data-sec="${i}" data-op="${op.id}">${op.valores.map(([v, t]) => `<option value="${v}" ${String(v) === String(valor) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  return `<label for="${id}">${op.etiqueta}<input id="${id}" type="number" min="${op.min}" max="${op.max}" value="${valor}" data-sec="${i}" data-op="${op.id}" data-num></label>`;
}

function pintarPanel() {
  $('#titulo').value = doc.titulo; $('#curso').value = doc.curso; $('#centro').value = doc.centro;
  $('#nombre').checked = doc.nombre; $('#fecha').checked = doc.fecha; $('#soluciones').checked = doc.soluciones;
  $('#verTodos').checked = doc.verTodos; $('#miles').value = doc.miles; $('#letra').value = doc.letra || 'normal'; $('#todas').checked = !!doc.todas;
  $('#codigo').textContent = `${doc.semilla}-${doc.version}`; $('#version').value = doc.version;

  const sel = $('#nuevo-tipo');
  sel.innerHTML = '<option value="">Elige un tipo de ejercicio…</option>' + GRUPOS.map((g) => {
    const lista = EJERCICIOS.filter((e) => e.grupo === g && (doc.verTodos || e.cursos.includes(Number(doc.curso))));
    return lista.length ? `<optgroup label="${g}">${lista.map((e) => `<option value="${e.id}">${e.nombre}</option>`).join('')}</optgroup>` : '';
  }).join('');

  $('#secciones').innerHTML = doc.secciones.map((s, i) => {
    const e = buscarEjercicio(s.tipo);
    return `<div class="tarjeta${s.abierta ? ' abierta' : ''}">
      <div class="tarjeta-cab"><button class="plegar" data-accion="plegar" data-sec="${i}" aria-expanded="${s.abierta}">${i + 1}. ${e.nombre}</button>
        <span class="botones"><button data-accion="subir" data-sec="${i}" title="Subir" aria-label="Subir">↑</button><button data-accion="bajar" data-sec="${i}" title="Bajar" aria-label="Bajar">↓</button>
        <button data-accion="duplicar" data-sec="${i}" title="Duplicar" aria-label="Duplicar">⧉</button><button data-accion="borrar" data-sec="${i}" title="Quitar" aria-label="Quitar">✕</button></span></div>
      <div class="tarjeta-cuerpo">
        <label>Enunciado<input type="text" value="${esc(s.enunciado)}" data-sec="${i}" data-campo="enunciado"></label>
        <div class="fila2"><label>Ejercicios<input type="number" min="1" max="60" value="${e.cantidadFija ? e.cantidadFija(s.opciones) : s.cantidad}" ${e.cantidadFija ? 'disabled title="Depende del texto"' : ''} data-sec="${i}" data-campo="cantidad" data-num></label>
        <label>Columnas<input type="number" min="1" max="6" value="${s.columnas}" data-sec="${i}" data-campo="columnas" data-num></label></div>
        ${e.opciones.map((op) => campoOpcion(op, s.opciones[op.id], i)).join('')}
        <label class="chk"><input type="checkbox" data-sec="${i}" data-campo="banco" ${s.banco ? 'checked' : ''}> Banco de respuestas al pie</label>
      </div></div>`;
  }).join('');
  pintarPlantillas();
}

function pintarPlantillas() {
  const p = leerPlantillas();
  $('#plantillas').innerHTML = Object.keys(p).length ? Object.keys(p).sort().map((n) => `<li><button data-plantilla="${esc(n)}">${esc(n)}</button><button class="mini" data-borrar-plantilla="${esc(n)}" aria-label="Borrar ${esc(n)}">✕</button></li>`).join('') : '<li class="nota">Aún no hay plantillas guardadas.</li>';
}
const leerPlantillas = () => { try { return JSON.parse(localStorage.getItem(CLAVE_PLANTILLAS)) || {}; } catch { return {}; } };

const historial = [];
let estado = null, ultimoCambio = 0, campoAnterior = null;
function cambio(repintarPanel) {
  const nuevo = JSON.stringify(doc);
  if (estado && nuevo !== estado) {
    // al escribir seguido en un mismo campo se guarda un solo paso
    const el = document.activeElement, escribiendo = el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|number)$/.test(el.type)));
    if (!(escribiendo && el === campoAnterior && Date.now() - ultimoCambio < 1500)) historial.push(estado);
    if (historial.length > 50) historial.shift();
    ultimoCambio = Date.now(); campoAnterior = escribiendo ? el : null;
  }
  estado = nuevo;
  $('#btn-deshacer').disabled = !historial.length;
  guardar(); if (repintarPanel) pintarPanel(); pintarVista();
}
function deshacer() {
  if (!historial.length) return;
  doc = JSON.parse(historial.pop()); estado = JSON.stringify(doc); ultimoCambio = 0;
  $('#btn-deshacer').disabled = !historial.length;
  guardar(); pintarPanel(); pintarVista();
}

// Entradas del panel
document.addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.dataset.sec == null) return;
  const s = doc.secciones[t.dataset.sec];
  let v = t.type === 'checkbox' ? t.checked : t.value;
  if (t.dataset.num != null) { if (v === '') return; v = Math.max(Number(t.min), Math.min(Number(t.max), Number(v))); }
  if (t.dataset.op) s.opciones[t.dataset.op] = v; else s[t.dataset.campo] = v;
  cambio(false);
});
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.accion) {
    const i = Number(b.dataset.sec), L = doc.secciones;
    if (b.dataset.accion === 'plegar') L[i].abierta = !L[i].abierta;
    if (b.dataset.accion === 'subir' && i > 0) [L[i - 1], L[i]] = [L[i], L[i - 1]];
    if (b.dataset.accion === 'bajar' && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]];
    if (b.dataset.accion === 'duplicar') L.splice(i + 1, 0, JSON.parse(JSON.stringify(L[i])));
    if (b.dataset.accion === 'borrar') L.splice(i, 1);
    cambio(true);
  }
  if (b.dataset.plantilla) { doc = sanearDoc(leerPlantillas()[b.dataset.plantilla]); cambio(true); }
  if (b.dataset.borrarPlantilla && confirm(`¿Borrar la plantilla «${b.dataset.borrarPlantilla}»?`)) {
    const p = leerPlantillas(); delete p[b.dataset.borrarPlantilla]; localStorage.setItem(CLAVE_PLANTILLAS, JSON.stringify(p)); pintarPlantillas();
  }
});

const enlazar = (id, campo, conv = (x) => x, panel = false) => $(id).addEventListener('input', (e) => { doc[campo] = conv(e.target.type === 'checkbox' ? e.target.checked : e.target.value); cambio(panel); });
enlazar('#titulo', 'titulo'); enlazar('#centro', 'centro'); enlazar('#curso', 'curso', Number, true);
enlazar('#nombre', 'nombre'); enlazar('#fecha', 'fecha'); enlazar('#soluciones', 'soluciones'); enlazar('#verTodos', 'verTodos', Boolean, true); enlazar('#miles', 'miles'); enlazar('#letra', 'letra');
enlazar('#version', 'version', String, true); enlazar('#todas', 'todas');

$('#nuevo-tipo').addEventListener('change', (e) => { if (!e.target.value) return; doc.secciones.forEach((s) => (s.abierta = false)); doc.secciones.push(seccionNueva(e.target.value)); cambio(true); });
$('#btn-nuevos').addEventListener('click', () => { doc.semilla = nuevaSemilla(); doc.version = 'A'; cambio(true); });
$('#btn-codigo').addEventListener('click', () => {
  const c = prompt('Escribe el código de la ficha (por ejemplo 4821-B):', `${doc.semilla}-${doc.version}`);
  const m = c && c.trim().toUpperCase().match(/^(\d+)(?:-([A-D]))?$/);
  if (m) { doc.semilla = Number(m[1]); doc.version = m[2] || 'A'; cambio(true); } else if (c) alert('Código no válido. Debe ser un número y una letra, como 4821-B.');
});
$('#btn-ejemplo').addEventListener('click', () => {
  if (doc.secciones.length && !confirm('Se sustituirán los ejercicios actuales por una ficha de ejemplo. ¿Continuar?')) return;
  const m = $('#modelo').value, lista = m === 'general' ? EJEMPLOS[doc.curso] : MODELOS[m][doc.curso];
  doc.secciones = lista.map(([t, x]) => seccionNueva(t, { ...x, abierta: false }));
  doc.titulo = m === 'general' ? `Repaso de matemáticas · ${doc.curso}.º` : `${SENTIDOS.find((q) => q[0] === m)[1]} · ${doc.curso}.º`;
  cambio(true);
});
$('#btn-vaciar').addEventListener('click', () => { if (confirm('¿Empezar una ficha nueva vacía?')) { doc = { ...docNuevo(), curso: doc.curso }; cambio(true); } });
$('#btn-imprimir').addEventListener('click', () => window.print());
$('#btn-guardar').addEventListener('click', () => {
  const n = prompt('Nombre de la plantilla:', doc.titulo); if (!n) return;
  const p = leerPlantillas();
  if (p[n] && !confirm('Ya existe una plantilla con ese nombre. ¿Sustituirla?')) return;
  p[n] = doc; localStorage.setItem(CLAVE_PLANTILLAS, JSON.stringify(p)); pintarPlantillas();
});
$('#btn-exportar').addEventListener('click', () => descargar(new Blob([JSON.stringify({ app: 'taller-fichas', plantillas: leerPlantillas() }, null, 1)], { type: 'application/json' }), 'plantillas-taller-fichas.json'));
$('#importar').addEventListener('change', async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const datos = JSON.parse(await f.text());
    if (datos.app !== 'taller-fichas' || !datos.plantillas || typeof datos.plantillas !== 'object') throw new Error();
    const limpias = {};
    Object.keys(datos.plantillas).slice(0, 200).forEach((n) => { limpias[String(n).slice(0, 80)] = sanearDoc(datos.plantillas[n]); });
    localStorage.setItem(CLAVE_PLANTILLAS, JSON.stringify({ ...leerPlantillas(), ...limpias }));
    pintarPlantillas(); alert(`Importadas ${Object.keys(datos.plantillas).length} plantillas.`);
  } catch { alert('Ese archivo no es una copia de plantillas de esta aplicación.'); }
  e.target.value = '';
});

function descargar(blob, nombre) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------- Word: títulos y enunciados como texto editable; cada ejercicio como imagen fiel a la vista ----------
// Con file:// el navegador no deja leer la hoja de estilos, así que se copian los estilos ya calculados de cada elemento
function conEstilos(el) {
  const copia = el.cloneNode(true), orig = [el, ...el.querySelectorAll('*')], dest = [copia, ...copia.querySelectorAll('*')];
  orig.forEach((o, i) => {
    const cs = getComputedStyle(o);
    let st = '';
    for (let k = 0; k < cs.length; k++) st += `${cs[k]}:${cs.getPropertyValue(cs[k])};`;
    dest[i].setAttribute('style', st);
  });
  return copia;
}
async function nodoAPng(el) {
  const { width, height } = el.getBoundingClientRect();
  const w = Math.ceil(width) + 4, h = Math.ceil(height) + 4;
  const xhtml = new XMLSerializer().serializeToString(conEstilos(el));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml">${xhtml}</div></foreignObject></svg>`;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  const k = Math.min(1, 640 / w); // que quepa en el ancho de la página de Word
  return `<img src="${c.toDataURL("image/png")}" width="${Math.round(w * k)}" height="${Math.round(h * k)}" style="vertical-align:top">`;
}
$('#btn-word').addEventListener('click', async () => {
  const boton = $('#btn-word'); boton.disabled = true; boton.textContent = 'Preparando…';
  try {
    let cuerpo = '';
    for (const hoja of $('#vista').querySelectorAll('.hoja')) {
      const soluciones = hoja.classList.contains('hoja-soluciones');
      if (cuerpo) cuerpo += '<br clear="all" style="page-break-before:always">';
      if (doc.centro) cuerpo += `<p style="font-size:9pt;color:#444;text-transform:uppercase">${esc(doc.centro)}</p>`;
      cuerpo += `<h1>${esc(doc.titulo)}${soluciones ? ' · Soluciones' : ''}</h1>`;
      const campos = [!soluciones && doc.nombre ? 'Nombre: __________________________' : '', !soluciones && doc.fecha ? 'Fecha: ____________' : ''].filter(Boolean).join('&nbsp;&nbsp;&nbsp;');
      if (campos) cuerpo += `<p>${campos}</p>`;
      cuerpo += `<p style="font-size:8pt;color:#777;text-align:right;margin:0">${doc.curso}.º · Código ${doc.semilla}-${hoja.dataset.version}</p><hr>`;
      for (const sec of hoja.querySelectorAll('.seccion')) {
        cuerpo += `<h2>${esc(sec.querySelector('h2').textContent.trim())}</h2>`;
        const n = Number((sec.querySelector('.items').style.gridTemplateColumns.match(/repeat\((\d+)/) || [0, 1])[1]);
        const celdas = [];
        for (const it of sec.querySelectorAll('.item')) celdas.push(`<td style="vertical-align:top;padding:4pt;width:${Math.floor(100 / n)}%"><span style="color:#666;font-size:9pt">${esc(it.querySelector('.num-item')?.textContent || '')}</span> ${await nodoAPng(it.querySelector('.cont'))}</td>`);
        let filas = '';
        for (let k = 0; k < celdas.length; k += n) filas += `<tr>${celdas.slice(k, k + n).join('')}</tr>`;
        cuerpo += `<table style="width:100%;border-collapse:collapse">${filas}</table>`;
        const banco = sec.querySelector('.banco'); if (banco) cuerpo += `<p style="border:1px dashed #888;padding:4pt">${banco.innerHTML}</p>`;
      }
    }
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(doc.titulo)}</title>
      <style>@page{size:21cm 29.7cm;margin:1.5cm}body{font-family:Arial,sans-serif;font-size:12pt;background:#fff;color:#000}h1{font-size:18pt;margin:0}h2{font-size:12.5pt;margin:12pt 0 4pt}</style></head><body>${cuerpo}</body></html>`;
    descargar(new Blob(['\ufeff' + html], { type: 'application/msword' }), `${doc.titulo.replace(/[\/:*?"<>|]/g, '')}.doc`);
  } catch (err) {
    console.error(err); alert('No se ha podido preparar el archivo de Word. Usa «Imprimir / PDF».');
  } finally { boton.disabled = false; boton.textContent = 'Descargar Word'; }
});

pintarPanel();
pintarVista();

$('#btn-ayuda').addEventListener('click', () => $('#ayuda').showModal());
$('#modelo').innerHTML = SENTIDOS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
$('#btn-deshacer').addEventListener('click', deshacer);
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); deshacer(); }
});

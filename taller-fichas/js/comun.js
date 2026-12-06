// Utilidades comunes: azar reproducible, formato de números en castellano y dibujos SVG.
'use strict';

// ---------- Azar con semilla (mismo código => misma ficha) ----------
function crearAzar(semilla) {
  let a = semilla >>> 0;
  const r = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.ent = (min, max) => Math.floor(r() * (max - min + 1)) + min;
  r.elige = (lista) => lista[Math.floor(r() * lista.length)];
  r.baraja = (lista) => {
    const l = lista.slice();
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  r.cifras = (n) => n <= 1 ? r.ent(0, 9) : r.ent(10 ** (n - 1), 10 ** n - 1);
  return r;
}

// ---------- Formato ----------
const AJUSTES = { miles: '.' }; // separador de miles: '.', ' ' o ''

function num(n, dec) {
  if (typeof n !== 'number' || !isFinite(n)) return String(n);
  const neg = n < 0;
  let s = dec == null ? String(+Math.abs(n).toFixed(6)) : Math.abs(n).toFixed(dec);
  let [ent, fr] = s.split('.');
  if (AJUSTES.miles && ent.length > 3) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, AJUSTES.miles);
  return (neg ? '−' : '') + ent + (fr ? ',' + fr : '');
}
const euros = (n) => num(n, Number.isInteger(n) ? 0 : 2) + ' €';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hueco = (ancho = 3) => `<span class="hueco" style="min-width:${ancho}em"></span>`;
const sol = (txt) => `<span class="solucion">${txt}</span>`;

function mcd(a, b) { while (b) [a, b] = [b, a % b]; return Math.abs(a); }
const mcm = (a, b) => a / mcd(a, b) * b;
function divisores(n) { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; }
const esPrimo = (n) => n > 1 && divisores(n).length === 2;

function fraccion(n, d) {
  return `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
}

// ---------- Números en letra ----------
const UNI = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
  'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const DEC = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const CEN = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

function letras999(n) {
  if (n === 100) return 'cien';
  const c = Math.floor(n / 100), r = n % 100;
  let s = CEN[c];
  if (r) {
    const t = r < 30 ? UNI[r] : DEC[Math.floor(r / 10)] + (r % 10 ? ' y ' + UNI[r % 10] : '');
    s = (s ? s + ' ' : '') + t;
  }
  return s;
}
// "uno" se apocopa delante de mil/millones: veintiún mil, un millón
const apocope = (s) => s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');

function enLetra(n) {
  if (n === 0) return 'cero';
  const mill = Math.floor(n / 1e6), miles = Math.floor(n / 1000) % 1000, resto = n % 1000;
  const partes = [];
  if (mill) partes.push(mill === 1 ? 'un millón' : apocope(letras999(mill)) + ' millones');
  if (miles) partes.push(miles === 1 ? 'mil' : apocope(letras999(miles)) + ' mil');
  if (resto) partes.push(letras999(resto));
  return partes.join(' ');
}

// ---------- Romanos ----------
function aRomano(n) {
  const t = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [v, l] of t) while (n >= v) { s += l; n -= v; }
  return s;
}

// ---------- Hora en palabras ----------
const HORAS = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
function horaEnPalabras(h, m) {
  const art = (x) => (x % 12 === 1 ? 'la ' : 'las ') + HORAS[x % 12];
  if (m === 0) return art(h) + ' en punto';
  if (m === 15) return art(h) + ' y cuarto';
  if (m === 30) return art(h) + ' y media';
  if (m === 45) return art(h + 1) + ' menos cuarto';
  if (m < 30) return art(h) + ' y ' + enLetra(m);
  return art(h + 1) + ' menos ' + enLetra(60 - m);
}
const hhmm = (h, m) => `${h}:${String(m).padStart(2, '0')}`;

// ---------- Dibujos SVG ----------
function svgReloj(h, m, conAgujas = true, tam = 120) {
  const c = 50;
  let s = `<svg class="dib" viewBox="0 0 100 100" width="${tam}" height="${tam}"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#222" stroke-width="2.5"/>`;
  for (let i = 0; i < 60; i++) {
    const a = i * Math.PI / 30, largo = i % 5 ? 3 : 6;
    s += `<line x1="${c + 44 * Math.sin(a)}" y1="${c - 44 * Math.cos(a)}" x2="${c + (44 - largo) * Math.sin(a)}" y2="${c - (44 - largo) * Math.cos(a)}" stroke="#222" stroke-width="${i % 5 ? 0.8 : 1.6}"/>`;
  }
  for (let i = 1; i <= 12; i++) {
    const a = i * Math.PI / 6;
    s += `<text x="${c + 31 * Math.sin(a)}" y="${c - 31 * Math.cos(a) + 3.5}" font-size="10" text-anchor="middle" font-family="Arial">${i}</text>`;
  }
  if (conAgujas) {
    const am = m * Math.PI / 30, ah = ((h % 12) + m / 60) * Math.PI / 6;
    s += `<line x1="50" y1="50" x2="${c + 22 * Math.sin(ah)}" y2="${c - 22 * Math.cos(ah)}" stroke="#222" stroke-width="4" stroke-linecap="round"/>`;
    s += `<line x1="50" y1="50" x2="${c + 34 * Math.sin(am)}" y2="${c - 34 * Math.cos(am)}" stroke="#222" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  return s + '<circle cx="50" cy="50" r="2.5" fill="#222"/></svg>';
}

function svgFraccion(n, d, forma, tam = 80) {
  let s = '';
  if (forma === 'circulo') {
    s = `<svg class="dib" viewBox="0 0 100 100" width="${tam}" height="${tam}">`;
    if (d === 1) s += `<circle cx="50" cy="50" r="45" fill="${n ? '#9cc3e6' : '#fff'}" stroke="#222" stroke-width="2"/>`;
    for (let i = 0; i < d && d > 1; i++) {
      const a1 = i / d * 2 * Math.PI, a2 = (i + 1) / d * 2 * Math.PI;
      const p = (a) => `${50 + 45 * Math.sin(a)} ${50 - 45 * Math.cos(a)}`;
      s += `<path d="M50 50 L${p(a1)} A45 45 0 ${a2 - a1 > Math.PI ? 1 : 0} 1 ${p(a2)} Z" fill="${i < n ? '#9cc3e6' : '#fff'}" stroke="#222" stroke-width="2"/>`;
    }
  } else {
    const w = 160 / d;
    s = `<svg class="dib" viewBox="0 0 164 44" width="${tam * 1.8}" height="${tam * 0.5}">`;
    for (let i = 0; i < d; i++) s += `<rect x="${2 + i * w}" y="2" width="${w}" height="40" fill="${i < n ? '#9cc3e6' : '#fff'}" stroke="#222" stroke-width="2"/>`;
  }
  return s + '</svg>';
}

// Monedas y billetes en euros (dibujos propios y esquemáticos)
const DINERO = [
  { v: 50, b: true, c: '#e9a46a' }, { v: 20, b: true, c: '#8fb3e0' }, { v: 10, b: true, c: '#e59a9a' }, { v: 5, b: true, c: '#c8c8c8' },
  { v: 2, c: '#e8d27a', borde: '#bbb' }, { v: 1, c: '#ccc', borde: '#e8d27a' }, { v: 0.5, c: '#e8d27a' }, { v: 0.2, c: '#e8d27a' },
  { v: 0.1, c: '#e8d27a' }, { v: 0.05, c: '#d69a6b' }, { v: 0.02, c: '#d69a6b' }, { v: 0.01, c: '#d69a6b' },
];
function svgDinero(valor) {
  const d = DINERO.find((x) => x.v === valor);
  const txt = valor >= 1 ? valor + ' €' : Math.round(valor * 100) + ' c';
  if (d.b) return `<svg class="dib" viewBox="0 0 90 46" width="78" height="40"><rect x="2" y="2" width="86" height="42" rx="4" fill="${d.c}" stroke="#333" stroke-width="1.5"/><text x="45" y="30" font-size="18" font-weight="bold" text-anchor="middle" font-family="Arial">${txt}</text></svg>`;
  const r = valor >= 1 ? 21 : valor >= 0.1 ? 18 : 15;
  return `<svg class="dib" viewBox="0 0 46 46" width="${r * 2}" height="${r * 2}"><circle cx="23" cy="23" r="21" fill="${d.borde || d.c}" stroke="#333" stroke-width="1.5"/>${d.borde ? `<circle cx="23" cy="23" r="14" fill="${d.c}"/>` : ''}<text x="23" y="28" font-size="13" font-weight="bold" text-anchor="middle" font-family="Arial">${txt}</text></svg>`;
}

function svgAngulo(grados, tam = 110) {
  const a = grados * Math.PI / 180;
  const x2 = 50 + 75 * Math.cos(a), y2 = 70 - 75 * Math.sin(a);
  const arco = grados === 90
    ? `<path d="M64 70 L64 56 L50 56" fill="none" stroke="#c33" stroke-width="1.5"/>`
    : `<path d="M${50 + 14} 70 A14 14 0 ${grados > 180 ? 1 : 0} 0 ${50 + 14 * Math.cos(a)} ${70 - 14 * Math.sin(a)}" fill="none" stroke="#c33" stroke-width="1.5"/>`;
  return `<svg class="dib" viewBox="0 -10 140 90" width="${tam * 1.3}" height="${tam * 0.85}"><line x1="50" y1="70" x2="128" y2="70" stroke="#222" stroke-width="2"/><line x1="50" y1="70" x2="${x2}" y2="${y2}" stroke="#222" stroke-width="2"/>${arco}<circle cx="50" cy="70" r="2" fill="#222"/></svg>`;
}

// Cuadrícula con figuras o puntos
function svgCuadricula(cols, filas, contenido, lado = 16, ejes = false) {
  const m = ejes ? 18 : 2, extra = ejes ? 12 : 0;
  const W = cols * lado + m + 4 + extra, H = filas * lado + m + 4;
  let s = `<svg class="dib" viewBox="0 ${-extra} ${W} ${H + extra}" width="${W}" height="${H + extra}">`;
  for (let i = 0; i <= cols; i++) s += `<line x1="${m + i * lado}" y1="2" x2="${m + i * lado}" y2="${2 + filas * lado}" stroke="#bbb" stroke-width="0.7"/>`;
  for (let j = 0; j <= filas; j++) s += `<line x1="${m}" y1="${2 + j * lado}" x2="${m + cols * lado}" y2="${2 + j * lado}" stroke="#bbb" stroke-width="0.7"/>`;
  if (ejes) {
    s += `<line x1="${m}" y1="${2 + filas * lado}" x2="${m + cols * lado}" y2="${2 + filas * lado}" stroke="#222" stroke-width="1.6"/><line x1="${m}" y1="2" x2="${m}" y2="${2 + filas * lado}" stroke="#222" stroke-width="1.6"/>`;
    for (let i = 0; i <= cols; i++) s += `<text x="${m + i * lado}" y="${filas * lado + 15}" font-size="9" text-anchor="middle" font-family="Arial">${i}</text>`;
    for (let j = 1; j <= filas; j++) s += `<text x="${m - 5}" y="${2 + (filas - j) * lado + 3}" font-size="9" text-anchor="end" font-family="Arial">${j}</text>`;
  }
  // contenido recibe una función para pasar coordenadas de cuadrícula a píxeles
  return s + contenido((x) => m + x * lado, (y) => 2 + (ejes ? filas - y : y) * lado) + '</svg>';
}

// Recta numérica: marcas = [{pos (0..1), texto|null}]; null => casilla vacía
function svgRecta(marcas, ancho = 560, huecos = []) {
  let s = `<svg class="dib" viewBox="0 0 ${ancho} 62" width="${ancho}" height="62"><line x1="10" y1="22" x2="${ancho - 10}" y2="22" stroke="#222" stroke-width="2"/>`;
  s += `<path d="M${ancho - 10} 22 l-8 -5 v10 z" fill="#222"/>`;
  for (const mk of marcas) {
    const x = 20 + mk.pos * (ancho - 50);
    s += `<line x1="${x}" y1="14" x2="${x}" y2="30" stroke="#222" stroke-width="1.6"/>`;
    if (mk.texto != null) s += `<text x="${x}" y="48" font-size="13" text-anchor="middle" font-family="Arial">${mk.texto}</text>`;
    else s += `<rect x="${x - 18}" y="35" width="36" height="20" fill="#fff" stroke="#666" stroke-width="1"/>` +
      (mk.sol != null ? `<text class="solsvg" x="${x}" y="50" font-size="12" text-anchor="middle" font-family="Arial">${mk.sol}</text>` : '');
  }
  return s + '</svg>';
}

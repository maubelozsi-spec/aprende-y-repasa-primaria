// Los Faros Apagados — ilustraciones (SVG en línea, sin imágenes).
import { FAROS } from "./aventuras.js";

export const candela = `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" fill="#e9c46a"/><circle cx="30" cy="27" r="13" fill="#f6d7b8"/><path d="M15 26c0-11 7-16 15-16s15 5 15 16c-4-6-9-8-15-8s-11 2-15 8z" fill="#cfd8d6"/><circle cx="25" cy="28" r="1.8" fill="#11313a"/><circle cx="35" cy="28" r="1.8" fill="#11313a"/><path d="M25 34q5 4 10 0" stroke="#11313a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M12 58c2-10 9-15 18-15s16 5 18 15z" fill="#0b5563"/></svg>`;

export function barco(color) {
  return `<svg width="44" height="34" viewBox="0 0 44 34" aria-hidden="true"><path d="M4 24 h36 l-6 9 h-24z" fill="${color}"/><path d="M22 24 V2 L38 22Z" fill="${color}" opacity=".85"/><path d="M22 4 V22 L10 22Z" fill="${color}" opacity=".55"/></svg>`;
}

export function escena(lit) {
  return `<div class="scene ${lit ? "lit" : ""}"><svg viewBox="0 0 480 340" role="img" aria-label="${lit ? "Faro encendido sobre la costa" : "Faro apagado entre la niebla"}">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lit ? "#123f63" : "#6d8a92"}"/><stop offset="1" stop-color="${lit ? "#3e7d8e" : "#b7c7c6"}"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e7383"/><stop offset="1" stop-color="#0b4652"/></linearGradient>
<linearGradient id="bm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd75e" stop-opacity=".85"/><stop offset="1" stop-color="#ffd75e" stop-opacity="0"/></linearGradient></defs>
<rect width="480" height="340" fill="url(#sky)"/>
${lit ? '<g fill="#fff" opacity=".8"><circle cx="60" cy="40" r="1.5"/><circle cx="140" cy="70" r="1.2"/><circle cx="420" cy="30" r="1.6"/><circle cx="230" cy="24" r="1.1"/><circle cx="380" cy="90" r="1.2"/></g>' : ""}
<path d="M0 205 Q90 175 170 196 T340 190 T480 200 V340 H0Z" fill="#7a9a8c" opacity=".55"/>
<rect y="228" width="480" height="112" fill="url(#sea)"/>
<path d="M0 252 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#7fc2c9" stroke-width="2" fill="none" opacity=".6"/>
<path d="M210 340 L250 238 Q300 212 360 222 L440 240 L480 340Z" fill="#c9a56a"/><path d="M250 238 Q300 212 360 222 L370 240 Q310 232 262 252Z" fill="#e2c48a"/>
<g class="beam"><path d="M316 128 L480 70 L480 190Z" fill="url(#bm)"/></g>
<path d="M298 222 L304 136 H328 L334 222Z" fill="#f4f1ea"/><path d="M316 136 H328 L334 222 H316Z" fill="#d8d2c4"/>
<path d="M300 196 H332 L333 208 H299Z M302 166 H330 L331 178 H301Z" fill="#e2453b"/>
<rect x="300" y="116" width="32" height="22" rx="3" fill="#2b4b52"/><rect x="304" y="120" width="24" height="16" rx="2" fill="${lit ? "#ffd75e" : "#5d7479"}"/>
<path d="M296 116 L316 100 L336 116Z" fill="#e2453b"/><rect x="294" y="136" width="44" height="5" fill="#2b4b52"/>
<g fill="#fff"><rect x="60" y="214" width="34" height="22"/><rect x="100" y="208" width="28" height="28"/><rect x="134" y="216" width="40" height="20"/></g>
<g fill="#d8d2c4"><rect x="84" y="214" width="10" height="22"/><rect x="118" y="208" width="10" height="28"/></g>
<g fill="#2b4b52"><rect x="72" y="222" width="6" height="8"/><rect x="108" y="218" width="6" height="8"/><rect x="146" y="222" width="6" height="8"/></g>
<path d="M150 276 h60 l-8 14 h-44z" fill="#e2453b"/><path d="M178 276 V244 L204 270Z" fill="#fff"/><path d="M178 244 V270 L160 270Z" fill="#f4f1ea" opacity=".8"/>
<g class="fogl" fill="#cfd8d6" opacity=".85"><ellipse cx="120" cy="170" rx="160" ry="34"/><ellipse cx="380" cy="150" rx="170" ry="40"/><ellipse cx="250" cy="236" rx="260" ry="26" opacity=".7"/></g>
</svg></div>`;
}

// encendidos: números de faro ya encendidos; actual: el de hoy.
export function mapa(encendidos, actual) {
  const pts = [[60,250],[120,190],[170,262],[240,205],[300,270],[360,200],[420,258],[480,185],[545,245],[600,170]];
  const g = pts.map((p, i) => {
    const n = i + 1, on = encendidos.includes(n), cur = n === actual && !on;
    return `<g transform="translate(${p[0]},${p[1]})">
 ${on ? '<circle r="26" fill="#ffd75e" opacity=".35"/>' : ""}${cur ? '<circle r="24" fill="none" stroke="#e2453b" stroke-width="3" stroke-dasharray="5 5"/>' : ""}
 <path d="M-7 18 L-4 -14 H4 L7 18Z" fill="#f4f1ea"/><path d="M-6 6 H6 L6.5 11 H-6.5Z" fill="#e2453b"/><rect x="-6" y="-22" width="12" height="9" rx="2" fill="${on ? "#ffd75e" : "#5d7479"}"/><path d="M-8 -22 L0 -29 L8 -22Z" fill="#e2453b"/>
 <text y="36" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="Nunito,sans-serif">${n}. ${FAROS[i]}</text></g>`;
  }).join("");
  return `<div class="mapwrap"><svg viewBox="0 0 660 330" role="img" aria-label="Mapa de la costa con los diez faros">
 <rect width="660" height="330" fill="#0b5563"/><path d="M0 0 H660 V120 Q600 150 540 130 T420 140 T300 120 T170 150 T0 130Z" fill="#c9a56a"/><path d="M0 0 H660 V100 Q590 125 530 108 T410 118 T290 100 T160 126 T0 110Z" fill="#e2c48a"/>
 <path d="M60 250 C90 220 100 200 120 190 S160 250 170 262 S220 215 240 205 S280 265 300 270 S340 210 360 200 S400 250 420 258 S460 195 480 185 S520 240 545 245 S580 180 600 170" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round" opacity=".7"/>
 <g fill="#cfd8d6" opacity=".5"><ellipse cx="300" cy="230" rx="300" ry="30"/><ellipse cx="520" cy="200" rx="140" ry="28"/></g>${g}
 <text x="20" y="315" font-size="13" fill="#bfe3e6" font-family="Nunito,sans-serif">Costa de los Diez Faros</text></svg></div>`;
}

export function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function aviso(texto) {
  let c = document.getElementById("toasts");
  if (!c) { c = document.createElement("div"); c.id = "toasts"; document.body.appendChild(c); }
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = texto; c.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

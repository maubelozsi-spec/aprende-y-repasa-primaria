// ============================================================
// Hundir la flota en el plano de coordenadas — motor (sin pantalla).
//
// A diferencia del juego clásico de casillas con letras, aquí los barcos
// ocupan PUNTOS del plano cartesiano (los cruces de la cuadrícula) y cada
// disparo es un par ordenado (x, y): primero el eje horizontal, después el
// vertical. Dos planos, como en matematicas/coordenadas.html:
//   - "1": primer cuadrante, x e y de 0 a 8 (5.º).
//   - "4": los cuatro cuadrantes, x e y de −4 a 4 (6.º).
//
// Se usa en el navegador (window.Flota) y en Node para las pruebas.
// ============================================================
(function (raiz) {
  "use strict";

  const PLANOS = {
    "1": { id: "1", nombre: "Primer cuadrante (5.º)", min: 0, max: 8 },
    "4": { id: "4", nombre: "Los cuatro cuadrantes (6.º)", min: -4, max: 4 },
  };
  // Flota: un barco de 4 puntos, dos de 3 y dos de 2 (14 puntos de 81).
  const FLOTA = [
    { nombre: "Portaaviones", largo: 4 },
    { nombre: "Fragata", largo: 3 },
    { nombre: "Fragata", largo: 3 },
    { nombre: "Lancha", largo: 2 },
    { nombre: "Lancha", largo: 2 },
  ];

  function crearAzar(semilla) {
    let s = (semilla >>> 0) || 1;
    function siguiente() {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return { real: siguiente, entero: (n) => Math.floor(siguiente() * n), elige: (l) => l[Math.floor(siguiente() * l.length)] };
  }

  const clave = (x, y) => x + "," + y;
  const dentro = (plano, x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= plano.min && x <= plano.max && y >= plano.min && y <= plano.max;
  // (−3, 2) con el signo menos tipográfico
  const texto = (x, y) => "(" + String(x).replace("-", "−") + ", " + String(y).replace("-", "−") + ")";

  // Coloca la flota al azar: barcos en horizontal o vertical, sin tocarse
  // (ni en diagonal), como en el juego de siempre.
  function colocarFlota(plano, azar) {
    for (let intento = 0; intento < 200; intento++) {
      const ocupado = new Set(), barcos = [];
      let ok = true;
      for (const tipo of FLOTA) {
        let puesto = false;
        for (let k = 0; k < 300 && !puesto; k++) {
          const horizontal = azar.entero(2) === 0;
          const x0 = plano.min + azar.entero(plano.max - plano.min + 1 - (horizontal ? tipo.largo - 1 : 0));
          const y0 = plano.min + azar.entero(plano.max - plano.min + 1 - (horizontal ? 0 : tipo.largo - 1));
          const puntos = [];
          for (let i = 0; i < tipo.largo; i++) puntos.push(horizontal ? [x0 + i, y0] : [x0, y0 + i]);
          // ni el barco ni sus vecinos (también en diagonal) pueden estar ocupados
          const choca = puntos.some(([x, y]) => {
            for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (ocupado.has(clave(x + dx, y + dy))) return true;
            return false;
          });
          if (choca) continue;
          puntos.forEach(([x, y]) => ocupado.add(clave(x, y)));
          barcos.push({ nombre: tipo.nombre, largo: tipo.largo, puntos: puntos, tocados: [] });
          puesto = true;
        }
        if (!puesto) { ok = false; break; }
      }
      if (ok) return barcos;
    }
    throw new Error("No se ha podido colocar la flota");
  }

  function nuevoTablero(plano, azar) {
    return { barcos: colocarFlota(plano, azar), disparos: {} }; // disparos: clave → "agua" | "tocado" | "hundido"
  }

  function barcoEn(tablero, x, y) {
    return tablero.barcos.find((b) => b.puntos.some(([px, py]) => px === x && py === y)) || null;
  }
  const hundido = (b) => b.tocados.length === b.largo;
  const flotaHundida = (tablero) => tablero.barcos.every(hundido);

  // Dispara a (x, y) sobre `tablero`. Devuelve { resultado, barco, repetido, fin }.
  function disparar(plano, tablero, x, y) {
    if (!dentro(plano, x, y)) return { resultado: "fuera" };
    const k = clave(x, y);
    if (tablero.disparos[k]) return { resultado: tablero.disparos[k], repetido: true };
    const b = barcoEn(tablero, x, y);
    if (!b) { tablero.disparos[k] = "agua"; return { resultado: "agua" }; }
    b.tocados.push(k);
    if (hundido(b)) {
      b.puntos.forEach(([px, py]) => { tablero.disparos[clave(px, py)] = "hundido"; });
      return { resultado: "hundido", barco: b, fin: flotaHundida(tablero) };
    }
    tablero.disparos[k] = "tocado";
    return { resultado: "tocado", barco: b };
  }

  // ---------- la máquina ----------
  // Fácil: dispara al azar, pero si toca un barco sigue por los puntos de
  // al lado. Normal: además busca "a cuadros" (un punto sí y otro no) y,
  // tras dos tocados en línea, sigue esa línea. Nunca dispara junto a un
  // barco ya hundido (ahí no puede haber otro).
  function crearIA(plano, nivel, azar) {
    return { plano: plano, nivel: nivel, azar: azar };
  }

  function puntosLibres(plano, tablero) {
    const r = [];
    for (let x = plano.min; x <= plano.max; x++) for (let y = plano.min; y <= plano.max; y++) {
      if (tablero.disparos[clave(x, y)]) continue;
      // junto a un hundido no puede haber barco
      let junto = false;
      for (let dx = -1; dx <= 1 && !junto; dx++) for (let dy = -1; dy <= 1 && !junto; dy++) {
        if (tablero.disparos[clave(x + dx, y + dy)] === "hundido") junto = true;
      }
      if (!junto) r.push([x, y]);
    }
    return r;
  }

  function eleccionIA(ia, tablero) {
    const plano = ia.plano, azar = ia.azar;
    const libres = puntosLibres(plano, tablero);
    const libre = new Set(libres.map(([x, y]) => clave(x, y)));
    const tocados = Object.keys(tablero.disparos).filter((k) => tablero.disparos[k] === "tocado").map((k) => k.split(",").map(Number));
    if (tocados.length) {
      let candidatos = [];
      if (tocados.length >= 2 && ia.nivel === "normal") {
        const mismaFila = tocados.every(([, y]) => y === tocados[0][1]);
        const mismaCol = tocados.every(([x]) => x === tocados[0][0]);
        if (mismaFila) {
          const xs = tocados.map(([x]) => x), y = tocados[0][1];
          candidatos = [[Math.min.apply(null, xs) - 1, y], [Math.max.apply(null, xs) + 1, y]];
        } else if (mismaCol) {
          const ys = tocados.map(([, y]) => y), x = tocados[0][0];
          candidatos = [[x, Math.min.apply(null, ys) - 1], [x, Math.max.apply(null, ys) + 1]];
        }
        candidatos = candidatos.filter(([x, y]) => libre.has(clave(x, y)));
      }
      if (!candidatos.length) {
        tocados.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
          if (libre.has(clave(x + dx, y + dy))) candidatos.push([x + dx, y + dy]);
        }));
      }
      if (candidatos.length) return azar.elige(candidatos);
    }
    let opciones = libres;
    if (ia.nivel === "normal") {
      const cuadros = libres.filter(([x, y]) => ((x + y) % 2 + 2) % 2 === 0);
      if (cuadros.length) opciones = cuadros;
    }
    return azar.elige(opciones);
  }

  const api = {
    PLANOS: PLANOS, FLOTA: FLOTA, crearAzar: crearAzar, clave: clave, dentro: dentro, texto: texto,
    colocarFlota: colocarFlota, nuevoTablero: nuevoTablero, barcoEn: barcoEn, disparar: disparar,
    hundido: hundido, flotaHundida: flotaHundida, crearIA: crearIA, eleccionIA: eleccionIA, puntosLibres: puntosLibres,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Flota = api;
})(typeof window !== "undefined" ? window : this);

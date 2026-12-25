// ============================================================
// Archipiélago de cifras — motor del juego (sin pantalla).
//
// Un tablero de islas con números. En su turno, cada jugador recibe un
// número objetivo y traza un camino de 3 a 5 islas vecinas (en horizontal
// o en vertical, sin repetir) con una operación entre cada dos islas. Si
// el resultado es exactamente el objetivo, las islas libres del camino
// pasan a ser suyas. No se puede pasar por islas de otro jugador. Cuando
// no quedan islas libres (o nadie puede jugar), gana quien tenga más.
// (No hay victoria por unir orillas: en un tablero de 4×4 un solo camino de
// 4 o 5 islas cruza de lado a lado y la partida acababa en el primer turno.)
//
// Las cuentas se hacen con fracciones exactas (numerador/denominador), así
// que 2,5 + 0,5 da 3 de verdad y 3/8 + 1/8 da 4/8, sin errores de redondeo.
//
// Se usa igual en el navegador (window.Archipielago) y en Node para las
// pruebas (module.exports).
// ============================================================
(function (raiz) {
  "use strict";

  // ---------- fracciones exactas ----------
  function mcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = a % b; a = b; b = t; }
    return a || 1;
  }
  function fr(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    const m = mcd(n, d);
    return { n: n / m, d: d / m };
  }
  const suma = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
  const resta = (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
  const mult = (a, b) => fr(a.n * b.n, a.d * b.d);
  const divi = (a, b) => (b.n === 0 ? null : fr(a.n * b.d, a.d * b.n));
  const igual = (a, b) => a.n === b.n && a.d === b.d;
  const esEntero = (a) => a.d === 1;
  const valorReal = (a) => a.n / a.d;
  // ¿Se escribe con como mucho `k` decimales? (denominador divisor de 10^k)
  const decimalesHasta = (a, k) => Math.pow(10, k) % a.d === 0;

  const SIMBOLO = { "+": "+", "-": "−", "*": "×", "/": "÷" };
  const OPERAR = { "+": suma, "-": resta, "*": mult, "/": divi };

  // ---------- niveles ----------
  // jerarquia: false → se calcula en orden, de izquierda a derecha.
  //            true  → primero × y ÷, después + y − (nivel 3 en adelante).
  const NIVELES = {
    1: {
      id: 1, nombre: "Nivel 1 · Sumas y restas", resumen: "Números del 1 al 9. Solo + y −, en orden.",
      ops: ["+", "-"], jerarquia: false, formato: "entero",
      isla: (azar) => fr(1 + azar.entero(9)),
      pasoValido: (r) => r.n >= 0 && esEntero(r),
      objetivoValido: (v) => esEntero(v) && v.n >= 1 && v.n <= 40,
    },
    2: {
      id: 2, nombre: "Nivel 2 · Las cuatro operaciones", resumen: "Números del 1 al 10. + − × ÷, calculando en orden, de izquierda a derecha.",
      ops: ["+", "-", "*", "/"], jerarquia: false, formato: "entero",
      isla: (azar) => fr(1 + azar.entero(azar.entero(3) === 0 ? 10 : 6)),
      pasoValido: (r) => r.n >= 0 && esEntero(r),
      objetivoValido: (v) => esEntero(v) && v.n >= 1 && v.n <= 120,
    },
    3: {
      id: 3, nombre: "Nivel 3 · Decimales y jerarquía", resumen: "Números enteros y con medio (2,5). Primero × y ÷, después + y −.",
      ops: ["+", "-", "*", "/"], jerarquia: true, formato: "decimal",
      isla: (azar) => decimalAFraccion(azar.elige([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 8, 10])),
      pasoValido: (r) => r.n >= 0 && decimalesHasta(r, 2),
      objetivoValido: (v) => v.n > 0 && valorReal(v) <= 120 && decimalesHasta(v, 1),
    },
    4: {
      id: 4, nombre: "Nivel 4 · Fracciones", resumen: "Fracciones con el mismo denominador. Solo + y −.",
      ops: ["+", "-"], jerarquia: false, formato: "fraccion",
      isla: (azar, den) => fr(1 + azar.entero(den - 1), den),
      pasoValido: (r) => r.n >= 0,
      objetivoValido: (v) => v.n > 0 && valorReal(v) <= 3,
    },
  };
  function decimalAFraccion(x) {
    return fr(Math.round(x * 10), 10);
  }
  const DENOMINADORES = [4, 5, 6, 8, 10, 12];

  // ---------- azar reproducible ----------
  function crearAzar(semilla) {
    let s = (semilla >>> 0) || 1;
    function siguiente() {
      // mulberry32
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      real: siguiente,
      entero: (n) => Math.floor(siguiente() * n),
      elige: (lista) => lista[Math.floor(siguiente() * lista.length)],
    };
  }

  // ---------- formato para mostrar ----------
  function texto(v, formato, den) {
    if (formato === "fraccion") {
      // Se enseña con el denominador de la partida (4/8, no 1/2): es lo que
      // se trabaja con fracciones de igual denominador.
      const num = (v.n * den) / v.d;
      return Number.isInteger(num) ? num + "/" + den : v.n + "/" + v.d;
    }
    if (esEntero(v)) return String(v.n);
    return String(valorReal(v)).replace(".", ",");
  }

  // ---------- evaluar un camino ----------
  // valores: [fr, fr, ...]; ops: ["+", "*", ...] (uno menos que valores).
  // Devuelve { ok, valor, pasos: [texto], motivo } — `ok` false si algún
  // paso no está permitido en el nivel (resta que da negativo, división
  // que no es exacta...). Eso no cuenta como fallo: se explica y se corrige.
  function evaluar(valores, ops, nivel, den) {
    const N = NIVELES[nivel];
    const t = (v) => texto(v, N.formato, den);
    const pasos = [];
    function aplicar(a, op, b) {
      const r = OPERAR[op](a, b);
      if (r === null) return { error: "No se puede dividir entre cero." };
      if (!N.pasoValido(r)) {
        if (r.n < 0) return { error: t(a) + " " + SIMBOLO[op] + " " + t(b) + " da un número negativo: en este juego los resultados no pueden bajar de cero." };
        if (op === "/") return { error: t(a) + " ÷ " + t(b) + " no da exacto. Prueba con otra operación." };
        return { error: t(a) + " " + SIMBOLO[op] + " " + t(b) + " da un número que este nivel no usa." };
      }
      pasos.push(t(a) + " " + SIMBOLO[op] + " " + t(b) + " = " + t(r));
      return { r: r };
    }
    let vs = valores.slice(), os = ops.slice();
    if (N.jerarquia) {
      // Primero multiplicaciones y divisiones, de izquierda a derecha.
      let i = 0;
      while (i < os.length) {
        if (os[i] === "*" || os[i] === "/") {
          const x = aplicar(vs[i], os[i], vs[i + 1]);
          if (x.error) return { ok: false, motivo: x.error, pasos: pasos };
          vs.splice(i, 2, x.r);
          os.splice(i, 1);
        } else i++;
      }
    }
    let acc = vs[0];
    for (let i = 0; i < os.length; i++) {
      const x = aplicar(acc, os[i], vs[i + 1]);
      if (x.error) return { ok: false, motivo: x.error, pasos: pasos };
      acc = x.r;
    }
    return { ok: true, valor: acc, pasos: pasos };
  }

  function expresion(valores, ops, nivel, den) {
    const N = NIVELES[nivel];
    let s = texto(valores[0], N.formato, den);
    for (let i = 0; i < ops.length; i++) s += " " + SIMBOLO[ops[i]] + " " + texto(valores[i + 1], N.formato, den);
    return s;
  }

  // ---------- tablero ----------
  function vecinas(i, tam) {
    const f = Math.floor(i / tam), c = i % tam, r = [];
    if (f > 0) r.push(i - tam);
    if (f < tam - 1) r.push(i + tam);
    if (c > 0) r.push(i - 1);
    if (c < tam - 1) r.push(i + 1);
    return r;
  }
  const sonVecinas = (a, b, tam) => vecinas(a, tam).indexOf(b) !== -1;

  // ¿Puede `jugador` pasar por la celda? (libre o suya)
  const transitable = (celda, jugador) => celda.dueno === null || celda.dueno === jugador;

  // Comprueba la forma del camino (no las cuentas).
  function validarCamino(partida, camino, jugador) {
    const tam = partida.tam;
    if (camino.length < 3) return "Elige al menos 3 islas.";
    if (camino.length > 5) return "Como mucho 5 islas por camino.";
    if (new Set(camino).size !== camino.length) return "No se puede pasar dos veces por la misma isla.";
    for (let k = 0; k < camino.length; k++) {
      if (!transitable(partida.celdas[camino[k]], jugador)) return "No puedes pasar por las islas de otro jugador.";
      if (k > 0 && !sonVecinas(camino[k - 1], camino[k], tam)) return "Cada isla tiene que tocar a la anterior (arriba, abajo, izquierda o derecha).";
    }
    if (!camino.some((i) => partida.celdas[i].dueno === null)) return "Tu camino tiene que pasar por al menos una isla libre.";
    return null;
  }

  function nuevaPartida(opciones) {
    const tam = opciones.tam === 5 ? 5 : 4;
    const nivel = NIVELES[opciones.nivel] ? opciones.nivel : 1;
    const azar = crearAzar(opciones.semilla || Math.floor(Math.random() * 2147483647));
    const den = nivel === 4 ? azar.elige(DENOMINADORES) : 1;
    const celdas = [];
    for (let i = 0; i < tam * tam; i++) celdas.push({ valor: NIVELES[nivel].isla(azar, den), dueno: null });
    return {
      tam: tam, nivel: nivel, den: den, azar: azar,
      jugadores: opciones.jugadores.map((j) => Object.assign({ islas: 0, pistas: 2, fallos: 0, aciertos: 0 }, j)),
      celdas: celdas, turno: 0, turnosJugados: 0, objetivo: null, terminada: false, ganador: null, motivoFin: "",
    };
  }

  // Un camino al azar transitable para el jugador, con al menos una isla libre.
  function caminoAlAzar(partida, jugador) {
    const tam = partida.tam, azar = partida.azar;
    const libres = [];
    partida.celdas.forEach((c, i) => { if (c.dueno === null) libres.push(i); });
    if (!libres.length) return null;
    const largo = 3 + azar.entero(3);
    // Se empieza a veces en una libre y a veces en cualquier transitable.
    let inicio = azar.entero(3) === 0
      ? azar.entero(tam * tam)
      : azar.elige(libres);
    if (!transitable(partida.celdas[inicio], jugador)) inicio = azar.elige(libres);
    const camino = [inicio];
    while (camino.length < largo) {
      const ult = camino[camino.length - 1];
      const opciones = vecinas(ult, tam).filter((v) => camino.indexOf(v) === -1 && transitable(partida.celdas[v], jugador));
      if (!opciones.length) break;
      camino.push(azar.elige(opciones));
    }
    if (camino.length < 3 || !camino.some((i) => partida.celdas[i].dueno === null)) return null;
    return camino;
  }

  // Busca jugadas posibles (camino + operaciones + resultado válido como
  // objetivo). Devuelve hasta `cuantas` distintas, o [] si no hay.
  function buscarJugadas(partida, jugador, cuantas, intentos) {
    const N = NIVELES[partida.nivel], azar = partida.azar, encontradas = [];
    for (let k = 0; k < (intentos || 3000) && encontradas.length < cuantas; k++) {
      const camino = caminoAlAzar(partida, jugador);
      if (!camino) continue;
      const ops = [];
      for (let i = 1; i < camino.length; i++) ops.push(azar.elige(N.ops));
      const valores = camino.map((i) => partida.celdas[i].valor);
      const ev = evaluar(valores, ops, partida.nivel, partida.den);
      if (!ev.ok || !N.objetivoValido(ev.valor)) continue;
      encontradas.push({ camino: camino, ops: ops, valor: ev.valor });
    }
    return encontradas;
  }

  // Islas libres que ganaría y lo grande que queda su territorio: para que
  // la máquina elija con algo de cabeza.
  function puntuarJugada(partida, jugador, jugada) {
    const nuevas = jugada.camino.filter((i) => partida.celdas[i].dueno === null).length;
    const copia = partida.celdas.map((c) => c.dueno);
    jugada.camino.forEach((i) => { if (copia[i] === null) copia[i] = jugador; });
    return nuevas * 10 + alcanceOrillas(copia, partida.tam, jugador);
  }

  // Cuántas filas o columnas distintas abarca el mayor grupo del jugador.
  function alcanceOrillas(duenos, tam, jugador) {
    const visto = new Set();
    let mejor = 0;
    for (let i = 0; i < duenos.length; i++) {
      if (duenos[i] !== jugador || visto.has(i)) continue;
      const filas = new Set(), cols = new Set(), cola = [i];
      visto.add(i);
      while (cola.length) {
        const x = cola.pop();
        filas.add(Math.floor(x / tam)); cols.add(x % tam);
        vecinas(x, tam).forEach((v) => { if (!visto.has(v) && duenos[v] === jugador) { visto.add(v); cola.push(v); } });
      }
      mejor = Math.max(mejor, filas.size, cols.size);
    }
    return mejor;
  }

  function uneOrillas(partida, jugador) {
    return alcanceOrillas(partida.celdas.map((c) => c.dueno), partida.tam, jugador) === partida.tam;
  }

  // Prepara el turno del jugador actual: elige el objetivo (con solución
  // garantizada). Para la máquina, entre varias jugadas elige la mejor.
  function prepararTurno(partida) {
    const j = partida.turno, jugador = partida.jugadores[j];
    const lista = buscarJugadas(partida, j, jugador.tipo === "maquina" ? 12 : 1);
    if (!lista.length) { partida.objetivo = null; return null; }
    let elegida = lista[0];
    if (jugador.tipo === "maquina") {
      lista.sort((a, b) => puntuarJugada(partida, j, b) - puntuarJugada(partida, j, a));
      elegida = lista[0];
    }
    partida.objetivo = { valor: elegida.valor, solucion: elegida };
    return partida.objetivo;
  }

  // Intento del jugador actual. Devuelve:
  //  { estado: "forma", mensaje }       camino mal trazado (no cuenta)
  //  { estado: "invalido", mensaje, pasos } paso no permitido (no cuenta)
  //  { estado: "fallo", valor, pasos }  la cuenta no da el objetivo
  //  { estado: "acierto", valor, pasos, ganadas, gana }
  function intentar(partida, camino, ops) {
    const j = partida.turno;
    const forma = validarCamino(partida, camino, j);
    if (forma) return { estado: "forma", mensaje: forma };
    if (ops.length !== camino.length - 1 || ops.some((o) => NIVELES[partida.nivel].ops.indexOf(o) === -1)) {
      return { estado: "forma", mensaje: "Pon una operación entre cada dos islas." };
    }
    const valores = camino.map((i) => partida.celdas[i].valor);
    const ev = evaluar(valores, ops, partida.nivel, partida.den);
    if (!ev.ok) return { estado: "invalido", mensaje: ev.motivo, pasos: ev.pasos };
    const jugador = partida.jugadores[j];
    if (!igual(ev.valor, partida.objetivo.valor)) {
      jugador.fallos++;
      return { estado: "fallo", valor: ev.valor, pasos: ev.pasos };
    }
    let ganadas = 0;
    camino.forEach((i) => { if (partida.celdas[i].dueno === null) { partida.celdas[i].dueno = j; ganadas++; } });
    jugador.islas += ganadas;
    jugador.aciertos++;
    return { estado: "acierto", valor: ev.valor, pasos: ev.pasos, ganadas: ganadas };
  }

  // Pasa al siguiente jugador y comprueba si la partida ha terminado.
  // Devuelve true si sigue.
  function siguienteTurno(partida, ultimo) {
    partida.turnosJugados++;
    const libres = partida.celdas.filter((c) => c.dueno === null).length;
    if (!libres) return terminarPorIslas(partida, "lleno");
    // Busca el siguiente jugador que tenga alguna jugada posible.
    for (let k = 1; k <= partida.jugadores.length; k++) {
      partida.turno = (partida.turno + 1) % partida.jugadores.length;
      if (prepararTurno(partida)) return true;
    }
    return terminarPorIslas(partida, "bloqueo");
  }

  function terminarPorIslas(partida, motivo) {
    partida.terminada = true;
    partida.motivoFin = motivo;
    const max = Math.max.apply(null, partida.jugadores.map((p) => p.islas));
    const conMax = partida.jugadores.map((p, i) => (p.islas === max ? i : -1)).filter((i) => i !== -1);
    partida.ganador = conMax.length === 1 ? conMax[0] : null; // null = empate
    return false;
  }

  const api = {
    NIVELES: NIVELES, SIMBOLO: SIMBOLO,
    fr: fr, igual: igual, texto: texto, evaluar: evaluar, expresion: expresion,
    vecinas: vecinas, sonVecinas: sonVecinas, validarCamino: validarCamino,
    nuevaPartida: nuevaPartida, prepararTurno: prepararTurno, buscarJugadas: buscarJugadas,
    intentar: intentar, siguienteTurno: siguienteTurno, uneOrillas: uneOrillas, crearAzar: crearAzar,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Archipielago = api;
})(typeof window !== "undefined" ? window : this);

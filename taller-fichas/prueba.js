// Comprobación rápida: node prueba.js — genera todos los ejercicios con muchas semillas y variantes.
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const ctx = vm.createContext({ console });
for (const f of ['comun.js', 'operaciones.js', 'mas-ejercicios.js', 'mas-ejercicios2.js', 'mas-ejercicios3.js', 'mas-ejercicios4.js', 'problemas.js']) vm.runInContext(fs.readFileSync(__dirname + '/js/' + f, 'utf8'), ctx);
vm.runInContext('Object.assign(this,{EJERCICIOS,crearAzar,enLetra,aRomano,horaEnPalabras,num})', ctx);
const { EJERCICIOS, crearAzar, enLetra, aRomano, horaEnPalabras, num } = ctx;

assert.strictEqual(enLetra(21000), 'veintiún mil');
assert.strictEqual(enLetra(1001001), 'un millón mil uno');
assert.strictEqual(enLetra(535), 'quinientos treinta y cinco');
assert.strictEqual(enLetra(100), 'cien');
assert.strictEqual(aRomano(1994), 'MCMXCIV');
assert.strictEqual(horaEnPalabras(3, 45), 'las cuatro menos cuarto');
assert.strictEqual(horaEnPalabras(12, 45), 'la una menos cuarto');
assert.strictEqual(num(12345.5), '12.345,5');

let total = 0;
for (const e of EJERCICIOS) {
  // variantes: valores por defecto y, para cada opción, cada valor posible (o extremos)
  const base = Object.fromEntries(e.opciones.map((o) => [o.id, o.def]));
  const variantes = [base];
  for (const o of e.opciones) {
    const vals = o.tipo === 'sel' ? o.valores.map((v) => v[0]) : o.tipo === 'chk' ? [true, false] : [o.min, o.max];
    for (const v of vals) variantes.push({ ...base, [o.id]: v });
  }
  for (const v of variantes) for (let s = 1; s <= 15; s++) {
    const r = crearAzar(s * 977 + total);
    const t0 = Date.now();
    const it = e.gen(r, { ...v, _curso: (s % 6) + 1 }, s % 4);
    assert(Date.now() - t0 < 3000, `${e.id} tarda demasiado ${JSON.stringify(v)}`);
    assert(it && typeof it.p === 'string' && typeof it.s === 'string', e.id);
    assert(!/undefined|NaN/.test(it.p + it.s), `${e.id} ${JSON.stringify(v)}: ${it.p} / ${it.s}`);
    assert(!/aviso-problema/.test(it.p), `${e.id} no pudo crear un problema ${JSON.stringify(v)}: ${it.p}`);
    total++;
  }
}
// Problemas: cada plantilla del banco, con números de cada curso, tiene que salir siempre bien
vm.runInContext('Object.assign(this,{BANCO_PROBLEMAS,TAMANO_CURSO,creaProblema})', ctx);
const { BANCO_PROBLEMAS, TAMANO_CURSO, creaProblema } = ctx;
let problemas = 0;
for (const [tema, desde, tpl] of BANCO_PROBLEMAS) for (let c = desde; c <= 6; c++) for (let s = 1; s <= 40; s++) {
  const res = creaProblema(crearAzar(s * 131 + c), tpl, TAMANO_CURSO[c]);
  assert(!res.error, `${tema} ${c}.º: ${res.error}
${tpl}`);
  assert(!/undefined|NaN|\{|\}/.test(res.html + res.respuestas.map((x) => x.texto + x.operacion).join()), `${tpl} -> ${res.html}`);
  problemas++;
}
// Problemas del docente
const uno = (tpl, semilla = 7) => creaProblema(crearAzar(semilla), tpl);
let r1 = uno('{n} tiene {a:20-60} cromos y regala {b:5-a-5}. ¿Cuántos le quedan? = a - b cromos');
assert(!r1.error && /cromos$/.test(r1.respuestas[0].texto) && /−/.test(r1.respuestas[0].operacion), JSON.stringify(r1));
r1 = uno('Cuesta {p:1,20-2,50 de 0,10 en 0,10} €. ¿Y {k:2-5} kilos? = p * k €');
assert(/^\d,\d0 €/.test(r1.html.replace(/<[^>]+>/g, '').slice(7)) && / €$/.test(r1.respuestas[0].texto), JSON.stringify(r1));
r1 = uno('{.m:3-6}Hay {a:24-96 de m en m} lápices para {m} mesas. ¿Cuántos en cada una? = a / m lápices = resto(a; m) lápices');
assert(!r1.error && r1.respuestas.length === 2, JSON.stringify(r1));
assert.strictEqual(uno('Hay {a:1-1} gato. ¿Cuántos? = a gatos').respuestas[0].texto, '1 gato');
assert.strictEqual(uno('Hay {a:1-1} lápiz. ¿Cuántos? = a lápices').respuestas[0].texto, '1 lápiz');
assert.strictEqual(uno('Empieza a las {h:hora 600-600} y dura {d:75-75} min. ¿A qué hora acaba? = h + d [hora]').respuestas[0].texto, '11:15');
assert.strictEqual(uno('Son {a:85-85} min. = a [duración]').respuestas[0].texto, '1 h 25 min');
assert.strictEqual(uno('Hay {a:1.500-1.500} kg. = a / 3 kg').respuestas[0].texto, '500 kg');
assert.strictEqual(uno('Gana {a:20-20} y {p:25|25} %. = a * p % + 1').respuestas[0].texto, '6');
assert.strictEqual(uno('Gana {a:20-20} y {b:5-5}. = b * 100 / a %').respuestas[0].texto, '25 %');
assert.strictEqual(uno('Gana {a:3-3} x {b:5-5}. = a x b euros').respuestas[0].texto, '15 euros');
for (const [mal, pista] of [['Sin respuesta {a:1-5}', 'falta la respuesta'], ['{a:1-5} y {b} = a + b', 'no tiene valor'], ['{a:10} = a', 'falta el guion'],
  ['{a:1-5 = a', 'llave'], ['{a:2-9} = (a + 1', 'paréntesis'], ['{a:2-9} {b:10-12} = a / b', 'no sale exacto'], ['{a:2-5} = a - 10', 'negativo'], ['{x:1-5} = x', 'la x']])
  assert(String(uno(mal).error).includes(pista), `${mal} -> ${uno(mal).error}`);


// Ecuaciones: la solución dada cumple la ecuación
const ecu = EJERCICIOS.find((e) => e.id === 'ecuaciones');
for (let i = 0; i < 2000; i++) {
  const it = ecu.gen(crearAzar(i), { pasos: 'mezcla', max: 20 });
  const [ec] = it.p.split(' &nbsp;'), x = Number(it.t.slice(4).replace(/\./g, ''));
  const [izq, der] = ec.replace(/\./g, '').replace(/−/g, '-').replace(/:/g, '/').replace(/(\d)x/g, '$1*x').split('=');
  assert.strictEqual(Function('x', `return ${izq}`)(x), Number(der), ec + ' x=' + x);
}
vm.runInContext('this.ordinal = ordinal', ctx);
assert.strictEqual(ctx.ordinal(17), 'decimoséptimo'); assert.strictEqual(ctx.ordinal(23), 'vigésimo tercero'); assert.strictEqual(ctx.ordinal(40), 'cuadragésimo');
console.log(`OK: ${problemas} problemas del banco revisados.`);
console.log(`OK: ${EJERCICIOS.length} tipos de ejercicio, ${total} ejercicios generados sin errores.`);

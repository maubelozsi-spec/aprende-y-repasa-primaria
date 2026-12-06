// Fichas modelo por cursos, ordenadas por los sentidos matemáticos del currículo (LOMLOE, Andalucía).
'use strict';
const x = (tipo, cantidad, opciones = {}) => [tipo, { cantidad, opciones, ...(opciones.dibujar ? { enunciado: tipo === 'pictograma' ? 'Dibuja el pictograma con los datos de la tabla.' : 'Dibuja el gráfico de barras con los datos de la tabla.' } : {}) }];
const SENTIDOS = [['general', 'Repaso general'], ['numerico', 'Sentido numérico'], ['medida', 'Sentido de la medida'], ['espacial', 'Sentido espacial'], ['algebraico', 'Sentido algebraico'], ['estocastico', 'Sentido estocástico']];
const MODELOS = {
  numerico: {
    1: [x('contar', 6), x('anterior-posterior', 6, { max: 99 }), x('comparar', 9, { cifras: 2 }), x('descomposicion', 4, { cifras: 2 }), x('ordinales', 6, { max: 10 }), x('suma', 6, { c1: 2, c2: 1, llevadas: 'sin' }), x('problemas', 2, { tema: 'suma-resta', espacio: 'caja2' })],
    2: [x('valor-posicional', 6, { cifras: 3 }), x('comparar', 9, { cifras: 3 }), x('ordenar', 3, { cifras: 3 }), x('letra', 4, { cifras: 3 }), x('suma', 6, { c1: 3, c2: 3, llevadas: 'con' }), x('tablas', 12, { desde: 2, hasta: 5 }), x('problemas', 2, { tema: 'auto' })],
    3: [x('valor-posicional', 6, { cifras: 4 }), x('redondeo', 6, { a: 'decena', cifras: 3 }), x('romanos', 6, { max: 50 }), x('multiplicacion', 6, { c1: 3, c2: 1 }), x('division', 3, { c1: 2, c2: 1 }), x('fraccion-dibujo', 4), x('problemas', 2, { tema: 'operaciones' })],
    4: [x('descomposicion', 4, { cifras: 6 }), x('redondeo', 6, { a: 'mezcla', cifras: 5 }), x('fraccion-equivalente', 6), x('fraccion-decimal', 6), x('division', 3, { c1: 3, c2: 1, prueba: true }), x('estimar', 4), x('problemas', 2, { tema: 'dos-pasos' })],
    5: [x('valor-posicional', 6, { cifras: 7, dec: 2 }), x('multiplos-divisores', 6), x('primos', 20), x('potencias', 8), x('fraccion-simplificar', 6), x('porcentajes', 6), x('problemas', 2, { tema: 'auto' })],
    6: [x('enteros', 9), x('mcd-mcm', 4), x('potencias', 8), x('fraccion-operaciones', 6, { op: 'todas', igualDen: false }), x('combinadas', 4, { tipo: 'con' }), x('porcentajes', 6, { modo: 'mezcla' }), x('problemas', 2, { tema: 'porcentajes' })],
  },
  medida: {
    1: [x('reloj', 4, { precision: 'punto' }), x('dinero', 2, { tipo: 'monedasEuro', piezas: 4 }), x('medir', 3, { max: 10 }), x('reloj', 4, { precision: 'media' })],
    2: [x('reloj', 4, { precision: 'media' }), x('dinero', 3, { tipo: 'monedas' }), x('medir', 4), x('termometro', 4), x('problemas', 2, { tema: 'medida' }), x('problemas', 1, { tema: 'tiempo' })],
    3: [x('reloj', 4, { precision: 'cinco' }), x('tiempo-transcurrido', 4), x('unidades', 9, { mag: 'longitud' }), x('dinero', 3), x('termometro', 4), x('problemas', 2, { tema: 'medida' })],
    4: [x('unidades', 9, { mag: 'mezcla' }), x('tiempo-transcurrido', 4), x('perimetro-area', 2), x('compras', 4), x('problemas', 2, { tema: 'tiempo' }), x('problemas', 2, { tema: 'dinero' })],
    5: [x('unidades', 9, { mag: 'mezcla', nivel: 'todas', decimales: true }), x('tiempo-transcurrido', 4), x('perimetro-area', 2), x('escalas', 4), x('problemas', 3, { tema: 'medida' })],
    6: [x('unidades', 9, { mag: 'mezcla', nivel: 'todas', decimales: true }), x('tiempo-transcurrido', 4), x('perimetro-area', 2), x('escalas', 4), x('problemas', 3, { tema: 'geometria' })],
  },
  espacial: {
    1: [x('simetria', 4, { celdas: 5 }), x('sudoku', 2, { tam: '4', dificultad: 'facil' }), x('simetria', 2, { eje: 'horizontal', celdas: 5 })],
    2: [x('poligonos', 4, { max: 6 }), x('simetria', 4), x('area-cuadricula', 4, { pide: 'area', piezas: 1 }), x('sudoku', 2, { tam: '4' })],
    3: [x('poligonos', 6), x('angulos', 6), x('simetria', 4, { eje: 'mezcla' }), x('area-cuadricula', 4)],
    4: [x('angulos', 4, { modo: 'medir' }), x('coordenadas', 1), x('perimetro-area', 2), x('poligonos', 6), x('simetria', 2, { eje: 'mezcla', celdas: 10 })],
    5: [x('angulos', 4, { modo: 'medir' }), x('coordenadas', 1, { modo: 'situar' }), x('perimetro-area', 2), x('area-cuadricula', 4, { piezas: 3 }), x('problemas', 2, { tema: 'geometria' })],
    6: [x('angulos', 4, { modo: 'medir' }), x('coordenadas', 1, { modo: 'situar' }), x('perimetro-area', 2), x('area-cuadricula', 4, { piezas: 3 }), x('problemas', 3, { tema: 'geometria' })],
  },
  algebraico: {
    1: [x('patrones', 3), x('series', 3, { pasoMin: 1, pasoMax: 2, max: 30, sentido: 'asc' }), x('numero-falta', 9, { op: '+', max: 10 }), x('familias', 3, { max: 10 }), x('maquina', 2, { max: 10 }), x('piramide', 4, { pisos: 3, max: 5 })],
    2: [x('patrones', 2), x('series', 3, { pasoMin: 2, pasoMax: 10, max: 100 }), x('numero-falta', 9, { op: '+−', max: 100 }), x('signo-falta', 9, { op: '+−' }), x('maquina', 2), x('tabla-doble', 1, { op: '+' }), x('piramide', 2)],
    3: [x('patrones', 2), x('series', 3, { max: 1000 }), x('numero-falta', 9, { op: 'todas' }), x('signo-falta', 9, { op: 'todas' }), x('maquina', 2, { ops: 'todas' }), x('familias', 3, { tipo: '×', max: 50 }), x('cruces', 2, { max: 50 })],
    4: [x('series', 3, { pasoMax: 100, max: 10000 }), x('numero-falta', 9, { op: 'todas', max: 1000 }), x('maquina', 2, { ops: '×÷' }), x('cruces', 2, { ops: '+−', max: 100 }), x('cifras-ocultas', 6, { op: 'mezcla', cifras: 4 }), x('combinadas', 4, { tipo: 'sin' })],
    5: [x('series', 3, { decimales: true }), x('combinadas', 4), x('numero-falta', 9, { op: 'todas', max: 10000 }), x('cruces', 2, { ops: '+−', max: 1000 }), x('ecuaciones', 6), x('proporcionalidad', 2, { modo: 'tabla' }), x('cuadrado-magico', 2)],
    6: [x('series', 3, { decimales: true }), x('combinadas', 4, { tipo: 'con' }), x('numero-falta', 9, { op: 'todas', max: 10000 }), x('cruces', 2, { ops: '+−', max: 1000 }), x('ecuaciones', 6, { pasos: 'mezcla' }), x('proporcionalidad', 3), x('cuadrado-magico', 2, { base: 50 })],
  },
  estocastico: {
    1: [x('pictograma', 1, { categorias: 3 }), x('pictograma', 1, { dibujar: true, categorias: 3 })],
    2: [x('pictograma', 1, { vale: '2' }), x('grafico-barras', 1), x('grafico-barras', 1, { dibujar: true })],
    3: [x('grafico-barras', 1, { escala: '2' }), x('probabilidad', 4), x('grafico-barras', 1, { dibujar: true })],
    4: [x('grafico-barras', 1, { escala: '5' }), x('probabilidad', 4), x('problemas', 2, { tema: 'estadistica' })],
    5: [x('estadistica', 4), x('grafico-barras', 1, { escala: '10' }), x('probabilidad', 4, { modo: 'fraccion' }), x('problemas', 2, { tema: 'estadistica' })],
    6: [x('estadistica', 4), x('probabilidad', 4, { modo: 'fraccion' }), x('grafico-barras', 1, { dibujar: true, escala: '10' }), x('problemas', 2, { tema: 'estadistica' })],
  },
};

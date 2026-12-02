// ============================================================
// Notas de Plástica de 5.º A, B y C transcritas de las hojas de
// registro del docente (fotos del 2 de diciembre de 2026). Solo se
// usan la primera vez: al abrir la pestaña «Plástica» sin datos
// guardados se cargan en el cuaderno, y a partir de ahí se editan allí.
//
// Formato de cada nota (texto): "8", "8.5", "9+1" (nota más un punto
// extra), "—" (no se valora). Vacío = sin nota todavía. El 0 es «no lo
// trajo el día de entrega»; si lo entrega después se le pone un 5 y se
// marca como entregado fuera de plazo con una t: "5t" (en el papel, un 0
// con un 5 encima).
//
// Dudas al transcribir (marcadas para revisar):
//   5.º A, n.º 1, Planeta inventado: número repasado; se lee 9.
//   5.º C, n.º 3, Monstruo: 9 escrito sobre otra cifra; se lee 9.
//   5.º B: debajo de la tabla hay un 9 (Planeta) y un 8 (Laboratorio)
//          fuera de las filas; no se han incluido.
// ============================================================

// Entregas fuera de plazo marcadas después de la primera carga: si el
// cuaderno ya tenía estas notas como "5", pasan a "5t" una sola vez.
const CE_PLASTICA_TARDE = {
  "5A": [[7, "t1"], [22, "t1"], [22, "t3"]],
  "5B": [[2, "t1"], [8, "t4"], [14, "t4"], [18, "t2"], [18, "t4"], [19, "t2"]],
};

const CE_PLASTICA_INICIAL = {
  orden: ["5A", "5B", "5C"],
  grupos: {
    "5A": {
      nombre: "5.º A",
      trabajos: [
        { id: "t1", nombre: "Sistema Solar" },
        { id: "t2", nombre: "Planeta inventado" },
        { id: "t3", nombre: "Bioma" },
      ],
      filas: [
        ["8", "9", "6"], ["9", "7", "6"], ["0", "", ""], ["7", "7", "7"], ["0", "8", "8"],
        ["9", "10", "7"], ["5t", "0", "9"], ["8", "6", "7"], ["10", "10", "10+1"], ["9", "9", "10+1"],
        ["8.5", "0", "7"], ["10", "10", "10"], ["9", "8", "8"], ["0", "7", "0"], ["10", "10", "10"],
        ["10", "9", "10"], ["10", "9", "10"], ["9", "10", "10"], ["0", "8", "6"], ["10", "9", "10"],
        ["0", "0", "0"], ["5t", "10", "5t"], ["9", "9", "6"], ["10", "10", "10"], ["0", "9", "9"],
      ],
    },
    "5B": {
      nombre: "5.º B",
      trabajos: [
        { id: "t1", nombre: "Sistema Solar" },
        { id: "t2", nombre: "Planeta inventado" },
        { id: "t3", nombre: "Laboratorio: Monstruo" },
        { id: "t4", nombre: "Bioma" },
        { id: "t5", nombre: "Curvas de nivel" },
      ],
      filas: [
        ["9+1", "10", "9", "10", "9"], ["5t", "5", "5", "0", ""], ["9+1", "9", "10", "10", "8"],
        ["8.5", "9", "7", "0", "0"], ["7.5", "7", "8", "8", "9"], ["10", "10+1", "10", "10", "10"],
        ["9", "9", "10", "8", "8"], ["8.5", "9", "8", "5t", "8"], ["9", "9", "9", "9+1", "10"],
        ["9.5", "9", "8.5", "9", ""], ["2", "6", "", "", "0"], ["7", "7.5", "7", "7.5", "0"],
        ["9.5", "9.5", "9.5", "6", "8"], ["9.5", "8", "9", "5t", "8"], ["9+1", "8.5", "10", "9", "9"],
        ["9", "10+1", "9.5", "10", "10"], ["10", "10", "9", "8", ""], ["8", "5t", "8", "5t", "9"],
        ["9+1", "5t", "9", "9", ""], ["9", "9", "9", "9.5", "10"], ["8.5", "10", "8.5", "8", "10"],
        ["9.5", "9.5", "9", "10", "10"], ["9.5", "9.5", "9", "10", "10"], ["7.5", "7", "6", "8", "6"],
        ["9.5", "8", "10", "10", ""],
      ],
    },
    "5C": {
      nombre: "5.º C",
      trabajos: [
        { id: "t1", nombre: "Sistema Solar" },
        { id: "t2", nombre: "Planeta inventado" },
        { id: "t3", nombre: "Monstruo" },
      ],
      filas: [
        ["8", "10", ""], ["8", "8", "8"], ["8", "8", "9"], ["0", "—", "—"], ["9", "8", "9"],
        ["8", "8", "7"], ["9.5", "", ""], ["9", "9", "10"], ["9", "7", "9"], ["8", "8", "8"],
        ["9", "10+1", "10"], ["9", "10", "9"], ["9", "9", "9"], ["9", "8", "8"], ["8", "8", ""],
        ["8.5", "10", "9"], ["8", "9", "9"], ["0", "8", "7"], ["9.5", "9", "9"], ["9", "10", "10"],
        ["9.5", "10", "9"], ["8.5", "10", "9"], ["9.5", "10", "10"], ["10", "9", "8.5"], ["7", "8", "8"],
      ],
    },
  },
};

// ============================================================
// Los Faros Apagados — contenido de las aventuras.
//
// Cada faro es un bloque de datos; el motor (alumno.js) y el panel
// (docente.js) son los mismos para los diez. Para añadir un faro basta
// con añadir su objeto a AVENTURAS con la misma forma.
// ============================================================

export const CUADRILLAS = [
  { id: "c1", nombre: "Gaviotas", color: "#e2453b" },
  { id: "c2", nombre: "Delfines", color: "#0e7383" },
  { id: "c3", nombre: "Charranes", color: "#d98c1c" },
  { id: "c4", nombre: "Meros", color: "#5b6fd6" },
  { id: "c5", nombre: "Pulpos", color: "#b54791" },
  { id: "c6", nombre: "Caballitos", color: "#2f9a63" },
];

export const ROLES = [
  ["Coordinador/a", "Da la palabra y cuida que hable todo el mundo."],
  ["Secretario/a", "Escribe en el ordenador lo que decide la cuadrilla."],
  ["Portavoz", "Lee y defiende vuestras respuestas en el Consejo."],
  ["Guardián/a del tiempo", "Vigila el reloj de cada parte."],
];

export const FAROS = ["Cazo", "Seis Llaves", "Flor", "Cable", "Paloma", "Sabias", "Reparto", "Urna", "Balanza", "Red"];

// Máximo de luz por aventura: 3 escenas × 3 + misión 3 + ayuda 2 + roles 1.
export const LUZ_MAXIMA = 15;
// Gran Faro: 600 de luz entre toda la clase a lo largo del curso.
export const META_GRAN_FARO = 600;

export const CONSEJOS_RAPIDOS = [
  "¿Habéis pensado en cómo se siente la otra persona?",
  "¿Qué pasaría después si hacéis eso?",
  "Probad a escribir la razón con «porque».",
  "¿Hay otra opción que no esté en la lista?",
  "¡Buena idea! Contadla en el Consejo.",
];

export const AVENTURAS = {
  1: {
    n: 1, faro: "Faro del Cazo", valor: "Empatía", pueblo: "Las Salinas", protagonista: "Nico",
    llegada: [
      "Bienvenidos a Las Salinas. Aquí el faro se apagó el día de la fiesta del pueblo, y desde entonces la niebla no se va.",
      "En este pueblo vive Nico, que siempre lleva un cazo atado al cuerpo. La gente ya no le ve a él: solo ve el cazo. Antes de desembarcar, vamos a ver qué le pasó a otro niño que también arrastraba uno.",
    ],
    video: {
      t: "El cazo de Lorenzo (cuento animado, 5 min)",
      u: "https://www.youtube.com/watch?v=TaLSKNCjq74",
      q: [
        "¿Qué crees que representa el cazo?",
        "¿Por qué la gente deja de ver a Lorenzo y solo ve el cazo?",
        "La persona que le ayuda, ¿le quita el cazo o le enseña a llevarlo?",
      ],
    },
    escenas: [
      { t: "El pregón de la fiesta", min: 10,
        txt: "Nico tiene que leer el pregón en la plaza. A la tercera línea se traba. Dos chavales se ríen bajito y uno grita: «¡Venga, que es fácil!». Nico se pone rojo y se queda callado. Vuestra cuadrilla está en primera fila.",
        o: [
          ["Esperamos en silencio, mirándole normal, sin terminar la frase por él.", "Nico respira y sigue. Tarda, pero llega al final. Al bajar, os mira de reojo: se ha dado cuenta de que nadie le metió prisa."],
          ["Le soplamos las palabras que le cuestan para que acabe antes.", "Nico acaba antes, sí. Pero cuando baja dice en voz muy baja: «Me las sabía». Ayudar deprisa no siempre es ayudar."],
          ["Vamos a hablar con los que se ríen para que paren.", "Los chavales se callan, aunque uno protesta. Mientras tanto Nico sigue solo en el escenario, sin saber si alguien le está escuchando."],
        ] },
      { t: "Escondido en el faro", min: 10,
        txt: "Después del pregón, Nico se esconde en lo alto del faro apagado. Candela os dice: «Subid vosotros. A mí ya me ha oído demasiadas veces».",
        o: [
          ["Le decimos que no pasa nada, que no se ponga así.", "Nico se encoge de hombros: «Eso me dice todo el mundo». Cuando alguien te dice que no pasa nada, a veces oyes que lo tuyo no importa."],
          ["Le preguntamos qué le ayudaría y le escuchamos sin interrumpir.", "Nico tarda en hablar. Luego cuenta que le ayuda que le esperen y que le miren normal. Lo apuntáis: es la primera instrucción de su manual."],
          ["Le contamos algo que a nosotros nos costó mucho.", "Nico escucha y pregunta cómo lo superasteis. No es lo mismo que lo suyo, pero ya no se siente el único con un cazo."],
        ] },
      { t: "La reunión del pueblo", min: 10,
        txt: "El alcalde propone que Nico no lea nunca más en público, «para que no lo pase mal». Muchos vecinos aplauden. Os preguntan qué opina vuestra cuadrilla.",
        o: [
          ["Estamos de acuerdo: así Nico no sufre.", "Se aprueba. Nico ya no lee, pero tampoco le preguntan nada más. Le han quitado el cazo… y con él, la voz."],
          ["Proponemos que decida Nico si lee y cómo: preparándolo antes o con alguien al lado.", "Nico elige leer el año que viene con dos semanas de ensayo. El alcalde apunta su nombre en el programa de la fiesta."],
          ["Proponemos que la cuadrilla entera lea el pregón con él.", "La idea gusta. Nico pregunta: «¿Y si me trabo igual?». Vuestra respuesta decidirá si de verdad es ayuda o es taparle."],
        ] },
    ],
    mision: {
      t: "El manual de instrucciones de Nico", min: 25,
      txt: "Nico os deja su manual a medias. Escribid tres compromisos concretos para tratarle bien. Un compromiso es algo que vais a hacer, no un halago: «No terminaré tus frases cuando leas» sí sirve; «Seremos tus amigos» no.",
      papel: "Mientras tanto, cada alumno puede dibujar su propio cazo en la Hoja 2 de la ficha de papel. Esa hoja es solo suya y no se lee en voz alta.",
    },
    frase: "Nadie elige su cazo, pero todos podemos ayudar a llevarlo.",
    insignia: "Escudo del Cazo",
    siguiente: "Faro de las Seis Llaves (derechos y deberes)",
  },
};

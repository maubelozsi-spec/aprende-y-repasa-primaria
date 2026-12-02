// ============================================================
// Valoración del proceso de enseñanza-aprendizaje y de la práctica
// docente: las tres fichas del centro (CEIP San Indalecio), copiadas
// tal cual del documento en papel. Cada SdA de cada área se valora con
// ellas: un nivel (1, 2 o 3) por indicador y propuestas de mejora por
// ficha. Lo usa js/cuaderno.js (pestaña «Práctica docente»).
// Entre ** van las palabras que el original destaca en negrita.
// ============================================================

const CE_PRACTICA_TITULO = "VALORACIÓN DEL PROCESO DE ENSEÑANZA-APRENDIZAJE Y DE LA PRÁCTICA DOCENTE.";

const CE_PRACTICA = [
  {
    id: "tareas",
    titulo: "TIPOLOGÍA DE TAREAS",
    niveles: ["Nivel 1: Inicial / Mecánico", "Nivel 2: En Desarrollo", "Nivel 3: Avanzado"],
    indicadores: [
      { id: "nivel_cognitivo", label: "Nivel Cognitivo", d: [
        "Tareas basadas mayoritariamente en recordar y comprender (copiar, enumerar).",
        "Incluye tareas de aplicación y análisis, pero de forma puntual.",
        "Prioriza tareas de **creación, evaluación y análisis** (proyectos, debates).",
      ] },
      { id: "contextualizacion", label: "Contextualización", d: [
        "Tareas descontextualizadas, basadas únicamente en el libro de texto.",
        "Tareas con ejemplos cercanos, pero sin una conexión real con el entorno.",
        "Tareas insertas en **situaciones de aprendizaje reales** y significativas para el alumno.",
      ] },
      { id: "diversidad", label: "Atención a la Diversidad", d: [
        "Tarea única para todo el grupo sin adaptaciones de acceso o ejecución.",
        "Ofrece apoyos visuales o materiales extra, pero la tarea final es la misma.",
        "**Diseño Universal**: Múltiples formas de implicación, representación y acción/expresión.",
      ] },
      { id: "agrupamientos", label: "Agrupamientos", d: [
        "Trabajo eminentemente individual y silencioso.",
        "Trabajo en parejas o grupos de forma esporádica sin roles claros.",
        "Uso sistemático del **aprendizaje cooperativo** con roles y objetivos comunes.",
      ] },
    ],
  },
  {
    id: "metodologia",
    titulo: "ENFOQUES METODOLÓGICOS EMPLEADOS.",
    niveles: ["Nivel 1: Tradicional / Directivo", "Nivel 2: Ecléctico / Mixto", "Nivel 3: Activo / Transformador"],
    indicadores: [
      { id: "protagonismo", label: "Protagonismo del Aprendizaje", d: [
        "El docente es el centro; el alumno escucha y reproduce.",
        "El docente explica, pero permite cierta participación y preguntas.",
        "El **alumno es el centro**; el docente actúa como guía, facilitador y provocador.",
      ] },
      { id: "espacio", label: "Gestión del Espacio", d: [
        "Disposición en filas enfrentadas a la pizarra. Espacios estáticos.",
        "Cambios puntuales de sitio para actividades específicas.",
        "**Espacios flexibles** (rincones, ambientes, agrupamientos variables) que se adaptan a la actividad.",
      ] },
      { id: "tiempo", label: "Gestión del Tiempo", d: [
        "Tiempos rígidos marcados por el timbre y el libro de texto.",
        "Cierta flexibilidad si una actividad interesa, pero supeditada al horario.",
        "**Tiempos fluidos**; se respetan los ritmos de aprendizaje y la profundidad de la tarea.",
      ] },
      { id: "interdisciplinariedad", label: "Interdisciplinariedad", d: [
        "Áreas estancas. No hay conexión entre las áreas.",
        "Se mencionan conexiones, pero se trabajan de forma separada.",
        "**Enfoque globalizador.** Se trabaja por proyectos (ABP), retos o centros de interés.",
      ] },
      { id: "clima", label: "Clima de Aula y Motivación", d: [
        "Motivación extrínseca (premios/castigos). Silencio absoluto como meta.",
        "Intento de motivar con juegos esporádicos. Gestión basada en normas impuestas.",
        "**Motivación intrínseca**. Clima de confianza donde el error es parte del proceso y hay curiosidad.",
      ] },
    ],
  },
  {
    id: "recursos",
    titulo: "USO DE RECURSOS DIDÁCTICOS",
    niveles: ["Nivel 1: Limitado / Analógico", "Nivel 2: En Transición", "Nivel 3: Enriquecido / Estratégico"],
    indicadores: [
      { id: "soportes", label: "Diversidad de Soportes", d: [
        "Uso casi exclusivo de papel y lápiz (fichas, libro de texto).",
        "Alterna el libro con algún recurso digital o manipulativo puntual.",
        "Equilibrio entre **recursos manipulativos, audiovisuales, digitales y bibliográficos**.",
      ] },
      { id: "manipulativo", label: "Material Manipulativo", d: [
        "Ausente o restringido a la decoración del aula.",
        "Disponible, pero su uso es dirigido y solo para alumnos con dificultades.",
        "**Uso sistemático y libre**. El material (regletas, bloques, juegos) es clave para construir conceptos.",
      ] },
      { id: "tic", label: "Integración de las TIC", d: [
        "Uso de la PDI solo como \"proyector\" de vídeos o libros digitales.",
        "Los alumnos usan dispositivos para buscar información de forma guiada.",
        "**TIC como herramienta de creación** (robótica, diseño, edición, investigación) y no solo de consumo.",
      ] },
      { id: "adaptabilidad", label: "Adaptabilidad", d: [
        "Recurso único para todos. No hay alternativas para diferentes capacidades.",
        "Se ofrecen versiones simplificadas de los mismos materiales.",
        "**Multisensorialidad**. Los recursos atienden a diferentes vías de entrada (visual, auditiva, cinestésica).",
      ] },
    ],
  },
];

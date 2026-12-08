// Secciones nuevas: Plan de actuación · Equipo completo · Mapas · Sociedad · Armas y seguridad
// Se insertan en el orden lógico dentro de SECCIONES.
(function () {
  const { aviso, peligro, nota, fuente, lista, pasos, check, tabla } = window.H;
  const insertarTras = (idPrevio, sec) => {
    const i = SECCIONES.findIndex((s) => s.id === idPrevio);
    SECCIONES.splice(i + 1, 0, sec);
  };

  // =====================================================================
  insertarTras("primero", {
    id: "plan",
    titulo: "Plan de actuación",
    icono: "📋",
    color: "#b03a2e",
    resumen: "Qué hacer en cada fase, cuánto tiempo quedarse en casa, cuándo salir y tu plan familiar rellenable.",
    articulos: [
      {
        id: "plan-fases",
        titulo: "Plan por fases: de la primera hora a semanas",
        html: `
<p>Una crisis no es un momento, es una secuencia. Lo que hay que hacer cambia con el tiempo. Este plan sirve para un apagón largo, un corte de suministros o el inicio de una crisis grave. Adáptalo con <a href="#/plan-familiar">tu plan familiar</a>.</p>
<h3>Antes (hoy)</h3>
${check([
  "Plan familiar escrito e impreso (puntos de encuentro, teléfonos, medicación).",
  "Agua para al menos 3 días, mejor 7 (la agencia sueca recomienda «al menos una semana»).",
  "Comida que no necesite frío para 1–2 semanas.",
  "Radio de pilas, linternas, powerbanks cargados.",
  "Medicación crónica de reserva.",
  "Efectivo en billetes pequeños.",
  "Depósito del coche por encima de la mitad.",
  "Guía impresa (Ajustes → Imprimir todo) y mapas en papel y en el móvil.",
  "Conocer a los vecinos y saber quién es vulnerable.",
])}
<h3>Hora 0–1: reaccionar</h3>
${check([
  "Seguridad: ¿hay fuego, gas, humo, derrumbe, agua subiendo? Si es así, salir.",
  "Reunir a la familia o confirmar dónde está cada uno (SMS cortos).",
  "Radio encendida: averiguar qué pasa y su alcance.",
  "Llenar recipientes de agua mientras salga por el grifo.",
  "No abrir frigorífico ni congelador. Desenchufar aparatos sensibles.",
  "Anotar la hora de inicio (Herramientas → Cronómetro de apagón).",
])}
<h3>Horas 1–24: organizarse</h3>
${check([
  "Decidir: ¿quedarse o irse? (ver «Cuánto tiempo en casa» y «Cuándo salir»).",
  "Inventario rápido: agua, comida, medicación, pilas, combustible.",
  "Comer primero lo del frigorífico.",
  "Preparar la habitación principal (calor o fresco según la estación).",
  "Visitar a vecinos mayores o solos.",
  "Si hay que hacer una salida (farmacia, recoger a alguien), hacerla pronto y de día.",
  "Escuchar la radio a horas fijas; ahorrar batería del móvil.",
])}
<h3>Días 2–3: aguantar con orden</h3>
${check([
  "Rutina diaria: horas fijas de comida, descanso, radio, tareas.",
  "Racionar con criterio (no el agua de beber).",
  "Pasar a lo del congelador; después, despensa.",
  "Higiene: manos, WC de emergencia si no hay agua, basura cerrada.",
  "Organizarse con vecinos: información, agua, cocina común, cuidado de vulnerables.",
  "Vigilar la salud de todos (hidratación, temperatura corporal, medicación).",
])}
<h3>Días 4–14: autosuficiencia prolongada</h3>
${check([
  "Conseguir y potabilizar agua (lluvia, fuentes; desinfectar siempre).",
  "Cocina eficiente: caja de calor retenido, cocina cohete en el exterior.",
  "Turnos de tareas y de descanso; cuidar el sueño y el ánimo.",
  "Recargar con solar o con el coche (en el exterior).",
  "Información verificada: puntos de reparto, centros sanitarios abiertos.",
  "Plantear una evacuación ordenada si faltará agua, calor o atención médica.",
])}
<h3>Más de 2 semanas</h3>
${check([
  "Organización comunitaria estable (reparto, vigilancia, cuidado).",
  "Huerto, brotes y germinados para tener vitaminas.",
  "Conservar alimentos (secado, salazón, encurtidos).",
  "Intercambiar habilidades y bienes.",
  "Salud mental: actividades, rutinas, apoyo mutuo, atención a los niños.",
])}
${fuente("Protección Civil (Ministerio del Interior), plan familiar 2025; Agencia sueca de preparación civil (MSB/MCF), «Home preparedness – at least a week».")}
`,
      },
      {
        id: "plan-apagon-largo",
        titulo: "Plan para un apagón largo, hora a hora",
        html: `
${tabla(["Momento", "Qué suele pasar", "Qué hacer"], [
  ["0–15 min", "Semáforos, ascensores, metro y trenes se paran. Internet de casa cae.", "Linterna, radio, llenar agua, no abrir frigorífico, localizar a la familia."],
  ["15 min – 2 h", "Datáfonos y cajeros sin servicio. Atascos. Saturación de llamadas.", "Volver a casa si es posible a pie o en coche con calma. SMS en vez de llamadas."],
  ["2–6 h", "Cobertura móvil irregular o caída (las antenas agotan baterías). Agua cortada en pisos con bomba.", "Usar el agua almacenada. Comer lo del frigorífico. Confirmar plan con vecinos."],
  ["6–24 h", "Frigoríficos ya sin frío seguro. Supermercados cerrados o con colas. Primera noche a oscuras.", "Cena con lo perecedero. Luz LED, no velas si es posible. Habitación principal preparada."],
  ["1–3 días", "Gasolineras sin servicio. Problemas para cocinar en pisos con inducción. Hospitales con generador.", "Cocina con hornillo en ventana o balcón abierto. Rutina. Visitar vecinos vulnerables."],
  ["3–7 días", "Desabastecimiento, residuos sin recoger, aguas residuales con problemas.", "Saneamiento de emergencia, potabilizar agua, organización vecinal, valorar evacuar a zonas con servicio."],
])}
${nota("El apagón de abril de 2025 duró de horas a casi un día según la zona. Que dure semanas es improbable, pero la preparación para 72 horas y una semana cubre la inmensa mayoría de situaciones reales.")}
`,
      },
      {
        id: "plan-conflicto",
        titulo: "Plan ante un conflicto armado: niveles de alerta",
        html: `
<p>Un conflicto que afecte a España no empezaría de repente para la población: habría un periodo de tensión creciente. Planificar por niveles evita tanto la pasividad como el pánico.</p>
${tabla(["Nivel", "Señales", "Qué hacer"], [
  ["1. Tensión", "Crisis internacional, ciberataques, llamamientos oficiales a prepararse.", "Completar kit y despensa para una semana. Revisar plan familiar. Copias de documentos. Informarse solo por fuentes oficiales."],
  ["2. Alerta", "Movilizaciones, restricciones, avisos ES-Alert, ensayos de sirenas, cortes intermitentes.", "Mochilas de evacuación junto a la puerta. Depósito lleno. Localizar refugio público o habitación refugio. Acordar destino de evacuación. Medicación para un mes si es posible."],
  ["3. Ataques", "Sirenas, explosiones, cortes de suministros, instrucciones de confinamiento o evacuación.", "Refugio inmediato al oír sirenas. Seguir instrucciones. Radio. No difundir rumores ni imágenes de objetivos o tropas."],
  ["4. Situación prolongada", "Escasez, servicios intermitentes, desplazados.", "Organización comunitaria, racionamiento, salud y saneamiento, apoyo a desplazados."],
])}
${aviso("No publiques en redes la ubicación de daños, defensas o movimientos de tropas: lo piden expresamente las autoridades de países en guerra porque ayuda al atacante a corregir el tiro.")}
`,
      },
      {
        id: "cuanto-en-casa",
        titulo: "¿Cuánto tiempo debemos quedarnos en casa?",
        html: `
<p>La respuesta depende del tipo de emergencia. La regla general es: <strong>quédate hasta que las autoridades indiquen otra cosa o tu casa deje de ser segura</strong>.</p>
${tabla(["Situación", "Tiempo típico en casa", "Notas"], [
  ["Apagón general", "Hasta que vuelva la luz. Prepárate para 72 h y, mejor, una semana.", "Puedes salir de día para necesidades concretas."],
  ["Emergencia radiológica o nuclear", "<strong>Al menos 24 horas</strong>, y más si lo indican.", "La radiactividad de la lluvia radiactiva baja muy rápido: en 7 horas, en torno a un 10 %; en 2 días, en torno a un 1 % (regla aproximada «7-10»). Las primeras horas son las más peligrosas."],
  ["Escape químico", "Normalmente horas, hasta el aviso de fin.", "Sella la habitación; ventila bien al terminar."],
  ["Ola de calor", "En las horas centrales (12–18 h), varios días.", "Salir a refugios climáticos (bibliotecas, centros cívicos) si la casa supera 30 °C."],
  ["Temporal, DANA", "Mientras dure el aviso rojo y hasta que bajen las aguas.", "Si el agua entra o sube, sal a pisos altos; no al garaje ni al sótano."],
  ["Incendio forestal cercano", "No se trata de quedarse: si mandan evacuar, sal <strong>pronto</strong>.", "El confinamiento solo si lo ordenan y en edificios preparados."],
  ["Bombardeos", "Durante la alerta y hasta el fin de alarma.", "Refugio o habitación interior; puede haber varias oleadas."],
  ["Epidemia grave", "Lo que fijen las autoridades sanitarias.", "Salidas mínimas, con mascarilla."],
])}
${fuente("Ready.gov y CDC (radiación: «entra, quédate dentro, infórmate», al menos 24 h); Protección Civil; Departamento de Seguridad Nacional de EE. UU., regla 7-10 como aproximación.")}
`,
      },
      {
        id: "cuando-salir",
        titulo: "Cuándo salir de casa y cómo hacerlo",
        html: `
<h3>Sal de casa (evacúa) si…</h3>
${lista([
  "Las autoridades lo ordenan.",
  "Hay fuego, olor a gas, humo, daños estructurales o el agua entra en casa.",
  "No puedes mantener una temperatura segura (frío o calor extremo) y hay un sitio mejor al que llegar.",
  "Te quedas sin agua y no hay forma de conseguirla cerca.",
  "Alguien necesita atención médica que no puedes darle.",
])}
<h3>No salgas si…</h3>
${lista([
  "Hay una alerta activa de confinamiento (radiológica, química, bombardeo).",
  "Hay tormenta fuerte, inundación en la calle o un incendio entre tú y tu destino.",
  "Es de noche y hay inseguridad, salvo emergencia.",
])}
<h3>Salidas cortas (comprar, farmacia, agua, ayudar)</h3>
${pasos([
  "Objetivo concreto y ruta pensada. Mejor a primera hora de la mañana.",
  "Ve acompañado si puedes. Di a alguien adónde vas y cuándo vuelves.",
  "Lleva lo justo: agua, documento, algo de efectivo, móvil cargado, linterna.",
  "No muestres lo que llevas ni lo que tienes en casa.",
  "Si a la hora acordada no has vuelto, tu familia sabe qué hacer (esperar, avisar, ir a buscarte).",
])}
<h3>Al evacuar</h3>
<p>Ver «Evacuación» en Crisis graves. Lo esencial: mochila, documentos, medicación, nota en la puerta, cerrar gas y agua, rutas oficiales.</p>
`,
      },
      {
        id: "plan-rellenable",
        titulo: "Tu plan familiar rellenable",
        html: `
<p>En <a href="#/plan-familiar">Mi plan familiar</a> puedes rellenar los datos de tu familia (miembros, medicación, alergias, contactos, puntos de encuentro, recogida de los niños, dónde están las llaves de paso…). Se guarda solo en este dispositivo y se puede <strong>imprimir</strong>: imprime varias copias (una en el kit, otra en la mochila de cada adulto, otra en el coche).</p>
<p><a class="btn prim" href="#/plan-familiar">Abrir Mi plan familiar</a></p>
`,
      },
    ],
  });

  // =====================================================================
  insertarTras("kit", {
    id: "equipo",
    titulo: "Equipo completo",
    icono: "🧰",
    color: "#6c3483",
    resumen: "Herramientas, botiquín ampliado, luz y energía, cocina, higiene, ropa, coche y mantenimiento.",
    articulos: [
      {
        id: "eq-herramientas",
        titulo: "Herramientas",
        html: `
${check([
  "Multiherramienta o navaja (hoja de 11 cm o menos; ver «Armas y ley»).",
  "Sierra plegable de poda.",
  "Hacha pequeña o machete de poda (para leña; guárdalos en casa).",
  "Pala plegable.",
  "Palanca o pata de cabra (abrir puertas atascadas tras un derrumbe).",
  "Llave inglesa y llave para la llave de paso del gas y del agua.",
  "Martillo, destornilladores, alicates, clavos y tornillos variados.",
  "Cinta americana (varios rollos) y bridas.",
  "Cuerda: 30 m de cordino o paracord y una cuerda gruesa.",
  "Lonas de 3×3 m (2 o más) y plástico grueso.",
  "Guantes de trabajo y gafas de protección.",
  "Mascarillas FFP2 o FFP3 (polvo, humo, epidemias).",
  "Extintor de polvo ABC y manta ignífuga.",
  "Detectores de humo y de monóxido de carbono a pilas.",
  "Bidones de agua plegables o garrafas, cubos con tapa, embudo.",
  "Silbato por persona.",
  "Brújula y mapas en papel.",
  "Lápices, rotuladores permanentes, libreta.",
  "Kit de costura y cinta de reparación.",
])}
`,
      },
      {
        id: "eq-botiquin",
        titulo: "Botiquín ampliado y medicación",
        html: `
<p>Amplía el botiquín básico de «Kit y reservas» en tres niveles. Lo más importante: <strong>saber usarlo</strong> (curso de primeros auxilios).</p>
<h3>Nivel 1: heridas y traumatismos</h3>
${check([
  "Torniquete comercial (tipo CAT o SOF-T), uno o dos.",
  "Vendaje compresivo de emergencia («vendaje israelí»).",
  "Gasas estériles en cantidad, compresas grandes, vendas de varios anchos.",
  "Tiras de aproximación y apósitos de varios tamaños.",
  "Esparadrapo de papel y de tela.",
  "Suero fisiológico en monodosis y en botella; jeringa de 20 ml para irrigar heridas.",
  "Clorhexidina o povidona yodada.",
  "Tijeras de punta roma o de trauma, pinzas finas.",
  "Férula moldeable y vendas triangulares (cabestrillo).",
  "Guantes de nitrilo (una caja).",
  "Mantas térmicas.",
  "Apósitos o gel para quemaduras.",
])}
<h3>Nivel 2: control y diagnóstico</h3>
${check(["Termómetro digital", "Pulsioxímetro", "Tensiómetro (si hay hipertensos)", "Glucómetro y tiras (si hay diabéticos)", "Linterna frontal", "Manual de primeros auxilios impreso"])}
<h3>Nivel 3: medicamentos</h3>
${check([
  "Medicación crónica de cada persona para el mayor tiempo posible (pide consejo a tu médico).",
  "Analgésicos y antitérmicos de venta libre (paracetamol, ibuprofeno).",
  "Antihistamínico.",
  "Antidiarreico y sobres de sales de rehidratación oral.",
  "Protector de estómago o antiácido.",
  "Crema para picaduras y hidratante; protector solar; repelente.",
  "Colirio o lágrimas artificiales.",
  "Autoinyector de adrenalina si alguien tiene alergias graves (con receta).",
  "Lista escrita de toda la medicación de cada persona: nombre, dosis, horario, alergias.",
])}
${aviso("La elección y las dosis de medicamentos, sobre todo para niños, embarazadas, mayores y personas con enfermedades crónicas, deben consultarse con el médico o el farmacéutico. Los antibióticos solo con receta: no los acumules para automedicarte.")}
<p>Organiza el botiquín en bolsas transparentes por tipo (heridas, medicación, diagnóstico) con etiqueta, para encontrarlo todo a oscuras y con nervios.</p>
`,
      },
      {
        id: "eq-luz-energia",
        titulo: "Luz, energía y comunicación",
        html: `
${check([
  "Linterna frontal por persona + pilas de repuesto (AA/AAA, mismo tipo para todo).",
  "Farol LED de habitación.",
  "Luces solares de jardín (se cargan fuera de día).",
  "Radio de pilas o de manivela/solar con FM y AM.",
  "Powerbanks (10.000–20.000 mAh) cargados.",
  "Cables de carga de todos los dispositivos y adaptador USB para el coche.",
  "Panel solar plegable USB (20 W o más) o estación de energía con panel.",
  "Pilas recargables y cargador solar o USB.",
  "Walkies PMR446 (uso libre en la UE).",
  "Lista de frecuencias de radio y teléfonos en papel.",
])}
`,
      },
      {
        id: "eq-cocina-agua",
        titulo: "Cocina y agua",
        html: `
${check([
  "Hornillo de camping gas + cartuchos para al menos una semana (uso con ventilación).",
  "Olla con tapa, sartén pequeña, cubiertos, platos y vasos reutilizables.",
  "Abrelatas manual.",
  "Mechero, cerillas y ferrocerio.",
  "Termo para conservar agua caliente (ahorra gas).",
  "Caja o nevera portátil para cocina de calor retenido.",
  "Filtro de agua portátil y pastillas potabilizadoras.",
  "Lejía apta para agua de bebida y cuentagotas.",
  "Garrafas de agua y bidones plegables.",
  "Bolsas de cierre hermético, papel de aluminio, film.",
])}
`,
      },
      {
        id: "eq-higiene-ropa",
        titulo: "Higiene, ropa y descanso",
        html: `
<h3>Higiene</h3>
${check(["Papel higiénico y toallitas húmedas", "Jabón y gel hidroalcohólico", "Bolsas de basura resistentes (muchas)", "Cubo con tapa para WC de emergencia y serrín, arena o cal", "Cepillos y pasta de dientes", "Compresas, tampones o copa menstrual", "Pañales y toallitas si hay bebés", "Lejía para desinfectar superficies"])}
<h3>Ropa</h3>
${check(["Ropa de abrigo por capas por persona", "Gorro, guantes, braga de cuello", "Calcetines de lana de repuesto", "Chubasquero o poncho", "Calzado cómodo y resistente", "Ropa fresca, gorra y gafas de sol para el verano"])}
<h3>Descanso</h3>
${check(["Saco de dormir o mantas por persona", "Esterillas aislantes", "Tienda de campaña (sirve también dentro de casa con frío)", "Tapones para los oídos"])}
`,
      },
      {
        id: "eq-coche",
        titulo: "Kit para el coche",
        html: `
${check([
  "Agua (rótala: con calor el plástico se degrada) y comida no perecedera.",
  "Mantas térmicas y una manta de verdad.",
  "Linterna y adaptador USB.",
  "Botiquín pequeño.",
  "Chaleco reflectante y señales de emergencia (en España, la luz V-16 conectada).",
  "Cables de arranque o arrancador portátil.",
  "Mapa de carreteras en papel.",
  "Pala plegable, cuerda y guantes.",
  "Calzado cómodo para caminar si hay que dejar el coche.",
  "Depósito siempre por encima de la mitad.",
])}
`,
      },
      {
        id: "eq-especiales",
        titulo: "Bebés, mayores, discapacidad y mascotas",
        html: `
<h3>Bebés y niños</h3>
${check(["Leche de fórmula (si no hay lactancia materna) y agua embotellada para prepararla", "Biberones y forma de esterilizarlos (hervido)", "Pañales para 2 semanas", "Ropa de abrigo de su talla actual", "Juguetes, cuentos y juegos sin pilas", "Tarjeta con su nombre y tu teléfono en el bolsillo"])}
<h3>Mayores y personas con discapacidad</h3>
${check(["Medicación y lista escrita", "Gafas y audífonos de repuesto + pilas", "Bastón, andador o silla de ruedas manual de reserva", "Plan para aparatos eléctricos vitales", "Persona de referencia que les visite en una emergencia"])}
<h3>Mascotas</h3>
${check(["Comida y agua para 2 semanas", "Transportín, correa, bozal", "Cartilla y chip al día", "Medicación", "Arena o bolsas"])}
`,
      },
      {
        id: "eq-mantenimiento",
        titulo: "Mantenimiento: calendario de revisión",
        html: `
${tabla(["Cada…", "Revisar"], [
  ["3 meses", "Cargar powerbanks y estación de energía; arrancar el generador si lo hay; probar linternas y radio."],
  ["6 meses (cambios de hora)", "Caducidades de comida, agua y medicinas; rotar despensa; tallas de ropa de los niños; pilas de detectores; plan familiar actualizado."],
  ["1 año", "Simulacro familiar (una noche sin luz); revisar extintor; renovar agua envasada por ti; actualizar mapas sin conexión del móvil."],
])}
${nota("Pon dos recordatorios en el calendario: el último domingo de marzo y el último domingo de octubre, coincidiendo con el cambio de hora.")}
`,
      },
    ],
  });

  // =====================================================================
  insertarTras("orientacion", {
    id: "mapas",
    titulo: "Mapas sin conexión",
    icono: "📍",
    color: "#2e6b8a",
    resumen: "Apps de mapas offline gratuitas, mapas en papel del IGN, tu mapa del barrio y GPS sin internet.",
    articulos: [
      {
        id: "mapas-gps",
        titulo: "El GPS funciona sin internet",
        html: `
<p>El GPS del móvil recibe la señal directamente de los satélites: <strong>funciona sin cobertura y sin datos</strong>. Lo que necesita internet es <em>descargar el mapa</em>. Por eso hay que tener los mapas descargados <strong>antes</strong> de la emergencia.</p>
${lista([
  "Sin internet, la primera localización puede tardar unos minutos (el móvil no recibe la ayuda de la red). Ponte al aire libre con cielo despejado.",
  "El GPS gasta batería: actívalo solo cuando lo necesites.",
  "Apunta en papel las coordenadas de los lugares importantes (Herramientas → Mis puntos GPS te ayuda).",
])}
`,
      },
      {
        id: "mapas-apps",
        titulo: "Apps de mapas sin conexión (gratuitas)",
        html: `
${tabla(["App", "Coste", "Ventajas", "Inconvenientes"], [
  ["<strong>Organic Maps</strong>", "Gratis, sin anuncios, código abierto", "Mapas de OpenStreetMap descargables por regiones sin límite. Navegación a pie, en bici y en coche sin conexión. Muestra fuentes, farmacias, hospitales, senderos.", "Menos opciones avanzadas que otras."],
  ["<strong>OsmAnd</strong>", "Gratis con límite de descargas; versión de pago ilimitada", "Muy completa: curvas de nivel, rutas, puntos personalizados.", "Más compleja de manejar. La versión gratuita limita el número de mapas descargados."],
  ["<strong>Mapas de España (IGN)</strong>", "Gratis, del Instituto Geográfico Nacional", "Cartografía oficial topográfica, descarga por provincias.", "Los mapas topográficos ocupan mucho espacio."],
  ["<strong>Google Maps (zonas sin conexión)</strong>", "Gratis", "Ya lo tienes; permite descargar zonas.", "Las zonas descargadas caducan si no se actualizan y no siempre incluyen toda la información."],
])}
<h3>Qué descargar</h3>
${check([
  "Tu provincia entera y las limítrofes.",
  "La zona de tus destinos de evacuación y las rutas hasta ellos.",
  "En la app, guarda como favoritos: casa, puntos de encuentro, centro de salud, hospital, farmacias, fuentes, gasolineras, polideportivos (suelen usarse como albergues), casa de familiares.",
])}
${nota("Organic Maps y OsmAnd abren las coordenadas que guardes en «Mis puntos GPS» de esta app (botón «Abrir en mapa»).")}
`,
      },
      {
        id: "mapas-papel",
        titulo: "Mapas en papel: los que no se quedan sin batería",
        html: `
${lista([
  "<strong>Mapa Topográfico Nacional (IGN)</strong> a escala 1:25.000 o 1:50.000: muestra caminos, fuentes, ríos, cortijos, relieve. Se compran en librerías y en el IGN, y el Centro de Descargas del CNIG ofrece los mapas digitales gratis para imprimirlos (licencia libre).",
  "<strong>Mapa provincial de carreteras</strong>: para evacuaciones en coche.",
  "<strong>Plano de tu ciudad o pueblo</strong>: del ayuntamiento, la oficina de turismo o impreso desde OpenStreetMap.",
])}
<h3>Prepara tu mapa</h3>
${pasos([
  "Marca tu casa y dos puntos de encuentro.",
  "Marca centros de salud, hospital, farmacias, comisaría, bomberos, ayuntamiento.",
  "Marca fuentes de agua, ríos, depósitos, y supermercados.",
  "Dibuja dos rutas de evacuación distintas (una que no use la carretera principal).",
  "Marca zonas inundables (ramblas, pasos bajo vías) y zonas de riesgo de incendio para evitarlas.",
  "Protégelo en una funda de plástico. Uno en casa, otro en la mochila, otro en el coche.",
])}
<p>Haz una foto del mapa marcado y súbela en <a href="#/mapa">Mi mapa</a> para tenerlo también en el móvil sin conexión, con tus puntos señalados.</p>
`,
      },
      {
        id: "mapas-sin-instrumentos",
        titulo: "Moverse sin mapa: referencias y croquis",
        html: `
${lista([
  "Antes de salir, mira y memoriza referencias grandes: montes, torres, el río, la carretera principal.",
  "Haz un croquis: dirección de salida (con el sol o la brújula), tiempo caminado, giros y referencias. Caminando se recorre de 4 a 5 km por hora en llano.",
  "Si te pierdes: para, vuelve al último punto que reconozcas. Los ríos y los caminos llevan casi siempre a sitios habitados (sigue el agua hacia abajo, con cuidado con barrancos).",
  "Deja señales a tu paso (piedras amontonadas, ramas) para volver o para que te encuentren.",
])}
`,
      },
    ],
  });

  // =====================================================================
  insertarTras("crisis", {
    id: "sociedad",
    titulo: "Cómo reacciona la sociedad",
    icono: "👥",
    color: "#5d6d7e",
    resumen: "Lo que dice la investigación: mitos del pánico y el saqueo, fases emocionales, qué esperar de los demás y organizarse.",
    articulos: [
      {
        id: "soc-mitos",
        titulo: "Mitos y realidad: ¿pánico, saqueos, caos?",
        html: `
<p>El cine y las noticias muestran las catástrofes como caos, pánico y violencia. Más de 60 años de investigación en sociología de desastres (por ejemplo, el Disaster Research Center fundado por E. L. Quarantelli) dicen otra cosa:</p>
${tabla(["Creencia popular", "Lo que muestran los estudios"], [
  ["La gente entra en pánico", "El pánico colectivo es raro. Lo que parece pánico suele ser una reacción racional al miedo (huir de un peligro real)."],
  ["Hay saqueos generalizados", "El comportamiento dominante es <strong>prosocial</strong>: la gente ayuda. Los saqueos son menos frecuentes de lo que cuentan los medios; tras el huracán Katrina (2005) la prensa exageró mucho su alcance."],
  ["La gente se queda paralizada", "Los primeros en rescatar y ayudar suelen ser vecinos y supervivientes, antes de que lleguen los servicios de emergencia."],
  ["Los responsables abandonan su puesto", "En general, sanitarios, bomberos y policías siguen trabajando aunque tengan a su familia afectada."],
])}
<h3>Matices importantes</h3>
${lista([
  "Distinguir entre saqueo <strong>por necesidad</strong> (comida, agua, pañales tras días sin ayuda) y saqueo oportunista. El primero aparece cuando la ayuda tarda.",
  "Hay excepciones documentadas: saqueos en Concepción tras el terremoto de Chile (2010), en Argentina durante la crisis de 2001. Suelen darse con escasez prolongada, desigualdad fuerte y ausencia de autoridad.",
  "Creer en estos mitos tiene costes: autoridades que retrasan avisos por miedo al pánico, o personas que no evacuan por miedo a que les roben la casa.",
])}
<p><strong>Conclusión práctica:</strong> espera ayuda de tus vecinos y ofrécela. La amenaza principal casi nunca es «la gente», sino el agua, el frío, el calor, el fuego, la falta de medicación y los accidentes.</p>
${fuente("Quarantelli, E. L., trabajos del Disaster Research Center (Universidad de Delaware); Tierney, Bevc y Kuligowski, «Metaphors Matter» (2006), sobre la cobertura del Katrina; revisión sobre mitos de desastres en PMC (2024).")}
`,
      },
      {
        id: "soc-apagon-2025",
        titulo: "Lo que pasó en el apagón de 2025 en España",
        html: `
${lista([
  "Según una encuesta del CIS hecha el 29 y 30 de abril de 2025, el <strong>88,2 %</strong> valoró «muy bien o bien» el comportamiento de sus vecinos y de las personas con las que coincidió. Solo un 3,8 % lo valoró mal.",
  "Hubo muchas muestras de ayuda: personas dirigiendo el tráfico, comercios que repartieron comida que se iba a estropear, vecinos que acompañaron a mayores, conductores que llevaron a desconocidos.",
  "Pero también hubo <strong>miedo</strong>: un estudio de las universidades de Granada y Málaga encontró que más de la mitad sintió miedo y falta de control, que un 25 % hizo compras motivadas por el apagón y que la población estaba poco preparada materialmente.",
  "Circularon bulos sobre las causas (ciberataques, fenómenos atmosféricos) antes de que hubiera información oficial.",
])}
<p>Lección: la gente responde bien, pero <strong>poca gente está preparada</strong>. Tener radio, agua, efectivo y un plan te convierte en alguien que puede ayudar, no en alguien que necesita ayuda.</p>
${fuente("CIS, encuesta flash sobre el apagón (estudio 3513, mayo 2025); estudio de las universidades de Granada y Málaga recogido por El Debate (16/05/2025).")}
`,
      },
      {
        id: "soc-fases",
        titulo: "Fases emocionales de una comunidad tras un desastre",
        html: `
<p>La agencia de salud mental de EE. UU. (SAMHSA) describe un patrón típico. No hay un calendario exacto, pero conocerlo ayuda a no sorprenderse:</p>
${tabla(["Fase", "Cuándo", "Qué pasa", "Qué esperar de los demás"], [
  ["Antes", "Aviso o nada", "Incertidumbre, miedo o incredulidad.", "Algunos no se toman en serio los avisos; otros compran en exceso."],
  ["Impacto", "Horas", "Shock, confusión, miedo. Instinto de proteger a los suyos.", "Reacciones intensas pero casi siempre razonables."],
  ["Heroica", "Primeros días", "Mucha actividad para rescatar y ayudar, aunque poco organizada.", "Gran solidaridad; voluntarios espontáneos; agotamiento."],
  ["Luna de miel", "Días a semanas", "Sensación de unidad, llegada de ayuda, optimismo.", "Generosidad, comunidad fuerte."],
  ["Desilusión", "Semanas a meses", "Cansancio, frustración por la lentitud, la ayuda se reduce.", "Más tensiones, conflictos, quejas, rumores. Es el momento más delicado."],
  ["Reconstrucción", "Meses a años", "Adaptación a la nueva normalidad.", "Recuperación desigual."],
])}
<p>La fase de desilusión es la que más pone a prueba a una comunidad: preparar rutinas, turnos de descanso y espacios de apoyo antes de que llegue ayuda mucho.</p>
${fuente("SAMHSA, «Phases of Disaster» (Disaster Technical Assistance Center).")}
`,
      },
      {
        id: "soc-que-esperar",
        titulo: "Qué esperar de los demás (y de las instituciones)",
        html: `
<h3>De las instituciones</h3>
${lista([
  "Que <strong>tarden</strong>: en una emergencia amplia, los servicios se concentran en lo más grave. Por eso se pide a cada hogar aguantar al menos 72 horas por su cuenta.",
  "Que den información por radio, ES-Alert y megafonía, a veces incompleta al principio.",
  "Que organicen puntos de reparto, albergues (polideportivos, colegios) y atención sanitaria.",
])}
<h3>De la gente en general</h3>
${lista([
  "<strong>Primeras horas</strong>: calma y ayuda en la mayoría; colas y compras compulsivas en tiendas (en marzo de 2020 los supermercados se vaciaron de ciertos productos en horas).",
  "<strong>Rumores</strong>: aparecen enseguida. Contrasta siempre.",
  "<strong>Estafas</strong>: falsos técnicos, falsos voluntarios, venta de productos «milagro», precios abusivos. Pide identificación y no pagues por adelantado.",
  "<strong>Personas vulnerables</strong>: mayores solos, personas con discapacidad o enfermedad, familias con bebés: son los que más sufren y menos piden.",
  "<strong>Crisis largas</strong>: cansancio y conflictos por recursos (agua, combustible, turnos). Aparecen mercados informales y trueque.",
])}
<h3>Cómo comportarte tú</h3>
${lista([
  "Sé parte de la solución: ofrece lo que sabes hacer.",
  "Comparte información verificada, no rumores.",
  "Discreción con tus reservas, pero generosidad con quien lo necesita de verdad.",
  "No acapares: compras compulsivas dejan sin nada a otros y suben precios.",
  "Respeta las instrucciones aunque no te gusten: están pensadas para muchos a la vez.",
])}
`,
      },
      {
        id: "soc-crisis-largas",
        titulo: "Lecciones de crisis prolongadas",
        html: `
<p>De crisis largas reales (la posguerra española, el sitio de Sarajevo entre 1992 y 1996, la crisis argentina de 2001, Venezuela, Ucrania) se repiten algunas lecciones:</p>
${lista([
  "<strong>La comunidad es lo que salva</strong>: redes de vecinos que comparten agua, cocinas, información y cuidados.",
  "<strong>Las habilidades valen más que los objetos</strong>: arreglar, cultivar, conservar alimentos, coser, curar, enseñar.",
  "<strong>Agua, calor y salud</strong> son los problemas más duros, no la comida en sí.",
  "<strong>Se improvisa mucho</strong>: estufas de leña con latas, huertos en balcones y parques, recogida de agua de lluvia, radios caseras.",
  "<strong>El ánimo cuenta</strong>: mantener rutinas, escuela para los niños, cultura (lectura, música, reuniones) ayudó a aguantar.",
  "<strong>El trueque y los mercados informales</strong> aparecen con fuerza: medicamentos, pilas, mecheros, café, tabaco, aceite, azúcar, jabón y productos de higiene suelen ser muy valorados.",
  "<strong>La seguridad personal</strong> depende de no llamar la atención y de moverse en grupo.",
])}
`,
      },
      {
        id: "soc-organizar",
        titulo: "Organizar a tus vecinos",
        html: `
${pasos([
  "<strong>Ahora</strong>: aprovecha una reunión de la comunidad para proponer un plan sencillo. Crea un grupo de mensajería y, además, una lista en papel.",
  "<strong>Lista de personas vulnerables</strong> (con su permiso): quién vive solo, quién depende de aparatos médicos, quién tiene movilidad reducida.",
  "<strong>Inventario de habilidades y recursos</strong>: sanitarios, electricistas, fontaneros; quién tiene generador, placa solar, radio, herramientas, botiquín.",
  "<strong>Punto de información</strong>: un tablón en el portal con noticias oficiales, horarios y necesidades.",
  "<strong>En la emergencia</strong>: reunión rápida, reparto de tareas (visitar vulnerables, agua, información, cocina común), turnos.",
  "<strong>Coordinación con el ayuntamiento</strong> y Protección Civil: informar de necesidades y recibir instrucciones.",
])}
`,
      },
    ],
  });

  // =====================================================================
  insertarTras("sociedad", {
    id: "armas",
    titulo: "Armas y seguridad",
    icono: "🔒",
    color: "#4a235a",
    resumen: "Qué dice la ley en España, qué aportan de verdad las armas, legítima defensa, seguridad del hogar y desescalada.",
    articulos: [
      {
        id: "armas-ley",
        titulo: "Qué dice la ley en España",
        html: `
${aviso("Resumen divulgativo del Reglamento de Armas vigente (Real Decreto 137/1993 y sus reformas, la última de 2023). El Ministerio del Interior está preparando un reglamento nuevo (consulta pública cerrada en marzo de 2026, sin texto aprobado a la fecha de esta guía). Antes de comprar, tener o llevar cualquier cosa, consulta el BOE, la Guardia Civil (Intervención de Armas) o un abogado.")}
<h3>Armas de fuego</h3>
${lista([
  "Solo con <strong>licencia</strong> expedida por la Guardia Civil y la <strong>guía de pertenencia</strong> de cada arma. Las más comunes para particulares: licencia D (rifles de caza mayor), E (escopetas y armas de caza menor) y F (tiro deportivo, federado).",
  "Requisitos: mayoría de edad, sin antecedentes, informe de aptitud psicofísica, examen, y renovación periódica.",
  "<strong>La defensa personal no es motivo suficiente</strong> para obtener licencia de arma corta (tipo B) como particular.",
  "Obligación de custodia: guardarlas con medidas de seguridad, descargadas, sin acceso de terceros.",
])}
<h3>Armas blancas</h3>
${lista([
  "Prohibidas (tenencia, compra y uso): navajas <strong>automáticas</strong>, puñales (hoja de menos de 11 cm, de dos filos y puntiaguda), bastones-estoque, y navajas no automáticas con hoja de <strong>más de 11 cm</strong>.",
  "<strong>Prohibido llevar</strong> armas blancas fuera del domicilio, del lugar de trabajo o de la actividad deportiva correspondiente. Una navaja pequeña de uso agrícola, de pesca o de acampada se tolera en esa actividad; llevarla por la calle sin motivo puede suponer sanción.",
  "Herramientas como hachas, machetes o cuchillos de cocina son legales en casa como herramientas; llevarlos por la calle sin justificación puede ser sancionado por la Ley de Seguridad Ciudadana.",
])}
<h3>Sprays de defensa personal</h3>
<p>En general están prohibidos. Solo son legales los <strong>homologados</strong> por el Ministerio de Sanidad (llevan número de homologación visible y seguro contra disparos accidentales).</p>
<h3>Sanciones</h3>
<p>Llevar armas prohibidas o sin licencia, o exhibir objetos peligrosos para intimidar, es infracción grave de la Ley Orgánica 4/2015 de Seguridad Ciudadana (multas desde 601 €, además de la retirada del arma) y, en casos más graves, delito de tenencia ilícita de armas en el Código Penal.</p>
<p><strong>En una emergencia la ley no se suspende</strong>: las mismas normas siguen aplicándose, y las autoridades pueden ser más estrictas, no menos.</p>
${fuente("Ministerio del Interior, «Armas prohibidas»; Real Decreto 137/1993 (Reglamento de Armas), arts. 4, 5 y 146 (texto consolidado BOE); Real Decreto 653/2023.")}
`,
      },
      {
        id: "armas-realidad",
        titulo: "¿Qué aportan de verdad las armas en una crisis?",
        html: `
<p>Es comprensible pensar en armas cuando se imagina una crisis grave. Conviene mirarlo con datos:</p>
${lista([
  "<strong>La violencia generalizada es rara en los desastres</strong> (ver «Cómo reacciona la sociedad»). Los riesgos que más matan son el agua, el frío, el calor, el monóxido de carbono, el fuego, las enfermedades y los accidentes.",
  "<strong>Un arma en casa aumenta riesgos para la propia familia</strong>: un metaanálisis publicado en <em>Annals of Internal Medicine</em> (2014) encontró que tener acceso a armas de fuego se asocia con unas 3 veces más riesgo de suicidio y unas 2 veces más de morir por homicidio. Con estrés, alcohol, niños o conflictos familiares, el riesgo crece.",
  "<strong>Un arma escala los conflictos</strong>: convierte una discusión por agua en un enfrentamiento a vida o muerte, con consecuencias penales graves.",
  "<strong>Exhibir armas atrae atención</strong> y señala que tienes algo que proteger.",
])}
<p>Lo que de verdad protege en una crisis:</p>
${pasos([
  "Tener agua, comida, medicación y calor (así no tienes que salir ni competir por recursos).",
  "Una comunidad de vecinos organizada.",
  "Discreción.",
  "Una casa razonablemente segura y un plan si alguien intenta entrar.",
  "Saber desescalar y evitar los conflictos.",
])}
${fuente("Anglemyer A., Horvath T., Rutherford G. «The accessibility of firearms and risk for suicide and homicide victimization among household members: a systematic review and meta-analysis». Ann Intern Med 2014.")}
`,
      },
      {
        id: "legitima-defensa",
        titulo: "Legítima defensa: lo que dice el Código Penal",
        html: `
<p>El artículo 20.4 del Código Penal exime de responsabilidad a quien obra en defensa de su persona o derechos (o de otros) si se cumplen <strong>los tres requisitos a la vez</strong>:</p>
${pasos([
  "<strong>Agresión ilegítima</strong>: un ataque real e inminente. En defensa de bienes, un ataque que sea delito y los ponga en grave peligro; en la vivienda, la entrada indebida.",
  "<strong>Necesidad racional del medio empleado</strong> para impedirla o repelerla: proporcionalidad. No vale cualquier respuesta ni después de que el peligro haya pasado.",
  "<strong>Falta de provocación suficiente</strong> por parte de quien se defiende.",
])}
<p>Si falta alguno, la persona responde penalmente (puede haber atenuantes). Por ejemplo, perseguir a alguien que huye con algo robado y herirlo <strong>no</strong> es legítima defensa.</p>
${nota("En la práctica, lo más seguro legal y físicamente casi siempre es retirarse, protegerse, encerrarse y llamar al 112.")}
`,
      },
      {
        id: "seguridad-hogar",
        titulo: "Seguridad del hogar sin armas",
        html: `
<h3>Prevención</h3>
${check([
  "Puerta principal sólida con buena cerradura (de seguridad, con escudo antibumping) y mirilla.",
  "Ventanas de planta baja con rejas o cierres.",
  "Linternas y luces solares en entradas.",
  "Casa con aspecto normal: no exhibir reservas, generadores o paneles visibles desde la calle si hay inseguridad.",
  "Acuerdo con vecinos para vigilar y avisarse.",
  "Un perro es un excelente sistema de alarma.",
  "Silbato o alarma personal para alertar al vecindario.",
])}
<h3>Si alguien intenta entrar</h3>
${pasos([
  "No abras. Haz ruido y haz saber que hay gente en casa.",
  "Reúne a la familia en la habitación refugio, con el móvil y la puerta bloqueada.",
  "Llama al 112 (o avisa a vecinos por walkie, silbato o golpes si no hay red).",
  "Si consiguen entrar, no te enfrentes por objetos: ninguna posesión vale una vida.",
  "Fíjate en datos (aspecto, voz, vehículos) para denunciar después.",
])}
`,
      },
      {
        id: "desescalada",
        titulo: "Desescalar un conflicto",
        html: `
<p>En situaciones tensas (colas de agua, discusiones por recursos, una persona alterada), estas técnicas reducen el riesgo:</p>
${lista([
  "<strong>Mantén la distancia</strong> (dos brazos al menos) y una vía de salida para ti y para el otro.",
  "<strong>Voz calmada y baja</strong>, frases cortas. No grites, no amenaces, no ridiculices.",
  "<strong>Lenguaje corporal abierto</strong>: manos visibles, sin señalar con el dedo, de lado y no de frente.",
  "<strong>Escucha y reconoce</strong>: «Entiendo que lleva horas esperando». Sentirse escuchado baja la tensión.",
  "<strong>Ofrece opciones</strong> en lugar de órdenes: «¿Le parece bien si…?».",
  "<strong>No defiendas cosas</strong>: cede objetos si hay riesgo. Retírate si la situación empeora.",
  "<strong>Busca apoyo</strong>: otras personas presentes, la autoridad, el 112.",
])}
`,
      },
      {
        id: "armas-legales",
        titulo: "Si ya tienes armas legales (caza o tiro)",
        html: `
${lista([
  "Mantenlas siempre en el armero o caja fuerte, <strong>descargadas</strong>, con la munición guardada aparte y bajo llave.",
  "Las llaves, fuera del alcance de niños y adolescentes.",
  "En una crisis, <strong>las normas de transporte y uso no cambian</strong>: no se pueden portar fuera de las actividades autorizadas.",
  "Si hay en casa una persona con depresión, ideas de suicidio, consumo de alcohol o drogas o conflictos graves, valora depositarlas temporalmente en la Intervención de Armas de la Guardia Civil o en una armería autorizada.",
  "En caso de evacuación, sigue las instrucciones de las autoridades sobre las armas (no las dejes en una casa abandonada sin custodia segura).",
])}
`,
      },
    ],
  });
})();

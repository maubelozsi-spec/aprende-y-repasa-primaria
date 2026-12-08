// Secciones: Refugio · Fuego · Energía · Orientación y señales · Crisis graves · Calor y frío · Fuentes
(function () {
  const { aviso, peligro, nota, fuente, lista, pasos, check, tabla, fig } = window.H;

  SECCIONES.push({
    id: "refugio",
    titulo: "Refugio y campamento",
    icono: "⛺",
    color: "#7f6a3c",
    resumen: "La casa como refugio, elegir sitio, construir refugios, organizar el campamento y dormir caliente.",
    articulos: [
      {
        id: "casa-refugio",
        titulo: "Tu casa como refugio",
        html: `
<p>En la mayoría de emergencias, tu vivienda es el mejor refugio. Prepárala:</p>
<h3>Con frío y sin calefacción</h3>
${pasos([
  "Elige <strong>una sola habitación</strong> para hacer vida (mejor pequeña, interior, orientada al sur y con pocas ventanas). Toda la familia junta da calor.",
  "Cierra el resto de la casa. Pon toallas o burletes bajo las puertas.",
  "Aísla las ventanas: cortinas gruesas, mantas, plástico de burbujas pegado al cristal, cartón. Abre las persianas en las horas de sol en ventanas soleadas y ciérralas al atardecer.",
  "Suelo frío: alfombras, esterillas, cartón.",
  "Una tienda de campaña montada dentro de la habitación, o un «fuerte» de mantas sobre la mesa, conserva muchísimo el calor corporal para dormir.",
  "Ventila 5 minutos al día (humedad y aire viciado).",
])}
${peligro("No uses estufas de camping, braseros de carbón o barbacoas dentro de casa. Las estufas de butano/parafina de interior solo con ventilación y detector de CO. Las chimeneas, solo si están revisadas y con el tiro limpio.")}
<h3>Habitación refugio ante peligros externos</h3>
${fig("habitacion", "Habitación interior para refugiarse ante tormentas fuertes, explosiones o emergencias químicas o radiológicas.")}
<p>Identifica la habitación más interior de la casa, con menos ventanas y más paredes entre ella y el exterior (un pasillo, un baño interior, un sótano). Ahí es donde os reuniréis en caso de explosiones, tormentas muy fuertes o alerta química o radiológica (ver «Crisis graves»).</p>
`,
      },
      {
        id: "elegir-sitio",
        titulo: "Elegir el sitio para acampar",
        html: `
<p>Si tienes que pasar la noche fuera, el sitio importa más que el refugio. Regla de las <strong>5 A</strong>:</p>
${tabla(["", "Pregunta", "Por qué"], [
  ["<strong>Agua</strong>", "¿Hay agua cerca (pero no demasiado)?", "A 60 m o más de ríos: frío, humedad, mosquitos, crecidas y para no contaminarla."],
  ["<strong>Árboles muertos</strong>", "¿Hay ramas muertas o árboles inclinados encima?", "Caen con el viento. Mira siempre hacia arriba."],
  ["<strong>Aire</strong>", "¿De dónde sopla el viento?", "Espalda del refugio al viento; protégete tras rocas, matorrales o en ladera de sotavento."],
  ["<strong>Avenidas</strong>", "¿Es un cauce, rambla o fondo de valle?", "En el sur, las ramblas secas se convierten en ríos en minutos. Nunca acampes en un cauce. El aire frío también se acumula en los fondos."],
  ["<strong>Alimañas</strong>", "¿Hormigueros, avisperos, madrigueras?", "Revisa el suelo y alrededor."],
])}
<h3>Además</h3>
${lista([
  "Suelo llano, ligeramente elevado y que drene bien.",
  "Leña seca disponible cerca.",
  "Lejos de cables eléctricos, crestas expuestas (rayos) y zonas de desprendimientos.",
  "En España la acampada libre está regulada o prohibida según la comunidad y el espacio protegido: en una emergencia real, prima la seguridad, pero infórmate.",
])}
`,
      },
      {
        id: "tipos-refugio",
        titulo: "Construir un refugio",
        html: `
<p>Un buen refugio te protege del viento, la lluvia y sobre todo <strong>del frío del suelo</strong>. Cuanto más pequeño, más fácil de calentar con tu propio cuerpo.</p>
<h3>1. Con una lona: tienda en A</h3>
${fig("lona", "Una lona de 3×3 m y una cuerda: el refugio más rápido y versátil.")}
${pasos([
  "Tensa una cuerda entre dos árboles a la altura de la cintura o el pecho.",
  "Echa la lona por encima, centrada.",
  "Estira los lados y sujeta las esquinas al suelo con piquetas, palos o piedras.",
  "Deja la entrada a sotavento (contra el viento, cerrada).",
])}
<h3>2. Alpendre (lean-to)</h3>
${fig("alpendre", "Alpendre de ramas: muy útil con una hoguera reflectora delante.")}
${pasos([
  "Ata un palo horizontal entre dos árboles o sobre dos horquillas, a 1–1,2 m del suelo.",
  "Apoya palos inclinados desde la viga hasta el suelo, del lado del viento.",
  "Cubre con ramas, hojas, corteza o helechos de abajo arriba, como tejas, en capa gruesa.",
  "Haz el fuego delante, a 1–1,5 m, con un muro de troncos o piedras detrás del fuego para reflejar el calor hacia el refugio.",
])}
<h3>3. Refugio de hojarasca</h3>
${fig("hojarasca", "Sin lona ni saco, una gruesa capa de hojas secas es el mejor aislante natural.")}
${pasos([
  "Viga larga (un poco más que tu altura) apoyada en una horquilla o tocón a la altura de la cadera.",
  "Costillas de palos a ambos lados formando una cueva estrecha donde quepas justo.",
  "Cubre con hojas secas, helechos o hierba en una capa de al menos 60–90 cm de grosor.",
  "Rellena también el interior con hojas secas y métete dentro como en un saco. Tapa la entrada con un montón de hojas.",
])}
<h3>4. Abrigos naturales</h3>
<p>Salientes rocosos, árboles caídos o raíces grandes. Revisa que no haya riesgo de desprendimiento ni animales, y cierra los lados con ramas.</p>
${nota("Siempre: aíslate del suelo con 15–20 cm de ramas finas, hojas secas, una esterilla o mochilas vacías. Pierdes más calor por el suelo que por el aire.")}
`,
      },
      {
        id: "organizar-campamento",
        titulo: "Organizar un campamento",
        html: `
${lista([
  "<strong>Zona de dormir</strong>: en el punto más resguardado.",
  "<strong>Fuego y cocina</strong>: a sotavento (con el viento llevándose el humo lejos de los refugios), a 3 m o más de los refugios y de vegetación, en un claro con suelo mineral (sin hojarasca).",
  "<strong>Agua</strong>: zona limpia aguas arriba para coger agua; aguas abajo para lavar.",
  "<strong>Letrina</strong>: a 60 m o más del agua y de la zona de cocina, cuesta abajo (ver «Higiene»).",
  "<strong>Comida</strong>: cerrada y colgada o en recipientes, lejos de donde se duerme (atrae animales).",
  "<strong>Leña</strong>: almacenada bajo cubierta, separada en yesca, astillas y leña gruesa.",
])}
<h3>Turnos y tareas</h3>
<p>Reparte tareas fijas: agua, leña, cocina, guardia del fuego. Con niños, darles responsabilidades adaptadas reduce el miedo y el aburrimiento. Planifica: las tareas pesadas temprano; nunca llegues a la noche sin refugio, agua y leña preparados.</p>
`,
      },
      {
        id: "dormir-caliente",
        titulo: "Mantenerse caliente y seco",
        html: `
${fig("capas", "Sistema de tres capas. El algodón mojado pierde casi todo su aislamiento.")}
${lista([
  "<strong>Mantente seco</strong>: el sudor y la ropa mojada enfrían muchísimo. Quítate capas antes de empezar a sudar al trabajar.",
  "<strong>Cabeza, cuello, manos y pies</strong>: gorro, braga o bufanda, guantes y calcetines secos (guarda un par solo para dormir).",
  "<strong>Come algo antes de dormir</strong> (grasas y frutos secos) y bebe: el cuerpo produce calor digiriendo.",
  "<strong>Botella de agua caliente</strong> (bien cerrada, envuelta en un calcetín) en el saco, entre los muslos o en el pecho.",
  "Si tienes que orinar por la noche, hazlo: el cuerpo gasta energía en mantener caliente la vejiga llena.",
  "Dormid juntos y compartid mantas.",
  "La manta térmica (dorada/plateada) refleja el calor: póntela dentro de la ropa o del saco, no como única capa al aire.",
])}
`,
      },
    ],
  });

  SECCIONES.push({
    id: "fuego",
    titulo: "Fuego",
    icono: "🔥",
    color: "#e67e22",
    resumen: "Normas y seguridad, yesca, formas de encender, estructuras, cocina cohete y apagar bien.",
    articulos: [
      {
        id: "fuego-seguridad",
        titulo: "Normas y seguridad con el fuego",
        html: `
${peligro("En Andalucía, entre el <strong>1 de junio y el 15 de octubre</strong> (época de peligro alto) está prohibido hacer fuego en terrenos forestales y su zona de influencia, incluso barbacoas en áreas recreativas. Fuera de esa época también hay restricciones. Un incendio forestal puede matarte a ti y a muchas otras personas. Teléfono de incendios: <strong>112</strong> (Plan INFOCA).")}
${lista([
  "Despeja un círculo de 3 m alrededor: sin hojarasca, ramas, hierba seca.",
  "Rodea el fuego con piedras (no de río: con la humedad pueden estallar).",
  "Nunca con viento fuerte. Nunca bajo ramas.",
  "Ten siempre agua, tierra o arena a mano para apagarlo.",
  "Nunca dejes el fuego sin vigilancia, ni para dormir.",
  "Fuego pequeño: da más calor útil, gasta menos leña y es más seguro.",
])}
`,
      },
      {
        id: "yesca",
        titulo: "Combustible: yesca, astillas y leña",
        html: `
<p>Todo fuego necesita <strong>calor, combustible y oxígeno</strong>. El fallo más común es pasar de la llama al combustible grueso demasiado rápido. Prepara todo antes de encender, en tres montones:</p>
${tabla(["Tipo", "Grosor", "Ejemplos"], [
  ["Yesca", "Fibras, polvo", "Hierba muy seca, corteza fina deshilachada, pelusa de cardo y de enea, piñas secas, acículas de pino secas, papel, algodón con vaselina (la mejor yesca casera: dura minutos ardiendo), virutas de madera."],
  ["Astillas", "Del grosor de una cerilla a un lápiz", "Ramitas muertas que crujen al partirlas (no se doblan). Las ramitas muertas aún en el árbol están más secas que las del suelo."],
  ["Leña", "Del pulgar a la muñeca y más", "Ramas muertas y secas. Las maderas duras (encina, olivo, algarrobo) dan brasas duraderas; el pino prende rápido."],
])}
<h3>Trucos</h3>
${lista([
  "<strong>Tea de pino</strong>: madera muy resinosa de tocones y raíces de pinos muertos (huele a resina, color ámbar). Arde incluso húmeda.",
  "Con humedad: parte la leña: el interior está seco. Haz virutas finas con la navaja (un «palo pluma»).",
  "Ten una bolsa estanca con yesca seca preparada en la mochila.",
])}
${peligro("No quemes ramas de adelfa (humo tóxico), plásticos ni madera tratada o pintada.")}
`,
      },
      {
        id: "encender",
        titulo: "Formas de encender fuego",
        html: `
${tabla(["Método", "Dificultad", "Notas"], [
  ["Mechero", "Muy fácil", "Lleva dos, en sitios diferentes. Si se moja, sécalo soplando la rueda."],
  ["Cerillas", "Fácil", "Guárdalas en un bote estanco con el rascador. Las «de tormenta» arden con viento y mojadas."],
  ["Ferrocerio (pedernal de magnesio)", "Fácil con práctica", "Funciona mojado y miles de veces. Raspa con el lomo de la navaja sobre la yesca, sujetando la varilla quieta y tirando hacia atrás del raspador."],
  ["Lupa, gafas de vista cansada, fondo de lata pulido", "Media", "Solo con sol directo. Concentra el punto de luz sobre yesca oscura hasta que humee y sopla suavemente."],
  ["Pila de 9 V + lana de acero (estropajo fino)", "Fácil", "Frotar los dos polos de la pila contra la lana: se pone al rojo. También una pila AA con papel de chicle plateado recortado en forma de pajarita."],
  ["Arco o taladro de fricción", "Muy difícil", "Requiere práctica previa, maderas adecuadas y mucha energía. No cuentes con ello sin haberlo practicado."],
])}
<h3>Paso a paso</h3>
${pasos([
  "Prepara yesca, astillas y leña antes de encender.",
  "Coloca la yesca en un lecho seco (corteza, piedras), protegida del viento.",
  "Enciende la yesca. Añade astillas finas poco a poco, sin aplastar la llama.",
  "Sopla suave y bajo, desde abajo, si las brasas lo necesitan.",
  "Cuando las astillas ardan bien, añade leña cada vez más gruesa.",
])}
`,
      },
      {
        id: "estructuras-fuego",
        titulo: "Estructuras de fuego: tipi, cabaña, Dakota",
        html: `
${fig("fuegos", "Tipi para prender rápido; cabaña para cocinar sobre brasas.")}
${lista([
  "<strong>Tipi</strong>: astillas y palos en cono sobre la yesca. Prende rápido y da llama alta: para empezar y dar luz.",
  "<strong>Cabaña o pirámide</strong>: palos cruzados en capas alrededor de un pequeño tipi. Arde estable y deja muchas brasas: ideal para cocinar.",
  "<strong>Estrella</strong>: troncos largos con las puntas juntas en el centro. Se empujan hacia el centro según se queman. Ahorra leña toda la noche.",
  "<strong>Fuego reflector</strong>: con un muro de troncos o piedras detrás, para dirigir el calor hacia el refugio.",
])}
<h3>Hoguera Dakota</h3>
${fig("dakota", "Hoguera Dakota: más eficiente, discreta y segura con viento.")}
${pasos([
  "Cava un hoyo de unos 25–30 cm de diámetro y 30 cm de profundidad.",
  "A 30 cm, del lado de donde viene el viento, cava un segundo hoyo más estrecho en diagonal que se una al fondo del primero: es el túnel de aire.",
  "Enciende el fuego en el fondo del hoyo principal. El tiro hace que arda fuerte con poca leña.",
  "Puedes poner la olla o una parrilla directamente sobre el hoyo.",
])}
<p>Ventajas: menos llama visible, menos humo, menos riesgo de que el viento lleve chispas. Al terminar se tapa con la tierra extraída.</p>
`,
      },
      {
        id: "cocina-cohete",
        titulo: "Cocina cohete (rocket stove) con ladrillos o latas",
        html: `
${fig("cohete", "Cocina cohete en L: el fuego tira hacia arriba por la chimenea.")}
<p>Una chimenea en forma de L concentra el calor bajo la olla y quema muy bien ramas finas, con poco humo. Gasta mucha menos leña que una hoguera abierta.</p>
<h3>Con ladrillos (16 aprox.)</h3>
${pasos([
  "Base: dos ladrillos juntos.",
  "Primera fila: forma un cuadrado dejando un hueco delante (la boca para meter leña).",
  "Siguientes 3–4 filas: el mismo cuadrado cerrado, formando una chimenea de unos 40–50 cm.",
  "Apoya la olla sobre tres piedras pequeñas o una rejilla encima, dejando salir el humo.",
])}
<h3>Con latas</h3>
<p>Una lata grande (de pintura, 5–10 L) con un agujero lateral abajo; dentro, una lata alargada con codo (o dos latas unidas) como chimenea; el espacio entre ambas relleno de ceniza, arena o tierra como aislante.</p>
${aviso("Siempre al aire libre. Produce monóxido de carbono como cualquier fuego.")}
`,
      },
      {
        id: "apagar",
        titulo: "Apagar el fuego bien",
        html: `
${pasos([
  "Deja que la leña se consuma hasta ceniza si puedes.",
  "Echa agua abundante, remueve con un palo y vuelve a echar agua.",
  "Si no hay agua, cubre con tierra mineral o arena y remueve (no solo tapar: las brasas siguen vivas debajo durante horas).",
  "Toca la ceniza con el dorso de la mano cerca (sin tocar): si notas calor, no está apagado.",
])}
<p>Muchos incendios forestales empiezan por fuegos «apagados» que se reavivan con el viento horas después.</p>
`,
      },
    ],
  });

  SECCIONES.push({
    id: "energia",
    titulo: "Energía",
    icono: "🔋",
    color: "#f39c12",
    resumen: "Calcular consumos, powerbanks y pilas, paneles solares, batería del coche, generadores y energía humana.",
    articulos: [
      {
        id: "energia-calculo",
        titulo: "Prioridades y cómo calcular la energía",
        html: `
<p>Sin red eléctrica, la energía es escasa: hay que priorizar <strong>comunicación (radio, móvil), luz y, si hace falta, aparatos médicos</strong>. Olvídate de calentar o cocinar con electricidad: consumen demasiado.</p>
<h3>Conceptos básicos</h3>
${lista([
  "<strong>Vatios (W)</strong>: lo que consume un aparato en cada momento.",
  "<strong>Vatios-hora (Wh)</strong>: la energía total. Un aparato de 10 W encendido 3 horas gasta 30 Wh.",
  "<strong>Wh de una batería</strong> = voltios × amperios-hora. Un powerbank de 10.000 mAh a 3,7 V tiene unos 37 Wh, pero con pérdidas de conversión entrega al móvil un 60–70 %, unos 22–26 Wh.",
])}
${tabla(["Aparato", "Consumo aproximado"], [
  ["Carga completa de un móvil", "12–20 Wh"],
  ["Linterna o farol LED", "1–5 W"],
  ["Radio pequeña", "1–3 W"],
  ["Router wifi", "6–12 W"],
  ["Portátil", "30–60 W"],
  ["Concentrador de oxígeno doméstico", "120–600 W (¡mucho!)"],
  ["Frigorífico", "100–200 W cuando arranca el motor, ≈ 1–2 kWh/día"],
  ["Microondas, hervidor, estufa eléctrica", "800–2.000 W (inviable con baterías pequeñas)"],
])}
<p>Usa la calculadora de <a href="#/herramientas">Herramientas → Autonomía</a> para saber cuántas cargas te da tu batería.</p>
`,
      },
      {
        id: "powerbanks",
        titulo: "Powerbanks, pilas y estaciones portátiles",
        html: `
${lista([
  "<strong>Powerbanks</strong>: ten al menos uno de 10.000–20.000 mAh por familia, cargado. Las baterías de litio pierden carga lentamente: recárgalos cada 2–3 meses. Guárdalos al 50–80 % y en sitio fresco.",
  "<strong>Pilas</strong>: estandariza en AA y AAA (linternas, radio, juguetes). Las de litio aguantan 10–20 años guardadas y funcionan con frío; las alcalinas 5–10 años. Las recargables NiMH de baja autodescarga son muy útiles con un cargador solar.",
  "<strong>Estaciones de energía portátiles</strong> (baterías grandes con enchufes): de 300 Wh a varios kWh. Las de química LiFePO4 duran miles de ciclos. Con un panel solar plegable, son la opción más cómoda y segura para mantener comunicaciones, luz y aparatos médicos pequeños.",
])}
${nota("Carga el móvil en el coche en marcha (en exterior) o en la estación portátil por la mañana, no cuando ya está al 5 %.")}
`,
      },
      {
        id: "solar",
        titulo: "Paneles solares",
        html: `
${fig("energia", "Esquema básico: panel → regulador → batería → aparatos.")}
<h3>Paneles USB pequeños (10–30 W)</h3>
<p>Plegables, se conectan directamente al móvil o powerbank. Sencillos, pero con nubes o sombra parcial la carga se corta a menudo. Mejor cargar un powerbank y con él el móvil.</p>
<h3>Cuánto produce un panel</h3>
<p>En Andalucía, un panel recibe de media el equivalente a unas 4–6 «horas de sol pleno» al día (menos en invierno, más en verano). Estimación realista:</p>
<p class="formula">Wh al día ≈ potencia del panel (W) × horas de sol pleno × 0,7</p>
<p>Ejemplo: un panel de 100 W en invierno (≈ 3 h) → ≈ 210 Wh/día: suficiente para cargar móviles, radios y luces LED de una familia.</p>
<h3>Cómo colocarlo</h3>
${lista([
  "Orientado al <strong>sur</strong>, con inclinación parecida a la latitud (unos 35–40° en Andalucía; más inclinado en invierno, menos en verano).",
  "<strong>Sin ninguna sombra</strong>: una sombra en una parte del panel reduce mucho la producción total.",
  "Limpio de polvo.",
])}
<h3>Sistema con batería de 12 V</h3>
${lista([
  "Panel de 12 V (unos 18–22 V en vacío) → <strong>regulador de carga</strong> (PWM, barato; MPPT, más eficiente) → batería → aparatos.",
  "Nunca conectes el panel directamente a una batería de plomo sin regulador: la sobrecarga la estropea y puede ser peligrosa.",
  "Usa fusibles en los cables de la batería y cables de sección suficiente.",
])}
`,
      },
      {
        id: "bateria-coche",
        titulo: "La batería del coche",
        html: `
<p>Una batería de coche típica es de 12 V y 40–70 Ah, es decir, unos 500–800 Wh nominales, de los que conviene usar como mucho la mitad (las de plomo se estropean si se descargan del todo) y siempre dejando suficiente para arrancar.</p>
${lista([
  "<strong>Lo más fácil</strong>: cargar móviles y powerbanks en el enchufe de mechero con un adaptador USB, con el motor en marcha <strong>al aire libre</strong>. Con el motor apagado, no más de una o dos cargas para no quedarte sin arranque.",
  "<strong>Inversor</strong> (12 V → 230 V): los pequeños (150 W) van en el mechero; los grandes, con pinzas directas a la batería. Úsalo solo para aparatos de bajo consumo.",
  "El coche consume unos 0,5–1 L de combustible por hora al ralentí: es una forma cara de producir electricidad.",
])}
${peligro("Nunca arranques el motor en un garaje, ni siquiera con la puerta abierta: el monóxido de carbono se acumula. Las baterías de plomo pueden desprender hidrógeno (explosivo) al cargarse: ventilación y sin chispas cerca.")}
`,
      },
      {
        id: "generadores",
        titulo: "Generadores de combustible",
        html: `
${peligro("Los generadores de gasolina son la principal causa de intoxicaciones mortales por monóxido de carbono tras apagones y tormentas en todo el mundo. <strong>Solo al aire libre</strong>, a más de 6 m de puertas, ventanas y rejillas de ventilación, nunca en garajes, sótanos, balcones cerrados ni porches.")}
${lista([
  "No conectes nunca un generador al cuadro eléctrico de la casa sin un conmutador instalado por un electricista: la corriente puede volver a la red y electrocutar a los operarios que la reparan, además de dañar el generador cuando vuelve la luz.",
  "Enchufa los aparatos directamente al generador con alargadores adecuados.",
  "Apágalo y déjalo enfriar antes de repostar.",
  "Guarda el combustible en bidones homologados, fuera de la casa. La gasolina se degrada en meses (usa estabilizador).",
  "Un generador ruidoso llama la atención en una crisis larga.",
])}
`,
      },
      {
        id: "energia-humana",
        titulo: "Energía humana, luz y calor sin electricidad",
        html: `
${lista([
  "<strong>Dinamo de manivela</strong>: radios y linternas con dinamo. Un minuto de manivela da varios minutos de radio o luz.",
  "<strong>Bicicleta generadora</strong>: una persona media mantiene 50–100 W pedaleando. Una hora de pedaleo ≈ cargar 3–5 móviles. Requiere un montaje (rodillo con dinamo o alternador y regulador).",
  "<strong>Calor</strong>: ropa, mantas, actividad física moderada, comida caliente, agua caliente en botellas, el sol a través de las ventanas.",
  "<strong>Luz</strong>: aprovecha las horas de sol para las tareas. Acuéstate y levántate con el sol: ahorra pilas y aceite.",
])}
`,
      },
    ],
  });

  SECCIONES.push({
    id: "orientacion",
    titulo: "Orientación y señales",
    icono: "🗺️",
    color: "#34495e",
    resumen: "Orientarse sin GPS, señales de socorro, radio y walkies, y los nudos básicos.",
    articulos: [
      {
        id: "orientarse",
        titulo: "Orientarse sin GPS",
        html: `
<h3>El Sol</h3>
<p>En España el Sol sale aproximadamente por el <strong>este</strong> y se pone por el <strong>oeste</strong> (en verano, hacia el noreste y noroeste; en invierno, hacia el sureste y suroeste). A mediodía solar está al <strong>sur</strong>. Atención: el mediodía solar en España no es a las 12: es hacia las <strong>13:00–13:30 en invierno</strong> y las <strong>14:00–14:30 en verano</strong> (en Andalucía occidental, algo más tarde).</p>
<h3>Método de la sombra del palo</h3>
${fig("sombra", "La sombra se mueve de oeste a este.")}
${pasos([
  "Clava un palo recto en suelo llano.",
  "Marca con una piedra la punta de la sombra.",
  "Espera 15–20 minutos y marca la nueva punta.",
  "La línea de la primera a la segunda marca va de <strong>oeste a este</strong>. Ponte con la primera marca a tu izquierda y la segunda a tu derecha: estás mirando al norte.",
])}
<h3>Con un reloj de agujas</h3>
${fig("reloj", "Método del reloj adaptado a la hora oficial española.")}
<p>Apunta la aguja de las horas hacia el Sol. La línea que divide en dos el ángulo entre la aguja y la <strong>1</strong> (horario de invierno) o la <strong>2</strong> (horario de verano) apunta al sur. Si tienes reloj digital, dibuja uno con la hora en un papel.</p>
<h3>De noche: la Estrella Polar</h3>
${fig("polar", "La Estrella Polar indica el norte con un error menor de 1°.")}
<p>Busca la Osa Mayor (el «Carro», siete estrellas brillantes). Prolonga unas 5 veces la distancia entre las dos estrellas del extremo del carro: llegas a la Estrella Polar, que no es especialmente brillante pero está sola. Bajo ella está el norte. Gira alrededor de ella a lo largo de la noche, pero siempre se ve en el norte.</p>
${aviso("El musgo en los árboles o las rocas no es un método fiable: crece donde hay humedad y sombra, que no siempre es el norte.")}
<h3>Mapa y brújula</h3>
<p>Ten mapas de papel de tu provincia y alrededores (el Instituto Geográfico Nacional los ofrece a escala 1:25.000 y 1:50.000). Con una brújula, alinea el norte del mapa con la aguja y localiza referencias (montes, ríos, pueblos). En España la declinación magnética es pequeña (cerca de 0°), así que el norte magnético y el geográfico casi coinciden.</p>
`,
      },
      {
        id: "senales-socorro",
        titulo: "Señales de socorro",
        html: `
${fig("senales", "Señales internacionales tierra-aire y SOS.")}
${lista([
  "<strong>Tres de cualquier cosa</strong> significa socorro: tres pitidos, tres destellos, tres hogueras en triángulo, tres montones de piedras. Repite cada minuto.",
  "<strong>SOS en morse</strong>: tres cortos, tres largos, tres cortos (··· ––– ···). Con linterna, silbato, golpes en una tubería o con la pantalla del móvil (ver Herramientas).",
  "<strong>Silbato</strong>: se oye mucho más lejos que la voz y cansa menos.",
  "<strong>Espejo de señales</strong> (o un CD, una lata pulida, el móvil): refleja el sol hacia un avión o un vehículo. Extiende el brazo con dos dedos en V apuntando al objetivo y mueve el reflejo hasta que pase por los dedos.",
  "<strong>Señales en el suelo</strong>: letras de al menos 3 m, con mucho contraste (ramas sobre nieve, piedras claras sobre tierra oscura, ropa de colores). V = necesitamos ayuda; X = necesitamos asistencia médica; flecha = vamos en esa dirección.",
  "<strong>Humo</strong>: de día, humo blanco (añade hojas verdes al fuego) sobre fondo oscuro; humo negro (goma, aceite) sobre fondo claro. De noche, fuego brillante.",
  "<strong>Cuerpo</strong>: los dos brazos en alto formando una Y = sí, necesito ayuda; un brazo arriba y otro abajo = no necesito ayuda.",
])}
`,
      },
      {
        id: "radio-comunicacion",
        titulo: "Radio, walkies y comunicación a distancia",
        html: `
${tabla(["Sistema", "Licencia en España", "Alcance real", "Uso"], [
  ["Radio FM/AM (solo escuchar)", "No", "Decenas a cientos de km (AM de noche, más)", "Recibir noticias e instrucciones oficiales"],
  ["Walkie PMR446", "No (uso libre en la UE)", "0,5–3 km en ciudad; más en campo abierto o desde alturas", "Familia, vecinos, campamento"],
  ["Banda Ciudadana (CB 27 MHz)", "Consulta la normativa vigente", "Unos km; más en buenas condiciones", "Comunicación local; tradición entre camioneros"],
  ["Radioaficionado", "Sí (examen y licencia)", "Local a mundial", "Las redes de radioaficionados apoyan a emergencias en catástrofes"],
])}
<h3>Acordad un protocolo</h3>
${lista([
  "Canal principal y canal de reserva.",
  "Horario de escucha fijo para ahorrar batería (por ejemplo, 5 minutos a cada hora en punto).",
  "Mensajes cortos: quién eres, dónde estás, qué necesitas.",
  "Recuerda que cualquiera puede escuchar: no des datos sensibles.",
])}
<h3>Sin aparatos</h3>
<p>Un tablón de anuncios en el portal o en la plaza, notas en la puerta de casa y mensajeros a pie o en bicicleta fueron la forma de comunicarse en todas las crisis anteriores a la electricidad. Organízalo con tus vecinos.</p>
`,
      },
      {
        id: "nudos",
        titulo: "Cinco nudos útiles",
        html: `
<p>Practícalos ahora con un cordón hasta poder hacerlos sin mirar.</p>
<h3>1. As de guía (lazo fijo que no se cierra)</h3>
<p>Para atar una cuerda a un árbol, hacer un lazo de rescate alrededor de una persona o colgar una bolsa. «El conejo sale del pozo, rodea el árbol y vuelve a entrar en el pozo»:</p>
${pasos(["Haz un pequeño bucle (el pozo) en la parte larga de la cuerda, con el lado largo por debajo.", "Pasa la punta (el conejo) por dentro del bucle desde abajo.", "Rodea por detrás la parte larga (el árbol).", "Vuelve a meter la punta por el bucle hacia abajo.", "Tira de la punta y de la parte larga a la vez para apretar."])}
<h3>2. Ballestrinque (atar a un palo o árbol)</h3>
${pasos(["Da una vuelta a la cuerda alrededor del palo.", "Cruza por encima de la primera vuelta y da una segunda vuelta.", "Mete la punta por debajo de esta segunda vuelta, entre la cuerda y el palo, y aprieta."])}
<p>Rápido de hacer y deshacer. Para empezar un amarre o fijar una lona.</p>
<h3>3. Nudo tensor (cuerda de tienda ajustable)</h3>
${pasos(["Pasa la cuerda alrededor de la piqueta o árbol.", "Con la punta, da dos vueltas alrededor de la parte tensa, hacia el interior del lazo.", "Da una tercera vuelta por fuera del lazo (más allá de las dos primeras) y aprieta.", "Desliza el nudo para tensar o aflojar: se queda fijo bajo carga."])}
<h3>4. Nudo llano (unir dos cuerdas del mismo grosor)</h3>
<p>«Derecha sobre izquierda y por debajo; izquierda sobre derecha y por debajo». Si queda torcido es un nudo de abuela, que se suelta. Solo para cargas ligeras (vendas, paquetes).</p>
<h3>5. Vuelta de escota (unir dos cuerdas de distinto grosor)</h3>
${pasos(["Haz un bucle doblado (en U) con la cuerda gruesa.", "Pasa la punta de la fina por dentro del bucle desde abajo.", "Rodea por detrás las dos ramas del bucle.", "Métela por debajo de sí misma (no dentro del bucle) y aprieta."])}
`,
      },
    ],
  });

  SECCIONES.push({
    id: "crisis",
    titulo: "Crisis graves y guerra",
    icono: "🛡️",
    color: "#555e69",
    resumen: "Alertas, refugio ante explosiones, emergencias nucleares y químicas, evacuación y escasez prolongada.",
    articulos: [
      {
        id: "crisis-principios",
        titulo: "Principios en un conflicto o crisis grave",
        html: `
<p>Guías como la sueca «Si llega la crisis o la guerra» (MSB, edición 2024), la finlandesa de 72 horas o las de Protección Civil coinciden en unas pocas ideas:</p>
${pasos([
  "<strong>Sigue las instrucciones oficiales</strong>: alertas ES-Alert en el móvil, sirenas, radio y televisión públicas, 112.",
  "<strong>Prepárate para estar varios días sin servicios</strong>: agua, comida, calor, medicación, dinero en efectivo, radio.",
  "<strong>Ten un plan para refugiarte en casa</strong> y otro para evacuar.",
  "<strong>Cuida a tus vecinos</strong>: una comunidad organizada aguanta mucho más que familias aisladas.",
  "<strong>Desconfía de la desinformación</strong>: en un conflicto, se difunden bulos deliberadamente para sembrar pánico. Comprueba en fuentes oficiales antes de actuar o compartir.",
])}
`,
      },
      {
        id: "explosiones",
        titulo: "Refugiarse ante bombardeos o explosiones",
        html: `
${pasos([
  "Al oír sirenas o un aviso: ve <strong>inmediatamente</strong> al refugio público asignado si te lo han indicado, o a la habitación refugio de tu casa (la más interior, sin ventanas), al sótano o a las plantas bajas de un edificio sólido (garajes subterráneos, estaciones de metro).",
  "Aléjate de ventanas y cristales: las heridas por cristales rotos son de las más frecuentes.",
  "Si te sorprende fuera: túmbate en el suelo boca abajo, protegiendo cabeza y nuca con los brazos, en una zanja, detrás de un muro sólido o en un hueco del terreno. Boca un poco abierta (protege los oídos de la onda expansiva).",
  "No salgas hasta que las autoridades lo indiquen; puede haber varias oleadas.",
  "Después: cuidado con edificios dañados, cables caídos, fugas de gas y artefactos sin explotar. <strong>Nunca toques un objeto sospechoso</strong>: aléjate, marca la zona y avisa al 112.",
])}
<h3>Prepara el refugio de casa</h3>
${check(["Agua y comida para varios días", "Radio y linternas con pilas", "Botiquín", "Mantas y colchonetas", "Cubo con bolsas como WC", "Juegos para niños", "Extintor"])}
`,
      },
      {
        id: "nuclear",
        titulo: "Emergencia nuclear o radiológica",
        html: `
<p>La consigna internacional es: <strong>entra, quédate dentro, infórmate</strong>.</p>
${pasos([
  "<strong>Entra</strong> en el edificio sólido más cercano. Lo mejor: sótano o el centro de un edificio grande de hormigón o ladrillo, lejos de paredes exteriores y del tejado. Cuanta más masa (paredes, pisos) entre tú y el exterior, más protección.",
  "Cierra puertas y ventanas, apaga la ventilación y el aire acondicionado.",
  "Si estuviste fuera: quítate la ropa exterior con cuidado (elimina gran parte de la contaminación), métela en una bolsa cerrada y apártala. Dúchate con agua tibia y jabón sin frotar fuerte, o lávate con un paño húmedo manos, cara y pelo (champú sin acondicionador).",
  "<strong>Quédate dentro</strong> al menos 24 horas o hasta que las autoridades indiquen otra cosa. La radiactividad de la lluvia radiactiva disminuye muy rápido en las primeras horas y días.",
  "<strong>Infórmate</strong> por radio. Las autoridades indicarán si hay que evacuar y cuándo.",
  "Come y bebe alimentos envasados o que estuviesen dentro de casa. Lava los envases antes de abrirlos.",
])}
${peligro("<strong>Pastillas de yoduro potásico</strong>: solo protegen el tiroides frente al yodo radiactivo y solo si se toman en el momento indicado. Tómalas únicamente cuando lo ordenen las autoridades sanitarias, que las distribuyen en las zonas cercanas a centrales nucleares. Tomarlas por tu cuenta no protege de otras radiaciones y tiene riesgos.")}
`,
      },
      {
        id: "quimica",
        titulo: "Emergencia química",
        html: `
<p>Un accidente industrial, de transporte o un ataque pueden liberar gases tóxicos. Señales: olores extraños, nube visible, personas o animales afectados de repente, ojos que lloran, tos.</p>
<h3>Si te dicen que te confines</h3>
${pasos([
  "Entra en un edificio y cierra puertas y ventanas.",
  "Apaga ventilación, aire acondicionado y calefacción; cierra los tiros de chimeneas.",
  "Muchos gases tóxicos son más pesados que el aire: sube a <strong>pisos altos</strong> y a una habitación interior (lo contrario que ante la radiación).",
  "Sella rendijas de puertas, ventanas y rejillas con toallas mojadas, cinta adhesiva y plástico.",
  "Escucha la radio. No salgas hasta que te lo indiquen; al terminar, ventila bien.",
])}
<h3>Si estás fuera</h3>
<p>Aléjate en dirección perpendicular al viento (de lado, no en la misma dirección que el viento ni contra él) y hacia terreno alto. Cúbrete nariz y boca con un paño. Si te ha alcanzado: quítate la ropa y lávate con agua abundante.</p>
`,
      },
      {
        id: "evacuacion",
        titulo: "Evacuación",
        html: `
${check([
  "Mochila de evacuación por persona (ver «Kit y reservas»).",
  "Documentos, dinero, medicación.",
  "Cierra llaves de gas y agua; baja el interruptor general de la luz (salvo que necesites mantener el frigorífico o aparatos médicos, si vas a volver pronto).",
  "Deja una nota visible para tu familia: fecha, hora, a dónde vas.",
  "Sigue las rutas indicadas por las autoridades: los atajos pueden estar cortados o ser peligrosos.",
  "Lleva mapas de papel: la cobertura y el GPS pueden fallar.",
  "Depósito del coche siempre por encima de la mitad.",
  "Mascotas en transportín con su comida.",
  "Si vas a pie: calzado cómodo, agua, protección del sol o el frío, ritmo constante.",
])}
<p>Ten pensados de antemano dos o tres destinos posibles (familiares, amigos en otra localidad) y al menos dos rutas a cada uno.</p>
`,
      },
      {
        id: "escasez",
        titulo: "Escasez prolongada: comunidad, trueque y seguridad",
        html: `
<p>La historia de las crisis largas (posguerra española, sitio de Sarajevo, crisis de Argentina en 2001, Venezuela, Ucrania) enseña que las personas que mejor resisten no son las que tienen más armas o más latas, sino las que <strong>se organizan con otras</strong>.</p>
<h3>Comunidad</h3>
${lista([
  "Conoce a tus vecinos ahora. Haced un inventario de habilidades: quién es sanitario, quién sabe de electricidad, de fontanería, de huerto, quién tiene herramientas.",
  "Compartid recursos: una cocina comunitaria ahorra combustible; un huerto compartido produce más; turnos de vigilancia dan seguridad.",
  "Atiende a los más vulnerables: mayores solos, personas con discapacidad, familias con bebés.",
])}
<h3>Trueque y habilidades</h3>
<p>Con la moneda en crisis, se intercambian bienes y, sobre todo, <strong>habilidades</strong>: arreglar, coser, curar, cultivar, conservar alimentos, enseñar. Bienes muy valorados históricamente: medicamentos, pilas, mecheros, sal, azúcar, aceite, café, semillas, jabón, productos de higiene femenina, herramientas.</p>
<h3>Seguridad</h3>
${lista([
  "Discreción: no muestres ni comentes tus reservas.",
  "Mantén la casa con aspecto normal; luces discretas de noche si hay inseguridad.",
  "Moverse en grupo y de día.",
  "Puertas y ventanas aseguradas.",
  "Evita conflictos: ninguna posesión vale más que una vida.",
])}
`,
      },
    ],
  });

  SECCIONES.push({
    id: "clima",
    titulo: "Calor y frío",
    icono: "🌡️",
    color: "#1abc9c",
    resumen: "Mantener la casa fresca en una ola de calor y caliente en invierno sin electricidad.",
    articulos: [
      {
        id: "ola-calor",
        titulo: "Ola de calor sin aire acondicionado",
        html: `
${lista([
  "<strong>Cierra de día, abre de noche</strong>: persianas y ventanas cerradas en cuanto el sol da en la fachada o la temperatura exterior supera la interior. Abre de par en par por la noche y de madrugada, creando corriente entre fachadas opuestas.",
  "Toldos, sábanas o cañizos por <strong>fuera</strong> de las ventanas: la sombra exterior es mucho más eficaz que la cortina interior.",
  "Haz vida en las habitaciones más frescas (planta baja, cara norte).",
  "Moja la ropa, un pañuelo en el cuello, pies en un barreño con agua. Una toalla húmeda colgada delante de una ventana con corriente refresca el aire (como el botijo).",
  "Bebe agua con frecuencia aunque no tengas sed. Evita alcohol y bebidas muy azucaradas.",
  "Comidas ligeras, frías, con fruta y verdura. No cocines en las horas centrales.",
  "Ninguna actividad física entre las 12 y las 18 horas.",
  "Vigila especialmente a bebés, mayores, enfermos crónicos y personas que viven solas.",
  "Nunca dejes a nadie (ni animales) dentro de un coche al sol.",
])}
<p>Ver «Golpe de calor» en Salud.</p>
`,
      },
      {
        id: "frio-casa",
        titulo: "Invierno sin calefacción",
        html: `
${lista([
  "Una sola habitación habitada, con la familia junta (ver «Tu casa como refugio»).",
  "Ropa por capas también dentro de casa; gorro (incluso para dormir), calcetines de lana, zapatillas cerradas.",
  "Sacos de dormir y mantas; varias mantas finas abrigan más que una gruesa.",
  "Comidas y bebidas calientes; grasas y frutos secos.",
  "Botellas o bolsas de agua caliente (con agua calentada en el hornillo, con ventilación).",
  "Moverse un poco cada hora mejora la circulación.",
  "Ventila 5 minutos al día para evitar humedad y condensación (el aire húmedo enfría más y crea moho).",
  "Tuberías: si hiela, deja un hilo de agua corriendo o vacía el circuito si vas a abandonar la casa.",
])}
${peligro("Las muertes en invierno sin calefacción suelen deberse a dos cosas: hipotermia en personas mayores solas y monóxido de carbono por estufas, braseros o generadores dentro de casa. Visita a tus vecinos mayores y ten un detector de CO.")}
`,
      },
    ],
  });

  SECCIONES.push({
    id: "fuentes",
    titulo: "Fuentes y recursos",
    icono: "📚",
    color: "#7f8c8d",
    resumen: "Guías oficiales, libros, manuales gratuitos y cursos para ampliar lo que hay aquí.",
    articulos: [
      {
        id: "fuentes-oficiales",
        titulo: "Guías oficiales consultadas",
        html: `
${lista([
  "<strong>Protección Civil (Ministerio del Interior)</strong>: modelo de plan familiar de emergencias y kit de 72 horas (2025); guías de autoprotección. proteccioncivil.es",
  "<strong>Comisión Europea</strong>: Estrategia de la Unión de la Preparación (marzo 2025), objetivo de 72 h de autosuficiencia.",
  "<strong>Protecció Civil de Catalunya</strong>: lista detallada del kit (1,5 L de agua/persona/día mínimo).",
  "<strong>Junta de Andalucía – Plan INFOCA</strong>: época de peligro alto de incendios (1 de junio – 15 de octubre).",
  "<strong>CDC y EPA (EE. UU.)</strong>: potabilización de agua en emergencias (hervido, cloración).",
  "<strong>USDA / FoodSafety.gov</strong>: seguridad alimentaria en cortes de luz; «Complete Guide to Home Canning».",
  "<strong>Eawag/Sandec</strong>: manual SODIS (desinfección solar del agua), 2016.",
  "<strong>Manual Esfera</strong>: normas mínimas humanitarias (agua, saneamiento, refugio).",
  "<strong>Agencia Europea del Medicamento (EMA)</strong>: monografías de plantas medicinales.",
  "<strong>Ministerio de Sanidad</strong>: libro «Plantas tóxicas».",
  "<strong>Consejo Europeo de Resucitación (ERC)</strong>: guías de RCP 2021.",
  "<strong>FDA</strong>: programa SLEP de extensión de caducidad de medicamentos.",
  "<strong>MSB (Agencia sueca de contingencias civiles)</strong>: «Om krisen eller kriget kommer» («Si llega la crisis o la guerra»), edición 2024, disponible en varios idiomas.",
])}
`,
      },
      {
        id: "libros",
        titulo: "Libros y manuales recomendados",
        html: `
${tabla(["Obra", "Por qué", "Disponibilidad"], [
  ["<em>Donde no hay doctor</em> (David Werner, Hesperian)", "El manual de salud de referencia para lugares sin médico. Claro, con dibujos.", "PDF gratuito en español en la web de Hesperian"],
  ["<em>Manual de supervivencia SAS</em> (John «Lofty» Wiseman)", "Clásico muy completo: refugio, fuego, agua, plantas, orientación.", "Librerías, edición en español"],
  ["Manual de supervivencia del Ejército de EE. UU. (FM 21-76 / ATP 3-50.21)", "Técnicas de campo detalladas.", "Dominio público, PDF gratuito (en inglés)"],
  ["<em>Complete Guide to Home Canning</em> (USDA)", "Tiempos y métodos seguros de conservas caseras.", "PDF gratuito (en inglés), National Center for Home Food Preservation"],
  ["Guía de campo de plantas de tu región, con fotografías", "Imprescindible antes de recoger ninguna planta.", "Librerías, jardines botánicos"],
  ["<em>Om krisen eller kriget kommer</em> (MSB)", "Folleto breve y claro sobre preparación ciudadana.", "Gratuito en la web de la MSB"],
])}
${nota("Imprime o descarga ahora en papel lo más importante (incluida esta app desde «Imprimir todo»). En un apagón largo, el móvil se agota y no hay internet para descargar nada.")}
`,
      },
      {
        id: "cursos",
        titulo: "Cursos y práctica",
        html: `
${lista([
  "<strong>Primeros auxilios y RCP</strong>: Cruz Roja Española, Protección Civil municipal, centros de salud y algunos ayuntamientos ofrecen cursos, a veces gratuitos.",
  "<strong>Voluntariado de Protección Civil</strong>: en tu ayuntamiento. Formación gratuita y experiencia real.",
  "<strong>Plantas</strong>: rutas botánicas de jardines botánicos de la Junta de Andalucía, asociaciones micológicas y botánicas.",
  "<strong>Vídeos</strong>: los canales oficiales de Cruz Roja Española, del Consejo Español de RCP y de Protección Civil publican vídeos de primeros auxilios y autoprotección. Busca siempre fuentes oficiales; desconfía de canales que venden miedo o productos.",
  "<strong>Practica en familia</strong>: una noche al año sin luz, encender un fuego (donde esté permitido), potabilizar agua, montar la lona.",
])}
`,
      },
      {
        id: "acerca",
        titulo: "Sobre esta aplicación",
        html: `
<p>Esta aplicación funciona <strong>sin conexión</strong> una vez abierta por primera vez con internet: todo el contenido, los dibujos y las herramientas se guardan en el dispositivo. En el móvil, usa «Añadir a pantalla de inicio» / «Instalar aplicación» para abrirla como una app.</p>
<p>Las marcas de las listas de comprobación, los favoritos y las preferencias se guardan solo en tu dispositivo. No hay cuentas, ni anuncios, ni se envía ningún dato.</p>
${aviso("La información es divulgativa y está contrastada con las fuentes citadas, pero no sustituye la formación práctica, el consejo médico ni las instrucciones de las autoridades en una emergencia real. En caso de emergencia, llama al 112.")}
`,
      },
    ],
  });
})();

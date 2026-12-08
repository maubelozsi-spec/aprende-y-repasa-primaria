// Sección nueva: Habilidades de supervivencia en la naturaleza
(function () {
  const { aviso, peligro, nota, fuente, lista, pasos, check, tabla, fig } = window.H;
  const i = SECCIONES.findIndex((s) => s.id === "fuego");
  SECCIONES.splice(i + 1, 0, {
    id: "habilidades",
    titulo: "Habilidades de campo",
    icono: "🪓",
    color: "#5d6d3a",
    resumen: "Refugios según el clima, fuego con lluvia y viento, agua de la naturaleza, trampas, pesca improvisada, cuerda, utensilios y errores que matan.",
    articulos: [
      // -----------------------------------------------------------------
      {
        id: "hab-practicar",
        titulo: "Antes de nada: practícalo ahora",
        html: `
<p>Las habilidades de campo no se aprenden leyendo en plena crisis. Encender fuego con lluvia, hacer un arco de fricción o montar un refugio que aguante la noche llevan horas de práctica. Un fin de semana de acampada con la familia vale más que esta sección entera.</p>
<h3>El orden real de prioridades en el campo</h3>
${pasos([
  "<strong>No empeorar las cosas:</strong> calma, primeros auxilios, no separarse del grupo (método PARA).",
  "<strong>Protegerse del clima:</strong> ropa seca, refugio, fuego. Con frío o lluvia, la hipotermia mata en horas.",
  "<strong>Agua:</strong> en días de calor andaluz, una persona puede necesitar más de 5 litros.",
  "<strong>Señales y orientación:</strong> que te encuentren o saber volver.",
  "<strong>Comida:</strong> se aguantan semanas. Gastar más energía buscándola de la que aporta es un error típico.",
])}
<h3>Kit mínimo de campo (cabe en una riñonera)</h3>
${check([
  "Navaja o cuchillo de hoja fija de calidad.",
  "Dos formas de hacer fuego: mechero + ferrocerio, y yesca seca en una bolsa estanca.",
  "Recipiente metálico para hervir agua (una taza o una lata grande con asa de alambre).",
  "10–15 m de cuerda (paracord) y un rollo de alambre fino.",
  "Manta térmica o, mejor, un poncho o una lona de 2×2 m.",
  "Linterna frontal y pilas de repuesto.",
  "Brújula y mapa en papel de la zona.",
  "Silbato.",
  "Pastillas potabilizadoras.",
  "Sedal, unos anzuelos y plomos en una cajita (pesan casi nada).",
  "Cinta americana enrollada en la botella, aguja e hilo fuerte, bolsas de basura grandes.",
])}
<h3>Usar la navaja con seguridad</h3>
${lista([
  "Corta siempre hacia fuera, lejos del cuerpo, con las piernas apartadas. Sentado, apoya el codo en la rodilla para que el cuchillo no llegue al muslo: una herida en la ingle o el muslo puede ser mortal lejos de un hospital.",
  "Nadie a menos de un brazo más la hoja de distancia mientras cortas.",
  "Para partir leña con un cuchillo: apoya la hoja en el extremo del tronco y golpéala con otro palo por el lomo (técnica de «batonear»). Solo con cuchillos de hoja fija y robusta.",
  "Un cuchillo afilado es más seguro que uno romo: resbala menos. Afílalo en una piedra fina mojada, con la hoja muy inclinada (unos 20°) y el mismo ángulo en las dos caras.",
  "Llevar navajas o cuchillos por la calle sin justificación puede ser una infracción (ver <a href=\"#/a/armas-ley\">Qué dice la ley</a>). En el campo, para usarlos como herramienta, es normal.",
])}
${fuente("Manual de supervivencia del Ejército de EE. UU. (FM 21-76, actualizado como FM 3-05.70), capítulos de prioridades y herramientas; experiencia de escuelas de supervivencia y bushcraft.")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "hab-refugios",
        titulo: "Refugios según el clima y el terreno",
        html: `
<p>Los tres refugios básicos (lona, alpendre y hojarasca) están en <a href="#/a/tipos-refugio">Construir un refugio</a>. Aquí tienes cómo adaptarlos y los errores que más fallan.</p>
<h3>Lo primero: aislarte del suelo</h3>
<p>Con frío, el suelo te roba más calor que el aire. Haz siempre una cama: un lecho de ramas finas, hojas secas, acículas de pino, hierba seca o helechos de <strong>al menos 15–20 cm de grosor</strong> (aplastado deben quedar varios centímetros). Encima, si puedes, la mochila vacía, cartones o la esterilla.</p>
<h3>Según el clima</h3>
${tabla(["Situación", "Qué refugio", "Claves"], [
  ["Frío seco", "Hojarasca o alpendre con fuego reflector", "Pequeño: que quepas justo. Puerta a sotavento y muy gruesa la capa aislante."],
  ["Lluvia", "Lona en A o alpendre de lona con mucha pendiente", "Pendiente fuerte para que escurra. Haz una zanja alrededor para desviar el agua. Cubierta de ramas como tejas, de abajo arriba."],
  ["Viento", "Lona baja, pegada al suelo por el lado del viento", "Aprovecha rocas, ribazos o un muro como pared. Ata bien: el viento arranca las lonas flojas."],
  ["Calor (verano en Andalucía)", "Sombra doble", "Dos capas de tela o lona separadas 20–30 cm: el aire entre ellas enfría mucho. Abierta por los lados para que corra el aire. No te tumbes en el suelo recalentado: cava 20–30 cm o túmbate sobre ramas."],
  ["Nieve (Sierra Nevada, alta montaña)", "Trinchera o cueva de nieve", "Haz un agujero de ventilación en el techo y deja la pala o un palo dentro para salir. Nunca velas ni fuego dentro sin ventilación: monóxido de carbono. Entrada más baja que la zona de dormir."],
])}
<h3>Dónde NO ponerlo</h3>
${lista([
  "<strong>En el cauce de una rambla, arroyo seco o fondo de barranco</strong>: una tormenta a kilómetros puede llenarlo en minutos de noche. En Andalucía ha habido muertes así.",
  "Bajo árboles con ramas muertas o secos (las ramas caen sin aviso) o en zonas de caída de piedras.",
  "En el fondo de valles en noches frías: el aire frío baja y se acumula. Mejor un poco más arriba en la ladera, protegido del viento.",
  "Junto a nidos de insectos, hormigueros o sendas de animales.",
  "En cuevas o abrigos de roca, revisa antes: desprendimientos, animales, humedad. Un fuego dentro de una cueva pequeña puede llenarla de humo.",
])}
${nota("Un refugio grande se construye en horas y no se calienta. Empieza por algo pequeño y rápido antes de que anochezca; si sobra tiempo, mejóralo. Calcula que un refugio de hojarasca lleva 2–3 horas a una persona sin práctica.")}
${fuente("FM 21-76 / FM 3-05.70 (cap. «Shelters»); Cruz Roja y federaciones de montaña, recomendaciones de vivac; ver también la ficha de refugio de esta guía.")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "hab-fuego-adverso",
        titulo: "Fuego con lluvia, viento o humedad",
        html: `
<p>Con buen tiempo, encender fuego es fácil. Con lluvia, el fallo casi nunca es la chispa: es no tener combustible seco preparado y en cantidad.</p>
<h3>Dónde hay madera seca cuando todo está mojado</h3>
${lista([
  "<strong>Ramas muertas aún en el árbol</strong> (no en el suelo): las de la parte baja de los pinos, debajo de la copa, suelen estar secas. Si crujen al partirlas, sirven.",
  "<strong>El interior de la madera:</strong> la humedad solo penetra unos milímetros. Parte troncos muertos y usa el corazón.",
  "<strong>Tea de pino:</strong> tocones y raíces de pinos muertos muy resinosos (color ámbar, olor fuerte a resina). Arde mojada y es la mejor ayuda con lluvia.",
  "Debajo de árboles de copa densa, entre rocas, bajo cortezas sueltas, en nidos viejos de pájaros.",
  "Piñas secas y acículas de pino del interior del montón.",
])}
<h3>Palo pluma: yesca de la madera mojada</h3>
${fig("palopluma", "Con un palo seco por dentro y una navaja se consigue yesca aunque llueva.")}
<h3>Paso a paso con lluvia o viento</h3>
${pasos([
  "Junta antes de empezar el doble de yesca y astillas de lo que crees que necesitas. Clasifícalas por grosor en montones protegidos (bajo la chaqueta, la lona o una roca).",
  "Haz una plataforma: una capa de palos secos o corteza sobre el suelo mojado o la nieve. El fuego no debe tocar el suelo húmedo.",
  "Protege del viento con tu cuerpo, una roca, la mochila o un muro de piedras en forma de U abierta en dirección al viento suave.",
  "Enciende la yesca más fácil (papel, tea, algodón con vaselina, palos pluma) y añade astillas finísimas sin aplastar la llama.",
  "Pon la leña algo húmeda alrededor del fuego, no encima: se seca con el calor antes de añadirla.",
  "Mantén el fuego más grande de lo que crees al principio: un fuego pequeño con leña húmeda se apaga.",
])}
<h3>El arco de fricción</h3>
${fig("arco", "Se aprende en casa, con maderas secas, antes de necesitarlo.")}
${pasos([
  "Maderas blandas y bien secas para la base y el taladro, por ejemplo sauce, chopo, tilo o saúco seco. Nunca adelfa: es tóxica también al quemarla.",
  "Haz un pequeño hueco en la base con la punta de la navaja y talla una muesca en V desde el borde hasta el centro del hueco.",
  "Pon una hoja o corteza debajo de la muesca. Pisa la base con un pie, rodilla del otro lado en el suelo.",
  "Una vuelta del cordón al taladro; apoya arriba con la pieza de apoyo contra la espinilla para que no tiemble.",
  "Mueve el arco con pasadas largas y regulares. Cuando salga humo abundante, acelera 10–20 segundos más.",
  "Si en la muesca hay un montoncito de polvo oscuro que sigue humeando solo, es una brasa: pásala con cuidado a un nido de yesca muy fina, envuélvela y sopla suave hasta que arda.",
])}
${aviso("El arco de fricción gasta mucha energía y falla con humedad. Llevar mechero y ferrocerio es la verdadera habilidad.")}
<h3>Conservar y transportar el fuego</h3>
${lista([
  "Por la noche, cubre las brasas con ceniza: por la mañana suele quedar fuego para reavivar.",
  "Prepara hoy «trapo carbonizado»: retales de algodón dentro de una lata con un agujerito, puesta al fuego hasta que deje de salir humo. Prende con una sola chispa del ferrocerio.",
  "El hongo yesquero (Fomes fomentarius, en hayas y abedules del norte peninsular) guarda brasa durante horas.",
])}
${peligro("Fuera de casa, el fuego en el monte está prohibido o restringido casi todo el año en Andalucía. Solo en una emergencia real y con las medidas de <a href=\"#/a/fuego-seguridad\">seguridad con el fuego</a>: un incendio forestal convierte una emergencia en catástrofe.")}
${fuente("FM 21-76 / FM 3-05.70 (cap. «Firecraft»); manuales de bushcraft; Plan INFOCA, uso del fuego en terrenos forestales de Andalucía.")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "hab-agua",
        titulo: "Encontrar y sacar agua de la naturaleza",
        html: `
<p>Toda agua del campo se trata como contaminada: después de conseguirla, <a href="#/a/agua-filtrar">filtra</a> y <a href="#/a/agua-desinfectar">desinfecta</a> (lo más seguro, hervirla).</p>
<h3>Señales de que hay agua cerca</h3>
${lista([
  "Vegetación verde y lozana en zona seca: juncos, cañas, adelfas, chopos, sauces, zarzas. En las ramblas andaluzas las adelfas y los juncos marcan agua bajo la arena.",
  "Valles, fondos de barranco y el pie de laderas y roquedos.",
  "Insectos (abejas, avispas, mosquitos) y pájaros que vuelan bajo y recto al amanecer o al atardecer suelen ir o volver del agua.",
  "Sendas de animales que bajan y convergen.",
  "Mapas: fuentes, pozos, abrevaderos y manantiales aparecen en los mapas topográficos del IGN y en las apps de mapas sin conexión.",
])}
<h3>Cavar en una rambla o arroyo seco</h3>
${pasos([
  "Busca la curva exterior del cauce (donde el agua golpeaba), el punto más bajo o el pie de las plantas verdes.",
  "Cava un hoyo de 50 cm a 1 m. Si la arena sale húmeda, espera: el agua se irá filtrando al fondo.",
  "Recoge con un vaso o empapa una tela y escúrrela.",
])}
<h3>Pozo de filtración junto a un agua turbia</h3>
${fig("pozo", "El terreno hace de primer filtro.")}
<h3>Transpiración de las plantas</h3>
${fig("transpira", "Útil en zonas secas con matorral verde y sol.")}
<h3>Otras fuentes</h3>
${tabla(["Fuente", "Cómo", "Ojo"], [
  ["Lluvia", "Lona o poncho en pendiente hacia un recipiente; canalones; plásticos.", "La mejor fuente del campo. Desecha los primeros minutos."],
  ["Rocío", "Al amanecer, pasa un trapo limpio (o átatelo a los tobillos y camina por la hierba) y escúrrelo.", "Lento. Evita hierba junto a caminos o cultivos tratados."],
  ["Nieve y hielo", "Derrítelos en un recipiente, mejor con un poco de agua en el fondo para que no se queme la cazuela.", "No comas nieve: enfría mucho el cuerpo. El hielo da más agua que la nieve."],
  ["Huecos de árboles y rocas", "Absorbe con una tela o un tubo.", "Suele estar muy contaminada: siempre hervir."],
  ["Destilador solar", "Ver <a href=\"#/a/agua-fuera\">Conseguir agua fuera de casa</a>.", "Produce muy poco; sirve para agua salada."],
])}
<h3>Hervir sin cazuela</h3>
${lista([
  "Una lata limpia (quita el plástico interior quemándola vacía primero) o una botella de aluminio sin pintar.",
  "Una botella de plástico llena de agua aguanta un rato cerca de las brasas porque el agua la refrigera, pero se deforma y puede soltar sustancias. Solo como último recurso.",
  "Piedras calientes: calienta piedras en el fuego y échalas con dos palos en un recipiente de madera, corteza o un hoyo forrado con plástico.",
])}
${peligro("<strong>No calientes piedras sacadas de ríos o charcas</strong> ni piedras porosas: el agua que tienen dentro se convierte en vapor y pueden reventar y lanzar trozos. Usa piedras secas de zonas altas.")}
${peligro("No bebas agua de mar, orina, sangre ni alcohol. Tampoco de charcas con espuma verde-azulada o aspecto de pintura (cianobacterias): hervir no destruye sus toxinas.")}
${fuente("FM 21-76 / FM 3-05.70 (cap. «Water procurement»); CDC, desinfección del agua en emergencias; OMS, cianobacterias en aguas de consumo.")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "hab-trampas",
        titulo: "Trampas: lo que dice la ley y cómo funcionan",
        html: `
${peligro("<strong>En España, lazos, cepos y trampas no selectivas están prohibidos</strong> (Ley 42/2007 de Patrimonio Natural y de la Biodiversidad, art. 62.3 y anexo VII; ley andaluza de flora y fauna). Usar medios no selectivos para cazar puede ser delito (Código Penal, art. 336). Esta ficha es para entender cómo funcionan y para una situación extrema real de supervivencia, no para practicar en el monte.")}
<h3>La realidad: rinden muy poco</h3>
<p>Los manuales militares lo dicen claro: para tener opciones hay que colocar <strong>muchas trampas</strong> (decenas), en los sitios correctos, y revisarlas a diario. Un conejo aporta poca grasa. En una crisis, las legumbres de la despensa, las plantas silvestres conocidas, los caracoles, los insectos y la pesca dan más comida por menos esfuerzo y riesgo (ver <a href="#/a/proteina-silvestre">Caracoles, pesca, insectos y caza</a>).</p>
<h3>Dónde colocarlas</h3>
${lista([
  "En <strong>sendas</strong> marcadas de animales, sobre todo donde se estrechan (entre matorrales, bajo una rama, en un paso entre rocas).",
  "Cerca de madrigueras, comederos y bebederos, nunca justo en la boca de la madriguera.",
  "Señales: huellas, excrementos (los del conejo son bolitas redondas en montones, en «letrinas»), pelos, hierba comida, escarbaduras.",
  "Toca lo menos posible y frótate las manos con tierra o humo: el olor humano los ahuyenta.",
])}
<h3>Lazo de alambre</h3>
${fig("lazo", "Esquema del principio. Su uso está prohibido salvo necesidad extrema.")}
<p>Un lazo corredizo de alambre fino se ata a algo firme sobre la senda. El animal mete la cabeza al pasar y el lazo se cierra. Para conejo, el lazo es del tamaño de un puño y su borde inferior queda a unos cuatro dedos del suelo.</p>
<h3>Trampa de peso en «figura 4»</h3>
${fig("figura4", "Tres palos con muescas sujetan una piedra plana. Sirve para ratones, ratas y pájaros pequeños.")}
${pasos([
  "Talla tres palos de grosor similar: un poste vertical con la punta en bisel, una palanca con una muesca en el centro y un gatillo largo con una muesca donde cruza el poste.",
  "Monta la figura 4 sin la piedra hasta que se sostenga sola.",
  "Apoya una piedra plana pesada (o un tronco) sobre la punta de la palanca y pon el cebo en el extremo del gatillo, bajo la piedra.",
  "Cuidado al montarla: las manos quedan debajo del peso. Móntala siempre con la piedra sujeta por otra persona o calzada.",
])}
<h3>Si se captura un animal</h3>
${lista([
  "<strong>Revisa las trampas al amanecer y al atardecer.</strong> Un animal atrapado sufre, y otros depredadores se lo llevan.",
  "Si cae un animal protegido, un perro o un gato, suéltalo. En Andalucía viven el lince ibérico y el gato montés: las trampas no selectivas son una de sus amenazas.",
  "Manipula conejos y liebres con guantes y lávate bien: pueden transmitir la <strong>tularemia</strong> por la piel. Descarta los animales que parezcan enfermos o que se dejen coger con facilidad.",
  "Cocina la carne de caza siempre muy hecha, nunca poco cocinada.",
])}
${fuente("Ley 42/2007, del Patrimonio Natural y de la Biodiversidad (art. 62.3 y anexo VII); Código Penal, art. 336; FM 21-76 / FM 3-05.70 (cap. «Food procurement: traps and snares»); Ministerio de Sanidad, evaluación del riesgo de tularemia; Junta de Andalucía, información sobre tularemia.")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "hab-pesca",
        titulo: "Pesca con utensilios improvisados",
        html: `
${aviso("En Andalucía hace falta licencia para pescar en ríos y embalses y también para la pesca recreativa en el mar, y hay tallas mínimas, vedas y especies protegidas. Las nasas y las redes están prohibidas en ríos y embalses salvo autorización. En una emergencia real de supervivencia, prima la vida; hasta entonces, practica con licencia y caña.")}
<h3>El equipo improvisado</h3>
${fig("anzuelos", "Tres anzuelos que se pueden hacer con lo que hay en el bolsillo o en el campo.")}
${tabla(["Pieza", "Con qué"], [
  ["Sedal", "Hilo dental, hilo de coser fuerte, las hebras interiores del paracord, sedal del kit (pesa nada)."],
  ["Anzuelo", "Imperdible o alfiler doblado; anillas de latas recortadas; espinas de espino o zarza; anzuelo de gorja de madera o hueso."],
  ["Plomo", "Una piedrecita atada, una tuerca, un clavo."],
  ["Boya (flotador)", "Un trozo de corcho, una rama seca, una pluma gruesa, el tapón de una botella."],
  ["Caña", "Una caña o vara flexible de 2–3 m. También vale enrollar el sedal en una botella o lata y lanzarlo a mano."],
  ["Cebo", "Lombrices (bajo piedras y en tierra húmeda), saltamontes, larvas, migas de pan amasadas, trozos de tripa o de un pez anterior."],
])}
<h3>Dónde y cuándo</h3>
${lista([
  "Al amanecer y al atardecer, y antes de una tormenta.",
  "En remansos, a la sombra, bajo orillas socavadas, junto a troncos caídos, donde entra un arroyo en un río y al pie de saltos de agua.",
  "Con calor, los peces bajan a zonas profundas y sombrías.",
  "Muévete despacio y sin que tu sombra caiga en el agua.",
])}
<h3>Nasa de garrafa</h3>
${fig("nasa", "Se coloca en una corriente suave, sujeta con piedras, y se revisa cada pocas horas.")}
<h3>Limpiar y cocinar el pescado</h3>
${pasos([
  "Mátalo enseguida con un golpe seco en la cabeza.",
  "Abre la tripa desde el orificio anal hasta las agallas, saca las vísceras y quita las agallas. Lávalo.",
  "Cocínalo bien hecho: asado en un palo junto a las brasas, envuelto en hojas o barro, o hervido.",
  "Entierra o aleja las tripas del campamento (atraen animales) o úsalas como cebo.",
])}
${peligro("No comas pescado crudo de río ni de mar: parásitos (anisakis en el pescado de mar). Desecha el pescado que huela mal, tenga la carne blanda que no recupera la forma al apretarla, ojos hundidos o agallas grises. Si encuentras peces muertos flotando, no los cojas: el agua puede estar contaminada.")}
${fuente("FM 21-76 / FM 3-05.70 (cap. «Fish and fishing»); Junta de Andalucía, normativa de pesca continental y marítima recreativa; AESAN, anisakis.")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "hab-utensilios",
        titulo: "Cuerda, utensilios y cocina sin cacharros",
        html: `
<h3>Cuerda con fibras naturales</h3>
${fig("cuerda", "Con esta técnica se hacen sedales, cordones y cuerdas resistentes.")}
${tabla(["Fibra", "Dónde", "Cómo"], [
  ["Esparto", "Lomas secas de Andalucía oriental (Almería, Granada, Jaén).", "La fibra tradicional del sureste. Se usa seco, o mejor macerado unos días en agua para que sea flexible. Muy resistente."],
  ["Juncos y enea", "Orillas de ríos y charcas.", "Secos y luego humedecidos un poco antes de torcerlos."],
  ["Ortiga", "Bordes de caminos, zonas húmedas y con nitratos.", "Con guantes, quita las hojas, aplasta el tallo y separa las fibras de la piel exterior. Fibra fina y fuerte."],
  ["Corteza interior", "Sauce, chopo, tilo.", "Tiras de la capa blanda bajo la corteza de ramas muertas recientes. No descortezes árboles vivos."],
  ["Zarza", "Casi en todas partes.", "Quita las espinas raspando con la navaja y abre el tallo: las tiras exteriores sirven para atar."],
])}
<h3>Utensilios básicos</h3>
${lista([
  "<strong>Olla:</strong> una lata grande con dos agujeros y un asa de alambre. Quema primero el plástico interior con la lata vacía.",
  "<strong>Cuenco y cuchara:</strong> pon una brasa sobre un trozo de madera, sopla para que queme hacia dentro y raspa la parte carbonizada con una piedra o la navaja. Repite.",
  "<strong>Parrilla:</strong> palos verdes cruzados sobre dos piedras, o una rejilla de alambre.",
  "<strong>Pinchos y palillos:</strong> ramas verdes de árboles conocidos (sauce, avellano, olivo, encina).",
  "<strong>Mochila improvisada:</strong> una manta o lona enrollada con las cosas dentro, atada por los extremos y en bandolera.",
])}
${peligro("Nunca uses para pinchos, palillos ni para cocinar ramas de <strong>adelfa</strong> (muy tóxica, incluso su humo), <strong>tejo</strong> o <strong>ricino</strong>. Si no conoces la planta, no la acerques a la comida.")}
<h3>Cocinar sin cazuela</h3>
${tabla(["Método", "Cómo", "Para"], [
  ["Asar en pincho", "Junto a las brasas (no sobre la llama), girando a menudo.", "Pescado, carne, setas conocidas."],
  ["En las brasas", "Envuelto en papel de aluminio, o directamente sobre las brasas sin llama.", "Patatas, cebollas, verduras, pescado envuelto."],
  ["Envuelto en barro", "Una capa de barro de 2–3 cm alrededor de la comida (pescado con escamas, por ejemplo) y enterrado en las brasas. Al romperlo salen piel y escamas.", "Pescado, aves pequeñas."],
  ["Piedra plana", "Una losa delgada y seca sobre el fuego como plancha (nunca de río).", "Tortas de harina y agua, huevos, carne en filetes."],
  ["Horno de hoyo", "Hoyo con piedras calientes en el fondo, comida envuelta, tierra encima, 1–3 horas.", "Grandes piezas, tubérculos."],
])}
${fuente("FM 21-76 / FM 3-05.70 (caps. «Field-expedient weapons, tools and equipment» y «Cooking»); oficios tradicionales del esparto en Andalucía oriental.")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "hab-calor-campo",
        titulo: "Sobrevivir al calor en el campo",
        html: `
<p>En Andalucía, el calor mata más en el campo que el frío. Un excursionista perdido en verano sin agua puede morir en horas.</p>
${pasos([
  "<strong>Muévete solo al amanecer, al atardecer o de noche</strong> (con luna y linterna, y con cuidado). En las horas centrales, a la sombra y quieto.",
  "<strong>No racionas el agua, racionas el sudor:</strong> bebe cuando tengas sed, no la guardes mientras te deshidratas. Lo que debes reducir es el esfuerzo y el sol.",
  "Cúbrete: manga larga clara y holgada, gorro de ala ancha o un pañuelo mojado sobre la cabeza y la nuca. No te quites la camiseta.",
  "No te tumbes en el suelo recalentado: entre 20 y 50 cm por encima o por debajo de la superficie hay muchos grados menos.",
  "Come poco y salado si bebes mucho; las proteínas aumentan la necesidad de agua.",
  "Vigila los signos de agotamiento por calor y golpe de calor: ver <a href=\"#/a/calor\">Golpe de calor</a>.",
])}
${fuente("FM 21-76 / FM 3-05.70 (cap. «Desert survival»); Ministerio de Sanidad, plan de calor.")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "hab-errores",
        titulo: "Errores que matan en el campo",
        html: `
${tabla(["Error", "Qué hacer en su lugar"], [
  ["No decir a nadie a dónde vas", "Deja la ruta y la hora de vuelta a alguien. Si no vuelves, sabrán dónde buscarte."],
  ["Seguir andando perdido", "Para, abrígate, bebe, piensa. Si no sabes volver, quédate en un sitio visible y haz señales."],
  ["Mojarse con frío", "Quítate capas antes de sudar; cámbiate de ropa seca en cuanto puedas. La ropa mojada causa la mayoría de las hipotermias."],
  ["Cruzar ríos crecidos", "Busca un puente o espera a que baje (suele ser horas). Si no hay más remedio: por la zona ancha, de cara a la corriente, con un palo, mochila desabrochada."],
  ["Acampar en una rambla o barranco", "Siempre en zona elevada, lejos del cauce."],
  ["Comer setas o plantas «que parecen»", "Solo lo que conozcas con total seguridad. La «prueba de comestibilidad» no es fiable (ver su ficha)."],
  ["Beber agua sin tratar", "Hiérvela o desinféctala. Una diarrea en el campo deshidrata y te deja sin fuerzas."],
  ["Gastar la batería del móvil", "Modo avión y bajo consumo; enciéndelo a ratos para buscar cobertura y llamar al 112."],
  ["Separarse del grupo", "Seguir juntos al ritmo del más lento."],
  ["Hacer fuego descontrolado", "Pequeño, en un claro, sin viento fuerte, con agua o tierra al lado."],
])}
${fuente("Estadísticas y recomendaciones de los grupos de rescate en montaña de la Guardia Civil (GREIM) y de las federaciones de montaña; FM 21-76.")}
`,
      },
    ],
  });
})();

// Ficha de uso del mapa sin conexión, al principio de la sección «Mapas»
(function () {
  const { aviso, nota, pasos, lista, fuente } = window.H;
  const sec = SECCIONES.find((s) => s.id === "mapas");
  if (!sec) return;
  sec.articulos.unshift({
    id: "mapa-app",
    titulo: "Mapa sin conexión de esta app: descargar, ubicarte, compartir y grabar rutas",
    html: `
<p><a class="btn prim" href="#/mapa-offline">🗺️ Abrir el mapa sin conexión</a></p>
<h3>1. Descarga hoy tus zonas (con wifi)</h3>
${pasos([
  "Abre el mapa, elige el tipo (callejero, topográfico o foto aérea) y encuadra la zona.",
  "Elige el detalle máximo. Para tu barrio, «Barrio» o «Calle». Para la provincia o una ruta larga, «Comarca».",
  "Pulsa «Descargar la zona visible». La app te dice antes cuántas teselas y megas ocupa.",
  "Repite con: tu casa, el colegio y el trabajo, la casa de familiares, los puntos de encuentro, el hospital y la ruta de evacuación.",
])}
${nota("Un barrio a máximo detalle ocupa unos 10–30 MB; la provincia a nivel comarca, unos 20–60 MB. Puedes borrar zonas cuando quieras.")}
<h3>2. Ubícate (el GPS no necesita internet)</h3>
${lista([
  "«Dónde estoy» marca tu posición en el mapa con un círculo de precisión. Al aire libre es más rápido y preciso.",
  "«Seguirme» mantiene el mapa centrado mientras andas.",
  "«Marcar punto» o una pulsación larga en el mapa guardan lugares (encuentro, agua, farmacia…). Son los mismos puntos de <a href=\"#/mapa\">Mis puntos GPS</a>.",
])}
<h3>3. Comparte tu ubicación con la familia</h3>
${lista([
  "«SMS a toda la familia» abre un SMS con tus coordenadas y enlaces de mapa a los teléfonos del <a href=\"#/plan-familiar\">plan familiar</a>. <strong>El SMS funciona sin internet</strong> si hay cobertura, y suele pasar cuando las llamadas no.",
  "Quien lo reciba con esta app puede pulsar «Añadir ubicación recibida», pegar el mensaje y verte en su mapa descargado, también sin internet.",
  "Con internet también puedes usar WhatsApp o «Compartir…».",
])}
<h3>4. Graba y comparte rutas</h3>
${lista([
  "«Grabar ruta» guarda tu recorrido. En la app de Android sigue grabando con la pantalla apagada; en el navegador, solo con la app abierta.",
  "Al terminar, «Compartir» envía la ruta como archivo GPX (el formato estándar). Quien la reciba la abre con «Abrir GPX recibido» o con cualquier app de mapas.",
  "«Compartir mis puntos (GPX)» envía de una vez los puntos de encuentro de la familia.",
])}
${aviso("Esta app no comparte tu ubicación en tiempo real: eso necesita internet y un servidor. Para seguimiento en directo con internet, usa la ubicación en tiempo real de WhatsApp o Google Maps. Lo que envía la app es una foto fija de dónde estás.")}
${fuente("Cartografía del Instituto Geográfico Nacional (IGN Base, MTN y PNOA), licencia CC BY 4.0 ign.es; visor Leaflet (licencia BSD).")}
`,
  });
})();

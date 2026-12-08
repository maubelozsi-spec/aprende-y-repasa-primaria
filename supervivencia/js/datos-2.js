// Secciones: Agua · Comida · Conservación de alimentos
(function () {
  const { aviso, peligro, nota, fuente, lista, pasos, check, tabla, fig } = window.H;

  SECCIONES.push({
    id: "agua",
    titulo: "Agua",
    icono: "💧",
    color: "#2980b9",
    resumen: "Cuánta necesitas, dónde encontrarla, cómo filtrarla, desinfectarla y guardarla.",
    articulos: [
      {
        id: "agua-cuanta",
        titulo: "Cuánta agua necesitas",
        html: `
${tabla(["Uso", "Litros por persona y día", "Fuente"], [
  ["Solo beber (mínimo, clima templado)", "1,5–2 L", "Protecció Civil de Catalunya"],
  ["Beber + cocinar", "3–4 L", "Guías de emergencia habituales"],
  ["Beber, cocinar e higiene básica (supervivencia prolongada)", "7,5–15 L", "Manual Esfera (normas humanitarias)"],
])}
<p>Con calor, esfuerzo físico, fiebre, diarrea, embarazo o lactancia se necesita más. Los niños se deshidratan antes que los adultos.</p>
<h3>Señales de que bebes poco</h3>
${lista(["Orina escasa y oscura (debe ser color paja claro).", "Sed, boca seca, dolor de cabeza.", "Cansancio, mareo al levantarse, irritabilidad.", "En bebés: fontanela hundida, llanto sin lágrimas, pocos pañales mojados."])}
${aviso("No raciones el agua de beber por debajo de lo que necesitas: es mejor beber lo necesario hoy y buscar más mañana que deshidratarse. Ahorra en otros usos (higiene con toallitas, platos con poca agua).")}
${nota("Si tienes poca agua, come menos alimentos salados y proteicos (requieren más agua para digerirse) y evita el esfuerzo en las horas de calor.")}
`,
      },
      {
        id: "agua-casa",
        titulo: "Reservas de agua escondidas en casa",
        html: `
<p>Una vivienda normal guarda bastante agua sin que lo sepamos:</p>
<h3>El termo eléctrico (50–100 L)</h3>
${fig("termo", "Pasos para vaciar un termo eléctrico. Si el corte de agua es por contaminación de la red, cierra la entrada antes de que entre agua sucia.")}
${pasos([
  "Desconecta el termo (y el gas si es de gas). Espera a que se enfríe.",
  "Cierra la llave de entrada de agua fría al termo (o la llave general de la casa).",
  "Abre un grifo de agua caliente en un piso superior de la casa o el más cercano: deja entrar aire.",
  "Abre la llave de vaciado de la parte inferior y recoge el agua. Las primeras tandas pueden traer sedimentos: déjalas reposar.",
])}
<h3>Las tuberías</h3>
<p>Abre el grifo más alto de la casa (para que entre aire) y recoge el agua del grifo más bajo. Salen unos litros.</p>
<h3>Otros depósitos</h3>
${lista([
  "<strong>Cisterna del inodoro</strong> (el depósito de atrás, no la taza): 6–10 L. Potable tras desinfectar, siempre que no tenga pastillas químicas de limpieza.",
  "<strong>Cubitos de hielo</strong> del congelador.",
  "<strong>Líquido de conservas</strong> de verduras y frutas: se puede beber o usar para cocinar.",
  "<strong>Bañera</strong>: llénala nada más irse la luz o al recibir un aviso. Para el WC e higiene; para beber, desinfectar.",
  "<strong>Piscina</strong>: no se bebe (químicos), pero sirve para cisternas, limpieza y fregar.",
])}
${peligro("Nunca bebas agua del circuito de calefacción ni de radiadores: lleva aditivos y está estancada.")}
`,
      },
      {
        id: "agua-fuera",
        titulo: "Conseguir agua fuera de casa",
        html: `
<h3>Fuentes, de más a menos fiables</h3>
${pasos([
  "<strong>Lluvia</strong>: recógela con lonas, canalones y cubos limpios. Desecha los primeros minutos de lluvia (lavan el tejado). Aunque es bastante limpia, desinféctala si la vas a beber.",
  "<strong>Manantiales</strong>: mejor justo donde brota. Desinfecta igualmente.",
  "<strong>Ríos y arroyos de corriente rápida</strong>: siempre filtrar y desinfectar. Coge agua aguas arriba de pueblos, granjas o carreteras.",
  "<strong>Lagos, embalses y charcas</strong>: más riesgo de contaminación y algas. Filtrar y desinfectar; si hay espuma verde-azulada o la superficie parece pintura, no la uses (toxinas de cianobacterias que no se eliminan hirviendo).",
])}
<h3>Métodos de último recurso</h3>
${fig("destilador", "Destilador solar: útil para potabilizar agua salada o muy sucia, pero produce muy poco.")}
${lista([
  "<strong>Destilador solar</strong>: un hoyo con un recipiente en el centro, cubierto con plástico transparente y una piedra en el centro. Rendimiento real: 0,1–0,5 L al día. Sirve más para potabilizar agua salada o sucia (echándola dentro del hoyo) que para «sacar agua de la tierra».",
  "<strong>Rocío</strong>: al amanecer, pasa un paño limpio por la hierba y escúrrelo. Lento, pero funciona en zonas húmedas.",
  "<strong>Bolsa en una rama</strong>: una bolsa transparente cerrada sobre ramas verdes al sol recoge la transpiración. Solo de plantas que sepas que no son tóxicas (nunca adelfa).",
])}
${peligro("No bebas agua de mar ni orina: aumentan la deshidratación. Tampoco agua de zonas inundadas sin tratar: puede llevar aguas fecales y combustibles.")}
`,
      },
      {
        id: "agua-filtrar",
        titulo: "Clarificar y filtrar el agua turbia",
        html: `
<p>Filtrar <strong>quita la suciedad</strong>, pero <strong>no mata los microbios</strong>. Es el paso previo a la desinfección, y hace que esta funcione mucho mejor (el cloro y el sol no actúan bien en agua turbia).</p>
<h3>1. Decantar</h3>
<p>Deja el agua en reposo varias horas en un recipiente. Pasa con cuidado la parte de arriba a otro recipiente sin remover el fondo.</p>
<h3>2. Colar</h3>
<p>Pásala por varias capas de tela limpia (camiseta de algodón, pañuelo, filtro de café).</p>
<h3>3. Filtro de capas</h3>
${fig("filtro", "Filtro casero de capas en una botella cortada.")}
${pasos([
  "Corta el fondo de una botella grande de plástico y ponla boca abajo. En el cuello mete un trozo de tela o algodón.",
  "Añade capas de abajo arriba: carbón vegetal triturado (de una hoguera, sin cenizas, lavado), arena fina, arena gruesa y grava.",
  "Lava el filtro pasando agua varias veces hasta que salga clara.",
  "Echa el agua turbia por arriba. Desecha el primer litro filtrado.",
])}
${aviso("El agua que sale de este filtro parece limpia pero puede estar llena de bacterias, virus y parásitos. Desinféctala siempre después.")}
<h3>Filtros comerciales</h3>
<p>Los filtros de bolsillo o de pajita con poro de 0,1–0,2 micras eliminan bacterias y protozoos (giardia, criptosporidio), pero normalmente <strong>no virus</strong>. En zonas pobladas, combínalos con cloro o hervido.</p>
${nota("Ningún método casero elimina productos químicos (combustibles, pesticidas, metales pesados). El carbón activado los reduce en parte. Si sospechas contaminación química, busca otra fuente.")}
`,
      },
      {
        id: "agua-desinfectar",
        titulo: "Desinfectar: hervir, lejía, sol y pastillas",
        html: `
<h3>1. Hervir (el método más seguro)</h3>
<p>Lleva el agua a ebullición fuerte (burbujas grandes y continuas) durante <strong>1 minuto</strong>. Por encima de unos 2.000 m de altitud, <strong>3 minutos</strong>. Deja enfriar tapada. Para mejorar el sabor, pásala varias veces de un recipiente a otro (se airea).</p>
<p>Hervir mata bacterias, virus y parásitos, pero no quita químicos ni turbidez.</p>
<h3>2. Lejía</h3>
${pasos([
  "Usa solo lejía en cuya etiqueta ponga <strong>«apta para la desinfección del agua de bebida»</strong>. Sin perfume, sin detergente y sin caducar.",
  "Sigue la dosis de la etiqueta. Como orientación: <strong>2–3 gotas por litro</strong> de agua clara para lejías de 4–6 % de cloro activo. El doble si el agua está turbia o muy fría.",
  "Remueve y espera <strong>30 minutos</strong> sin beber.",
  "Debe notarse un ligero olor a cloro. Si no se nota, repite la dosis y espera otros 15 minutos.",
])}
<p>Calcula las gotas exactas según tu lejía en <a href="#/herramientas">Herramientas → Lejía</a>.</p>
${peligro("Nunca mezcles lejía con amoniaco, vinagre ni otros limpiadores: genera gases tóxicos. Las lejías con detergente o perfume no sirven para beber.")}
<h3>3. Desinfección solar (SODIS)</h3>
${fig("sodis", "Método SODIS, recomendado por la OMS para agua clara.")}
${pasos([
  "Botellas PET transparentes, sin etiqueta, de 2 L o menos y sin muchos arañazos.",
  "Agua clara (prueba: pon la botella llena sobre un titular de periódico; si se lee, vale).",
  "Agita la botella llena 3/4 partes durante 20 segundos para oxigenar, y termina de llenar.",
  "Túmbala al sol sobre una chapa o superficie clara: <strong>6 horas</strong> de sol incluyendo el mediodía, o <strong>2 días</strong> seguidos si está nublado. Con lluvia continua, no funciona.",
  "Bebe directamente de la botella.",
])}
<h3>4. Pastillas potabilizadoras</h3>
<p>De cloro o dióxido de cloro, se venden en farmacias y tiendas de montaña. Ligeras y fiables: lleva siempre en la mochila. Sigue las instrucciones (normalmente 30 minutos de espera; hasta 4 horas para criptosporidio con dióxido de cloro).</p>
${fuente("CDC (hervido: 1 min, 3 min sobre 6.500 pies ≈ 2.000 m); EPA, «Desinfección de agua potable en situaciones de emergencia»; Eawag/Sandec, manual SODIS 2016; Real Decreto 3360/1983 sobre lejías aptas para agua de bebida.")}
`,
      },
      {
        id: "agua-guardar",
        titulo: "Almacenar agua",
        html: `
${lista([
  "Lo más sencillo: agua embotellada comercial. Guárdala en sitio fresco y oscuro, lejos de productos químicos o gasolina (el plástico deja pasar olores). Rota según la fecha de consumo preferente.",
  "Si la envasas tú: garrafas de uso alimentario o botellas PET de refresco bien lavadas. No uses envases de leche (restos de grasa) ni de productos químicos.",
  "Agua del grifo clorada: se conserva bien unos 6 meses en envases limpios y cerrados. Pasado ese tiempo, cámbiala o vuelve a desinfectarla.",
  "Etiqueta cada envase con la fecha.",
  "No llenes del todo envases que vayas a congelar.",
])}
${nota("Un bidón de 25 L pesa 25 kg: mejor varios de 5–8 L, más fáciles de mover y si uno se contamina no pierdes todo.")}
`,
      },
    ],
  });

  SECCIONES.push({
    id: "comida",
    titulo: "Comida",
    icono: "🥫",
    color: "#d35400",
    resumen: "Cocinar sin luz, racionar, plantas silvestres comestibles, caracoles, pesca e insectos.",
    articulos: [
      {
        id: "cocinar-sin-luz",
        titulo: "Cocinar sin electricidad",
        html: `
<h3>Opciones</h3>
${tabla(["Método", "Ventajas", "Riesgos y precauciones"], [
  ["Hornillo de camping gas", "Rápido, barato, fácil.", "Gasta oxígeno y produce monóxido de carbono: solo con ventana abierta o en balcón. Nunca para calentar la casa."],
  ["Barbacoa de carbón o leña", "Combustible fácil.", "Solo al aire libre. El carbón en interior mata (monóxido). Prohibido en el monte en época de riesgo."],
  ["Cocina cohete (rocket stove)", "Muy eficiente con ramitas.", "Al aire libre. Ver «Fuego»."],
  ["Cocina solar", "Gratis, sin humo.", "Necesita sol directo; lenta (2–4 h)."],
  ["Caja de calor retenido", "Ahorra hasta el 70 % del combustible.", "Ninguno; solo planificar con antelación."],
])}
<h3>Caja de calor retenido</h3>
${fig("cajaCalor", "La olla caliente sigue cocinando dentro del aislamiento sin gastar más gas.")}
<p>Se hierve el guiso, el arroz o la legumbre ya remojada unos minutos (5 para arroz, 15 para legumbres), y la olla tapada se mete en una caja, nevera portátil o cesta rellena de mantas, cojines o paja. En 2–6 horas está hecho. Al sacarlo, vuelve a hervirlo un par de minutos si no está bien caliente.</p>
<h3>Cocina solar de caja</h3>
${pasos([
  "Caja de cartón con tapa; dentro, otra caja más pequeña forrada de papel de aluminio, con papel arrugado entre ambas como aislante.",
  "Una olla oscura con tapa en el centro.",
  "Cubre con un cristal o plástico transparente bien ajustado.",
  "Una solapa forrada de aluminio refleja el sol hacia dentro. Oriéntala al sol y reajústala cada hora.",
])}
<p>En verano andaluz puede alcanzar 90–120 °C: suficiente para cocer arroz, verdura, huevos o pasteurizar agua.</p>
${peligro("Nunca uses un hornillo, brasero, barbacoa o generador dentro de casa, en el garaje o en un balcón cerrado. El monóxido de carbono no huele y mata. Síntomas: dolor de cabeza, mareo, náuseas, somnolencia en varias personas a la vez → sal al aire libre y llama al 112.")}
`,
      },
      {
        id: "racionar",
        titulo: "Racionar y priorizar la comida",
        html: `
${pasos([
  "<strong>Primero lo perecedero</strong>: frigorífico (primeras horas), congelador (primeros 1–2 días), luego despensa.",
  "<strong>Haz inventario</strong>: anota qué hay y cuántas calorías aproximadas suman. Divide entre personas y días.",
  "<strong>No recortes el agua</strong> para ahorrar comida, y si hay poca agua come menos sal y proteína.",
  "<strong>Prioriza a niños, embarazadas, enfermos</strong> y a quien hace trabajo físico.",
  "<strong>Come caliente</strong> al menos una vez al día si puedes: da moral y calor.",
  "<strong>No malgastes energía</strong>: reposo en las horas de calor, tareas pesadas a primera hora.",
])}
<p>Un adulto puede reducir a 1.200–1.500 kcal diarias durante un tiempo limitado sin daño serio si está sano y descansa, aunque perderá peso y fuerza. Los niños no deben pasar hambre: necesitan comer cada pocas horas.</p>
${nota("Una cucharada de aceite de oliva aporta unas 90 kcal. Añadir aceite y frutos secos a las comidas es la forma más sencilla de subir calorías con poco volumen.")}
`,
      },
      {
        id: "silvestres",
        titulo: "Plantas silvestres comestibles de España",
        html: `
${peligro("Regla de oro: <strong>si no estás 100 % seguro de la identificación, no te la comas</strong>. Aprende a reconocerlas ahora, con alguien que las conozca o con una guía de campo con fotos. Este texto no es suficiente para identificar una planta por primera vez.")}
<h3>Reglas básicas</h3>
${lista([
  "No recojas junto a carreteras, vías de tren, cultivos fumigados o zonas donde pasan perros.",
  "Lava bien. Cuece cuando se indique (la cocción elimina oxalatos y otras sustancias).",
  "Prueba primero una cantidad pequeña aunque la conozcas: puede haber alergias.",
  "<strong>Evita todas las umbelíferas</strong> silvestres (flores en forma de paraguas: zanahorias, perejiles, hinojos silvestres) salvo que seas experto: incluyen la cicuta y el nabo del diablo, mortales.",
  "<strong>No comas setas</strong> silvestres sin un experto micólogo: los errores son mortales y los síntomas de la más peligrosa (<em>Amanita phalloides</em>) aparecen cuando el hígado ya está dañado.",
])}
<h3>Las más fáciles y comunes</h3>
${tabla(["Planta", "Qué se come", "Cómo", "Cuidado con"], [
  ["Ortiga (<em>Urtica</em>)", "Hojas tiernas (puntas)", "Siempre cocida (pierde el picor): tortilla, sopa, potaje. Muy nutritiva.", "Recógela con guantes. No las viejas en flor."],
  ["Tagarnina o cardillo (<em>Scolymus hispanicus</em>)", "Penca central de la hoja (sin espinas)", "Típica de Andalucía: esparragá, con huevo, en potaje. Cocida.", "Pincha mucho: guantes y cuchillo."],
  ["Espárrago triguero silvestre (<em>Asparagus acutifolius</em> y otros)", "Brotes tiernos en primavera", "Revuelto, a la plancha, en tortilla.", "Bayas y planta adulta no se comen."],
  ["Verdolaga (<em>Portulaca oleracea</em>)", "Hojas y tallos carnosos", "Cruda en ensalada o cocida.", "Confusión con lechetreznas (<em>Euphorbia</em>), que sueltan látex blanco al romperlas: la verdolaga no."],
  ["Collejas (<em>Silene vulgaris</em>)", "Hojas tiernas antes de florecer", "Revuelto, arroz, potaje.", "Aprende a reconocerla con alguien."],
  ["Diente de león (<em>Taraxacum</em>)", "Hojas jóvenes, flores, raíz", "Hojas en ensalada (amargas) o cocidas. Raíz tostada como sucedáneo de café.", "Látex blanco normal en esta planta."],
  ["Malva (<em>Malva sylvestris</em>)", "Hojas y flores", "Cocidas en sopas; flores en ensalada.", "Poco riesgo."],
  ["Bellotas dulces de encina (<em>Quercus ilex</em> subsp. <em>ballota</em>)", "Fruto", "Asadas o cocidas. Las amargas (quejigo, alcornoque) necesitan remojo en agua cambiada varios días para quitar taninos. Se puede hacer harina.", "Comer mucha cruda amarga irrita el estómago."],
  ["Higo chumbo (<em>Opuntia</em>)", "Fruto", "Pelado; muy energético.", "Las espinas diminutas (gloquidios): cógelo con pinzas, frótalo en arena o pélalo con tenedor y cuchillo."],
  ["Zarzamora (<em>Rubus ulmifolius</em>)", "Moras maduras (finales de verano)", "Crudas, en mermelada.", "Poco riesgo; lávalas."],
  ["Algarroba (<em>Ceratonia siliqua</em>)", "Vaina madura (pulpa dulce)", "Cruda o en harina.", "Las semillas son duras: no se comen."],
])}
${fuente("Ministerio de Sanidad, «Plantas tóxicas»; casos documentados de intoxicación mortal por <em>Oenanthe crocata</em> en Galicia (2022) y Portugal (2017).")}
`,
      },
      {
        id: "prueba-comestibilidad",
        titulo: "La «prueba universal de comestibilidad»: por qué no fiarse",
        html: `
<p>Algunos manuales militares describen una «prueba de comestibilidad»: separar la planta en partes, frotarla en la piel, ponerla en los labios, masticar y esperar horas antes de comer más.</p>
<h3>Problemas reales</h3>
${lista([
  "<strong>No detecta venenos de efecto retardado</strong>: la cicuta, el nabo del diablo, la adelfa o las amanitas pueden no dar síntomas iniciales en pequeña cantidad y matar después.",
  "Requiere 24 horas o más por cada parte de cada planta, sin comer otra cosa. En una crisis, ese tiempo y ese ayuno cuestan más de lo que aportan las pocas calorías de casi cualquier hierba.",
  "Muchas plantas silvestres aportan muy pocas calorías; su valor es en vitaminas y minerales.",
])}
<p><strong>Conclusión:</strong> mucho más seguro aprender ahora a reconocer 10–15 plantas comestibles comunes de tu zona y no probar ninguna otra. Nunca uses esta prueba con setas.</p>
`,
      },
      {
        id: "proteina-silvestre",
        titulo: "Caracoles, pesca, insectos y caza: lo legal y lo seguro",
        html: `
<h3>Caracoles (cabrillas, burgaos)</h3>
<p>Tradición andaluza y una buena proteína. Recógelos tras la lluvia lejos de cultivos con venenos para caracoles.</p>
${pasos([
  "<strong>Purgarlos</strong> 5–7 días en un recipiente ventilado, alimentados solo con harina o pan mojado y agua (o en ayuno los últimos días). Limpia el recipiente a diario.",
  "Lávalos varias veces con agua y algo de sal o vinagre hasta que no suelten baba.",
  "Cuécelos empezando en agua fría a fuego lento (salen del caparazón) y luego hierve un mínimo de 10–15 minutos.",
])}
${aviso("Nunca los comas crudos o poco hechos: pueden transmitir parásitos. Descarta los que no se muevan antes de cocinar.")}
<h3>Pesca</h3>
<p>En España se necesita licencia autonómica para pescar en aguas continentales y respetar tallas y vedas. Un sedal con anzuelo pequeño cebado con lombrices o pan es la técnica más sencilla. En el mar desde costa, la pesca recreativa también tiene normas (licencia según comunidad).</p>
<h3>Insectos</h3>
<p>Saltamontes y grillos son comestibles y muy nutritivos: <strong>siempre cocinados</strong> (tostados, fritos o hervidos) para eliminar parásitos, quitando patas y alas. Evita insectos de colores llamativos, peludos o que huelan mal, y los que estén muertos o en zonas tratadas.</p>
<h3>Caza y trampas</h3>
<p>En España la caza requiere licencia y permiso del coto. Lazos, cepos y trampas no selectivas están <strong>prohibidos</strong> por la Ley 42/2007 de Patrimonio Natural y Biodiversidad, porque atrapan también especies protegidas y animales domésticos. En una situación de emergencia real, la caza tiene muy bajo rendimiento energético para alguien sin experiencia: es más útil centrarse en la despensa, el huerto y los caracoles.</p>
`,
      },
      {
        id: "huerto",
        titulo: "Huerto de emergencia en balcón o patio",
        html: `
<p>Un huerto no te alimenta de un día para otro, pero en una crisis larga marca la diferencia. Empieza ahora.</p>
${tabla(["Cultivo", "Días hasta cosechar", "Notas"], [
  ["Brotes y germinados (lentejas, alfalfa)", "3–6", "En un tarro con agua, sin tierra. Vitamina C cuando no hay fruta fresca. Enjuagar 2 veces al día."],
  ["Rábanos", "25–30", "Muy fáciles en maceta."],
  ["Lechuga y espinaca (hoja suelta)", "30–45", "Corta las hojas exteriores y sigue produciendo."],
  ["Acelga", "50–60", "Aguanta calor y frío; produce meses."],
  ["Judías verdes", "50–70", "Enriquecen el suelo."],
  ["Calabacín", "45–60", "Muy productivo; necesita espacio."],
  ["Tomate", "70–90", "Desde planta de vivero es más rápido."],
  ["Patata", "90–120", "Se pueden plantar las que germinan en casa, en un saco de tierra."],
])}
${nota("Guarda semillas de variedades tradicionales (no híbridas F1): de ellas podrás sacar semillas para el año siguiente. Los bancos de semillas locales y asociaciones de agricultores las intercambian gratis.")}
`,
      },
    ],
  });

  SECCIONES.push({
    id: "conservar",
    titulo: "Conservar alimentos",
    icono: "🫙",
    color: "#16a085",
    resumen: "Secado, salazón, ahumado, encurtidos, fermentación, conservas seguras y frío sin luz.",
    articulos: [
      {
        id: "conservar-principios",
        titulo: "Por qué se estropea la comida y cómo evitarlo",
        html: `
<p>Los microbios que pudren la comida o nos enferman necesitan <strong>agua, temperatura templada, nutrientes y, muchos, oxígeno</strong>. Cada método de conservación les quita algo:</p>
${tabla(["Método", "Qué les quita", "Ejemplos tradicionales"], [
  ["Secado", "Agua", "Higos secos, tomates secos, pimientos choriceros, bacalao, mojama"],
  ["Sal", "Agua disponible", "Jamón, salazones de pescado, anchoas"],
  ["Azúcar", "Agua disponible", "Mermeladas, membrillo, frutas en almíbar"],
  ["Ácido", "Les impide crecer", "Encurtidos en vinagre, escabeches"],
  ["Fermentación", "Bacterias buenas producen ácido", "Aceitunas, chucrut, yogur"],
  ["Grasa", "Oxígeno (y protección)", "Lomo de orza, confit"],
  ["Calor + cierre hermético", "Los mata y evita que vuelvan", "Conservas en tarro"],
  ["Frío", "Los ralentiza", "Fresqueras, sótanos, nevera de barro"],
  ["Humo", "Seca y añade sustancias antimicrobianas en superficie", "Ahumados"],
])}
<p>Casi todos los métodos tradicionales <strong>combinan varios</strong> (sal + secado en el jamón; ácido + calor en las conservas de tomate).</p>
${peligro("El botulismo (toxina de <em>Clostridium botulinum</em>) es el mayor riesgo de las conservas caseras: crece sin oxígeno, en alimentos poco ácidos y mal esterilizados, y a menudo no cambia el olor ni el aspecto. Lee el artículo de conservas en tarro antes de hacerlas.")}
`,
      },
      {
        id: "secado",
        titulo: "Secado al sol y deshidratado",
        html: `
<p>El clima andaluz es ideal para secar: calor, sol y aire seco. Se hace desde hace siglos con higos, uvas pasas, tomates, pimientos y pescado.</p>
<h3>Secadero solar sencillo</h3>
${pasos([
  "Una rejilla o mosquitera (plástico o acero inoxidable, no metal oxidado ni galvanizado) elevada del suelo para que circule aire por debajo.",
  "Cúbrela con una tela fina o mosquitera para evitar moscas.",
  "Mejor sol con brisa. Recoge o cubre de noche (la humedad del rocío rehidrata).",
])}
<h3>Tiempos orientativos al sol</h3>
${tabla(["Alimento", "Preparación", "Tiempo", "Listo cuando…"], [
  ["Tomate", "En mitades, con sal por encima", "4–10 días", "Flexible como cuero, sin jugo"],
  ["Higos", "Enteros o abiertos", "4–7 días (darles la vuelta)", "Blandos pero sin humedad al apretar"],
  ["Uvas", "Enteras, racimos", "2–4 semanas", "Arrugadas, sin jugo"],
  ["Manzana, pera, albaricoque", "En rodajas finas; antes 5 min en agua con limón para que no se oscurezcan", "2–4 días", "Correosas, sin zonas húmedas"],
  ["Pimientos", "Enteros colgados en ristras", "2–4 semanas", "Crujientes"],
  ["Hierbas aromáticas", "Ramilletes colgados a la sombra", "1–2 semanas", "Se desmenuzan"],
  ["Setas (cultivadas o de comercio)", "Láminas finas", "2–3 días", "Quebradizas"],
])}
<h3>Carne y pescado seco</h3>
<p>Es más delicado. La carne se corta en tiras finas (3–5 mm) sin grasa, se sala abundantemente o se marina en salmuera fuerte unas horas, y se seca al aire con mucho viento y baja humedad o en horno a baja temperatura. Para eliminar riesgos, los organismos de seguridad alimentaria recomiendan que la carne alcance 71 °C (por ejemplo, cociéndola brevemente en el adobo hirviendo antes de secarla).</p>
<p>Guarda lo seco en tarros cerrados en lugar fresco y oscuro. Si aparece moho, tira el tarro entero.</p>
`,
      },
      {
        id: "salazon",
        titulo: "Salazón y salmuera",
        html: `
<p>La sal extrae el agua de los alimentos y hace imposible la vida de la mayoría de bacterias.</p>
<h3>Pescado en salazón (estilo anchoa o sardina)</h3>
${pasos([
  "Pescado muy fresco, descabezado y eviscerado, lavado.",
  "En un recipiente de barro, cristal o plástico alimentario: capa de sal gruesa, capa de pescado, capa de sal… terminando en sal. Que ningún pescado toque a otro.",
  "Pon un peso encima. El pescado soltará salmuera; mantenlo siempre cubierto de líquido o de sal.",
  "Lugar fresco (idealmente menos de 15–18 °C). Pequeños pescados: 1–2 meses. Grandes: más.",
  "Para comer: desala en agua fría cambiándola varias veces (horas o días, según tamaño).",
])}
<h3>Salmuera para verduras y aceitunas</h3>
<p>Una salmuera al 8–10 % (80–100 g de sal por litro de agua) conserva aceitunas ya endulzadas. Truco antiguo para saber si tiene suficiente sal: un huevo fresco crudo flota y asoma por encima la superficie del tamaño de una moneda.</p>
<h3>Carne en sal</h3>
<p>Requiere más técnica (curados como el jamón usan sal, frío invernal y meses). En una emergencia, es más fácil secar carne en tiras o conservarla en grasa (ver «Confitar»).</p>
${aviso("Usa sal sin yodo para salazones largas si puedes (la yodada puede oscurecer), aunque en emergencia cualquier sal sirve.")}
`,
      },
      {
        id: "aceitunas-fermentacion",
        titulo: "Fermentación: aceitunas y chucrut",
        html: `
<h3>Aceitunas aliñadas al estilo casero</h3>
${pasos([
  "Aceitunas verdes sanas, recién cogidas (septiembre–octubre). Lávalas.",
  "Rájalas o macháquelas un poco (con una piedra o un mazo) para que suelten el amargor.",
  "Cúbrelas de agua en un recipiente y cambia el agua cada día durante 8–15 días, hasta que prácticamente no amarguen.",
  "Ponlas en salmuera al 8–10 % con aliño: ajo, tomillo, hinojo, laurel, cáscara de naranja, pimiento.",
  "En 1–2 semanas se pueden empezar a comer. Siempre sumergidas en salmuera.",
])}
<h3>Chucrut (col fermentada) y otras verduras</h3>
${pasos([
  "Corta col (o zanahoria, nabo, coliflor) en tiras finas. Pesa la verdura.",
  "Añade un 2–2,5 % de su peso en sal (20–25 g por kilo). Amasa con las manos hasta que suelte jugo.",
  "Aprieta en un tarro de cristal hasta que el propio jugo cubra la verdura. Pon un peso encima (bolsa con agua, piedra limpia).",
  "Cierra sin apretar (deben salir gases) y déjalo a temperatura ambiente fresca (15–22 °C) de 1 a 4 semanas.",
  "Debe oler ácido y agradable. Si hay moho superficial blanco, retíralo; si huele a podrido o hay moho de colores o viscosidad, tíralo.",
])}
<p>La fermentación láctica produce ácido que protege la verdura durante meses en lugar fresco, y además aporta vitamina C y probióticos.</p>
`,
      },
      {
        id: "encurtidos",
        titulo: "Encurtidos y escabeches",
        html: `
<h3>Encurtidos en vinagre</h3>
${pasos([
  "Verdura firme y limpia: pepinillos, cebollitas, pimientos, zanahoria, coliflor, berenjena de Almagro.",
  "Prepara un líquido con <strong>al menos la mitad de vinagre de 5–6 % de acidez</strong> (el de supermercado) y la otra mitad agua, más 1 cucharada de sal por litro. No reduzcas el vinagre: es lo que lo hace seguro.",
  "Hierve el líquido con especias (pimienta, mostaza, laurel, ajo).",
  "Mete la verdura en tarros limpios y escaldados, cubre con el líquido hirviendo hasta 1 cm del borde y cierra.",
  "Para conservarlos más de unas semanas fuera de la nevera, esterilízalos al baño maría (ver siguiente artículo).",
])}
<h3>Escabeche</h3>
<p>Pescado (caballa, sardina, bonito) o carne (perdiz, pollo, conejo) frito o cocinado, cubierto con una salsa hirviendo de aceite, vinagre, ajo, laurel, pimentón y pimienta. Tradicionalmente aguanta varios días a una o dos semanas en lugar fresco. Para más tiempo, refrigerar o hacer conserva esterilizada con olla a presión.</p>
`,
      },
      {
        id: "conservas-tarro",
        titulo: "Conservas en tarro: hacerlas sin riesgo de botulismo",
        html: `
${peligro("<strong>Esto es lo más importante de toda la sección.</strong> El baño maría (100 °C) solo es seguro para alimentos ácidos (pH menor de 4,6). Los alimentos poco ácidos —verduras, legumbres, setas, carne, pescado, caldos— necesitan <strong>olla a presión</strong> (≈ 116–121 °C) para destruir las esporas del botulismo. Hacerlos al baño maría puede ser mortal.")}
<h3>Qué alimento con qué método</h3>
${tabla(["Alimento", "Método seguro"], [
  ["Frutas, mermeladas, compotas", "Baño maría"],
  ["Tomate", "Baño maría <strong>añadiendo ácido</strong>: 1 cucharada de zumo de limón embotellado (o ¼ cucharadita de ácido cítrico) por tarro de ½ L"],
  ["Encurtidos con vinagre", "Baño maría"],
  ["Pimientos, judías verdes, alcachofas, espárragos, garbanzos…", "Olla a presión (o encurtidos en vinagre)"],
  ["Carne, pescado, caldos", "Olla a presión"],
])}
<h3>Procedimiento al baño maría</h3>
${pasos([
  "Tarros de cristal sin grietas y tapas nuevas (la goma interior de las tapas no debe reutilizarse muchas veces).",
  "Lava tarros y tapas y escáldalos en agua hirviendo.",
  "Llena el tarro dejando 1–2 cm libres arriba. Limpia el borde.",
  "Cierra firme, sin forzar.",
  "Pon un trapo en el fondo de una olla grande, coloca los tarros sin que se toquen y cúbrelos con agua que los supere 3–5 cm.",
  "Cuando hierva, cuenta el tiempo: 10–15 min para mermeladas y frutas en tarros de ½ L; unos 35 min para tomate triturado con ácido en tarros de ½ L (45 min en tarros de 1 L).",
  "Deja enfriar dentro del agua. Al enfriar, la tapa debe quedar hundida (hace vacío) y no sonar «clic» al apretar.",
  "Etiqueta con fecha. Guarda en lugar fresco y oscuro; consume en un año.",
])}
<h3>Señales de alarma: tíralo sin probar</h3>
${lista(["Tapa abombada o que no tiene vacío.", "Líquido turbio, burbujas, espuma o que sale a presión al abrir.", "Mal olor, moho.", "Tarro que gotea."])}
<p>Si hay dudas sobre una conserva poco ácida, hervirla 10 minutos antes de comerla destruye la toxina (no las esporas), pero lo más seguro es desecharla.</p>
${fuente("USDA, «Complete Guide to Home Canning» (National Center for Home Food Preservation).")}
`,
      },
      {
        id: "confitar",
        titulo: "Confitar en grasa y conservar en aceite (lomo de orza)",
        html: `
<p>El <strong>lomo de orza</strong> es un método tradicional de Andalucía y La Mancha: carne de cerdo adobada (ajo, pimentón, orégano, sal), frita lentamente hasta que está totalmente hecha, y metida en una orza de barro cubierta por completo de su manteca o aceite. La grasa impide que entre el aire.</p>
${pasos([
  "Adoba el lomo en trozos 24 h con sal, ajo, pimentón, orégano.",
  "Fríelo despacio en abundante manteca o aceite hasta que esté hecho por dentro.",
  "Colócalo en una orza o tarro limpio y cúbrelo completamente con la grasa caliente; que no quede ningún trozo al aire ni burbujas.",
  "Guárdalo en lugar fresco (bodega, despensa fresca). Cada vez que saques un trozo, vuelve a dejar el resto cubierto.",
])}
${aviso("Este método tradicional se hace en invierno y se guarda en sitios frescos. Con calor (más de 20–25 °C) el riesgo aumenta: consúmelo antes.")}
${peligro("<strong>Ajo, hierbas frescas o verduras crudas en aceite</strong> a temperatura ambiente son un riesgo clásico de botulismo (el aceite crea un ambiente sin oxígeno). Guárdalos en nevera y consúmelos en pocos días, o acidifícalos antes con vinagre.")}
`,
      },
      {
        id: "frio-sin-luz",
        titulo: "Frío sin electricidad: botijo, nevera de barro y despensa fresca",
        html: `
<h3>Nevera de barro (zeer)</h3>
${fig("zeer", "Dos ollas de barro con arena mojada entre ellas: la evaporación enfría el interior.")}
${pasos([
  "Dos ollas o macetas de barro sin esmaltar, una más pequeña que otra (tapa los agujeros del fondo con barro o tapón).",
  "Pon arena en el fondo de la grande, mete la pequeña dentro y rellena el hueco con arena.",
  "Empapa la arena de agua. Mete los alimentos en la olla interior y cúbrela con un paño húmedo.",
  "Colócala a la sombra con corriente de aire. Moja la arena 1–2 veces al día.",
])}
<p>En climas secos (verano andaluz) puede mantener el interior 10–15 °C por debajo de la temperatura ambiente. Funciona mal con humedad alta. Sirve para frutas, verduras, quesos y medicamentos sensibles al calor; no sustituye al frigorífico para carne o pescado frescos más de unas horas.</p>
<h3>El botijo</h3>
<p>Funciona igual: el agua que rezuma por el barro se evapora y enfría el resto. Cuélgalo a la sombra con corriente.</p>
<h3>Despensa fresca</h3>
${lista([
  "Sótanos, cuevas y la cara norte de la casa son los sitios más frescos.",
  "Patatas, cebollas, ajos, calabazas, manzanas y cítricos aguantan semanas o meses en un lugar oscuro, fresco y ventilado. Separa las manzanas de las patatas (las hacen germinar).",
  "Las zanahorias y nabos se conservan enterrados en cajas de arena ligeramente húmeda.",
  "Los huevos frescos sin lavar aguantan unas semanas en sitio fresco.",
])}
`,
      },
      {
        id: "duracion-alimentos",
        titulo: "Cuánto dura cada alimento sin frío",
        html: `
${tabla(["Alimento", "Sin frío (lugar fresco)", "Notas"], [
  ["Pan", "2–4 días", "Hecho tostadas o picatostes al horno o sartén, semanas"],
  ["Huevos frescos (sin lavar)", "2–3 semanas", "Prueba del agua: si flota, tirarlo"],
  ["Quesos curados", "Semanas a meses", "Envueltos en paño con aceite"],
  ["Queso fresco, yogur", "Horas a 1 día", "Consumir primero"],
  ["Patatas, cebollas, ajos", "1–3 meses", "Oscuridad, ventilación"],
  ["Manzanas, cítricos", "Semanas", "Separados unos de otros"],
  ["Tomates, frutas blandas", "Pocos días", "Secar o hacer conserva si sobran"],
  ["Embutidos curados", "Semanas", "Colgados en sitio fresco y seco"],
  ["Conservas comerciales", "Años", "Fecha de consumo preferente: orientativa si la lata está intacta"],
  ["Arroz, pasta, legumbre seca", "Años", "Recipientes herméticos contra insectos"],
  ["Miel, azúcar, sal", "Indefinido", "Miel cristalizada: calentar al baño maría"],
])}
${nota("«Consumir preferentemente antes de» indica calidad, no seguridad: pasada la fecha, el alimento puede estar bien si el envase está intacto. «Fecha de caducidad» (carne, lácteos frescos) sí indica seguridad.")}
`,
      },
    ],
  });
})();

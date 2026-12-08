// Sección nueva: Catástrofes y accidentes (los riesgos más probables en Andalucía y España)
(function () {
  const { aviso, peligro, nota, fuente, lista, pasos, check, tabla } = window.H;
  const tel = (n, txt) => `<a class="tel" href="tel:${n.replace(/\s/g, "")}">📞 ${txt || n}</a>`;
  const i = SECCIONES.findIndex((s) => s.id === "mapas");
  SECCIONES.splice(i + 1, 0, {
    id: "riesgos",
    titulo: "Catástrofes y accidentes",
    icono: "🌊",
    color: "#1f6f8b",
    resumen: "Inundaciones y DANA, terremotos, incendios forestales y en casa, tormentas, avisos ES-Alert y teléfonos de emergencia.",
    articulos: [
      // -----------------------------------------------------------------
      {
        id: "telefonos",
        titulo: "Teléfonos de emergencia",
        html: `
<p>Escríbelos también en papel, en el plan familiar y en la mochila. Desde el móvil se pueden pulsar directamente.</p>
${tabla(["Número", "Para qué"], [
  [tel("112"), "<strong>Emergencias de todo tipo</strong> (sanitarias, incendio, accidente, rescate, delito en curso). Gratuito, funciona sin saldo y a través de cualquier red móvil que tenga cobertura. Coordina a todos los demás servicios."],
  [tel("061"), "Urgencias sanitarias en Andalucía (EPES 061). Si dudas, llama al 112."],
  [tel("062"), "Guardia Civil."],
  [tel("091"), "Policía Nacional."],
  [tel("092"), "Policía Local (según municipio)."],
  [tel("915620420", "91 562 04 20"), "Servicio de Información Toxicológica, 24 horas: intoxicaciones, productos químicos, setas, plantas, medicamentos."],
  [tel("016"), "Violencia de género. Gratuito, no deja rastro en la factura."],
  [tel("024"), "Atención a la conducta suicida. Gratuito, 24 horas."],
])}
<h3>Cómo llamar al 112</h3>
${pasos([
  "<strong>Respira y habla despacio.</strong> Te harán preguntas: contesta solo a lo que te pregunten.",
  "<strong>Dónde:</strong> municipio, calle, número, piso. En el campo: carretera y kilómetro, o coordenadas (las tienes en <a href=\"#/mapa\">Mi mapa y GPS</a>).",
  "<strong>Qué pasa:</strong> incendio, accidente, persona inconsciente, agua subiendo…",
  "<strong>Cuántas personas</strong> y en qué estado (¿respira?, ¿sangra?, ¿está consciente?).",
  "<strong>No cuelgues</strong> hasta que te lo digan. Si se corta, quédate localizable y no ocupes la línea.",
])}
${aviso("En una gran emergencia las líneas se saturan. Llama solo si hay peligro real o una vida en juego. Para avisar a la familia, usa SMS: ocupan menos red y llegan cuando hay un hueco.")}
${nota("Apunta en tu plan familiar el teléfono de tu centro de salud, del ayuntamiento y de Protección Civil de tu municipio. Esos números cambian de un sitio a otro.")}
${fuente("Ministerio de Justicia (Servicio de Información Toxicológica, 91 562 04 20, 24 h); 112 Andalucía; Ministerio de Igualdad (016); Ministerio de Sanidad (024).")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "avisos",
        titulo: "Avisos oficiales: ES-Alert, AEMET y órdenes de las autoridades",
        html: `
<h3>ES-Alert: la alerta que suena en el móvil</h3>
${lista([
  "Es el sistema de Protección Civil para avisar a todos los móviles de una zona concreta. Funciona en España desde 2023.",
  "Llega como un mensaje en pantalla con un <strong>sonido fuerte y vibración</strong>, aunque el móvil esté en silencio. No hace falta instalar nada ni tener datos.",
  "Necesita que el móvil esté encendido y con cobertura de red móvil. <strong>Con el modo avión o el móvil apagado no llega.</strong> En un apagón largo, cuando caen las antenas, tampoco: por eso la radio sigue siendo imprescindible.",
  "Las alertas de máximo nivel no se pueden desactivar. No es spam ni una estafa: <strong>léela entera y obedece</strong>.",
  "Complementa, no sustituye, a las sirenas, la megafonía y la radio.",
])}
<h3>Avisos meteorológicos de AEMET</h3>
${tabla(["Color", "Qué significa", "Qué hacer"], [
  ["🟡 Amarillo", "Riesgo para actividades al aire libre expuestas.", "Infórmate antes de salir o de ir al campo o la playa."],
  ["🟠 Naranja", "Riesgo importante: fenómenos poco habituales y peligrosos.", "Evita desplazamientos que no sean necesarios. Prepara la casa y el kit."],
  ["🔴 Rojo", "Riesgo extraordinario.", "No salgas salvo necesidad. Sigue al minuto las órdenes de Protección Civil."],
])}
<h3>Confinamiento y evacuación son órdenes, no consejos</h3>
<p>Cuando Protección Civil ordena confinarse o evacuar, no es una recomendación. Quienes se quedan «a ver qué pasa» o bajan al garaje a por el coche ponen en riesgo su vida y la de quienes tienen que rescatarlos.</p>
${check([
  "Sé qué emisora de radio pública escuchar en tu zona (RNE, Canal Sur Radio) y apunta su frecuencia en el plan familiar.",
  "Ten activadas las notificaciones de la cuenta del 112 de tu comunidad o de tu ayuntamiento.",
  "Sabe si tu casa está en zona inundable o junto a monte (ver las fichas de inundaciones e incendios forestales).",
])}
${fuente("Ministerio del Interior, puesta en marcha de ES-Alert (2023); INCIBE, «Alertas de Protección Civil en España»; AEMET, Plan Meteoalerta.")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "inundacion",
        titulo: "Inundaciones y DANA",
        html: `
<p>Las inundaciones son la catástrofe natural que más muertes causa en España. En la DANA de Valencia (29 de octubre de 2024) murieron más de 220 personas. Muchas murieron en garajes, plantas bajas y dentro de coches. El agua sube en minutos, aunque en tu calle no llueva.</p>
${peligro("<strong>Nunca bajes al garaje ni al sótano a sacar el coche</strong> cuando hay aviso o el agua ya está entrando. Una puerta de garaje con agua al otro lado no se abre, y una rampa se llena en segundos.")}
<h3>Antes: averigua tu riesgo</h3>
${check([
  "Consulta si tu casa, tu trabajo o el colegio están en zona inundable: visor del Sistema Nacional de Cartografía de Zonas Inundables (SNCZI, Ministerio para la Transición Ecológica). Hazlo hoy, con conexión.",
  "Fíjate en ramblas, arroyos secos, barrancos y pasos subterráneos cerca de casa y en tus rutas habituales. Una rambla seca puede bajar llena en minutos.",
  "Decide a qué piso alto o a qué vecino subirías. Si vives en planta baja, acuérdalo ya con alguien de arriba.",
  "Ten la documentación y la medicación en una bolsa estanca y en un sitio alto.",
  "Comunidad de vecinos: que se revisen las bombas de achique y los imbornales. Ten claro a qué zona alta puedes llevar el coche con antelación cuando haya aviso naranja o rojo.",
  "Seguro del hogar y del coche al día: en España los daños por inundación extraordinaria los cubre el Consorcio de Compensación de Seguros, pero solo si tienes una póliza en vigor.",
])}
<h3>Durante: sube, no bajes</h3>
${pasos([
  "Si hay aviso rojo o te llega un ES-Alert: <strong>no salgas a la calle ni cojas el coche</strong>. Si estás fuera, ve al lugar elevado y seguro más cercano, no necesariamente a casa.",
  "Sube a pisos altos. Lleva contigo el móvil, una linterna, la radio, agua y la medicación.",
  "Si el agua empieza a entrar en casa y puedes hacerlo sin pisar agua: baja el interruptor general de la luz y cierra la llave del gas.",
  "No intentes salvar muebles ni objetos. Tampoco cruces a buscar a nadie: avisa al 112 de dónde está.",
  "Si te quedas aislado, hazte ver desde una ventana o la azotea (tela de color, linterna, silbato).",
])}
<h3>Si te pilla en el coche</h3>
${pasos([
  "<strong>No cruces nunca un tramo inundado</strong>, aunque parezca poco profundo: no ves si la calzada se ha hundido. Unos 30 cm de agua en movimiento pueden arrastrar un coche, y 15 cm pueden derribar a una persona.",
  "Da la vuelta y busca terreno alto. Evita pasos subterráneos, cauces, vados y puentes bajos.",
  "Si el agua rodea el coche y sube: <strong>sal enseguida</strong>, por la ventanilla si la puerta no abre; baja la ventanilla en cuanto el agua toque el coche, antes de que falle el sistema eléctrico. Súbete al techo y pide ayuda.",
  "Ten en el coche un martillo rompecristales con cortacinturones, al alcance del conductor.",
])}
<h3>Después</h3>
${lista([
  "No vuelvas a casa ni bajes al garaje hasta que los servicios de emergencia digan que es seguro: puede haber riesgo de derrumbe, cables con corriente o gas.",
  "El agua de la inundación está contaminada (alcantarillado, combustibles). Usa botas y guantes. Lava y desinfecta cualquier herida.",
  "Desecha todos los alimentos que hayan tocado el agua, incluidas las latas abolladas o hinchadas. No bebas agua del grifo hasta que el ayuntamiento confirme que es potable; si no, desinféctala (ver <a href=\"#/a/agua-desinfectar\">Desinfectar el agua</a>).",
  "Nunca uses generadores, bombas de gasolina ni braseros para secar dentro de casa o del garaje: monóxido de carbono.",
  "Haz fotos y vídeos de los daños antes de limpiar, para el seguro y el Consorcio.",
  "Si tienes fiebre, dolor muscular fuerte u ojos rojos en las semanas siguientes, ve al médico y di que estuviste en contacto con agua de inundación (leptospirosis).",
])}
${fuente("Protección Civil y 112 de varias comunidades, folletos de autoprotección ante inundaciones; Ministerio de Sanidad, «Recomendaciones ante inundaciones para población general» (2024); Ready.gov, «Floods» (15 cm / 30 cm de agua en movimiento); SNCZI (MITECO); Consorcio de Compensación de Seguros.")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "terremoto",
        titulo: "Terremotos (y tsunami en la costa)",
        html: `
<p>Andalucía oriental (sobre todo Granada, Almería y Málaga) es, junto con Murcia y el sur de Alicante, la zona de mayor peligrosidad sísmica de España. El terremoto de Andalucía de 1884 (Arenas del Rey, Granada) causó más de 700 muertos. Los terremotos no se pueden predecir: hay que prepararse.</p>
<h3>Antes</h3>
${check([
  "Fija a la pared estanterías, armarios altos, el calentador y los muebles que puedan volcar.",
  "No pongas objetos pesados ni cuadros con cristal encima de las camas o del sofá.",
  "Aprende a cerrar las llaves generales de gas, agua y luz (todos en casa).",
  "Busca en cada habitación un mueble resistente (mesa sólida) para protegerte debajo.",
  "Ten una linterna y calzado junto a la cama: tras un terremoto nocturno el suelo estará lleno de cristales.",
])}
<h3>Durante: agáchate, cúbrete, agárrate</h3>
${pasos([
  "<strong>Agáchate</strong> en el suelo antes de que la sacudida te tire.",
  "<strong>Cúbrete</strong> la cabeza y el cuello debajo de una mesa sólida. Si no hay, junto a una pared interior, lejos de ventanas, espejos, lámparas y muebles altos, protegiéndote con los brazos.",
  "<strong>Agárrate</strong> a la mesa y muévete con ella hasta que pare.",
  "No corras hacia la puerta ni a las escaleras mientras tiembla, y nunca uses el ascensor. La mayoría de las heridas se producen por objetos que caen y por intentar salir corriendo.",
  "Si estás en la cama: quédate y cúbrete la cabeza con la almohada.",
  "Si no puedes agacharte (silla de ruedas, movilidad reducida): frena las ruedas o quédate sentado, y cúbrete la cabeza y el cuello con los brazos.",
  "En la calle: aléjate de edificios, muros, cornisas, farolas y cables eléctricos.",
  "En el coche: para en un lugar despejado, lejos de puentes, túneles y edificios, y quédate dentro con el cinturón puesto.",
])}
<h3>Después</h3>
${lista([
  "Espera réplicas: pueden ser fuertes. Sal del edificio con calma si está dañado, por las escaleras y con calzado.",
  "Si hueles a gas: no enciendas luces, cerillas ni mecheros, ni uses interruptores. Abre ventanas, cierra la llave general si puedes y sal. Avisa desde fuera.",
  "Cierra las llaves generales si sospechas averías.",
  "Atiende a los heridos (ver <a href=\"#/s/salud\">Salud y primeros auxilios</a>) y comprueba cómo están tus vecinos, sobre todo los mayores.",
  "No uses el teléfono salvo emergencias. Informa a la familia por SMS.",
  "Si quedas atrapado: no enciendas fuego, cúbrete la boca y la nariz con tela por el polvo, y da golpes rítmicos en una tubería o pared o usa un silbato. Grita solo como último recurso: agota y te hace tragar polvo.",
])}
<h3>Tsunami en la costa andaluza</h3>
<p>El terremoto de Lisboa de 1755 provocó un tsunami que golpeó la costa de Huelva y Cádiz. El riesgo es bajo pero real en el golfo de Cádiz y en el mar de Alborán.</p>
${peligro("Si estás en la costa y notas un terremoto fuerte o largo, o ves que <strong>el mar se retira de golpe</strong>, no esperes avisos: <strong>aléjate de la playa enseguida hacia terreno alto o a pisos altos de un edificio sólido</strong>. La primera ola no suele ser la mayor; no vuelvas hasta que lo digan las autoridades.")}
${fuente("Instituto Geográfico Nacional, «Qué hacer en caso de terremoto» y «Qué hacer ante un terremoto y tsunami»; IGN, mapa de peligrosidad sísmica de España; CDC, «Directrices de seguridad durante un terremoto»; FEMA/Ready.gov, «Earthquakes».")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "incendio-forestal",
        titulo: "Incendios forestales",
        html: `
<p>Andalucía tiene uno de los riesgos de incendio forestal más altos de Europa, sobre todo de junio a octubre. Si vives en una urbanización junto al monte o en el campo, esta ficha es para ti.</p>
<h3>Antes: prepara la casa</h3>
${check([
  "Mantén una franja limpia de vegetación seca, leña y basura alrededor de la casa (las normas suelen exigir varios metros; consulta las de tu municipio).",
  "Limpia de hojas y ramas el tejado y los canalones.",
  "Poda las ramas que tocan la casa. Aleja la leña, el butano y los productos inflamables de la fachada.",
  "Ten una manguera que llegue a todo el perímetro y cubos llenos.",
  "Mochila preparada (ropa de algodón o lana, no sintética; mascarillas FFP2; documentos; medicación).",
  "Conoce dos rutas de salida distintas.",
])}
<h3>Si ves humo o fuego</h3>
${pasos([
  "Llama al <strong>112</strong> enseguida y di dónde está el fuego y hacia dónde va el humo, aunque creas que ya han avisado otros.",
  "Aléjate en dirección contraria al avance del fuego y nunca ladera arriba: el fuego sube cuesta arriba mucho más rápido que una persona.",
  "Busca zonas sin vegetación: ya quemadas, de cultivo labrado, pistas anchas, ríos, carreteras.",
  "Si el humo es denso, cúbrete nariz y boca con una mascarilla FFP2 o un paño húmedo y respira cerca del suelo.",
])}
<h3>¿Confinarse o evacuar?</h3>
<p>Salvo que las autoridades ordenen otra cosa, <strong>confinarse en una casa sólida suele ser más seguro que huir por tu cuenta</strong> por carreteras rodeadas de monte, donde el fuego y el humo pueden atraparte. Si ordenan evacuar, sal ya y por la ruta que indiquen.</p>
<h3>Si te confinas en casa</h3>
${pasos([
  "Cierra puertas, ventanas, persianas y rejillas. Tapa las rendijas con toallas mojadas.",
  "Apaga el aire acondicionado que coge aire de fuera (si tiene modo recirculación, úsalo).",
  "Cierra la llave del gas y retira las cortinas y muebles que estén junto a las ventanas.",
  "Llena la bañera, fregaderos y cubos de agua.",
  "Quédate en una habitación interior. Cuando pase el frente de llamas (unos minutos), sal a revisar y apagar pavesas en el tejado y alrededor.",
])}
<h3>Si te pilla en el coche</h3>
${lista([
  "No conduzcas hacia el humo. Si no puedes salir, para en una zona sin vegetación (mejor en asfalto ancho o terreno ya quemado).",
  "Deja el motor y las luces encendidas para que te vean, cierra ventanillas y ventilación.",
  "Agáchate por debajo de las ventanillas y cúbrete con una manta de lana o una chaqueta. El coche aguanta el paso rápido del frente de llamas mejor que una persona a pie.",
])}
${aviso("La mayoría de los incendios en España los causa la actividad humana. Está prohibido hacer fuego en el monte en verano. En una crisis esto no cambia: un incendio te quita lo poco que tengas.")}
${fuente("Ministerio de Sanidad, «Recomendaciones sanitarias ante incendios forestales»; Plan INFOCA (Junta de Andalucía) y planes de protección civil autonómicos, recomendaciones a la población; CAL FIRE, «Ready, Set, Go!» (atrapado en vehículo).")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "incendio-casa",
        titulo: "Incendio en casa o en el edificio",
        html: `
<p>En un apagón aumentan los incendios domésticos: velas, estufas, generadores, cargas improvisadas de baterías. Lo que mata casi siempre es el humo, no las llamas.</p>
<h3>Fuegos pequeños: solo si es seguro</h3>
${tabla(["Qué arde", "Qué hacer", "Nunca"], [
  ["Sartén o freidora con aceite", "Apaga el fuego de la cocina y tapa la sartén con una tapa o una bayeta húmeda bien escurrida. Déjala tapada hasta que se enfríe.", "<strong>Echar agua</strong>: el aceite explota y lo esparce. Moverla."],
  ["Aparato eléctrico", "Desenchúfalo o baja el interruptor general. Después, extintor de polvo o CO₂.", "Agua mientras haya corriente."],
  ["Papel, tela, madera", "Agua o extintor.", "—"],
  ["Ropa que lleva puesta una persona", "<strong>Para, échate al suelo y rueda</strong>, cubriéndote la cara. Tapa a la persona con una manta.", "Correr: aviva las llamas."],
])}
${aviso("Si el fuego no se apaga en unos segundos o hay mucho humo, sal y llama al 112. Ningún objeto vale tu vida.")}
<h3>Si hay que salir</h3>
${pasos([
  "Avisa a gritos a todos los de casa y sal. Llama al 112 desde fuera.",
  "Antes de abrir una puerta, toca el pomo y la puerta con el dorso de la mano. Si está caliente, no la abras: hay fuego al otro lado.",
  "Si hay humo, avanza a gatas: cerca del suelo el aire es más respirable. Tápate nariz y boca con un paño húmedo.",
  "Cierra las puertas detrás de ti: frenan el fuego y el humo.",
  "No uses nunca el ascensor. No vuelvas a entrar a por nada ni a por nadie: di a los bomberos quién falta y dónde puede estar.",
])}
<h3>Si la escalera está llena de humo: quédate en casa</h3>
${pasos([
  "Cierra la puerta de casa y sella las rendijas con toallas mojadas.",
  "Ve a una habitación con ventana a la calle, cierra la puerta y séllala también.",
  "Llama al 112 y di en qué piso y habitación estás.",
  "Hazte ver por la ventana (tela, linterna). No saltes.",
])}
<h3>Prevención</h3>
${check([
  "Detector de humo a pilas en el pasillo de los dormitorios (cuesta poco y avisa mientras duermes). Prueba el botón una vez al mes.",
  "Detector de monóxido de carbono si usas gas, leña, estufas o un generador.",
  "Extintor de polvo ABC de 6 kg en la cocina o la entrada; aprende a usarlo.",
  "Una manta ignífuga junto a la cocina.",
  "Velas: solo sobre un plato estable, lejos de cortinas, y nunca encendidas al dormir o salir. Mejor linternas.",
  "No cargues baterías ni patinetes de noche ni sin vigilancia.",
])}
${fuente("Comunidad de Madrid (ASEM 112), «Cierra la puerta al humo» y díptico «Cómo actuar en un incendio en casa»; Protección Civil de Valladolid y Palencia, recomendaciones ante incendios en edificios; consejos de bomberos recogidos por Maldita.es (2024).")}
`,
      },
      // -----------------------------------------------------------------
      {
        id: "tormentas",
        titulo: "Tormentas, rayos, granizo y viento fuerte",
        html: `
<h3>Rayos</h3>
${lista([
  "<strong>Regla 30-30:</strong> cuenta los segundos entre el relámpago y el trueno. Si son menos de 30, la tormenta está a menos de unos 10 km y ya puede alcanzarte: refúgiate. Espera 30 minutos después del último trueno antes de salir.",
  "Refugios seguros: un edificio cerrado o un coche con techo metálico y ventanillas cerradas.",
  "No son seguros: árboles aislados, cimas, campo abierto, el agua, tiendas de campaña, porches o paradas de autobús abiertas.",
  "Si te pilla en el campo: aléjate de puntos altos y de objetos metálicos, y ponte en cuclillas con los pies juntos (no te tumbes). Si vais en grupo, separaos unos metros.",
  "Una persona alcanzada por un rayo no conserva carga eléctrica: se la puede tocar y hacer RCP enseguida (ver <a href=\"#/a/rcp\">RCP</a>).",
])}
<h3>Viento fuerte y granizo</h3>
${check([
  "Recoge macetas, toldos y objetos sueltos de balcones y terrazas.",
  "En la calle, aléjate de árboles, andamios, cornisas, vallas publicitarias y cables.",
  "Con granizo, refúgiate y protégete la cabeza. En el coche, para en un sitio seguro y aléjate de las ventanillas.",
  "Las tormentas fuertes pueden traer inundaciones repentinas: ver <a href=\"#/a/inundacion\">Inundaciones y DANA</a>.",
])}
${fuente("AEMET; Ready.gov y National Weather Service (EE. UU.), «Lightning safety»; Protección Civil, recomendaciones ante tormentas.")}
`,
      },
    ],
  });
})();

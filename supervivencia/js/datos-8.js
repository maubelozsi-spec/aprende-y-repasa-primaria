// Fichas nuevas (ronda 5): urgencias médicas que faltaban, situaciones de riesgo
// (gas, ascensor, tráfico, nevada en carretera, confinamiento, ES-Alert, sin móvil) y montaña.
(function () {
  const { aviso, peligro, nota, fuente, lista, pasos, tabla } = window.H;
  const sec = (id) => SECCIONES.find((s) => s.id === id);
  const ERC = "Consejo Europeo de Resucitación (ERC), guías de primeros auxilios y soporte vital 2021 y 2025; Cruz Roja Española, manual de primeros auxilios.";

  // ------------------------------------------------------------------ Salud
  const salud = sec("salud");
  const tras = (id) => salud.articulos.findIndex((a) => a.id === id) + 1;
  const nuevasSalud = [
    {
      id: "infarto",
      titulo: "Dolor en el pecho (posible infarto)",
      html: `
<p>Sospecha un infarto si hay <strong>dolor u opresión en el centro del pecho</strong> que dura más de unos minutos, a veces se extiende al brazo izquierdo, el cuello, la mandíbula o la espalda, con sudor frío, náuseas, falta de aire o mareo. En mujeres, personas mayores y diabéticos puede ser solo cansancio, malestar, náuseas o falta de aire.</p>
${pasos([
  "Llama al <strong>112</strong> enseguida. Cada minuto cuenta: no esperes a ver si se pasa.",
  "Siéntale en reposo, semiincorporado, con las piernas dobladas. Afloja la ropa. Que no camine ni haga esfuerzos.",
  "Si el 112 te lo indica, dale una <strong>aspirina para masticar</strong> (no si es alérgico, tiene una hemorragia o toma anticoagulantes, salvo que el médico lo diga).",
  "Si tiene su propia medicación para el pecho (nitroglicerina), ayúdale a tomarla como le indicó su médico.",
  "Vigila. Si deja de responder y no respira con normalidad, <a href=\"#/rcp\">empieza la RCP</a> y pide un desfibrilador.",
])}
${aviso("No le lleves tú al hospital en coche si puedes esperar a la ambulancia: si se para el corazón por el camino no podrás atenderle.")}
${fuente(ERC)}`,
    },
    {
      id: "ictus",
      titulo: "Ictus: la cara, el brazo y el habla",
      html: `
<p>El ictus es una obstrucción o rotura de un vaso del cerebro. El tratamiento funciona mejor cuanto antes se aplique (en España se activa el <strong>Código Ictus</strong>).</p>
${tabla(["Prueba", "Señal de alarma"], [
  ["<strong>Cara</strong>: que sonría", "Un lado de la boca no se mueve o cae"],
  ["<strong>Brazos</strong>: que levante los dos 10 segundos", "Uno cae o no lo puede levantar"],
  ["<strong>Habla</strong>: que repita una frase sencilla", "Habla raro, no encuentra palabras o no entiende"],
  ["Otras", "Pérdida brusca de visión, dolor de cabeza muy fuerte y repentino, mareo con inestabilidad"],
])}
${pasos([
  "Con una sola señal, llama al <strong>112</strong> y di «posible ictus».",
  "<strong>Apunta la hora</strong> a la que empezó (o la última vez que se le vio bien). Es un dato clave para el tratamiento.",
  "Túmbale con la cabeza algo levantada. Si vomita o pierde el conocimiento pero respira, ponle de lado (<a href=\"#/a/lateral\">posición lateral</a>).",
  "No le des nada de comer, beber ni medicamentos: puede atragantarse.",
])}
${fuente("Sociedad Española de Neurología, Código Ictus; " + ERC)}`,
    },
    {
      id: "convulsiones",
      titulo: "Convulsiones (crisis epiléptica)",
      html: `
${pasos([
  "Aparta lo que pueda golpearle y pon algo blando bajo su cabeza. <strong>Mira el reloj.</strong>",
  "<strong>No le sujetes</strong> los brazos ni las piernas y <strong>no le metas nada en la boca</strong>: no se traga la lengua.",
  "Cuando acaben las sacudidas, ponle de lado (<a href=\"#/a/lateral\">posición lateral</a>) y comprueba que respira.",
  "Quédate con él: estará confuso o dormido un rato. Háblale con calma.",
])}
<h3>Llama al 112 si…</h3>
${lista([
  "Dura más de <strong>5 minutos</strong> o se repite sin que se despierte entre una y otra.",
  "Es la primera vez, o es un bebé o niño con fiebre que no se recupera rápido.",
  "Se ha golpeado, está embarazada, es diabético o ha ocurrido en el agua.",
  "No respira con normalidad cuando acaban (entonces, <a href=\"#/rcp\">RCP</a>).",
])}
${nota("Si la persona tiene epilepsia y un plan de su neurólogo (por ejemplo, medicación de rescate), síguelo.")}
${fuente(ERC)}`,
    },
    {
      id: "anafilaxia",
      titulo: "Alergia grave (anafilaxia)",
      html: `
<p>Reacción alérgica que afecta a la respiración o la circulación, minutos después de una picadura, un alimento o un medicamento: <strong>hinchazón de labios, lengua o garganta, ronquera, pitos o ahogo, mareo, palidez, ronchas por todo el cuerpo, vómitos</strong>.</p>
${pasos([
  "Llama al <strong>112</strong> y di «anafilaxia».",
  "Si tiene <strong>autoinyector de adrenalina</strong>, úsalo ya: en la cara externa del muslo, aunque sea a través de la ropa, como indica su envase.",
  "Si respira mal, déjale sentado. Si está mareado o pálido, túmbale con las piernas en alto. No le pongas de pie de golpe.",
  "Si no mejora en 5–10 minutos y tiene un segundo autoinyector, el 112 puede indicarte que lo uses.",
  "Si deja de responder y no respira con normalidad, <a href=\"#/rcp\">RCP</a>.",
])}
${aviso("Quien ha tenido una anafilaxia debe llevar siempre dos autoinyectores y su familia saber usarlos. Apúntalo en su ficha médica.")}
${fuente(ERC + " Sociedad Española de Alergología (SEAIC).")}`,
    },
    {
      id: "asma",
      titulo: "Crisis de asma",
      html: `
${pasos([
  "Siéntale incorporado, algo inclinado hacia delante. No le tumbes. Habla con calma: el miedo empeora la respiración.",
  "Ayúdale a usar su <strong>inhalador de rescate</strong> (normalmente azul) como le indicó su médico, mejor con cámara espaciadora.",
  "Llama al <strong>112</strong> si no mejora en pocos minutos, no puede hablar frases completas, tiene los labios azulados o está agotado.",
])}
${nota("Las cámaras espaciadoras multiplican el efecto del inhalador. Si no hay, una botella de plástico con un agujero en el fondo para la boquilla sirve en una emergencia.")}
${fuente(ERC)}`,
    },
    {
      id: "hipoglucemia",
      titulo: "Bajada de azúcar (hipoglucemia)",
      html: `
<p>Sobre todo en diabéticos que usan insulina o algunas pastillas: <strong>sudor frío, temblor, hambre, palidez, nerviosismo, confusión o comportamiento raro</strong> (puede parecer borracho).</p>
${pasos([
  "Si está consciente y puede tragar: dale <strong>azúcar rápido</strong>: un vaso de zumo o refresco con azúcar, 3–4 terrones o sobres de azúcar, o tabletas de glucosa.",
  "Espera 15 minutos. Si no mejora, repite. Cuando mejore, que coma algo (pan, galletas).",
  "Si está muy adormilado, no puede tragar o está inconsciente: <strong>nada por la boca</strong>. Ponle de lado y llama al 112. Si tiene glucagón y sabes usarlo, úsalo.",
])}
${aviso("En una crisis larga, el diabético debe tener reserva de insulina (frío: ver «Medicamentos»), glucómetro, tiras y azúcar en su kit.")}
${fuente(ERC)}`,
    },
    {
      id: "ahogamiento",
      titulo: "Ahogamiento",
      html: `
${peligro("No te tires al agua a por nadie si no tienes formación y material: muchos rescatadores mueren. Primero <strong>habla, lanza algo que flote o alcánzale con un palo o una cuerda</strong>; nadar es el último recurso.")}
${pasos([
  "Llama o haz que llamen al <strong>112</strong>.",
  "Sácale del agua sin ponerte en peligro.",
  "Si no responde y no respira con normalidad: da <strong>5 insuflaciones</strong> de entrada y sigue con la <a href=\"#/rcp\">RCP</a> (30 compresiones y 2 insuflaciones). En el ahogamiento el problema es la falta de oxígeno: las insuflaciones son especialmente importantes.",
  "Si respira: ponle de lado, abrígale y vigílale. Aunque parezca bien, debe verle un médico.",
])}
${fuente(ERC)}`,
    },
    {
      id: "golpe-cabeza",
      titulo: "Golpe en la cabeza",
      html: `
<h3>Llama al 112 o ve a urgencias si…</h3>
${lista([
  "Ha perdido el conocimiento, aunque sea un momento, o no recuerda lo ocurrido.",
  "Vomita más de una vez, tiene un dolor de cabeza que va a más, está confuso o muy dormido.",
  "Tiene convulsiones, pupilas de distinto tamaño, debilidad en un lado o le sale líquido claro o sangre por la nariz o los oídos.",
  "Toma anticoagulantes, es mayor o el golpe fue fuerte (caída de altura, atropello).",
])}
<h3>Si es leve</h3>
${lista([
  "Frío envuelto en un paño sobre el chichón.",
  "Que alguien le acompañe las primeras 24 horas y compruebe que se despierta con normalidad.",
  "Si el golpe fue fuerte y le duele el cuello, no le muevas: espera a los sanitarios.",
])}
${fuente(ERC)}`,
    },
    {
      id: "electrocucion",
      titulo: "Electrocución",
      html: `
${pasos([
  "<strong>No le toques</strong> mientras siga en contacto con la corriente. Corta la luz en el cuadro eléctrico.",
  "Si no puedes cortarla, sepárale con algo seco que no conduzca (palo de escoba de madera, silla de plástico), subido en algo seco.",
  "Alta tensión (cables caídos, torres): <strong>no te acerques a menos de 10 metros</strong>. Llama al 112 y espera.",
  "Si no responde y no respira con normalidad, <a href=\"#/rcp\">RCP</a> y desfibrilador.",
  "Aunque parezca bien, siempre debe verle un médico: la corriente puede alterar el ritmo del corazón horas después. Las quemaduras de entrada y salida suelen ser más profundas de lo que parecen.",
])}
${fuente(ERC)}`,
    },
  ];
  // Las urgencias cardiacas y neurológicas, justo después de RCP; el resto, tras las intoxicaciones.
  salud.articulos.splice(tras("rcp"), 0, ...nuevasSalud.slice(0, 5));
  salud.articulos.splice(tras("intoxicaciones"), 0, ...nuevasSalud.slice(5));

  // ------------------------------------------------------------------ Riesgos
  const riesgos = sec("riesgos");
  riesgos.articulos.push(
    {
      id: "fuga-gas",
      titulo: "Olor a gas en casa",
      html: `
${pasos([
  "<strong>No toques interruptores</strong> (ni para encender ni para apagar), ni timbres, ni enchufes. No enciendas mecheros.",
  "Abre puertas y ventanas.",
  "Cierra la llave del gas (la del contador o la de la bombona).",
  "Sal de casa y avisa a los vecinos llamando a la puerta, no al timbre.",
  "Desde fuera, llama al teléfono de urgencias de tu compañía de gas (está en la factura) o al <strong>112</strong>. No uses el móvil dentro de casa.",
])}
${aviso("El butano y el propano pesan más que el aire y se acumulan abajo; el gas natural sube. En ambos casos, ventila todo.")}
${fuente("Protección Civil (DGPCE), consejos ante fugas de gas; distribuidoras de gas en España.")}`,
    },
    {
      id: "ascensor",
      titulo: "Atrapado en un ascensor",
      html: `
${pasos([
  "Calma: el ascensor no se cae; tiene frenos de seguridad. Hay aire de sobra.",
  "Pulsa el <strong>botón de alarma</strong> y usa el interfono: conecta con el servicio de rescate de la empresa de mantenimiento.",
  "Si no funciona, llama al 112 o a un vecino. Di la dirección y entre qué plantas estás.",
  "<strong>No intentes abrir las puertas ni salir por el techo</strong>: muchos accidentes ocurren así, sobre todo si el ascensor se mueve de repente.",
])}
${nota("En un apagón, no uses el ascensor. Si vives en un piso alto y alguien de la familia no puede bajar escaleras, planifica antes cómo hacerlo.")}
${fuente("Protección Civil (DGPCE), consejos de autoprotección; recomendaciones de las empresas de mantenimiento de ascensores.")}`,
    },
    {
      id: "accidente-trafico",
      titulo: "Accidente de tráfico: PAS",
      html: `
<p><strong>P</strong>roteger, <strong>A</strong>visar, <strong>S</strong>ocorrer, en este orden.</p>
${pasos([
  "<strong>Proteger</strong>: para en lugar seguro, pon las luces de emergencia, el <strong>chaleco</strong> antes de salir y la <strong>baliza V-16</strong> en el techo (obligatoria desde 2026; no hace falta caminar para poner triángulos). Apaga el motor de los coches accidentados y no fumes. Sal por el lado contrario al tráfico y ponte detrás del guardarraíl.",
  "<strong>Avisar</strong>: llama al <strong>112</strong>: carretera, kilómetro y sentido, número de heridos y si hay atrapados, fuego o mercancías peligrosas.",
  "<strong>Socorrer</strong>: no muevas a los heridos salvo peligro inmediato (fuego, riesgo de atropello). Si alguien no respira, <a href=\"#/rcp\">RCP</a>. Controla las hemorragias y abriga.",
])}
${peligro("<strong>No quites el casco</strong> a un motorista salvo que no respire y sepas hacerlo entre dos personas sujetando el cuello.")}
${fuente("DGT, baliza V-16 conectada obligatoria desde el 1 de enero de 2026; " + ERC)}`,
    },
    {
      id: "nevada-coche",
      titulo: "Atrapado en el coche por nieve o temporal",
      html: `
${pasos([
  "<strong>Quédate en el coche</strong>: es tu refugio y te ven antes. Llama al 112 y di dónde estás (punto kilométrico).",
  "Pon el motor y la calefacción solo <strong>10 minutos cada hora</strong>, con una ventanilla un poco abierta del lado contrario al viento.",
  "<strong>Mantén el tubo de escape libre de nieve</strong>: si se tapa, el monóxido de carbono entra en el coche y mata sin avisar.",
  "Abrígate, junta a los ocupantes, muévete un poco para no enfriarte. Bebe, pero no comas nieve (enfría).",
  "Deja una luz o un trapo de color visible para que te encuentren. No salgas a andar con ventisca.",
])}
${nota("En invierno, lleva en el coche: manta, ropa de abrigo, agua, comida energética, linterna, cargador, cadenas y el depósito por encima de la mitad.")}
${fuente("DGT, recomendaciones para conducir con nieve; AEMET.")}`,
    },
    {
      id: "confinamiento",
      titulo: "Confinarse en casa (orden de las autoridades)",
      html: `
<p>Ante una nube tóxica, un incendio cercano con mucho humo o un accidente radiológico, las autoridades pueden ordenar <strong>quedarse dentro</strong>. Es más seguro que salir.</p>
${pasos([
  "Entra en el edificio más cercano. Cierra puertas y ventanas.",
  "Apaga el aire acondicionado, la calefacción y los extractores. Tapa rendijas con toallas húmedas o cinta.",
  "Ve a una habitación interior, sin o con pocas ventanas (en nube tóxica, mejor en un piso alto).",
  "Escucha la radio o las indicaciones oficiales (ES-Alert, 112, ayuntamiento).",
  "<strong>No vayas a recoger a los niños al colegio</strong>: el colegio también se confina y los protege; en la calle estaríais los dos en peligro.",
  "No uses el teléfono salvo emergencia, para no saturar las líneas.",
])}
${fuente("Protección Civil (DGPCE), autoprotección ante riesgo químico; planes de emergencia de Andalucía.")}`,
    },
    {
      id: "es-alert",
      titulo: "He recibido un aviso ES-Alert",
      html: `
<p>ES-Alert es el sistema de avisos a móviles de Protección Civil: llega a todos los móviles de una zona con un sonido fuerte, aunque estén en silencio, sin apuntarse ni instalar nada.</p>
${pasos([
  "Léelo entero. Dice qué pasa, dónde y qué tienes que hacer.",
  "Haz lo que dice (confinarte, alejarte de cauces, no salir…).",
  "<strong>No llames al 112 para preguntar</strong>: satura la línea de quien tiene una emergencia. Infórmate por la radio y los canales oficiales.",
  "Avisa a quien no tenga móvil o no lo haya leído (personas mayores, vecinos).",
])}
${fuente("Ministerio del Interior, Protección Civil: ES-Alert.")}`,
    },
    {
      id: "sin-movil",
      titulo: "Sin móvil ni internet: cómo encontrarse",
      html: `
<p>En un apagón largo las antenas pueden caer en horas. Si la familia está separada y no hay forma de hablar:</p>
${pasos([
  "Cada uno va a lo acordado en el <a href=\"#/plan-familiar\">plan familiar</a>: primero el punto de encuentro cercano, y si no se puede llegar, el de fuera del barrio.",
  "Los niños se quedan en el colegio: allí los cuidan hasta que alguien de la lista los recoge.",
  "Deja una nota en la puerta de casa (dentro si hay riesgo de robos): quién eres, dónde vas y a qué hora.",
  "Prueba SMS cada cierto tiempo: pasan cuando la voz no. Apaga el móvil entre intentos para ahorrar batería.",
  "Escucha la radio a pilas: las autoridades informan por ella de puntos de atención y albergues.",
])}
${nota("Acuerda una hora fija de encuentro, por ejemplo «a las 12 y a las 18 en el punto de encuentro», para no esperar a ciegas.")}
${fuente("Protección Civil, plan de autoprotección familiar; experiencia del apagón del 28 de abril de 2025.")}`,
    },
  );

  // ------------------------------------------------------------------ Orientación: salir al monte
  const ori = sec("orientacion");
  ori.articulos.unshift({
    id: "monte-antes",
    titulo: "Antes de salir al monte",
    html: `
${pasos([
  "<strong>Mira la previsión de AEMET</strong> para la zona y el horario (tormentas, calor, viento). Si es mala, cambia de plan.",
  "<strong>Deja dicho a alguien</strong> la ruta, la hora de vuelta y qué hacer si no vuelves (llamar al 112 a una hora concreta).",
  "Descarga el mapa y la ruta en el móvil (<a href=\"#/mapa-offline\">mapa sin conexión</a>) y lleva batería externa. Mejor si llevas también mapa en papel y brújula.",
  "Calcula el tiempo con margen: andando se hacen unos 4 km por hora en llano; suma más o menos una hora por cada 400 m de subida. Vuelve antes de que anochezca.",
  "Lleva agua de sobra: como mínimo medio litro por hora de marcha, y bastante más con calor.",
])}
<h3>En la mochila, aunque sea un paseo</h3>
${lista([
  "Agua y algo de comer.",
  "Chubasquero y una capa de abrigo.",
  "Linterna frontal, silbato y manta térmica.",
  "Botiquín pequeño (vendas, gasas, apósitos, tiritas para ampollas, tu medicación).",
  "Móvil cargado, batería externa y documentación.",
  "Gorra, gafas de sol y crema solar.",
])}
<h3>Si algo sale mal</h3>
${lista([
  "Perdido: para, piensa y usa <a href=\"#/brujula\">Volver al punto</a> o el mapa; no sigas a ciegas ni bajes por barrancos.",
  "Herido o atrapado: 112 con tu posición (<a href=\"#/ayuda\">Pedir ayuda</a>). Si no hay cobertura, sube a un sitio despejado o envía un SMS.",
  "Tormenta: aléjate de cimas, árboles aislados y vallas metálicas; agáchate sobre la mochila, con los pies juntos.",
])}
${aviso("Si llamas desde la montaña y la batería va justa: llama, da tu posición y apaga el móvil. Enciéndelo a horas acordadas.")}
${fuente("Federación Española de Deportes de Montaña y Escalada (FEDME); Guardia Civil (GREIM), consejos de seguridad en montaña.")}`,
  });
})();

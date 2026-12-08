// Secciones: Salud y primeros auxilios · Plantas medicinales
(function () {
  const { aviso, peligro, nota, fuente, lista, pasos, check, tabla, fig, planta } = window.H;

  SECCIONES.push({
    id: "salud",
    titulo: "Salud y primeros auxilios",
    icono: "⛑️",
    color: "#e74c3c",
    resumen: "PAS, RCP, hemorragias, heridas, quemaduras, frío y calor, diarrea, higiene y medicamentos.",
    articulos: [
      {
        id: "pas",
        titulo: "PAS: Proteger, Avisar, Socorrer",
        html: `
${pasos([
  "<strong>Proteger</strong>: a ti, a la víctima y a los demás. No te conviertas en otra víctima (tráfico, fuego, electricidad, gas, derrumbes). Ponte guantes si los tienes.",
  "<strong>Avisar</strong>: llama al 112. Di qué ha pasado, dónde exactamente, cuántas víctimas y cómo están (¿consciente?, ¿respira?, ¿sangra?). No cuelgues hasta que te lo digan.",
  "<strong>Socorrer</strong>: valora si está consciente (háblale, toca sus hombros) y si respira normalmente (mira, escucha y siente 10 segundos). Actúa según lo que encuentres.",
])}
<h3>Orden de valoración</h3>
${tabla(["Situación", "Qué hacer"], [
  ["No responde y no respira (o solo boquea)", "RCP inmediata"],
  ["No responde pero respira", "Posición lateral de seguridad y vigilar"],
  ["Hemorragia abundante", "Detenerla ya (presión directa / torniquete)"],
  ["Consciente", "Preguntar, explorar de cabeza a pies, tranquilizar y abrigar"],
])}
${aviso("No muevas a una persona que ha sufrido un golpe fuerte (caída, accidente) salvo peligro inmediato: puede tener lesión de columna.")}
`,
      },
      {
        id: "rcp",
        titulo: "Reanimación cardiopulmonar (RCP)",
        html: `
<p>Si una persona no responde y no respira con normalidad, cada minuto sin RCP reduce mucho su supervivencia.</p>
${pasos([
  "Llama al 112 (pon el altavoz) o pide a alguien que llame y que busque un desfibrilador (DEA).",
  "Arrodíllate a su lado. Talón de una mano en el centro del pecho (mitad inferior del esternón), la otra mano encima, dedos entrelazados, brazos rectos.",
  "Comprime fuerte: <strong>5–6 cm</strong> de profundidad en adultos, a un ritmo de <strong>100–120 por minuto</strong> (el ritmo de la canción «La Macarena» o «Stayin' Alive»). Deja que el pecho vuelva arriba del todo entre compresiones.",
  "Si sabes hacerlo: 30 compresiones y 2 insuflaciones (boca a boca, inclinando la cabeza hacia atrás y elevando el mentón). Si no sabes o no quieres, haz solo compresiones sin parar.",
  "Si llega un DEA: enciéndelo y sigue sus instrucciones de voz.",
  "No pares hasta que llegue ayuda, la persona respire con normalidad o estés agotado. Si hay más personas, turnaos cada 2 minutos.",
])}
<h3>Niños y bebés</h3>
${lista([
  "Si estás entrenado: empieza con 5 insuflaciones y luego 30:2 (15:2 si sois dos rescatadores sanitarios).",
  "Profundidad: un tercio del pecho (unos 5 cm en niños, 4 cm en bebés). En niños, con una mano; en bebés, con dos dedos o abrazando con los pulgares.",
  "Si no estás entrenado, haz la RCP de adulto adaptando la fuerza: es mucho mejor que no hacer nada.",
])}
${nota("Haz un curso de primeros auxilios (Cruz Roja, Protección Civil, centros de salud). Practicar con un maniquí no se sustituye leyendo.")}
${fuente("Consejo Europeo de Resucitación (ERC), guías 2021; Consejo Español de RCP.")}
`,
      },
      {
        id: "atragantamiento",
        titulo: "Atragantamiento",
        html: `
${pasos([
  "Si puede toser, hablar o respirar: anímale a <strong>toser con fuerza</strong>. No le des golpes.",
  "Si no puede toser ni hablar: inclínale hacia delante y dale <strong>5 golpes fuertes en la espalda</strong>, entre los omóplatos, con el talón de la mano.",
  "Si no sale: <strong>5 compresiones abdominales</strong> (maniobra de Heimlich): por detrás, puño cerrado entre el ombligo y el esternón, la otra mano encima, tirones secos hacia dentro y arriba.",
  "Alterna 5 golpes y 5 compresiones hasta que salga o pierda la consciencia.",
  "Si pierde la consciencia: túmbalo, llama al 112 y empieza la RCP.",
])}
<h3>Bebés (menores de 1 año)</h3>
<p>Bebé boca abajo sobre tu antebrazo, cabeza más baja que el cuerpo, sujetando su mandíbula: 5 golpes en la espalda. Luego boca arriba: 5 compresiones en el pecho con dos dedos. <strong>Nunca compresiones abdominales en bebés.</strong></p>
${aviso("Después de una maniobra de Heimlich, la persona debe ser valorada por un médico aunque se encuentre bien.")}
`,
      },
      {
        id: "lateral",
        titulo: "Posición lateral de seguridad",
        html: `
<p>Para alguien inconsciente que <strong>respira</strong> con normalidad. Evita que se ahogue con la lengua o con vómito.</p>
${pasos([
  "Arrodíllate a su lado. Pon su brazo más cercano a ti doblado en ángulo recto, con la palma hacia arriba.",
  "Lleva su otro brazo cruzando el pecho y apoya el dorso de esa mano contra su mejilla del lado cercano a ti. Mantenla ahí.",
  "Con tu otra mano, dobla su rodilla más lejana, con el pie apoyado en el suelo.",
  "Tira de esa rodilla hacia ti para girarlo de lado.",
  "Ajusta la pierna de arriba para que cadera y rodilla formen ángulos rectos. Inclina la cabeza hacia atrás para abrir la vía aérea, con la boca hacia el suelo.",
  "Vigila que siga respirando hasta que llegue la ayuda. Si deja de respirar, boca arriba y RCP.",
])}
`,
      },
      {
        id: "hemorragias",
        titulo: "Hemorragias y torniquete",
        html: `
${pasos([
  "Ponte guantes o una bolsa de plástico en la mano si puedes.",
  "<strong>Presión directa</strong> fuerte sobre la herida con gasas, un paño limpio o la mano. Mantén la presión al menos 10 minutos sin levantar para mirar.",
  "Si la sangre empapa, pon más tela encima <strong>sin quitar</strong> la primera.",
  "Venda apretando (vendaje compresivo) sin cortar la circulación (los dedos deben seguir rosados).",
  "Tumba a la persona y abrígala.",
])}
<h3>Torniquete: solo si la presión no basta</h3>
<p>En una hemorragia masiva de un brazo o una pierna que no se controla con presión (sangre a chorro o que empapa rápido), el torniquete salva vidas.</p>
${pasos([
  "Colócalo 5–7 cm por encima de la herida (entre la herida y el corazón), nunca sobre una articulación.",
  "Si es improvisado: una tira de tela ancha (al menos 4 cm; nunca cuerda, cable ni brida). Da una vuelta, haz un nudo, pon un palo encima, otro nudo, y gira el palo hasta que <strong>pare la hemorragia</strong>. Fija el palo.",
  "Anota la hora de colocación (en la frente de la persona o en el propio torniquete).",
  "<strong>No lo aflojes</strong>. Lo retirará el personal sanitario.",
])}
${aviso("Un torniquete duele mucho cuando está bien apretado. Si no duele o la sangre sigue saliendo, está flojo. Un torniquete comercial es mucho más eficaz que uno improvisado: tenlo en el botiquín y aprende a usarlo.")}
<h3>Sangrado por la nariz</h3>
<p>Siéntate con la cabeza <strong>hacia delante</strong> (no hacia atrás) y aprieta la parte blanda de la nariz 10 minutos sin soltar.</p>
`,
      },
      {
        id: "heridas",
        titulo: "Heridas y prevención de infecciones",
        html: `
<p>Sin médicos ni antibióticos, una herida infectada puede ser grave. La limpieza es la mejor prevención.</p>
${pasos([
  "Lávate las manos y ponte guantes.",
  "Lava la herida con <strong>mucha agua potable</strong> (hervida y enfriada, o embotellada) a chorro: es lo más importante. Usa una jeringa o una botella con un agujero en el tapón para hacer presión.",
  "Retira la suciedad visible con pinzas limpias (hervidas o flameadas).",
  "Aplica un antiséptico (povidona yodada o clorhexidina) alrededor.",
  "Heridas pequeñas y limpias: cierra con tiras de aproximación. Cubre con gasa y venda.",
  "Cambia el apósito cada día o cuando esté mojado o sucio.",
])}
${aviso("<strong>No cierres</strong> heridas sucias, mordeduras (de animal o humano), pinchazos profundos o heridas de más de 6–8 horas: si se cierran pueden infectarse por dentro. Lávalas bien y cúbrelas abiertas.")}
<h3>Signos de infección</h3>
${lista(["Enrojecimiento que se extiende, calor e hinchazón crecientes.", "Pus, mal olor.", "Dolor que aumenta en lugar de disminuir.", "Líneas rojas que suben desde la herida, fiebre, escalofríos → urgencia médica."])}
<h3>Tétanos</h3>
<p>Comprueba que toda la familia tiene la vacuna antitetánica al día. Las heridas con tierra, óxido o pinchazos profundos tienen riesgo.</p>
`,
      },
      {
        id: "quemaduras",
        titulo: "Quemaduras",
        html: `
${pasos([
  "Aleja a la persona de la fuente de calor. Si arde la ropa: «para, tírate al suelo y rueda», o cúbrela con una manta.",
  "Enfría la quemadura con <strong>agua corriente templada-fresca durante 20 minutos</strong>. Sirve incluso hasta 3 horas después.",
  "Quita anillos, relojes y ropa de la zona antes de que se hinche (salvo lo que esté pegado a la piel).",
  "Cubre con film transparente de cocina (en capas, sin envolver apretado) o un paño limpio y húmedo.",
  "Abriga a la persona para que no se enfríe el resto del cuerpo.",
])}
${peligro("No apliques hielo, pasta de dientes, aceite, mantequilla ni remedios caseros. No revientes las ampollas.")}
<h3>Cuándo es grave</h3>
${lista([
  "Más grande que la palma de la mano de la persona (≈ 1 % de su superficie corporal).",
  "En cara, manos, pies, genitales o articulaciones.",
  "Piel blanca, acartonada, negra o sin dolor (profunda).",
  "Por electricidad o productos químicos (en químicos: lavar con agua abundante 20 minutos o más).",
  "En bebés, niños, ancianos.",
  "Si ha respirado humo (tos, voz ronca, hollín en nariz o boca).",
])}
<p>Las quemaduras leves pueden aliviarse con gel de aloe vera o crema hidratante una vez enfriadas.</p>
`,
      },
      {
        id: "fracturas",
        titulo: "Fracturas, esguinces y luxaciones",
        html: `
${lista([
  "<strong>Sospecha fractura</strong> si hay dolor intenso, deformidad, hinchazón rápida, no puede mover o apoyar, o se oyó un crujido.",
  "<strong>Inmoviliza</strong> en la posición en que está, sin intentar enderezar. La férula debe abarcar la articulación de arriba y la de abajo de la fractura.",
  "Férulas improvisadas: tablillas, revistas o cartón enrollados, ramas rectas, esterilla. Almohadilla con ropa y ata con vendas o tiras de tela, sin apretar sobre la fractura.",
  "Brazo: cabestrillo con un pañuelo triangular o una camiseta. Pierna: inmoviliza junto a la otra pierna con almohadillado entre ambas.",
  "<strong>Fractura abierta</strong> (el hueso asoma): cubre con gasa limpia, no metas el hueso, controla la hemorragia alrededor.",
  "Comprueba después que la mano o el pie siguen calientes, rosados y con sensibilidad.",
])}
<h3>Esguince</h3>
<p>Reposo, frío local (envuelto en un paño, 15–20 min cada pocas horas el primer día), vendaje compresivo y elevar la extremidad.</p>
${aviso("No intentes recolocar una luxación (hombro, dedo salido) si no tienes formación: puedes dañar vasos y nervios.")}
`,
      },
      {
        id: "hipotermia",
        titulo: "Hipotermia y congelaciones",
        html: `
<p>Puede ocurrir incluso con temperaturas de 5–10 °C si hay viento, lluvia, ropa mojada o la persona es mayor, un bebé o está agotada. En casa sin calefacción en invierno, los ancianos están en riesgo.</p>
${tabla(["Grado", "Señales"], [
  ["Leve", "Tiritona intensa, torpeza en las manos, piel fría y pálida"],
  ["Moderada", "Confusión, habla lenta, tropieza, deja de tiritar"],
  ["Grave", "Somnolencia, inconsciencia, respiración y pulso muy lentos"],
])}
${pasos([
  "Llévala a un lugar resguardado del viento y la humedad.",
  "Quita la ropa mojada y sustitúyela por ropa seca. Aísla del suelo.",
  "Envuélvela en mantas, saco, manta térmica; cubre la cabeza.",
  "Si está consciente y puede tragar: bebidas calientes y azucaradas (no alcohol).",
  "Calor en el tronco (bolsas de agua caliente envueltas en tela en axilas, pecho e ingles), no en brazos y piernas.",
  "En hipotermia grave: manipula con mucho cuidado y sin brusquedad (el corazón es muy sensible), mantenla tumbada y llama al 112.",
])}
<h3>Congelaciones (dedos, orejas, nariz)</h3>
<p>Piel blanca o grisácea, dura y sin sensibilidad. Recalienta en agua tibia (unos 37–39 °C) solo si no hay riesgo de que se vuelva a congelar. No frotes la zona con nieve ni con las manos.</p>
`,
      },
      {
        id: "calor",
        titulo: "Golpe de calor y agotamiento por calor",
        html: `
<p>En Andalucía es uno de los riesgos más serios en verano sin aire acondicionado ni ventiladores.</p>
${tabla(["", "Agotamiento por calor", "Golpe de calor (URGENCIA)"], [
  ["Piel", "Pálida, fría y sudorosa", "Caliente, roja, a veces seca"],
  ["Mente", "Consciente, cansado", "Confusión, delirio, convulsiones, inconsciencia"],
  ["Temperatura", "Normal o algo alta", "Más de 40 °C"],
  ["Otros", "Sed, mareo, náuseas, calambres, dolor de cabeza", "Pulso rápido, puede haber vómitos"],
])}
<h3>Agotamiento</h3>
<p>Sombra o lugar fresco, tumbado con las piernas elevadas, beber agua o suero oral a sorbos, mojar la piel y abanicar.</p>
<h3>Golpe de calor</h3>
${pasos([
  "Llama al 112.",
  "Enfría de inmediato: lo mejor es sumergir el cuerpo en agua fría (bañera, río). Si no, empapa con agua y abanica sin parar; paños con hielo o agua fría en cuello, axilas e ingles.",
  "Si está consciente, dale agua fría a sorbos. Si está inconsciente, posición lateral de seguridad.",
])}
<p>Ver también «Calor y frío» para mantener la casa fresca.</p>
`,
      },
      {
        id: "diarrea",
        titulo: "Diarrea, deshidratación y suero oral casero",
        html: `
<p>Con agua de mala calidad y poca higiene, la diarrea es la enfermedad más frecuente en las emergencias, y la deshidratación lo que la hace peligrosa, sobre todo en niños pequeños y mayores.</p>
<h3>Suero de rehidratación oral casero</h3>
${tabla(["Ingrediente", "Cantidad"], [
  ["Agua potable (hervida y enfriada)", "1 litro"],
  ["Azúcar", "6 cucharaditas rasas (≈ 25–30 g)"],
  ["Sal", "½ cucharadita rasa (≈ 2,5–3 g)"],
])}
<p>Disuélvelo bien. Medir con cuidado: demasiado azúcar empeora la diarrea y demasiada sal es peligrosa, sobre todo en bebés. Debe saber menos salado que una lágrima. Un poco de zumo de naranja o un plátano aporta potasio.</p>
${aviso("Los sobres de sales de rehidratación de farmacia tienen la composición exacta: mejor tenerlos en el botiquín. Las bebidas isotónicas deportivas y los refrescos no son suero oral (demasiado azúcar, poca sal).")}
<h3>Cómo darlo</h3>
${lista([
  "A sorbos pequeños y frecuentes, con cucharita en niños (una cada 1–2 minutos), aunque vomite: espera 10 minutos y sigue más despacio.",
  "Tras cada deposición líquida: niños menores de 2 años ≈ 50–100 ml; niños mayores ≈ 100–200 ml; adultos, lo que quieran.",
  "Sigue comiendo comida fácil (arroz, patata, plátano, pan, sopa). Los bebés siguen con el pecho o su leche.",
])}
<h3>Busca ayuda urgente si…</h3>
${lista(["Sangre en las heces, fiebre alta.", "No orina en 6–8 horas, ojos hundidos, mucha somnolencia.", "Bebés con diarrea abundante o que rechazan beber.", "Vómitos que impiden beber nada."])}
${fuente("Rehydration Project (fórmula casera recomendada en guías de la OMS); Cruz Roja / IFRC, «Preparing oral rehydration solution».")}
`,
      },
      {
        id: "intoxicaciones",
        titulo: "Intoxicaciones y monóxido de carbono",
        html: `
<h3>Monóxido de carbono (CO)</h3>
<p>Es la causa de muerte más típica en los apagones: generadores, braseros, estufas de gas o carbón y barbacoas en interiores o garajes.</p>
${lista([
  "<strong>Síntomas</strong>: dolor de cabeza, mareo, náuseas, cansancio, confusión; a menudo varias personas o mascotas a la vez. Mejoran al salir de casa.",
  "<strong>Qué hacer</strong>: abre puertas y ventanas, sal al aire libre, apaga la fuente si es seguro, llama al 112.",
  "<strong>Prevención</strong>: un detector de CO a pilas es barato y salva vidas. Nunca uses aparatos de combustión en interiores sin ventilación.",
])}
<h3>Otras intoxicaciones</h3>
${lista([
  "Llama al <strong>Servicio de Información Toxicológica: 91 562 04 20</strong> (24 h) o al 112.",
  "Guarda el envase o un trozo de la planta/seta para identificarla.",
  "No provoques el vómito salvo que te lo indiquen.",
  "Si un producto químico ha tocado piel u ojos: lava con agua abundante 15–20 minutos.",
])}
`,
      },
      {
        id: "mordeduras",
        titulo: "Picaduras y mordeduras (víboras, escorpiones, insectos)",
        html: `
<h3>Víboras</h3>
<p>En Andalucía vive la víbora hocicuda (<em>Vipera latastei</em>). Las mordeduras son raras y casi nunca mortales en adultos, pero hay que tratarlas como urgencia.</p>
${pasos([
  "Calma y reposo. Aléjate de la serpiente; no intentes atraparla.",
  "Quita anillos, pulseras y calzado apretado de la extremidad.",
  "Inmoviliza la extremidad como si fuese una fractura, a la altura del corazón.",
  "Lava con agua y jabón.",
  "Llama al 112 y traslada a la persona a un centro sanitario.",
])}
${peligro("No hagas cortes, no succiones el veneno, no pongas torniquete, no apliques hielo directamente ni des alcohol.")}
<h3>Escorpión y araña</h3>
<p>En España suelen provocar dolor local intenso. Frío local, lavado, analgésico; consulta si es un niño pequeño, hay síntomas generales o reacción importante.</p>
<h3>Abejas y avispas</h3>
<p>Retira el aguijón de abeja raspando con una tarjeta (no apretando con pinzas). Frío local. Si aparece dificultad para respirar, hinchazón de la cara o la garganta, o mareo: <strong>anafilaxia</strong> → 112 y autoinyector de adrenalina si lo tiene.</p>
<h3>Garrapatas</h3>
<p>Retírala con pinzas finas cogiéndola lo más cerca de la piel posible y tirando recto, sin girar ni aplastar. No uses aceite, alcohol ni fuego. Vigila fiebre o mancha que se extienda en las semanas siguientes.</p>
`,
      },
      {
        id: "medicamentos",
        titulo: "Medicamentos: reserva, conservación y caducidad",
        html: `
<h3>Reserva</h3>
${lista([
  "Habla con tu médico para tener medicación crónica de reserva (1–2 semanas extra o más). Lleva siempre una lista escrita de lo que toma cada miembro de la familia, con dosis.",
  "Usa siempre lo más antiguo primero y repón.",
])}
<h3>Conservación</h3>
${lista([
  "Lugar fresco (menos de 25 °C), seco y oscuro. El baño y la cocina son los peores sitios (humedad y calor).",
  "En sus envases originales con prospecto.",
  "En verano sin aire, la nevera de barro o la parte más fresca de la casa (cara norte, sótano).",
])}
<h3>¿Y los caducados?</h3>
<p>El programa de extensión de vida útil del ejército de EE. UU. y la FDA (SLEP) analizó durante décadas medicamentos almacenados en condiciones controladas: la mayoría de lotes mantenía su potencia al menos un año después de la fecha de caducidad, y muchos varios años. <strong>Pero</strong>:</p>
${lista([
  "Eso se observó en almacenes con temperatura y humedad controladas, no en botiquines domésticos.",
  "Algunos pierden eficacia rápido o se vuelven peligrosos: insulina, nitroglicerina, adrenalina, colirios, jarabes y antibióticos reconstituidos (líquidos), vacunas, inhaladores.",
  "Un medicamento caducado que ha cambiado de color, olor o consistencia debe desecharse.",
])}
<p>En una situación extrema sin alternativa, un analgésico en comprimidos caducado hace poco y bien guardado probablemente conserve buena parte de su efecto; un fármaco vital (insulina, anticoagulante, antiepiléptico) necesita su reposición a tiempo.</p>
${peligro("No uses antibióticos sobrantes «por si acaso» ni los compartas: la dosis y el antibiótico equivocados pueden empeorar la infección y crear resistencias. Las plantas medicinales <strong>no sustituyen</strong> a antibióticos, insulina, anticoagulantes ni a ningún tratamiento crónico.")}
${fuente("FDA, «Expiration Dating Extension»; Lyon et al., J Pharm Sci 2006 (análisis de datos SLEP).")}
`,
      },
      {
        id: "higiene",
        titulo: "Higiene y saneamiento sin agua corriente",
        html: `
<p>En crisis largas, más gente enferma por falta de higiene que por falta de comida. Prioridades: <strong>lavarse las manos, gestionar los excrementos y el agua potable</strong>.</p>
<h3>Lavarse las manos con poca agua</h3>
<p>Antes de comer o cocinar, y después del WC o de tocar basura. Un bidón con grifo o una botella colgada boca abajo con un agujero en el tapón («tippy tap») permite lavarse con muy poca agua. Agua + jabón 20 segundos. El gel hidroalcohólico ayuda pero no limpia la suciedad visible.</p>
<h3>Inodoro sin agua</h3>
${fig("wc", "Inodoro de emergencia en cubo o en el propio WC.")}
${pasos([
  "Si el agua no llega pero los desagües funcionan, puedes vaciar la cisterna echando un cubo de agua (de lluvia, piscina o de fregar) directamente en la taza.",
  "Si los desagües no funcionan (inundación, roturas) o no hay agua, no uses el WC normal: pon dos bolsas de basura resistentes dentro de la taza o de un cubo.",
  "Después de cada uso, echa un puñado de serrín, arena, tierra seca, ceniza o cal para reducir olor y moscas.",
  "Separa la orina si puedes (otro cubo): reduce mucho el volumen y el olor de las bolsas.",
  "Cierra bien la bolsa cuando esté a un tercio o mitad. Guárdala en un cubo con tapa en un lugar apartado hasta que se recojan, o entiérrala lejos de fuentes de agua.",
])}
<h3>Letrina en el exterior</h3>
${fig("letrina", "Letrina de zanja.")}
<p>Zanja de unos 30 cm de ancho y 30–60 cm de profundidad, a más de 60 m de cualquier fuente de agua y cuesta abajo del campamento. Echa tierra tras cada uso. Cuando falten 20–30 cm para llenarse, rellénala del todo y haz otra.</p>
<h3>Basura</h3>
<p>Separa restos orgánicos (pueden compostarse o enterrarse) del resto. Bolsas cerradas, lejos de la vivienda, protegidas de animales.</p>
<h3>Desinfectar superficies</h3>
<p>Una dilución de lejía al 0,1 % (unos 20–25 ml de lejía de 4–5 % por litro de agua) sirve para superficies y utensilios. Prepárala cada día.</p>
`,
      },
    ],
  });

  SECCIONES.push({
    id: "plantas",
    titulo: "Plantas medicinales",
    icono: "🌿",
    color: "#27ae60",
    resumen: "Qué pueden y qué no pueden hacer, cómo prepararlas, fichas de plantas comunes y plantas tóxicas.",
    articulos: [
      {
        id: "plantas-realidad",
        titulo: "Lo que las plantas pueden y no pueden hacer",
        html: `
${peligro("Ninguna planta sustituye a un antibiótico ante una infección seria, a la insulina, a los anticoagulantes, a los antiepilépticos ni a ningún tratamiento crónico. Lo más importante para la salud en una crisis es tener reserva de tu medicación, agua segura e higiene.")}
<p>Dicho esto, muchas plantas tienen un uso tradicional largo y reconocido para <strong>molestias leves</strong>: digestiones pesadas, gases, tos, dolor de garganta, nervios, insomnio leve, pequeñas heridas y quemaduras, picaduras. La Agencia Europea del Medicamento (EMA) publica monografías que distinguen entre:</p>
${lista([
  "<strong>Uso bien establecido</strong>: hay estudios clínicos que avalan su eficacia (pocos casos, como la raíz de valeriana para el sueño).",
  "<strong>Uso tradicional</strong>: se acepta por su uso seguro durante al menos 30 años, aunque la eficacia no está demostrada con ensayos.",
])}
<h3>Reglas de seguridad</h3>
${lista([
  "<strong>Identificación segura al 100 %</strong>. Mejor aún: cultiva las principales en macetas (manzanilla, tomillo, romero, salvia, hierbabuena, caléndula, aloe, melisa, lavanda) para no tener que identificarlas en el campo.",
  "«Natural» no significa inocuo: muchas plantas medicinales son tóxicas en dosis altas o con uso prolongado.",
  "Embarazo, lactancia, niños pequeños y personas que toman medicación: máxima precaución. Muchas plantas interaccionan con fármacos.",
  "Los <strong>aceites esenciales</strong> son concentradísimos: no se ingieren y en niños pequeños pueden ser peligrosos incluso por inhalación cerca de la cara.",
  "No recojas plantas protegidas. En Andalucía hay muchas endémicas (por ejemplo, la manzanilla real de Sierra Nevada, <em>Artemisia granatensis</em>, en peligro de extinción).",
])}
${fuente("Agencia Europea del Medicamento (EMA), Comité de Medicamentos a Base de Plantas (HMPC), monografías comunitarias.")}
`,
      },
      {
        id: "preparados",
        titulo: "Cómo preparar remedios: infusión, decocción, cataplasma, ungüento",
        html: `
${tabla(["Preparado", "Para qué partes", "Cómo"], [
  ["Infusión", "Hojas y flores", "1 cucharadita de planta seca (1–2 g) o el doble de fresca por taza (200–250 ml). Echa el agua recién hervida, tapa y deja reposar 5–10 min. Cuela. Tapar evita que se escapen los aceites volátiles."],
  ["Decocción", "Raíces, cortezas, semillas duras", "Pon la planta en agua fría y hierve suavemente 5–15 min. Deja reposar tapado y cuela."],
  ["Maceración en frío", "Plantas con mucílagos (malva)", "Planta en agua fría 6–12 horas. Cuela. Mejor tomarla el mismo día."],
  ["Gargarismos y enjuagues", "Salvia, tomillo, manzanilla", "Infusión concentrada y templada. No se traga."],
  ["Compresa", "Uso externo", "Paño limpio empapado en infusión templada o fría, aplicado sobre la zona."],
  ["Cataplasma", "Hojas frescas (llantén, malva)", "Planta machacada (o escaldada) aplicada directamente sobre la piel limpia y cubierta con una gasa."],
  ["Vahos", "Eucalipto, tomillo, romero", "Un puñado de hojas en agua hirviendo; inhalar el vapor tapado con una toalla, a distancia segura. No en niños pequeños (riesgo de quemadura)."],
  ["Aceite macerado", "Caléndula, romero, hipérico", "Flores <strong>secas</strong> en un tarro, cubiertas de aceite de oliva, 3–6 semanas al sol agitando a diario. Cuela. Con planta fresca hay riesgo de moho y fermentación."],
  ["Ungüento", "A partir de aceite macerado", "Calienta al baño maría 100 ml de aceite macerado con 10–20 g de cera de abejas hasta que se funda. Vierte en tarros pequeños. Se solidifica al enfriar."],
  ["Tintura", "Para conservar años", "Planta seca cubierta con alcohol de 40–70 % (orujo, vodka) 2–4 semanas en oscuridad, agitando. Cuela. Se toma en gotas diluidas. No para niños."],
])}
<h3>Secar y guardar hierbas</h3>
<p>Recoge en días secos, por la mañana tras evaporarse el rocío. Ramilletes colgados boca abajo a la sombra en lugar ventilado. Cuando crujan, guárdalas en tarros de cristal opacos o en oscuridad, etiquetados con nombre y fecha. Pierden propiedades en 1–2 años.</p>
${nota("Las dosis indicadas son orientativas para adultos. Como regla general, no más de 2–3 tazas al día ni durante más de 1–2 semanas seguidas sin consejo profesional.")}
`,
      },
      {
        id: "p-manzanilla",
        titulo: "Manzanilla",
        html: planta({
          cientifico: "Matricaria chamomilla (= M. recutita)",
          familia: "Asteráceas (compuestas)",
          reconocer: "Planta anual de 20–50 cm, hojas divididas en filamentos muy finos. Flores como pequeñas margaritas (1,5–2,5 cm): pétalos blancos que se doblan hacia abajo al madurar y botón amarillo. Clave: si cortas el botón amarillo a lo largo, está <strong>hueco por dentro</strong> y tiene forma de cono. Olor dulce característico.",
          donde: "Campos de cultivo, cunetas, terrenos removidos. Florece en primavera. Muy fácil de cultivar en maceta.",
          usos: "Digestiones pesadas, gases, espasmos digestivos leves, nerviosismo leve. Externo: piel irritada, pequeñas inflamaciones, enjuagues de boca.",
          evidencia: "Uso tradicional reconocido por la EMA para molestias gastrointestinales leves e inflamaciones leves de piel y mucosas.",
          prepara: "Infusión: 1 cucharadita de cabezuelas secas por taza, 5–10 min tapada. Hasta 3–4 tazas al día. Externo: compresas con infusión fría.",
          precauciones: "Alergia a plantas de la familia de las margaritas (artemisa, árnica, crisantemo). No uses compresas en los ojos sin infusión recién hecha y filtrada (riesgo de contaminación).",
          confusion: "Con otras «manzanillas» (<em>Anthemis</em>, <em>Tripleurospermum</em>) de botón macizo y olor distinto: menos eficaces, no peligrosas. No recojas la manzanilla de Sierra Nevada (protegida).",
        }),
      },
      {
        id: "p-tomillo",
        titulo: "Tomillo",
        html: planta({
          cientifico: "Thymus vulgaris, T. zygis, T. mastichina y otros",
          familia: "Lamiáceas (labiadas)",
          reconocer: "Matita leñosa de 10–40 cm, hojas muy pequeñas (5–10 mm), estrechas, a menudo con el borde enrollado y grisáceas. Flores pequeñas blancas o rosadas en las puntas. Tallos cuadrados. Olor intenso al frotarla.",
          donde: "Muy común en el monte mediterráneo andaluz, matorrales soleados y secos. Florece en primavera.",
          usos: "Tos con mocos, catarros, bronquitis leve; digestiones. Externo: gargarismos para garganta, lavados de pequeñas heridas, vahos.",
          evidencia: "Uso tradicional reconocido por la EMA como expectorante en la tos asociada al resfriado. El timol (su componente principal) es antiséptico.",
          prepara: "Infusión: 1–2 g (1 cucharadita) por taza, 10 min tapada, 3 veces al día; puede endulzarse con miel (no en menores de 1 año). Gargarismos con infusión más concentrada. Vahos con un puñado de ramitas.",
          precauciones: "El aceite esencial puro no se ingiere y es irritante para la piel. En embarazo, solo en cantidades culinarias.",
          confusion: "Poco riesgo de confusión peligrosa. Las distintas especies de tomillo tienen usos parecidos.",
        }),
      },
      {
        id: "p-romero",
        titulo: "Romero",
        html: planta({
          cientifico: "Salvia rosmarinus (= Rosmarinus officinalis)",
          familia: "Lamiáceas",
          reconocer: "Arbusto de 0,5–2 m, hojas en aguja (2–4 cm), verde oscuro brillante por arriba y blanquecinas por debajo, con el borde enrollado. Flores azul pálido casi todo el año. Olor fuerte y resinoso.",
          donde: "Matorral mediterráneo, laderas secas. Muy frecuente en Andalucía y en jardines.",
          usos: "Digestiones pesadas y gases. Externo: alcohol de romero o aceite para dolores musculares y articulares, cansancio de piernas.",
          evidencia: "Uso tradicional reconocido por la EMA para molestias digestivas leves (interno) y, en uso externo, para dolores musculares y articulares leves y trastornos circulatorios menores.",
          prepara: "Infusión: 1–2 g de hojas por taza, 10 min tapada, después de las comidas. Alcohol de romero: un puñado de ramitas en alcohol de 70–96 % durante 2 semanas; solo uso externo en friegas.",
          precauciones: "Evitar dosis altas o el aceite esencial en embarazo, epilepsia y niños pequeños. El alcohol de romero nunca se bebe.",
          confusion: "Poco riesgo. El romero es muy reconocible por su olor.",
        }),
      },
      {
        id: "p-salvia",
        titulo: "Salvia",
        html: planta({
          cientifico: "Salvia officinalis; en el monte andaluz, Salvia lavandulifolia",
          familia: "Lamiáceas",
          reconocer: "Mata de 30–70 cm con hojas alargadas, gris-verdosas, aterciopeladas y de superficie rugosa. Flores violeta-azuladas en espigas. Olor alcanforado.",
          donde: "La salvia de jardín se cultiva con facilidad. La silvestre crece en montes calizos.",
          usos: "Gargarismos y enjuagues para dolor de garganta, encías inflamadas y llagas de la boca. Digestión. Sudoración excesiva.",
          evidencia: "Uso tradicional reconocido por la EMA para inflamaciones de boca y garganta, molestias digestivas leves y sudoración excesiva.",
          prepara: "Gargarismos: infusión de 2–3 g por taza, varias veces al día (no tragar). Infusión para beber: 1–2 g por taza, como máximo 2 tazas al día y no más de 1–2 semanas.",
          precauciones: "Contiene tuyona, tóxica para el sistema nervioso en dosis altas o uso prolongado. No en embarazo ni lactancia (reduce la leche), ni en epilepsia ni niños. Nunca el aceite esencial.",
          confusion: "Con otras salvias silvestres, de toxicidad baja. Riesgo bajo.",
        }),
      },
      {
        id: "p-menta",
        titulo: "Hierbabuena y menta",
        html: planta({
          cientifico: "Mentha spicata (hierbabuena), Mentha × piperita (menta piperita)",
          familia: "Lamiáceas",
          reconocer: "Hierba de 30–80 cm, tallos cuadrados, hojas opuestas dentadas, olor a menta fresco al frotarlas. Se extiende mucho por raíces.",
          donde: "Lugares húmedos, junto a acequias. Muy fácil de cultivar en maceta (agresiva: mejor sola).",
          usos: "Digestiones pesadas, gases, náuseas, dolor de cabeza tensional (aceite de menta en sienes, en adultos).",
          evidencia: "Uso tradicional reconocido por la EMA (hoja de menta) para molestias digestivas leves y gases. El aceite de menta tiene uso bien establecido para el colon irritable en cápsulas gastrorresistentes.",
          prepara: "Infusión: 1 cucharadita de hojas secas o un puñado de frescas por taza, 5–10 min. Hasta 3 tazas al día.",
          precauciones: "Puede empeorar el reflujo y la acidez. El aceite de menta no debe aplicarse en la cara o el pecho de bebés y niños pequeños (puede provocar espasmo de la laringe).",
          confusion: "Con el <strong>poleo</strong> (<em>Mentha pulegium</em>), de hojas más pequeñas y redondeadas y flores en pisos a lo largo del tallo. La infusión suave de poleo es tradicional, pero su aceite esencial es muy tóxico para el hígado y abortivo: ver «Plantas tóxicas».",
        }),
      },
      {
        id: "p-llanten",
        titulo: "Llantén",
        html: planta({
          cientifico: "Plantago lanceolata (llantén menor), Plantago major (llantén mayor)",
          familia: "Plantagináceas",
          reconocer: "Roseta de hojas pegadas al suelo, con <strong>nervios paralelos muy marcados</strong> a lo largo de la hoja (como costillas). Al romper una hoja, los nervios quedan como hilos. Flores en espigas marrones sobre tallos sin hojas.",
          donde: "Prados, cunetas, bordes de caminos, jardines. Casi todo el año.",
          usos: "Externo: picaduras de insectos, pequeñas heridas, rozaduras y quemaduras leves (hoja machacada). Interno: tos seca e irritación de garganta.",
          evidencia: "Uso tradicional reconocido por la EMA (<em>P. lanceolata</em>) para irritaciones de boca y garganta y tos seca. Rico en mucílagos y aucubina, con efecto calmante.",
          prepara: "Picaduras: estruja o mastica una hoja limpia y ponla sobre la picadura unos minutos. Heridas: hoja bien lavada con agua potable, machacada, como cataplasma, cambiándola varias veces al día. Tos: infusión de 2–4 g de hoja seca por taza, 3 veces al día.",
          precauciones: "Muy segura. Lava bien las hojas antes de ponerlas sobre heridas.",
          confusion: "La roseta joven de la <strong>dedalera</strong> (<em>Digitalis</em>, muy tóxica) puede parecerse a simple vista, pero sus hojas son peludas, de borde ondulado y con <strong>nervios en red</strong>, no paralelos.",
        }),
      },
      {
        id: "p-calendula",
        titulo: "Caléndula",
        html: planta({
          cientifico: "Calendula officinalis (cultivada); C. arvensis (silvestre, «maravilla»)",
          familia: "Asteráceas",
          reconocer: "Hierba de 20–50 cm, hojas alargadas algo pegajosas, flores tipo margarita de color <strong>naranja intenso</strong> o amarillo. Las semillas son curvas, como pequeñas garras.",
          donde: "La silvestre es muy común en cunetas y campos de Andalucía en invierno y primavera. La cultivada se siembra muy fácil.",
          usos: "Externo: pequeñas heridas, quemaduras leves, rozaduras, piel irritada, grietas, dermatitis del pañal.",
          evidencia: "Uso tradicional reconocido por la EMA para inflamaciones leves de la piel y ayudar a cicatrizar heridas menores.",
          prepara: "Aceite macerado y ungüento (ver «Cómo preparar remedios»). Compresas con infusión de 1–2 g de flores por taza.",
          precauciones: "Alergia a asteráceas. No sobre heridas profundas o infectadas.",
          confusion: "Poco riesgo.",
        }),
      },
      {
        id: "p-aloe",
        titulo: "Aloe vera (sábila)",
        html: planta({
          cientifico: "Aloe vera (= A. barbadensis)",
          familia: "Asfodeláceas",
          reconocer: "Planta suculenta en roseta, hojas gruesas, carnosas, verde grisáceo con dientes blandos en el borde. Flores amarillas en espiga.",
          donde: "Muy cultivada en patios y macetas en Andalucía. Aguanta la sequía.",
          usos: "Gel transparente del interior de la hoja: quemaduras leves y solares, irritaciones de la piel, picaduras.",
          evidencia: "Algunos estudios muestran que el gel acelera la curación de quemaduras leves; la evidencia es moderada.",
          prepara: "Corta una hoja exterior, déjala escurrir de pie 10–15 min para que salga el líquido amarillo (acíbar). Pela la piel verde y usa solo el gel transparente sobre la piel limpia.",
          precauciones: "<strong>No lo bebas</strong>: el látex amarillo (acíbar) es un laxante muy fuerte e irritante, y en dosis altas o prolongadas daña el intestino y el riñón. No en quemaduras graves ni heridas abiertas profundas.",
          confusion: "Con pitas (<em>Agave</em>), de hojas mucho más grandes y duras con púa terminal: su savia irrita la piel. Con otros aloes ornamentales: usa solo el que sepas que es <em>Aloe vera</em>.",
        }),
      },
      {
        id: "p-malva",
        titulo: "Malva",
        html: planta({
          cientifico: "Malva sylvestris",
          familia: "Malváceas",
          reconocer: "Hierba de 30–100 cm, hojas redondeadas con 5–7 lóbulos poco profundos, de borde dentado. Flores rosa-violeta de 5 pétalos con rayas oscuras. Frutos en forma de pequeño «queso» redondo.",
          donde: "Cunetas, solares, bordes de caminos, cerca de las casas. Primavera y verano.",
          usos: "Tos seca, irritación de garganta, estreñimiento leve. Externo: inflamaciones de la piel, encías.",
          evidencia: "Uso tradicional reconocido por la EMA para irritación de boca y garganta y tos seca. Rica en mucílagos que forman una capa protectora.",
          prepara: "Maceración en frío (mejor) o infusión de 2–3 g de flores u hojas por taza, 3 veces al día. Externo: compresas o cataplasma de hojas cocidas.",
          precauciones: "Muy segura. Puede retrasar la absorción de otros medicamentos tomados a la vez: sepáralos 1 hora.",
          confusion: "Poco riesgo; las hojas tiernas además se comen.",
        }),
      },
      {
        id: "p-ortiga",
        titulo: "Ortiga",
        html: planta({
          cientifico: "Urtica dioica (ortiga mayor), U. urens (ortiga menor)",
          familia: "Urticáceas",
          reconocer: "Tallos cuadrados y hojas opuestas dentadas cubiertas de pelos que <strong>pican</strong> al tocarlos. Flores verdosas colgantes poco vistosas.",
          donde: "Suelos ricos en nitrógeno: cerca de corrales, ruinas, huertas, ríos.",
          usos: "Alimento muy nutritivo (hierro, calcio, proteína). Tradicionalmente diurética y para dolores articulares.",
          evidencia: "Uso tradicional reconocido por la EMA como coadyuvante para aumentar la orina y para dolores articulares leves.",
          prepara: "Como alimento: puntas tiernas siempre cocidas o escaldadas. Infusión: 2–4 g de hoja seca por taza, 3 veces al día.",
          precauciones: "Recoger con guantes. Si tomas diuréticos, medicación para la tensión o tienes problemas cardíacos o renales, consulta. Al picar: no frotes; lava con agua y jabón, y una hoja de llantén o de malva calma.",
          confusion: "Con lamios (ortigas muertas, que no pican): comestibles también.",
        }),
      },
      {
        id: "p-hinojo",
        titulo: "Hinojo",
        html: planta({
          cientifico: "Foeniculum vulgare",
          familia: "Apiáceas (umbelíferas)",
          reconocer: "Planta de 1–2 m, tallos lisos verde azulado <strong>sin manchas</strong>, hojas divididas en filamentos finísimos como pelos. Flores amarillas en paraguas (umbelas). Olor intenso a anís en toda la planta.",
          donde: "Cunetas, solares y bordes de caminos en todo el sur. Muy frecuente.",
          usos: "Semillas: gases, digestiones pesadas, cólicos leves.",
          evidencia: "Uso tradicional reconocido por la EMA para molestias digestivas leves con espasmos y gases.",
          prepara: "Infusión de 1–2 g de semillas machacadas por taza, 10 min, después de las comidas. Puedes usar las semillas de hinojo de la despensa.",
          precauciones: "La EMA no recomienda su uso en menores de 4 años ni en embarazo/lactancia (contiene estragol).",
          confusion: "<strong>Peligro grave</strong>: pertenece a la misma familia que la <strong>cicuta</strong> (<em>Conium maculatum</em>, tallo con manchas púrpura y olor desagradable) y el <strong>nabo del diablo</strong> (<em>Oenanthe crocata</em>, de zonas húmedas, flores blancas, raíz en tubérculos). Ambas son mortales. El hinojo silvestre tiene flores amarillas y huele a anís, pero si tienes la menor duda, no lo recojas y usa semillas compradas.",
        }),
      },
      {
        id: "p-sauco",
        titulo: "Saúco",
        html: planta({
          cientifico: "Sambucus nigra",
          familia: "Adoxáceas",
          reconocer: "Arbusto o arbolito <strong>leñoso</strong> de 2–6 m, corteza agrietada, ramas con médula blanca esponjosa. Hojas compuestas de 5–7 folíolos dentados. Flores blancas diminutas en grandes ramilletes planos (primavera), olor dulce. Bayas negras en racimos colgantes (finales de verano).",
          donde: "Riberas, setos, zonas húmedas de montaña. Menos frecuente en las zonas secas.",
          usos: "Flores: resfriado y fiebre al principio (favorece la sudoración).",
          evidencia: "Uso tradicional reconocido por la EMA para los primeros síntomas del resfriado común.",
          prepara: "Infusión de 2–5 g de flores secas por taza, caliente, hasta 3 veces al día.",
          precauciones: "Hojas, tallos, corteza, raíces, semillas y <strong>bayas crudas o verdes son tóxicas</strong> (náuseas, vómitos, diarrea). Las bayas solo maduras y cocinadas (mermelada, jarabe), sin tallos.",
          confusion: "Con el <strong>yezgo</strong> (<em>Sambucus ebulus</em>), muy parecido pero herbáceo (no leñoso, muere en invierno), con flores de olor desagradable y bayas erguidas. Es tóxico.",
        }),
      },
      {
        id: "p-sauce",
        titulo: "Sauce (corteza)",
        html: planta({
          cientifico: "Salix alba, S. purpurea, S. fragilis y otros",
          familia: "Salicáceas",
          reconocer: "Árboles o arbustos de ribera, hojas largas y estrechas, a menudo plateadas por debajo. Ramas flexibles. Amentos (candelillas) en primavera.",
          donde: "Orillas de ríos y arroyos.",
          usos: "Dolor leve (lumbar, de cabeza, articular), fiebre, a la manera de una aspirina suave y lenta.",
          evidencia: "La EMA reconoce el uso bien establecido del extracto de corteza para el dolor lumbar leve y el uso tradicional para fiebre y dolor leve. Contiene salicina, precursora natural del ácido acetilsalicílico, de efecto más lento y suave.",
          prepara: "Raspa corteza de ramas jóvenes (2–3 años) en primavera y sécala. Decocción: 2–3 g de corteza en una taza de agua, hervir 10 min, 2–3 veces al día. Muy amarga. No descortezar el árbol en anillo (lo mata).",
          precauciones: "No la tomes si eres alérgico a la aspirina, tienes úlcera, asma por aspirina, problemas de coagulación o tomas anticoagulantes. No en menores de 18 años, embarazo ni lactancia.",
          confusion: "Con álamos (también salicáceas, de hoja más ancha): poco peligroso.",
        }),
      },
      {
        id: "p-ajo",
        titulo: "Ajo",
        html: planta({
          cientifico: "Allium sativum",
          familia: "Amarilidáceas",
          reconocer: "El de la cocina. Si lo cultivas: hojas planas y estrechas, cabeza de dientes bajo tierra.",
          donde: "Despensa y huerto: se planta un diente en otoño y se cosecha a principios de verano.",
          usos: "Tradicionalmente contra infecciones, catarros, parásitos intestinales, para la tensión y el colesterol.",
          evidencia: "En el laboratorio la alicina (del ajo crudo machacado) es antimicrobiana, pero no hay pruebas de que trate infecciones en personas como un antibiótico. Hay efectos modestos sobre tensión arterial y colesterol.",
          prepara: "Crudo, machacado y dejado reposar 10 minutos antes de comer (se forma más alicina). 1–2 dientes al día con comida.",
          precauciones: "<strong>No lo pongas crudo sobre la piel</strong> ni lo dejes en heridas: provoca quemaduras químicas, sobre todo en niños. Interacciona con anticoagulantes. Ajo en aceite fuera de la nevera: riesgo de botulismo.",
          confusion: "Silvestres: ajos de monte comestibles, pero confundibles con plantas bulbosas tóxicas (narcisos, cólquicos). Usa el cultivado.",
        }),
      },
      {
        id: "p-lavanda",
        titulo: "Lavanda, espliego y cantueso",
        html: planta({
          cientifico: "Lavandula angustifolia; silvestres: L. latifolia (espliego), L. stoechas (cantueso)",
          familia: "Lamiáceas",
          reconocer: "Matas aromáticas de hojas estrechas grisáceas. Flores azul-violeta en espigas. El cantueso tiene un «penacho» de brácteas moradas en la punta de la espiga.",
          donde: "Matorral mediterráneo; el cantueso es muy común en suelos ácidos de Sierra Morena. Florecen en primavera-verano.",
          usos: "Nerviosismo leve, dificultad para dormir. Externo: picaduras, pequeñas quemaduras, repelente de polillas.",
          evidencia: "Uso tradicional reconocido por la EMA (flor de <em>L. angustifolia</em>) para el estrés leve y para ayudar a dormir.",
          prepara: "Infusión: 1–2 cucharaditas de flores secas por taza antes de dormir. Saquitos de flores secas bajo la almohada.",
          precauciones: "El aceite esencial no se ingiere y debe diluirse en aceite vegetal para usarlo en la piel. El de espliego y cantueso es más alcanforado: evitar en niños pequeños.",
          confusion: "Poco riesgo.",
        }),
      },
      {
        id: "p-valeriana",
        titulo: "Valeriana, tila y melisa (nervios y sueño)",
        html: `
${planta({
  cientifico: "Valeriana officinalis",
  familia: "Caprifoliáceas",
  reconocer: "Hierba de hasta 1,5 m, hojas divididas en folíolos, flores blanco-rosadas en ramilletes. La raíz huele fuerte y desagradable (a calcetín sucio) al secarse.",
  donde: "Zonas húmedas de montaña; más fácil comprarla o cultivarla.",
  usos: "Insomnio leve, nerviosismo.",
  evidencia: "La EMA reconoce el <strong>uso bien establecido</strong> del extracto de raíz para el insomnio leve y la tensión nerviosa: de las pocas con ensayos clínicos.",
  prepara: "Decocción o infusión de 2–3 g de raíz seca por taza, 30–60 min antes de dormir. Efecto pleno a las 2–4 semanas.",
  precauciones: "Produce somnolencia: no conducir ni manejar herramientas peligrosas. No combinar con alcohol ni con sedantes. No en menores de 12 años ni en embarazo.",
  confusion: "Con otras valerianas y umbelíferas de flores blancas: cómprala o cultívala.",
})}
<h3>Tila (<em>Tilia</em>)</h3>
<p>Flores y brácteas de los tilos de parques y calles (verano). Infusión de 1,5 g por taza para nervios leves y resfriados. Muy segura.</p>
<h3>Melisa o toronjil (<em>Melissa officinalis</em>)</h3>
<p>Parecida a la menta pero con olor a limón. Fácil de cultivar. Infusión de 1,5–4,5 g de hojas para nervios, sueño y digestiones nerviosas (uso tradicional EMA). Segura.</p>
`,
      },
      {
        id: "p-eucalipto",
        titulo: "Eucalipto",
        html: planta({
          cientifico: "Eucalyptus globulus",
          familia: "Mirtáceas",
          reconocer: "Árbol alto de corteza que se desprende en tiras. Hojas jóvenes redondeadas y azuladas; adultas largas en forma de hoz, colgantes. Olor balsámico fuerte.",
          donde: "Plantaciones en Huelva y otros puntos de Andalucía.",
          usos: "Congestión nasal y tos de catarros: en vahos.",
          evidencia: "Uso tradicional reconocido por la EMA para la tos del resfriado (hoja y aceite, inhalado o en uso externo).",
          prepara: "Vahos: un puñado de hojas troceadas en una olla de agua recién hervida; inhalar el vapor con una toalla sobre la cabeza unos minutos, con los ojos cerrados.",
          precauciones: "El aceite esencial <strong>ingerido es tóxico</strong> (convulsiones), incluso en pequeñas cantidades en niños. No apliques aceite de eucalipto ni bálsamos con eucalipto en la cara de bebés y niños pequeños. Cuidado con el agua hirviendo en vahos con niños.",
          confusion: "Poco riesgo.",
        }),
      },
      {
        id: "toxicas",
        titulo: "Plantas tóxicas que debes saber reconocer",
        html: `
${peligro("Estas plantas son comunes en España y han causado muertes o intoxicaciones graves, muchas veces por confusión con plantas comestibles o medicinales. Enséñaselas también a los niños: «se mira, no se toca, no se come».")}
${tabla(["Planta", "Cómo es", "Por qué es peligrosa"], [
  ["<strong>Adelfa</strong> (<em>Nerium oleander</em>)", "Arbusto de jardines, medianas de autovía y ramblas andaluzas. Hojas largas, duras, coriáceas, en grupos de 3. Flores rosas, blancas o rojas.", "Toda la planta es muy tóxica para el corazón. No usar sus ramas para asar carne ni quemarla (humo tóxico). No beber agua donde haya hojas en remojo."],
  ["<strong>Cicuta</strong> (<em>Conium maculatum</em>)", "Umbelífera alta (hasta 2 m), <strong>tallo con manchas púrpura</strong>, flores blancas en paraguas, olor desagradable (a ratón) al frotarla.", "Mortal: parálisis respiratoria. Confundible con perejil, zanahoria silvestre, hinojo."],
  ["<strong>Nabo del diablo</strong> (<em>Oenanthe crocata</em>)", "Umbelífera de zonas encharcadas, flores blancas, raíz en varios tubérculos blancos que sueltan un jugo amarillento.", "Una de las plantas más venenosas de Europa: convulsiones y muerte. Muertes recientes en Galicia y Portugal por confundir la raíz con un nabo o chirivía."],
  ["<strong>Dedalera</strong> (<em>Digitalis</em>)", "Flores en tubo (dedal) colgando a un lado de una espiga alta, rosa-púrpura o amarillenta. Roseta de hojas peludas.", "Tóxica para el corazón. La roseta se confunde con borraja o consuelda."],
  ["<strong>Mandrágora</strong> (<em>Mandragora autumnalis</em>)", "Roseta de hojas grandes, arrugadas, pegadas al suelo; flores violetas en el centro en otoño-invierno; frutos amarillos.", "Muy tóxica (alucinaciones, coma). Ha habido intoxicaciones en Europa por confundirla con <strong>borraja</strong> o acelga."],
  ["<strong>Estramonio</strong> (<em>Datura stramonium</em>)", "Hierba de solares y cultivos, flores en trompeta blancas, fruto espinoso como una castaña.", "Delirio, taquicardia, muerte. Semillas muy tóxicas."],
  ["<strong>Ricino</strong> (<em>Ricinus communis</em>)", "Arbusto grande de hojas palmeadas (como una mano), a menudo rojizas; frutos espinosos con semillas jaspeadas brillantes. Común en ramblas y cauces.", "Las semillas contienen ricina: unas pocas masticadas pueden matar a un niño."],
  ["<strong>Tejo</strong> (<em>Taxus baccata</em>)", "Árbol de hojas planas en aguja; bolitas rojas carnosas con una semilla.", "Hojas y semilla muy tóxicas para el corazón (la pulpa roja no, pero la semilla sí)."],
  ["<strong>Belladona</strong> y <strong>acónito</strong>", "Plantas de montaña. Belladona: bayas negras brillantes. Acónito: flores azul-violeta en forma de casco.", "Mortales en pequeñas cantidades."],
  ["<strong>Aro</strong> (<em>Arum</em>)", "Hojas en punta de flecha en sitios húmedos; espiga de bayas rojas brillantes.", "Quemazón e hinchazón de boca y garganta. Atractivas para niños."],
  ["<strong>Hiedra</strong> (<em>Hedera helix</em>)", "Trepadora de hojas lobuladas; bayas negras.", "Bayas tóxicas."],
  ["<strong>Poleo</strong> (aceite esencial) y <strong>ruda</strong>", "Plantas aromáticas tradicionales.", "El aceite de poleo es muy tóxico para el hígado y ha causado muertes; ambas son abortivas. La ruda además quema la piel con el sol."],
])}
<h3>Setas</h3>
<p>La <strong>oronja verde</strong> (<em>Amanita phalloides</em>) causa la mayoría de las muertes por setas en España: los síntomas aparecen 6–24 horas después, cuando el hígado ya está dañado. No existe ningún truco casero (plata, ajo, cebolla, que lo coman los animales) para saber si una seta es comestible.</p>
<p><strong>En caso de ingestión</strong>: Servicio de Información Toxicológica <strong>91 562 04 20</strong> o 112. Lleva un trozo de la planta o seta.</p>
${fuente("Ministerio de Sanidad, «Plantas tóxicas»; Instituto Nacional de Toxicología y Ciencias Forenses.")}
`,
      },
    ],
  });
})();

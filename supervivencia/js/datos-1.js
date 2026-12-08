// Secciones: Lo primero · Apagón · Kit y reservas
(function () {
  const { aviso, peligro, nota, fuente, lista, pasos, check, tabla, fig } = window.H;

  SECCIONES.push({
    id: "primero",
    titulo: "Lo primero",
    icono: "🧭",
    color: "#c0392b",
    resumen: "Prioridades, primeros minutos, plan familiar y cómo mantener la cabeza fría.",
    articulos: [
      {
        id: "prioridades",
        titulo: "Prioridades: la regla de los tres",
        html: `
<p>En cualquier emergencia, la tentación es correr a por comida. Es un error frecuente. El orden de lo que te mata antes es otro:</p>
${fig("regla3", "Orden aproximado de prioridades. Los plazos varían mucho según el clima, la edad y la salud.")}
${pasos([
  "<strong>Seguridad inmediata y aire</strong>: aléjate del peligro (fuego, humo, gas, derrumbe, agua que sube). El monóxido de carbono de braseros, generadores o barbacoas en interior mata en minutos y sin olor.",
  "<strong>Temperatura corporal (abrigo)</strong>: la hipotermia o el golpe de calor matan en horas. Ropa seca, refugio, sombra.",
  "<strong>Agua</strong>: sin beber, una persona se deteriora en 1–2 días y puede morir en unos 3, antes con calor.",
  "<strong>Comida</strong>: un adulto sano aguanta semanas sin comer, aunque cada día rinda menos. No es la prioridad de los primeros días.",
])}
<p>Por encima de todo esto está la <strong>información y la cabeza fría</strong>: saber qué ocurre (radio) y no tomar decisiones por pánico.</p>
${nota("Repasa esta lista cuando tengas dudas sobre qué hacer primero. Casi siempre la respuesta es: protégete, abrígate, bebe, y luego come.")}
`,
      },
      {
        id: "primeros-minutos",
        titulo: "Los primeros 10 minutos de un apagón",
        html: `
<p>El apagón general del 28 de abril de 2025 en España y Portugal mostró lo que falla primero: semáforos, ascensores, pagos con tarjeta, trenes, y en pocas horas la cobertura móvil en muchas zonas. Lista para marcar:</p>
${check([
  "Comprueba si el corte es solo tuyo (mira si hay luz en la calle o en casa de vecinos). Si solo es tu casa, revisa el cuadro eléctrico (los «plomos»).",
  "Coge la linterna (no velas, si puedes evitarlo) y la radio de pilas. Sintoniza una emisora pública (en España, RNE).",
  "Desenchufa aparatos sensibles (ordenador, TV, electrodomésticos) para protegerlos del pico al volver la luz. Deja una lámpara encendida para saber cuándo vuelve.",
  "No abras el frigorífico ni el congelador.",
  "Pon el móvil en ahorro de energía; baja el brillo; cierra aplicaciones. Usa SMS o mensajes cortos en lugar de llamadas.",
  "Llena botellas, ollas y la bañera con agua mientras siga saliendo por el grifo (en edificios con bomba, el agua se corta pronto).",
  "Localiza a tu familia según el plan acordado (punto de encuentro, quién recoge a los niños).",
  "Si alguien depende de un aparato eléctrico (oxígeno, respirador), activa ya su plan alternativo.",
  "Si hay personas mayores o solas en tu edificio, llama a su puerta.",
])}
${aviso("No llames al 112 para preguntar si hay luz: colapsas la línea. Úsalo solo para emergencias reales.")}
`,
      },
      {
        id: "plan-familiar",
        titulo: "Plan familiar de emergencia",
        html: `
<p>Protección Civil recomienda que cada hogar tenga un plan escrito. Hazlo en papel: en un apagón el móvil se apaga y la nube no existe.</p>
<h3>Qué debe incluir</h3>
${check([
  "Teléfonos importantes escritos a mano: familia, colegio, trabajo, médico, vecinos de confianza. 112 para emergencias.",
  "Dos puntos de encuentro: uno cerca de casa (por ejemplo, un portal concreto) y otro fuera del barrio (casa de un familiar, una plaza).",
  "Un contacto fuera de tu localidad al que todos avisan («estoy bien, estoy en…»). Las llamadas a larga distancia a veces funcionan cuando las locales no.",
  "Quién recoge a los niños del colegio y qué pasa si no puede.",
  "Plano de la casa con la ubicación de: cuadro eléctrico, llave general del agua, llave del gas, linterna, radio, botiquín y kit.",
  "Necesidades especiales: medicación, alergias, movilidad, mascotas.",
  "Copia de documentos importantes (DNI, tarjeta sanitaria, recetas, seguros).",
])}
<h3>Practicadlo</h3>
<p>Un plan que nadie conoce no sirve. Una vez al año, haced una «noche sin luz»: cenad, jugad y dormid sin electricidad. Descubriréis lo que falta (pilas, abrelatas manual, mantas…).</p>
${nota("Con niños, el plan se vive como un juego de exploradores: cada uno tiene su linterna y una tarea. Reduce el miedo cuando llega la situación real.")}
${fuente("Dirección General de Protección Civil y Emergencias (Ministerio del Interior), modelo de plan familiar de emergencias, 2025.")}
`,
      },
      {
        id: "quedarse-irse",
        titulo: "¿Quedarse en casa o marcharse?",
        html: `
<p>En la gran mayoría de emergencias la recomendación oficial es el <strong>confinamiento</strong>: quedarse en casa o en el edificio donde estés. Tu casa tiene tus reservas, tu abrigo y tu cama. En la carretera eres más vulnerable.</p>
<h3>Quédate si…</h3>
${lista(["Las autoridades no piden evacuar.", "Tu casa es segura (sin daños estructurales, sin incendio, sin inundación).", "Tienes agua y comida para unos días."])}
<h3>Márchate si…</h3>
${lista([
  "Las autoridades ordenan evacuar (alertas ES-Alert al móvil, radio, megafonía, agentes).",
  "Hay incendio, fuga de gas, riesgo de derrumbe o el agua sube.",
  "No puedes mantener una temperatura segura y hay un lugar mejor accesible.",
])}
${aviso("En Andalucía las ramblas y cauces secos se llenan en minutos con lluvias intensas (DANA). Nunca cruces una zona inundada a pie o en coche: 30 cm de agua en movimiento pueden arrastrar un coche.")}
<p>Si te vas: deja una nota visible para tu familia con fecha, hora y destino; cierra agua, gas y luz; lleva la mochila de evacuación.</p>
`,
      },
      {
        id: "cabeza-fria",
        titulo: "Cabeza fría: método PARA y manejo del miedo",
        html: `
<p>En situaciones de crisis la mayoría de los errores graves vienen del pánico, no de la falta de material. Usa el método <strong>PARA</strong> (adaptación del STOP de los manuales de supervivencia):</p>
${pasos([
  "<strong>P</strong>árate: no hagas nada durante un minuto. Respira despacio (inspira 4 segundos, retén 4, suelta 4, espera 4).",
  "<strong>A</strong>naliza: ¿qué ha pasado?, ¿hay peligro inmediato?, ¿quién está conmigo y cómo está?",
  "<strong>R</strong>econoce lo que tienes: material, agua, comida, personas, habilidades.",
  "<strong>A</strong>ctúa con un plan: decide la siguiente acción concreta, no todo el futuro.",
])}
<h3>Con niños</h3>
${lista([
  "Explícales lo que pasa con palabras sencillas y verdaderas, sin detalles que asusten.",
  "Mantén rutinas: horas de comida, de juego, de dormir. La rutina da seguridad.",
  "Dales tareas pequeñas y útiles (encargado de las linternas, de contar las botellas de agua).",
  "Ten juegos sin pantallas: cartas, dominó, cuentos, papel y lápices.",
  "Vigila señales de estrés: pesadillas, irritabilidad, volver a mojar la cama. Son normales; responde con calma y cercanía.",
])}
<h3>Para los adultos</h3>
<p>Duerme siempre que puedas, come aunque no tengas hambre, y reparte turnos. El agotamiento lleva a malas decisiones. Hablar con otros y ayudar a vecinos reduce la ansiedad.</p>
`,
      },
    ],
  });

  SECCIONES.push({
    id: "apagon",
    titulo: "Apagón",
    icono: "🔦",
    color: "#2c3e50",
    resumen: "Qué falla sin luz, el frigorífico, iluminación segura, comunicación y personas dependientes.",
    articulos: [
      {
        id: "que-falla",
        titulo: "Qué deja de funcionar sin electricidad",
        html: `
<p>Saber lo que va a fallar te permite adelantarte:</p>
${tabla(["Servicio", "Qué suele pasar", "Qué hacer antes"], [
  ["Agua del grifo", "En pisos altos o edificios con bomba, se corta en minutos u horas. La red municipal aguanta más, pero también depende de bombeos.", "Tener agua almacenada; llenar recipientes nada más irse la luz."],
  ["Móvil e internet", "El router se apaga al momento. Las antenas tienen baterías para unas horas; luego la cobertura cae o se satura.", "Radio de pilas; powerbank cargado; plan familiar en papel."],
  ["Pagos", "Datáfonos y cajeros no funcionan.", "Algo de efectivo en billetes pequeños y monedas."],
  ["Gasolineras", "Los surtidores son eléctricos.", "No dejar bajar el depósito del coche de la mitad."],
  ["Ascensores", "Se paran; puede haber gente atrapada.", "Usar escaleras si el suministro es inestable."],
  ["Cocina", "Placas de inducción, vitrocerámica y horno no funcionan.", "Camping gas para uso con ventilación, o cocina de exterior."],
  ["Calefacción y aire", "Casi todas necesitan electricidad, incluso las de gas (bomba, encendido).", "Mantas, sacos, ropa de abrigo; saber refrescar la casa sin aire."],
  ["Frigorífico", "Unas 4 horas de frío si no se abre.", "Botellas de agua congeladas en el congelador."],
  ["Puertas y garajes", "Portones eléctricos bloqueados.", "Conocer el desbloqueo manual."],
])}
`,
      },
      {
        id: "frigorifico",
        titulo: "Frigorífico y congelador: cuánto aguantan",
        html: `
<p>Los organismos de seguridad alimentaria de EE. UU. (USDA, CDC, FoodSafety.gov) dan estas cifras, coincidentes en todas sus guías:</p>
${tabla(["Aparato (puerta cerrada)", "Mantiene el frío"], [
  ["Frigorífico", "≈ 4 horas"],
  ["Congelador lleno", "≈ 48 horas"],
  ["Congelador medio lleno", "≈ 24 horas"],
])}
<h3>Cómo alargarlo</h3>
${lista([
  "No abras. Cada apertura pierde mucho frío. Decide antes qué vas a sacar y hazlo de una vez.",
  "Un congelador lleno conserva mejor: rellena huecos con botellas de agua (no llenas del todo, se expanden).",
  "Si el corte va a ser largo, pasa al congelador lo que más se estropea (carne, pescado) y usa hielo del congelador en el frigorífico.",
  "Tapa el aparato con mantas o edredones (sin bloquear la rejilla del motor si hay luz intermitente).",
  "Un termómetro barato dentro del frigorífico te dice la verdad: por encima de 4 °C empieza el problema.",
])}
<h3>Qué tirar</h3>
${lista([
  "Tras más de 4 horas sin luz: carne, pescado, huevos, leche, fiambre, sobras y salsas que hayan estado en el frigorífico.",
  "Comida congelada que aún tiene cristales de hielo o está a 4 °C o menos se puede volver a congelar o cocinar.",
  "Aguantan bien sin frío: frutas y verduras enteras, quesos curados, mantequilla, mermeladas, encurtidos, pan.",
])}
${peligro("Nunca pruebes un alimento para saber si está bueno. Muchas bacterias peligrosas no cambian el olor ni el sabor. «Ante la duda, tíralo».")}
<p><strong>Orden para comer en un apagón largo:</strong> primero lo del frigorífico, luego lo del congelador, y por último la despensa.</p>
${fuente("CDC, «Keep Food Safe After a Disaster or Emergency»; USDA FSIS, «Keep Your Food Safe During Emergencies».")}
`,
      },
      {
        id: "iluminacion",
        titulo: "Iluminación segura",
        html: `
<h3>De mejor a peor</h3>
${pasos([
  "<strong>Linterna frontal LED</strong>: deja las manos libres; una pila AAA dura muchas horas. Ideal una por persona.",
  "<strong>Farol LED de camping</strong>: ilumina una habitación entera. Truco: una linterna apuntando hacia una botella de agua o un bidón translúcido reparte la luz como una lámpara.",
  "<strong>Luces solares de jardín</strong>: se cargan de día fuera y de noche dan luz suave dentro. Baratas y útiles.",
  "<strong>Linternas de dinamo</strong>: no necesitan pilas; dan poca luz pero siempre funcionan.",
  "<strong>Velas y lámparas de aceite</strong>: último recurso por el riesgo de incendio.",
])}
${fig("lampara", "Lámpara de aceite casera: arde despacio y con poco humo con aceite de oliva.")}
<h3>Lámpara de aceite de oliva</h3>
${pasos([
  "Tarro de cristal ancho y estable, con 2–3 cm de aceite (de oliva, de girasol o usado y colado).",
  "Mecha de algodón 100 % (cordón, tira de camiseta, mecha de vela).",
  "Sujeta la mecha con un alambre doblado que apoye en el borde del tarro, o atravesando un trozo de corcho que flote, de modo que asome solo 2–5 mm por encima del aceite.",
  "Enciende la punta. Si humea, recorta la mecha.",
])}
<p>El aceite de oliva no se inflama con facilidad si se vuelca (a diferencia de la parafina o la gasolina), por eso es de lo más seguro dentro de lo inseguro.</p>
${peligro("Nunca uses gasolina, alcohol ni disolventes en lámparas caseras. Nunca dejes una llama sin vigilancia ni cerca de niños, cortinas o camas. Ten un cubo de agua o arena cerca.")}
`,
      },
      {
        id: "comunicacion-apagon",
        titulo: "Informarse y comunicarse",
        html: `
<h3>La radio es la clave</h3>
<p>En un apagón general la radio es el canal que más tiempo sigue funcionando: las emisoras tienen generadores. Ten una radio de pilas o de dinamo/solar con FM y onda media (AM). La onda media llega más lejos, sobre todo de noche.</p>
${check([
  "Radio con pilas de repuesto (o de manivela/solar).",
  "Lista escrita de frecuencias de emisoras públicas y locales de tu zona (búscalas hoy y apúntalas).",
  "Pilas guardadas fuera del aparato para que no se sulfaten.",
])}
<h3>El móvil</h3>
${lista([
  "Modo ahorro de batería, brillo al mínimo, modo avión cuando no lo uses. Enciéndelo a horas fijas para mirar mensajes.",
  "Los SMS y mensajes de texto consumen menos red y entran mejor que las llamadas cuando hay saturación.",
  "El 112 funciona desde cualquier móvil con cualquier red disponible, aunque no sea la de tu compañía, y sin saldo.",
  "Las alertas ES-Alert llegan al móvil si hay cobertura: no las desactives.",
  "Descarga hoy mapas sin conexión de tu zona.",
])}
<h3>Walkie-talkies</h3>
<p>Los walkies <strong>PMR446</strong> son de uso libre en toda la UE, sin licencia. Su alcance real es de 0,5–3 km en ciudad y algo más en campo abierto. Útiles para coordinar la familia o el bloque. Acordad un canal y un horario de escucha.</p>
${nota("Desconfía de rumores. En el apagón de 2025 circularon bulos sobre ciberataques y otras causas. Contrasta con fuentes oficiales antes de actuar o difundir.")}
`,
      },
      {
        id: "dependientes",
        titulo: "Personas dependientes, medicación y mascotas",
        html: `
<h3>Aparatos médicos eléctricos</h3>
${lista([
  "Si en casa hay un concentrador de oxígeno, respirador, aspirador de secreciones o similar, habla con el médico y la empresa suministradora sobre un plan de respaldo (botellas de oxígeno, batería externa).",
  "Puedes comunicar a tu compañía eléctrica que en la vivienda hay un equipo médico vital: algunas registran estos suministros como esenciales.",
  "Ten anotada la dirección del centro de salud y del hospital más cercanos y cómo llegar sin GPS.",
])}
<h3>Medicamentos que necesitan frío</h3>
<p>La <strong>insulina en uso</strong> suele aguantar unas 4 semanas a temperatura ambiente (por debajo de 25–30 °C según el producto): lee el prospecto de la tuya. La de reserva debe ir a un sitio fresco; si hace mucho calor, usa una nevera de barro (ver «Conservación») o una bolsa isotérmica, sin que toque directamente el hielo. No la congeles.</p>
<h3>Reserva de medicación</h3>
<p>Intenta tener siempre medicación crónica para al menos una o dos semanas extra. Pide consejo a tu médico de familia o farmacéutico.</p>
<h3>Mascotas</h3>
${check(["Pienso y agua para una semana", "Transportín y correa", "Cartilla y chip registrados", "Medicación del animal"])}
`,
      },
    ],
  });

  SECCIONES.push({
    id: "kit",
    titulo: "Kit y reservas",
    icono: "🎒",
    color: "#8e44ad",
    resumen: "Kit de 72 horas, mochila de evacuación, despensa, botiquín y documentos.",
    articulos: [
      {
        id: "kit-72",
        titulo: "Kit de emergencia para 72 horas",
        html: `
<p>La Estrategia de la Unión de la Preparación de la UE (marzo de 2025) fija como objetivo que los hogares puedan ser autosuficientes al menos <strong>72 horas</strong>. Cada país concreta el contenido; Protección Civil de España lo incluye en su modelo de plan familiar y Protección Civil de Cataluña da cantidades. Esta lista combina ambas:</p>
<h3>Básico por persona</h3>
${check([
  "Agua: mínimo 1,5 L por persona y día solo para beber (recomendable 3–4 L contando cocina e higiene). Para 3 días y 4 personas: de 18 a 48 L.",
  "Comida que no necesite frío ni cocinar: latas con abrefácil, frutos secos, galletas, barritas, tostadas, conservas de pescado, legumbre cocida, leche UHT.",
  "Abrelatas manual (aunque las latas lo tengan).",
  "Radio de pilas o de dinamo + pilas de repuesto.",
  "Linterna (mejor frontal) + pilas.",
  "Powerbank cargado y cables.",
  "Botiquín y medicación personal para varios días.",
  "Efectivo en billetes pequeños.",
  "Copia de documentos (DNI, tarjeta sanitaria, recetas) en bolsa estanca.",
  "Mechero y cerillas.",
  "Navaja multiusos.",
  "Mantas o saco; manta térmica de emergencia.",
  "Ropa de abrigo y calzado cómodo.",
  "Silbato (para pedir ayuda: 3 pitidos).",
  "Higiene: papel, toallitas, gel hidroalcohólico, bolsas de basura, compresas o tampones.",
  "Mascarillas FFP2.",
  "Cinta americana, cuerda.",
  "Llaves de repuesto de casa y coche.",
  "Si hay bebés: pañales, leche de fórmula y biberones. Si hay mascotas: su comida y agua.",
])}
${nota("No hace falta comprar un «kit de supervivencia» cerrado. Protección Civil advierte contra la publicidad basada en el miedo: casi todo ya lo tienes en casa, solo hay que reunirlo en un sitio.")}
${fuente("Comisión Europea, Preparedness Union Strategy (2025); Protección Civil (Ministerio del Interior), plan familiar de emergencias (2025); Protecció Civil de Catalunya.")}
`,
      },
      {
        id: "mochila",
        titulo: "Mochila de evacuación",
        html: `
<p>Es una versión ligera del kit para salir de casa en minutos. Una por persona adulta, junto a la puerta o en el coche. Peso orientativo: no más del 20 % de tu peso corporal.</p>
${check([
  "2 L de agua y una botella con filtro o pastillas potabilizadoras.",
  "Comida para 1–2 días (barritas, frutos secos, latas pequeñas).",
  "Copia de documentos, efectivo y una lista de teléfonos en papel.",
  "Medicación personal y gafas de repuesto.",
  "Linterna frontal, pilas, powerbank.",
  "Ropa de cambio, ropa interior, chubasquero, gorro.",
  "Manta térmica y una lona o poncho.",
  "Botiquín pequeño.",
  "Navaja, mechero, cuerda, cinta americana.",
  "Mapa en papel de tu zona y brújula.",
  "Higiene básica y mascarilla.",
  "Para niños: un muñeco o juego pequeño, algo dulce, una tarjeta con su nombre y tu teléfono en el bolsillo.",
])}
${aviso("Revisa la mochila dos veces al año (por ejemplo, en los cambios de hora): caducidades, tallas de ropa de los niños, pilas.")}
`,
      },
      {
        id: "despensa",
        titulo: "Despensa para dos semanas",
        html: `
<p>Más allá de las 72 horas, una despensa de 2 semanas da mucha tranquilidad. La clave es la <strong>rotación</strong>: compra lo que normalmente comes y consume lo más antiguo primero (lo nuevo, detrás).</p>
<h3>Qué guardar</h3>
${tabla(["Grupo", "Ejemplos", "Duración típica"], [
  ["Cereales", "Arroz, pasta, harina, copos de avena, pan tostado, galletas", "1–2 años (arroz blanco y pasta, más)"],
  ["Legumbres", "Lentejas, garbanzos y alubias secas o en bote", "Secas: años (tardan más en cocerse cuanto más viejas). Bote: 2–4 años"],
  ["Proteína", "Latas de atún, sardinas, caballa, mejillones; carne en conserva", "2–5 años"],
  ["Grasas", "Aceite de oliva, frutos secos, mantequilla de cacahuete", "Aceite: 1–2 años en oscuridad"],
  ["Lácteos", "Leche UHT o en polvo, queso curado", "UHT: meses. Polvo: 1–2 años"],
  ["Fruta y verdura", "Conservas de tomate, verdura y fruta; fruta seca (pasas, orejones, higos)", "1–3 años"],
  ["Energía rápida", "Azúcar, miel, chocolate, mermelada", "La miel y el azúcar no caducan"],
  ["Otros", "Sal, especias, café, té, cacao, caldos", "Largo"],
])}
<h3>Cuánto</h3>
<p>Como referencia, un adulto necesita unas 2.000 kcal diarias (algo más con frío o trabajo físico, menos en niños pequeños). Mira las calorías en las etiquetas y usa la calculadora de «Herramientas».</p>
${nota("Prioriza alimentos que se comen sin cocinar o que se cuecen rápido (pasta fina, cuscús, copos de avena, legumbre en bote). Cocinar legumbre seca gasta mucho combustible y agua.")}
`,
      },
      {
        id: "botiquin",
        titulo: "Botiquín de emergencia",
        html: `
${check([
  "Guantes desechables",
  "Gasas estériles y compresas grandes",
  "Vendas elásticas y de gasa de varios anchos",
  "Esparadrapo y tiras de aproximación (puntos de papel)",
  "Apósitos (tiritas) variados",
  "Suero fisiológico en monodosis (lavar heridas y ojos)",
  "Antiséptico: povidona yodada o clorhexidina",
  "Tijeras de punta roma y pinzas",
  "Termómetro",
  "Manta térmica",
  "Torniquete comercial (y aprender a usarlo)",
  "Analgésicos/antitérmicos: paracetamol, ibuprofeno",
  "Antihistamínico (alergias, picaduras)",
  "Antidiarreico y sales de rehidratación oral (sobres)",
  "Crema para quemaduras y protector solar",
  "Medicación crónica de cada miembro de la familia",
  "Mascarillas",
  "Un manual de primeros auxilios en papel",
])}
${aviso("Consulta con tu farmacéutico o médico qué medicamentos son adecuados para cada miembro de la familia, especialmente niños, embarazadas y personas con enfermedades crónicas. Revisa caducidades cada 6 meses.")}
`,
      },
      {
        id: "documentos",
        titulo: "Documentos, dinero y llaves",
        html: `
${check([
  "Fotocopias de DNI/pasaporte de todos, libro de familia, tarjeta sanitaria.",
  "Recetas e informes médicos importantes (alergias, enfermedades, grupo sanguíneo).",
  "Escrituras o contrato de alquiler, pólizas de seguros.",
  "Lista de teléfonos y direcciones en papel.",
  "Una memoria USB cifrada con copias escaneadas (complemento, no sustituto del papel).",
  "Efectivo: billetes pequeños y monedas para varios días de gastos básicos.",
  "Llaves de repuesto de casa y coche.",
])}
<p>Guárdalo todo en una bolsa con cierre hermético (o dos, una dentro de otra) para protegerlo del agua.</p>
`,
      },
    ],
  });
})();

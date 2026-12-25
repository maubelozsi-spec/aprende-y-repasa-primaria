// Vistas extra: «¿Qué hago ahora?» (pasos inmediatos) · Mi despensa (inventario con caducidades)
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("sv:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("sv:" + k, JSON.stringify(v)); } catch (e) {} },
  };

  // ===================== ¿Qué hago ahora? =====================
  // Pasos cortos para leer con prisa. Cada situación enlaza a sus fichas completas.
  const URG = [
    { id: "no-respira", icono: "❤️", titulo: "Alguien no respira o no responde", llamar: true, pasos: [
      "Comprueba que el sitio es seguro para ti.",
      "Háblale fuerte y sacúdele los hombros. Si no responde, abre la vía aérea (frente atrás, mentón arriba) y mira si respira normal durante 10 segundos.",
      "Llama al 112 (altavoz) o que llame otra persona. Si hay desfibrilador (DEA) cerca, que lo traigan.",
      "Si no respira normal: 30 compresiones en el centro del pecho, fuertes (5–6 cm) y rápidas (100–120 por minuto), y 2 ventilaciones si sabes hacerlas. Si no, solo compresiones sin parar.",
      "No pares hasta que llegue ayuda, la persona respire o no puedas más.",
      "Si respira pero no responde: posición lateral de seguridad y vigila que siga respirando.",
    ], fichas: ["rcp", "lateral", "pas"], herramienta: ["#/rcp", "❤️ Abrir el metrónomo de RCP"] },
    { id: "pecho", icono: "💔", titulo: "Dolor fuerte en el pecho", llamar: true, pasos: [
      "Llama al 112 ya: no esperes a ver si se pasa.",
      "Siéntale semiincorporado, en reposo, con la ropa aflojada. Que no camine.",
      "Aspirina masticada solo si el 112 lo indica (no si es alérgico, sangra o toma anticoagulantes).",
      "Si deja de responder y no respira normal: RCP y desfibrilador.",
    ], fichas: ["infarto", "rcp"], herramienta: ["#/rcp", "❤️ Metrónomo de RCP"] },
    { id: "ictus", icono: "🧠", titulo: "Boca torcida, brazo sin fuerza o habla rara (ictus)", llamar: true, pasos: [
      "Llama al 112 y di «posible ictus».",
      "Apunta la hora a la que empezó o la última vez que se le vio bien.",
      "Túmbale con la cabeza algo levantada; si vomita o pierde el conocimiento, de lado.",
      "Nada de comer, beber ni pastillas.",
    ], fichas: ["ictus", "lateral"] },
    { id: "convulsiones", icono: "⚡", titulo: "Convulsiones", pasos: [
      "Aparta objetos, protege la cabeza y mira la hora.",
      "No le sujetes ni le metas nada en la boca.",
      "Al acabar, ponle de lado y comprueba que respira.",
      "112 si dura más de 5 minutos, se repite, es la primera vez, se ha herido o no respira bien.",
    ], fichas: ["convulsiones", "lateral"] },
    { id: "anafilaxia", icono: "🐝", titulo: "Alergia grave: se le hincha la cara o se ahoga", llamar: true, pasos: [
      "Llama al 112 y di «anafilaxia».",
      "Si tiene autoinyector de adrenalina, úsalo ya en el muslo, por fuera.",
      "Si le cuesta respirar, sentado; si está mareado o pálido, tumbado con las piernas en alto.",
      "Si no responde y no respira normal: RCP.",
    ], fichas: ["anafilaxia", "mordeduras"] },
    { id: "calor", icono: "🥵", titulo: "Golpe de calor", llamar: true, pasos: [
      "Llévale a la sombra o a un sitio fresco y llama al 112 si está confuso, no suda o se desmaya.",
      "Enfríale rápido: quita ropa, moja todo el cuerpo con agua y abanica; paños fríos en cuello, axilas e ingles.",
      "Si está consciente y traga bien, que beba agua a sorbos.",
    ], fichas: ["calor", "ola-calor"] },
    { id: "frio", icono: "🥶", titulo: "Mucho frío, tiritona o confusión (hipotermia)", pasos: [
      "Llévale a resguardo del viento y la humedad. Quítale la ropa mojada.",
      "Abrígale entero, cabeza incluida, y aíslale del suelo. Calor en el tronco, no en brazos y piernas.",
      "Bebidas calientes y dulces solo si está consciente. Nada de alcohol.",
      "112 si está confuso, muy dormido o ha dejado de tiritar. Muévele con suavidad.",
    ], fichas: ["hipotermia", "frio-casa"] },
    { id: "gas", icono: "🔥", titulo: "Huele a gas", pasos: [
      "No toques interruptores, timbres ni enchufes. Nada de llamas.",
      "Abre ventanas y cierra la llave del gas.",
      "Sal de casa y avisa a los vecinos llamando a la puerta.",
      "Desde fuera, llama a urgencias de tu compañía de gas o al 112.",
    ], fichas: ["fuga-gas", "intoxicaciones"] },
    { id: "trafico", icono: "🚗", titulo: "Accidente de tráfico", llamar: true, pasos: [
      "Protege: luces de emergencia, chaleco y baliza V-16. Ponte tras el guardarraíl.",
      "Avisa al 112: carretera, kilómetro, sentido y número de heridos.",
      "No muevas a los heridos salvo peligro. No quites el casco a un motorista.",
      "Si alguien no respira: RCP. Si sangra mucho: presiona la herida.",
    ], fichas: ["accidente-trafico", "pas", "hemorragias"] },
    { id: "nieve", icono: "❄️", titulo: "Atrapado en el coche por la nieve", pasos: [
      "Quédate en el coche y llama al 112 con tu posición.",
      "Motor y calefacción 10 minutos cada hora, con una ventanilla algo abierta.",
      "Mantén el tubo de escape libre de nieve (riesgo de monóxido).",
      "Abrigaos juntos y deja algo visible para que os encuentren.",
    ], fichas: ["nevada-coche", "hipotermia"] },
    { id: "ascensor", icono: "🛗", titulo: "Atrapado en un ascensor", pasos: [
      "Calma: no se cae y hay aire de sobra.",
      "Pulsa la alarma y habla por el interfono.",
      "Si no responde, llama al 112 o a un vecino y di dónde estás.",
      "No abras las puertas ni intentes salir.",
    ], fichas: ["ascensor"] },
    { id: "confinarse", icono: "🏠", titulo: "Piden quedarse en casa (confinamiento)", pasos: [
      "Entra, cierra puertas y ventanas y apaga aire acondicionado y extractores.",
      "Ve a una habitación interior y tapa rendijas.",
      "No vayas a por los niños al colegio: allí también los protegen.",
      "Escucha la radio y los avisos oficiales.",
    ], fichas: ["confinamiento", "quimica"] },
    { id: "es-alert", icono: "📲", titulo: "Me ha llegado un ES-Alert", pasos: [
      "Léelo entero y haz lo que indica.",
      "No llames al 112 para preguntar.",
      "Infórmate por la radio y avisa a quien no lo haya visto.",
    ], fichas: ["es-alert", "avisos"] },
    { id: "sin-movil", icono: "📵", titulo: "No hay móvil ni internet y la familia está separada", pasos: [
      "Id al punto de encuentro acordado en el plan familiar.",
      "Los niños esperan en el colegio.",
      "Deja una nota en casa: dónde vas y a qué hora.",
      "Prueba SMS de vez en cuando y escucha la radio.",
    ], fichas: ["sin-movil", "plan-familiar"], herramienta: ["#/plan-familiar", "Ver mi plan familiar"] },
    { id: "sangra", icono: "🩸", titulo: "Hemorragia fuerte", llamar: true, pasos: [
      "Guantes o una bolsa de plástico en la mano si puedes.",
      "Aprieta fuerte y directamente sobre la herida con un paño, al menos 10 minutos sin levantar.",
      "Si empapa, pon más tela encima sin quitar la primera.",
      "Si es un brazo o una pierna y sale a chorro o no para con presión: torniquete 5–7 cm por encima de la herida y anota la hora.",
      "Tumba a la persona y abrígala.",
    ], fichas: ["hemorragias"] },
    { id: "atragantamiento", icono: "😮", titulo: "Atragantamiento", llamar: true, pasos: [
      "Si tose: anímale a seguir tosiendo. No le des golpes.",
      "Si no puede toser, hablar ni respirar: inclínale hacia delante y dale 5 golpes fuertes entre los omóplatos.",
      "Si no sale: 5 compresiones abdominales (Heimlich). En embarazadas y personas obesas, en el pecho.",
      "Alterna 5 golpes y 5 compresiones. Si pierde el conocimiento: 112 y RCP.",
      "Bebés menores de 1 año: la maniobra es distinta (nunca compresiones abdominales). Mira la ficha completa.",
    ], fichas: ["atragantamiento"] },
    { id: "incendio", icono: "🔥", titulo: "Fuego o humo en casa", llamar: true, pasos: [
      "Avisa a todos y sal. Llama al 112 desde fuera.",
      "Sartén con aceite: tápala. Nunca agua.",
      "Toca las puertas con el dorso de la mano antes de abrir: si están calientes, no abras.",
      "Con humo, ve a gatas y tápate nariz y boca con un paño húmedo. Cierra las puertas tras de ti. Nunca el ascensor.",
      "Si la escalera está llena de humo: quédate en casa, sella la puerta con toallas mojadas y hazte ver por la ventana.",
    ], fichas: ["incendio-casa"] },
    { id: "co", icono: "☠️", titulo: "Mareo, dolor de cabeza en varias personas (monóxido)", llamar: true, pasos: [
      "Sospecha monóxido de carbono si hay estufa, brasero, generador o calentador encendido.",
      "Abre puertas y ventanas y sal todos al aire libre, mascotas incluidas.",
      "Apaga el aparato solo si puedes hacerlo al instante.",
      "Llama al 112. No vuelvas a entrar hasta que esté ventilado y revisado.",
    ], fichas: ["intoxicaciones"] },
    { id: "apagon", icono: "⚡", titulo: "Se ha ido la luz", pasos: [
      "Comprueba si es solo tu casa (cuadro eléctrico) o toda la calle.",
      "Linterna y radio de pilas (RNE). Mejor linterna que velas.",
      "No abras el frigorífico ni el congelador. Apunta la hora en el cronómetro de apagón.",
      "Llena botellas y ollas de agua mientras salga por el grifo.",
      "Móvil en ahorro de energía. SMS en vez de llamadas.",
      "Desenchufa aparatos sensibles. Llama a la puerta de vecinos mayores o solos.",
    ], fichas: ["primeros-minutos", "plan-apagon-largo", "frigorifico"], herramienta: ["#/herramientas", "Cronómetro de apagón"] },
    { id: "inundacion", icono: "🌊", titulo: "Lluvia torrencial o el agua sube", pasos: [
      "No bajes nunca al garaje ni al sótano. No cojas el coche.",
      "Sube a pisos altos con el móvil, la linterna, la radio, agua y la medicación.",
      "Si el agua entra y puedes hacerlo sin pisarla: baja el interruptor general de la luz y cierra el gas.",
      "En el coche: no cruces tramos inundados. Si el agua rodea el coche, sal por la ventanilla y súbete al techo.",
      "Si te quedas aislado, hazte ver y llama al 112.",
    ], fichas: ["inundacion", "avisos"] },
    { id: "terremoto", icono: "🏚️", titulo: "Terremoto", pasos: [
      "Agáchate, cúbrete bajo una mesa sólida y agárrate hasta que pare.",
      "No corras a la puerta ni a las escaleras mientras tiembla. Nunca el ascensor.",
      "En la cama: quédate y cúbrete la cabeza con la almohada. En la calle: lejos de fachadas y cables.",
      "Después: calzado, linterna, espera réplicas. Si hueles a gas, no toques interruptores, abre ventanas y sal.",
      "En la costa: si el mar se retira o el temblor fue fuerte, vete ya a terreno alto.",
    ], fichas: ["terremoto"] },
    { id: "forestal", icono: "🌲", titulo: "Incendio forestal cerca", llamar: true, pasos: [
      "Llama al 112: dónde está el fuego y hacia dónde va el humo.",
      "Si ordenan evacuar, sal ya por la ruta indicada. Si no, confinarse en una casa sólida suele ser más seguro que huir por el monte.",
      "En casa: cierra todo, sella rendijas con toallas mojadas, cierra el gas, llena la bañera y quédate en una habitación interior.",
      "A pie: nunca ladera arriba; ve hacia zonas sin vegetación.",
    ], fichas: ["incendio-forestal"] },
    { id: "nuclear", icono: "☢️", titulo: "Alerta nuclear o radiológica", pasos: [
      "Entra en el edificio sólido más cercano: centro o sótano, lejos de ventanas y del tejado.",
      "Cierra puertas y ventanas y apaga la ventilación.",
      "Si estabas fuera: quítate la ropa exterior, métela en una bolsa y lávate.",
      "Quédate dentro al menos 24 horas o hasta que digan lo contrario. Escucha la radio.",
      "Toma yoduro potásico solo si lo ordenan las autoridades sanitarias.",
    ], fichas: ["nuclear"] },
    { id: "quimica", icono: "🧪", titulo: "Escape químico o nube tóxica", pasos: [
      "Entra en un edificio. Cierra puertas y ventanas y apaga ventilación y calefacción.",
      "Sube a pisos altos y a una habitación interior (muchos gases pesan más que el aire).",
      "Sella rendijas con toallas mojadas y cinta.",
      "Si estás fuera: aléjate de lado respecto al viento, hacia terreno alto, tapándote nariz y boca.",
    ], fichas: ["quimica"] },
    { id: "explosion", icono: "💥", titulo: "Sirenas, bombardeo o explosión", pasos: [
      "Ve al refugio indicado o a la habitación más interior, sótano o planta baja. Lejos de ventanas.",
      "Si estás fuera: túmbate boca abajo detrás de un muro o en una zanja, protegiendo cabeza y nuca, boca un poco abierta.",
      "No salgas hasta que lo indiquen: puede haber más oleadas.",
      "Después: cuidado con edificios dañados, cables y gas. No toques objetos sospechosos.",
    ], fichas: ["explosiones", "plan-conflicto"] },
    { id: "evacuar", icono: "🚗", titulo: "Hay que evacuar", pasos: [
      "Coge la mochila, documentos, dinero, medicación y cargadores.",
      "Cierra gas y agua; baja la luz salvo que haga falta para un aparato médico.",
      "Deja una nota visible: fecha, hora y a dónde vas.",
      "Sigue la ruta que digan las autoridades, no atajos.",
      "Avisa a tu contacto exterior por SMS.",
    ], fichas: ["evacuacion", "cuando-salir", "mochila"], herramienta: ["#/plan-familiar", "Mi plan familiar"] },
    { id: "perdido", icono: "🧭", titulo: "Me he perdido", pasos: [
      "Para (método PARA): siéntate, bebe, respira. No sigas andando a ciegas.",
      "Mira tu posición con el GPS del móvil (funciona sin internet) y apunta las coordenadas.",
      "Envía tu ubicación por SMS a la familia desde el mapa (el SMS funciona sin internet si hay cobertura).",
      "Si tienes cobertura, llama al 112 y da las coordenadas. Ahorra batería.",
      "Si no sabes volver: quédate en un sitio visible, abrígate y haz señales (3 pitidos, 3 destellos).",
    ], fichas: ["cabeza-fria", "orientarse", "senales-socorro", "monte-antes"], herramienta: ["#/brujula", "🧭 Brújula y volver al punto"] },
  ];

  function vistaUrgencia(main, arg) {
    const titArt = (id) => { for (const s of SECCIONES) { const a = s.articulos.find((x) => x.id === id); if (a) return a.titulo; } return null; };
    const u = URG.find((x) => x.id === arg);
    if (!u) {
      main.innerHTML = `
        <div class="miga"><a href="#/">Inicio</a> › ¿Qué hago ahora?</div>
        <h1>¿Qué hago ahora?</h1>
        <a class="llamar" href="tel:112">📞 Llamar al 112</a>
        <p><a class="btn prim" href="#/ayuda">📍 Mi posición para el 112 y avisar a la familia</a></p>
        <p class="desc">Elige lo que está pasando. Verás solo los pasos imprescindibles, en orden.</p>
        <div class="urg-grid">
          ${URG.map((x) => `<a href="#/urgencia/${x.id}"><span aria-hidden="true">${x.icono}</span>${esc(x.titulo)}</a>`).join("")}
        </div>
        <p class="desc">¿Herida, quemadura, fractura u otra cosa? <a href="#/s/salud">Salud y primeros auxilios</a> · <a href="#/a/telefonos">Teléfonos de emergencia</a></p>`;
      return;
    }
    const fichas = u.fichas.map((id) => [id, titArt(id)]).filter(([, t]) => t);
    main.innerHTML = `
      <div class="miga"><a href="#/">Inicio</a> › <a href="#/urgencia">¿Qué hago ahora?</a></div>
      <h1><span aria-hidden="true">${u.icono}</span> ${esc(u.titulo)}</h1>
      ${u.llamar ? `<a class="llamar" href="tel:112">📞 Llamar al 112</a>` : ""}
      <ol class="pasos urg-pasos">${u.pasos.map((p) => `<li>${esc(p)}</li>`).join("")}</ol>
      <div class="botonera"><button class="btn" id="u-voz">🔊 Leer en voz alta</button>${u.llamar ? ` <a class="btn" href="#/ayuda">📍 Mi posición para el 112</a>` : ""}</div>
      ${u.herramienta ? `<p><a class="btn prim" href="${u.herramienta[0]}">${esc(u.herramienta[1])}</a></p>` : ""}
      <h2>Más detalle</h2>
      <ul class="lista-art">${fichas.map(([id, t]) => `<li><a href="#/a/${id}">${esc(t)}</a></li>`).join("")}</ul>
      <p><a class="btn" href="#/urgencia">← Otra situación</a></p>`;
    const bv = $("#u-voz");
    if (bv) bv.onclick = () => {
      if (!window.SV_HABLAR || !window.SV_HABLAR(u.titulo + ". " + u.pasos.map((p, i) => `Paso ${i + 1}. ${p}`).join(" "))) alert("Este dispositivo no tiene voz disponible.");
    };
  }

  // ===================== Mi despensa =====================
  const CATS = [
    ["agua", "💧 Agua"], ["comida", "🥫 Comida"], ["medicina", "💊 Medicamentos"],
    ["pilas", "🔋 Pilas y energía"], ["higiene", "🧼 Higiene"], ["otros", "📦 Otros"],
  ];
  const catNom = Object.fromEntries(CATS);
  const DIA = 86400000;
  const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const diasHasta = (f) => (f ? Math.round((new Date(f + "T00:00:00") - hoy()) / DIA) : null);
  const fmtF = (f) => (f ? new Date(f + "T00:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }) : "sin fecha");

  function estado(it) {
    const d = diasHasta(it.cad);
    if (d === null) return ["", ""];
    if (d < 0) return ["cad-mal", `caducado hace ${-d} d`];
    if (d <= 30) return ["cad-pronto", d === 0 ? "caduca hoy" : `caduca en ${d} d`];
    if (d <= 90) return ["cad-aviso", `caduca en ${Math.round(d / 30)} meses`];
    return ["", ""];
  }

  // Exportado para el aviso de la portada
  window.SV_DESPENSA_ALERTAS = () => {
    const items = LS.get("despensa", []);
    let caducados = 0, pronto = 0;
    items.forEach((it) => { const d = diasHasta(it.cad); if (d === null) return; if (d < 0) caducados++; else if (d <= 30) pronto++; });
    return { caducados, pronto };
  };

  function vistaDespensa(main) {
    let items = LS.get("despensa", []);
    let filtro = "todo";
    const guardar = () => LS.set("despensa", items);

    main.innerHTML = `
      <div class="miga"><a href="#/herramientas">Herramientas</a> › Mi despensa</div>
      <h1>Mi despensa y reservas</h1>
      <p class="desc">Apunta lo que tienes guardado y cuándo caduca. La app te avisa en la portada de lo que hay que gastar y reponer (rotación: lo más antiguo se consume primero).</p>
      <section class="herr" id="d-resumen"></section>
      <section class="herr">
        <h2>Añadir</h2>
        <form id="d-form" class="campos">
          <label>Qué<input id="d-nom" required maxlength="60" placeholder="Garbanzos en bote, agua 5 L…"></label>
          <label>Tipo<select id="d-cat">${CATS.map(([k, n]) => `<option value="${k}">${n}</option>`).join("")}</select></label>
          <label>Cantidad<input id="d-cant" type="number" min="0" step="any" value="1"></label>
          <label>Unidad<input id="d-uni" maxlength="15" value="ud" list="d-unis"></label>
          <label>Caduca<input id="d-cad" type="date"></label>
          <label>Dónde<input id="d-donde" maxlength="40" placeholder="Despensa, trastero…"></label>
          <datalist id="d-unis"><option value="ud"><option value="L"><option value="kg"><option value="latas"><option value="cajas"><option value="paquetes"></datalist>
          <button class="btn prim" type="submit">Añadir</button>
        </form>
      </section>
      <div class="filtros" id="d-filtros">
        <button class="btn" data-f="todo">Todo</button>
        <button class="btn" data-f="alerta">⚠️ Caducados o pronto</button>
        ${CATS.map(([k, n]) => `<button class="btn" data-f="${k}">${n}</button>`).join("")}
      </div>
      <ul class="lista-despensa" id="d-lista"></ul>
      <p class="desc">Se guarda solo en este dispositivo. Haz copia desde <a href="#/ajustes">Ajustes → Exportar</a>.</p>`;

    function resumen() {
      const personas = Math.max(1, Number(LS.get("t:ap", 4)) || 1);
      const litros = items.filter((it) => it.cat === "agua" && /^l/i.test(it.uni || "")).reduce((a, it) => a + (Number(it.cant) || 0), 0);
      const dias = litros / (personas * 4);
      const al = window.SV_DESPENSA_ALERTAS();
      $("#d-resumen").innerHTML = `
        <h2>Resumen</h2>
        <p><strong>${items.length}</strong> productos apuntados.
        ${al.caducados ? `<span class="cad-mal">${al.caducados} caducado${al.caducados > 1 ? "s" : ""}</span>` : ""}
        ${al.pronto ? `<span class="cad-pronto">${al.pronto} ${al.pronto > 1 ? "caducan" : "caduca"} en 30 días</span>` : ""}</p>
        <p>💧 Agua apuntada en litros: <strong>${litros.toLocaleString("es-ES")} L</strong> → unos <strong>${dias.toLocaleString("es-ES", { maximumFractionDigits: 1 })} días</strong> para ${personas} ${personas === 1 ? "persona" : "personas"} a 4 L por persona y día (beber, cocinar e higiene mínima).
        ${dias < 3 ? `<br><span class="cad-mal">Por debajo de los 3 días mínimos.</span>` : dias < 7 ? `<br><span class="cad-pronto">Cubre el mínimo de 3 días; lo recomendable es una semana.</span>` : `<br><span class="ok">Cubre al menos una semana.</span>`}</p>
        <label class="campo-linea">Personas en casa <input type="number" id="d-pers" min="1" value="${personas}" style="width:5em"></label>`;
      $("#d-pers").onchange = (e) => { LS.set("t:ap", Math.max(1, Number(e.target.value) || 1)); resumen(); };
    }

    function pintar() {
      const orden = [...items].sort((a, b) => (a.cad || "9999") < (b.cad || "9999") ? -1 : (a.cad || "9999") > (b.cad || "9999") ? 1 : a.nom.localeCompare(b.nom));
      const vis = orden.filter((it) => filtro === "todo" ? true : filtro === "alerta" ? (diasHasta(it.cad) ?? 999) <= 30 : it.cat === filtro);
      $("#d-lista").innerHTML = vis.length ? vis.map((it) => {
        const [cls, txt] = estado(it);
        return `<li class="${cls}">
          <div><strong>${esc(it.nom)}</strong> · ${esc(String(it.cant))} ${esc(it.uni)}
          <br><small>${catNom[it.cat] || ""} · ${esc(fmtF(it.cad))}${it.donde ? " · " + esc(it.donde) : ""}${txt ? ` · <b>${txt}</b>` : ""}</small></div>
          <div class="acc">
            <button class="btn" data-menos="${esc(it.id)}" aria-label="Gastar uno">−</button>
            <button class="btn" data-mas="${esc(it.id)}" aria-label="Añadir uno">+</button>
            <button class="btn" data-quitar="${esc(it.id)}" aria-label="Quitar">🗑️</button>
          </div></li>`;
      }).join("") : `<li class="vacio">${items.length ? "Nada en este filtro." : "Aún no has apuntado nada. Empieza por el agua, la comida y la medicación."}</li>`;
      document.querySelectorAll("#d-filtros [data-f]").forEach((b) => b.classList.toggle("prim", b.dataset.f === filtro));
      resumen();
    }

    $("#d-form").onsubmit = (e) => {
      e.preventDefault();
      const nom = $("#d-nom").value.trim(); if (!nom) return;
      items.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        nom, cat: $("#d-cat").value, cant: Number($("#d-cant").value) || 0,
        uni: $("#d-uni").value.trim() || "ud", cad: $("#d-cad").value || "", donde: $("#d-donde").value.trim(),
      });
      guardar();
      $("#d-nom").value = ""; $("#d-cad").value = ""; $("#d-cant").value = 1;
      $("#d-nom").focus();
      pintar();
    };
    $("#d-filtros").onclick = (e) => { const b = e.target.closest("[data-f]"); if (b) { filtro = b.dataset.f; pintar(); } };
    $("#d-lista").onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const id = b.dataset.menos || b.dataset.mas || b.dataset.quitar;
      const it = items.find((x) => x.id === id); if (!it) return;
      if (b.dataset.quitar) { if (!confirm(`¿Quitar «${it.nom}» de la lista?`)) return; items = items.filter((x) => x !== it); }
      else if (b.dataset.mas) it.cant = (Number(it.cant) || 0) + 1;
      else {
        it.cant = Math.max(0, (Number(it.cant) || 0) - 1);
        if (it.cant === 0 && confirm(`Se ha acabado «${it.nom}». ¿Quitarlo de la lista? (Cancelar lo deja a 0 para acordarte de reponerlo)`)) items = items.filter((x) => x !== it);
      }
      guardar(); pintar();
    };
    pintar();
  }

  window.SV_VISTAS = Object.assign(window.SV_VISTAS || {}, {
    urgencia: { titulo: "¿Qué hago ahora?", nav: "inicio", fn: vistaUrgencia },
    despensa: { titulo: "Mi despensa", fn: (main) => vistaDespensa(main) },
  });
})();

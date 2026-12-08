// Utilidades para escribir el contenido. Se cargan antes que los datos.
window.SECCIONES = [];
window.H = {
  aviso: (t) => `<div class="caja aviso"><strong>⚠️ Atención.</strong> ${t}</div>`,
  peligro: (t) => `<div class="caja peligro"><strong>☠️ Peligro.</strong> ${t}</div>`,
  nota: (t) => `<div class="caja nota"><strong>💡 Consejo.</strong> ${t}</div>`,
  fuente: (t) => `<p class="fuente">Fuente: ${t}</p>`,
  lista: (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`,
  pasos: (items) => `<ol class="pasos">${items.map((i) => `<li>${i}</li>`).join("")}</ol>`,
  check: (items) => `<ul class="checklist">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`,
  tabla: (cab, filas) =>
    `<div class="tabla-wrap"><table><thead><tr>${cab.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${filas
      .map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join("")}</tr>`)
      .join("")}</tbody></table></div>`,
  fig: (id, pie) => `<figure class="fig" data-fig="${id}"></figure>${pie ? "" : ""}`.replace(
    "</figure>",
    `<figcaption>${pie || ""}</figcaption></figure>`
  ),
  planta: (p) => `
    <div class="ficha-planta">
      <p class="cientifico"><em>${p.cientifico}</em> · ${p.familia}</p>
      <dl>
        <dt>Cómo reconocerla</dt><dd>${p.reconocer}</dd>
        <dt>Dónde y cuándo</dt><dd>${p.donde}</dd>
        <dt>Uso tradicional</dt><dd>${p.usos}</dd>
        <dt>Qué dice la evidencia</dt><dd>${p.evidencia}</dd>
        <dt>Cómo se prepara</dt><dd>${p.prepara}</dd>
        <dt class="rojo">Precauciones</dt><dd>${p.precauciones}</dd>
        <dt class="rojo">Se puede confundir con</dt><dd>${p.confusion}</dd>
      </dl>
    </div>`,
};

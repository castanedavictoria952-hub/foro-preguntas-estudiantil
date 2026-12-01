// Interacciones de tu recreación (JavaScript puro)
const PREGUNTAS_INICIALES = [
  {
    id: 1,
    titulo: "¿Cómo diferenciar un socket TCP orientado a conexión de uno UDP en prácticas de redes?",
    resumen:
      "Necesito resumir en mi informe de laboratorio cuándo conviene usar flujo confiable frente a datagramas sin conexión.",
    cuerpo:
      "En el laboratorio de Redes estamos implementando un cliente y un servidor. ¿Cuáles son las diferencias prácticas más importantes entre TCP y UDP al manejar pérdida de paquetes y orden de llegada?",
    etiquetas: ["redes", "sockets", "protocolos"],
    votos: 14,
    vistas: 128,
    fecha: "Hace 2 horas",
    autor: "Camila R.",
    respuestas: [
      {
        autor: "Mateo V.",
        texto:
          "TCP garantiza entrega ordenada y retransmisión mediante acuses de recibo (ACK), ideal para archivos o mensajes completos. UDP envía datagramas independientes sin establecer sesión previa, útil cuando importa la baja latencia."
      },
      {
        autor: "Sofía G.",
        texto:
          "Recuerda también mencionar en tu reporte el saludo de tres vías (SYN, SYN-ACK, ACK) en TCP, que no existe en UDP."
      }
    ]
  },
  {
    id: 2,
    titulo: "¿Cómo interpretar la matriz Hessiana para clasificar puntos críticos en cálculo multivariable?",
    resumen:
      "Tengo dudas con el criterio de los menores principales cuando el determinante es cero en dos variables.",
    cuerpo:
      "Al aplicar derivadas parciales de segundo orden para hallar máximos y mínimos locales, ¿qué ocurre exactamente si el determinante de la matriz Hessiana resulta igual a cero?",
    etiquetas: ["calculo", "optimizacion", "matematicas"],
    votos: 19,
    vistas: 210,
    fecha: "Hace 5 horas",
    autor: "Luis M.",
    respuestas: [
      {
        autor: "Valeria P.",
        texto:
          "Cuando det(H) = 0, el criterio de la segunda derivada no es concluyente. Debes analizar el comportamiento de la función directamente alrededor del punto usando trayectorias o curvas de nivel."
      }
    ]
  },
  {
    id: 3,
    titulo: "¿Qué diferencia hay entre controles generales de TI y controles de aplicación en auditoría?",
    resumen:
      "Busco ejemplos claros basados en marcos como COBIT e ISO/IEC 27001 para preparar mi exposición.",
    cuerpo:
      "Estamos elaborando una matriz de riesgos para un sistema académico y necesitamos separar los controles generales del entorno tecnológico de los controles propios de cada formulario o proceso.",
    etiquetas: ["auditoria", "cobit", "seguridad"],
    votos: 11,
    vistas: 94,
    fecha: "Ayer",
    autor: "Andrea T.",
    respuestas: [
      {
        autor: "Diego H.",
        texto:
          "Los controles generales cubren infraestructura, respaldos, gestión de cambios y accesos globales; los controles de aplicación validan entradas específicas, cálculos y salidas dentro de un programa puntual."
      }
    ]
  },
  {
    id: 4,
    titulo: "¿Por qué evitar punteros colgantes al liberar memoria dinámica en C?",
    resumen:
      "Después de llamar a free(ptr), mi programa a veces sigue leyendo datos basura sin marcar error inmediato.",
    cuerpo:
      "Estoy resolviendo ejercicios de estructuras y tablas de símbolos en C. ¿Cuál es la buena práctica estándar inmediatamente después de liberar un bloque con free()?",
    etiquetas: ["programacion", "lenguaje-c", "memoria"],
    votos: 23,
    vistas: 305,
    fecha: "Hace 2 días",
    autor: "Carlos E.",
    respuestas: [
      {
        autor: "Elena S.",
        texto:
          "Asigna siempre ptr = NULL justo después de free(ptr). Así evitas desreferenciar direcciones ya liberadas o ejecutar un doble free accidental."
      }
    ]
  }
];

let preguntas = structuredClone(PREGUNTAS_INICIALES);
let preguntaActivaId = preguntas[0].id;

const vistas = {
  inicio: document.getElementById("vista-inicio"),
  listado: document.getElementById("vista-listado"),
  detalle: document.getElementById("vista-detalle")
};

const botonesNav = document.querySelectorAll(".nav-btn");
const contenedorPreguntas = document.getElementById("contenedor-preguntas");
const buscadorInput = document.getElementById("buscador-preguntas");
const filtroEtiquetaSelect = document.getElementById("filtro-etiqueta");
const ordenSelect = document.getElementById("orden-preguntas");

function mostrarVista(nombreVista) {
  Object.entries(vistas).forEach(([clave, seccion]) => {
    seccion.classList.toggle("is-hidden", clave !== nombreVista);
  });

  botonesNav.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.viewTarget === nombreVista);
  });

  if (nombreVista === "listado") {
    renderizarListado();
  } else if (nombreVista === "detalle") {
    renderizarDetalle(preguntaActivaId);
  }
}

function renderizarListado() {
  const texto = buscadorInput.value.trim().toLowerCase();
  const etiqueta = filtroEtiquetaSelect.value;
  const orden = ordenSelect.value;

  let filtradas = preguntas.filter((p) => {
    const coincideTexto =
      p.titulo.toLowerCase().includes(texto) ||
      p.resumen.toLowerCase().includes(texto) ||
      p.etiquetas.some((tag) => tag.toLowerCase().includes(texto));

    const coincideEtiqueta =
      etiqueta === "todas" || p.etiquetas.includes(etiqueta);

    return coincideTexto && coincideEtiqueta;
  });

  if (orden === "votos") {
    filtradas.sort((a, b) => b.votos - a.votos);
  } else if (orden === "respuestas") {
    filtradas.sort((a, b) => b.respuestas.length - a.respuestas.length);
  }

  contenedorPreguntas.innerHTML = "";

  if (filtradas.length === 0) {
    contenedorPreguntas.innerHTML =
      '<div class="info-box"><p>No se encontraron preguntas con ese criterio de búsqueda.</p></div>';
    return;
  }

  filtradas.forEach((p) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "question-card";

    const etiquetasHtml = p.etiquetas
      .map((tag) => `<span class="tag">${tag}</span>`)
      .join("");

    tarjeta.innerHTML = `
      <div class="question-metrics">
        <span class="metric-pill">${p.votos} votos</span>
        <span class="metric-pill ${p.respuestas.length > 0 ? "has-answers" : ""}">
          ${p.respuestas.length} respuestas
        </span>
        <span class="metric-pill">${p.vistas} vistas</span>
      </div>
      <div>
        <h2 class="question-title" data-id="${p.id}">${p.titulo}</h2>
        <p class="question-excerpt">${p.resumen}</p>
        <div class="tags-row">${etiquetasHtml}</div>
      </div>
    `;

    tarjeta.querySelector(".question-title").addEventListener("click", () => {
      preguntaActivaId = p.id;
      p.vistas += 1;
      mostrarVista("detalle");
    });

    contenedorPreguntas.appendChild(tarjeta);
  });
}

function renderizarDetalle(id) {
  const pregunta = preguntas.find((p) => p.id === id) || preguntas[0];
  preguntaActivaId = pregunta.id;

  const contenedorDetalle = document.getElementById("contenedor-detalle");
  const contenedorRespuestas = document.getElementById("contenedor-respuestas");
  const contadorRespuestas = document.getElementById("contador-respuestas");

  const etiquetasHtml = pregunta.etiquetas
    .map((tag) => `<span class="tag">${tag}</span>`)
    .join("");

  contenedorDetalle.innerHTML = `
    <h1>${pregunta.titulo}</h1>
    <p style="color: var(--text-muted); font-size: 0.9rem;">
      Publicado por <strong>${pregunta.autor}</strong> · ${pregunta.fecha} · ${pregunta.vistas} vistas
    </p>
    <p>${pregunta.cuerpo}</p>
    <div class="tags-row">${etiquetasHtml}</div>
    <div class="detail-actions">
      <button type="button" class="btn-secondary" id="btn-votar-arriba">▲ Votar útil (${pregunta.votos})</button>
    </div>
  `;

  document.getElementById("btn-votar-arriba").addEventListener("click", () => {
    pregunta.votos += 1;
    renderizarDetalle(pregunta.id);
  });

  contadorRespuestas.textContent = String(pregunta.respuestas.length);
  contenedorRespuestas.innerHTML = "";

  pregunta.respuestas.forEach((resp) => {
    const item = document.createElement("article");
    item.className = "answer-card";
    item.innerHTML = `
      <p style="margin: 0 0 0.4rem; font-size: 0.9rem; color: var(--brand-primary);">
        <strong>${resp.autor}</strong>
      </p>
      <p style="margin: 0;">${resp.texto}</p>
    `;
    contenedorRespuestas.appendChild(item);
  });
}

botonesNav.forEach((btn) => {
  btn.addEventListener("click", () => {
    mostrarVista(btn.dataset.viewTarget);
  });
});

document.getElementById("btn-ir-preguntas").addEventListener("click", () => {
  mostrarVista("listado");
});

document.getElementById("btn-volver-listado").addEventListener("click", () => {
  mostrarVista("listado");
});

buscadorInput.addEventListener("input", renderizarListado);
filtroEtiquetaSelect.addEventListener("change", renderizarListado);
ordenSelect.addEventListener("change", renderizarListado);

document.getElementById("form-respuesta").addEventListener("submit", (event) => {
  event.preventDefault();
  const autorInput = document.getElementById("autor-respuesta");
  const textoInput = document.getElementById("texto-respuesta");

  const autor = autorInput.value.trim();
  const texto = textoInput.value.trim();
  if (!autor || !texto) return;

  const pregunta = preguntas.find((p) => p.id === preguntaActivaId);
  if (pregunta) {
    pregunta.respuestas.push({ autor, texto });
    autorInput.value = "";
    textoInput.value = "";
    renderizarDetalle(pregunta.id);
  }
});

renderizarListado();
renderizarDetalle(preguntaActivaId);
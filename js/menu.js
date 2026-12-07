// ==========================================
// 1. MENÚ MÓVIL ACCESIBLE
// ==========================================
const botonMenu = document.querySelector('#boton-menu');
const navegacion = document.querySelector('#navegacion');
const textoMenu = document.querySelector('#texto-menu');

if (botonMenu && navegacion) {
  function cerrarMenu() {
    navegacion.setAttribute('hidden', '');
    botonMenu.setAttribute('aria-expanded', 'false');
    botonMenu.setAttribute('aria-label', 'Abrir menú');
    if (textoMenu) textoMenu.textContent = 'Menú';
  }

  function toggleMenu() {
    const estaOculto = navegacion.hasAttribute('hidden');
    if (estaOculto) {
      navegacion.removeAttribute('hidden');
      botonMenu.setAttribute('aria-expanded', 'true');
      botonMenu.setAttribute('aria-label', 'Cerrar menú');
      if (textoMenu) textoMenu.textContent = 'Cerrar';
    } else {
      cerrarMenu();
    }
  }

  botonMenu.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMenu();
  });

  navegacion.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') cerrarMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      cerrarMenu();
      botonMenu.focus();
    }
  });
}

// ==========================================
// 2. MODO ALTO CONTRASTE PERSISTENTE (A11y)
// ==========================================
const botonContraste = document.querySelector('#boton-contraste');

if (botonContraste) {
  if (localStorage.getItem('altoContraste') === 'activado') {
    document.body.classList.add('alto-contraste');
    botonContraste.setAttribute('aria-label', 'Desactivar alto contraste');
  }

  botonContraste.addEventListener('click', () => {
    document.body.classList.toggle('alto-contraste');
    const estaActivo = document.body.classList.contains('alto-contraste');
    localStorage.setItem('altoContraste', estaActivo ? 'activado' : 'desactivado');
    botonContraste.setAttribute(
      'aria-label',
      estaActivo ? 'Desactivar alto contraste' : 'Activar alto contraste'
    );
  });
}

// ==========================================
// 3. SÍNTESIS DE VOZ (CONTROL DEL USUARIO)
// ==========================================
let vozActiva = localStorage.getItem('vozActiva') !== 'false';
const botonAudio = document.querySelector('#boton-audio');

function actualizarBotonAudio() {
  if (!botonAudio) return;
  botonAudio.textContent = vozActiva ? '🔊 Voz: Sí' : '🔇 Voz: No';
  botonAudio.setAttribute('aria-pressed', String(vozActiva));
  botonAudio.setAttribute(
    'aria-label',
    vozActiva ? 'Desactivar lectura por voz' : 'Activar lectura por voz'
  );
}

function hablar(texto) {
  if (!vozActiva || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const mensaje = new SpeechSynthesisUtterance(texto);
  mensaje.lang = 'es-PE';
  mensaje.rate = 1.05;
  window.speechSynthesis.speak(mensaje);
}

if (botonAudio) {
  actualizarBotonAudio();
  botonAudio.addEventListener('click', () => {
    vozActiva = !vozActiva;
    localStorage.setItem('vozActiva', String(vozActiva));
    actualizarBotonAudio();
    if (!vozActiva && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  });
}

// ==========================================
// 4. INTERFAZ MULTIMODAL POR VOZ EN RUTAS
// ==========================================
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const btnVozRuta = document.querySelector('#btn-voz-ruta');
const estadoVoz = document.querySelector('#estado-voz');
const transcripcionCaja = document.querySelector('#transcripcion-caja');
const textoTranscrito = document.querySelector('#texto-transcrito');
const btnReintentarVoz = document.querySelector('#btn-reintentar-voz');
const btnCerrarTranscripcion = document.querySelector('#btn-cerrar-transcripcion');

const datosRutas = {
  mochila: {
    nombre: 'Línea 101 - Norte',
    resumen: 'Línea 101 Norte. Llega en 4 minutos y tiene asientos disponibles con 40 por ciento de aforo.'
  },
  libreta: {
    nombre: 'Línea 204 - Centro',
    resumen: 'Línea 204 Centro. Llega en 9 minutos y presenta tráfico moderado con 75 por ciento de aforo.'
  },
  abrigo: {
    nombre: 'Línea Circular - Sur',
    resumen: 'Línea Circular Sur. Llega en 2 minutos, pero está llena al 95 por ciento. Te sugerimos evaluar la Línea 101.'
  }
};

function seleccionarRutaPorId(idRadio, anunciarVoz = true) {
  const radio = document.getElementById(idRadio);
  if (!radio) return;
  radio.checked = true;
  if (anunciarVoz && datosRutas[idRadio]) {
    hablar(datosRutas[idRadio].resumen);
  }
}

function procesarComandoRuta(frase) {
  const texto = frase.toLowerCase();
  if (transcripcionCaja && textoTranscrito) {
    transcripcionCaja.hidden = false;
    textoTranscrito.innerHTML = `<strong>Transparencia IA · Escuché:</strong> “${frase}”`;
  }

  if (texto.includes('101') || texto.includes('norte') || texto.includes('ciento uno')) {
    seleccionarRutaPorId('mochila', true);
    if (estadoVoz) estadoVoz.textContent = '✅ Ruta identificada: Línea 101 - Norte.';
  } else if (texto.includes('204') || texto.includes('centro') || texto.includes('doscientos cuatro')) {
    seleccionarRutaPorId('libreta', true);
    if (estadoVoz) estadoVoz.textContent = '✅ Ruta identificada: Línea 204 - Centro.';
  } else if (texto.includes('circular') || texto.includes('sur')) {
    seleccionarRutaPorId('abrigo', true);
    if (estadoVoz) estadoVoz.textContent = '✅ Ruta identificada: Línea Circular - Sur.';
  } else {
    if (estadoVoz) {
      estadoVoz.textContent = '⚠️ No reconocí la línea. Di "101", "204" o "Circular".';
    }
    hablar('No pude identificar esa línea. Por favor, di Línea 101, 204 o Circular.');
  }
}

function iniciarReconocimientoRuta() {
  if (!SpeechRecognition) {
    if (estadoVoz) {
      estadoVoz.textContent = '⚠️ Tu navegador no soporta voz. Selecciona la ruta manualmente.';
    }
    return;
  }

  const reconocimiento = new SpeechRecognition();
  reconocimiento.lang = 'es-PE';
  reconocimiento.interimResults = false;
  reconocimiento.maxAlternatives = 1;

  reconocimiento.onstart = () => {
    btnVozRuta.classList.add('escuchando');
    btnVozRuta.textContent = '🛑 Escuchando...';
    if (estadoVoz) estadoVoz.textContent = 'Habla ahora (ej. "Línea 101")...';
  };

  reconocimiento.onresult = (evento) => {
    const transcripcion = evento.results[0][0].transcript;
    procesarComandoRuta(transcripcion);
  };

  reconocimiento.onerror = (evento) => {
    if (estadoVoz) {
      estadoVoz.textContent = `⚠️ No se pudo captar audio (${evento.error}). Puedes reintentar o usar los botones.`;
    }
    if (transcripcionCaja && textoTranscrito) {
      transcripcionCaja.hidden = false;
      textoTranscrito.textContent = 'Recuperación ante error: verifica el micrófono o selecciona una opción manualmente.';
    }
  };

  reconocimiento.onend = () => {
    btnVozRuta.classList.remove('escuchando');
    btnVozRuta.textContent = '🎙️ Consultar ruta por voz';
  };

  reconocimiento.start();
}

if (btnVozRuta) {
  btnVozRuta.addEventListener('click', iniciarReconocimientoRuta);
}
if (btnReintentarVoz) {
  btnReintentarVoz.addEventListener('click', iniciarReconocimientoRuta);
}
if (btnCerrarTranscripcion && transcripcionCaja) {
  btnCerrarTranscripcion.addEventListener('click', () => {
    transcripcionCaja.hidden = true;
  });
}

// Dictado por voz para el campo de paradero en el formulario
const btnDictarParadero = document.querySelector('#btn-dictar-paradero');
const campoDetalle = document.querySelector('#detalle');
const estadoDictado = document.querySelector('#estado-dictado');

if (btnDictarParadero && campoDetalle) {
  btnDictarParadero.addEventListener('click', () => {
    if (!SpeechRecognition) {
      if (estadoDictado) estadoDictado.textContent = 'Tu navegador no soporta dictado por voz.';
      return;
    }
    const dictado = new SpeechRecognition();
    dictado.lang = 'es-PE';
    dictado.onstart = () => {
      if (estadoDictado) estadoDictado.textContent = '🎙️ Escuchando tu paradero...';
    };
    dictado.onresult = (e) => {
      const texto = e.results[0][0].transcript;
      campoDetalle.value = texto;
      if (estadoDictado) estadoDictado.textContent = `✅ Paradero dictado: "${texto}" (puedes editarlo si lo deseas).`;
    };
    dictado.onerror = () => {
      if (estadoDictado) estadoDictado.textContent = '⚠️ No se detectó voz. Escribe tu paradero manualmente.';
    };
    dictado.start();
  });
}

// ==========================================
// 5. RECOMENDACIÓN EXPLICABLE Y SINCRONIZACIÓN
// ==========================================
const btnAceptarSugerencia = document.querySelector('#btn-aceptar-sugerencia');
const btnIgnorarSugerencia = document.querySelector('#btn-ignorar-sugerencia');
const alertaIaAforo = document.querySelector('#alerta-ia-aforo');

if (btnAceptarSugerencia) {
  btnAceptarSugerencia.addEventListener('click', () => {
    seleccionarRutaPorId('mochila', true);
    if (estadoVoz) {
      estadoVoz.textContent = '💡 Cambio aplicado: Línea 101 - Norte (40% de aforo).';
    }
  });
}

if (btnIgnorarSugerencia && alertaIaAforo) {
  btnIgnorarSugerencia.addEventListener('click', () => {
    alertaIaAforo.hidden = true;
  });
}

// Sincronizar ruta elegida con el formulario de consulta
const btnSeleccionarRuta = document.querySelector('#btn-seleccionar-ruta');
const selectActividad = document.querySelector('#actividad');
const avisoSincronizacion = document.querySelector('#aviso-sincronizacion');

if (btnSeleccionarRuta && selectActividad) {
  btnSeleccionarRuta.addEventListener('click', () => {
    const radioActivo = document.querySelector('input[name="objeto"]:checked');
    if (radioActivo) {
      selectActividad.value = radioActivo.value;
      if (avisoSincronizacion) {
        avisoSincronizacion.textContent = `✅ Ruta sincronizada desde el mapa: ${radioActivo.value}.`;
      }
    }
  });
}

// ==========================================
// 6. ASISTENTE CONVERSACIONAL FLOTANTE
// ==========================================
const btnToggleAsistente = document.querySelector('#btn-toggle-asistente');
const btnCerrarAsistente = document.querySelector('#btn-cerrar-asistente');
const ventanaAsistente = document.querySelector('#ventana-asistente');
const formAsistente = document.querySelector('#form-asistente');
const inputAsistente = document.querySelector('#input-asistente');
const contenedorMensajes = document.querySelector('#asistente-mensajes');
const chipsPregunta = document.querySelectorAll('.chip-pregunta');

function responderAsistente(pregunta) {
  const q = pregunta.toLowerCase();
  if (q.includes('asiento') || q.includes('aforo') || q.includes('lleno') || q.includes('libre')) {
    seleccionarRutaPorId('mochila', false);
    return 'La Línea 101 - Norte tiene asientos disponibles (40% de aforo) y llega en 4 minutos. Ya la seleccioné en el panel para ti.';
  }
  if (q.includes('rápido') || q.includes('rapido') || q.includes('tiempo') || q.includes('pronto')) {
    return 'La Línea Circular - Sur llega en 2 minutos, pero viene al 95% de aforo. Si buscas comodidad, la Línea 101 llega en 4 minutos con 40% de ocupación.';
  }
  if (q.includes('204') || q.includes('centro')) {
    seleccionarRutaPorId('libreta', false);
    return 'La Línea 204 - Centro sale del terminal sur en 9 minutos con ocupación parcial (75%).';
  }
  if (q.includes('ods') || q.includes('11') || q.includes('sostenible')) {
    return 'JZNG apoya el ODS 11 reduciendo tiempos muertos en paraderos y promoviendo el transporte público eficiente e inclusivo.';
  }
  return 'Puedo informarte sobre tiempos de llegada, nivel de aforo de las líneas 101, 204 y Circular, o recomendarte el bus con asientos libres.';
}

function agregarMensajeChat(texto, tipo) {
  if (!contenedorMensajes) return;
  const div = document.createElement('div');
  div.className = tipo === 'usuario' ? 'mensaje-usuario' : 'mensaje-ia';
  div.textContent = texto;
  contenedorMensajes.appendChild(div);
  contenedorMensajes.scrollTop = contenedorMensajes.scrollHeight;
}

if (btnToggleAsistente && ventanaAsistente) {
  btnToggleAsistente.addEventListener('click', () => {
    const abierto = !ventanaAsistente.hidden;
    ventanaAsistente.hidden = abierto;
    btnToggleAsistente.setAttribute('aria-expanded', String(!abierto));
    if (!abierto && inputAsistente) inputAsistente.focus();
  });
}

if (btnCerrarAsistente && ventanaAsistente && btnToggleAsistente) {
  btnCerrarAsistente.addEventListener('click', () => {
    ventanaAsistente.hidden = true;
    btnToggleAsistente.setAttribute('aria-expanded', 'false');
  });
}

if (formAsistente && inputAsistente) {
  formAsistente.addEventListener('submit', (e) => {
    e.preventDefault();
    const texto = inputAsistente.value.trim();
    if (!texto) return;
    agregarMensajeChat(texto, 'usuario');
    inputAsistente.value = '';
    setTimeout(() => {
      const respuesta = responderAsistente(texto);
      agregarMensajeChat(respuesta, 'ia');
      hablar(respuesta);
    }, 250);
  });
}

chipsPregunta.forEach((chip) => {
  chip.addEventListener('click', () => {
    const pregunta = chip.getAttribute('data-pregunta');
    if (!pregunta) return;
    agregarMensajeChat(pregunta, 'usuario');
    const respuesta = responderAsistente(pregunta);
    agregarMensajeChat(respuesta, 'ia');
    hablar(respuesta);
  });
});

// ==========================================
// 7. CONFIRMACIÓN DINÁMICA EN confirmacion.html
// ==========================================
const tarjetaConfirmacion = document.querySelector('#tarjeta-confirmacion-dinamica');

if (tarjetaConfirmacion) {
  const params = new URLSearchParams(window.location.search);
  const nombre = params.get('nombre') || 'Pasajero';
  const linea = params.get('actividad') || 'Línea 101 - Norte';
  const paradero = params.get('detalle') || 'Paradero Central';

  let detalleRuta = 'Tiempo estimado: 4 min · Aforo: 40% (Asientos disponibles)';
  if (linea.includes('204')) {
    detalleRuta = 'Tiempo estimado: 9 min · Aforo: 75% (Ocupación moderada)';
  } else if (linea.includes('Circular')) {
    detalleRuta = 'Tiempo estimado: 2 min · Aforo: 95% (Unidad llena)';
  }

  tarjetaConfirmacion.innerHTML = `
    <h2>Resumen de monitoreo para ${nombre}</h2>
    <p><strong>Ruta seleccionada:</strong> ${linea}</p>
    <p><strong>Paradero de espera:</strong> ${paradero}</p>
    <p><strong>Estado GPS en vivo:</strong> ${detalleRuta}</p>
  `;
}
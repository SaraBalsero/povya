/**
 * ==============================================================
 * cronograma-maestro.js - Sistema de cronograma temporal
 * Ubicación: C:\xampp\htdocs\povya\public\js/Maestro_js\cronograma-maestro.js
 * Sistema: sessionStorage (datos se borran al cerrar el navegador)
 * ==============================================================
 

// ========== VARIABLES GLOBALES ==========
let maestroId = null;
let cronogramas = [];
let session = JSON.parse(localStorage.getItem('session') || '{}');
const STORAGE_KEY = 'povya_cronogramas';

// ========== VERIFICACIÓN DE SESIÓN ==========
document.addEventListener('DOMContentLoaded', async () => {
   /* if (!session.user_id || session.tipo_cuenta !== 'maestro') {
        alert('⚠️ Debes iniciar sesión como maestro');
        window.location.href = '../login.html';
        return;
    }

    maestroId = session.user_id;

    // Cargar cronogramas desde sessionStorage
    cargarCronogramas();
    renderizarCronograma();
    
    // Event listeners
    document.getElementById('filtroTipo').addEventListener('change', renderizarCronograma);
    document.getElementById('filtroMes').addEventListener('change', renderizarCronograma);
});

// ========== CARGAR CRONOGRAMAS DESDE SESSION STORAGE ==========
function cargarCronogramas() {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
        const allCronogramas = JSON.parse(stored);
        // Filtrar solo los del maestro actual
        cronogramas = allCronogramas.filter(c => c.usuario_id == maestroId);
    } else {
        cronogramas = [];
    }
    console.log('📅 Cronogramas cargados:', cronogramas.length);
}

// ========== GUARDAR EN SESSION STORAGE ==========
function guardarCronogramas() {
    // Obtener todos los cronogramas (de todos los usuarios)
    const stored = sessionStorage.getItem(STORAGE_KEY);
    let allCronogramas = stored ? JSON.parse(stored) : [];
    
    // Quitar los cronogramas del maestro actual
    allCronogramas = allCronogramas.filter(c => c.usuario_id != maestroId);
    
    // Agregar los cronogramas actualizados del maestro
    allCronogramas.push(...cronogramas);
    
    // Guardar todo
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(allCronogramas));
    console.log('💾 Cronogramas guardados');
}

// ========== ABRIR MODAL CREAR ==========
function abrirModalCrear() {
    document.getElementById('modalTitulo').textContent = '➕ Crear Evento';
    document.getElementById('eventoForm').reset();
    document.getElementById('eventoId').value = '';
    document.getElementById('modalEvento').style.display = 'flex';
}

// ========== CERRAR MODAL ==========
function cerrarModal() {
    document.getElementById('modalEvento').style.display = 'none';
}

// ========== GUARDAR EVENTO ==========
document.getElementById('eventoForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const eventoId = document.getElementById('eventoId').value;
    const evento = {
        id: eventoId || Date.now(),
        usuario_id: maestroId,
        tipo_evento: document.getElementById('tipoEvento').value,
        titulo: document.getElementById('titulo').value,
        descripcion: document.getElementById('descripcion').value,
        fecha: document.getElementById('fecha').value,
        hora_inicio: document.getElementById('horaInicio').value,
        hora_fin: document.getElementById('horaFin').value,
        visible_estudiantes: document.getElementById('visibleEstudiantes').checked,
        fecha_creacion: eventoId ? (cronogramas.find(c => c.id == eventoId)?.fecha_creacion || new Date().toISOString()) : new Date().toISOString()
    };
    
    if (eventoId) {
        // Editar
        const index = cronogramas.findIndex(c => c.id == eventoId);
        if (index !== -1) {
            cronogramas[index] = evento;
        }
    } else {
        // Crear
        cronogramas.push(evento);
    }
    
    guardarCronogramas();
    renderizarCronograma();
    cerrarModal();
    mostrarNotificacion('✅ Evento guardado correctamente', 'success');
});

// ========== RENDERIZAR CRONOGRAMA ==========
function renderizarCronograma() {
    const filtroTipo = document.getElementById('filtroTipo').value;
    const filtroMes = document.getElementById('filtroMes').value;
    
    let cronogramasFiltrados = cronogramas;
    
    // Filtrar por tipo
    if (filtroTipo) {
        cronogramasFiltrados = cronogramasFiltrados.filter(c => c.tipo_evento === filtroTipo);
    }
    
    // Filtrar por mes
    if (filtroMes) {
        cronogramasFiltrados = cronogramasFiltrados.filter(c => {
            const fecha = new Date(c.fecha);
            const mes = String(fecha.getMonth() + 1).padStart(2, '0');
            const year = fecha.getFullYear();
            return `${year}-${mes}` === filtroMes;
        });
    }
    
    // Ordenar por fecha
    cronogramasFiltrados.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    
    const container = document.getElementById('cronogramasList');
    const emptyState = document.getElementById('emptyState');
    
    if (cronogramasFiltrados.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    // Agrupar por fecha
    const porFecha = cronogramasFiltrados.reduce((acc, evento) => {
        const fecha = evento.fecha;
        if (!acc[fecha]) acc[fecha] = [];
        acc[fecha].push(evento);
        return acc;
    }, {});
    
    container.innerHTML = Object.keys(porFecha).map(fecha => {
        const eventos = porFecha[fecha];
        const fechaObj = new Date(fecha + 'T00:00:00');
        const fechaFormato = fechaObj.toLocaleDateString('es-ES', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        
        return `
            <div class="fecha-grupo">
                <h3 class="fecha-titulo">📅 ${fechaFormato}</h3>
                <div class="eventos-dia">
                    ${eventos.map(evento => `
                        <div class="evento-card ${evento.tipo_evento}">
                            <div class="evento-header">
                                <span class="evento-tipo ${evento.tipo_evento}">
                                    ${getTipoIcon(evento.tipo_evento)} ${evento.tipo_evento}
                                </span>
                                <div class="evento-actions">
                                    ${evento.visible_estudiantes ? '<span class="badge-visible">👁️ Visible</span>' : '<span class="badge-privado">🔒 Privado</span>'}
                                    <button class="btn-icon" onclick="editarEvento(${evento.id})">✏️</button>
                                    <button class="btn-icon" onclick="eliminarEvento(${evento.id})">🗑️</button>
                                </div>
                            </div>
                            <h4 class="evento-titulo">${evento.titulo}</h4>
                            <p class="evento-descripcion">${evento.descripcion || 'Sin descripción'}</p>
                            <div class="evento-footer">
                                <span>⏰ ${evento.hora_inicio} - ${evento.hora_fin}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
    
    actualizarEstadisticas(cronogramasFiltrados);
}

// ========== EDITAR EVENTO ==========
function editarEvento(eventoId) {
    const evento = cronogramas.find(c => c.id == eventoId);
    if (!evento) return;
    
    document.getElementById('modalTitulo').textContent = '✏️ Editar Evento';
    document.getElementById('eventoId').value = evento.id;
    document.getElementById('tipoEvento').value = evento.tipo_evento;
    document.getElementById('titulo').value = evento.titulo;
    document.getElementById('descripcion').value = evento.descripcion || '';
    document.getElementById('fecha').value = evento.fecha;
    document.getElementById('horaInicio').value = evento.hora_inicio;
    document.getElementById('horaFin').value = evento.hora_fin;
    document.getElementById('visibleEstudiantes').checked = evento.visible_estudiantes;
    
    document.getElementById('modalEvento').style.display = 'flex';
}

// ========== ELIMINAR EVENTO ==========
function eliminarEvento(eventoId) {
    if (!confirm('¿Estás seguro de eliminar este evento?')) return;
    
    cronogramas = cronogramas.filter(c => c.id != eventoId);
    guardarCronogramas();
    renderizarCronograma();
    mostrarNotificacion('✅ Evento eliminado', 'success');
}

// ========== ACTUALIZAR ESTADÍSTICAS ==========
function actualizarEstadisticas(filtrados) {
    document.getElementById('totalEventos').textContent = cronogramas.length;
    document.getElementById('eventosPublicos').textContent = cronogramas.filter(c => c.visible_estudiantes).length;
    document.getElementById('eventosMes').textContent = filtrados.length;
}

// ========== UTILIDADES ==========
function getTipoIcon(tipo) {
    const iconos = {
        'tema': '📖',
        'tarea': '📝',
        'exposicion': '🎤',
        'examen': '📋',
        'evento': '📅',
        'clase': '👨‍🏫',
        'personal': '🔒'
    };
    return iconos[tipo] || '📅';
}

function mostrarNotificacion(mensaje, tipo) {
    const notification = document.getElementById('notification');
    notification.textContent = mensaje;
    notification.className = `notification ${tipo}`;
    notification.style.display = 'block';

    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// ========== HACER FUNCIONES GLOBALES ==========
window.abrirModalCrear = abrirModalCrear;
window.cerrarModal = cerrarModal;
window.editarEvento = editarEvento;
window.eliminarEvento = eliminarEvento;*/
const STORAGE_KEY = "cronogramaEscolar";

function obtenerEventos() {
  const datos = localStorage.getItem(STORAGE_KEY);
  return datos ? JSON.parse(datos) : [];
}

function guardarEventos(eventos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(eventos));
}

function mostrarNotificacion(mensaje) {
  const noti = document.getElementById("notification");
  noti.textContent = mensaje;
  noti.classList.add("show");
  setTimeout(() => noti.classList.remove("show"), 3000);
}

function renderEventos() {
  const contenedor = document.getElementById("teacherEvents");
  const eventos = obtenerEventos();
  contenedor.innerHTML = "";

  if (eventos.length === 0) {
    contenedor.innerHTML = `<div class="empty">No hay eventos registrados</div>`;
    return;
  }

  eventos.forEach(e => {
    const tipoClase = `event-${e.tipo}`;
    const div = document.createElement("div");
    div.className = `event-card ${tipoClase}`;
    div.innerHTML = `
      <div class="title">${e.titulo}</div>
      <div class="meta">${e.fecha} — ${e.tipo}</div>
      <div class="meta">${e.descripcion || "Sin descripción"}</div>
    `;
    contenedor.appendChild(div);
  });
}

function guardarEvento(e) {
  e.preventDefault();
  const eventos = obtenerEventos();

  const nuevoEvento = {
    id: eventos.length + 1,
    titulo: document.getElementById("title").value,
    fecha: document.getElementById("date").value,
    tipo: document.getElementById("type").value,
    descripcion: document.getElementById("description").value,
    visible: document.getElementById("visible").checked
  };

  eventos.push(nuevoEvento);
  guardarEventos(eventos);
  mostrarNotificacion("Evento agregado correctamente");
  e.target.reset();
  renderEventos();
}

document.getElementById("eventForm").onsubmit = guardarEvento;
renderEventos();

let mesActual = new Date().getMonth();
let añoActual = new Date().getFullYear();

function generarCalendarioMaestro(mes, año) {
  const tabla = document.getElementById("calendarBody");
  const encabezado = document.getElementById("monthYear");
  const mostrar = document.getElementById("showActivities").checked;
  const eventos = obtenerEventos();

  tabla.innerHTML = "";
  const primerDia = new Date(año, mes, 1).getDay();
  const diasMes = new Date(año, mes + 1, 0).getDate();
  const nombreMes = new Date(año, mes).toLocaleString("es", { month: "long" });

  encabezado.textContent = `${nombreMes.toUpperCase()} ${año}`;

  let dia = 1;
  for (let i = 0; i < 6; i++) {
    const fila = document.createElement("tr");

    for (let j = 1; j <= 7; j++) {
      const celda = document.createElement("td");
      const diaSemana = (j + 6) % 7;
      const esPrimeraFila = i === 0 && diaSemana < primerDia;

      if (esPrimeraFila || dia > diasMes) {
        celda.innerHTML = "";
      } else {
        celda.innerHTML = `<div class="date-num">${dia}</div>`;
        const fechaActual = `${año}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

        if (mostrar) {
          const eventosDelDia = eventos.filter(e => e.fecha === fechaActual);
          eventosDelDia.forEach(e => {
            celda.classList.add(`event-${e.tipo}`);
            celda.innerHTML += `<div class="meta">${e.titulo}</div>`;
          });
        }

        const hoy = new Date();
        if (dia === hoy.getDate() && mes === hoy.getMonth() && año === hoy.getFullYear()) {
          celda.classList.add("today");
        }

        dia++;
      }

      fila.appendChild(celda);
    }

    tabla.appendChild(fila);
    if (dia > diasMes) break;
  }
}

document.getElementById("prevMonth").onclick = () => generarCalendarioMaestro(--mesActual, añoActual);
document.getElementById("nextMonth").onclick = () => generarCalendarioMaestro(++mesActual, añoActual);
document.getElementById("showActivities").onchange = () => generarCalendarioMaestro(mesActual, añoActual);

generarCalendarioMaestro(mesActual, añoActual);


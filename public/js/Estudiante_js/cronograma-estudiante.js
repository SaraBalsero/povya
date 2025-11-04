/**
 * ==============================================================
 * cronograma-estudiante.js - Ver cronograma del maestro
 * Ubicación: C:\xampp\htdocs\povya\public\js\Estudiante_js\cronograma-estudiante.js
 * Sistema: Lee de sessionStorage eventos públicos del maestro
 * ==============================================================

// ========== VARIABLES GLOBALES ==========
let estudianteId = null;
let cronogramas = [];
let cronogramasPersonales = [];
let session = JSON.parse(localStorage.getItem('session') || '{}');
const STORAGE_KEY = 'povya_cronogramas';
const STORAGE_KEY_PERSONAL = 'povya_cronogramas_personales';

// ========== VERIFICACIÓN DE SESIÓN ==========
document.addEventListener('DOMContentLoaded', async () => {
    if (!session.user_id || session.tipo_cuenta !== 'estudiante') {
        alert('⚠️ Debes iniciar sesión como estudiante');
        window.location.href = '../login.html';
        return; 
    }

    estudianteId = session.user_id;

    // Cargar cronogramas
    cargarCronogramas();
    renderizarCronograma();
    
    // Event listeners
    document.getElementById('filtroTipo').addEventListener('change', renderizarCronograma);
    document.getElementById('filtroMes').addEventListener('change', renderizarCronograma);
    document.getElementById('mostrarPersonales').addEventListener('change', renderizarCronograma);
});

// ========== CARGAR CRONOGRAMAS ==========
function cargarCronogramas() {
    // Cargar cronogramas del maestro (públicos)
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
        const allCronogramas = JSON.parse(stored);
        // Solo los visibles para estudiantes
        cronogramas = allCronogramas.filter(c => c.visible_estudiantes === true);
    } else {
        cronogramas = [];
    }
    
    // Cargar cronogramas personales del estudiante
    const storedPersonal = sessionStorage.getItem(STORAGE_KEY_PERSONAL);
    if (storedPersonal) {
        const allPersonales = JSON.parse(storedPersonal);
        cronogramasPersonales = allPersonales.filter(c => c.usuario_id == estudianteId);
    } else {
        cronogramasPersonales = [];
    }
    
    console.log('📅 Cronogramas del maestro:', cronogramas.length);
    console.log('📝 Cronogramas personales:', cronogramasPersonales.length);
}

// ========== GUARDAR CRONOGRAMAS PERSONALES ==========
function guardarCronogramasPersonales() {
    const stored = sessionStorage.getItem(STORAGE_KEY_PERSONAL);
    let allPersonales = stored ? JSON.parse(stored) : [];
    
    // Quitar los del estudiante actual
    allPersonales = allPersonales.filter(c => c.usuario_id != estudianteId);
    
    // Agregar los actualizados
    allPersonales.push(...cronogramasPersonales);
    
    sessionStorage.setItem(STORAGE_KEY_PERSONAL, JSON.stringify(allPersonales));
    console.log('💾 Cronogramas personales guardados');
}

// ========== ABRIR MODAL CREAR PERSONAL ==========
function abrirModalCrear() {
    document.getElementById('modalTitulo').textContent = '➕ Crear Evento Personal';
    document.getElementById('eventoForm').reset();
    document.getElementById('eventoId').value = '';
    document.getElementById('modalEvento').style.display = 'flex';
}

// ========== CERRAR MODAL ==========
function cerrarModal() {
    document.getElementById('modalEvento').style.display = 'none';
}

// ========== GUARDAR EVENTO PERSONAL ==========
document.getElementById('eventoForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const eventoId = document.getElementById('eventoId').value;
    const evento = {
        id: eventoId || Date.now(),
        usuario_id: estudianteId,
        tipo_evento: document.getElementById('tipoEvento').value,
        titulo: document.getElementById('titulo').value,
        descripcion: document.getElementById('descripcion').value,
        fecha: document.getElementById('fecha').value,
        hora_inicio: document.getElementById('horaInicio').value,
        hora_fin: document.getElementById('horaFin').value,
        visible_estudiantes: false, // Siempre falso para estudiantes
        fecha_creacion: eventoId ? (cronogramasPersonales.find(c => c.id == eventoId)?.fecha_creacion || new Date().toISOString()) : new Date().toISOString()
    };
    
    if (eventoId) {
        // Editar
        const index = cronogramasPersonales.findIndex(c => c.id == eventoId);
        if (index !== -1) {
            cronogramasPersonales[index] = evento;
        }
    } else {
        // Crear
        cronogramasPersonales.push(evento);
    }
    
    guardarCronogramasPersonales();
    renderizarCronograma();
    cerrarModal();
    mostrarNotificacion('✅ Evento personal guardado', 'success');
});

// ========== RENDERIZAR CRONOGRAMA ==========
function renderizarCronograma() {
    const filtroTipo = document.getElementById('filtroTipo').value;
    const filtroMes = document.getElementById('filtroMes').value;
    const mostrarPersonales = document.getElementById('mostrarPersonales').checked;
    
    // Combinar cronogramas del maestro y personales
    let todosCronogramas = [...cronogramas];
    if (mostrarPersonales) {
        todosCronogramas.push(...cronogramasPersonales);
    }
    
    let cronogramasFiltrados = todosCronogramas;
    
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
                    ${eventos.map(evento => {
                        const esPersonal = cronogramasPersonales.some(c => c.id === evento.id);
                        return `
                        <div class="evento-card ${evento.tipo_evento} ${esPersonal ? 'personal' : ''}">
                            <div class="evento-header">
                                <span class="evento-tipo ${evento.tipo_evento}">
                                    ${getTipoIcon(evento.tipo_evento)} ${evento.tipo_evento}
                                </span>
                                <div class="evento-actions">
                                    ${esPersonal ? `
                                        <span class="badge-personal">📝 Personal</span>
                                        <button class="btn-icon" onclick="editarEventoPersonal(${evento.id})">✏️</button>
                                        <button class="btn-icon" onclick="eliminarEventoPersonal(${evento.id})">🗑️</button>
                                    ` : '<span class="badge-maestro">👨‍🏫 Maestro</span>'}
                                </div>
                            </div>
                            <h4 class="evento-titulo">${evento.titulo}</h4>
                            <p class="evento-descripcion">${evento.descripcion || 'Sin descripción'}</p>
                            <div class="evento-footer">
                                <span>⏰ ${evento.hora_inicio} - ${evento.hora_fin}</span>
                            </div>
                        </div>
                    `}).join('')}
                </div>
            </div>
        `;
    }).join('');
    
    actualizarEstadisticas(cronogramasFiltrados);
}

// ========== EDITAR EVENTO PERSONAL ==========
function editarEventoPersonal(eventoId) {
    const evento = cronogramasPersonales.find(c => c.id == eventoId);
    if (!evento) return;
    
    document.getElementById('modalTitulo').textContent = '✏️ Editar Evento Personal';
    document.getElementById('eventoId').value = evento.id;
    document.getElementById('tipoEvento').value = evento.tipo_evento;
    document.getElementById('titulo').value = evento.titulo;
    document.getElementById('descripcion').value = evento.descripcion || '';
    document.getElementById('fecha').value = evento.fecha;
    document.getElementById('horaInicio').value = evento.hora_inicio;
    document.getElementById('horaFin').value = evento.hora_fin;
    
    document.getElementById('modalEvento').style.display = 'flex';
}

// ========== ELIMINAR EVENTO PERSONAL ==========
function eliminarEventoPersonal(eventoId) {
    if (!confirm('¿Estás seguro de eliminar este evento personal?')) return;
    
    cronogramasPersonales = cronogramasPersonales.filter(c => c.id != eventoId);
    guardarCronogramasPersonales();
    renderizarCronograma();
    mostrarNotificacion('✅ Evento eliminado', 'success');
}

// ========== ACTUALIZAR ESTADÍSTICAS ==========
function actualizarEstadisticas(filtrados) {
    document.getElementById('totalEventos').textContent = cronogramas.length;
    document.getElementById('eventosPersonales').textContent = cronogramasPersonales.length;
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
window.editarEventoPersonal = editarEventoPersonal;
window.eliminarEventoPersonal = eliminarEventoPersonal;*/

const STORAGE_KEY = "cronogramaEscolar";
const PERSONAL_KEY = "recordatoriosEstudiante";

function obtenerEventosMaestro() {
  const datos = localStorage.getItem(STORAGE_KEY);
  return datos ? JSON.parse(datos).filter(e => e.visible) : [];
}

function obtenerRecordatorios() {
  const datos = localStorage.getItem(PERSONAL_KEY);
  return datos ? JSON.parse(datos) : [];
}

function guardarRecordatorios(recordatorios) {
  localStorage.setItem(PERSONAL_KEY, JSON.stringify(recordatorios));
}

function mostrarNotificacion(mensaje) {
  const noti = document.getElementById("notification");
  noti.textContent = mensaje;
  noti.classList.add("show");
  setTimeout(() => noti.classList.remove("show"), 3000);
}

function renderRecordatorios() {
  const contenedor = document.getElementById("personalList");
  const recordatorios = obtenerRecordatorios();
  contenedor.innerHTML = "";

  if (recordatorios.length === 0) {
    contenedor.innerHTML = `<div class="empty">No tienes recordatorios personales</div>`;
    return;
  }

  recordatorios.forEach(r => {
    const div = document.createElement("div");
    div.className = "event-card";
    div.innerHTML = `
      <div class="title">${r.titulo}</div>
      <div class="meta">${r.fecha}</div>
      <div class="meta">${r.notas || "Sin notas"}</div>
    `;
    contenedor.appendChild(div);
  });
}

function guardarRecordatorio(e) {
  e.preventDefault();
  const recordatorios = obtenerRecordatorios();

  const nuevo = {
    id: recordatorios.length + 1,
    titulo: document.getElementById("pTitle").value,
    fecha: document.getElementById("pDate").value,
    notas: document.getElementById("pNotes").value
  };

  recordatorios.push(nuevo);
  guardarRecordatorios(recordatorios);
  mostrarNotificacion("Recordatorio guardado");
  e.target.reset();
  renderRecordatorios();
}

document.getElementById("personalForm").onsubmit = guardarRecordatorio;
renderRecordatorios();
let mesActual = new Date().getMonth();
let añoActual = new Date().getFullYear();

function generarCalendarioEstudiante(mes, año) {
  const tabla = document.getElementById("calendarBodyS");
  const encabezado = document.getElementById("monthYearS");
  const mostrarActividades = document.getElementById("studentShowActivities").checked;
  const eventos = obtenerEventosMaestro();

  tabla.innerHTML = "";
  const primerDia = new Date(año, mes, 1).getDay(); // 0 = domingo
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

        if (mostrarActividades) {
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

document.getElementById("prevMonthS").onclick = () => generarCalendarioEstudiante(--mesActual, añoActual);
document.getElementById("nextMonthS").onclick = () => generarCalendarioEstudiante(++mesActual, añoActual);
document.getElementById("studentShowActivities").onchange = () => generarCalendarioEstudiante(mesActual, añoActual);

generarCalendarioEstudiante(mesActual, añoActual);


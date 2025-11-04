/**
 * ==============================================================
 * calendario.js - Gestión del calendario escolar COMPLETO
 * Ubicación: C:\xampp\htdocs\povya\public\js\Directiva_js\calendario.js
 * ==============================================================
 * Funcionalidades: Crear, editar, eliminar eventos del calendario
 * ==============================================================

console.log('🚀 calendario.js cargado');

// ==============================================================
// VARIABLES GLOBALES
// ==============================================================
let eventosData = [];
let eventoEditando = null;
let mesActual = new Date().getMonth();
let añoActual = new Date().getFullYear();

// ==============================================================
// OBTENER INSTITUCIÓN Y USUARIO ID
// ==============================================================
function obtenerInstitucionId() {
    return sessionStorage.getItem('institucion_id') || localStorage.getItem('institucion_id');
}

function obtenerUsuarioId() {
    return sessionStorage.getItem('usuario_id') || localStorage.getItem('user_id');
}

// ==============================================================
// CARGAR EVENTOS DEL CALENDARIO
// ==============================================================
async function cargarEventos() {
    try {
        console.log('📅 Cargando eventos del calendario...');
        
        const institucionId = obtenerInstitucionId();
        if (!institucionId) {
            console.error('❌ No se encontró institucion_id');
            return;
        }
        
        const response = await fetch(`../../api/compartido/get_calendario_escolar.php?institucion_id=${institucionId}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        eventosData = result.data;
        console.log('✅ Eventos cargados:', eventosData.length);
        
        // Actualizar estadísticas
        actualizarEstadisticas();
        
        // Renderizar eventos
        renderizarEventos();
        
        // Actualizar mes actual
        actualizarMesActual();
        
    } catch (error) {
        console.error('❌ Error al cargar eventos:', error);
        mostrarNotificacion('Error al cargar eventos: ' + error.message, 'error');
    }
}

// ==============================================================
// ACTUALIZAR ESTADÍSTICAS
// ==============================================================
function actualizarEstadisticas() {
    const total = eventosData.length;
    const academicos = eventosData.filter(e => e.tipo_evento === 'academico').length;
    const institucionales = eventosData.filter(e => e.tipo_evento === 'institucional').length;
    const festivos = eventosData.filter(e => e.tipo_evento === 'festivo').length;
    
    document.getElementById('totalEventos').textContent = total;
    document.getElementById('eventosAcademicos').textContent = academicos;
    document.getElementById('eventosInstitucionales').textContent = institucionales;
    document.getElementById('eventosFestivos').textContent = festivos;
}

// ==============================================================
// ACTUALIZAR MES ACTUAL
// ==============================================================
function actualizarMesActual() {
    const meses = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    
    const currentMonthEl = document.getElementById('currentMonth');
    if (currentMonthEl) {
        currentMonthEl.textContent = `${meses[mesActual]} ${añoActual}`;
    }
}

// ==============================================================
// NAVEGACIÓN DE MESES
// ==============================================================
document.addEventListener('DOMContentLoaded', function() {
    const prevBtn = document.getElementById('prevMonth');
    const nextBtn = document.getElementById('nextMonth');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            mesActual--;
            if (mesActual < 0) {
                mesActual = 11;
                añoActual--;
            }
            actualizarMesActual();
            renderizarEventos();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            mesActual++;
            if (mesActual > 11) {
                mesActual = 0;
                añoActual++;
            }
            actualizarMesActual();
            renderizarEventos();
        });
    }
});

// ==============================================================
// RENDERIZAR EVENTOS
// ==============================================================
function renderizarEventos(eventosFiltrados = null) {
    const container = document.getElementById('eventsList');
    if (!container) return;
    
    const eventos = eventosFiltrados || eventosData;
    
    // Filtrar eventos del mes actual
    const eventosMes = eventos.filter(evento => {
        const fechaEvento = new Date(evento.fecha_inicio);
        return fechaEvento.getMonth() === mesActual && fechaEvento.getFullYear() === añoActual;
    });
    
    if (eventosMes.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #999;">
                <div style="font-size: 48px; margin-bottom: 15px;">📅</div>
                <p>No hay eventos programados para este mes</p>
            </div>
        `;
        return;
    }
    
    // Ordenar por fecha
    eventosMes.sort((a, b) => new Date(a.fecha_inicio) - new Date(b.fecha_inicio));
    
    container.innerHTML = eventosMes.map(evento => {
        const color = getTipoColor(evento.tipo_evento);
        const icon = getTipoIcon(evento.tipo_evento);
        
        return `
            <div class="event-card" style="border-left: 4px solid ${color};">
                <div class="event-header">
                    <div>
                        <span style="font-size: 20px;">${icon}</span>
                        <span class="event-type" style="color: ${color}; font-weight: 600;">
                            ${evento.tipo_evento.toUpperCase()}
                        </span>
                    </div>
                    <div>
                        <button class="btn-icon" onclick="abrirModalEditar(${evento.id})" title="Editar">✏️</button>
                        <button class="btn-icon" onclick="confirmarEliminar(${evento.id})" title="Eliminar">🗑️</button>
                    </div>
                </div>
                
                <h3 class="event-title">${evento.titulo}</h3>
                <p class="event-description">${evento.descripcion || 'Sin descripción'}</p>
                
                <div class="event-footer">
                    <span>📅 ${formatFecha(evento.fecha_inicio)}</span>
                    ${evento.fecha_fin ? `<span>→ ${formatFecha(evento.fecha_fin)}</span>` : ''}
                    ${evento.creado_por_nombre ? `<span style="color: #999;">por ${evento.creado_por_nombre}</span>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// ==============================================================
// FUNCIONES AUXILIARES
// ==============================================================
function getTipoColor(tipo) {
    const colores = {
        'academico': '#f44336',
        'institucional': '#ff9800',
        'festivo': '#9c27b0',
        'deportivo': '#4caf50',
        'cultural': '#2f80ed'
    };
    return colores[tipo] || '#999';
}

function getTipoIcon(tipo) {
    const iconos = {
        'academico': '📚',
        'institucional': '🏛️',
        'festivo': '🎉',
        'deportivo': '⚽',
        'cultural': '🎭'
    };
    return iconos[tipo] || '📅';
}

function formatFecha(fecha) {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
    });
}

// ==============================================================
// FILTROS
// ==============================================================
document.addEventListener('DOMContentLoaded', function() {
    const tipoFilter = document.getElementById('tipoFilter');
    if (tipoFilter) {
        tipoFilter.addEventListener('change', aplicarFiltros);
    }
});

function aplicarFiltros() {
    const tipoFiltro = document.getElementById('tipoFilter').value;
    
    const eventosFiltrados = eventosData.filter(evento => {
        return !tipoFiltro || evento.tipo_evento === tipoFiltro;
    });
    
    renderizarEventos(eventosFiltrados);
}

// ==============================================================
// ABRIR MODAL NUEVO
// ==============================================================
function abrirModalNuevo() {
    eventoEditando = null;
    document.getElementById('modalTitle').textContent = 'Agregar Evento';
    document.getElementById('eventoForm').reset();
    document.getElementById('eventoId').value = '';
    document.getElementById('eventoModal').style.display = 'flex';
}

// ==============================================================
// ABRIR MODAL EDITAR
// ==============================================================
function abrirModalEditar(eventoId) {
    eventoEditando = eventosData.find(e => e.id === eventoId);
    
    if (!eventoEditando) {
        mostrarNotificacion('Evento no encontrado', 'error');
        return;
    }
    
    document.getElementById('modalTitle').textContent = 'Editar Evento';
    document.getElementById('eventoId').value = eventoEditando.id;
    document.getElementById('titulo').value = eventoEditando.titulo;
    document.getElementById('fecha').value = eventoEditando.fecha_inicio;
    document.getElementById('tipo').value = eventoEditando.tipo_evento;
    document.getElementById('descripcion').value = eventoEditando.descripcion || '';
    document.getElementById('icono').value = getTipoIcon(eventoEditando.tipo_evento);
    
    document.getElementById('eventoModal').style.display = 'flex';
}

// ==============================================================
// CERRAR MODAL
// ==============================================================
function cerrarModal() {
    document.getElementById('eventoModal').style.display = 'none';
    eventoEditando = null;
}

// ==============================================================
// GUARDAR EVENTO
// ==============================================================
async function guardarEvento(event) {
    event.preventDefault();
    
    try {
        const eventoId = document.getElementById('eventoId').value;
        const titulo = document.getElementById('titulo').value;
        const fecha = document.getElementById('fecha').value;
        const tipo = document.getElementById('tipo').value;
        const descripcion = document.getElementById('descripcion').value;
        
        const datos = {
            institucion_id: obtenerInstitucionId(),
            titulo,
            descripcion,
            fecha_inicio: fecha,
            fecha_fin: null,
            tipo_evento: tipo,
            visible_para: 'todos',
            creado_por: obtenerUsuarioId()
        };
        
        console.log('📤 Guardando evento:', datos);
        
        const response = await fetch('../../api/directiva/crear_evento_calendario.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        mostrarNotificacion(
            eventoId ? 'Evento actualizado correctamente' : 'Evento creado correctamente',
            'success'
        );
        
        cerrarModal();
        cargarEventos();
        
    } catch (error) {
        console.error('❌ Error al guardar:', error);
        mostrarNotificacion('Error al guardar: ' + error.message, 'error');
    }
}

// ==============================================================
// CONFIRMAR ELIMINAR
// ==============================================================
function confirmarEliminar(eventoId) {
    const evento = eventosData.find(e => e.id === eventoId);
    
    if (!evento) return;
    
    if (confirm(`¿Estás seguro de eliminar el evento "${evento.titulo}"?`)) {
        eliminarEvento(eventoId);
    }
}

// ==============================================================
// ELIMINAR EVENTO
// ==============================================================
function eliminarEvento(eventoId) {
    // NOTA: Necesitas crear api/directiva/eliminar_evento.php
    mostrarNotificacion('Funcionalidad de eliminar próximamente', 'warning');
}

// ==============================================================
// MOSTRAR NOTIFICACIÓN
// ==============================================================
function mostrarNotificacion(mensaje, tipo = 'success') {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    notification.textContent = mensaje;
    notification.className = `notification ${tipo}`;
    notification.style.display = 'block';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// ==============================================================
// INICIALIZAR
// ==============================================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 Página de calendario cargada');
    cargarEventos();
}); */
const STORAGE_KEY = "eventosEscolares";

function obtenerEventos() {
  const datos = localStorage.getItem(STORAGE_KEY);
  return datos ? JSON.parse(datos) : [];
}

function guardarEventos(eventos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(eventos));
}

function formatearTipo(tipo) {
  switch (tipo) {
    case "academico": return "Académico";
    case "institucional": return "Institucional";
    case "festivo": return "Festivo";
    case "deportivo": return "Deportivo";
    case "cultural": return "Cultural";
    default: return "Otro";
  }
}

function renderResumen() {
  const eventos = obtenerEventos();
  document.getElementById("totalEventos").textContent = eventos.length;
  document.getElementById("eventosAcademicos").textContent = eventos.filter(e => e.tipo === "academico").length;
  document.getElementById("eventosInstitucionales").textContent = eventos.filter(e => e.tipo === "institucional").length;
  document.getElementById("eventosFestivos").textContent = eventos.filter(e => e.tipo === "festivo").length;
}

function renderEventos(mesActual) {
  const tipo = document.getElementById("tipoFilter").value;
  const eventos = obtenerEventos().filter(e => {
    const fecha = new Date(e.fecha);
    return fecha.getMonth() === mesActual && (!tipo || e.tipo === tipo);
  });

  const contenedor = document.getElementById("eventsList");
  contenedor.innerHTML = "";

  if (eventos.length === 0) {
    contenedor.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <h3>No hay eventos este mes</h3>
        <p>Agrega nuevos eventos para comenzar</p>
      </div>
    `;
    return;
  }

  eventos.forEach(e => {
    const tipoClase = `tipo-${e.tipo}`;
    const div = document.createElement("div");
    div.className = `event-card ${tipoClase}`;
    div.innerHTML = `
      <div class="event-header">
        <h3 class="event-title">${e.titulo}</h3>
        <div class="event-date">${e.fecha}</div>
      </div>
      <p class="event-description">${e.descripcion}</p>
      <div class="event-footer">
        <span class="event-type ${tipoClase}">${formatearTipo(e.tipo)}</span>
        <span class="event-icon">${e.icono}</span>
      </div>
    `;
    contenedor.appendChild(div);
  });
}

function abrirModalNuevo() {
  document.getElementById("eventoModal").classList.add("show");
  document.getElementById("eventoForm").reset();
  document.getElementById("eventoId").value = "";
}

function cerrarModal() {
  document.getElementById("eventoModal").classList.remove("show");
}

function guardarEvento(e) {
  e.preventDefault();
  const eventos = obtenerEventos();
  const nuevoEvento = {
    id: eventos.length + 1,
    titulo: document.getElementById("titulo").value,
    fecha: document.getElementById("fecha").value,
    tipo: document.getElementById("tipo").value,
    descripcion: document.getElementById("descripcion").value,
    icono: document.getElementById("icono").value || "📅"
  };

  eventos.push(nuevoEvento);
  guardarEventos(eventos);
  cerrarModal();
  renderResumen();
  renderEventos(mesActual);
  mostrarNotificacion("Evento guardado correctamente");
}

function mostrarNotificacion(mensaje) {
  const noti = document.getElementById("notification");
  noti.textContent = mensaje;
  noti.classList.add("visible");
  setTimeout(() => noti.classList.remove("visible"), 3000);
}

let mesActual = new Date().getMonth();
document.getElementById("prevMonth").onclick = () => actualizarMes(--mesActual);
document.getElementById("nextMonth").onclick = () => actualizarMes(++mesActual);
document.getElementById("tipoFilter").onchange = () => renderEventos(mesActual);
document.getElementById("eventoForm").onsubmit = guardarEvento;

function actualizarMes(mes) {
  const nombreMes = new Date(2025, mes).toLocaleString("es", { month: "long" });
  document.getElementById("currentMonth").textContent = nombreMes.toUpperCase();
  renderEventos(mes);
}

renderResumen();
actualizarMes(mesActual);
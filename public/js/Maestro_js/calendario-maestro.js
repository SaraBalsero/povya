/**
 * ==============================================================
 * ARCHIVO: calendario-maestro.js
 * UBICACIÓN: C:\xampp\htdocs\povya\public\js\Maestro_js\calendario-maestro.js
 * PROPÓSITO: Ver calendario escolar institucional (solo lectura)
 * CONEXIÓN: Usa api/compartido/get_calendario_escolar.php
 * ==============================================================
 

// ========== VARIABLES GLOBALES ==========
let maestroId = null;
let institucionId = null;
let eventos = [];
let eventosFiltrados = [];
let mesActual = new Date().getMonth();
let anioActual = new Date().getFullYear();

// ========== VERIFICACIÓN DE SESIÓN ==========
document.addEventListener('DOMContentLoaded', async () => {
   /* const session = JSON.parse(localStorage.getItem('session') || '{}');
    
    if (!session.user_id || session.rol !== 'maestro') {
        alert('⚠️ Debes iniciar sesión como maestro');
        window.location.href = '../login.html';
        return;
    }

    maestroId = session.user_id;
    institucionId = session.institucion_id;

    // Event listeners
    document.getElementById('prevMonth').addEventListener('click', () => cambiarMes(-1));
    document.getElementById('nextMonth').addEventListener('click', () => cambiarMes(1));
    document.getElementById('tipoFilter').addEventListener('change', aplicarFiltros);

    // Cargar eventos
    await cargarEventosCalendario();
    actualizarResumenMensual();
    renderizarEventos();
});

// ========== CARGAR EVENTOS DEL CALENDARIO ==========
async function cargarEventosCalendario() {
    try {
        const response = await fetch(`../../api/compartido/get_calendario_escolar.php?institucion_id=${institucionId}`);
        const data = await response.json();

        if (data.success) {
            eventos = data.eventos;
            eventosFiltrados = eventos;
        }
    } catch (error) {
        console.error('Error al cargar calendario:', error);
    }
}

// ========== ACTUALIZAR RESUMEN MENSUAL ==========
function actualizarResumenMensual() {
    // Filtrar eventos del mes actual
    const eventosDelMes = eventosFiltrados.filter(evento => {
        const fechaEvento = new Date(evento.fecha);
        return fechaEvento.getMonth() === mesActual && fechaEvento.getFullYear() === anioActual;
    });

    const totalEventos = eventosDelMes.length;
    const academicos = eventosDelMes.filter(e => e.tipo_evento === 'academico').length;
    const institucionales = eventosDelMes.filter(e => e.tipo_evento === 'institucional').length;
    const festivos = eventosDelMes.filter(e => e.tipo_evento === 'festivo').length;

    document.getElementById('totalEventos').textContent = totalEventos;
    document.getElementById('eventosAcademicos').textContent = academicos;
    document.getElementById('eventosInstitucionales').textContent = institucionales;
    document.getElementById('eventosFestivos').textContent = festivos;

    // Actualizar título del mes
    const nombresMeses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                          'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    document.getElementById('currentMonth').textContent = `${nombresMeses[mesActual]} ${anioActual}`;
}

// ========== APLICAR FILTROS ==========
function aplicarFiltros() {
    const tipoFilter = document.getElementById('tipoFilter').value;

    eventosFiltrados = eventos.filter(evento => {
        return !tipoFilter || evento.tipo_evento === tipoFilter;
    });

    actualizarResumenMensual();
    renderizarEventos();
}

// ========== RENDERIZAR EVENTOS ==========
function renderizarEventos() {
    const container = document.getElementById('eventsList');

    // Filtrar eventos del mes actual
    const eventosDelMes = eventosFiltrados.filter(evento => {
        const fechaEvento = new Date(evento.fecha);
        return fechaEvento.getMonth() === mesActual && fechaEvento.getFullYear() === anioActual;
    });

    if (eventosDelMes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📅</div>
                <p>No hay eventos registrados para este mes</p>
            </div>
        `;
        return;
    }

    // Ordenar por fecha
    const eventosOrdenados = eventosDelMes.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

    container.innerHTML = eventosOrdenados.map(evento => {
        const colorPorTipo = {
            'academico': '#f44336',
            'institucional': '#ff9800',
            'festivo': '#9c27b0',
            'deportivo': '#4caf50',
            'cultural': '#2f80ed'
        };

        const iconoPorTipo = {
            'academico': '📚',
            'institucional': '🏛️',
            'festivo': '🎉',
            'deportivo': '⚽',
            'cultural': '🎭'
        };

        return `
            <div class="evento-card" style="border-left: 4px solid ${colorPorTipo[evento.tipo_evento] || '#ccc'}">
                <div class="evento-header">
                    <div class="evento-fecha">
                        <div class="fecha-dia">${new Date(evento.fecha).getDate()}</div>
                        <div class="fecha-mes">${new Date(evento.fecha).toLocaleDateString('es-ES', { month: 'short' })}</div>
                    </div>
                    <div class="evento-info">
                        <h3 class="evento-titulo">
                            ${iconoPorTipo[evento.tipo_evento] || '📌'} ${evento.titulo}
                        </h3>
                        <span class="evento-tipo" style="background: ${colorPorTipo[evento.tipo_evento] || '#ccc'}">
                            ${evento.tipo_evento}
                        </span>
                    </div>
                </div>
                <p class="evento-descripcion">${evento.descripcion || 'Sin descripción'}</p>
                <div class="evento-footer">
                    <span>📅 ${formatearFecha(evento.fecha)}</span>
                </div>
            </div>
        `;
    }).join('');
}

// ========== CAMBIAR MES ==========
function cambiarMes(direccion) {
    mesActual += direccion;
    
    if (mesActual < 0) {
        mesActual = 11;
        anioActual--;
    } else if (mesActual > 11) {
        mesActual = 0;
        anioActual++;
    }
    
    actualizarResumenMensual();
    renderizarEventos();
}

// ========== UTILIDADES ==========
function formatearFecha(fechaStr) {
    const fecha = new Date(fechaStr);
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return fecha.toLocaleDateString('es-ES', opciones);
}*/
const STORAGE_KEY = "eventosEscolares";

function obtenerEventos() {
  const datos = localStorage.getItem(STORAGE_KEY);
  return datos ? JSON.parse(datos) : [];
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
        <p>Consulta con la directiva para agregar eventos</p>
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

let mesActual = new Date().getMonth();
document.getElementById("prevMonth").onclick = () => actualizarMes(--mesActual);
document.getElementById("nextMonth").onclick = () => actualizarMes(++mesActual);
document.getElementById("tipoFilter").onchange = () => renderEventos(mesActual);

function actualizarMes(mes) {
  const nombreMes = new Date(2025, mes).toLocaleString("es", { month: "long" });
  document.getElementById("currentMonth").textContent = nombreMes.toUpperCase();
  renderEventos(mes);
}

renderResumen();
actualizarMes(mesActual);


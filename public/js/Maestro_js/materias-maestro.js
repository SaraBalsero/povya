/**
 * ==============================================================
 * ARCHIVO: materias-maestro.js
 * UBICACIÓN: C:\xampp\htdocs\povya\public\js\Maestro_js\materias-maestro.js
 * PROPÓSITO: Ver materias asignadas, horario semanal y estadísticas
 * ==============================================================
 */

// ========== VARIABLES GLOBALES ==========
let maestroId = null;
let materias = [];
let materiasFiltradas = [];
let horario = [];

// ========== VERIFICACIÓN DE SESIÓN ==========
document.addEventListener('DOMContentLoaded', async () => {
   /* const session = JSON.parse(localStorage.getItem('session') || '{}');
    
    if (!session.user_id || session.rol !== 'maestro') {
        alert('⚠️ Debes iniciar sesión como maestro');
        window.location.href = '../login.html';
        return;
    }*/

    maestroId = session.user_id;

    // Event listeners para filtros
    document.getElementById('searchInput').addEventListener('input', aplicarFiltros);
    document.getElementById('gradoFilter').addEventListener('change', aplicarFiltros);

    // Cargar datos
    await cargarMaterias();
    await cargarHorario();
    actualizarEstadisticas();
    renderizarHorario();
    renderizarMaterias();
    cargarGradosEnFiltro();
});

// ========== CARGAR MATERIAS ==========
async function cargarMaterias() {
    try {
        const response = await fetch(`../../api/maestro/get_mis_materias.php?maestro_id=${maestroId}`);
        const data = await response.json();

        if (data.success) {
            materias = data.materias;
            materiasFiltradas = materias;
        }
    } catch (error) {
        console.error('Error al cargar materias:', error);
    }
}

// ========== CARGAR HORARIO ==========
async function cargarHorario() {
    try {
        const response = await fetch(`../../api/maestro/get_horario_maestro.php?maestro_id=${maestroId}`);
        const data = await response.json();

        if (data.success) {
            horario = data.horario;
        }
    } catch (error) {
        console.error('Error al cargar horario:', error);
    }
}

// ========== ACTUALIZAR ESTADÍSTICAS ==========
function actualizarEstadisticas() {
    const totalMaterias = materiasFiltradas.length;
    
    // Calcular total de estudiantes (sumando de todas las materias)
    const totalEstudiantes = materiasFiltradas.reduce((sum, m) => sum + (parseInt(m.num_estudiantes) || 0), 0);
    
    // Calcular horas semanales desde el horario
    const horasSemanales = horario.length;
    
    // Promedio general (si existe en los datos)
    const promedioGeneral = materiasFiltradas.length > 0 
        ? Math.round(materiasFiltradas.reduce((sum, m) => sum + (parseFloat(m.promedio) || 0), 0) / materiasFiltradas.length)
        : 0;

    document.getElementById('totalMaterias').textContent = totalMaterias;
    document.getElementById('totalEstudiantes').textContent = totalEstudiantes;
    document.getElementById('horasSemanales').textContent = horasSemanales;
    document.getElementById('promedioGeneral').textContent = promedioGeneral;
}

// ========== CARGAR GRADOS EN FILTRO ==========
function cargarGradosEnFiltro() {
    const gradosUnicos = [...new Set(materias.map(m => m.grado))].sort();
    const selectGrado = document.getElementById('gradoFilter');
    
    gradosUnicos.forEach(grado => {
        const option = document.createElement('option');
        option.value = grado;
        option.textContent = grado;
        selectGrado.appendChild(option);
    });
}

// ========== APLICAR FILTROS ==========
function aplicarFiltros() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const gradoFilter = document.getElementById('gradoFilter').value;

    materiasFiltradas = materias.filter(materia => {
        const coincideBusqueda = materia.nombre.toLowerCase().includes(searchTerm) ||
                                 materia.grupo.toLowerCase().includes(searchTerm);
        
        const coincideGrado = !gradoFilter || materia.grado === gradoFilter;

        return coincideBusqueda && coincideGrado;
    });

    actualizarEstadisticas();
    renderizarMaterias();
}

// ========== RENDERIZAR HORARIO SEMANAL ==========
function renderizarHorario() {
    const tbody = document.getElementById('horarioTable');
    
    if (horario.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No hay horario asignado</td></tr>';
        return;
    }

    // Agrupar horario por hora de inicio
    const horarioPorHora = horario.reduce((acc, clase) => {
        const hora = clase.hora_inicio;
        if (!acc[hora]) {
            acc[hora] = {
                hora: hora,
                lunes: '',
                martes: '',
                miercoles: '',
                jueves: '',
                viernes: ''
            };
        }
        
        const dia = clase.dia.toLowerCase();
        acc[hora][dia] = `
            <div class="clase-cell">
                <strong>${clase.materia_nombre}</strong><br>
                <small>${clase.grupo_nombre}</small><br>
                <small>🚪 ${clase.salon || 'N/A'}</small>
            </div>
        `;
        
        return acc;
    }, {});

    // Ordenar por hora
    const horasOrdenadas = Object.keys(horarioPorHora).sort();

    tbody.innerHTML = horasOrdenadas.map(hora => {
        const fila = horarioPorHora[hora];
        return `
            <tr>
                <td class="hora-cell">${fila.hora}</td>
                <td>${fila.lunes || '-'}</td>
                <td>${fila.martes || '-'}</td>
                <td>${fila.miercoles || '-'}</td>
                <td>${fila.jueves || '-'}</td>
                <td>${fila.viernes || '-'}</td>
            </tr>
        `;
    }).join('');
}

// ========== RENDERIZAR MATERIAS ==========
function renderizarMaterias() {
    const container = document.getElementById('materiasList');
    const emptyState = document.getElementById('emptyState');

    if (materiasFiltradas.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    container.innerHTML = materiasFiltradas.map(materia => {
        // Encontrar horarios de esta materia
        const horariosMateria = horario.filter(h => h.materia_id === materia.materia_id);
        const horarioTexto = horariosMateria.length > 0 
            ? horariosMateria.map(h => `${h.dia} ${h.hora_inicio}-${h.hora_fin}`).join(', ')
            : 'Sin horario asignado';

        return `
            <div class="materia-card">
                <div class="materia-card-header">
                    <div class="materia-icon">${materia.icono || '📚'}</div>
                    <div class="materia-card-info">
                        <h3 class="materia-card-title">${materia.nombre}</h3>
                        <p class="materia-card-grupo">👥 ${materia.grupo} - ${materia.grado}</p>
                    </div>
                </div>
                
                <div class="materia-card-body">
                    <div class="materia-stat">
                        <span class="stat-icon">👨‍🎓</span>
                        <div>
                            <div class="stat-label">Estudiantes</div>
                            <div class="stat-value">${materia.num_estudiantes || 0}</div>
                        </div>
                    </div>
                    
                    <div class="materia-stat">
                        <span class="stat-icon">⏰</span>
                        <div>
                            <div class="stat-label">Horario</div>
                            <div class="stat-value small">${horarioTexto}</div>
                        </div>
                    </div>
                    
                    <div class="materia-stat">
                        <span class="stat-icon">🚪</span>
                        <div>
                            <div class="stat-label">Salón</div>
                            <div class="stat-value">${materia.salon || 'N/A'}</div>
                        </div>
                    </div>
                </div>
                
                <div class="materia-card-footer">
                    <button class="btn-detalle" onclick="verDetalle(${materia.materia_id})">
                        Ver Detalles
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// ========== VER DETALLE DE MATERIA ==========
function verDetalle(materiaId) {
    // Redirigir a planes de estudio con el ID de la materia
    window.location.href = `planes-maestro.html?materia_id=${materiaId}`;
}

// ========== NOTIFICACIONES ==========
function mostrarNotificacion(mensaje, tipo) {
    const notification = document.getElementById('notification');
    notification.textContent = mensaje;
    notification.className = `notification ${tipo}`;
    notification.style.display = 'block';

    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}
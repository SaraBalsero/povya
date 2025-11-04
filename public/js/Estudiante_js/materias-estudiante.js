/**
 * ==============================================================
 * ARCHIVO: materias-estudiante.js ACTUALIZADO
 * UBICACIÓN: C:\xampp\htdocs\povya\public\js\Estudiante_js\materias-estudiante.js
 * PROPÓSITO: Ver materias y horario del estudiante
 * ==============================================================
 */

// ========== VARIABLES GLOBALES ==========
let estudianteId = null;
let materias = [];
let materiasFiltradas = [];
let horario = [];
let session = JSON.parse(localStorage.getItem('session') || '{}');

// ========== VERIFICACIÓN DE SESIÓN ==========
document.addEventListener('DOMContentLoaded', async () => {
  /*  if (!session.user_id || session.tipo_cuenta !== 'estudiante') {
        alert('⚠️ Debes iniciar sesión como estudiante');
        window.location.href = '../login.html';
        return;
    }*/

    estudianteId = session.user_id;

    // Event listeners
    document.getElementById('searchInput').addEventListener('input', aplicarFiltros);
    document.getElementById('estadoFilter').addEventListener('change', aplicarFiltros);

    // Cargar datos
    await cargarMaterias();
    await cargarHorario();
    actualizarEstadisticas();
    renderizarHorario();
    renderizarMaterias();
});

// ========== CARGAR MATERIAS ==========
async function cargarMaterias() {
    try {
        const response = await fetch(`../../api/estudiante/get_mis_materias.php?estudiante_id=${estudianteId}`);
        const data = await response.json();

        if (data.success) {
            materias = data.materias || [];
            materiasFiltradas = materias;
        } else {
            console.warn(data.message);
        }
    } catch (error) {
        console.error('Error al cargar materias:', error);
    }
}

// ========== CARGAR HORARIO ==========
async function cargarHorario() {
    try {
        const response = await fetch(`../../api/estudiante/get_horario.php?estudiante_id=${estudianteId}`);
        const data = await response.json();

        if (data.success) {
            horario = data.horario || [];
        } else {
            console.warn(data.message);
        }
    } catch (error) {
        console.error('Error al cargar horario:', error);
    }
}

// ========== ACTUALIZAR ESTADÍSTICAS ==========
function actualizarEstadisticas() {
    const totalMaterias = materiasFiltradas.length;
    const horasSemanales = horario.length;
    
    // Calcular progreso promedio
    let progresoTotal = 0;
    let temasCompletados = 0;
    
    materiasFiltradas.forEach(materia => {
        if (materia.progreso) {
            progresoTotal += parseFloat(materia.progreso);
        }
        if (materia.temas_completados) {
            temasCompletados += parseInt(materia.temas_completados);
        }
    });
    
    const progresoPromedio = totalMaterias > 0 ? Math.round(progresoTotal / totalMaterias) : 0;

    document.getElementById('totalMaterias').textContent = totalMaterias;
    document.getElementById('horasSemanales').textContent = horasSemanales;
    document.getElementById('progresoPromedio').textContent = `${progresoPromedio}%`;
    document.getElementById('temasCompletados').textContent = temasCompletados;
}

// ========== APLICAR FILTROS ==========
function aplicarFiltros() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const estadoFilter = document.getElementById('estadoFilter').value;

    materiasFiltradas = materias.filter(materia => {
        const coincideBusqueda = materia.nombre.toLowerCase().includes(searchTerm);
        const coincideEstado = !estadoFilter || materia.estado === estadoFilter;

        return coincideBusqueda && coincideEstado;
    });

    actualizarEstadisticas();
    renderizarMaterias();
}

// ========== RENDERIZAR HORARIO ==========
function renderizarHorario() {
    const tbody = document.getElementById('horarioTable');
    
    if (horario.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No hay horario asignado</td></tr>';
        return;
    }

    // Agrupar por hora
    const horarioPorHora = {};
    
    horario.forEach(clase => {
        const hora = `${clase.hora_inicio} - ${clase.hora_fin}`;
        if (!horarioPorHora[hora]) {
            horarioPorHora[hora] = {
                hora: hora,
                Lunes: '',
                Martes: '',
                Miércoles: '',
                Jueves: '',
                Viernes: ''
            };
        }
        
        const dia = clase.dia_semana;
        if (horarioPorHora[hora][dia] !== undefined) {
            horarioPorHora[hora][dia] = `
                <div class="has-class" onclick="verMateriaDetalle('${clase.materia_id}')">
                    ${clase.materia_nombre}
                </div>
            `;
        }
    });

    // Ordenar y renderizar
    const horasOrdenadas = Object.keys(horarioPorHora).sort();
    
    tbody.innerHTML = horasOrdenadas.map(hora => {
        const fila = horarioPorHora[hora];
        return `
            <tr>
                <td>${fila.hora}</td>
                <td>${fila.Lunes || '-'}</td>
                <td>${fila.Martes || '-'}</td>
                <td>${fila.Miércoles || '-'}</td>
                <td>${fila.Jueves || '-'}</td>
                <td>${fila.Viernes || '-'}</td>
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
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;

    container.innerHTML = materiasFiltradas.map(materia => `
        <div class="materia-card">
            <div class="materia-header">
                <div class="materia-icon">📚</div>
                <div class="materia-info">
                    <h3 class="materia-nombre">${materia.nombre}</h3>
                    <p class="materia-maestro">👨‍🏫 ${materia.maestro_nombre}</p>
                </div>
            </div>
            
            <div class="materia-body">
                <div class="materia-stat">
                    <span class="stat-label">Progreso</span>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${materia.progreso || 0}%"></div>
                    </div>
                    <span class="stat-value">${materia.progreso || 0}%</span>
                </div>
                
                <div class="materia-stat">
                    <span class="stat-label">Temas completados</span>
                    <span class="stat-value">${materia.temas_completados || 0} / ${materia.total_temas || 0}</span>
                </div>
                
                ${materia.salon ? `
                <div class="materia-stat">
                    <span class="stat-label">Salón</span>
                    <span class="stat-value">${materia.salon}</span>
                </div>
                ` : ''}
            </div>
            
            <div class="materia-footer">
                <button class="btn-detalle" onclick="verMateriaDetalle('${materia.materia_id}')">
                    Ver Detalles
                </button>
            </div>
        </div>
    `).join('');
}

// ========== VER DETALLE DE MATERIA ==========
function verMateriaDetalle(materiaId) {
    window.location.href = `planes.html?materia_id=${materiaId}`;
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
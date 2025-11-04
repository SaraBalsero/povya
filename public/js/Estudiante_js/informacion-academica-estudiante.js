/**
 * ==============================================================
 * ARCHIVO: informacion-academica-estudiante.js
 * UBICACIÓN: C:\xampp\htdocs\povya\public\js\Estudiante_js\informacion-academica-estudiante.js
 * PROPÓSITO: Panel de información académica del estudiante
 * ==============================================================
 */

// ========== VARIABLES GLOBALES ==========
let estudianteId = null;
let grupoId = null;

// ========== VERIFICACIÓN DE SESIÓN ==========
document.addEventListener('DOMContentLoaded', async () => {
   /* const session = JSON.parse(localStorage.getItem('session') || '{}');
    
    if (!session.user_id || session.rol !== 'estudiante') {
        alert('⚠️ Debes iniciar sesión como estudiante');
        window.location.href = '../login.html';
        return;
    }*/

    estudianteId = session.user_id;

    // Cargar información del estudiante
    await cargarInformacionAcademica();
    await cargarProximosEventos();

    // Event listeners para las tarjetas
    document.getElementById('consultarNotas').addEventListener('click', (e) => {
        e.preventDefault();
        abrirMaster2000();
    });

    document.getElementById('horarioClases').addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'materias.html';
    });

    document.getElementById('misMaterias').addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'materias.html';
    });

    document.getElementById('tareasActividades').addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'cronograma.html';
    });
});

// ========== CARGAR INFORMACIÓN ACADÉMICA ==========
async function cargarInformacionAcademica() {
    try {
        const response = await fetch(`../../api/get_perfil.php?usuario_id=${estudianteId}`);
        const data = await response.json();

        if (data.success) {
            const estudiante = data.data;

            // Actualizar perfil del estudiante
            document.querySelector('.profile-name').textContent = estudiante.nombre_completo || 'Estudiante';
            document.querySelector('.profile-details .detail-item:nth-child(1) strong').nextSibling.textContent = 
                ' ' + (estudiante.grupo_completo || 'Sin asignar');
            document.querySelector('.profile-details .detail-item:nth-child(2) strong').nextSibling.textContent = 
                ' ' + (estudiante.codigo_estudiante || 'N/A');

            // Actualizar resumen académico
            const numMaterias = estudiante.materias ? estudiante.materias.length : 0;
            document.querySelector('.info-item:nth-child(1) .info-item-value').textContent = numMaterias;

            // Calcular horas semanales desde horario
            if (estudiante.horario_semanal) {
                const horasUnicas = new Set();
                estudiante.horario_semanal.forEach(h => {
                    horasUnicas.add(`${h.dia_semana}-${h.hora_inicio}`);
                });
                document.querySelector('.info-item:nth-child(3) .info-item-value').textContent = horasUnicas.size;
            }

            // Si hay materias, guardar grupo_id para eventos
            if (estudiante.materias && estudiante.materias.length > 0) {
                grupoId = estudiante.materias[0].grupo_id;
            }
        }
    } catch (error) {
        console.error('Error al cargar información:', error);
    }
}

// ========== CARGAR PRÓXIMOS EVENTOS ==========
async function cargarProximosEventos() {
    if (!grupoId) return;

    try {
        const response = await fetch(`../../api/estudiante/get_cronograma.php?grupo_id=${grupoId}`);
        const data = await response.json();

        if (data.success && data.cronograma.length > 0) {
            const container = document.querySelector('.event-list');
            container.innerHTML = '';

            // Filtrar eventos futuros y visibles
            const hoy = new Date();
            const eventosFuturos = data.cronograma
                .filter(e => e.visible_estudiante === 1 && new Date(e.fecha) >= hoy)
                .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
                .slice(0, 5); // Mostrar solo los 5 próximos

            if (eventosFuturos.length === 0) {
                container.innerHTML = '<p class="empty-message">No hay eventos próximos programados</p>';
                return;
            }

            eventosFuturos.forEach(evento => {
                const fecha = new Date(evento.fecha);
                const dia = fecha.getDate();
                const mes = fecha.toLocaleDateString('es-ES', { month: 'short' });

                const item = document.createElement('div');
                item.className = 'event-item';
                item.innerHTML = `
                    <div class="event-item-info">
                        <h3>${evento.titulo}</h3>
                        <p>${evento.descripcion || 'Sin descripción'}</p>
                    </div>
                    <div class="event-date-badge">${dia} ${mes}</div>
                `;
                container.appendChild(item);
            });
        }
    } catch (error) {
        console.error('Error al cargar eventos:', error);
    }
}

// ========== ABRIR MASTER2000 ==========
function abrirMaster2000() {
    alert('🔗 Redirigiendo a Master2000 para consultar tus calificaciones...\n\n(Esta funcionalidad requiere integración con Master2000)');
    // window.open('URL_DE_MASTER2000', '_blank');
}
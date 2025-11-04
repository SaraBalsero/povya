/**
 * ==============================================================
 * maestros-directivas.js - Gestión de maestros COMPLETO
 * Ubicación: C:\xampp\htdocs\povya\public\js\Directiva_js\maestros-directivas.js
 * ==============================================================
 * Funcionalidades: Listar, crear, editar y eliminar maestros
 * ==============================================================
 */

console.log('🚀 maestros-directivas.js cargado');

// ==============================================================
// VARIABLES GLOBALES
// ==============================================================
let maestrosData = [];
let maestroEditando = null;

// ==============================================================
// OBTENER INSTITUCIÓN ID
// ==============================================================
function obtenerInstitucionId() {
    return sessionStorage.getItem('institucion_id') || localStorage.getItem('institucion_id');
}

// ==============================================================
// CARGAR MAESTROS
// ==============================================================
async function cargarMaestros() {
    try {
        console.log('📥 Cargando maestros...');
        
        const institucionId = obtenerInstitucionId();
        if (!institucionId) {
            console.error('❌ No se encontró institucion_id');
            return;
        }
        
        const response = await fetch(`/povya/api/directiva/get_maestros.php?institucion_id=${institucionId}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        maestrosData = result.data;
        console.log('✅ Maestros cargados:', maestrosData.length);
        
        // Actualizar estadísticas
        actualizarEstadisticas();
        
        // Renderizar tabla
        renderizarTablaMaestros();
        
    } catch (error) {
        console.error('❌ Error al cargar maestros:', error);
        mostrarNotificacion('Error al cargar maestros: ' + error.message, 'error');
    }
}

// ==============================================================
// ACTUALIZAR ESTADÍSTICAS
// ==============================================================
function actualizarEstadisticas() {
    const total = maestrosData.length;
    const activos = maestrosData.filter(m => m.estado === 'activo').length;
    const materiasUnicas = [...new Set(maestrosData.map(m => m.area_ensenanza).filter(Boolean))];
    
    document.getElementById('totalMaestros').textContent = total;
    document.getElementById('maestrosActivos').textContent = activos;
    document.getElementById('totalMaterias').textContent = materiasUnicas.length;
    
    // Llenar filtro de materias
    const materiaFilter = document.getElementById('materiaFilter');
    if (materiaFilter) {
        materiaFilter.innerHTML = '<option value="">Todas las materias</option>';
        materiasUnicas.forEach(materia => {
            if (materia) {
                const option = document.createElement('option');
                option.value = materia;
                option.textContent = materia;
                materiaFilter.appendChild(option);
            }
        });
    }
}

// ==============================================================
// RENDERIZAR TABLA DE MAESTROS
// ==============================================================
function renderizarTablaMaestros(maestrosFiltrados = null) {
    const tbody = document.getElementById('maestrosTableBody');
    const emptyState = document.getElementById('emptyState');
    
    const maestros = maestrosFiltrados || maestrosData;
    
    if (maestros.length === 0) {
        tbody.innerHTML = '';
        if (emptyState) emptyState.style.display = 'flex';
        return;
    }
    
    if (emptyState) emptyState.style.display = 'none';
    
    tbody.innerHTML = maestros.map(maestro => `
        <tr>
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="${maestro.foto_perfil || '../../assets/img/usuario.png'}" 
                         alt="Foto" 
                         style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                    <div>
                        <div style="font-weight: 600;">${maestro.nombre_completo}</div>
                        <div style="font-size: 12px; color: #666;">ID: ${maestro.id}</div>
                    </div>
                </div>
            </td>
            <td>${maestro.area_ensenanza || 'No especificado'}</td>
            <td>${maestro.email}</td>
            <td>${maestro.telefono || 'N/A'}</td>
            <td>${maestro.horario_atencion || 'N/A'}</td>
            <td>${maestro.salon || 'N/A'}</td>
            <td>
                <span class="badge badge-${maestro.estado === 'activo' ? 'success' : 'danger'}">
                    ${maestro.estado === 'activo' ? '✓ Activo' : '✗ Inactivo'}
                </span>
            </td>
            <td>
                <button class="btn-icon btn-edit" onclick="abrirModalEditar(${maestro.id})" title="Editar">
                    ✏️
                </button>
                <button class="btn-icon btn-delete" onclick="confirmarEliminar(${maestro.id})" title="Eliminar">
                    🗑️
                </button>
            </td>
        </tr>
    `).join('');
}

// ==============================================================
// FILTROS
// ==============================================================
document.addEventListener('DOMContentLoaded', function() {
    // Filtro de búsqueda
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', aplicarFiltros);
    }
    
    // Filtro de materia
    const materiaFilter = document.getElementById('materiaFilter');
    if (materiaFilter) {
        materiaFilter.addEventListener('change', aplicarFiltros);
    }
    
    // Filtro de estado
    const estadoFilter = document.getElementById('estadoFilter');
    if (estadoFilter) {
        estadoFilter.addEventListener('change', aplicarFiltros);
    }
});

function aplicarFiltros() {
    const busqueda = document.getElementById('searchInput').value.toLowerCase();
    const materiaFiltro = document.getElementById('materiaFilter').value;
    const estadoFiltro = document.getElementById('estadoFilter').value;
    
    const maestrosFiltrados = maestrosData.filter(maestro => {
        const coincideBusqueda = 
            maestro.nombre_completo.toLowerCase().includes(busqueda) ||
            maestro.email.toLowerCase().includes(busqueda) ||
            (maestro.area_ensenanza && maestro.area_ensenanza.toLowerCase().includes(busqueda));
        
        const coincideMateria = !materiaFiltro || maestro.area_ensenanza === materiaFiltro;
        const coincideEstado = !estadoFiltro || maestro.estado === estadoFiltro;
        
        return coincideBusqueda && coincideMateria && coincideEstado;
    });
    
    renderizarTablaMaestros(maestrosFiltrados);
}

// ==============================================================
// ABRIR MODAL NUEVO
// ==============================================================
function abrirModalNuevo() {
    maestroEditando = null;
    document.getElementById('modalTitle').textContent = 'Agregar Maestro';
    document.getElementById('maestroForm').reset();
    document.getElementById('maestroId').value = '';
    document.getElementById('maestroModal').style.display = 'flex';
}

// ==============================================================
// ABRIR MODAL EDITAR
// ==============================================================
function abrirModalEditar(maestroId) {
    maestroEditando = maestrosData.find(m => m.id === maestroId);
    
    if (!maestroEditando) {
        mostrarNotificacion('Maestro no encontrado', 'error');
        return;
    }
    
    document.getElementById('modalTitle').textContent = 'Editar Maestro';
    document.getElementById('maestroId').value = maestroEditando.id;
    document.getElementById('nombre').value = maestroEditando.nombre_completo;
    document.getElementById('email').value = maestroEditando.email;
    document.getElementById('telefono').value = maestroEditando.telefono || '';
    document.getElementById('horario').value = maestroEditando.horario_atencion || '';
    document.getElementById('salon').value = maestroEditando.salon || '';
    document.getElementById('estado').value = maestroEditando.estado;
    
    // Seleccionar materias (múltiples)
    const materiasSelect = document.getElementById('materias');
    if (materiasSelect && maestroEditando.area_ensenanza) {
        const materiasArray = maestroEditando.area_ensenanza.split(',').map(m => m.trim());
        Array.from(materiasSelect.options).forEach(option => {
            option.selected = materiasArray.includes(option.value);
        });
    }
    
    document.getElementById('maestroModal').style.display = 'flex';
}

// ==============================================================
// CERRAR MODAL
// ==============================================================
function cerrarModal() {
    document.getElementById('maestroModal').style.display = 'none';
    maestroEditando = null;
}

// ==============================================================
// GUARDAR MAESTRO
// ==============================================================
async function guardarMaestro(event) {
    event.preventDefault();
    
    try {
        const maestroId = document.getElementById('maestroId').value;
        const nombre = document.getElementById('nombre').value;
        const email = document.getElementById('email').value;
        const telefono = document.getElementById('telefono').value;
        const horario = document.getElementById('horario').value;
        const salon = document.getElementById('salon').value;
        const estado = document.getElementById('estado').value;
        
        // Obtener materias seleccionadas (múltiples)
        const materiasSelect = document.getElementById('materias');
        const materiasSeleccionadas = Array.from(materiasSelect.selectedOptions)
            .map(option => option.value);
        
        if (materiasSeleccionadas.length === 0) {
            mostrarNotificacion('Debes seleccionar al menos una materia', 'error');
            return;
        }
        
        const materiasQueEnsena = materiasSeleccionadas.join(', ');
        
        const datos = {
            nombre,
            email,
            telefono,
            materias_que_ensena: materiasQueEnsena,
            horario_atencion: horario,
            salon,
            estado
        };
        
        let url, metodo;
        
       if (maestroId) {
    // EDITAR
    url = '/povya/api/directiva/editar_maestro.php';
    datos.maestro_id = maestroId;
    metodo = 'POST';
} else {
    // CREAR
    url = '/povya/api/directiva/registrar_maestro.php';
    datos.institucion_id = obtenerInstitucionId();
    metodo = 'POST';
}
        
        console.log('📤 Enviando:', datos);
        
        const response = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        
        const result = await response.json();
        console.log('📥 Respuesta:', result);
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        mostrarNotificacion(
            maestroId ? 'Maestro actualizado correctamente' : 'Maestro registrado correctamente',
            'success'
        );
        
        // Si es nuevo, mostrar contraseña temporal
        if (!maestroId && result.password_temporal) {
            alert(`Maestro creado correctamente.\n\nContraseña temporal: ${result.password_temporal}\n\nEl maestro deberá cambiarla en su primer inicio de sesión.`);
        }
        
        cerrarModal();
        cargarMaestros();
        
    } catch (error) {
        console.error('❌ Error al guardar:', error);
        mostrarNotificacion('Error al guardar: ' + error.message, 'error');
    }
}

// ==============================================================
// CONFIRMAR ELIMINAR
// ==============================================================
function confirmarEliminar(maestroId) {
    const maestro = maestrosData.find(m => m.id === maestroId);
    
    if (!maestro) return;
    
    if (confirm(`¿Estás seguro de eliminar al maestro ${maestro.nombre_completo}?\n\nEsta acción desactivará su cuenta.`)) {
        eliminarMaestro(maestroId);
    }
}

// ==============================================================
// ELIMINAR MAESTRO
// ==============================================================
async function eliminarMaestro(maestroId) {
    try {
        const response = await fetch('/povya/api/directiva/eliminar_maestro.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ maestro_id: maestroId })
        });
        
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        mostrarNotificacion('Maestro eliminado correctamente', 'success');
        cargarMaestros();
        
    } catch (error) {
        console.error('❌ Error al eliminar:', error);
        mostrarNotificacion('Error al eliminar: ' + error.message, 'error');
    }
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
    console.log('🎯 Página de maestros cargada');
    cargarMaestros();
});
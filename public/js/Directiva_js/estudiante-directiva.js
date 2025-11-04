/**
 * ==============================================================
 * estudiantes-directivas.js - Gestión de estudiantes COMPLETO
 * Ubicación: C:\xampp\htdocs\povya\public\js\Directiva_js\estudiante-directiva.js
 * ==============================================================
 * Funcionalidades: Listar, crear, editar y eliminar estudiantes
 * ==============================================================
 */

console.log('🚀 estudiantes-directivas.js cargado');

// ==============================================================
// VARIABLES GLOBALES
// ==============================================================
let estudiantesData = [];
let estudianteEditando = null;

// ==============================================================
// OBTENER INSTITUCIÓN ID
// ==============================================================
function obtenerInstitucionId() {
    return sessionStorage.getItem('institucion_id') || localStorage.getItem('institucion_id');
}

// ==============================================================
// CARGAR ESTUDIANTES
// ==============================================================
async function cargarEstudiantes() {
    try {
        console.log('📥 Cargando estudiantes...');
        
        const institucionId = obtenerInstitucionId();
        if (!institucionId) {
            console.error('❌ No se encontró institucion_id');
            return;
        }
        
        const response = await fetch(`/povya/api/directiva/get_estudiantes.php?institucion_id=${institucionId}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        estudiantesData = result.data;
        console.log('✅ Estudiantes cargados:', estudiantesData.length);
        
        // Actualizar estadísticas
        actualizarEstadisticas();
        
        // Llenar filtro de grados
        llenarFiltroGrados();
        
        // Renderizar tabla
        renderizarTablaEstudiantes();
        
    } catch (error) {
        console.error('❌ Error al cargar estudiantes:', error);
        mostrarNotificacion('Error al cargar estudiantes: ' + error.message, 'error');
    }
}

// ==============================================================
// ACTUALIZAR ESTADÍSTICAS
// ==============================================================
function actualizarEstadisticas() {
    const total = estudiantesData.length;
    const activos = estudiantesData.filter(e => e.estado === 'activo').length;
    const gradosUnicos = [...new Set(estudiantesData.map(e => e.grado).filter(Boolean))];
    
    // Calcular promedio de edad
    const estudiantesConEdad = estudiantesData.filter(e => e.fecha_nacimiento);
    let promedioEdad = 0;
    
    if (estudiantesConEdad.length > 0) {
        const edades = estudiantesConEdad.map(e => {
            const hoy = new Date();
            const fechaNac = new Date(e.fecha_nacimiento);
            return hoy.getFullYear() - fechaNac.getFullYear();
        });
        promedioEdad = Math.round(edades.reduce((a, b) => a + b, 0) / edades.length);
    }
    
    document.getElementById('totalEstudiantes').textContent = total;
    document.getElementById('estudiantesActivos').textContent = activos;
    document.getElementById('totalGrados').textContent = gradosUnicos.length;
    document.getElementById('promedioEdad').textContent = promedioEdad || 'N/A';
}

// ==============================================================
// LLENAR FILTRO DE GRADOS
// ==============================================================
function llenarFiltroGrados() {
    const gradoFilter = document.getElementById('gradoFilter');
    if (!gradoFilter) return;
    
    const gradosUnicos = [...new Set(estudiantesData.map(e => e.grado).filter(Boolean))].sort();
    
    gradoFilter.innerHTML = '<option value="">Todos los grados</option>';
    gradosUnicos.forEach(grado => {
        const option = document.createElement('option');
        option.value = grado;
        option.textContent = grado;
        gradoFilter.appendChild(option);
    });
}

// ==============================================================
// RENDERIZAR TABLA DE ESTUDIANTES
// ==============================================================
function renderizarTablaEstudiantes(estudiantesFiltrados = null) {
    const tbody = document.getElementById('estudiantesTableBody');
    const emptyState = document.getElementById('emptyState');
    
    const estudiantes = estudiantesFiltrados || estudiantesData;
    
    if (estudiantes.length === 0) {
        tbody.innerHTML = '';
        if (emptyState) emptyState.style.display = 'flex';
        return;
    }
    
    if (emptyState) emptyState.style.display = 'none';
    
    tbody.innerHTML = estudiantes.map(estudiante => `
        <tr>
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="${estudiante.foto_perfil || '../../assets/img/usuario.png'}" 
                         alt="Foto" 
                         style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                    <div>
                        <div style="font-weight: 600;">${estudiante.nombre_completo}</div>
                        <div style="font-size: 12px; color: #666;">ID: ${estudiante.id}</div>
                    </div>
                </div>
            </td>
            <td>${estudiante.codigo_estudiante || 'N/A'}</td>
            <td>${estudiante.grupo_completo !== 'Sin asignar' ? estudiante.grupo_completo : '<span style="color: #ff9800;">Sin asignar</span>'}</td>
            <td>${estudiante.email}</td>
            <td>${estudiante.telefono || 'N/A'}</td>
            <td>${estudiante.nombre_acudiente || 'N/A'}</td>
            <td>
                <span class="badge badge-${estudiante.estado === 'activo' ? 'success' : 'danger'}">
                    ${estudiante.estado === 'activo' ? '✓ Activo' : '✗ Inactivo'}
                </span>
            </td>
            <td>
                <button class="btn-icon btn-view" onclick="verDetalles(${estudiante.id})" title="Ver detalles">
                    👁️
                </button>
                <button class="btn-icon btn-edit" onclick="abrirModalEditar(${estudiante.id})" title="Editar">
                    ✏️
                </button>
                <button class="btn-icon btn-delete" onclick="confirmarEliminar(${estudiante.id})" title="Eliminar">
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
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', aplicarFiltros);
    }
    
    const gradoFilter = document.getElementById('gradoFilter');
    if (gradoFilter) {
        gradoFilter.addEventListener('change', aplicarFiltros);
    }
    
    const estadoFilter = document.getElementById('estadoFilter');
    if (estadoFilter) {
        estadoFilter.addEventListener('change', aplicarFiltros);
    }
});

function aplicarFiltros() {
    const busqueda = document.getElementById('searchInput').value.toLowerCase();
    const gradoFiltro = document.getElementById('gradoFilter').value;
    const estadoFiltro = document.getElementById('estadoFilter').value;
    
    const estudiantesFiltrados = estudiantesData.filter(estudiante => {
        const coincideBusqueda = 
            estudiante.nombre_completo.toLowerCase().includes(busqueda) ||
            estudiante.email.toLowerCase().includes(busqueda) ||
            (estudiante.codigo_estudiante && estudiante.codigo_estudiante.toLowerCase().includes(busqueda));
        
        const coincideGrado = !gradoFiltro || estudiante.grado === gradoFiltro;
        const coincideEstado = !estadoFiltro || estudiante.estado === estadoFiltro;
        
        return coincideBusqueda && coincideGrado && coincideEstado;
    });
    
    renderizarTablaEstudiantes(estudiantesFiltrados);
}

// ==============================================================
// ABRIR MODAL NUEVO
// ==============================================================
function abrirModalNuevo() {
    estudianteEditando = null;
    document.getElementById('modalTitle').textContent = 'Agregar Estudiante';
    document.getElementById('estudianteForm').reset();
    document.getElementById('estudianteId').value = '';
    document.getElementById('estudianteModal').style.display = 'flex';
}

// ==============================================================
// ABRIR MODAL EDITAR
// ==============================================================
function abrirModalEditar(estudianteId) {
    estudianteEditando = estudiantesData.find(e => e.id === estudianteId);
    
    if (!estudianteEditando) {
        mostrarNotificacion('Estudiante no encontrado', 'error');
        return;
    }
    
    document.getElementById('modalTitle').textContent = 'Editar Estudiante';
    document.getElementById('estudianteId').value = estudianteEditando.id;
    document.getElementById('nombre').value = estudianteEditando.nombre_completo;
    document.getElementById('codigo').value = estudianteEditando.codigo_estudiante || '';
    document.getElementById('fechaNacimiento').value = estudianteEditando.fecha_nacimiento || '';
    document.getElementById('grado').value = estudianteEditando.grado || '';
    document.getElementById('grupo').value = estudianteEditando.grupo || '';
    document.getElementById('email').value = estudianteEditando.email;
    document.getElementById('telefono').value = estudianteEditando.telefono || '';
    document.getElementById('acudiente').value = estudianteEditando.nombre_acudiente || '';
    document.getElementById('telefonoAcudiente').value = estudianteEditando.telefono_acudiente || '';
    document.getElementById('direccion').value = estudianteEditando.direccion || '';
    document.getElementById('estado').value = estudianteEditando.estado;
    
    document.getElementById('estudianteModal').style.display = 'flex';
}

// ==============================================================
// CERRAR MODAL
// ==============================================================
function cerrarModal() {
    document.getElementById('estudianteModal').style.display = 'none';
    estudianteEditando = null;
}

// ==============================================================
// GUARDAR ESTUDIANTE
// ==============================================================
async function guardarEstudiante(event) {
    event.preventDefault();
    
    try {
        const estudianteId = document.getElementById('estudianteId').value;
        const nombre = document.getElementById('nombre').value;
        const codigo = document.getElementById('codigo').value;
        const fechaNacimiento = document.getElementById('fechaNacimiento').value;
        const grado = document.getElementById('grado').value;
        const grupo = document.getElementById('grupo').value;
        const email = document.getElementById('email').value;
        const telefono = document.getElementById('telefono').value;
        const acudiente = document.getElementById('acudiente').value;
        const telefonoAcudiente = document.getElementById('telefonoAcudiente').value;
        const direccion = document.getElementById('direccion').value;
        const estado = document.getElementById('estado').value;
        
        const datos = {
            nombre,
            codigo,
            fecha_nacimiento: fechaNacimiento,
            grado,
            grupo,
            email,
            telefono,
            acudiente,
            telefono_acudiente: telefonoAcudiente,
            direccion,
            estado
        };
        
        let url;
        
        if (estudianteId) {
    url = '/povya/api/directiva/editar_estudiante.php';
    datos.estudiante_id = estudianteId;
} else {
    url = '/povya/api/directiva/registrar_estudiante.php';
    datos.institucion_id = obtenerInstitucionId();
}
        
        console.log('📤 Enviando:', datos);
        
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        
        const result = await response.json();
        console.log('📥 Respuesta:', result);
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        mostrarNotificacion(
            estudianteId ? 'Estudiante actualizado correctamente' : 'Estudiante registrado correctamente',
            'success'
        );
        
        // Si es nuevo, mostrar contraseña temporal
        if (!estudianteId && result.password_temporal) {
            alert(`Estudiante creado correctamente.\n\nContraseña temporal: ${result.password_temporal}\n\nEl estudiante deberá cambiarla en su primer inicio de sesión.`);
        }
        
        cerrarModal();
        cargarEstudiantes();
        
    } catch (error) {
        console.error('❌ Error al guardar:', error);
        mostrarNotificacion('Error al guardar: ' + error.message, 'error');
    }
}

// ==============================================================
// VER DETALLES
// ==============================================================
function verDetalles(estudianteId) {
    const estudiante = estudiantesData.find(e => e.id === estudianteId);
    
    if (!estudiante) {
        mostrarNotificacion('Estudiante no encontrado', 'error');
        return;
    }
    
    // Calcular edad
    let edad = 'N/A';
    if (estudiante.fecha_nacimiento) {
        const hoy = new Date();
        const fechaNac = new Date(estudiante.fecha_nacimiento);
        edad = hoy.getFullYear() - fechaNac.getFullYear();
    }
    
    const detalleContent = document.getElementById('detalleContent');
    detalleContent.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
            <img src="${estudiante.foto_perfil || '../../assets/img/usuario.png'}" 
                 alt="Foto" 
                 style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; border: 4px solid #3498db;">
        </div>
        
        <div style="display: grid; gap: 15px;">
            <div>
                <strong style="color: #555;">Nombre completo:</strong><br>
                <span style="font-size: 18px;">${estudiante.nombre_completo}</span>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div>
                    <strong style="color: #555;">Código:</strong><br>
                    ${estudiante.codigo_estudiante || 'N/A'}
                </div>
                <div>
                    <strong style="color: #555;">Edad:</strong><br>
                    ${edad} años
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                <div>
                    <strong style="color: #555;">Grado:</strong><br>
                    ${estudiante.grado || 'No asignado'}
                </div>
                <div>
                    <strong style="color: #555;">Grupo:</strong><br>
                    ${estudiante.grupo || 'No asignado'}
                </div>
            </div>
            
            <div>
                <strong style="color: #555;">Email:</strong><br>
                ${estudiante.email}
            </div>
            
            <div>
                <strong style="color: #555;">Teléfono:</strong><br>
                ${estudiante.telefono || 'N/A'}
            </div>
            
            <div>
                <strong style="color: #555;">Acudiente:</strong><br>
                ${estudiante.nombre_acudiente || 'N/A'}
            </div>
            
            <div>
                <strong style="color: #555;">Teléfono del acudiente:</strong><br>
                ${estudiante.telefono_acudiente || 'N/A'}
            </div>
            
            <div>
                <strong style="color: #555;">Dirección:</strong><br>
                ${estudiante.direccion || 'N/A'}
            </div>
            
            <div>
                <strong style="color: #555;">Estado:</strong><br>
                <span class="badge badge-${estudiante.estado === 'activo' ? 'success' : 'danger'}">
                    ${estudiante.estado === 'activo' ? '✓ Activo' : '✗ Inactivo'}
                </span>
            </div>
            
            <div style="font-size: 12px; color: #999; margin-top: 10px;">
                Registrado: ${new Date(estudiante.fecha_creacion).toLocaleDateString('es-ES')}
            </div>
        </div>
    `;
    
    document.getElementById('detalleModal').style.display = 'flex';
}

// ==============================================================
// CERRAR MODAL DETALLES
// ==============================================================
function cerrarDetalleModal() {
    document.getElementById('detalleModal').style.display = 'none';
}

// ==============================================================
// CONFIRMAR ELIMINAR
// ==============================================================
function confirmarEliminar(estudianteId) {
    const estudiante = estudiantesData.find(e => e.id === estudianteId);
    
    if (!estudiante) return;
    
    if (confirm(`¿Estás seguro de eliminar al estudiante ${estudiante.nombre_completo}?\n\nEsta acción desactivará su cuenta.`)) {
        eliminarEstudiante(estudianteId);
    }
}

// ==============================================================
// ELIMINAR ESTUDIANTE
// ==============================================================
async function eliminarEstudiante(estudianteId) {
    try {
        const response = await fetch('/povya/api/directiva/eliminar_estudiante.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estudiante_id: estudianteId })
        });
        
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        mostrarNotificacion('Estudiante eliminado correctamente', 'success');
        cargarEstudiantes();
        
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
    console.log('🎯 Página de estudiantes cargada');
    cargarEstudiantes();
});
/**
 * ==============================================================
 * anuncios-generales.js - Gestión de anuncios y carrusel COMPLETO
 * Ubicación: C:\xampp\htdocs\povya\public\js\Directiva_js\anuncios-generales.js
 * ==============================================================
 * Funcionalidades: Crear, editar, eliminar anuncios y gestionar carrusel
 * ==============================================================
 */

console.log('🚀 anuncios-generales.js cargado');

// ==============================================================
// VARIABLES GLOBALES
// ==============================================================
let anunciosData = [];
let imagenesCarruselData = [];
let anuncioEditando = null;
let tabActual = 0;

// ==============================================================
// OBTENER INSTITUCIÓN ID
// ==============================================================
function obtenerInstitucionId() {
    return sessionStorage.getItem('institucion_id') || localStorage.getItem('institucion_id');
}

function obtenerUsuarioId() {
    return sessionStorage.getItem('usuario_id') || localStorage.getItem('user_id');
}

// ==============================================================
// CAMBIAR TAB
// ==============================================================
function cambiarTab(index) {
    tabActual = index;
    
    // Actualizar botones
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach((tab, i) => {
        tab.classList.toggle('active', i === index);
    });
    
    // Actualizar contenido
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach((content, i) => {
        content.classList.toggle('active', i === index);
    });
    
    // Cargar datos según el tab
    if (index === 0) {
        cargarAnuncios();
    } else if (index === 1) {
        cargarImagenesCarrusel();
    }
}

// ==============================================================
// CARGAR ANUNCIOS
// ==============================================================
async function cargarAnuncios() {
    try {
        console.log('📥 Cargando anuncios...');
        
        const institucionId = obtenerInstitucionId();
        if (!institucionId) {
            console.error('❌ No se encontró institucion_id');
            return;
        }
        
        const response = await fetch(`../../api/compartido/get_anuncios.php?institucion_id=${institucionId}&tipo_usuario=directiva`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        anunciosData = result.data.todos;
        console.log('✅ Anuncios cargados:', anunciosData.length);
        
        // Actualizar estadísticas
        actualizarEstadisticasAnuncios();
        
        // Renderizar anuncios
        renderizarAnuncios();
        
    } catch (error) {
        console.error('❌ Error al cargar anuncios:', error);
        mostrarNotificacion('Error al cargar anuncios: ' + error.message, 'error');
    }
}

// ==============================================================
// ACTUALIZAR ESTADÍSTICAS ANUNCIOS
// ==============================================================
function actualizarEstadisticasAnuncios() {
    const total = anunciosData.length;
    const activos = anunciosData.filter(a => a.estado === 'activo').length;
    const paraMaestros = anunciosData.filter(a => a.destinatarios === 'maestros' || a.destinatarios === 'todos').length;
    const paraEstudiantes = anunciosData.filter(a => a.destinatarios === 'estudiantes' || a.destinatarios === 'todos').length;
    
    document.getElementById('totalAnuncios').textContent = total;
    document.getElementById('anunciosActivos').textContent = activos;
    document.getElementById('anunciosMaestros').textContent = paraMaestros;
    document.getElementById('anunciosEstudiantes').textContent = paraEstudiantes;
}

// ==============================================================
// RENDERIZAR ANUNCIOS
// ==============================================================
function renderizarAnuncios(anunciosFiltrados = null) {
    const container = document.getElementById('anunciosContainer');
    const emptyState = document.getElementById('emptyState');
    
    const anuncios = anunciosFiltrados || anunciosData;
    
    if (anuncios.length === 0) {
        container.innerHTML = '';
        if (emptyState) emptyState.style.display = 'flex';
        return;
    }
    
    if (emptyState) emptyState.style.display = 'none';
    
    container.innerHTML = anuncios.map(anuncio => `
        <div class="anuncio-card ${anuncio.estado === 'inactivo' ? 'inactive' : ''}">
            <div class="anuncio-header">
                <div>
                    <span class="badge badge-${getPrioridadClass(anuncio.prioridad)}">
                        ${getPrioridadIcon(anuncio.prioridad)} ${anuncio.prioridad.toUpperCase()}
                    </span>
                    <span class="badge badge-${anuncio.estado === 'activo' ? 'success' : 'secondary'}">
                        ${anuncio.estado === 'activo' ? '✓ Activo' : '✗ Inactivo'}
                    </span>
                </div>
                <div>
                    <button class="btn-icon" onclick="editarAnuncio(${anuncio.id})" title="Editar">✏️</button>
                    <button class="btn-icon" onclick="eliminarAnuncio(${anuncio.id})" title="Eliminar">🗑️</button>
                </div>
            </div>
            
            <h3 class="anuncio-title">${anuncio.titulo}</h3>
            <p class="anuncio-content">${anuncio.contenido}</p>
            
            ${anuncio.imagen_url ? `
                <div class="anuncio-image">
                    <img src="${anuncio.imagen_url}" alt="Imagen del anuncio">
                </div>
            ` : ''}
            
            <div class="anuncio-footer">
                <div>
                    <span>👥 ${formatDestinatarios(anuncio.destinatarios)}</span>
                </div>
                <div>
                    <span>📅 ${formatFecha(anuncio.fecha_publicacion)}</span>
                    <span style="color: #999;">por ${anuncio.creador}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ==============================================================
// FUNCIONES AUXILIARES PARA ANUNCIOS
// ==============================================================
function getPrioridadClass(prioridad) {
    const classes = {
        'alta': 'danger',
        'media': 'warning',
        'baja': 'success'
    };
    return classes[prioridad] || 'secondary';
}

function getPrioridadIcon(prioridad) {
    const icons = {
        'alta': '🔴',
        'media': '🟠',
        'baja': '🟢'
    };
    return icons[prioridad] || '⚪';
}

function formatDestinatarios(dest) {
    const destMap = {
        'todos': 'Todos',
        'maestros': 'Maestros',
        'estudiantes': 'Estudiantes',
        'directivas': 'Directivas'
    };
    return destMap[dest] || dest;
}

function formatFecha(fecha) {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ==============================================================
// FILTROS DE ANUNCIOS
// ==============================================================
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    const destinatarioFilter = document.getElementById('destinatarioFilter');
    const prioridadFilter = document.getElementById('prioridadFilter');
    const estadoFilter = document.getElementById('estadoFilter');
    
    [searchInput, destinatarioFilter, prioridadFilter, estadoFilter].forEach(el => {
        if (el) el.addEventListener('input', aplicarFiltrosAnuncios);
    });
});

function aplicarFiltrosAnuncios() {
    const busqueda = document.getElementById('searchInput').value.toLowerCase();
    const destinatario = document.getElementById('destinatarioFilter').value;
    const prioridad = document.getElementById('prioridadFilter').value;
    const estado = document.getElementById('estadoFilter').value;
    
    const anunciosFiltrados = anunciosData.filter(anuncio => {
        const coincideBusqueda = 
            anuncio.titulo.toLowerCase().includes(busqueda) ||
            anuncio.contenido.toLowerCase().includes(busqueda);
        
        const coincideDestinatario = !destinatario || 
            anuncio.destinatarios === destinatario || 
            anuncio.destinatarios === 'todos';
        
        const coincidePrioridad = !prioridad || anuncio.prioridad === prioridad;
        const coincideEstado = !estado || anuncio.estado === estado;
        
        return coincideBusqueda && coincideDestinatario && coincidePrioridad && coincideEstado;
    });
    
    renderizarAnuncios(anunciosFiltrados);
}

// ==============================================================
// ABRIR MODAL NUEVO ANUNCIO
// ==============================================================
function abrirModalNuevo() {
    anuncioEditando = null;
    document.getElementById('modalTitle').textContent = 'Crear Anuncio';
    document.getElementById('anuncioForm').reset();
    document.getElementById('anuncioId').value = '';
    document.getElementById('anuncioModal').style.display = 'flex';
}

// ==============================================================
// EDITAR ANUNCIO
// ==============================================================
function editarAnuncio(anuncioId) {
    anuncioEditando = anunciosData.find(a => a.id === anuncioId);
    
    if (!anuncioEditando) {
        mostrarNotificacion('Anuncio no encontrado', 'error');
        return;
    }
    
    document.getElementById('modalTitle').textContent = 'Editar Anuncio';
    document.getElementById('anuncioId').value = anuncioEditando.id;
    document.getElementById('titulo').value = anuncioEditando.titulo;
    document.getElementById('contenido').value = anuncioEditando.contenido;
    document.getElementById('prioridad').value = anuncioEditando.prioridad;
    document.getElementById('estado').value = anuncioEditando.estado;
    document.getElementById('fechaPublicacion').value = anuncioEditando.fecha_publicacion;
    
    // Checkboxes de destinatarios
    const destinatarios = anuncioEditando.destinatarios.split(',');
    document.getElementById('destMaestros').checked = destinatarios.includes('maestros') || anuncioEditando.destinatarios === 'todos';
    document.getElementById('destEstudiantes').checked = destinatarios.includes('estudiantes') || anuncioEditando.destinatarios === 'todos';
    
    document.getElementById('anuncioModal').style.display = 'flex';
}

// ==============================================================
// CERRAR MODAL ANUNCIO
// ==============================================================
function cerrarModal() {
    document.getElementById('anuncioModal').style.display = 'none';
    anuncioEditando = null;
}

// ==============================================================
// GUARDAR ANUNCIO
// ==============================================================
async function guardarAnuncio(event) {
    event.preventDefault();
    
    try {
        const anuncioId = document.getElementById('anuncioId').value;
        const titulo = document.getElementById('titulo').value;
        const contenido = document.getElementById('contenido').value;
        const prioridad = document.getElementById('prioridad').value;
        const estado = document.getElementById('estado').value;
        const fechaPublicacion = document.getElementById('fechaPublicacion').value || new Date().toISOString().split('T')[0];
        
        // Obtener destinatarios seleccionados
        const maestros = document.getElementById('destMaestros').checked;
        const estudiantes = document.getElementById('destEstudiantes').checked;
        
        let destinatarios = '';
        if (maestros && estudiantes) {
            destinatarios = 'todos';
        } else if (maestros) {
            destinatarios = 'maestros';
        } else if (estudiantes) {
            destinatarios = 'estudiantes';
        } else {
            mostrarNotificacion('Debes seleccionar al menos un destinatario', 'error');
            return;
        }
        
        const datos = {
            institucion_id: obtenerInstitucionId(),
            creador_id: obtenerUsuarioId(),
            tipo: 'texto',
            titulo,
            contenido,
            prioridad,
            destinatarios,
            fecha_publicacion: fechaPublicacion,
            estado
        };
        
        console.log('📤 Guardando anuncio:', datos);
        
        const response = await fetch('../../api/directiva/crear_anuncio.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        mostrarNotificacion('Anuncio guardado correctamente', 'success');
        cerrarModal();
        cargarAnuncios();
        
    } catch (error) {
        console.error('❌ Error al guardar:', error);
        mostrarNotificacion('Error al guardar: ' + error.message, 'error');
    }
}

// ==============================================================
// ELIMINAR ANUNCIO
// ==============================================================
function eliminarAnuncio(anuncioId) {
    if (!confirm('¿Estás seguro de eliminar este anuncio?')) return;
    
    // NOTA: Necesitas crear api/directiva/eliminar_anuncio.php
    mostrarNotificacion('Funcionalidad de eliminar próximamente', 'warning');
}

// ==============================================================
// CARGAR IMÁGENES DEL CARRUSEL
// ==============================================================
async function cargarImagenesCarrusel() {
    try {
        console.log('📥 Cargando imágenes del carrusel...');
        
        const institucionId = obtenerInstitucionId();
        if (!institucionId) return;
        
        const response = await fetch(`../../api/compartido/get_anuncios.php?institucion_id=${institucionId}&tipo_usuario=directiva`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        // Filtrar solo anuncios tipo imagen
        imagenesCarruselData = result.data.carrusel || [];
        console.log('✅ Imágenes cargadas:', imagenesCarruselData.length);
        
        // Actualizar estadísticas
        document.getElementById('totalImagenes').textContent = imagenesCarruselData.length;
        document.getElementById('imagenesActivas').textContent = imagenesCarruselData.filter(i => i.estado === 'activo').length;
        
        // Renderizar
        renderizarCarrusel();
        
    } catch (error) {
        console.error('❌ Error al cargar imágenes:', error);
        mostrarNotificacion('Error al cargar imágenes: ' + error.message, 'error');
    }
}

// ==============================================================
// RENDERIZAR CARRUSEL
// ==============================================================
function renderizarCarrusel() {
    const container = document.getElementById('carruselContainer');
    const emptyState = document.getElementById('emptyStateCarrusel');
    
    if (imagenesCarruselData.length === 0) {
        container.innerHTML = '';
        if (emptyState) emptyState.style.display = 'flex';
        return;
    }
    
    if (emptyState) emptyState.style.display = 'none';
    
    container.innerHTML = imagenesCarruselData.map(imagen => `
        <div class="carrusel-item">
            <img src="${imagen.imagen_url}" alt="${imagen.titulo}">
            <div class="carrusel-overlay">
                <h4>${imagen.titulo || 'Sin título'}</h4>
                <div>
                    <button class="btn-icon" onclick="eliminarImagen(${imagen.id})">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
}

// ==============================================================
// ABRIR MODAL IMAGEN NUEVA
// ==============================================================
function abrirModalImagenNueva() {
    document.getElementById('imagenForm').reset();
    document.getElementById('imagenPreview').style.display = 'none';
    document.getElementById('noPreview').style.display = 'block';
    document.getElementById('imagenModal').style.display = 'flex';
}

// ==============================================================
// PREVIEW IMAGEN
// ==============================================================
document.addEventListener('DOMContentLoaded', function() {
    const imagenInput = document.getElementById('imagenInput');
    if (imagenInput) {
        imagenInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    document.getElementById('imagenPreview').src = event.target.result;
                    document.getElementById('imagenPreview').style.display = 'block';
                    document.getElementById('noPreview').style.display = 'none';
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

// ==============================================================
// CERRAR MODAL IMAGEN
// ==============================================================
function cerrarModalImagen() {
    document.getElementById('imagenModal').style.display = 'none';
}

// ==============================================================
// GUARDAR IMAGEN
// ==============================================================
function guardarImagen(event) {
    event.preventDefault();
    // NOTA: Requiere endpoint de subida de archivos
    mostrarNotificacion('Funcionalidad de subir imágenes próximamente', 'warning');
}

// ==============================================================
// ELIMINAR IMAGEN
// ==============================================================
function eliminarImagen(imagenId) {
    if (!confirm('¿Eliminar esta imagen del carrusel?')) return;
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
    console.log('🎯 Página de anuncios cargada');
    cargarAnuncios();
});
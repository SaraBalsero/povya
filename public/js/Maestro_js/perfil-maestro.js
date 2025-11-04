/**
 * ==============================================================
 * ARCHIVO: perfil-maestro.js
 * UBICACIÓN: C:\xampp\htdocs\povya\public\js\Maestro_js\perfil-maestro.js
 * PROPÓSITO: Mostrar información completa del perfil del maestro
 * ==============================================================
 */

console.log('🚀 perfil-maestro.js cargado');

// ==========================================
// OBTENER USUARIO ID DE MÚLTIPLES FUENTES
// ==========================================
function obtenerUsuarioId() {
    // Intento 1: sessionStorage.usuario_id
    let usuarioId = sessionStorage.getItem('usuario_id');
    if (usuarioId) {
        console.log('✅ usuario_id encontrado en sessionStorage:', usuarioId);
        return usuarioId;
    }

    // Intento 2: localStorage.user_id
    usuarioId = localStorage.getItem('user_id');
    if (usuarioId) {
        console.log('✅ usuario_id encontrado en localStorage:', usuarioId);
        sessionStorage.setItem('usuario_id', usuarioId);
        return usuarioId;
    }

    // Intento 3: Parámetro en URL (?usuario_id=X)
    const urlParams = new URLSearchParams(window.location.search);
    usuarioId = urlParams.get('usuario_id');
    if (usuarioId) {
        console.log('✅ usuario_id encontrado en URL:', usuarioId);
        sessionStorage.setItem('usuario_id', usuarioId);
        return usuarioId;
    }

    // Intento 4: Buscar en todos los storage items
    for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        console.log(`🔍 sessionStorage[${key}] =`, sessionStorage.getItem(key));
    }

    console.warn('⚠️ No se encontró usuario_id en ningún lugar');
    return null;
}

// ==========================================
// CARGAR DATOS DEL PERFIL DESDE LA BD
// ==========================================
async function cargarDatosMaestro() {
    try {
        console.log('📊 Iniciando carga de perfil...');
        
        const usuarioId = obtenerUsuarioId();
        
        if (!usuarioId) {
            console.error('❌ No hay usuario_id disponible');
            mostrarMensajeInfo(
                'No se encontró sesión activa',
                'Por favor, inicia sesión nuevamente',
                '../login.html'
            );
            return;
        }

        console.log('📡 Consultando perfil para usuario_id:', usuarioId);
        
        const apiUrl = `/povya/api/get_perfil.php?usuario_id=${usuarioId}`;
        console.log('🔗 URL de la API:', apiUrl);
        
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('📦 Respuesta del servidor:', result);
        
        if (!result.success) {
            throw new Error(result.message || 'Error al cargar el perfil');
        }
        
        const maestro = result.data;
        console.log('✅ Datos del perfil recibidos:', maestro);
        
        // Mostrar advertencia si no es maestro
        if (maestro.tipo_cuenta !== 'maestro') {
            console.warn('⚠️ El usuario no es un maestro');
            mostrarAdvertencia('Este perfil no corresponde a un maestro');
        }
        
        // ==========================================
        // ACTUALIZAR ELEMENTOS EN LA PÁGINA
        // ==========================================
        actualizarElemento('nombre', maestro.nombre_completo, 'No especificado');
        actualizarElemento('id-maestro', `M-${String(maestro.id).padStart(8, '0')}`);
        actualizarElemento('correo', maestro.email, 'No especificado');
        actualizarElemento('area', maestro.area_ensenanza || maestro.especialidad, 'No especificado');
        
        // Grados a cargo desde asignaciones
        if (maestro.asignaciones && maestro.asignaciones.length > 0) {
            const gradosUnicos = [...new Set(maestro.asignaciones.map(a => a.grupo))];
            actualizarElemento('grados', gradosUnicos.join(', '));
        } else {
            actualizarElemento('grados', 'Sin asignar');
        }
        
        // Fecha de vinculación (formatear)
        if (maestro.fecha_vinculacion) {
            const fecha = new Date(maestro.fecha_vinculacion + 'T00:00:00');
            const opciones = { day: 'numeric', month: 'long', year: 'numeric' };
            actualizarElemento('fecha-vinculacion', fecha.toLocaleDateString('es-ES', opciones));
        } else {
            actualizarElemento('fecha-vinculacion', 'No especificado');
        }
        
        actualizarElemento('telefono', maestro.telefono, 'No especificado');
        actualizarElemento('direccion', maestro.direccion, 'No especificado');
        actualizarElemento('titulo', maestro.titulo_profesional, 'No especificado');
        
        // Años de experiencia
        if (maestro.anos_experiencia) {
            actualizarElemento('experiencia', `${maestro.anos_experiencia} años`);
        } else {
            actualizarElemento('experiencia', 'No especificado');
        }
        
        // Foto de perfil
        const imgPerfilEl = document.getElementById('imgPerfil');
        if (imgPerfilEl) {
            if (maestro.foto_perfil) {
                imgPerfilEl.src = '../../' + maestro.foto_perfil;
                console.log('🖼️ Foto de perfil actualizada');
            } else {
                imgPerfilEl.src = '../assets/img/usuario.png';
            }
        }
        
        // Mostrar asignaciones si están disponibles
        if (maestro.asignaciones && maestro.asignaciones.length > 0) {
            mostrarAsignaciones(maestro.asignaciones);
        }
        
        // Guardar datos actualizados en storage
        if (maestro.institucion_id) {
            sessionStorage.setItem('institucion_id', maestro.institucion_id);
            localStorage.setItem('institucion_id', maestro.institucion_id);
        }
        sessionStorage.setItem('nombre_completo', maestro.nombre_completo);
        sessionStorage.setItem('email', maestro.email);
        sessionStorage.setItem('usuario_id', maestro.id);
        
        console.log('✅✅ Perfil cargado exitosamente ✅✅');
        
    } catch (error) {
        console.error('❌ Error al cargar perfil:', error);
        mostrarMensajeInfo(
            'Error al cargar el perfil',
            error.message,
            null
        );
    }
}

// ==========================================
// FUNCIÓN AUXILIAR: ACTUALIZAR ELEMENTO
// ==========================================
function actualizarElemento(id, valor, valorPorDefecto = '') {
    const elemento = document.getElementById(id);
    if (elemento) {
        elemento.textContent = valor || valorPorDefecto;
    } else {
        console.warn(`⚠️ Elemento #${id} no encontrado en el DOM`);
    }
}

// ==========================================
// MOSTRAR ASIGNACIONES (OPCIONAL)
// ==========================================
function mostrarAsignaciones(asignaciones) {
    const contenedor = document.getElementById('lista-asignaciones');
    if (!contenedor) return;

    contenedor.innerHTML = asignaciones.map(a => `
        <div class="asignacion-item">
            <strong>${a.materia}</strong> - ${a.grupo}
            ${a.salon ? `<span>Salón: ${a.salon}</span>` : ''}
            <span>${a.num_estudiantes} estudiantes</span>
        </div>
    `).join('');
}

// ==========================================
// MOSTRAR MENSAJE INFORMATIVO
// ==========================================
function mostrarMensajeInfo(titulo, mensaje, redirigirA = null) {
    const contenedor = document.createElement('div');
    contenedor.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 99999;
        font-family: 'Alice', Arial, sans-serif;
    `;
    
    contenedor.innerHTML = `
        <div style="
            background: white;
            padding: 40px;
            border-radius: 16px;
            max-width: 500px;
            text-align: center;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        ">
            <div style="font-size: 60px; margin-bottom: 20px;">⚠️</div>
            <h2 style="color: #2c3e50; margin-bottom: 15px; font-size: 24px;">${titulo}</h2>
            <p style="color: #555; margin-bottom: 30px; font-size: 16px;">${mensaje}</p>
            ${redirigirA ? `
                <button onclick="window.location.href='${redirigirA}'" style="
                    background: #3498db;
                    color: white;
                    border: none;
                    padding: 12px 30px;
                    border-radius: 8px;
                    font-size: 16px;
                    cursor: pointer;
                    font-family: 'Alice', Arial, sans-serif;
                ">Ir a iniciar sesión</button>
            ` : `
                <button onclick="this.closest('div[style*=fixed]').remove()" style="
                    background: #95a5a6;
                    color: white;
                    border: none;
                    padding: 12px 30px;
                    border-radius: 8px;
                    font-size: 16px;
                    cursor: pointer;
                    font-family: 'Alice', Arial, sans-serif;
                ">Cerrar</button>
            `}
        </div>
    `;
    
    document.body.appendChild(contenedor);
}

// ==========================================
// MOSTRAR ADVERTENCIA (NO BLOQUEANTE)
// ==========================================
function mostrarAdvertencia(mensaje) {
    const alerta = document.createElement('div');
    alerta.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ff9800;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 9999;
        max-width: 400px;
        font-family: 'Alice', Arial, sans-serif;
    `;
    
    alerta.innerHTML = `<strong>⚠️ Advertencia:</strong><br>${mensaje}`;
    document.body.appendChild(alerta);
    
    setTimeout(() => {
        alerta.style.transition = 'opacity 0.5s';
        alerta.style.opacity = '0';
        setTimeout(() => alerta.remove(), 500);
    }, 8000);
}

// ==========================================
// INICIALIZAR AL CARGAR LA PÁGINA
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 DOM cargado - Iniciando carga de perfil');
    cargarDatosMaestro();
});
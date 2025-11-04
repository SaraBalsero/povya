/**
 * ==============================================================
 * ARCHIVO: perfil-estudiante.js
 * UBICACIÓN: C:\xampp\htdocs\povya\public\js\Estudiante_js\perfil-estudiante.js
 * PROPÓSITO: Mostrar información completa del perfil del estudiante
 * ==============================================================
 */

console.log('🚀 perfil-estudiante.js cargado');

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
async function cargarDatosEstudiante() {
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
        
        const estudiante = result.data;
        console.log('✅ Datos del perfil recibidos:', estudiante);
        
        // Mostrar advertencia si no es estudiante
        if (estudiante.tipo_cuenta !== 'estudiante') {
            console.warn('⚠️ El usuario no es un estudiante');
            mostrarAdvertencia('Este perfil no corresponde a un estudiante');
        }
        
        // ==========================================
        // ACTUALIZAR ELEMENTOS EN LA PÁGINA
        // ==========================================
        actualizarElemento('nombre', estudiante.nombre_completo, 'No especificado');
        actualizarElemento('id-estudiante', estudiante.codigo_estudiante || `E-${estudiante.id}`);
        actualizarElemento('correo', estudiante.email, 'No especificado');
        
        // Grado y grupo
        if (estudiante.grupo_completo) {
            actualizarElemento('grado', estudiante.grupo_completo);
        } else if (estudiante.grado && estudiante.grupo) {
            actualizarElemento('grado', `${estudiante.grado}-${estudiante.grupo}`);
        } else {
            actualizarElemento('grado', 'Sin asignar');
        }
        
        // Fecha de nacimiento (formatear)
        if (estudiante.fecha_nacimiento) {
            const fecha = new Date(estudiante.fecha_nacimiento + 'T00:00:00');
            const opciones = { day: 'numeric', month: 'long', year: 'numeric' };
            actualizarElemento('fecha-nacimiento', fecha.toLocaleDateString('es-ES', opciones));
        } else {
            actualizarElemento('fecha-nacimiento', 'No especificado');
        }
        
        // Información del acudiente
        actualizarElemento('acudiente', estudiante.nombre_acudiente, 'No especificado');
        actualizarElemento('telefono', estudiante.telefono_acudiente || estudiante.telefono, 'No especificado');
        actualizarElemento('direccion', estudiante.direccion, 'No especificado');
        
        // Foto de perfil
        const imgPerfilEl = document.getElementById('imgPerfil');
        if (imgPerfilEl) {
            if (estudiante.foto_perfil) {
                imgPerfilEl.src = '../../' + estudiante.foto_perfil;
                console.log('🖼️ Foto de perfil actualizada');
            } else {
                imgPerfilEl.src = '../assets/img/usuario.png';
            }
        }
        
        // Mostrar materias si están disponibles
        if (estudiante.materias && estudiante.materias.length > 0) {
            mostrarMaterias(estudiante.materias);
        }
        
        // Guardar datos actualizados en storage
        if (estudiante.institucion_id) {
            sessionStorage.setItem('institucion_id', estudiante.institucion_id);
            localStorage.setItem('institucion_id', estudiante.institucion_id);
        }
        sessionStorage.setItem('nombre_completo', estudiante.nombre_completo);
        sessionStorage.setItem('email', estudiante.email);
        sessionStorage.setItem('usuario_id', estudiante.id);
        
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
// MOSTRAR MATERIAS (OPCIONAL)
// ==========================================
function mostrarMaterias(materias) {
    const contenedorMaterias = document.getElementById('lista-materias');
    if (!contenedorMaterias) return;

    contenedorMaterias.innerHTML = materias.map(m => `
        <div class="materia-item">
            <strong>${m.materia}</strong>
            <p>Maestro: ${m.maestro}</p>
            ${m.salon ? `<p>Salón: ${m.salon}</p>` : ''}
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
    cargarDatosEstudiante();
});
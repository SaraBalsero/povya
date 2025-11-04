// ==========================================
// perfil-directiva.js - Perfil de directiva conectado a BD
// Versión FINAL - Sin bloqueos con múltiples fallbacks
// Ubicación: C:\xampp\htdocs\povya\public\js\Directiva_js\perfil-directiva.js
// ==========================================

console.log('🚀 perfil-directiva.js cargado');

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
        // Guardarlo también en sessionStorage para próximas veces
        sessionStorage.setItem('usuario_id', usuarioId);
        return usuarioId;
    }

    // Intento 3: Parámetro en URL (?usuario_id=X)
    const urlParams = new URLSearchParams(window.location.search);
    usuarioId = urlParams.get('usuario_id');
    if (usuarioId) {
        console.log('✅ usuario_id encontrado en URL:', usuarioId);
        // Guardarlo en sessionStorage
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
async function cargarDatosDirectiva() {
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
        
        // Ruta corregida: desde Pág-Directivas/ necesitamos subir 2 niveles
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
        
        const perfil = result.data;
        console.log('✅ Datos del perfil recibidos:', perfil);
        
        // Mostrar advertencia si no es directiva
        if (perfil.advertencia) {
            console.warn('⚠️', perfil.advertencia);
            mostrarAdvertencia(perfil.advertencia);
        }
        
        // ==========================================
        // ACTUALIZAR ELEMENTOS EN LA PÁGINA
        // ==========================================
        actualizarElemento('nombre', perfil.nombre_completo, 'No especificado');
        actualizarElemento('id-directiva', `D-${String(perfil.id).padStart(8, '0')}`);
        actualizarElemento('cargo', perfil.cargo, 'No especificado');
        actualizarElemento('correo', perfil.email, 'No especificado');
        actualizarElemento('departamento', perfil.departamento, 'No especificado');
        actualizarElemento('telefono', perfil.telefono, 'No especificado');
        actualizarElemento('extension', perfil.extension, 'No especificado');
        actualizarElemento('direccion', perfil.direccion, 'No especificado');
        actualizarElemento('titulos', perfil.titulos_academicos, 'No especificado');
        
        // Años de experiencia
        if (perfil.anos_experiencia) {
            actualizarElemento('experiencia', `${perfil.anos_experiencia} años`);
        } else {
            actualizarElemento('experiencia', 'No especificado');
        }
        
        // Fecha de nombramiento (formatear)
        if (perfil.fecha_nombramiento) {
            const fecha = new Date(perfil.fecha_nombramiento + 'T00:00:00');
            const opciones = { day: 'numeric', month: 'long', year: 'numeric' };
            actualizarElemento('fecha-nombramiento', fecha.toLocaleDateString('es-ES', opciones));
        } else {
            actualizarElemento('fecha-nombramiento', 'No especificado');
        }
        
        // Foto de perfil
        const imgPerfilEl = document.getElementById('imgPerfil');
        if (imgPerfilEl) {
            if (perfil.foto_perfil) {
                imgPerfilEl.src = '../' + perfil.foto_perfil;
                console.log('🖼️ Foto de perfil actualizada');
            } else {
                imgPerfilEl.src = '../assets/img/usuario.png';
            }
        }
        
        // Guardar datos actualizados en storage
        if (perfil.institucion_id) {
            sessionStorage.setItem('institucion_id', perfil.institucion_id);
            localStorage.setItem('institucion_id', perfil.institucion_id);
        }
        sessionStorage.setItem('nombre_completo', perfil.nombre_completo);
        sessionStorage.setItem('email', perfil.email);
        sessionStorage.setItem('usuario_id', perfil.id);
        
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
        animation: slideIn 0.3s ease-out;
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
    cargarDatosDirectiva();
});
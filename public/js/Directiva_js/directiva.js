/**
 * ==============================================================
 * directiva.js - Panel principal de directivas COMPLETO
 * Ubicación: C:\xampp\htdocs\povya\public\js\Directiva_js\directiva.js
 * ==============================================================
 * Carga estadísticas y datos del panel principal
 * ==============================================================
 */

console.log('🚀 directiva.js cargado');

// ==============================================================
// OBTENER DATOS DE SESIÓN
// ==============================================================
function obtenerUsuarioId() {
    return sessionStorage.getItem('usuario_id') || localStorage.getItem('user_id');
}

function obtenerInstitucionId() {
    return sessionStorage.getItem('institucion_id') || localStorage.getItem('institucion_id');
}

// ==============================================================
// TOGGLE MENÚ MÓVIL
// ==============================================================
function toggleMenu() {
    const sidePanel = document.getElementById('sidePanel');
    if (sidePanel) {
        sidePanel.classList.toggle('active');
    }
}

// ==============================================================
// CARGAR NOMBRE DEL DIRECTOR
// ==============================================================
async function cargarNombreDirector() {
    try {
        const usuarioId = obtenerUsuarioId();
        if (!usuarioId) return;
        
        const nombreGuardado = sessionStorage.getItem('nombre_completo');
        const directorNameEl = document.getElementById('directorName');
        
        if (nombreGuardado && directorNameEl) {
            directorNameEl.textContent = nombreGuardado;
            console.log('✅ Nombre del director cargado desde storage');
            return;
        }
        
        // Si no está en storage, consultar API
        const response = await fetch(`api/get_perfil.php?usuario_id=${usuarioId}`);
        const result = await response.json();
        
        if (result.success && directorNameEl) {
            directorNameEl.textContent = result.data.nombre_completo;
            sessionStorage.setItem('nombre_completo', result.data.nombre_completo);
        }
        
    } catch (error) {
        console.error('Error al cargar nombre:', error);
    }
}
// ==============================================================
// CARGAR ESTADÍSTICAS DEL PANEL
// ==============================================================
async function cargarEstadisticas() {
    try {
        console.log('📊 Cargando estadísticas...');
        
        const institucionId = obtenerInstitucionId();
        
        if (!institucionId) {
            console.warn('⚠️ No se encontró institucion_id');
            return;
        }
        
        // ✅ Cargar maestros
        const resMaestros = await fetch(`/povya/api/directiva/get_maestros.php?institucion_id=${institucionId}`);
        const maestros = await resMaestros.json();
        
        if (maestros.success) {
            actualizarEstadistica('totalTeachers', maestros.total);
            console.log('✅ Maestros cargados:', maestros.total);
        }
        
        // ✅ Cargar estudiantes
        const resEstudiantes = await fetch(`/povya/api/directiva/get_estudiantes.php?institucion_id=${institucionId}`);
        const estudiantes = await resEstudiantes.json();
        
        if (estudiantes.success) {
            actualizarEstadistica('totalStudents', estudiantes.total);
            console.log('✅ Estudiantes cargados:', estudiantes.total);
        }
        
        // ✅ Cargar grupos (NUEVO ENDPOINT)
        const resGrupos = await fetch(`/povya/api/directiva/get_grupos.php?institucion_id=${institucionId}`);
        const grupos = await resGrupos.json();
        
        if (grupos.success) {
            actualizarEstadistica('totalGroups', grupos.total);
            console.log('✅ Grupos cargados:', grupos.total);
        }
        
        // ✅ Cargar materias (NUEVO ENDPOINT)
        const resMaterias = await fetch(`/povya/api/directiva/get_materias.php?institucion_id=${institucionId}`);
        const materias = await resMaterias.json();
        
        if (materias.success) {
            actualizarEstadistica('totalSubjects', materias.total);
            console.log('✅ Materias cargadas:', materias.total);
        }
        
        console.log('✅✅ Estadísticas cargadas correctamente ✅✅');
        
    } catch (error) {
        console.error('❌ Error al cargar estadísticas:', error);
    }
}

// ==============================================================
// ACTUALIZAR ESTADÍSTICA EN EL DOM
// ==============================================================
function actualizarEstadistica(elementId, valor) {
    const elemento = document.getElementById(elementId);
    if (elemento) {
        // Animación de contador
        animarContador(elemento, 0, valor, 1000);
    }
}

// ==============================================================
// ANIMAR CONTADOR
// ==============================================================
function animarContador(elemento, inicio, fin, duracion) {
    let inicioTimestamp = null;
    const paso = (timestamp) => {
        if (!inicioTimestamp) inicioTimestamp = timestamp;
        const progreso = Math.min((timestamp - inicioTimestamp) / duracion, 1);
        const valorActual = Math.floor(progreso * (fin - inicio) + inicio);
        elemento.textContent = valorActual;
        if (progreso < 1) {
            window.requestAnimationFrame(paso);
        }
    };
    window.requestAnimationFrame(paso);
}

// ==============================================================
// VERIFICAR SESIÓN
// ==============================================================
function verificarSesion() {
    const usuarioId = obtenerUsuarioId();
    const tipoCuenta = sessionStorage.getItem('tipo_cuenta');
    
    if (!usuarioId) {
        console.warn('⚠️ No hay sesión activa');
        mostrarAlerta('No has iniciado sesión', 'Por favor inicia sesión para continuar', 'login.html');
        return false;
    }
    
    if (tipoCuenta !== 'directiva') {
        console.warn('⚠️ Usuario no es directiva:', tipoCuenta);
        mostrarAlerta('Acceso denegado', `Este panel es solo para directivas. Tu tipo de cuenta es: ${tipoCuenta}`, 'index.html');
        return false;
    }
    
    return true;
}

// ==============================================================
// MOSTRAR ALERTA
// ==============================================================
function mostrarAlerta(titulo, mensaje, redirigirA = null) {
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
                ">Aceptar</button>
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

// ==============================================================
// INICIALIZAR
// ==============================================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 Panel de directivas cargado');
    
    // Verificar sesión
    if (!verificarSesion()) {
        return;
    }
    
    // Cargar datos
    cargarNombreDirector();
    cargarEstadisticas();
    
    // Log de debugging
    console.log('📊 Datos de sesión:');
    console.log('- usuario_id:', obtenerUsuarioId());
    console.log('- institucion_id:', obtenerInstitucionId());
    console.log('- tipo_cuenta:', sessionStorage.getItem('tipo_cuenta'));
});
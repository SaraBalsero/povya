// ==========================================
// ajustes-directivas.js - Editar perfil conectado a BD
// Versión con RUTAS CORREGIDAS
// Ubicación: C:\xampp\htdocs\povya\public\js\Directiva_js\ajustes-directivas.js
// ==========================================

console.log('🚀 ajustes-directivas.js cargado');

// ==========================================
// OBTENER USUARIO ID (con fallbacks)
// ==========================================
function obtenerUsuarioId() {
    let usuarioId = sessionStorage.getItem('usuario_id');
    if (usuarioId) return usuarioId;
    
    usuarioId = localStorage.getItem('user_id');
    if (usuarioId) {
        sessionStorage.setItem('usuario_id', usuarioId);
        return usuarioId;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    usuarioId = urlParams.get('usuario_id');
    if (usuarioId) {
        sessionStorage.setItem('usuario_id', usuarioId);
        return usuarioId;
    }
    
    return null;
}

// ==========================================
// CARGAR DATOS ACTUALES DEL PERFIL
// ==========================================
async function cargarDatosActuales() {
    try {
        console.log('📥 Cargando datos del perfil...');
        
        const usuarioId = obtenerUsuarioId();
        
        if (!usuarioId) {
            console.error('❌ No se encontró usuario_id');
            mostrarError('No se encontró sesión activa. Redirigiendo...', true);
            setTimeout(() => window.location.href = '../../login.html', 2000);
            return;
        }
        
        console.log('👤 Usuario ID:', usuarioId);
        
        // RUTA CORREGIDA: desde Pág-Directivas/ subimos 2 niveles
       const apiUrl = `/povya/api/get_perfil.php?usuario_id=${usuarioId}`;
        console.log('🔗 URL de la API:', apiUrl);
        
        const response = await fetch(apiUrl);
        
        console.log('📡 Status de respuesta:', response.status);
        console.log('📡 Content-Type:', response.headers.get('content-type'));
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('❌ La respuesta no es JSON:', text.substring(0, 200));
            throw new Error('El servidor no devolvió JSON válido');
        }
        
        const result = await response.json();
        console.log('📦 Datos recibidos:', result);
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        const perfil = result.data;
        console.log('✅ Perfil cargado:', perfil);
        
        // Llenar formulario con datos actuales
        document.getElementById('nombre').value = perfil.nombre_completo || '';
        document.getElementById('id-directiva').value = `D-${String(perfil.id).padStart(8, '0')}`;
        document.getElementById('cargo').value = perfil.cargo || '';
        document.getElementById('correo').value = perfil.email || '';
        document.getElementById('departamento').value = perfil.departamento || '';
        document.getElementById('telefono').value = perfil.telefono || '';
        document.getElementById('extension').value = perfil.extension || '';
        document.getElementById('direccion').value = perfil.direccion || '';
        document.getElementById('titulos').value = perfil.titulos_academicos || '';
        document.getElementById('experiencia').value = perfil.anos_experiencia || '';
        
        // Fecha de nombramiento (formato YYYY-MM-DD para input date)
        if (perfil.fecha_nombramiento) {
            document.getElementById('fecha-nombramiento').value = perfil.fecha_nombramiento;
        }
        
        // Mostrar foto actual
        if (perfil.foto_perfil) {
            document.getElementById('fotoPreview').src = '../../' + perfil.foto_perfil;
        }
        
        console.log('✅ Formulario llenado con datos del servidor');
        
    } catch (error) {
        console.error('❌ Error al cargar datos:', error);
        mostrarError('Error al cargar los datos: ' + error.message);
    }
}

// ==========================================
// MOSTRAR ERROR
// ==========================================
function mostrarError(mensaje, bloqueante = false) {
    const alerta = document.createElement('div');
    alerta.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #e74c3c;
        color: white;
        padding: 20px 30px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 9999;
        max-width: 500px;
        text-align: center;
        font-family: 'Alice', Arial, sans-serif;
    `;
    
    alerta.innerHTML = `<strong>❌ Error:</strong><br>${mensaje}`;
    document.body.appendChild(alerta);
    
    if (!bloqueante) {
        setTimeout(() => {
            alerta.style.transition = 'opacity 0.5s';
            alerta.style.opacity = '0';
            setTimeout(() => alerta.remove(), 500);
        }, 5000);
    }
}

// ==========================================
// PREVISUALIZAR FOTO ANTES DE SUBIR
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    const fotoInput = document.getElementById('fotoInput');
    if (fotoInput) {
        fotoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                // Validar que sea una imagen
                if (!file.type.startsWith('image/')) {
                    alert('Por favor selecciona un archivo de imagen válido');
                    return;
                }
                
                // Validar tamaño máximo (5MB)
                if (file.size > 5 * 1024 * 1024) {
                    alert('La imagen es demasiado grande. Tamaño máximo: 5MB');
                    return;
                }
                
                // Previsualizar imagen
                const reader = new FileReader();
                reader.onload = function(event) {
                    document.getElementById('fotoPreview').src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

// ==========================================
// SUBIR FOTO DE PERFIL
// ==========================================
async function subirFotoPerfil() {
    const fileInput = document.getElementById('fotoInput');
    const file = fileInput.files[0];
    
    if (!file) {
        return null; // No hay foto para subir
    }
    
    try {
        const usuarioId = obtenerUsuarioId();
        
        // Crear FormData para enviar archivo
        const formData = new FormData();
        formData.append('foto', file);
        formData.append('usuario_id', usuarioId);
        formData.append('tipo', 'perfil');
        
        // RUTA CORREGIDA
        const response = await fetch('../../api/upload_foto.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        console.log('📸 Foto subida exitosamente:', result.data.ruta);
        return result.data.ruta; // Retornar ruta de la foto
        
    } catch (error) {
        console.error('Error al subir foto:', error);
        throw error;
    }
}

// ==========================================
// GUARDAR CAMBIOS DEL PERFIL
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('formAjustes');
    
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            try {
                console.log('💾 Guardando cambios...');
                
                const usuarioId = obtenerUsuarioId();
                
                if (!usuarioId) {
                    alert('No se encontró sesión activa');
                    return;
                }
                
                // Mostrar indicador de carga
                const btnGuardar = e.target.querySelector('button[type="submit"]');
                const textoOriginal = btnGuardar.textContent;
                btnGuardar.textContent = 'Guardando...';
                btnGuardar.disabled = true;
                
                // Primero subir foto si hay una seleccionada
                const fileInput = document.getElementById('fotoInput');
                if (fileInput && fileInput.files.length > 0) {
                    console.log('📸 Subiendo foto...');
                    await subirFotoPerfil();
                }
                
                // Preparar datos del formulario
                const datosActualizados = {
                    usuario_id: usuarioId,
                    nombre_completo: document.getElementById('nombre').value,
                    cargo: document.getElementById('cargo').value,
                    departamento: document.getElementById('departamento').value,
                    fecha_nombramiento: document.getElementById('fecha-nombramiento').value,
                    telefono: document.getElementById('telefono').value,
                    extension: document.getElementById('extension').value,
                    direccion: document.getElementById('direccion').value,
                    titulos_academicos: document.getElementById('titulos').value,
                    anos_experiencia: parseInt(document.getElementById('experiencia').value) || null
                };
                
                console.log('📤 Enviando datos:', datosActualizados);
                
                // RUTA CORREGIDA
                const response = await fetch('/povya/api/update_perfil.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(datosActualizados)
                });
                
                const result = await response.json();
                console.log('📥 Respuesta del servidor:', result);
                
                if (!result.success) {
                    throw new Error(result.message);
                }
                
                // Mostrar mensaje de éxito
                const mensaje = document.getElementById('mensaje');
                if (mensaje) {
                    mensaje.classList.add('show');
                }
                
                // Restaurar botón
                btnGuardar.textContent = textoOriginal;
                btnGuardar.disabled = false;
                
                console.log('✅ Cambios guardados exitosamente');
                
                // Redirigir al perfil después de 2 segundos
                setTimeout(() => {
                    if (mensaje) mensaje.classList.remove('show');
                    window.location.href = 'perfil-directivas.html';
                }, 2000);
                
            } catch (error) {
                console.error('❌ Error al guardar:', error);
                alert('Error al guardar los cambios: ' + error.message);
                
                // Restaurar botón en caso de error
                const btnGuardar = e.target.querySelector('button[type="submit"]');
                if (btnGuardar) {
                    btnGuardar.textContent = 'Guardar cambios';
                    btnGuardar.disabled = false;
                }
            }
        });
    }
});

// ==========================================
// INICIALIZAR AL CARGAR LA PÁGINA
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 Página de ajustes cargada');
    cargarDatosActuales();
});
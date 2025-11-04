/**
 * login.js - Inicio de sesión CORREGIDO
 * Ubicación: C:\xampp\htdocs\povya\public\js\login.js
 */

// RUTA RELATIVA CORRECTA (desde public/login.html hacia api/)
const API_URL = '../api/login.php';

console.log('🚀 login.js cargado');

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('loginForm');

    if (!form) {
        console.error('❌ Formulario #loginForm no encontrado');
        return;
    }

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const formData = {
            correo: document.getElementById('correo').value.trim(),
            password: document.getElementById('password').value
        };

        // Validar campos vacíos
        if (!formData.correo || !formData.password) {
            alert('Por favor completa todos los campos');
            return;
        }

        const submitBtn = form.querySelector('.submit-btn') || form.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.textContent : 'Iniciar sesión';
        
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Iniciando sesión...';
        }

        try {
            console.log('📤 Enviando solicitud de login...');
            console.log('📧 Email:', formData.correo);

            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            console.log('📡 Status HTTP:', response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Respuesta del servidor:', errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            console.log('📥 Respuesta del login:', result);

            if (result.success) {
                console.log('✅ Login exitoso');
                
                // ==========================================
                // GUARDAR DATOS EN localStorage (persistente)
                // ==========================================
                localStorage.setItem('user_id', result.user.id);
                localStorage.setItem('usuario_id', result.user.id); // Ambas versiones
                localStorage.setItem('user_name', result.user.nombre_completo);
                localStorage.setItem('user_email', result.user.email);
                localStorage.setItem('tipo_cuenta', result.user.tipo_cuenta);
                localStorage.setItem('isLoggedIn', 'true');
                
                if (result.user.institucion_id) {
                    localStorage.setItem('institucion_id', result.user.institucion_id);
                }

                // ==========================================
                // GUARDAR DATOS EN sessionStorage
                // ==========================================
                sessionStorage.setItem('usuario_id', result.user.id);
                sessionStorage.setItem('nombre_completo', result.user.nombre_completo);
                sessionStorage.setItem('tipo_cuenta', result.user.tipo_cuenta);
                sessionStorage.setItem('email', result.user.email);
                
                if (result.user.institucion_id) {
                    sessionStorage.setItem('institucion_id', result.user.institucion_id);
                }

                console.log('💾 Datos guardados en storage:');
                console.log('- usuario_id:', result.user.id);
                console.log('- nombre_completo:', result.user.nombre_completo);
                console.log('- tipo_cuenta:', result.user.tipo_cuenta);
                console.log('- institucion_id:', result.user.institucion_id);

                alert('¡Bienvenido, ' + result.user.nombre_completo + '!');

                // ==========================================
                // REDIRIGIR SEGÚN TIPO DE CUENTA (CORREGIDO)
                // ==========================================
                let redirectUrl = 'index.html'; // Por defecto

                switch(result.user.tipo_cuenta) {
                    case 'estudiante':
                        redirectUrl = 'estudiante.html';
                        break;
                    case 'maestro': // ✅ SOLO 'maestro' (no 'profesor')
                        redirectUrl = 'maestro.html';
                        break;
                    case 'directiva':
                        redirectUrl = 'directivas.html';
                        break;
                    default:
                        console.warn('⚠️ Tipo de cuenta desconocido:', result.user.tipo_cuenta);
                        redirectUrl = 'index.html';
                }

                console.log('🔄 Redirigiendo a:', redirectUrl);
                
                setTimeout(() => {
                    window.location.href = redirectUrl;
                }, 500);

            } else {
                console.error('❌ Error en login:', result.message);
                alert('Error: ' + result.message);
            }

        } catch (error) {
            console.error('❌ Error completo:', error);
            alert('Error de conexión con el servidor.\n\nDetalles: ' + error.message + '\n\nRevisa la consola (F12) para más información.');
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        }
    });
});

// ==========================================
// TOGGLE VISIBILIDAD DE CONTRASEÑA
// ==========================================
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const icon = passwordInput.nextElementSibling;

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        if (icon) icon.textContent = '🙈';
    } else {
        passwordInput.type = 'password';
        if (icon) icon.textContent = '👁️';
    }
}
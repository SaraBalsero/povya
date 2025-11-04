// ==========================================
// register.js - Registro actualizado
// ==========================================

// ==========================================
// Mostrar/ocultar contraseña
// ==========================================
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = input.nextElementSibling;
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.textContent = '🙈';
    } else {
        input.type = 'password';
        icon.textContent = '👁️';
    }
}

// ==========================================
// Mostrar mensaje para estudiantes
// ==========================================
function checkAccountType() {
    const tipoCuenta = document.getElementById('tipoCuenta').value;
    const studentMessage = document.getElementById('studentMessage');
    
    if (tipoCuenta === 'estudiante') {
        studentMessage.style.display = 'block';
    } else {
        studentMessage.style.display = 'none';
    }
}

// ==========================================
// Validar contraseñas coincidan
// ==========================================
function validatePasswords() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorDiv = document.getElementById('passwordError');
    
    if (password && confirmPassword) {
        if (password !== confirmPassword) {
            errorDiv.style.display = 'block';
            return false;
        } else {
            errorDiv.style.display = 'none';
            return true;
        }
    }
    return true;
}

// Validar en tiempo real
document.getElementById('confirmPassword').addEventListener('input', validatePasswords);
document.getElementById('password').addEventListener('input', validatePasswords);

// ==========================================
// Enviar formulario de registro
// ==========================================
document.getElementById('registerForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Validar contraseñas
    if (!validatePasswords()) {
        alert('Las contraseñas no coinciden');
        return;
    }
    
    // Validar términos
    const termsCheckbox = document.getElementById('terms');
    if (!termsCheckbox.checked) {
        alert('Debes aceptar los Términos y Condiciones');
        return;
    }
    
    // Obtener datos del formulario
    const formData = {
        nombreCompleto: document.getElementById('nombreCompleto').value.trim(),
        tipoCuenta: document.getElementById('tipoCuenta').value,
        institucion: document.getElementById('institucion').value.trim(),
        correo: document.getElementById('correo').value.trim().toLowerCase(),
        password: document.getElementById('password').value
    };
    
    // Validar campos requeridos
    if (!formData.nombreCompleto || !formData.tipoCuenta || !formData.institucion || !formData.correo || !formData.password) {
        alert('Por favor completa todos los campos obligatorios');
        return;
    }
    
    // Deshabilitar botón de envío
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creando cuenta...';
    
    try {
        // Enviar datos al servidor
        const response = await fetch('../api/register.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        // Registro exitoso
        alert('✓ Cuenta creada exitosamente\n\nBienvenido a POVYA, ' + result.data.nombre);
        
        // Guardar datos en sessionStorage
        sessionStorage.setItem('usuario_id', result.data.id);
        sessionStorage.setItem('tipo_cuenta', result.data.tipo_cuenta);
        sessionStorage.setItem('nombre_completo', result.data.nombre);
        sessionStorage.setItem('institucion_id', result.data.institucion_id);
        
        // Redirigir según tipo de cuenta
        setTimeout(() => {
            switch(result.data.tipo_cuenta) {
                case 'maestro':
                    window.location.href = 'maestro.html';
                    break;
                case 'directiva':
                    window.location.href = 'directivas.html';
                    break;
                case 'estudiante':
                    window.location.href = 'estudiante.html';
                    break;
                default:
                    window.location.href = 'index.html';
            }
        }, 1500);
        
    } catch (error) {
        console.error('Error en registro:', error);
        alert('✗ Error al crear la cuenta:\n\n' + error.message);
        
        // Rehabilitar botón
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});

// ==========================================
// Validación en tiempo real del correo
// ==========================================
document.getElementById('correo').addEventListener('blur', function() {
    const email = this.value.trim();
    
    if (email && !email.includes('@')) {
        alert('El correo debe incluir un dominio institucional\nEjemplo: usuario@institucion.edu.co');
    }
});

// ==========================================
// Autocompletar institución desde el correo
// ==========================================
document.getElementById('correo').addEventListener('input', function() {
    const email = this.value.trim();
    const institucionInput = document.getElementById('institucion');
    
    if (email.includes('@')) {
        const domain = email.split('@')[1];
        if (domain && !institucionInput.value) {
            // Sugerir nombre de institución basado en dominio
            const nombreSugerido = domain.split('.')[0].toUpperCase();
            institucionInput.placeholder = `Ej: ${nombreSugerido}`;
        }
    }
});
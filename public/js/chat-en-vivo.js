 // Variables globales
    let mensajesPendientes = [];
    const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');

    // Respuestas automáticas simuladas
    const respuestasAutomaticas = {
      'hola': '¡Hola! 👋 Bienvenido a POVYA. ¿En qué puedo ayudarte hoy?',
      'crear cuenta': 'Para crear tu cuenta en POVYA:\n1. Haz clic en "Registrarse"\n2. Selecciona tu tipo de usuario\n3. Completa el formulario\n4. Verifica tu email\n\n¿Necesitas ayuda con algún paso específico?',
      'contraseña': 'Si olvidaste tu contraseña:\n1. Ve a "Iniciar Sesión"\n2. Haz clic en "¿Olvidaste tu contraseña?"\n3. Ingresa tu email\n4. Sigue las instrucciones del correo\n\n¿Te funciona este proceso?',
      'problema': 'Lamento que estés teniendo problemas. 😟\nPara ayudarte mejor, ¿podrías describirme:\n• ¿Qué estabas intentando hacer?\n• ¿Qué mensaje de error ves?\n• ¿En qué dispositivo estás?',
      'precio': 'POVYA ofrece diferentes planes según tus necesidades:\n\n📚 Plan Estudiante: Gratuito\n👨‍🏫 Plan Maestro: Gratuito\n🏫 Plan Institucional: Contáctanos\n\n¿Sobre qué plan necesitas más información?',
      'gracias': '¡De nada! 😊 ¿Hay algo más en lo que pueda ayudarte?',
      'adios': '¡Hasta pronto! Si necesitas más ayuda, no dudes en volver. ¡Que tengas un excelente día! 👋'
    };

    // Inicialización
    window.addEventListener('DOMContentLoaded', () => {
      mostrarMensajeBienvenida();
      ajustarTextarea();
    });

    // Mostrar mensaje de bienvenida del agente
    function mostrarMensajeBienvenida() {
      setTimeout(() => {
        const welcomeMsg = document.querySelector('.welcome-message');
        if (welcomeMsg) {
          welcomeMsg.remove();
        }
        agregarMensaje('¡Hola! Soy tu agente de soporte POVYA. ¿En qué puedo ayudarte hoy? 😊', 'agent');
      }, 1000);
    }

    // Agregar mensaje al chat
    function agregarMensaje(texto, tipo = 'user') {
      const messageDiv = document.createElement('div');
      messageDiv.className = `message ${tipo}`;
      
      const avatar = tipo === 'user' ? '👤' : '👨‍💼';
      const now = new Date();
      const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
          <div class="message-text">${texto.replace(/\n/g, '<br>')}</div>
          <div class="message-time">${time}</div>
        </div>
      `;
      
      chatMessages.appendChild(messageDiv);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Mostrar indicador de escritura
    function mostrarEscribiendo() {
      const typingDiv = document.createElement('div');
      typingDiv.className = 'typing-indicator active';
      typingDiv.id = 'typingIndicator';
      typingDiv.innerHTML = `
        <div class="message-avatar">👨‍💼</div>
        <div class="typing-dots">
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
        </div>
      `;
      chatMessages.appendChild(typingDiv);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Ocultar indicador de escritura
    function ocultarEscribiendo() {
      const typingIndicator = document.getElementById('typingIndicator');
      if (typingIndicator) {
        typingIndicator.remove();
      }
    }

    // Generar respuesta automática
    function generarRespuesta(mensaje) {
      const mensajeLower = mensaje.toLowerCase();
      
      for (const [keyword, respuesta] of Object.entries(respuestasAutomaticas)) {
        if (mensajeLower.includes(keyword)) {
          return respuesta;
        }
      }
      
      return '¡Gracias por tu mensaje! Un agente te responderá en breve. Mientras tanto, puedes revisar nuestro Centro de Ayuda o usar las acciones rápidas. 📚';
    }

    // Enviar mensaje
    function enviarMensaje() {
      const mensaje = chatInput.value.trim();
      
      if (mensaje === '') return;
      
      // Agregar mensaje del usuario
      agregarMensaje(mensaje, 'user');
      chatInput.value = '';
      ajustarTextarea();
      
      // Simular respuesta del agente
      mostrarEscribiendo();
      
      setTimeout(() => {
        ocultarEscribiendo();
        const respuesta = generarRespuesta(mensaje);
        agregarMensaje(respuesta, 'agent');
      }, 1500 + Math.random() * 1000);
    }

    // Enviar mensaje rápido
    function enviarMensajeRapido(texto) {
      chatInput.value = texto;
      enviarMensaje();
    }

    // Manejar Enter
    function handleKeyPress(event) {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        enviarMensaje();
      }
    }

    // Ajustar altura del textarea
    function ajustarTextarea() {
      chatInput.style.height = 'auto';
      chatInput.style.height = chatInput.scrollHeight + 'px';
    }

    chatInput.addEventListener('input', ajustarTextarea);

    // Adjuntar archivo
    function adjuntarArchivo() {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*,.pdf,.doc,.docx';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          agregarMensaje(`📎 Archivo adjunto: ${file.name}`, 'user');
          setTimeout(() => {
            mostrarEscribiendo();
            setTimeout(() => {
              ocultarEscribiendo();
              agregarMensaje('He recibido tu archivo. Lo revisaré y te responderé en un momento. 📄', 'agent');
            }, 2000);
          }, 500);
        }
      };
      input.click();
    }

    // Limpiar chat
    function limpiarChat() {
      if (confirm('¿Estás seguro de que deseas limpiar el chat? Esta acción no se puede deshacer.')) {
        chatMessages.innerHTML = '';
        mostrarMensajeBienvenida();
      }
    }

    // Descargar chat
    function descargarChat() {
      const mensajes = Array.from(chatMessages.querySelectorAll('.message'));
      if (mensajes.length === 0) {
        alert('No hay mensajes para descargar');
        return;
      }
      
      let transcript = 'TRANSCRIPT DEL CHAT - POVYA\n';
      transcript += '================================\n\n';
      
      mensajes.forEach(msg => {
        const tipo = msg.classList.contains('user') ? 'TÚ' : 'AGENTE';
        const texto = msg.querySelector('.message-text').textContent;
        const hora = msg.querySelector('.message-time').textContent;
        transcript += `[${hora}] ${tipo}: ${texto}\n\n`;
      });
      
      const blob = new Blob([transcript], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-povya-${new Date().getTime()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
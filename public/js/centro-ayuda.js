    // Toggle FAQ
    function toggleFAQ(element) {
      const faqItem = element.parentElement;
      const isActive = faqItem.classList.contains('active');
      
      // Cerrar todos los FAQs
      document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('active');
      });
      
      // Abrir el seleccionado si no estaba activo
      if (!isActive) {
        faqItem.classList.add('active');
      }
    }

    // Búsqueda de ayuda
    function buscarAyuda() {
      const searchTerm = document.getElementById('searchInput').value.toLowerCase();
      
      if (searchTerm.trim() === '') {
        alert('Por favor ingresa un término de búsqueda');
        return;
      }
      
      // Simular búsqueda (aquí conectarías con tu base de datos)
      const faqItems = document.querySelectorAll('.faq-question h3');
      let found = false;
      
      faqItems.forEach(item => {
        const faqItem = item.closest('.faq-item');
        if (item.textContent.toLowerCase().includes(searchTerm)) {
          faqItem.classList.add('active');
          faqItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
          found = true;
        }
      });
      
      if (!found) {
        alert('No se encontraron resultados. Intenta con otros términos o contacta a soporte.');
      }
    }

    // Permitir búsqueda con Enter
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        buscarAyuda();
      }
    });

    // Función para mostrar categoría
    function mostrarCategoria(categoria) {
      alert(`Navegando a la categoría: ${categoria}\n\nEsta sección mostraría artículos específicos de la categoría seleccionada.`);
      // Aquí implementarías la navegación a una página de categoría específica
    }

    // Smooth scroll para enlaces internos
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

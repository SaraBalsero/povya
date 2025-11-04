/* ==========================================================
   JS - index.js
   Comportamiento dinámico para las secciones de UTILIDADES
   ========================================================== */

// Seleccionamos los botones de pestañas y los contenedores
const tabButtons = document.querySelectorAll('.tab-btn');
const utilityContents = document.querySelectorAll('.utility-content');

// Función para mostrar el contenido correspondiente
tabButtons.forEach(button => {
  button.addEventListener('click', () => {
    const target = button.getAttribute('data-target');

    // Quitar clase activa de todos los botones
    tabButtons.forEach(btn => btn.classList.remove('active'));

    // Quitar clase activa de todos los contenidos
    utilityContents.forEach(content => content.classList.remove('active'));

    // Activar el botón y el contenido seleccionado
    button.classList.add('active');
    document.getElementById(`utility-${target}`).classList.add('active');
  });
});

/* ==========================================================
   ANIMACIÓN SUAVE DE APARICIÓN
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const sections = document.querySelectorAll(
    '.hero-section, .info-section, .objective-section, .utilities-section, .about-section, .support-section, .contact-section'
  );

  // Añade efecto al hacer scroll
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.1 }
  );

  sections.forEach(section => observer.observe(section));
});

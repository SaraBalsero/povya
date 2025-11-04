/**
 * ==============================================================
 * ARCHIVO: index-estudiante.js
 * UBICACIÓN: C:\xampp\htdocs\povya\public\js\Estudiante_js\index-estudiante.js
 * PROPÓSITO: Panel principal del estudiante (estudiante.html)
 * ==============================================================
 */

// ========== VARIABLES GLOBALES ==========
let currentSlide = 0;
let estudianteId = null;
let institucionId = null;

// ========== VERIFICACIÓN DE SESIÓN ==========
document.addEventListener('DOMContentLoaded', async () => {
  /*  const session = JSON.parse(localStorage.getItem('session') || '{}');
    
    if (!session.user_id || session.rol !== 'estudiante') {
        alert('⚠️ Debes iniciar sesión como estudiante');
        window.location.href = 'login.html';
        return;
    }*/

    estudianteId = session.user_id;
    institucionId = session.institucion_id;

    // Cargar datos del estudiante
    await cargarNombreEstudiante();
    await cargarAnuncios();

    // Inicializar carrusel
    inicializarCarrusel();
});

// ========== CARGAR NOMBRE DEL ESTUDIANTE ==========
async function cargarNombreEstudiante() {
    try {
        const response = await fetch(`../api/estudiante/get_perfil_estudiante.php?estudiante_id=${estudianteId}`);
        const data = await response.json();

        if (data.success) {
            const nombre = data.estudiante.nombre.split(' ')[0]; // Primer nombre
            document.getElementById('studentName').textContent = nombre;
            
            // Actualizar foto en el panel lateral
            const fotoPerfil = document.querySelector('.panel-profile-photo');
            if (fotoPerfil && data.estudiante.foto_perfil) {
                fotoPerfil.src = data.estudiante.foto_perfil;
            }
        }
    } catch (error) {
        console.error('Error al cargar nombre:', error);
    }
}

// ========== CARGAR ANUNCIOS (CARRUSEL) ==========
async function cargarAnuncios() {
    try {
        const response = await fetch(`../api/compartido/get_anuncios.php?institucion_id=${institucionId}`);
        const data = await response.json();

        if (data.success && data.anuncios.length > 0) {
            const slides = document.getElementById('carouselSlides');
            slides.innerHTML = '';

            // Filtrar solo anuncios con imagen
            const anunciosConImagen = data.anuncios.filter(a => a.imagen_url);

            if (anunciosConImagen.length > 0) {
                anunciosConImagen.forEach(anuncio => {
                    const slide = document.createElement('div');
                    slide.className = 'carousel-slide';
                    slide.style.backgroundImage = `url('${anuncio.imagen_url}')`;
                    slide.textContent = anuncio.titulo;
                    slides.appendChild(slide);
                });

                inicializarCarrusel();
            }
        }
    } catch (error) {
        console.error('Error al cargar anuncios:', error);
    }
}

// ========== CARRUSEL ==========
function inicializarCarrusel() {
    const slides = document.querySelectorAll('.carousel-slide');
    const indicators = document.getElementById('carouselIndicators');
    
    if (slides.length === 0) return;
    
    indicators.innerHTML = '';

    slides.forEach((_, index) => {
        const dot = document.createElement('span');
        dot.className = 'indicator';
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        indicators.appendChild(dot);
    });

    showSlide(currentSlide);
    
    // Auto-avanzar cada 5 segundos
    setInterval(() => {
        moveCarousel(1);
    }, 5000);
}

function moveCarousel(direction) {
    const slides = document.querySelectorAll('.carousel-slide');
    if (slides.length === 0) return;
    
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    showSlide(currentSlide);
}

function goToSlide(index) {
    currentSlide = index;
    showSlide(currentSlide);
}

function showSlide(index) {
    const slidesContainer = document.getElementById('carouselSlides');
    const indicators = document.querySelectorAll('.indicator');
    
    if (!slidesContainer) return;
    
    slidesContainer.style.transform = `translateX(-${index * 100}%)`;
    
    indicators.forEach((indicator, i) => {
        indicator.classList.toggle('active', i === index);
    });
}

// ========== PANEL LATERAL ==========
function togglePanel() {
    const panel = document.getElementById('diagonalPanel');
    const icon = document.getElementById('toggleIcon');
    
    if (!panel || !icon) return;
    
    // Alternar entre cerrado y expandido
    if (panel.classList.contains('closed')) {
        panel.classList.remove('closed');
        panel.classList.add('expanded');
        icon.textContent = '←';
    } else if (panel.classList.contains('expanded')) {
        panel.classList.remove('expanded');
        panel.classList.add('closed');
        icon.textContent = '→';
    } else {
        // Estado inicial: expandir
        panel.classList.add('expanded');
        icon.textContent = '←';
    }
}

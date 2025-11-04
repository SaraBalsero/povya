/**
 * ==============================================================
 * ARCHIVO: index-maestro.js
 * UBICACIÓN: C:\xampp\htdocs\povya\public\js\Maestro_js\index-maestro.js
 * PROPÓSITO: Panel principal del maestro con estadísticas y carrusel
 * ==============================================================
 */

// ========== VARIABLES GLOBALES ==========
let currentSlide = 0;
let maestroId = null;

// ========== VERIFICACIÓN DE SESIÓN ==========
document.addEventListener('DOMContentLoaded', async () => {
   /* const session = JSON.parse(localStorage.getItem('session') || '{}');
    
    if (!session.user_id || session.rol !== 'maestro') {
        alert('⚠️ Debes iniciar sesión como maestro');
        window.location.href = 'login.html';
        return;
    }*/

    maestroId = session.user_id;

    // Cargar datos del maestro
    await cargarNombreMaestro();
    await cargarEstadisticas();
    await cargarAnuncios();
    await cargarActividadesRecientes();

    // Inicializar carrusel
    inicializarCarrusel();
});

// ========== CARGAR NOMBRE DEL MAESTRO ==========
async function cargarNombreMaestro() {
    try {
        const response = await fetch(`../api/get_perfil.php?usuario_id=${maestroId}`);
        const data = await response.json();

        if (data.success) {
    const nombre = data.data.nombre_completo.split(' ')[0];
            document.getElementById('welcomeName').textContent = `Profesor ${nombre}`;
document.getElementById('teacherName').textContent = nombre;
        }
    } catch (error) {
        console.error('Error al cargar nombre:', error);
    }
}

// ========== CARGAR ESTADÍSTICAS ==========
async function cargarEstadisticas() {
    try {
        const response = await fetch(`../api/maestro/get_estadisticas_maestro.php?maestro_id=${maestroId}`);
        const data = await response.json();

        if (data.success) {
            const stats = data.estadisticas;
            
            document.getElementById('totalStudents').textContent = stats.total_estudiantes || 0;
            document.getElementById('totalGroups').textContent = stats.total_grupos || 0;
            document.getElementById('upcomingExams').textContent = stats.examenes_proximos || 0;
            document.getElementById('pendingTasks').textContent = stats.tareas_pendientes || 0;
        }
    } catch (error) {
        console.error('Error al cargar estadísticas:', error);
    }
}

// ========== CARGAR ANUNCIOS (CARRUSEL) ==========
async function cargarAnuncios() {
    try {
        const session = JSON.parse(localStorage.getItem('session'));
        const response = await fetch(`../api/compartido/get_anuncios.php?institucion_id=${session.institucion_id}`);
        const data = await response.json();

        if (data.success && data.anuncios.length > 0) {
            const slides = document.getElementById('carouselSlides');
            slides.innerHTML = '';

            data.anuncios.forEach(anuncio => {
                if (anuncio.imagen_url) {
                    const slide = document.createElement('div');
                    slide.className = 'carousel-slide';
                    slide.style.backgroundImage = `url('${anuncio.imagen_url}')`;
                    slide.textContent = anuncio.titulo;
                    slides.appendChild(slide);
                }
            });

            inicializarCarrusel();
        }
    } catch (error) {
        console.error('Error al cargar anuncios:', error);
    }
}

// ========== CARGAR ACTIVIDADES RECIENTES ==========
async function cargarActividadesRecientes() {
    try {
        const response = await fetch(`../api/maestro/get_actividades_recientes.php?maestro_id=${maestroId}`);
        const data = await response.json();

        if (data.success && data.actividades.length > 0) {
            const container = document.querySelector('.recent-activity');
            
            // Limpiar actividades existentes (excepto el título)
            const items = container.querySelectorAll('.activity-item');
            items.forEach(item => item.remove());

            // Agregar nuevas actividades
            data.actividades.forEach(act => {
                const item = document.createElement('div');
                item.className = 'activity-item';
                item.innerHTML = `
                    <div class="activity-date">${formatearFecha(act.fecha)}</div>
                    <div class="activity-text">${act.descripcion}</div>
                `;
                container.appendChild(item);
            });
        }
    } catch (error) {
        console.error('Error al cargar actividades:', error);
    }
}

// ========== CARRUSEL ==========
function inicializarCarrusel() {
    const slides = document.querySelectorAll('.carousel-slide');
    const indicators = document.getElementById('carouselIndicators');
    indicators.innerHTML = '';

    slides.forEach((_, index) => {
        const dot = document.createElement('span');
        dot.className = 'indicator';
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        indicators.appendChild(dot);
    });

    showSlide(currentSlide);
}

function moveCarousel(direction) {
    const slides = document.querySelectorAll('.carousel-slide');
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

// ========== UTILIDADES ==========
function formatearFecha(fechaStr) {
    const fecha = new Date(fechaStr);
    const ahora = new Date();
    const diff = ahora - fecha;
    
    const minutos = Math.floor(diff / 60000);
    const horas = Math.floor(diff / 3600000);
    const dias = Math.floor(diff / 86400000);

    if (minutos < 60) return `Hace ${minutos} minutos`;
    if (horas < 24) return `Hace ${horas} horas`;
    if (dias === 0) return 'Hoy';
    if (dias === 1) return 'Ayer';
    
    return fecha.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
}
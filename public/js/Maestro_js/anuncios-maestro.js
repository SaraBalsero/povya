/**
 * ==============================================================
 * ARCHIVO: anuncios-maestro.js
 * UBICACIÓN: C:\xampp\htdocs\povya\public\js\Maestro_js\anuncios-maestro.js
 * PROPÓSITO: Ver anuncios institucionales (texto e imágenes)
 * CONEXIÓN: Usa api/compartido/get_anuncios.php
 * NOTA: Este archivo se usará cuando agregues la sección al HTML
 * ==============================================================
 */

// ========== VARIABLES GLOBALES ==========
let maestroId = null;
let institucionId = null;
let anuncios = [];

// ========== VERIFICACIÓN DE SESIÓN ==========
document.addEventListener('DOMContentLoaded', async () => {
   /* const session = JSON.parse(localStorage.getItem('session') || '{}');
    
    if (!session.user_id || session.rol !== 'maestro') {
        alert('⚠️ Debes iniciar sesión como maestro');
        window.location.href = '../login.html';
        return;
    }*/

    maestroId = session.user_id;
    institucionId = session.institucion_id;

    // Cargar anuncios
    await cargarAnuncios();
    renderizarAnunciosTexto();
    renderizarAnunciosImagenes();
});

// ========== CARGAR ANUNCIOS ==========
async function cargarAnuncios() {
    try {
        const response = await fetch(`../../api/compartido/get_anuncios.php?institucion_id=${institucionId}`);
        const data = await response.json();

        if (data.success) {
            anuncios = data.anuncios;
        }
    } catch (error) {
        console.error('Error al cargar anuncios:', error);
    }
}

// ========== RENDERIZAR ANUNCIOS DE TEXTO ==========
function renderizarAnunciosTexto() {
    // Buscar contenedor de anuncios de texto
    const container = document.getElementById('anunciosTexto');
    
    if (!container) {
        console.warn('No se encontró contenedor #anunciosTexto en el HTML');
        return;
    }

    // Filtrar solo anuncios de texto (sin imagen)
    const anunciosTexto = anuncios.filter(a => !a.imagen_url && a.contenido);

    if (anunciosTexto.length === 0) {
        container.innerHTML = '<p class="empty-message">No hay anuncios de texto disponibles</p>';
        return;
    }

    container.innerHTML = anunciosTexto.map(anuncio => `
        <div class="anuncio-texto-card">
            <div class="anuncio-header">
                <h3 class="anuncio-titulo">${anuncio.titulo}</h3>
                <span class="anuncio-fecha">${formatearFecha(anuncio.fecha_publicacion)}</span>
            </div>
            <div class="anuncio-contenido">
                ${anuncio.contenido}
            </div>
        </div>
    `).join('');
}

// ========== RENDERIZAR ANUNCIOS CON IMÁGENES (CARRUSEL) ==========
function renderizarAnunciosImagenes() {
    // Este código ya está integrado en index-maestro.js
    // Solo se incluye aquí como referencia
    
    const anunciosConImagen = anuncios.filter(a => a.imagen_url);
    
    if (anunciosConImagen.length === 0) {
        console.log('No hay anuncios con imagen');
        return;
    }

    // El carrusel se maneja en index-maestro.js
    console.log(`${anunciosConImagen.length} anuncios con imagen cargados en el carrusel`);
}

// ========== UTILIDADES ==========
function formatearFecha(fechaStr) {
    const fecha = new Date(fechaStr);
    const ahora = new Date();
    const diff = ahora - fecha;
    
    const dias = Math.floor(diff / 86400000);

    if (dias === 0) return 'Hoy';
    if (dias === 1) return 'Ayer';
    if (dias < 7) return `Hace ${dias} días`;
    
    return fecha.toLocaleDateString('es-ES', { 
        day: '2-digit', 
        month: 'long', 
        year: 'numeric' 
    });
}
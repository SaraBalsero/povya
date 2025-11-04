document.addEventListener("DOMContentLoaded", () => {
  const maestroId = parseInt(localStorage.getItem("usuario_id"));
  cargarPlanesDelMaestro(maestroId);
  cargarMateriasYGrupos(); // Cargar opciones para el formulario
});

// Función para abrir el modal
function openModal(modalId) {
  const modal = document.getElementById(`modal${modalId.charAt(0).toUpperCase() + modalId.slice(1)}`);
  if (modal) {
    modal.classList.add('show');
  }
}

// Función para cerrar el modal
function closeModal(modalId) {
  const modal = document.getElementById(`modal${modalId.charAt(0).toUpperCase() + modalId.slice(1)}`);
  if (modal) {
    modal.classList.remove('show');
    // Limpiar el formulario
    const form = modal.querySelector('form');
    if (form) {
      form.reset();
    } else {
      // Si no hay form, limpiar inputs manualmente
      modal.querySelectorAll('input, textarea, select').forEach(field => {
        if (field.type !== 'file') {
          field.value = '';
        } else {
          field.value = null;
        }
      });
    }
  }
}

// Cerrar modal al hacer clic fuera del contenido
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('show');
  }
});

// Cerrar modal con tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal.show').forEach(modal => {
      modal.classList.remove('show');
    });
  }
});

// Cargar materias y grupos para el formulario
function cargarMateriasYGrupos() {
  const maestroId = localStorage.getItem("usuario_id");
  
  // Cargar materias
  fetch(`../../api/maestro/get_materias_maestro.php?maestro_id=${maestroId}`)
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("materiaSelect");
      select.innerHTML = '<option value="">Seleccione una materia</option>';
      if (data.success && Array.isArray(data.materias)) {
        data.materias.forEach(materia => {
          select.innerHTML += `<option value="${materia.id}">${materia.nombre}</option>`;
        });
      }
    })
    .catch(err => console.error("Error cargando materias:", err));

  // Cargar grupos
  fetch(`../../api/maestro/get_grupos_maestro.php?maestro_id=${maestroId}`)
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("grupoSelect");
      select.innerHTML = '<option value="">Seleccione un grupo</option>';
      if (data.success && Array.isArray(data.grupos)) {
        data.grupos.forEach(grupo => {
          select.innerHTML += `<option value="${grupo.id}">${grupo.nombre}</option>`;
        });
      }
    })
    .catch(err => console.error("Error cargando grupos:", err));
}

function cargarPlanesDelMaestro(maestroId) {
  const container = document.getElementById("materiasAccordion");
  
  fetch("../../api/maestro/get_planes_maestro.php?maestro_id=" + maestroId)
    .then(res => res.json())
    .then(data => {
      container.innerHTML = "";

      if (!data.success || !Array.isArray(data.planes) || data.planes.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">📖</div>
            <p>No hay planes de estudio disponibles.</p>
            <p>Haz clic en "Nuevo Plan de Estudio" para comenzar.</p>
          </div>
        `;
        actualizarEstadisticas(0, 0, 0);
        return;
      }

      const grupos = agruparPorGrupo(data.planes);
      let totalTemas = 0;
      let temasCompletados = 0;

      Object.keys(grupos).forEach(grupo => {
        const materia = document.createElement("div");
        materia.className = "materia";
        
        const header = document.createElement("div");
        header.className = "materia-header";
        header.innerHTML = `
          <div class="materia-header-info">
            <span class="materia-icon">📚</span>
            <span>${grupo}</span>
          </div>
          <div class="materia-actions">
            <span class="btn-icon">▼</span>
          </div>
        `;
        
        header.addEventListener('click', function() {
          materia.classList.toggle('open');
        });

        const body = document.createElement("div");
        body.className = "materia-body";
        
        const temasList = document.createElement("div");
        temasList.className = "temas-list";

        grupos[grupo].forEach(plan => {
          totalTemas++;
          if (plan.estado === 'completado') temasCompletados++;

          const tema = document.createElement("div");
          tema.className = "tema";
          tema.innerHTML = `
            <div class="tema-info">
              <div class="tema-titulo">📖 ${plan.tema}</div>
              <div class="tema-detalles">
                <span>📚 ${plan.materia_nombre}</span>
                <span>📅 Periodo ${plan.periodo}</span>
                <span>⏱️ ${plan.duracion_horas} horas</span>
                <span class="estado-badge estado-${plan.estado}">
                  ${plan.estado === 'completado' ? '✅ Completado' : 
                    plan.estado === 'progreso' ? '🔄 En Progreso' : 
                    '⏳ Pendiente'}
                </span>
              </div>
            </div>
            <div class="tema-acciones">
              <button class="btn-tema btn-editar-tema" onclick="verRecursosPlan(${plan.plan_id})">
                📂 Ver Recursos
              </button>
            </div>
          `;
          
          // Contenedor para recursos
          const recursosContainer = document.createElement("div");
          recursosContainer.id = `recursos-${plan.plan_id}`;
          recursosContainer.className = "recursos-container";
          recursosContainer.style.display = "none";
          recursosContainer.style.marginTop = "10px";
          recursosContainer.style.padding = "10px";
          recursosContainer.style.background = "#f9f9f9";
          recursosContainer.style.borderRadius = "8px";
          
          tema.appendChild(recursosContainer);
          temasList.appendChild(tema);
        });

        body.appendChild(temasList);
        materia.appendChild(header);
        materia.appendChild(body);
        container.appendChild(materia);
      });

      // Actualizar estadísticas
      const numMaterias = Object.keys(grupos).length;
      actualizarEstadisticas(numMaterias, totalTemas, temasCompletados);
    })
    .catch(err => {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">❌</div>
          <p>Error al cargar los planes de estudio.</p>
          <p>Por favor, intenta nuevamente.</p>
        </div>
      `;
      console.error("Error:", err);
    });
}

function actualizarEstadisticas(materias, totalTemas, completados) {
  document.getElementById("totalMaterias").textContent = materias;
  document.getElementById("totalTemas").textContent = totalTemas;
  document.getElementById("temasCompletados").textContent = completados;
  
  const progreso = totalTemas > 0 ? Math.round((completados / totalTemas) * 100) : 0;
  document.getElementById("progresoTotal").textContent = progreso + "%";
}

function agruparPorGrupo(planes) {
  const agrupado = {};
  planes.forEach(plan => {
    const grupo = plan.grupo_nombre || "Sin grupo";
    if (!agrupado[grupo]) {
      agrupado[grupo] = [];
    }
    agrupado[grupo].push(plan);
  });
  return agrupado;
}

function verRecursosPlan(planId) {
  const contenedor = document.getElementById(`recursos-${planId}`);
  
  // Toggle visibility
  if (contenedor.style.display === "block") {
    contenedor.style.display = "none";
    return;
  }
  
  contenedor.style.display = "block";
  contenedor.innerHTML = "<p>Cargando recursos...</p>";

  fetch(`../../api/compartido/get_recursos_plan.php?plan_id=${planId}`)
    .then(res => res.json())
    .then(data => {
      contenedor.innerHTML = "";

      if (!data.success || !Array.isArray(data.recursos) || data.recursos.length === 0) {
        contenedor.innerHTML = "<p style='color: #666;'>No hay recursos asociados.</p>";
        return;
      }

      data.recursos.forEach(recurso => {
        const div = document.createElement("div");
        div.className = "recurso-item";
        div.style.padding = "10px";
        div.style.marginBottom = "8px";
        div.style.background = "white";
        div.style.borderRadius = "6px";
        div.style.borderLeft = "3px solid var(--azul-vivido)";
        
        div.innerHTML = `
          <strong style="color: var(--azul-vivido);">${recurso.titulo}</strong> 
          <span style="background: #e3f2fd; padding: 2px 8px; border-radius: 4px; font-size: 12px;">
            ${recurso.tipo_recurso}
          </span>
          <br>
          <span style="color: #666; font-size: 14px;">${recurso.descripcion || 'Sin descripción'}</span><br>
          ${recurso.archivo_url ? `<a href="${recurso.archivo_url}" target="_blank" style="color: var(--verde-activo); text-decoration: none;">🔎 Ver archivo</a><br>` : ""}
          ${recurso.fecha_entrega ? `<em style="color: #999; font-size: 13px;">Entrega: ${recurso.fecha_entrega}</em><br>` : ""}
          ${recurso.puntaje_maximo ? `<em style="color: #999; font-size: 13px;">Puntaje máximo: ${recurso.puntaje_maximo}</em>` : ""}
        `;
        contenedor.appendChild(div);
      });
    })
    .catch(err => {
      contenedor.innerHTML = "<p style='color: red;'>Error al cargar recursos.</p>";
      console.error("Error:", err);
    });
}

function guardarPlanEstudio() {
  const formData = new FormData();
  formData.append("maestro_id", localStorage.getItem("usuario_id"));
  formData.append("materia_id", document.getElementById("materiaSelect").value);
  formData.append("grupo_id", document.getElementById("grupoSelect").value);
  formData.append("tema", document.getElementById("nombreTema").value);
  formData.append("descripcion", document.getElementById("descripcionTema").value);
  formData.append("periodo", document.getElementById("periodoTema").value);
  formData.append("fecha_inicio", document.getElementById("fechaInicioTema").value);
  formData.append("fecha_fin", document.getElementById("fechaFinTema").value);
  formData.append("duracion_horas", document.getElementById("duracionTema").value);
  formData.append("estado", document.getElementById("estadoTema").value);

  formData.append("tipo_recurso", document.getElementById("tipoRecurso").value);
  formData.append("titulo_recurso", document.getElementById("tituloRecurso").value);
  formData.append("descripcion_recurso", document.getElementById("descripcionRecurso").value);
  
  const archivoInput = document.getElementById("archivoRecurso");
  if (archivoInput.files[0]) {
    formData.append("archivo", archivoInput.files[0]);
  }
  
  formData.append("fecha_entrega", document.getElementById("fechaEntregaRecurso").value);
  formData.append("puntaje_maximo", document.getElementById("puntajeMaximoRecurso").value);
  formData.append("visible_estudiantes", document.getElementById("visibleEstudiantes").value);

  fetch("../../api/maestro/guardar_plan_estudio.php", {
    method: "POST",
    body: formData
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        mostrarNotificacion("✅ Plan guardado correctamente", "success");
        closeModal("agregarPlan");
        cargarPlanesDelMaestro(localStorage.getItem("usuario_id"));
      } else {
        mostrarNotificacion("❌ Error: " + data.message, "error");
      }
    })
    .catch(err => {
      mostrarNotificacion("❌ Error de conexión", "error");
      console.error(err);
    });
}

// Función para mostrar notificaciones
function mostrarNotificacion(mensaje, tipo = "success") {
  const notification = document.getElementById("notification");
  notification.textContent = mensaje;
  notification.style.background = tipo === "success" ? "var(--verde-activo)" : "var(--rojo)";
  notification.classList.add("show");
  
  setTimeout(() => {
    notification.classList.remove("show");
  }, 3000);
}
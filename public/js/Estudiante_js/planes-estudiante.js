document.addEventListener("DOMContentLoaded", () => {
  const estudianteId = parseInt(localStorage.getItem("usuario_id"));
  cargarPlanesDelEstudiante(estudianteId);
});

function cargarPlanesDelEstudiante(estudianteId) {
  fetch("../../api/estudiante/get_planes_estudiante.php?estudiante_id=" + estudianteId)
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("planesContainer");
      container.innerHTML = "";

      if (!data.success || !Array.isArray(data.planes)) {
        container.innerHTML = "<p>No se encontraron planes de estudio.</p>";
        return;
      }

      const materias = agruparPorMateria(data.planes);

      Object.keys(materias).forEach(materia => {
        const bloque = document.createElement("div");
        bloque.className = "materia-bloque";
        bloque.innerHTML = `<h3>${materia}</h3>`;

        materias[materia].forEach(plan => {
          const card = document.createElement("div");
          card.className = "tema-card";
          card.innerHTML = `
            <p><strong>Tema:</strong> ${plan.tema}</p>
            <p><strong>Periodo:</strong> ${plan.periodo}</p>
            <p><strong>Duración:</strong> ${plan.duracion_horas} horas</p>
            <button onclick="verRecursosEstudiante(${plan.plan_id})">📂 Ver Recursos</button>
            <div id="recursos-est-${plan.plan_id}" class="recursos-container"></div>
          `;
          bloque.appendChild(card);
        });

        container.appendChild(bloque);
      });
    });
}

function agruparPorMateria(planes) {
  const agrupado = {};
  planes.forEach(plan => {
    if (!agrupado[plan.materia_nombre]) {
      agrupado[plan.materia_nombre] = [];
    }
    agrupado[plan.materia_nombre].push(plan);
  });
  return agrupado;
}

function verRecursosEstudiante(planId) {
  const contenedor = document.getElementById(`recursos-est-${planId}`);
  contenedor.innerHTML = "<p>Cargando recursos...</p>";

  fetch(`../../api/compartido/get_recursos_plan.php?plan_id=${planId}&solo_visibles=1`)
    .then(res => res.json())
    .then(data => {
      contenedor.innerHTML = "";

      if (!data.success || !Array.isArray(data.recursos) || data.recursos.length === 0) {
        contenedor.innerHTML = "<p>No hay recursos disponibles.</p>";
        return;
      }

      data.recursos.forEach(recurso => {
        const div = document.createElement("div");
        div.className = "recurso-item";
        div.innerHTML = `
          <strong>${recurso.titulo}</strong> (${recurso.tipo_recurso})<br>
          ${recurso.descripcion}<br>
          ${recurso.archivo_url ? `<a href="${recurso.archivo_url}" target="_blank">📎 Ver archivo</a><br>` : ""}
          ${recurso.fecha_entrega ? `<em>Entrega:</em> ${recurso.fecha_entrega}` : ""}
          ${recurso.puntaje_maximo ? `<em>Puntaje máximo:</em> ${recurso.puntaje_maximo}` : ""}
        `;
        contenedor.appendChild(div);
      });
    });
}
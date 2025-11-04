document.addEventListener("DOMContentLoaded", () => {
  const maestroId = parseInt(localStorage.getItem("usuario_id"));
  const institucionId = parseInt(localStorage.getItem("institucion_id"));
  cargarGruposDelMaestro(maestroId, institucionId);
});

function cargarGruposDelMaestro(maestroId, institucionId) {
  fetch(`../../api/directiva/get_grupos.php?institucion_id=${institucionId}`)
    .then(res => res.json())
    .then(data => {
      const grupos = data.data.filter(g => g.tutor_id === maestroId || g.num_maestros > 0);
      const container = document.getElementById("gruposAsignadosContainer");
      container.innerHTML = "";

      grupos.forEach(grupo => {
        const card = document.createElement("div");
        card.className = "materia-horario-card";
        card.innerHTML = `
          <h3>${grupo.nombre_completo} ${grupo.tutor_id === maestroId ? "(Director)" : ""}</h3>
          <p><strong>Estudiantes:</strong> ${grupo.num_estudiantes}</p>
          <p><strong>Materias:</strong> ${grupo.num_materias}</p>
          <button class="btn btn-schedule" onclick="verEstudiantes(${grupo.id})">👥 Ver Estudiantes</button>
          <button class="btn btn-contact" onclick="verMateriasHorario(${grupo.id})">📅 Ver Horario</button>
        `;
        container.appendChild(card);
      });
    });
}

function verEstudiantes(grupoId) {
  const institucionId = parseInt(localStorage.getItem("institucion_id"));
  fetch(`../../api/directiva/get_estudiantes.php?institucion_id=${institucionId}&grupo=${grupoId}`)
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("estudiantesPorGrupoContainer");
      container.innerHTML = `<h3>Estudiantes del grupo</h3>`;
      data.data.forEach(est => {
        const div = document.createElement("div");
        div.className = "materia-horario-card";
        div.innerHTML = `<strong>${est.nombre_completo}</strong> - ${est.email}`;
        container.appendChild(div);
      });
    });
}

function verMateriasHorario(grupoId) {
  fetch(`../../api/directiva/get_asignaciones_grupo.php?grupo_id=${grupoId}`)
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("materiasHorariosContainer");
      container.innerHTML = `<h3>Materias y Horarios</h3>`;
      data.asignaciones.forEach(asig => {
        const div = document.createElement("div");
        div.className = "materia-horario-card";
        div.innerHTML = `
          <strong>${asig.materia_nombre}</strong><br>
          Maestro: ${asig.maestro_nombre}<br>
          Horario: ${asig.horario}<br>
          Salón: ${asig.salon || "Sin asignar"}
        `;
        container.appendChild(div);
      });
    });
}
document.addEventListener("DOMContentLoaded", () => {
  const estudianteId = parseInt(localStorage.getItem("usuario_id"));
  const institucionId = parseInt(localStorage.getItem("institucion_id"));
  obtenerGrupoDelEstudiante(estudianteId, institucionId);
});

function obtenerGrupoDelEstudiante(estudianteId, institucionId) {
  fetch(`../../api/directiva/get_estudiantes.php?institucion_id=${institucionId}`)
    .then(res => res.json())
    .then(data => {
      const estudiante = data.data.find(e => e.id === estudianteId);
      if (!estudiante || !estudiante.grupo_completo) return;

      document.getElementById("grupoEstudianteInfo").innerHTML = `Grupo: <strong>${estudiante.grupo_completo}</strong>`;
      cargarMaestrosDelGrupo(estudiante.grado, estudiante.grupo, institucionId);
    });
}

function cargarMaestrosDelGrupo(grado, grupo, institucionId) {
  fetch(`../../api/directiva/get_grupos.php?institucion_id=${institucionId}`)
    .then(res => res.json())
    .then(data => {
      const grupoObj = data.data.find(g => g.grado === grado && g.seccion === grupo);
      if (!grupoObj) return;

      const grupoId = grupoObj.id;
      const tutorId = grupoObj.tutor_id;

      fetch(`../../api/directiva/get_asignaciones_grupo.php?grupo_id=${grupoId}`)
        .then(res => res.json())
        .then(data => {
          const container = document.getElementById("maestrosAsignadosContainer");
          container.innerHTML = "";

          data.asignaciones.forEach(asig => {
            const card = document.createElement("div");
            card.className = "materia-horario-card";
            const esTutor = asig.maestro_id === tutorId;

            card.innerHTML = `
              <h3>${asig.maestro_nombre} ${esTutor ? "(Director de grupo)" : ""}</h3>
              <p><strong>Materia:</strong> ${asig.materia_nombre}</p>
              <p><strong>Horario:</strong> ${asig.horario}</p>
              <p><strong>Salón:</strong> ${asig.salon || "Sin asignar"}</p>
            `;
            container.appendChild(card);
          });

          mostrarMateriasPorMaestro(data.asignaciones);
        });
    });
}

function mostrarMateriasPorMaestro(asignaciones) {
  const container = document.getElementById("materiasPorMaestroContainer");
  container.innerHTML = "";

  const agrupado = {};
  asignaciones.forEach(asig => {
    if (!agrupado[asig.maestro_nombre]) {
      agrupado[asig.maestro_nombre] = [];
    }
    agrupado[asig.maestro_nombre].push(asig.materia_nombre);
  });

  Object.entries(agrupado).forEach(([maestro, materias]) => {
    const div = document.createElement("div");
    div.className = "materia-horario-card";
    div.innerHTML = `
      <strong>${maestro}</strong><br>
      Materias: ${materias.join(", ")}
    `;
    container.appendChild(div);
  });
}
document.addEventListener("DOMContentLoaded", () => {
  const institucionId = parseInt(localStorage.getItem("institucion_id"));
  cargarMaestros(institucionId);
  cargarMaterias(institucionId);
  cargarEstudiantes(institucionId);
  cargarGrupos(institucionId);
  document.getElementById("grupoForm").addEventListener("submit", e => crearGrupo(e, institucionId));
});

function cargarMaestros(institucionId) {
  fetch(`../../api/directiva/get_maestros.php?institucion_id=${institucionId}`)
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("tutor");
      if (data.success && Array.isArray(data.data)) {
        data.data.forEach(maestro => {
          select.appendChild(new Option(maestro.nombre_completo, maestro.id));
        });
      } else {
        console.warn("No se pudieron cargar los maestros:", data.message);
      }
    })
    .catch(err => console.error("Error al cargar maestros:", err));
}

function cargarMaterias(institucionId) {
  fetch(`../../api/directiva/get_materias.php?institucion_id=${institucionId}`)
    .then(res => res.json())
    .then(data => {
      if (data.success && Array.isArray(data.materias)) {
        window.materiasDisponibles = data.materias;
      } else {
        console.warn("No se pudieron cargar las materias:", data.message);
        window.materiasDisponibles = [];
      }
    })
    .catch(err => {
      console.error("Error al cargar materias:", err);
      window.materiasDisponibles = [];
    });
}

function cargarEstudiantes(institucionId) {
  fetch(`../../api/directiva/get_estudiantes.php?institucion_id=${institucionId}`)
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("estudiantesSelect");
      if (data.success && Array.isArray(data.data)) {
        data.data.forEach(est => {
          select.appendChild(new Option(est.nombre_completo, est.id));
        });
      }
    });
}

function agregarAsignacion() {
  const container = document.getElementById("asignacionesContainer");
  const div = document.createElement("div");
  div.className = "asignacion-item";

  div.innerHTML = `
    <label>Materia:</label>
    <select class="materiaSelect" required></select>

    <label>Profesor:</label>
    <select class="maestroSelect" required></select>

    <label>Día:</label>
    <select class="diaSemanaSelect" required>
      <option value="">Selecciona un día</option>
      <option value="Lunes">Lunes</option>
      <option value="Martes">Martes</option>
      <option value="Miércoles">Miércoles</option>
      <option value="Jueves">Jueves</option>
      <option value="Viernes">Viernes</option>
      <option value="Sábado">Sábado</option>
    </select>

    <label>Hora inicio:</label>
    <input type="time" class="horaInicioInput" required>

    <label>Hora fin:</label>
    <input type="time" class="horaFinInput" required>

    <label>Salón:</label>
    <input type="text" class="salonInput" placeholder="Ej: 302">

    <label>Intensidad (horas/semana):</label>
    <input type="number" class="intensidadInput" placeholder="Ej: 4" min="1">

    <button type="button" class="btn-delete" onclick="this.parentElement.remove()">✖</button>
  `;

  container.appendChild(div);

  if (!Array.isArray(window.materiasDisponibles) || window.materiasDisponibles.length === 0) {
    alert("⚠️ No hay materias disponibles para asignar.");
    return;
  }

  const materiaSelect = div.querySelector(".materiaSelect");
  window.materiasDisponibles.forEach(m => {
    materiaSelect.appendChild(new Option(m.nombre, m.id));
  });

  const institucionId = parseInt(localStorage.getItem("institucion_id"));
  fetch(`../../api/directiva/get_maestros.php?institucion_id=${institucionId}`)
    .then(res => res.json())
    .then(data => {
      const maestroSelect = div.querySelector(".maestroSelect");
      if (data.success && Array.isArray(data.data)) {
        data.data.forEach(m => {
          maestroSelect.appendChild(new Option(m.nombre_completo, m.id));
        });
      }
    });
}

function crearGrupo(e, institucionId) {
  e.preventDefault();
  const grado = document.getElementById("grado").value;
  const seccion = document.getElementById("seccion").value;
  const tutorId = document.getElementById("tutor").value || null;
  const estudiantesIds = Array.from(document.getElementById("estudiantesSelect").selectedOptions).map(opt => parseInt(opt.value));

  fetch("../../api/directiva/crear_grupo.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ institucion_id: institucionId, grado, seccion, tutor_id: tutorId })
  })
    .then(res => res.json())
    .then(data => {
      const grupoId = data.id;
      asignarEstudiantes(grupoId, estudiantesIds);
      guardarAsignaciones(grupoId, institucionId);
    });
}

function asignarEstudiantes(grupoId, estudiantesIds) {
  fetch("../../api/directiva/editar_grupo.php", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grupo_id: grupoId, estudiantes_ids: estudiantesIds })
  });
}

function guardarAsignaciones(grupoId, institucionId) {
  const asignaciones = document.querySelectorAll(".asignacion-item");
  asignaciones.forEach(div => {
    const materiaId = div.querySelector(".materiaSelect").value;
    const maestroId = div.querySelector(".maestroSelect").value;
    const diaSemana = div.querySelector(".diaSemanaSelect").value;
    const horaInicio = div.querySelector(".horaInicioInput").value;
    const horaFin = div.querySelector(".horaFinInput").value;
    const salon = div.querySelector(".salonInput").value;

    fetch("../../api/directiva/asignar_maestro.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        institucion_id: institucionId,
        maestro_id: maestroId,
        materia_id: materiaId,
        grupo_id: grupoId,
        horario: `${diaSemana} ${horaInicio}-${horaFin}`,
        salon
      })
    });

    fetch("../../api/directiva/crear_horario.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grupo_id: grupoId,
        dia_semana: diaSemana,
        hora_inicio: horaInicio,
        hora_fin: horaFin,
        materia_id: materiaId,
        maestro_id: maestroId,
        salon
      })
    })
    .then(res => res.json())
    .then(data => {
      if (!data.success) {
        console.warn("Error al guardar horario:", data.message);
      }
    })
    .catch(err => console.error("Error en conexión al guardar horario:", err));
  });

  setTimeout(() => {
    alert("✅ Grupo creado y asignaciones guardadas");
    document.getElementById("grupoForm").reset();
    document.getElementById("asignacionesContainer").innerHTML = "";
    cargarGrupos(institucionId);
  }, 1000);
}

function cargarGrupos(institucionId) {
  fetch(`../../api/directiva/get_grupos.php?institucion_id=${institucionId}`)
    .then(res => res.json())
    .then(data => {
      const tbody = document.getElementById("gruposTableBody");
      tbody.innerHTML = "";
      data.data.forEach(grupo => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${grupo.nombre_completo}</td>
          <td>${grupo.tutor_nombre || "Sin asignar"}</td>
          <td>${grupo.num_estudiantes}</td>
          <td>${grupo.num_materias}</td>
          <td class="action-buttons">
            <button class="btn-edit" onclick="verHorario(${grupo.id}, '${grupo.nombre_completo}')">📅 Horario</button>
          </td>
        `;
        tbody.appendChild(tr);
      });
    });
}

function verHorario(grupoId, nombreGrupo) {
  document.getElementById("horarioGrupoNombre").textContent = nombreGrupo;
  document.getElementById("horarioModal").classList.add("active");

  fetch(`../../api/directiva/get_horario_grupo.php?grupo_id=${grupoId}`)
    .then(res => res.json())
    .then(data => {
      const tabla = document.getElementById("horario
              Object.keys(horas).sort().forEach(hora => {
        const fila = document.createElement("tr");
        fila.innerHTML = `
          <td>${hora}</td>
          <td>${horas[hora]["Lunes"] || ""}</td>
          <td>${horas[hora]["Martes"] || ""}</td>
          <td>${horas[hora]["Miércoles"] || ""}</td>
          <td>${horas[hora]["Jueves"] || ""}</td>
          <td>${horas[hora]["Viernes"] || ""}</td>
          <td>${horas[hora]["Sábado"] || ""}</td>
        `;
        tabla.appendChild(fila);
      });
    })
    .catch(err => {
      console.error("Error al cargar horario del grupo:", err);
      alert("No se pudo cargar el horario.");
    });
}

function cerrarModalHorario() {
  document.getElementById("horarioModal").classList.remove("active");
}
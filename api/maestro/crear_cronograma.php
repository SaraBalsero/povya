// ========================================================
// ARCHIVO 7: crear_cronograma.php
// UBICACIÓN: C:\xampp\htdocs\povya\api\maestro\crear_cronograma.php
// ========================================================
<?php
/**
 * crear_cronograma.php
 * Crear evento en el cronograma del maestro
 * 
 * MÉTODO: POST
 * BODY: {maestro_id, tipo_evento, titulo, descripcion, fecha, hora_inicio, hora_fin, materia_id, grupo_id, visible_estudiantes, archivo_url}
 */

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Methods: POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../../db.php';

try {
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);
    
    $maestroId = $data['maestro_id'] ?? null;
    $tipoEvento = $data['tipo_evento'] ?? 'evento';
    $titulo = $data['titulo'] ?? null;
    $descripcion = $data['descripcion'] ?? null;
    $fecha = $data['fecha'] ?? null;
    $horaInicio = $data['hora_inicio'] ?? null;
    $horaFin = $data['hora_fin'] ?? null;
    $materiaId = $data['materia_id'] ?? null;
    $grupoId = $data['grupo_id'] ?? null;
    $visibleEstudiantes = $data['visible_estudiantes'] ?? false;
    $archivoUrl = $data['archivo_url'] ?? null;
    $recordatorio = $data['recordatorio'] ?? false;
    
    if (!$maestroId || !$titulo || !$fecha) {
        throw new Exception('Faltan datos requeridos: maestro_id, titulo, fecha');
    }
    
    // Validar tipo de evento
    $tiposValidos = ['tema', 'tarea', 'exposicion', 'examen', 'evento', 'clase', 'personal'];
    if (!in_array($tipoEvento, $tiposValidos)) {
        throw new Exception('Tipo de evento no válido');
    }
    
    $pdo = getConnection();
    
    $sql = "INSERT INTO cronogramas 
            (usuario_id, tipo_evento, titulo, descripcion, fecha, hora_inicio, hora_fin, materia_id, grupo_id, visible_estudiantes, archivo_url, recordatorio) 
            VALUES 
            (:usuario_id, :tipo_evento, :titulo, :descripcion, :fecha, :hora_inicio, :hora_fin, :materia_id, :grupo_id, :visible_estudiantes, :archivo_url, :recordatorio)";
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute([
        'usuario_id' => $maestroId,
        'tipo_evento' => $tipoEvento,
        'titulo' => $titulo,
        'descripcion' => $descripcion,
        'fecha' => $fecha,
        'hora_inicio' => $horaInicio,
        'hora_fin' => $horaFin,
        'materia_id' => $materiaId,
        'grupo_id' => $grupoId,
        'visible_estudiantes' => $visibleEstudiantes,
        'archivo_url' => $archivoUrl,
        'recordatorio' => $recordatorio
    ]);
    
    if (!$resultado) {
        throw new Exception('Error al crear el evento');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Evento creado correctamente',
        'cronograma_id' => $pdo->lastInsertId()
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
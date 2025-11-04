<?php
/**
 * ==============================================================
 * ARCHIVO: crear_cronograma.php
 * UBICACIÓN: C:\xampp\htdocs\povya\api\maestro\crear_cronograma.php
 * PROPÓSITO: Crear evento en el cronograma del maestro
 * CAMBIOS: ✅ Requiere grupo_id obligatorio, mejorada validación
 * ==============================================================
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit;
}

try {
    $conn = getConnection();
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validar campos requeridos
    if (!isset($input['maestro_id']) || !isset($input['titulo']) || !isset($input['fecha'])) {
        echo json_encode(['success' => false, 'message' => 'Faltan campos requeridos: maestro_id, titulo, fecha']);
        exit;
    }
    
    $maestro_id = (int)$input['maestro_id'];
    $titulo = trim($input['titulo']);
    $fecha = $input['fecha'];
    $tipo_evento = isset($input['tipo_evento']) ? $input['tipo_evento'] : 'evento';
    $descripcion = isset($input['descripcion']) ? trim($input['descripcion']) : '';
    $hora_inicio = isset($input['hora_inicio']) ? $input['hora_inicio'] : null;
    $hora_fin = isset($input['hora_fin']) ? $input['hora_fin'] : null;
    $materia_id = isset($input['materia_id']) ? (int)$input['materia_id'] : null;
    $grupo_id = isset($input['grupo_id']) ? (int)$input['grupo_id'] : null;
    $visible_estudiantes = isset($input['visible_estudiantes']) ? (int)$input['visible_estudiantes'] : 0;
    $archivo_url = isset($input['archivo_url']) ? $input['archivo_url'] : null;
    $recordatorio = isset($input['recordatorio']) ? (int)$input['recordatorio'] : 0;
    
    // Validaciones
    if (empty($titulo)) {
        echo json_encode(['success' => false, 'message' => 'El título no puede estar vacío']);
        exit;
    }
    
    // Validar tipo de evento
    $tiposValidos = ['tema', 'tarea', 'exposicion', 'examen', 'evento', 'clase', 'personal'];
    if (!in_array($tipo_evento, $tiposValidos)) {
        echo json_encode(['success' => false, 'message' => 'Tipo de evento no válido']);
        exit;
    }
    
    // Si es visible para estudiantes, DEBE tener grupo_id
    if ($visible_estudiantes == 1 && !$grupo_id) {
        echo json_encode(['success' => false, 'message' => 'Los eventos visibles para estudiantes requieren un grupo_id']);
        exit;
    }
    
    // Validar formato de fecha
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) {
        echo json_encode(['success' => false, 'message' => 'Formato de fecha inválido. Use YYYY-MM-DD']);
        exit;
    }
    
    // Validar que el maestro esté asignado al grupo (si aplica)
    if ($grupo_id && $visible_estudiantes == 1) {
        $sqlValidar = "
            SELECT COUNT(*) as count 
            FROM asignaciones_maestros 
            WHERE maestro_id = :maestro_id 
            AND grupo_id = :grupo_id 
            AND estado = 'activa'
        ";
        $stmtValidar = $conn->prepare($sqlValidar);
        $stmtValidar->execute(['maestro_id' => $maestro_id, 'grupo_id' => $grupo_id]);
        $validacion = $stmtValidar->fetch(PDO::FETCH_ASSOC);
        
        if ($validacion['count'] == 0) {
            echo json_encode(['success' => false, 'message' => 'No estás asignado a este grupo']);
            exit;
        }
    }
    
    // Insertar evento
    $sql = "
        INSERT INTO cronogramas 
        (usuario_id, tipo_evento, titulo, descripcion, fecha, hora_inicio, hora_fin, 
         materia_id, grupo_id, visible_estudiantes, archivo_url, recordatorio, fecha_creacion) 
        VALUES 
        (:usuario_id, :tipo_evento, :titulo, :descripcion, :fecha, :hora_inicio, :hora_fin, 
         :materia_id, :grupo_id, :visible_estudiantes, :archivo_url, :recordatorio, NOW())
    ";
    
    $stmt = $conn->prepare($sql);
    $resultado = $stmt->execute([
        'usuario_id' => $maestro_id,
        'tipo_evento' => $tipo_evento,
        'titulo' => $titulo,
        'descripcion' => $descripcion,
        'fecha' => $fecha,
        'hora_inicio' => $hora_inicio,
        'hora_fin' => $hora_fin,
        'materia_id' => $materia_id,
        'grupo_id' => $grupo_id,
        'visible_estudiantes' => $visible_estudiantes,
        'archivo_url' => $archivo_url,
        'recordatorio' => $recordatorio
    ]);
    
    if ($resultado) {
        $cronograma_id = $conn->lastInsertId();
        
        echo json_encode([
            'success' => true,
            'message' => 'Evento creado correctamente',
            'cronograma_id' => (int)$cronograma_id,
            'evento' => [
                'id' => (int)$cronograma_id,
                'titulo' => $titulo,
                'fecha' => $fecha,
                'tipo_evento' => $tipo_evento,
                'visible_estudiantes' => $visible_estudiantes
            ]
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Error al crear el evento'
        ]);
    }
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error en la base de datos: ' . $e->getMessage()
    ]);
}
?>
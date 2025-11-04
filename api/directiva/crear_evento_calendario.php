// ========================================================
// ARCHIVO 6: crear_evento_calendario.php
// UBICACIÓN: C:\xampp\htdocs\povya\api\directiva\crear_evento_calendario.php
// ========================================================
<?php
/**
 * crear_evento_calendario.php
 * Crear evento en el calendario escolar
 * 
 * MÉTODO: POST
 * BODY: {institucion_id, titulo, descripcion, fecha_inicio, fecha_fin, tipo_evento, visible_para, creado_por}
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
    
    $institucionId = $data['institucion_id'] ?? null;
    $titulo = $data['titulo'] ?? null;
    $descripcion = $data['descripcion'] ?? null;
    $fechaInicio = $data['fecha_inicio'] ?? null;
    $fechaFin = $data['fecha_fin'] ?? null;
    $tipoEvento = $data['tipo_evento'] ?? 'academico';
    $visiblePara = $data['visible_para'] ?? 'todos';
    $creadoPor = $data['creado_por'] ?? null;
    
    if (!$institucionId || !$titulo || !$fechaInicio) {
        throw new Exception('Faltan datos requeridos: institucion_id, titulo, fecha_inicio');
    }
    
    // Validar tipo de evento
    $tiposValidos = ['academico', 'cultural', 'administrativo', 'festivo'];
    if (!in_array($tipoEvento, $tiposValidos)) {
        throw new Exception('Tipo de evento no válido. Use: academico, cultural, administrativo o festivo');
    }
    
    // Validar visibilidad
    $visibilidadValida = ['todos', 'maestros', 'estudiantes', 'directivas'];
    if (!in_array($visiblePara, $visibilidadValida)) {
        throw new Exception('Visibilidad no válida. Use: todos, maestros, estudiantes o directivas');
    }
    
    $pdo = getConnection();
    
    $sql = "INSERT INTO calendario_escolar 
            (institucion_id, titulo, descripcion, fecha_inicio, fecha_fin, tipo_evento, visible_para, creado_por) 
            VALUES 
            (:institucion_id, :titulo, :descripcion, :fecha_inicio, :fecha_fin, :tipo_evento, :visible_para, :creado_por)";
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute([
        'institucion_id' => $institucionId,
        'titulo' => $titulo,
        'descripcion' => $descripcion,
        'fecha_inicio' => $fechaInicio,
        'fecha_fin' => $fechaFin,
        'tipo_evento' => $tipoEvento,
        'visible_para' => $visiblePara,
        'creado_por' => $creadoPor
    ]);
    
    if (!$resultado) {
        throw new Exception('Error al crear el evento');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Evento creado correctamente en el calendario escolar',
        'id' => $pdo->lastInsertId()
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
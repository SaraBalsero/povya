// ========================================================
// ARCHIVO 5: agregar_recurso_tema.php
// UBICACIÓN: C:\xampp\htdocs\povya\api\maestro\agregar_recurso_tema.php
// ========================================================
<?php
/**
 * agregar_recurso_tema.php
 * Agregar recurso (PDF, actividad, tarea, examen) a un tema
 * 
 * MÉTODO: POST
 * BODY: {plan_estudio_id, tipo_recurso, titulo, descripcion, archivo_url, fecha_entrega, puntaje_maximo, visible_estudiantes}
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
    
    $planEstudioId = $data['plan_estudio_id'] ?? null;
    $tipoRecurso = $data['tipo_recurso'] ?? null;
    $titulo = $data['titulo'] ?? null;
    $descripcion = $data['descripcion'] ?? null;
    $archivoUrl = $data['archivo_url'] ?? null;
    $fechaEntrega = $data['fecha_entrega'] ?? null;
    $puntajeMaximo = $data['puntaje_maximo'] ?? null;
    $visibleEstudiantes = $data['visible_estudiantes'] ?? true;
    $orden = $data['orden'] ?? 0;
    
    if (!$planEstudioId || !$tipoRecurso || !$titulo) {
        throw new Exception('Faltan datos requeridos: plan_estudio_id, tipo_recurso, titulo');
    }
    
    // Validar tipo de recurso
    $tiposValidos = ['explicacion', 'actividad', 'tarea', 'examen', 'evaluacion', 'otro'];
    if (!in_array($tipoRecurso, $tiposValidos)) {
        throw new Exception('Tipo de recurso no válido. Use: explicacion, actividad, tarea, examen, evaluacion u otro');
    }
    
    $pdo = getConnection();
    
    $sql = "INSERT INTO recursos_tema 
            (plan_estudio_id, tipo_recurso, titulo, descripcion, archivo_url, fecha_entrega, puntaje_maximo, visible_estudiantes, orden) 
            VALUES 
            (:plan_estudio_id, :tipo_recurso, :titulo, :descripcion, :archivo_url, :fecha_entrega, :puntaje_maximo, :visible_estudiantes, :orden)";
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute([
        'plan_estudio_id' => $planEstudioId,
        'tipo_recurso' => $tipoRecurso,
        'titulo' => $titulo,
        'descripcion' => $descripcion,
        'archivo_url' => $archivoUrl,
        'fecha_entrega' => $fechaEntrega,
        'puntaje_maximo' => $puntajeMaximo,
        'visible_estudiantes' => $visibleEstudiantes,
        'orden' => $orden
    ]);
    
    if (!$resultado) {
        throw new Exception('Error al agregar el recurso');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Recurso agregado correctamente',
        'recurso_id' => $pdo->lastInsertId()
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>

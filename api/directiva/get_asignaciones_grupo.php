<?php
/**
 * get_asignaciones_grupo.php
 * Obtener materias y maestros asignados a un grupo
 * 
 * UBICACIÓN: C:\xampp\htdocs\povya\api\directiva\get_asignaciones_grupo.php
 * MÉTODO: GET
 * PARÁMETRO: ?grupo_id=X
 */

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit();
}

require_once '../../db.php';

try {
    $grupoId = $_GET['grupo_id'] ?? null;
    
    if (!$grupoId) {
        throw new Exception('Falta el parámetro grupo_id');
    }
    
    $pdo = getConnection();
    
    // Obtener asignaciones (materias y maestros del grupo)
    $sql = "SELECT 
                am.id,
                am.materia_id,
                m.nombre as materia_nombre,
                am.maestro_id,
                u.nombre_completo as maestro_nombre,
                am.salon,
                am.horario
            FROM asignaciones_maestros am
            JOIN materias m ON am.materia_id = m.id
            JOIN usuarios u ON am.maestro_id = u.id
            WHERE am.grupo_id = :grupo_id AND am.estado = 'activa'
            ORDER BY m.nombre";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['grupo_id' => $grupoId]);
    $asignaciones = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'asignaciones' => $asignaciones,
        'total' => count($asignaciones)
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
<?php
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

require_once '../../db.php'; // ✅ CORREGIDO

try {
    $institucionId = $_GET['institucion_id'] ?? null;
    
    if (!$institucionId) {
        throw new Exception('Falta el parámetro institucion_id');
    }
    
    $pdo = getConnection();
    
    // Contar grupos activos
    $sqlCount = "SELECT COUNT(*) as total FROM grupos WHERE institucion_id = ? AND estado = 'activo'";
    $stmtCount = $pdo->prepare($sqlCount);
    $stmtCount->execute([$institucionId]);
    $count = $stmtCount->fetch(PDO::FETCH_ASSOC);
    
    // Obtener lista completa de grupos con estadísticas
    $sql = "SELECT 
                g.id,
                g.grado,
                g.seccion,
                g.nombre_completo,
                g.ano_escolar,
                g.estado,
                g.fecha_creacion,
                g.tutor_id,
                u.nombre_completo as tutor_nombre,
                (SELECT COUNT(*) 
                 FROM usuarios 
                 WHERE institucion_id = g.institucion_id 
                 AND grado = g.grado 
                 AND grupo = g.seccion 
                 AND tipo_cuenta = 'estudiante' 
                 AND estado = 'activo') as num_estudiantes,
                (SELECT COUNT(DISTINCT am.maestro_id) 
                 FROM asignaciones_maestros am 
                 WHERE am.grupo_id = g.id AND am.estado = 'activa') as num_maestros,
                (SELECT COUNT(DISTINCT am.materia_id) 
                 FROM asignaciones_maestros am 
                 WHERE am.grupo_id = g.id AND am.estado = 'activa') as num_materias
            FROM grupos g
            LEFT JOIN usuarios u ON g.tutor_id = u.id
            WHERE g.institucion_id = ? AND g.estado = 'activo'
            ORDER BY g.grado ASC, g.seccion ASC";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$institucionId]);
    $grupos = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'total' => (int)$count['total'],
        'data' => $grupos // ✅ CAMBIADO de 'grupos' a 'data' para consistencia
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
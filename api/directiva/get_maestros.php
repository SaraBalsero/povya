<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');

require_once '../../db.php';

try {
    $institucionId = $_GET['institucion_id'] ?? null;
    
    if (!$institucionId) {
        throw new Exception('Falta el parámetro institucion_id');
    }
    
    $pdo = getConnection();
    
    $sql = "SELECT 
                u.id,
                u.nombre_completo,
                u.email,
                u.telefono,
                u.foto_perfil,
                u.area_ensenanza,
                u.horario_atencion, -- ✅ AGREGADO
                u.salon, -- ✅ AGREGADO
                u.titulo_profesional,
                u.anos_experiencia,
                u.estado,
                u.fecha_creacion,
                COUNT(DISTINCT am.grupo_id) as total_grupos,
                COUNT(DISTINCT am.materia_id) as total_materias
            FROM usuarios u
            LEFT JOIN asignaciones_maestros am ON u.id = am.maestro_id AND am.estado = 'activa'
            WHERE u.institucion_id = :institucion_id 
            AND u.tipo_cuenta = 'maestro'
            GROUP BY u.id
            ORDER BY u.nombre_completo";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['institucion_id' => $institucionId]);
    $maestros = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'data' => $maestros,
        'total' => count($maestros)
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
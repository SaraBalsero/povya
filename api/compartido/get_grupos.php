// ========================================================
// ARCHIVO 4: get_grupos.php
// UBICACIÓN: C:\xampp\htdocs\povya\api\compartido\get_grupos.php
// ========================================================
<?php
/**
 * get_grupos.php
 * Obtener grupos de la institución
 * 
 * MÉTODO: GET
 * PARÁMETROS: ?institucion_id=X&grado=10 (grado opcional)
 * USO: Todos los perfiles
 */

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');

require_once '../../db.php';

try {
    $institucionId = $_GET['institucion_id'] ?? null;
    $grado = $_GET['grado'] ?? null;
    
    if (!$institucionId) {
        throw new Exception('Falta el parámetro institucion_id');
    }
    
    $pdo = getConnection();
    
    $sql = "SELECT 
                g.id,
                g.grado,
                g.seccion,
                g.nombre_completo,
                g.ano_escolar,
                g.num_estudiantes,
                g.estado,
                u.nombre_completo as tutor_nombre,
                u.id as tutor_id
            FROM grupos g
            LEFT JOIN usuarios u ON g.tutor_id = u.id
            WHERE g.institucion_id = :institucion_id
            AND g.estado = 'activo'";
    
    $params = ['institucion_id' => $institucionId];
    
    // Filtrar por grado si se proporciona
    if ($grado) {
        $sql .= " AND g.grado = :grado";
        $params['grado'] = $grado;
    }
    
    $sql .= " ORDER BY g.grado, g.seccion";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $grupos = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Contar estudiantes por grupo
    foreach ($grupos as &$grupo) {
        $sqlCount = "SELECT COUNT(*) as total FROM usuarios 
                     WHERE institucion_id = :inst_id 
                     AND grado = :grado 
                     AND grupo = :seccion
                     AND tipo_cuenta = 'estudiante'
                     AND estado = 'activo'";
        $stmtCount = $pdo->prepare($sqlCount);
        $stmtCount->execute([
            'inst_id' => $institucionId,
            'grado' => $grupo['grado'],
            'seccion' => $grupo['seccion']
        ]);
        $count = $stmtCount->fetch(PDO::FETCH_ASSOC);
        $grupo['num_estudiantes'] = $count['total'];
    }
    
    echo json_encode([
        'success' => true,
        'data' => $grupos,
        'total' => count($grupos)
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
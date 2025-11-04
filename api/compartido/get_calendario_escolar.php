// ========================================================
// ARCHIVO 2: get_calendario_escolar.php
// UBICACIÓN: C:\xampp\htdocs\povya\api\compartido\get_calendario_escolar.php
// ========================================================
<?php
/**
 * get_calendario_escolar.php
 * Obtener eventos del calendario escolar
 * 
 * MÉTODO: GET
 * PARÁMETROS: ?institucion_id=X&tipo_usuario=estudiante/maestro/directiva (opcional)
 * USO: Todos los perfiles
 */

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');

require_once '../../db.php';

try {
    $institucionId = $_GET['institucion_id'] ?? null;
    $tipoUsuario = $_GET['tipo_usuario'] ?? null;
    
    if (!$institucionId) {
        throw new Exception('Falta el parámetro institucion_id');
    }
    
    $pdo = getConnection();
    
    $sql = "SELECT 
                ce.id,
                ce.titulo,
                ce.descripcion,
                ce.fecha_inicio,
                ce.fecha_fin,
                ce.tipo_evento,
                ce.visible_para,
                u.nombre_completo as creado_por_nombre
            FROM calendario_escolar ce
            LEFT JOIN usuarios u ON ce.creado_por = u.id
            WHERE ce.institucion_id = :institucion_id";
    
    $params = ['institucion_id' => $institucionId];
    
    // Filtrar por visibilidad si se proporciona tipo de usuario
    if ($tipoUsuario) {
        $sql .= " AND (ce.visible_para = 'todos' OR ce.visible_para = :tipo_usuario)";
        $params['tipo_usuario'] = $tipoUsuario;
    }
    
    $sql .= " ORDER BY ce.fecha_inicio DESC";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $eventos = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'data' => $eventos,
        'total' => count($eventos)
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>

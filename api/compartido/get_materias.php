// ========================================================
// ARCHIVO 3: get_materias.php
// UBICACIÓN: C:\xampp\htdocs\povya\api\compartido\get_materias.php
// ========================================================
<?php
/**
 * get_materias.php
 * Obtener materias de la institución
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
                id,
                nombre,
                descripcion,
                area,
                grados_aplicables,
                intensidad_horaria,
                estado
            FROM materias
            WHERE institucion_id = :institucion_id
            AND estado = 'activa'";
    
    $params = ['institucion_id' => $institucionId];
    
    // Filtrar por grado si se proporciona
    if ($grado) {
        $sql .= " AND (grados_aplicables LIKE :grado1 OR grados_aplicables LIKE :grado2 OR grados_aplicables LIKE :grado3)";
        $params['grado1'] = "%\"$grado\"%";
        $params['grado2'] = "%,$grado,%";
        $params['grado3'] = "%$grado%";
    }
    
    $sql .= " ORDER BY nombre";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $materias = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'data' => $materias,
        'total' => count($materias)
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
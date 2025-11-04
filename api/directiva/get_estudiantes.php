<?php
/**
 * ===========================================
 * ARCHIVO 2: get_estudiantes.php
 * Obtener lista de estudiantes de la institución
 * Ubicación: C:\xampp\htdocs\povya\api\directiva\get_estudiantes.php
 * ===========================================
 */

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');

require_once '../../db.php';

try {
    $institucionId = $_GET['institucion_id'] ?? null;
    $grado = $_GET['grado'] ?? null;
    $grupo = $_GET['grupo'] ?? null;
    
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
                u.codigo_estudiante,
                u.grado,
                u.grupo,
                u.fecha_nacimiento,
                u.nombre_acudiente,
                u.telefono_acudiente,
                u.estado,
                u.fecha_creacion,
                CONCAT(u.grado, '-', u.grupo) as grupo_completo
            FROM usuarios u
            WHERE u.institucion_id = :institucion_id 
            AND u.tipo_cuenta = 'estudiante'";
    
    $params = ['institucion_id' => $institucionId];
    
    // Filtros opcionales
    if ($grado) {
        $sql .= " AND u.grado = :grado";
        $params['grado'] = $grado;
    }
    
    if ($grupo) {
        $sql .= " AND u.grupo = :grupo";
        $params['grupo'] = $grupo;
    }
    
    $sql .= " ORDER BY u.grado, u.grupo, u.nombre_completo";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $estudiantes = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'data' => $estudiantes,
        'total' => count($estudiantes)
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

?>
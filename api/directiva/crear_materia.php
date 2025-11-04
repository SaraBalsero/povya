// ========================================================
// ARCHIVO 9: crear_materia.php
// UBICACIÓN: C:\xampp\htdocs\povya\api\directiva\crear_materia.php
// ========================================================
<?php
/**
 * crear_materia.php
 * Crear una nueva materia
 * 
 * MÉTODO: POST
 * BODY: {institucion_id, nombre, descripcion, area, grados_aplicables, intensidad_horaria}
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
    $nombre = $data['nombre'] ?? null;
    $descripcion = $data['descripcion'] ?? null;
    $area = $data['area'] ?? null;
    $gradosAplicables = $data['grados_aplicables'] ?? null; // Ej: "6,7,8,9,10,11"
    $intensidadHoraria = $data['intensidad_horaria'] ?? 0;
    
    if (!$institucionId || !$nombre) {
        throw new Exception('Faltan datos requeridos: institucion_id, nombre');
    }
    
    $pdo = getConnection();
    
    // Verificar si ya existe la materia
    $sqlCheck = "SELECT id FROM materias 
                 WHERE institucion_id = :institucion_id 
                 AND nombre = :nombre";
    $stmtCheck = $pdo->prepare($sqlCheck);
    $stmtCheck->execute([
        'institucion_id' => $institucionId,
        'nombre' => $nombre
    ]);
    
    if ($stmtCheck->fetch()) {
        throw new Exception('Ya existe una materia con el nombre: ' . $nombre);
    }
    
    // Crear materia
    $sql = "INSERT INTO materias 
            (institucion_id, nombre, descripcion, area, grados_aplicables, intensidad_horaria, estado) 
            VALUES 
            (:institucion_id, :nombre, :descripcion, :area, :grados_aplicables, :intensidad_horaria, 'activa')";
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute([
        'institucion_id' => $institucionId,
        'nombre' => $nombre,
        'descripcion' => $descripcion,
        'area' => $area,
        'grados_aplicables' => $gradosAplicables,
        'intensidad_horaria' => $intensidadHoraria
    ]);
    
    if (!$resultado) {
        throw new Exception('Error al crear la materia');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Materia "' . $nombre . '" creada correctamente',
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
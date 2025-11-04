<?php
/**
 * ===========================================
 * ARCHIVO 3: asignar_maestro.php
 * Asignar maestro a materia y grupo
 * Ubicación: C:\xampp\htdocs\povya\api\directiva\asignar_maestro.php
 * ===========================================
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
    
    $maestroId = $data['maestro_id'] ?? null;
    $materiaId = $data['materia_id'] ?? null;
    $grupoId = $data['grupo_id'] ?? null;
    $institucionId = $data['institucion_id'] ?? null;
    $horario = $data['horario'] ?? null;
    $salon = $data['salon'] ?? null;
    
    if (!$maestroId || !$materiaId || !$grupoId || !$institucionId) {
        throw new Exception('Faltan datos requeridos');
    }
    
    $pdo = getConnection();
    
    // Verificar si ya existe la asignación
    $sqlCheck = "SELECT id FROM asignaciones_maestros 
                 WHERE maestro_id = :maestro_id 
                 AND materia_id = :materia_id 
                 AND grupo_id = :grupo_id";
    $stmtCheck = $pdo->prepare($sqlCheck);
    $stmtCheck->execute([
        'maestro_id' => $maestroId,
        'materia_id' => $materiaId,
        'grupo_id' => $grupoId
    ]);
    
    if ($stmtCheck->fetch()) {
        throw new Exception('Esta asignación ya existe');
    }
    
    // Crear asignación
    $sql = "INSERT INTO asignaciones_maestros 
            (institucion_id, maestro_id, materia_id, grupo_id, horario, salon, estado) 
            VALUES 
            (:institucion_id, :maestro_id, :materia_id, :grupo_id, :horario, :salon, 'activa')";
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute([
        'institucion_id' => $institucionId,
        'maestro_id' => $maestroId,
        'materia_id' => $materiaId,
        'grupo_id' => $grupoId,
        'horario' => $horario,
        'salon' => $salon
    ]);
    
    if (!$resultado) {
        throw new Exception('Error al crear la asignación');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Maestro asignado correctamente',
        'id' => $pdo->lastInsertId()
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

?>
<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit();
}

require_once '../../db.php'; // ✅ CORREGIDO

try {
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);
    
    $maestroId = $data['maestro_id'] ?? null;
    
    if (!$maestroId) {
        throw new Exception('Falta el parámetro maestro_id');
    }
    
    $pdo = getConnection();
    
    // Verificar que el maestro existe
    $sqlCheck = "SELECT id, tipo_cuenta, nombre_completo FROM usuarios WHERE id = :id";
    $stmtCheck = $pdo->prepare($sqlCheck);
    $stmtCheck->execute(['id' => $maestroId]);
    $maestro = $stmtCheck->fetch(PDO::FETCH_ASSOC);
    
    if (!$maestro) {
        throw new Exception('Maestro no encontrado');
    }
    
    if ($maestro['tipo_cuenta'] !== 'maestro') {
        throw new Exception('El usuario no es un maestro');
    }
    
    // Soft delete: cambiar estado a 'inactivo'
    $sql = "UPDATE usuarios SET estado = 'inactivo' WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute(['id' => $maestroId]);
    
    if (!$resultado) {
        throw new Exception('Error al eliminar el maestro');
    }
    
    // También desactivar sus asignaciones
    $sqlAsig = "UPDATE asignaciones_maestros SET estado = 'inactiva' WHERE maestro_id = :maestro_id";
    $stmtAsig = $pdo->prepare($sqlAsig);
    $stmtAsig->execute(['maestro_id' => $maestroId]);
    
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Maestro eliminado correctamente'
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>

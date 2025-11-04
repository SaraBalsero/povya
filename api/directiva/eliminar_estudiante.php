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
    
    $estudianteId = $data['estudiante_id'] ?? null;
    
    if (!$estudianteId) {
        throw new Exception('Falta el parámetro estudiante_id');
    }
    
    $pdo = getConnection();
    
    // Verificar que el estudiante existe
    $sqlCheck = "SELECT id, tipo_cuenta, nombre_completo FROM usuarios WHERE id = :id";
    $stmtCheck = $pdo->prepare($sqlCheck);
    $stmtCheck->execute(['id' => $estudianteId]);
    $estudiante = $stmtCheck->fetch(PDO::FETCH_ASSOC);
    
    if (!$estudiante) {
        throw new Exception('Estudiante no encontrado');
    }
    
    if ($estudiante['tipo_cuenta'] !== 'estudiante') {
        throw new Exception('El usuario no es un estudiante');
    }
    
    // Soft delete: cambiar estado a 'inactivo'
    $sql = "UPDATE usuarios SET estado = 'inactivo' WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute(['id' => $estudianteId]);
    
    if (!$resultado) {
        throw new Exception('Error al eliminar el estudiante');
    }
    
    // También desactivar sus asignaciones a grupos
    $sqlGrupo = "UPDATE estudiantes_grupos SET estado = 'inactivo' WHERE estudiante_id = :estudiante_id";
    $stmtGrupo = $pdo->prepare($sqlGrupo);
    $stmtGrupo->execute(['estudiante_id' => $estudianteId]);
    
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Estudiante eliminado correctamente'
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
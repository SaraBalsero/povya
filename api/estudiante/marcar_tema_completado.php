<?php
/**
 * ==============================================================
 * ARCHIVO: marcar_tema_completado.php
 * UBICACIÓN: C:\xampp\htdocs\povya\api\estudiante\marcar_tema_completado.php
 * PROPÓSITO: Marcar un tema como completado por el estudiante
 * ==============================================================
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../../db.php';

// Solo permitir POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit;
}

try {
    $conn = getConnection();
    
    // Leer datos JSON
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validar campos requeridos
    if (!isset($input['tema_id']) || !isset($input['estudiante_id'])) {
        echo json_encode(['success' => false, 'message' => 'Faltan campos requeridos']);
        exit;
    }
    
    $tema_id = $input['tema_id'];
    $estudiante_id = $input['estudiante_id'];
    
    // Registrar en tabla de progreso del estudiante
    // (Esto es opcional - depende de si quieres trackear individualmente)
    $sqlInsert = "
        INSERT INTO progreso_estudiante (estudiante_id, tema_id, completado, fecha_completado)
        VALUES (:estudiante_id, :tema_id, 1, NOW())
        ON DUPLICATE KEY UPDATE 
        completado = 1, 
        fecha_completado = NOW()
    ";
    
    $stmtInsert = $conn->prepare($sqlInsert);
    $stmtInsert->bindParam(':estudiante_id', $estudiante_id, PDO::PARAM_INT);
    $stmtInsert->bindParam(':tema_id', $tema_id, PDO::PARAM_INT);
    
    if ($stmtInsert->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Tema marcado como completado exitosamente'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Error al marcar el tema como completado'
        ]);
    }
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error en la base de datos: ' . $e->getMessage()
    ]);
}
?>
<?php
/**
 * ==============================================================
 * ARCHIVO: eliminar_cronograma_personal.php
 * UBICACIÓN: C:\xampp\htdocs\povya\api\estudiante\eliminar_cronograma_personal.php
 * PROPÓSITO: Eliminar recordatorio personal del estudiante
 * ==============================================================
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit;
}

try {
    $conn = getConnection();
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['evento_id']) || !isset($input['estudiante_id'])) {
        echo json_encode(['success' => false, 'message' => 'Faltan campos requeridos']);
        exit;
    }
    
    $evento_id = $input['evento_id'];
    $estudiante_id = $input['estudiante_id'];
    
    // Eliminar de tabla "cronogramas" solo si es personal (visible_estudiantes = 0)
    $sql = "
        DELETE FROM cronogramas
        WHERE id = :evento_id 
        AND usuario_id = :estudiante_id
        AND visible_estudiantes = 0
    ";
    
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':evento_id', $evento_id, PDO::PARAM_INT);
    $stmt->bindParam(':estudiante_id', $estudiante_id, PDO::PARAM_INT);
    
    if ($stmt->execute()) {
        if ($stmt->rowCount() > 0) {
            echo json_encode([
                'success' => true,
                'message' => 'Recordatorio eliminado exitosamente'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'No se encontró el recordatorio o no tienes permiso para eliminarlo'
            ]);
        }
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Error al eliminar el recordatorio'
        ]);
    }
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error en la base de datos: ' . $e->getMessage()
    ]);
}
?>
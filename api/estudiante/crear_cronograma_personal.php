<?php
/**
 * ==============================================================
 * ARCHIVO: crear_cronograma_personal.php
 * UBICACIÓN: C:\xampp\htdocs\povya\api\estudiante\crear_cronograma_personal.php
 * PROPÓSITO: Crear recordatorio personal del estudiante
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
    
    if (!isset($input['estudiante_id']) || !isset($input['titulo']) || !isset($input['fecha'])) {
        echo json_encode(['success' => false, 'message' => 'Faltan campos requeridos']);
        exit;
    }
    
    $estudiante_id = $input['estudiante_id'];
    $titulo = $input['titulo'];
    $fecha = $input['fecha'];
    $descripcion = $input['descripcion'] ?? '';
    
    // Insertar en tabla "cronogramas" con visible_estudiantes = 0 para marcarlo como personal
    $sql = "
        INSERT INTO cronogramas 
        (usuario_id, tipo_evento, titulo, descripcion, fecha, visible_estudiantes, recordatorio, fecha_creacion)
        VALUES 
        (:usuario_id, 'personal', :titulo, :descripcion, :fecha, 0, 0, NOW())
    ";
    
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':usuario_id', $estudiante_id, PDO::PARAM_INT);
    $stmt->bindParam(':titulo', $titulo);
    $stmt->bindParam(':fecha', $fecha);
    $stmt->bindParam(':descripcion', $descripcion);
    
    if ($stmt->execute()) {
        $evento_id = $conn->lastInsertId();
        
        echo json_encode([
            'success' => true,
            'message' => 'Recordatorio creado exitosamente',
            'evento_id' => $evento_id
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Error al crear el recordatorio'
        ]);
    }
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error en la base de datos: ' . $e->getMessage()
    ]);
}
?>
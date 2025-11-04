<?php
/**
 * ==============================================================
 * ARCHIVO: get_cronograma_personal.php
 * UBICACIÓN: C:\xampp\htdocs\povya\api\estudiante\get_cronograma_personal.php
 * PROPÓSITO: Obtener cronograma personal del estudiante
 * ==============================================================
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once '../../db.php';

try {
    $conn = getConnection();
    
    if (!isset($_GET['estudiante_id'])) {
        echo json_encode(['success' => false, 'message' => 'Falta el parámetro estudiante_id']);
        exit;
    }
    
    $estudiante_id = $_GET['estudiante_id'];
    
    // Obtener eventos personales de tabla "cronogramas" donde visible_estudiantes = 0
    $sql = "
        SELECT 
            id,
            titulo,
            fecha,
            descripcion,
            recordatorio,
            fecha_creacion as created_at
        FROM cronogramas
        WHERE usuario_id = :estudiante_id
        AND visible_estudiantes = 0
        ORDER BY fecha ASC, fecha_creacion DESC
    ";
    
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':estudiante_id', $estudiante_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $cronograma = [];
    
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $cronograma[] = [
            'id' => $row['id'],
            'titulo' => $row['titulo'],
            'fecha' => $row['fecha'],
            'descripcion' => $row['descripcion'],
            'recordatorio' => (int)$row['recordatorio'],
            'created_at' => $row['created_at']
        ];
    }
    
    echo json_encode([
        'success' => true,
        'cronograma' => $cronograma
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error en la base de datos: ' . $e->getMessage()
    ]);
}
?>
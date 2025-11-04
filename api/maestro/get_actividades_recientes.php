<?php
/**
 * ==============================================================
 * ARCHIVO: get_actividades_recientes.php
 * UBICACIÓN: C:\xampp\htdocs\povya\api\maestro\get_actividades_recientes.php
 * PROPÓSITO: Obtener últimas actividades del maestro
 * ==============================================================
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once '../../db.php';

try {
    $conn = getConnection();
    
    if (!isset($_GET['maestro_id'])) {
        echo json_encode(['success' => false, 'message' => 'Falta el parámetro maestro_id']);
        exit;
    }
    
    $maestro_id = $_GET['maestro_id'];
    
    // Obtener actividades recientes del cronograma (tabla "cronogramas")
    $sql = "
        SELECT 
            id,
            titulo,
            fecha,
            tipo_evento,
            descripcion,
            fecha_creacion
        FROM cronogramas
        WHERE usuario_id = :maestro_id
        ORDER BY fecha_creacion DESC
        LIMIT 10
    ";
    
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':maestro_id', $maestro_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $actividades = [];
    
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $descripcionActividad = "";
        
        switch ($row['tipo_evento']) {
            case 'tema':
                $descripcionActividad = "Agregaste nuevo tema: \"{$row['titulo']}\"";
                break;
            case 'tarea':
                $descripcionActividad = "Asignaste tarea: \"{$row['titulo']}\"";
                break;
            case 'examen':
                $descripcionActividad = "Programaste examen: \"{$row['titulo']}\" para el " . date('d/m/Y', strtotime($row['fecha']));
                break;
            case 'exposicion':
                $descripcionActividad = "Programaste exposición: \"{$row['titulo']}\"";
                break;
            default:
                $descripcionActividad = "Agregaste evento: \"{$row['titulo']}\"";
        }
        
        $actividades[] = [
            'id' => $row['id'],
            'descripcion' => $descripcionActividad,
            'fecha' => $row['fecha_creacion']
        ];
    }
    
    echo json_encode([
        'success' => true,
        'actividades' => $actividades
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error en la base de datos: ' . $e->getMessage()
    ]);
}
?>
<?php
/**
 * ==============================================================
 * ARCHIVO: get_estadisticas_maestro.php
 * UBICACIÓN: C:\xampp\htdocs\povya\api\maestro\get_estadisticas_maestro.php
 * PROPÓSITO: Obtener estadísticas del panel principal del maestro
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
    
    // 1. Total de estudiantes asignados
    $sqlEstudiantes = "
        SELECT COUNT(DISTINCT u.id) as total_estudiantes
        FROM usuarios u
        INNER JOIN asignaciones_maestros am ON u.grado = (
            SELECT grado FROM grupos WHERE id = am.grupo_id
        ) AND u.grupo = (
            SELECT seccion FROM grupos WHERE id = am.grupo_id
        )
        WHERE am.maestro_id = :maestro_id
        AND u.tipo_cuenta = 'estudiante'
        AND u.estado = 'activo'
    ";
    
    $stmtEstudiantes = $conn->prepare($sqlEstudiantes);
    $stmtEstudiantes->bindParam(':maestro_id', $maestro_id, PDO::PARAM_INT);
    $stmtEstudiantes->execute();
    $totalEstudiantes = $stmtEstudiantes->fetch(PDO::FETCH_ASSOC)['total_estudiantes'];
    
    // 2. Total de grupos asignados
    $sqlGrupos = "
        SELECT COUNT(DISTINCT grupo_id) as total_grupos
        FROM asignaciones_maestros
        WHERE maestro_id = :maestro_id
        AND estado = 'activa'
    ";
    
    $stmtGrupos = $conn->prepare($sqlGrupos);
    $stmtGrupos->bindParam(':maestro_id', $maestro_id, PDO::PARAM_INT);
    $stmtGrupos->execute();
    $totalGrupos = $stmtGrupos->fetch(PDO::FETCH_ASSOC)['total_grupos'];
    
    // 3. Exámenes próximos (tabla "cronogramas")
    $sqlExamenes = "
        SELECT COUNT(*) as examenes_proximos
        FROM cronogramas
        WHERE usuario_id = :maestro_id
        AND tipo_evento = 'examen'
        AND fecha BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
    ";
    
    $stmtExamenes = $conn->prepare($sqlExamenes);
    $stmtExamenes->bindParam(':maestro_id', $maestro_id, PDO::PARAM_INT);
    $stmtExamenes->execute();
    $examenesProximos = $stmtExamenes->fetch(PDO::FETCH_ASSOC)['examenes_proximos'];
    
    // 4. Tareas pendientes
    $sqlTareas = "
        SELECT COUNT(*) as tareas_pendientes
        FROM cronogramas
        WHERE usuario_id = :maestro_id
        AND tipo_evento = 'tarea'
        AND fecha >= CURDATE()
    ";
    
    $stmtTareas = $conn->prepare($sqlTareas);
    $stmtTareas->bindParam(':maestro_id', $maestro_id, PDO::PARAM_INT);
    $stmtTareas->execute();
    $tareasPendientes = $stmtTareas->fetch(PDO::FETCH_ASSOC)['tareas_pendientes'];
    
    echo json_encode([
        'success' => true,
        'estadisticas' => [
            'total_estudiantes' => (int)$totalEstudiantes,
            'total_grupos' => (int)$totalGrupos,
            'examenes_proximos' => (int)$examenesProximos,
            'tareas_pendientes' => (int)$tareasPendientes
        ]
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error en la base de datos: ' . $e->getMessage()
    ]);
}
?>
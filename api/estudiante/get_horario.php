<?php
/**
 * ================================================================
 * get_horario.php - Obtener horario semanal del estudiante
 * Ubicación: C:\xampp\htdocs\povya\api\estudiante\get_horario.php
 * ================================================================
 */

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');

require_once '../../db.php';

try {
    $estudianteId = $_GET['estudiante_id'] ?? null;
    
    if (!$estudianteId) {
        throw new Exception('Falta el parámetro estudiante_id');
    }
    
    $pdo = getConnection();
    
    // Obtener grado y grupo del estudiante
    $sqlEstudiante = "SELECT grado, grupo, institucion_id FROM usuarios WHERE id = :id";
    $stmtEst = $pdo->prepare($sqlEstudiante);
    $stmtEst->execute(['id' => $estudianteId]);
    $estudiante = $stmtEst->fetch(PDO::FETCH_ASSOC);
    
    if (!$estudiante || !$estudiante['grado'] || !$estudiante['grupo']) {
        throw new Exception('El estudiante no tiene grado y grupo asignado');
    }
    
    // Obtener ID del grupo
    $sqlGrupo = "SELECT id FROM grupos 
                 WHERE institucion_id = :inst_id 
                 AND grado = :grado 
                 AND seccion = :seccion
                 LIMIT 1";
    $stmtGrupo = $pdo->prepare($sqlGrupo);
    $stmtGrupo->execute([
        'inst_id' => $estudiante['institucion_id'],
        'grado' => $estudiante['grado'],
        'seccion' => $estudiante['grupo']
    ]);
    $grupo = $stmtGrupo->fetch(PDO::FETCH_ASSOC);
    
    if (!$grupo) {
        // Si no hay grupo, devolver vacío
        echo json_encode([
            'success' => true,
            'grupo' => $estudiante['grado'] . '-' . $estudiante['grupo'],
            'horario' => [],
            'message' => 'No hay horario asignado para este grupo'
        ]);
        exit;
    }
    
    // Obtener horario semanal
    $sql = "SELECT 
                h.id,
                h.dia_semana,
                h.hora_inicio,
                h.hora_fin,
                m.nombre as materia_nombre,
                m.id as materia_id,
                u.nombre_completo as maestro_nombre,
                u.id as maestro_id,
                h.salon
            FROM horarios h
            JOIN materias m ON h.materia_id = m.id
            JOIN usuarios u ON h.maestro_id = u.id
            WHERE h.grupo_id = :grupo_id
            ORDER BY 
                FIELD(h.dia_semana, 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'),
                h.hora_inicio";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['grupo_id' => $grupo['id']]);
    $horario = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'grupo' => $estudiante['grado'] . '-' . $estudiante['grupo'],
        'horario' => $horario,
        'total' => count($horario)
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
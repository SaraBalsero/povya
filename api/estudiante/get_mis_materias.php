 */

// ========================================================
// ARCHIVO 1: get_mis_materias.php
// UBICACIÓN: C:\xampp\htdocs\povya\api\estudiante\get_mis_materias.php
// ========================================================
<?php
/**
 * get_mis_materias.php
 * Obtener materias del grupo del estudiante
 * 
 * MÉTODO: GET
 * PARÁMETROS: ?estudiante_id=X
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
        throw new Exception('Grupo no encontrado');
    }
    
    // Obtener materias y maestros del grupo
    $sql = "SELECT 
                m.id as materia_id,
                m.nombre as materia,
                m.area,
                m.intensidad_horaria,
                u.id as maestro_id,
                u.nombre_completo as maestro,
                u.email as maestro_email,
                u.telefono as maestro_telefono,
                u.foto_perfil as maestro_foto,
                am.salon,
                am.horario
            FROM asignaciones_maestros am
            JOIN materias m ON am.materia_id = m.id
            JOIN usuarios u ON am.maestro_id = u.id
            WHERE am.grupo_id = :grupo_id 
            AND am.estado = 'activa'
            ORDER BY m.nombre";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['grupo_id' => $grupo['id']]);
    $materias = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'grupo' => $estudiante['grado'] . '-' . $estudiante['grupo'],
        'data' => $materias,
        'total' => count($materias)
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
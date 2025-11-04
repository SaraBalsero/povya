<?php
/**
 * ==============================================================
 * ARCHIVO: get_maestros.php
 * UBICACIÓN: C:\xampp\htdocs\povya\api\estudiante\get_maestros.php
 * PROPÓSITO: Obtener lista de maestros asignados al estudiante
 * ==============================================================
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once '../../db.php';

try {
    $conn = getConnection();
    
    // Validar parámetro estudiante_id
    if (!isset($_GET['estudiante_id'])) {
        echo json_encode(['success' => false, 'message' => 'Falta el parámetro estudiante_id']);
        exit;
    }
    
    $estudiante_id = $_GET['estudiante_id'];
    
    // Obtener grupo del estudiante
    $sqlGrupo = "
        SELECT grupo_id 
        FROM estudiantes 
        WHERE id = :estudiante_id
    ";
    
    $stmtGrupo = $conn->prepare($sqlGrupo);
    $stmtGrupo->bindParam(':estudiante_id', $estudiante_id, PDO::PARAM_INT);
    $stmtGrupo->execute();
    $estudiante = $stmtGrupo->fetch(PDO::FETCH_ASSOC);
    
    if (!$estudiante || !$estudiante['grupo_id']) {
        echo json_encode([
            'success' => true,
            'maestros' => [],
            'message' => 'El estudiante no tiene grupo asignado'
        ]);
        exit;
    }
    
    $grupo_id = $estudiante['grupo_id'];
    
    // Obtener maestros asignados al grupo
    $sql = "
        SELECT DISTINCT
            u.id as maestro_id,
            u.nombre_completo as maestro_nombre,
            u.email as maestro_email,
            u.foto_perfil as maestro_foto,
            u.telefono as maestro_telefono,
            u.especialidad as maestro_especialidad,
            m.id as materia_id,
            m.nombre as materia_nombre,
            am.salon,
            am.horario
        FROM asignaciones_maestro am
        INNER JOIN usuarios u ON am.maestro_id = u.id
        INNER JOIN materias m ON am.materia_id = m.id
        WHERE am.grupo_id = :grupo_id
        AND u.estado = 'activo'
        ORDER BY m.nombre, u.nombre_completo
    ";
    
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':grupo_id', $grupo_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $maestros = [];
    
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $maestros[] = [
            'maestro_id' => $row['maestro_id'],
            'maestro_nombre' => $row['maestro_nombre'],
            'maestro_email' => $row['maestro_email'],
            'maestro_foto' => $row['maestro_foto'],
            'maestro_telefono' => $row['maestro_telefono'],
            'maestro_especialidad' => $row['maestro_especialidad'],
            'materia_id' => $row['materia_id'],
            'materia_nombre' => $row['materia_nombre'],
            'salon' => $row['salon'],
            'horario' => $row['horario']
        ];
    }
    
    echo json_encode([
        'success' => true,
        'maestros' => $maestros
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error en la base de datos: ' . $e->getMessage()
    ]);
}
?>
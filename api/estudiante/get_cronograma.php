<?php
/**
 * ==============================================================
 * ARCHIVO: get_cronograma.php
 * UBICACIÓN: C:\xampp\htdocs\povya\api\estudiante\get_cronograma.php
 * PROPÓSITO: Obtener eventos del cronograma del maestro visibles para estudiantes
 * CAMBIOS: ✅ Corregido para usar tabla estudiantes con grupo_id
 * ==============================================================
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once '../../db.php';

try {
    $conn = getConnection();
    
    // Validar parámetro
    if (!isset($_GET['estudiante_id'])) {
        echo json_encode(['success' => false, 'message' => 'Falta el parámetro estudiante_id']);
        exit;
    }
    
    $estudiante_id = $_GET['estudiante_id'];
    
    // Obtener grupo_id del estudiante desde tabla estudiantes
    $sqlGrupo = "
        SELECT grupo_id 
        FROM estudiantes 
        WHERE usuario_id = :estudiante_id 
        AND estado = 'activo'
        LIMIT 1
    ";
    
    $stmtGrupo = $conn->prepare($sqlGrupo);
    $stmtGrupo->bindParam(':estudiante_id', $estudiante_id, PDO::PARAM_INT);
    $stmtGrupo->execute();
    $estudianteData = $stmtGrupo->fetch(PDO::FETCH_ASSOC);
    
    if (!$estudianteData || !$estudianteData['grupo_id']) {
        echo json_encode([
            'success' => true,
            'cronograma' => [],
            'message' => 'El estudiante no tiene grupo asignado'
        ]);
        exit;
    }
    
    $grupo_id = $estudianteData['grupo_id'];
    
    // Obtener eventos de maestros visibles para estudiantes
    $sql = "
        SELECT DISTINCT
            c.id,
            c.titulo,
            c.fecha,
            c.tipo_evento,
            c.descripcion,
            c.visible_estudiantes,
            c.hora_inicio,
            c.hora_fin,
            c.archivo_url,
            c.fecha_creacion,
            u.nombre_completo as maestro_nombre,
            m.nombre as materia_nombre,
            m.icono as materia_icono
        FROM cronogramas c
        INNER JOIN usuarios u ON c.usuario_id = u.id
        LEFT JOIN materias m ON c.materia_id = m.id
        WHERE c.grupo_id = :grupo_id
        AND c.visible_estudiantes = 1
        AND u.tipo_cuenta = 'maestro'
        ORDER BY c.fecha ASC, c.hora_inicio ASC, c.fecha_creacion DESC
    ";
    
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':grupo_id', $grupo_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $cronograma = [];
    
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $cronograma[] = [
            'id' => (int)$row['id'],
            'titulo' => $row['titulo'],
            'fecha' => $row['fecha'],
            'tipo_evento' => $row['tipo_evento'],
            'descripcion' => $row['descripcion'],
            'visible_estudiante' => (int)$row['visible_estudiantes'],
            'hora_inicio' => $row['hora_inicio'],
            'hora_fin' => $row['hora_fin'],
            'archivo_url' => $row['archivo_url'],
            'maestro_nombre' => $row['maestro_nombre'],
            'materia_nombre' => $row['materia_nombre'],
            'materia_icono' => $row['materia_icono'],
            'created_at' => $row['fecha_creacion']
        ];
    }
    
    echo json_encode([
        'success' => true,
        'cronograma' => $cronograma,
        'grupo_id' => $grupo_id,
        'total' => count($cronograma)
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error en la base de datos: ' . $e->getMessage()
    ]);
}
?>
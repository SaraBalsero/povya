<?php
/**
 * ==============================================================
 * ARCHIVO: get_detalle_tema.php
 * UBICACIÓN: C:\xampp\htdocs\povya\api\estudiante\get_detalle_tema.php
 * PROPÓSITO: Obtener detalle completo de un tema (con recursos)
 * CAMBIOS: ✅ Solo recursos visibles para estudiantes
 * ==============================================================
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once '../../db.php';

try {
    $conn = getConnection();
    
    if (!isset($_GET['tema_id'])) {
        echo json_encode(['success' => false, 'message' => 'Falta el parámetro tema_id']);
        exit;
    }
    
    $tema_id = (int)$_GET['tema_id'];
    $estudiante_id = isset($_GET['estudiante_id']) ? (int)$_GET['estudiante_id'] : null;
    
    // Obtener información del tema
    $sql = "
        SELECT 
            pe.id,
            pe.tema as titulo,
            pe.descripcion,
            pe.fecha_inicio,
            pe.fecha_fin,
            pe.progreso,
            pe.periodo,
            pe.duracion_horas,
            pe.estado,
            pe.objetivos,
            m.id as materia_id,
            m.nombre as materia_nombre,
            m.icono as materia_icono,
            u.nombre_completo as maestro_nombre,
            g.nombre_completo as grupo_nombre
        FROM planes_estudio pe
        INNER JOIN materias m ON pe.materia_id = m.id
        INNER JOIN usuarios u ON pe.maestro_id = u.id
        INNER JOIN grupos g ON pe.grupo_id = g.id
        WHERE pe.id = :tema_id
    ";
    
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':tema_id', $tema_id, PDO::PARAM_INT);
    $stmt->execute();
    
    $tema = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$tema) {
        echo json_encode(['success' => false, 'message' => 'Tema no encontrado']);
        exit;
    }
    
    // Obtener recursos VISIBLES para estudiantes
    $sqlRecursos = "
        SELECT 
            id,
            tipo_recurso as tipo,
            titulo as nombre,
            descripcion,
            archivo_url as url,
            fecha_entrega,
            puntaje_maximo,
            orden,
            fecha_creacion as created_at
        FROM recursos_tema
        WHERE plan_estudio_id = :tema_id
        AND visible_estudiantes = 1
        ORDER BY orden ASC, fecha_creacion DESC
    ";
    
    $stmtRecursos = $conn->prepare($sqlRecursos);
    $stmtRecursos->bindParam(':tema_id', $tema_id, PDO::PARAM_INT);
    $stmtRecursos->execute();
    
    $recursos = [];
    while ($row = $stmtRecursos->fetch(PDO::FETCH_ASSOC)) {
        $recursos[] = [
            'id' => (int)$row['id'],
            'nombre' => $row['nombre'],
            'tipo' => $row['tipo'],
            'url' => $row['url'],
            'descripcion' => $row['descripcion'],
            'fecha_entrega' => $row['fecha_entrega'],
            'puntaje_maximo' => $row['puntaje_maximo'] ? (float)$row['puntaje_maximo'] : null,
            'orden' => (int)$row['orden']
        ];
    }
    
    // Decodificar objetivos
    $objetivos = [];
    if ($tema['objetivos']) {
        $objetivosDecoded = json_decode($tema['objetivos'], true);
        $objetivos = is_array($objetivosDecoded) ? $objetivosDecoded : [$tema['objetivos']];
    }
    
    // Verificar si el estudiante lo completó
    $completado_personal = false;
    $fecha_completado = null;
    
    if ($estudiante_id) {
        $sqlProgreso = "
            SELECT completado, fecha_completado 
            FROM progreso_estudiante 
            WHERE estudiante_id = :estudiante_id 
            AND tema_id = :tema_id
        ";
        $stmtProgreso = $conn->prepare($sqlProgreso);
        $stmtProgreso->execute(['estudiante_id' => $estudiante_id, 'tema_id' => $tema_id]);
        $progreso = $stmtProgreso->fetch(PDO::FETCH_ASSOC);
        
        if ($progreso) {
            $completado_personal = (bool)$progreso['completado'];
            $fecha_completado = $progreso['fecha_completado'];
        }
    }
    
    $temaCompleto = [
        'id' => (int)$tema['id'],
        'titulo' => $tema['titulo'],
        'descripcion' => $tema['descripcion'],
        'fecha_inicio' => $tema['fecha_inicio'],
        'fecha_fin' => $tema['fecha_fin'],
        'progreso' => (int)$tema['progreso'],
        'periodo' => (int)$tema['periodo'],
        'duracion_horas' => (int)$tema['duracion_horas'],
        'estado' => $tema['estado'],
        'materia_id' => (int)$tema['materia_id'],
        'materia_nombre' => $tema['materia_nombre'],
        'materia_icono' => $tema['materia_icono'] ?: '📚',
        'maestro_nombre' => $tema['maestro_nombre'],
        'grupo_nombre' => $tema['grupo_nombre'],
        'objetivos' => $objetivos,
        'recursos' => $recursos,
        'total_recursos' => count($recursos),
        'completado_personal' => $completado_personal,
        'fecha_completado' => $fecha_completado
    ];
    
    echo json_encode([
        'success' => true,
        'tema' => $temaCompleto
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error en la base de datos: ' . $e->getMessage()
    ]);
}
?>
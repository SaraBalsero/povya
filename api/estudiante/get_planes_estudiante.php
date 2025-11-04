<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
require_once '../../db.php';

try {
    $estudianteId = $_GET['estudiante_id'] ?? null;
    if (!$estudianteId) throw new Exception('Falta el parámetro estudiante_id');

    $pdo = getConnection();

    // Obtener grupo del estudiante
    $stmtEst = $pdo->prepare("SELECT grado, grupo FROM usuarios WHERE id = :id AND tipo_cuenta = 'estudiante'");
    $stmtEst->execute(['id' => $estudianteId]);
    $est = $stmtEst->fetch(PDO::FETCH_ASSOC);
    if (!$est) throw new Exception('Estudiante no encontrado');

    // Obtener grupo_id
    $stmtGrupo = $pdo->prepare("SELECT id FROM grupos WHERE grado = :grado AND seccion = :grupo");
    $stmtGrupo->execute(['grado' => $est['grado'], 'grupo' => $est['grupo']]);
    $grupo = $stmtGrupo->fetch(PDO::FETCH_ASSOC);
    if (!$grupo) throw new Exception('Grupo no encontrado');

    $grupoId = $grupo['id'];

    // Obtener planes del grupo
    $sql = "SELECT 
                pe.id AS plan_id,
                pe.materia_id,
                m.nombre AS materia_nombre,
                pe.tema,
                pe.descripcion,
                pe.periodo,
                pe.fecha_inicio,
                pe.fecha_fin,
                pe.duracion_horas
            FROM planes_estudio pe
            JOIN materias m ON pe.materia_id = m.id
            WHERE pe.grupo_id = :grupo_id
            ORDER BY pe.periodo, pe.orden";

    $stmt = $pdo->prepare($sql);
    $stmt->execute(['grupo_id' => $grupoId]);
    $planes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'planes' => $planes]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
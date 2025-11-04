<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
require_once '../../db.php';

try {
    $planId = $_GET['plan_id'] ?? null;
    $soloVisibles = isset($_GET['solo_visibles']) && $_GET['solo_visibles'] == '1';

    if (!$planId) throw new Exception('Falta el parámetro plan_id');

    $pdo = getConnection();

    $sql = "SELECT 
                id,
                tipo_recurso,
                titulo,
                descripcion,
                archivo_url,
                fecha_entrega,
                puntaje_maximo,
                visible_estudiantes,
                orden
            FROM recursos_tema
            WHERE plan_estudio_id = :plan_id";

    if ($soloVisibles) {
        $sql .= " AND visible_estudiantes = 1";
    }

    $sql .= " ORDER BY orden";

    $stmt = $pdo->prepare($sql);
    $stmt->execute(['plan_id' => $planId]);
    $recursos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'recursos' => $recursos]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
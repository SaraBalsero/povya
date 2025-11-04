<?php
/**
 * ===========================================
 * ARCHIVO 5: crear_horario.php
 * Crear horario para un grupo
 * Ubicación: C:\xampp\htdocs\povya\api\directiva\crear_horario.php
 * ===========================================
 */

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Methods: POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../../db.php';

try {
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);
    
    $grupoId = $data['grupo_id'] ?? null;
    $diaSemana = $data['dia_semana'] ?? null;
    $horaInicio = $data['hora_inicio'] ?? null;
    $horaFin = $data['hora_fin'] ?? null;
    $materiaId = $data['materia_id'] ?? null;
    $maestroId = $data['maestro_id'] ?? null;
    $salon = $data['salon'] ?? null;
    
    if (!$grupoId || !$diaSemana || !$horaInicio || !$horaFin || !$materiaId || !$maestroId) {
        throw new Exception('Faltan datos requeridos');
    }
    
    $pdo = getConnection();
    
    // Obtener institucion_id del grupo
    $stmtGrupo = $pdo->prepare("SELECT institucion_id FROM grupos WHERE id = :id");
    $stmtGrupo->execute(['id' => $grupoId]);
    $grupo = $stmtGrupo->fetch(PDO::FETCH_ASSOC);
    
    if (!$grupo) {
        throw new Exception('Grupo no encontrado');
    }
    
    // Verificar si ya existe un horario en ese slot
    $sqlCheck = "SELECT id FROM horarios 
                 WHERE grupo_id = :grupo_id 
                 AND dia_semana = :dia_semana 
                 AND hora_inicio = :hora_inicio";
    $stmtCheck = $pdo->prepare($sqlCheck);
    $stmtCheck->execute([
        'grupo_id' => $grupoId,
        'dia_semana' => $diaSemana,
        'hora_inicio' => $horaInicio
    ]);
    
    if ($stmtCheck->fetch()) {
        throw new Exception('Ya existe una clase en ese horario');
    }
    
    // Insertar horario
    $sql = "INSERT INTO horarios 
            (grupo_id, dia_semana, hora_inicio, hora_fin, materia_id, maestro_id, salon, institucion_id) 
            VALUES 
            (:grupo_id, :dia_semana, :hora_inicio, :hora_fin, :materia_id, :maestro_id, :salon, :institucion_id)";
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute([
        'grupo_id' => $grupoId,
        'dia_semana' => $diaSemana,
        'hora_inicio' => $horaInicio,
        'hora_fin' => $horaFin,
        'materia_id' => $materiaId,
        'maestro_id' => $maestroId,
        'salon' => $salon,
        'institucion_id' => $grupo['institucion_id']
    ]);
    
    if (!$resultado) {
        throw new Exception('Error al crear el horario');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Horario creado correctamente',
        'id' => $pdo->lastInsertId()
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

?>
<?php
/**
 * registrar_maestro.php
 * Registrar un nuevo maestro en la institución (SIN asignaciones)
 * 
 * MÉTODO: POST
 * BODY: {institucion_id, nombre, email, telefono, materias_que_ensena, horario_atencion, salon}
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
    
    $institucionId = $data['institucion_id'] ?? null;
    $nombre = $data['nombre'] ?? null;
    $email = $data['email'] ?? null;
    $telefono = $data['telefono'] ?? null;
    $materiasQueEnsena = $data['materias_que_ensena'] ?? null; // String: "Matemáticas, Física"
    $horarioAtencion = $data['horario_atencion'] ?? null;
    $salon = $data['salon'] ?? null;
    $estado = $data['estado'] ?? 'activo';
    
    if (!$institucionId || !$nombre || !$email) {
        throw new Exception('Faltan datos requeridos: institucion_id, nombre, email');
    }
    
    // Validar email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Email no válido');
    }
    
    $pdo = getConnection();
    
    // Verificar si el email ya existe
    $sqlCheck = "SELECT id FROM usuarios WHERE email = :email";
    $stmtCheck = $pdo->prepare($sqlCheck);
    $stmtCheck->execute(['email' => $email]);
    
    if ($stmtCheck->fetch()) {
        throw new Exception('Ya existe un usuario con ese email');
    }
    
    // Insertar maestro (sin asignaciones)
    $sql = "INSERT INTO usuarios 
            (institucion_id, tipo_cuenta, nombre_completo, email, telefono, area_ensenanza, horario_atencion, salon, estado, password_hash) 
            VALUES 
            (:institucion_id, 'maestro', :nombre, :email, :telefono, :materias, :horario, :salon, :estado, :password_hash)";
    
    // Generar password temporal (el maestro deberá cambiarlo)
    $passwordTemporal = 'maestro123';
    $passwordHash = password_hash($passwordTemporal, PASSWORD_DEFAULT);
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute([
        'institucion_id' => $institucionId,
        'nombre' => $nombre,
        'email' => $email,
        'telefono' => $telefono,
        'materias' => $materiasQueEnsena,
        'horario' => $horarioAtencion,
        'salon' => $salon,
        'estado' => $estado,
        'password_hash' => $passwordHash
    ]);
    
    if (!$resultado) {
        throw new Exception('Error al registrar el maestro');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Maestro registrado correctamente',
        'maestro_id' => $pdo->lastInsertId(),
        'password_temporal' => $passwordTemporal
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
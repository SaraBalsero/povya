<?php
// ✅ COMENTARIOS ELIMINADOS ANTES DE <?php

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
    $codigo = $data['codigo'] ?? null;
    $email = $data['email'] ?? null;
    $telefono = $data['telefono'] ?? null;
    $grado = $data['grado'] ?? null;
    $grupo = $data['grupo'] ?? null;
    $fechaNacimiento = $data['fecha_nacimiento'] ?? null;
    $acudiente = $data['acudiente'] ?? null;
    $telefonoAcudiente = $data['telefono_acudiente'] ?? null;
    $direccion = $data['direccion'] ?? null;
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
    
    // Insertar estudiante
    $sql = "INSERT INTO usuarios 
            (institucion_id, tipo_cuenta, nombre_completo, email, telefono, codigo_estudiante, grado, grupo, fecha_nacimiento, nombre_acudiente, telefono_acudiente, direccion, estado, password_hash) 
            VALUES 
            (:institucion_id, 'estudiante', :nombre, :email, :telefono, :codigo, :grado, :grupo, :fecha_nacimiento, :acudiente, :telefono_acudiente, :direccion, :estado, :password_hash)";
    
    // Generar password segura (12 caracteres aleatorios)
    $passwordTemporal = bin2hex(random_bytes(6)); // ✅ CONTRASEÑA SEGURA
    $passwordHash = password_hash($passwordTemporal, PASSWORD_DEFAULT);
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute([
        'institucion_id' => $institucionId,
        'nombre' => $nombre,
        'email' => $email,
        'telefono' => $telefono,
        'codigo' => $codigo,
        'grado' => $grado,
        'grupo' => $grupo,
        'fecha_nacimiento' => $fechaNacimiento,
        'acudiente' => $acudiente,
        'telefono_acudiente' => $telefonoAcudiente,
        'direccion' => $direccion,
        'estado' => $estado,
        'password_hash' => $passwordHash
    ]);
    
    if (!$resultado) {
        throw new Exception('Error al registrar el estudiante');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Estudiante registrado correctamente',
        'estudiante_id' => $pdo->lastInsertId(),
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
<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit();
}

require_once '../../db.php'; // ✅ CORREGIDO

try {
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);
    
    $estudianteId = $data['estudiante_id'] ?? null;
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
    
    if (!$estudianteId) {
        throw new Exception('Falta el parámetro estudiante_id');
    }
    
    $pdo = getConnection();
    
    // Verificar que el estudiante existe
    $sqlCheck = "SELECT id, tipo_cuenta FROM usuarios WHERE id = :id";
    $stmtCheck = $pdo->prepare($sqlCheck);
    $stmtCheck->execute(['id' => $estudianteId]);
    $estudiante = $stmtCheck->fetch(PDO::FETCH_ASSOC);
    
    if (!$estudiante) {
        throw new Exception('Estudiante no encontrado');
    }
    
    if ($estudiante['tipo_cuenta'] !== 'estudiante') {
        throw new Exception('El usuario no es un estudiante');
    }
    
    // Si se cambió el email, verificar que no esté en uso
    if ($email) {
        $sqlEmailCheck = "SELECT id FROM usuarios WHERE email = :email AND id != :estudiante_id";
        $stmtEmailCheck = $pdo->prepare($sqlEmailCheck);
        $stmtEmailCheck->execute(['email' => $email, 'estudiante_id' => $estudianteId]);
        
        if ($stmtEmailCheck->fetch()) {
            throw new Exception('El email ya está en uso por otro usuario');
        }
    }
    
    // Construir la consulta de actualización dinámicamente
    $campos = [];
    $valores = ['id' => $estudianteId];
    
    if ($nombre !== null) {
        $campos[] = "nombre_completo = :nombre";
        $valores['nombre'] = $nombre;
    }
    
    if ($codigo !== null) {
        $campos[] = "codigo_estudiante = :codigo";
        $valores['codigo'] = $codigo;
    }
    
    if ($email !== null) {
        $campos[] = "email = :email";
        $valores['email'] = $email;
    }
    
    if ($telefono !== null) {
        $campos[] = "telefono = :telefono";
        $valores['telefono'] = $telefono;
    }
    
    if ($grado !== null) {
        $campos[] = "grado = :grado";
        $valores['grado'] = $grado;
    }
    
    if ($grupo !== null) {
        $campos[] = "grupo = :grupo";
        $valores['grupo'] = $grupo;
    }
    
    if ($fechaNacimiento !== null) {
        $campos[] = "fecha_nacimiento = :fecha_nacimiento";
        $valores['fecha_nacimiento'] = $fechaNacimiento;
    }
    
    if ($acudiente !== null) {
        $campos[] = "nombre_acudiente = :acudiente";
        $valores['acudiente'] = $acudiente;
    }
    
    if ($telefonoAcudiente !== null) {
        $campos[] = "telefono_acudiente = :telefono_acudiente";
        $valores['telefono_acudiente'] = $telefonoAcudiente;
    }
    
    if ($direccion !== null) {
        $campos[] = "direccion = :direccion";
        $valores['direccion'] = $direccion;
    }
    
    if ($estado !== null) {
        $campos[] = "estado = :estado";
        $valores['estado'] = $estado;
    }
    
    if (empty($campos)) {
        throw new Exception('No hay campos para actualizar');
    }
    
    $sql = "UPDATE usuarios SET " . implode(', ', $campos) . " WHERE id = :id";
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute($valores);
    
    if (!$resultado) {
        throw new Exception('Error al actualizar el estudiante');
    }
    
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Estudiante actualizado correctamente'
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>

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
    
    $maestroId = $data['maestro_id'] ?? null;
    $nombre = $data['nombre'] ?? null;
    $email = $data['email'] ?? null;
    $telefono = $data['telefono'] ?? null;
    $materiasQueEnsena = $data['materias_que_ensena'] ?? null;
    $horarioAtencion = $data['horario_atencion'] ?? null;
    $salon = $data['salon'] ?? null;
    $estado = $data['estado'] ?? 'activo';
    
    if (!$maestroId) {
        throw new Exception('Falta el parámetro maestro_id');
    }
    
    $pdo = getConnection();
    
    // Verificar que el maestro existe
    $sqlCheck = "SELECT id, tipo_cuenta FROM usuarios WHERE id = :id";
    $stmtCheck = $pdo->prepare($sqlCheck);
    $stmtCheck->execute(['id' => $maestroId]);
    $maestro = $stmtCheck->fetch(PDO::FETCH_ASSOC);
    
    if (!$maestro) {
        throw new Exception('Maestro no encontrado');
    }
    
    if ($maestro['tipo_cuenta'] !== 'maestro') {
        throw new Exception('El usuario no es un maestro');
    }
    
    // Si se cambió el email, verificar que no esté en uso
    if ($email) {
        $sqlEmailCheck = "SELECT id FROM usuarios WHERE email = :email AND id != :maestro_id";
        $stmtEmailCheck = $pdo->prepare($sqlEmailCheck);
        $stmtEmailCheck->execute(['email' => $email, 'maestro_id' => $maestroId]);
        
        if ($stmtEmailCheck->fetch()) {
            throw new Exception('El email ya está en uso por otro usuario');
        }
    }
    
    // Construir la consulta de actualización dinámicamente
    $campos = [];
    $valores = ['id' => $maestroId];
    
    if ($nombre !== null) {
        $campos[] = "nombre_completo = :nombre";
        $valores['nombre'] = $nombre;
    }
    
    if ($email !== null) {
        $campos[] = "email = :email";
        $valores['email'] = $email;
    }
    
    if ($telefono !== null) {
        $campos[] = "telefono = :telefono";
        $valores['telefono'] = $telefono;
    }
    
    if ($materiasQueEnsena !== null) {
        $campos[] = "area_ensenanza = :materias";
        $valores['materias'] = $materiasQueEnsena;
    }
    
    if ($horarioAtencion !== null) {
        $campos[] = "horario_atencion = :horario";
        $valores['horario'] = $horarioAtencion;
    }
    
    if ($salon !== null) {
        $campos[] = "salon = :salon";
        $valores['salon'] = $salon;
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
        throw new Exception('Error al actualizar el maestro');
    }
    
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Maestro actualizado correctamente'
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
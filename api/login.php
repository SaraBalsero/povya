<?php
/**
 * login.php - Endpoint para inicio de sesión con sesión PHP
 * Ubicación: C:\xampp\htdocs\povya\api\login.php
 * Método: POST
 * Recibe: JSON con {correo, password}
 * Retorna: JSON con {success: true/false, message, user}
 */

// Configuración de headers para API REST
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Responder a preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Verificar método HTTP
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Método no permitido. Use POST.'
    ]);
    exit();
}

// Incluir archivo de conexión
require_once '../db.php';

// Leer datos JSON
$json = file_get_contents('php://input');
$data = json_decode($json, true);

// Validar que se recibieron datos
if (!$data) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'No se recibieron datos o el JSON es inválido.'
    ]);
    exit();
}

// Extraer datos
$correo = $data['correo'] ?? null;
$password = $data['password'] ?? null;

// Validar campos requeridos
if (!$correo || !$password) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Faltan campos requeridos: correo y password.'
    ]);
    exit();
}

try {
    // Obtener conexión PDO
    $pdo = getConnection();
    
    // Buscar usuario por email
    $sql = "SELECT id, tipo_cuenta, nombre_completo, email, password_hash, estado, institucion_id 
            FROM usuarios 
            WHERE email = :email";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['email' => $correo]);
    
    $usuario = $stmt->fetch();
    
    // Verificar si el usuario existe
    if (!$usuario) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Credenciales incorrectas.'
        ]);
        exit();
    }
    
    // Verificar contraseña
    if (!password_verify($password, $usuario['password_hash'])) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Credenciales incorrectas.'
        ]);
        exit();
    }
    
    // Verificar estado de la cuenta
    if ($usuario['estado'] !== 'activo') {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'message' => 'Tu cuenta está inactiva. Contacta al administrador.'
        ]);
        exit();
    }
    
    // ===============================
    // INICIAR SESIÓN
    // ===============================
    session_start();
    $_SESSION['usuario_id'] = $usuario['id'];
    $_SESSION['tipo_cuenta'] = $usuario['tipo_cuenta']; // directiva, profesor, estudiante
    $_SESSION['nombre_completo'] = $usuario['nombre_completo'];
    $_SESSION['institucion_id'] = $usuario['institucion_id'] ?? null;

    // Login exitoso - NO enviar password_hash al cliente
    unset($usuario['password_hash']);
    
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Inicio de sesión exitoso.',
        'user' => $usuario
    ]);
    
} catch (PDOException $e) {
    error_log("Error en login.php: " . $e->getMessage());
    
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error del servidor. Inténtalo más tarde.'
    ]);
}
?>

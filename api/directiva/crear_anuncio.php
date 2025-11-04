<?php
/**
 * ===========================================
 * ARCHIVO 6: crear_anuncio.php
 * Crear anuncio institucional
 * Ubicación: C:\xampp\htdocs\povya\api\directiva\crear_anuncio.php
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
    
    $institucionId = $data['institucion_id'] ?? null;
    $creadorId = $data['creador_id'] ?? null;
    $tipo = $data['tipo'] ?? 'texto';
    $titulo = $data['titulo'] ?? null;
    $contenido = $data['contenido'] ?? null;
    $imagenUrl = $data['imagen_url'] ?? null;
    $prioridad = $data['prioridad'] ?? 'media';
    $destinatarios = $data['destinatarios'] ?? 'todos';
    $fechaPublicacion = $data['fecha_publicacion'] ?? date('Y-m-d');
    
    if (!$institucionId || !$creadorId || !$titulo) {
        throw new Exception('Faltan datos requeridos: institucion_id, creador_id, titulo');
    }
    
    $pdo = getConnection();
    
    $sql = "INSERT INTO anuncios 
            (institucion_id, creador_id, tipo, titulo, contenido, imagen_url, prioridad, destinatarios, fecha_publicacion, estado) 
            VALUES 
            (:institucion_id, :creador_id, :tipo, :titulo, :contenido, :imagen_url, :prioridad, :destinatarios, :fecha_publicacion, 'activo')";
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute([
        'institucion_id' => $institucionId,
        'creador_id' => $creadorId,
        'tipo' => $tipo,
        'titulo' => $titulo,
        'contenido' => $contenido,
        'imagen_url' => $imagenUrl,
        'prioridad' => $prioridad,
        'destinatarios' => $destinatarios,
        'fecha_publicacion' => $fechaPublicacion
    ]);
    
    if (!$resultado) {
        throw new Exception('Error al crear el anuncio');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Anuncio creado correctamente',
        'id' => $pdo->lastInsertId()
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
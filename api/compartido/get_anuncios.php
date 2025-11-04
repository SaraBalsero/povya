// ========================================================
// ARCHIVO 1: get_anuncios.php
// UBICACIÓN: C:\xampp\htdocs\povya\api\compartido\get_anuncios.php
// ========================================================
<?php
/**
 * get_anuncios.php
 * Obtener anuncios de la institución
 * 
 * MÉTODO: GET
 * PARÁMETROS: ?institucion_id=X&tipo_usuario=estudiante/maestro/directiva
 * USO: Todos los perfiles (directiva, maestro, estudiante)
 */

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');

require_once '../../db.php';

try {
    $institucionId = $_GET['institucion_id'] ?? null;
    $tipoUsuario = $_GET['tipo_usuario'] ?? 'todos';
    
    if (!$institucionId) {
        throw new Exception('Falta el parámetro institucion_id');
    }
    
    $pdo = getConnection();
    
    // Consultar anuncios
    $sql = "SELECT 
                a.id,
                a.tipo,
                a.titulo,
                a.contenido,
                a.imagen_url,
                a.prioridad,
                a.destinatarios,
                a.fecha_publicacion,
                a.fecha_expiracion,
                u.nombre_completo as creador
            FROM anuncios a
            JOIN usuarios u ON a.creador_id = u.id
            WHERE a.institucion_id = :institucion_id 
            AND a.estado = 'activo'
            AND (a.destinatarios = 'todos' OR a.destinatarios = :tipo_usuario)
            AND (a.fecha_expiracion IS NULL OR a.fecha_expiracion >= CURDATE())
            ORDER BY a.prioridad DESC, a.fecha_publicacion DESC
            LIMIT 20";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'institucion_id' => $institucionId,
        'tipo_usuario' => $tipoUsuario
    ]);
    
    $anuncios = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Separar anuncios por tipo
    $anunciosTexto = [];
    $anunciosImagen = [];
    
    foreach ($anuncios as $anuncio) {
        if ($anuncio['tipo'] === 'imagen' || $anuncio['tipo'] === 'mixto') {
            $anunciosImagen[] = $anuncio;
        }
        if ($anuncio['tipo'] === 'texto' || $anuncio['tipo'] === 'mixto') {
            $anunciosTexto[] = $anuncio;
        }
    }
    
    echo json_encode([
        'success' => true,
        'data' => [
            'todos' => $anuncios,
            'carrusel' => $anunciosImagen, // Para el carrusel de imágenes
            'texto' => $anunciosTexto      // Para la sección de anuncios escritos
        ],
        'total' => count($anuncios)
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
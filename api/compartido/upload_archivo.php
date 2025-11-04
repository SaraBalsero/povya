<?php
/**
 * upload_archivo.php
 * Subir archivos para recursos educativos, anuncios y material didáctico
 * 
 * UBICACIÓN: C:\xampp\htdocs\povya\api\compartido\upload_archivo.php
 * MÉTODO: POST (multipart/form-data)
 * PARÁMETROS:
 *   - archivo: archivo a subir
 *   - tipo: 'recurso', 'anuncio', 'tarea', 'material'
 *   - usuario_id: ID del usuario que sube el archivo
 *   - institucion_id: ID de la institución
 *   - nombre_descriptivo (opcional): nombre descriptivo del archivo
 * 
 * USO: Todos los perfiles
 */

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

require_once '../../db.php';

try {
    // ==========================================
    // VALIDAR QUE SE RECIBIÓ UN ARCHIVO
    // ==========================================
    if (!isset($_FILES['archivo']) || $_FILES['archivo']['error'] !== UPLOAD_ERR_OK) {
        $errorMsg = 'No se recibió ningún archivo';
        if (isset($_FILES['archivo']['error'])) {
            switch ($_FILES['archivo']['error']) {
                case UPLOAD_ERR_INI_SIZE:
                case UPLOAD_ERR_FORM_SIZE:
                    $errorMsg = 'El archivo es demasiado grande';
                    break;
                case UPLOAD_ERR_PARTIAL:
                    $errorMsg = 'El archivo se subió parcialmente';
                    break;
                case UPLOAD_ERR_NO_FILE:
                    $errorMsg = 'No se seleccionó ningún archivo';
                    break;
            }
        }
        throw new Exception($errorMsg);
    }
    
    // ==========================================
    // OBTENER PARÁMETROS
    // ==========================================
    $usuarioId = $_POST['usuario_id'] ?? null;
    $institucionId = $_POST['institucion_id'] ?? null;
    $tipo = $_POST['tipo'] ?? 'material'; // recurso, anuncio, tarea, material
    $nombreDescriptivo = $_POST['nombre_descriptivo'] ?? null;
    
    if (!$usuarioId) {
        throw new Exception('ID de usuario requerido');
    }
    
    if (!$institucionId) {
        throw new Exception('ID de institución requerido');
    }
    
    // Validar tipo
    $tiposPermitidos = ['recurso', 'anuncio', 'tarea', 'material'];
    if (!in_array($tipo, $tiposPermitidos)) {
        throw new Exception('Tipo de archivo no válido. Use: recurso, anuncio, tarea o material');
    }
    
    // ==========================================
    // VALIDAR ARCHIVO
    // ==========================================
    $archivo = $_FILES['archivo'];
    
    // Tipos MIME permitidos por categoría
    $tiposMimePermitidos = [
        // Documentos
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        // Imágenes
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/webp',
        'image/svg+xml',
        // Videos
        'video/mp4',
        'video/mpeg',
        'video/quicktime',
        'video/x-msvideo',
        'video/webm',
        // Audio
        'audio/mpeg',
        'audio/wav',
        'audio/ogg',
        'audio/mp4',
        // Archivos comprimidos
        'application/zip',
        'application/x-rar-compressed',
        'application/x-7z-compressed',
        // Texto
        'text/plain',
        'text/csv'
    ];
    
    // Validar tipo MIME
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = finfo_file($finfo, $archivo['tmp_name']);
    finfo_close($finfo);
    
    if (!in_array($mimeType, $tiposMimePermitidos)) {
        throw new Exception('Tipo de archivo no permitido. Tipos válidos: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, imágenes, videos, audio, ZIP, TXT');
    }
    
    // Validar tamaño según tipo
    $limitesTamano = [
        'recurso' => 20 * 1024 * 1024,  // 20MB para recursos educativos
        'anuncio' => 10 * 1024 * 1024,  // 10MB para anuncios
        'tarea' => 15 * 1024 * 1024,    // 15MB para tareas
        'material' => 25 * 1024 * 1024  // 25MB para material didáctico
    ];
    
    $maxSize = $limitesTamano[$tipo];
    if ($archivo['size'] > $maxSize) {
        $maxSizeMB = $maxSize / (1024 * 1024);
        throw new Exception("El archivo es demasiado grande. Tamaño máximo para '$tipo': {$maxSizeMB}MB");
    }
    
    // ==========================================
    // PREPARAR RUTA DE ALMACENAMIENTO
    // ==========================================
    
    // Obtener extensión del archivo
    $extension = strtolower(pathinfo($archivo['name'], PATHINFO_EXTENSION));
    
    // Definir directorio base según tipo
    $subdirectorios = [
        'recurso' => 'recursos_educativos',
        'anuncio' => 'anuncios',
        'tarea' => 'tareas',
        'material' => 'material_didactico'
    ];
    
    $subdirectorio = $subdirectorios[$tipo];
    $directorioBase = __DIR__ . "/../../public/uploads/{$subdirectorio}/";
    $rutaRelativa = "uploads/{$subdirectorio}/";
    
    // Crear directorio si no existe
    if (!file_exists($directorioBase)) {
        mkdir($directorioBase, 0755, true);
    }
    
    // Generar nombre único para el archivo
    $timestamp = time();
    $nombreArchivo = "{$tipo}_{$institucionId}_{$usuarioId}_{$timestamp}_" . uniqid() . ".{$extension}";
    $rutaCompleta = $directorioBase . $nombreArchivo;
    $rutaGuardar = $rutaRelativa . $nombreArchivo;
    
    // ==========================================
    // MOVER ARCHIVO AL SERVIDOR
    // ==========================================
    if (!move_uploaded_file($archivo['tmp_name'], $rutaCompleta)) {
        throw new Exception('Error al guardar el archivo en el servidor');
    }
    
    // ==========================================
    // REGISTRAR EN BASE DE DATOS
    // ==========================================
    $pdo = getConnection();
    
    // Preparar nombre descriptivo
    if (!$nombreDescriptivo) {
        $nombreDescriptivo = pathinfo($archivo['name'], PATHINFO_FILENAME);
    }
    
    // Insertar en tabla archivos_subidos
    $sql = "INSERT INTO archivos_subidos (
                institucion_id,
                usuario_id,
                tipo_archivo,
                nombre_original,
                nombre_descriptivo,
                ruta_archivo,
                tamano_bytes,
                extension,
                mime_type,
                estado
            ) VALUES (
                :institucion_id,
                :usuario_id,
                :tipo_archivo,
                :nombre_original,
                :nombre_descriptivo,
                :ruta_archivo,
                :tamano_bytes,
                :extension,
                :mime_type,
                'activo'
            )";
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute([
        ':institucion_id' => $institucionId,
        ':usuario_id' => $usuarioId,
        ':tipo_archivo' => $tipo,
        ':nombre_original' => $archivo['name'],
        ':nombre_descriptivo' => $nombreDescriptivo,
        ':ruta_archivo' => $rutaGuardar,
        ':tamano_bytes' => $archivo['size'],
        ':extension' => $extension,
        ':mime_type' => $mimeType
    ]);
    
    if (!$resultado) {
        // Si falla la BD, eliminar archivo del servidor
        unlink($rutaCompleta);
        throw new Exception('Error al registrar el archivo en la base de datos');
    }
    
    $archivoId = $pdo->lastInsertId();
    
    // ==========================================
    // RESPUESTA EXITOSA
    // ==========================================
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Archivo subido exitosamente',
        'data' => [
            'id' => $archivoId,
            'ruta' => $rutaGuardar,
            'nombre_archivo' => $nombreArchivo,
            'nombre_original' => $archivo['name'],
            'nombre_descriptivo' => $nombreDescriptivo,
            'tipo' => $tipo,
            'tamano' => $archivo['size'],
            'extension' => $extension,
            'mime_type' => $mimeType,
            'url_completa' => "http://{$_SERVER['HTTP_HOST']}/povya/public/{$rutaGuardar}"
        ]
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
    error_log("Error en upload_archivo.php: " . $e->getMessage());
}
?>
<?php
/**
 * get_perfil.php - Obtener información del perfil del usuario
 * Ubicación: C:\xampp\htdocs\povya\api\get_perfil.php
 * Método: GET
 * Parámetro: ?usuario_id=X
 * Retorna: JSON con información del usuario según su tipo de cuenta
 */

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit();
}

require_once '../db.php';

try {
    $usuarioId = $_GET['usuario_id'] ?? null;
    
    if (!$usuarioId) {
        throw new Exception('Falta el parámetro usuario_id');
    }
    
    $pdo = getConnection();
    
    // Obtener información básica del usuario
    $sql = "SELECT 
                id,
                tipo_cuenta,
                nombre_completo,
                email,
                institucion,
                institucion_id,
                foto_perfil,
                telefono,
                direccion,
                fecha_nacimiento,
                estado,
                fecha_creacion,
                -- Campos específicos de MAESTRO
                area_ensenanza,
                titulo_profesional,
                anos_experiencia,
                especialidad,
                fecha_vinculacion,
                horario_atencion,
                salon,
                -- Campos específicos de ESTUDIANTE
                codigo_estudiante,
                grado,
                grupo,
                nombre_acudiente,
                telefono_acudiente,
                intereses_academicos,
                -- Campos específicos de DIRECTIVA
                cargo,
                departamento,
                fecha_nombramiento,
                extension,
                titulos_academicos
            FROM usuarios 
            WHERE id = :id";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['id' => $usuarioId]);
    $usuario = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$usuario) {
        throw new Exception('Usuario no encontrado');
    }
    
    // Agregar información adicional según tipo de cuenta
    $infoAdicional = [];
    
    if ($usuario['tipo_cuenta'] === 'maestro') {
        // Materias y grupos asignados
        $sqlAsignaciones = "
            SELECT 
                am.id,
                m.id AS materia_id,
                m.nombre AS materia,
                g.id AS grupo_id,
                g.nombre_completo AS grupo,
                g.grado,
                g.seccion,
                am.salon,
                am.horario,
                (SELECT COUNT(*) FROM estudiantes_grupos WHERE grupo_id = g.id AND estado = 'activo') as num_estudiantes
            FROM asignaciones_maestros am
            JOIN materias m ON am.materia_id = m.id
            JOIN grupos g ON am.grupo_id = g.id
            WHERE am.maestro_id = :maestro_id 
            AND am.estado = 'activa'
            ORDER BY g.grado, g.seccion, m.nombre
        ";
        $stmtAsig = $pdo->prepare($sqlAsignaciones);
        $stmtAsig->execute(['maestro_id' => $usuarioId]);
        $infoAdicional['asignaciones'] = $stmtAsig->fetchAll(PDO::FETCH_ASSOC);
        
        // Total de estudiantes
        $infoAdicional['total_estudiantes'] = 0;
        foreach ($infoAdicional['asignaciones'] as $asig) {
            $infoAdicional['total_estudiantes'] += $asig['num_estudiantes'];
        }
        
    } elseif ($usuario['tipo_cuenta'] === 'estudiante') {
        // Grupo completo
        if ($usuario['grado'] && $usuario['grupo']) {
            $infoAdicional['grupo_completo'] = $usuario['grado'] . '-' . $usuario['grupo'];
            
            // Obtener ID del grupo
            $sqlGrupo = "SELECT id FROM grupos 
                         WHERE institucion_id = :inst_id 
                         AND grado = :grado 
                         AND seccion = :seccion
                         LIMIT 1";
            $stmtGrupo = $pdo->prepare($sqlGrupo);
            $stmtGrupo->execute([
                'inst_id' => $usuario['institucion_id'],
                'grado' => $usuario['grado'],
                'seccion' => $usuario['grupo']
            ]);
            $grupo = $stmtGrupo->fetch(PDO::FETCH_ASSOC);
            
            if ($grupo) {
                // Materias y maestros del grupo
                $sqlMaterias = "
                    SELECT 
                        m.id AS materia_id,
                        m.nombre AS materia,
                        u.id AS maestro_id,
                        u.nombre_completo AS maestro,
                        u.email AS maestro_email,
                        u.foto_perfil AS maestro_foto,
                        am.salon,
                        am.horario
                    FROM asignaciones_maestros am
                    JOIN materias m ON am.materia_id = m.id
                    JOIN usuarios u ON am.maestro_id = u.id
                    WHERE am.grupo_id = :grupo_id 
                    AND am.estado = 'activa'
                    ORDER BY m.nombre
                ";
                $stmtMat = $pdo->prepare($sqlMaterias);
                $stmtMat->execute(['grupo_id' => $grupo['id']]);
                $infoAdicional['materias'] = $stmtMat->fetchAll(PDO::FETCH_ASSOC);
                
                // Horario semanal
                $sqlHorario = "
                    SELECT 
                        h.dia_semana,
                        h.hora_inicio,
                        h.hora_fin,
                        m.nombre AS materia,
                        u.nombre_completo AS maestro,
                        h.salon
                    FROM horarios h
                    JOIN materias m ON h.materia_id = m.id
                    JOIN usuarios u ON h.maestro_id = u.id
                    WHERE h.grupo_id = :grupo_id
                    ORDER BY 
                        FIELD(h.dia_semana, 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'),
                        h.hora_inicio
                ";
                $stmtHor = $pdo->prepare($sqlHorario);
                $stmtHor->execute(['grupo_id' => $grupo['id']]);
                $infoAdicional['horario_semanal'] = $stmtHor->fetchAll(PDO::FETCH_ASSOC);
            }
        }
        
    } elseif ($usuario['tipo_cuenta'] === 'directiva') {
        // Estadísticas de la institución en una sola consulta
        $instId = $usuario['institucion_id'];
        
        $sqlStats = "
            SELECT 
                SUM(CASE WHEN tipo_cuenta = 'maestro' AND estado = 'activo' THEN 1 ELSE 0 END) as total_maestros,
                SUM(CASE WHEN tipo_cuenta = 'estudiante' AND estado = 'activo' THEN 1 ELSE 0 END) as total_estudiantes
            FROM usuarios 
            WHERE institucion_id = :inst_id
        ";
        $stmtStats = $pdo->prepare($sqlStats);
        $stmtStats->execute(['inst_id' => $instId]);
        $stats = $stmtStats->fetch(PDO::FETCH_ASSOC);
        
        // Grupos
        $stmtGrupos = $pdo->prepare("SELECT COUNT(*) as total FROM grupos WHERE institucion_id = :inst_id AND estado = 'activo'");
        $stmtGrupos->execute(['inst_id' => $instId]);
        $stats['total_grupos'] = $stmtGrupos->fetch(PDO::FETCH_ASSOC)['total'];
        
        // Materias
        $stmtMaterias = $pdo->prepare("SELECT COUNT(*) as total FROM materias WHERE institucion_id = :inst_id AND estado = 'activa'");
        $stmtMaterias->execute(['inst_id' => $instId]);
        $stats['total_materias'] = $stmtMaterias->fetch(PDO::FETCH_ASSOC)['total'];
        
        // Asignaciones
        $stmtAsig = $pdo->prepare("SELECT COUNT(*) as total FROM asignaciones_maestros WHERE institucion_id = :inst_id AND estado = 'activa'");
        $stmtAsig->execute(['inst_id' => $instId]);
        $stats['total_asignaciones'] = $stmtAsig->fetch(PDO::FETCH_ASSOC)['total'];
        
        $infoAdicional['estadisticas'] = $stats;
    }
    
    // Combinar información
    $resultado = array_merge($usuario, $infoAdicional);
    
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $resultado
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
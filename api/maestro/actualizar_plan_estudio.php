// ========================================================
// ARCHIVO 9: actualizar_plan_estudio.php
// UBICACIÓN: C:\xampp\htdocs\povya\api\maestro\actualizar_plan_estudio.php
// ========================================================
<?php
/**
 * actualizar_plan_estudio.php
 * Actualizar un tema del plan de estudio
 * 
 * MÉTODO: POST
 * BODY: {plan_id, tema, descripcion, estado, fecha_inicio, fecha_fin, etc.}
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
    
    $planId = $data['plan_id'] ?? null;
    
    if (!$planId) {
        throw new Exception('Falta el plan_id');
    }
    
    $pdo = getConnection();
    
    // Campos permitidos para actualizar
    $camposPermitidos = ['tema', 'descripcion', 'orden', 'periodo', 'fecha_inicio', 'fecha_fin', 'duracion_horas', 'estado'];
    
    $camposActualizar = [];
    $valores = ['id' => $planId];
    
    foreach ($data as $campo => $valor) {
        if (in_array($campo, $camposPermitidos)) {
            $camposActualizar[] = "$campo = :$campo";
            $valores[$campo] = $valor;
        }
    }
    
    if (empty($camposActualizar)) {
        throw new Exception('No hay campos válidos para actualizar');
    }
    
    $sql = "UPDATE planes_estudio SET " . implode(', ', $camposActualizar) . " WHERE id = :id";
    
    $stmt = $pdo->prepare($sql);
    $resultado = $stmt->execute($valores);
    
    if (!$resultado) {
        throw new Exception('Error al actualizar el plan de estudio');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Plan de estudio actualizado correctamente'
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>

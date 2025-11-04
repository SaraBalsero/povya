<?php
header('Content-Type: application/json');
require_once '../db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['grupo_id'], $data['estudiantes_ids']) || !is_array($data['estudiantes_ids'])) {
  echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
  exit;
}

$grupo_id = intval($data['grupo_id']);
$estudiantes_ids = $data['estudiantes_ids'];

try {
  $stmt = $conn->prepare("UPDATE estudiantes SET grupo_id = ? WHERE id = ?");
  foreach ($estudiantes_ids as $id) {
    $stmt->execute([$grupo_id, intval($id)]);
  }

  echo json_encode(['success' => true, 'message' => 'Estudiantes asignados correctamente']);
} catch (Exception $e) {
  echo json_encode(['success' => false, 'message' => 'Error al asignar estudiantes']);
}
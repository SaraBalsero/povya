<?php
header('Content-Type: application/json');
require_once '../db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['institucion_id'], $data['grado'], $data['seccion'])) {
  echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
  exit;
}

$institucion_id = intval($data['institucion_id']);
$grado = trim($data['grado']);
$seccion = trim($data['seccion']);
$tutor_id = isset($data['tutor_id']) ? intval($data['tutor_id']) : null;

try {
  $stmt = $conn->prepare("INSERT INTO grupos (institucion_id, grado, seccion, tutor_id) VALUES (?, ?, ?, ?)");
  $stmt->execute([$institucion_id, $grado, $seccion, $tutor_id]);

  echo json_encode(['success' => true, 'id' => $conn->lastInsertId()]);
} catch (Exception $e) {
  echo json_encode(['success' => false, 'message' => 'Error al crear grupo']);
}
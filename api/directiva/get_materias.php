<?php
header('Content-Type: application/json');
require_once '../db.php';

if (!isset($_GET['institucion_id'])) {
  echo json_encode(['success' => false, 'message' => 'institucion_id requerido']);
  exit;
}

$institucion_id = intval($_GET['institucion_id']);

try {
  $stmt = $conn->prepare("SELECT id, nombre FROM materias WHERE institucion_id = ?");
  $stmt->execute([$institucion_id]);
  $materias = $stmt->fetchAll(PDO::FETCH_ASSOC);

  echo json_encode(['success' => true, 'materias' => $materias]);
} catch (Exception $e) {
  echo json_encode(['success' => false, 'message' => 'Error al obtener materias']);
}
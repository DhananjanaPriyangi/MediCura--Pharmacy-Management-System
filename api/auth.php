<?php
require __DIR__ . '/../config.php';
header('Content-Type: application/json');
function stop($code, $message) { http_response_code($code); echo json_encode(['message' => $message]); exit; }
if (!isset($_SESSION['user'])) stop(401, 'Please log in again.');
if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'XMLHttpRequest') stop(403, 'Request blocked.');
$role = $_SESSION['user']['role'];
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

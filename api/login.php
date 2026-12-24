<?php
require '../config.php';
header('Content-Type: application/json');
$email = trim($_POST['email'] ?? '');
$q = $db->prepare('SELECT * FROM users WHERE email = ?');
$q->bind_param('s', $email);
$q->execute();
$user = $q->get_result()->fetch_assoc();
if ($user && password_verify($_POST['password'] ?? '', $user['password'])) {
    session_regenerate_id(true);
    $_SESSION['user'] = ['id' => $user['user_id'], 'name' => $user['name'], 'role' => $user['role']];
    echo json_encode(['ok' => true]);
} else {
    echo json_encode(['ok' => false, 'message' => 'Wrong email or password.']);
}

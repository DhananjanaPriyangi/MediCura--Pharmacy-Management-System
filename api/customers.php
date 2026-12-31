<?php
require 'auth.php';
if (!in_array($role, ['Admin', 'Pharmacist', 'Cashier'])) stop(403, 'Your role cannot see customers.');
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = (int)($_POST['id'] ?? 0); $name = trim($_POST['name'] ?? ''); $phone = trim($_POST['phone'] ?? '');
    if ($name === '' || !preg_match('/^[0-9+ ]{9,15}$/', $phone)) stop(400, 'Enter a name and a valid phone number.');
    if ($id) { $q = $db->prepare('UPDATE customers SET name=?, phone=? WHERE customer_id=?'); $q->bind_param('ssi', $name, $phone, $id); }
    else { $q = $db->prepare('INSERT INTO customers (name, phone) VALUES (?,?)'); $q->bind_param('ss', $name, $phone); }
    $q->execute();
    echo json_encode(['ok' => true]); exit;
}
if (isset($_GET['id'])) {
    $id = (int)$_GET['id'];
    $q = $db->prepare('SELECT s.sale_id sale, s.sale_date date, m.name medicine, i.quantity, i.quantity * i.unit_price amount
        FROM sales s JOIN sale_items i USING (sale_id) JOIN batches b USING (batch_id) JOIN medicines m USING (medicine_id)
        WHERE s.customer_id = ? ORDER BY s.sale_id DESC');
    $q->bind_param('i', $id); $q->execute();
    echo json_encode($q->get_result()->fetch_all(MYSQLI_ASSOC)); exit;
}
echo json_encode($db->query('SELECT c.customer_id id, c.name, c.phone, COUNT(s.sale_id) visits, COALESCE(SUM(s.total), 0) spent
    FROM customers c LEFT JOIN sales s USING (customer_id) GROUP BY c.customer_id ORDER BY c.name')->fetch_all(MYSQLI_ASSOC));

<?php
require 'auth.php';
if (!in_array($role, ['Admin', 'Cashier'])) stop(403, 'Your role cannot sell.');
$items = $_POST['items'] ?? [];
if (!is_array($items) || !$items) stop(400, 'The bill is empty.');
$db->begin_transaction();
$user = $_SESSION['user']['id'];
$customer = (int)($_POST['customer'] ?? 0) ?: null;
$q = $db->prepare("INSERT INTO sales (user_id, customer_id, payment_method, total) VALUES (?, ?, 'Cash', 0)");
$q->bind_param('ii', $user, $customer); $q->execute();
$sale = $db->insert_id; $total = 0;
foreach ($items as $id => $qty) {
    $id = (int)$id; $need = (int)$qty;
    if ($need < 1) stop(400, 'Wrong quantity.');
    // First expiry, first out; expired stock is never sold
    $q = $db->prepare('SELECT b.batch_id, b.quantity, m.price FROM batches b JOIN medicines m USING (medicine_id)
        WHERE b.medicine_id = ? AND m.active = 1 AND b.quantity > 0 AND b.expiry_date > CURDATE() ORDER BY b.expiry_date FOR UPDATE');
    $q->bind_param('i', $id); $q->execute();
    foreach ($q->get_result()->fetch_all(MYSQLI_ASSOC) as $b) {
        $take = min($need, $b['quantity']);
        if (!$take) break;
        $u = $db->prepare('UPDATE batches SET quantity = quantity - ? WHERE batch_id = ?');
        $u->bind_param('ii', $take, $b['batch_id']); $u->execute();
        $i = $db->prepare('INSERT INTO sale_items (sale_id, batch_id, quantity, unit_price) VALUES (?,?,?,?)');
        $i->bind_param('iiid', $sale, $b['batch_id'], $take, $b['price']); $i->execute();
        $total += $take * $b['price']; $need -= $take;
    }
    if ($need) stop(409, 'Not enough stock. Nothing was saved.');
}
$q = $db->prepare('UPDATE sales SET total = ? WHERE sale_id = ?');
$q->bind_param('di', $total, $sale); $q->execute();
$db->commit();
echo json_encode(['sale' => $sale]);

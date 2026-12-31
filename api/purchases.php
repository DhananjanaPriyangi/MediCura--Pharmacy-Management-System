<?php
require 'auth.php';
if (!in_array($role, ['Admin', 'Inventory'])) stop(403, 'Your role cannot use purchasing.');
function run($sql, $types, ...$values) { global $db; $q = $db->prepare($sql); $q->bind_param($types, ...$values); $q->execute(); return $q; }
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    $db->begin_transaction();
    if ($action === 'supplier') {
        $name = trim($_POST['name'] ?? ''); $contact = trim($_POST['contact'] ?? ''); $address = trim($_POST['address'] ?? '');
        $days = (int)($_POST['lead_days'] ?? 7); $id = (int)($_POST['id'] ?? 0);
        if ($name === '' || $days < 0) stop(400, 'Enter the supplier name.');
        if ($id) run('UPDATE suppliers SET name=?, contact=?, address=?, lead_days=? WHERE supplier_id=?', 'sssii', $name, $contact, $address, $days, $id);
        else run('INSERT INTO suppliers (name, contact, address, lead_days) VALUES (?,?,?,?)', 'sssi', $name, $contact, $address, $days);
    } elseif ($action === 'order') {
        $supplier = (int)($_POST['supplier'] ?? 0); $medicine = (int)($_POST['medicine'] ?? 0);
        $qty = (int)($_POST['quantity'] ?? 0); $cost = (float)($_POST['cost'] ?? 0); $total = $qty * $cost;
        if (!$supplier || !$medicine || $qty < 1 || $cost <= 0) stop(400, 'Choose a supplier, medicine, quantity and cost.');
        run('INSERT INTO purchases (supplier_id, purchase_date, total) VALUES (?, CURDATE(), ?)', 'id', $supplier, $total);
        run('INSERT INTO purchase_items (purchase_id, medicine_id, quantity, cost) VALUES (?,?,?,?)', 'iiid', $db->insert_id, $medicine, $qty, $cost);
    } elseif ($action === 'receive') {
        $id = (int)($_POST['id'] ?? 0); $batch = trim($_POST['batch'] ?? ''); $expiry = $_POST['expiry'] ?? '';
        if ($batch === '' || $expiry <= date('Y-m-d')) stop(400, 'Enter a batch number and a future expiry date.');
        // The status check stops the same order being received twice
        if (run("UPDATE purchases SET status='Received' WHERE purchase_id=? AND status='Pending'", 'i', $id)->affected_rows !== 1) stop(409, 'This order is already received.');
        $item = run('SELECT item_id, medicine_id, quantity, cost FROM purchase_items WHERE purchase_id=?', 'i', $id)->get_result()->fetch_assoc();
        run('INSERT INTO batches (medicine_id, batch_number, expiry_date, quantity, unit_cost) VALUES (?,?,?,?,?)', 'issid', $item['medicine_id'], $batch, $expiry, $item['quantity'], $item['cost']);
        run('UPDATE purchase_items SET batch_id=? WHERE item_id=?', 'ii', $db->insert_id, $item['item_id']);
    } else stop(400, 'Unknown action.');
    $db->commit();
    echo json_encode(['ok' => true]); exit;
}
$suppliers = $db->query('SELECT supplier_id id, name, contact, address, lead_days FROM suppliers ORDER BY name')->fetch_all(MYSQLI_ASSOC);
$orders = $db->query('SELECT p.purchase_id id, s.name supplier, m.name medicine, i.quantity, p.total, p.status, p.purchase_date date
    FROM purchases p JOIN suppliers s USING (supplier_id) JOIN purchase_items i USING (purchase_id) JOIN medicines m USING (medicine_id)
    ORDER BY p.purchase_id DESC')->fetch_all(MYSQLI_ASSOC);
echo json_encode(['suppliers' => $suppliers, 'orders' => $orders]);

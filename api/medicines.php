<?php
require 'auth.php';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!in_array($role, ['Admin', 'Inventory'])) stop(403, 'Your role cannot change medicines.');
    $id = (int)($_POST['id'] ?? 0);
    if (($_POST['action'] ?? '') === 'delete') {
        $q = $db->prepare('UPDATE medicines SET active = 0 WHERE medicine_id = ?');
        $q->bind_param('i', $id); $q->execute();
        echo json_encode(['ok' => true]); exit;
    }
    $name = trim($_POST['name'] ?? ''); $price = (float)($_POST['price'] ?? 0); $min = (int)($_POST['min'] ?? 0);
    $cat = $_POST['category'] ?? '';
    if ($name === '' || $price <= 0 || $min < 0) stop(400, 'Enter a name and a price above zero.');
    $q = $db->prepare('SELECT category_id FROM categories WHERE category_name = ?');
    $q->bind_param('s', $cat); $q->execute();
    $category = $q->get_result()->fetch_row()[0] ?? stop(400, 'Unknown category.');
    $db->begin_transaction();
    if ($id) {
        $q = $db->prepare('UPDATE medicines SET category_id=?, name=?, price=?, min_stock=? WHERE medicine_id=?');
        $q->bind_param('isdii', $category, $name, $price, $min, $id); $q->execute();
    } else {
        $stock = (int)($_POST['stock'] ?? 0); $expiry = $_POST['expiry'] ?? '';
        if ($stock < 0 || $expiry <= date('Y-m-d')) stop(400, 'Use a future expiry date.');
        $q = $db->prepare('INSERT INTO medicines (category_id, name, price, min_stock) VALUES (?,?,?,?)');
        $q->bind_param('isdi', $category, $name, $price, $min); $q->execute();
        $new = $db->insert_id; $batch = "B$new-1"; $cost = round($price * 0.7, 2);
        $q = $db->prepare('INSERT INTO batches (medicine_id, batch_number, expiry_date, quantity, unit_cost) VALUES (?,?,?,?,?)');
        $q->bind_param('issid', $new, $batch, $expiry, $stock, $cost); $q->execute();
    }
    $db->commit();
    echo json_encode(['ok' => true]); exit;
}
$rows = $db->query("SELECT m.medicine_id id, m.name, c.category_name cat, m.price, m.min_stock min, m.image img, (SELECT COALESCE(SUM(i.quantity), 0) / 14 FROM sale_items i JOIN sales s USING (sale_id) JOIN batches x USING (batch_id)
        WHERE x.medicine_id = m.medicine_id AND s.sale_date >= CURDATE() - INTERVAL 13 DAY) daily,
    COALESCE(SUM(IF(b.expiry_date > CURDATE(), b.quantity, 0)), 0) stock,
    DATEDIFF(MIN(IF(b.quantity > 0, b.expiry_date, NULL)), CURDATE()) days
    FROM medicines m JOIN categories c USING (category_id) LEFT JOIN batches b USING (medicine_id)
    WHERE m.active = 1 GROUP BY m.medicine_id ORDER BY m.medicine_id")->fetch_all(MYSQLI_ASSOC);
$totals = $db->query("SELECT COALESCE(SUM(IF(DATE(sale_date) = CURDATE(), total, 0)), 0) today, COALESCE(SUM(total), 0) month
    FROM sales WHERE sale_date >= DATE_FORMAT(CURDATE(), '%Y-%m-01')")->fetch_assoc();
echo json_encode(['medicines' => $rows, 'totals' => array_map('floatval', $totals)]);

<?php
session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Strict']);
require 'db.php';
function out($d, $code = 200) { http_response_code($code); header('Content-Type: application/json'); exit(json_encode($d)); }
$a = $_GET['action'] ?? '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && empty($_SERVER['HTTP_X_REQUESTED_WITH'])) out(['error'=>'Bad request'], 400);
if ($a === 'login') {
    $u = q('SELECT * FROM users WHERE username=?', $_POST['username'] ?? '')->fetch_assoc();
    if (!$u || !password_verify($_POST['password'] ?? '', $u['password'])) out(['error'=>'Wrong login'], 401);
    session_regenerate_id(true);
    $_SESSION['uid'] = $u['id'];
    out(['ok'=>true]);
}
if (empty($_SESSION['uid'])) out(['error'=>'Please log in'], 401);

$stock = "SELECT m.id, m.name, m.price, m.min_stock,
  COALESCE((SELECT SUM(qty) FROM batches WHERE medicine_id=m.id AND expiry>CURDATE()),0) stock,
  COALESCE((SELECT SUM(i.qty) FROM sale_items i JOIN batches b ON b.id=i.batch_id JOIN sales s ON s.id=i.sale_id
    WHERE b.medicine_id=m.id AND s.sold_at>=NOW()-INTERVAL 14 DAY),0) sold14
  FROM medicines m ORDER BY m.name";

if ($a === 'dashboard') {
    $meds = q($stock)->fetch_all(MYSQLI_ASSOC);
    foreach ($meds as &$m)   // DSS: cover 14 days of demand, never below minimum
        $m['reorder'] = max(0, max((int)$m['sold14'], (int)$m['min_stock']) - (int)$m['stock']);
    out(['medicines'=>$meds,
      'today'=>q('SELECT COALESCE(SUM(total),0) t FROM sales WHERE DATE(sold_at)=CURDATE()')->fetch_assoc()['t'],
      'expiring'=>q('SELECT m.name,b.batch_no,b.expiry,b.qty FROM batches b JOIN medicines m ON m.id=b.medicine_id WHERE b.qty>0 AND b.expiry<=CURDATE()+INTERVAL 90 DAY ORDER BY b.expiry')->fetch_all(MYSQLI_ASSOC)]);
}
if ($a === 'add_batch') {
    $qty = (int)$_POST['qty'];
    if ($qty < 1 || !$_POST['batch_no'] || $_POST['expiry'] <= date('Y-m-d')) out(['error'=>'Check quantity, batch and expiry'], 422);
    q('INSERT INTO batches(medicine_id,batch_no,expiry,qty) VALUES(?,?,?,?)', (int)$_POST['medicine_id'], $_POST['batch_no'], $_POST['expiry'], $qty);
    out(['ok'=>true]);
}
if ($a === 'sell') {   // TPS with FEFO: first expiry, first out
    $id = (int)$_POST['medicine_id']; $need = (int)$_POST['qty'];
    if ($need < 1) out(['error'=>'Invalid quantity'], 422);
    $db->begin_transaction();
    $m = q('SELECT price FROM medicines WHERE id=?', $id)->fetch_assoc();
    $rows = q('SELECT id,qty FROM batches WHERE medicine_id=? AND qty>0 AND expiry>CURDATE() ORDER BY expiry FOR UPDATE', $id)->fetch_all(MYSQLI_ASSOC);
    if (!$m || array_sum(array_column($rows,'qty')) < $need) { $db->rollback(); out(['error'=>'Not enough unexpired stock'], 422); }
    $total = $need * $m['price'];
    q('INSERT INTO sales(user_id,total) VALUES(?,?)', $_SESSION['uid'], $total);
    $sale = $db->insert_id;
    foreach ($rows as $b) {
        if (!$need) break;
        $take = min($need, $b['qty']);
        q('UPDATE batches SET qty=qty-? WHERE id=?', $take, $b['id']);
        q('INSERT INTO sale_items(sale_id,batch_id,qty,price) VALUES(?,?,?,?)', $sale, $b['id'], $take, $m['price']);
        $need -= $take;
    }
    $db->commit();
    out(['ok'=>true, 'sale'=>$sale, 'total'=>$total]);
}
if ($a === 'export_xml') {
    header('Content-Type: text/xml');
    header('Content-Disposition: attachment; filename="stock.xml"');
    $x = new SimpleXMLElement('<stock/>');
    foreach (q($stock) as $r) { $n = $x->addChild('medicine'); foreach (['name','price','stock'] as $k) $n->addChild($k, htmlspecialchars($r[$k])); }
    exit($x->asXML());
}
out(['error'=>'Unknown action'], 404);

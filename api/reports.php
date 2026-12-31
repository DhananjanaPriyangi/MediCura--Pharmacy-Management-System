<?php
require 'auth.php';
function rows($sql) { global $db; return $db->query($sql)->fetch_all(MYSQLI_ASSOC); }
$month = "s.sale_date >= DATE_FORMAT(CURDATE(), '%Y-%m-01')";
$join = 'sales s JOIN sale_items i USING (sale_id) JOIN batches b USING (batch_id) JOIN medicines m USING (medicine_id)';
$today = $db->query('SELECT CURDATE()')->fetch_row()[0];
$sold = array_column(rows('SELECT DATE(sale_date) d, SUM(total) t FROM sales WHERE sale_date >= CURDATE() - INTERVAL 6 DAY GROUP BY d'), 't', 'd');
$days = [];
for ($n = 6; $n >= 0; $n--) {
    $d = date('Y-m-d', strtotime("$today -$n day"));
    $days[] = ['date' => $d, 'label' => date('D', strtotime($d)), 'total' => (float)($sold[$d] ?? 0)];
}
$data = [
    'days' => $days,
    'top' => rows("SELECT m.name, SUM(i.quantity) units, SUM(i.quantity * i.unit_price) amount FROM $join WHERE $month GROUP BY m.medicine_id ORDER BY units DESC LIMIT 5"),
    'recent' => rows('SELECT sale_id sale, total, sale_date date FROM sales ORDER BY sale_id DESC LIMIT 5'),
];
if ($role === 'Admin') {
    $data['summary'] = $db->query("SELECT COALESCE(SUM(i.quantity * i.unit_price), 0) sales, COALESCE(SUM(i.quantity * (i.unit_price - b.unit_cost)), 0) profit,
        COUNT(DISTINCT s.sale_id) bills, COALESCE(SUM(i.quantity), 0) units FROM $join WHERE $month")->fetch_assoc();
    $data['categories'] = rows("SELECT c.category_name name, SUM(i.quantity * i.unit_price) amount FROM $join JOIN categories c USING (category_id) WHERE $month GROUP BY c.category_id ORDER BY amount DESC");
}
if (($_GET['format'] ?? '') !== 'xml') { echo json_encode($data); exit; }
if ($role !== 'Admin') stop(403, 'Only the admin can export reports.');
$x = fn($v) => htmlspecialchars((string)$v, ENT_XML1 | ENT_QUOTES);
header('Content-Type: application/xml; charset=utf-8');
header("Content-Disposition: attachment; filename=\"medicura-report-$today.xml\"");
echo '<?xml version="1.0" encoding="UTF-8"?>', "\n<report pharmacy=\"MediCura\" date=\"$today\">\n";
echo '  <summary>';
foreach ($data['summary'] as $k => $v) echo "<$k>{$x($v)}</$k>";
echo "</summary>\n  <dailySales>\n";
foreach ($days as $d) echo "    <day date=\"{$d['date']}\" total=\"{$d['total']}\"/>\n";
echo "  </dailySales>\n  <topMedicines>\n";
foreach ($data['top'] as $t) echo "    <medicine units=\"{$x($t['units'])}\" amount=\"{$x($t['amount'])}\">{$x($t['name'])}</medicine>\n";
echo "  </topMedicines>\n</report>\n";

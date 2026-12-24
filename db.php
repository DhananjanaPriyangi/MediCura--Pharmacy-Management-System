<?php
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
$db = new mysqli('localhost', 'root', '');   // XAMPP defaults
$db->query('CREATE DATABASE IF NOT EXISTS medicura');
$db->select_db('medicura');
function q($sql, ...$p) {                     // prepared statement helper
    global $db;
    $s = $db->prepare($sql);
    $s->execute($p);
    return $s->get_result();
}

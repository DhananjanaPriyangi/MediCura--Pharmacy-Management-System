<?php
session_name('MEDICURA');
session_start();
$db = new mysqli('localhost', 'root', '', 'medicura');
$db->set_charset('utf8mb4');

<?php
require 'config.php';
if (!isset($_SESSION['user'])) { header('Location: index.php'); exit; }
$user = $_SESSION['user'];
$all = ['dashboard'=>'Dashboard','medicines'=>'Medicines','sales'=>'Sales','customers'=>'Customers','inventory'=>'Inventory','expiry'=>'Expiry Alerts','purchasing'=>'Purchasing','reports'=>'Reports','intelligence'=>'Intelligence'];
$allow = ['Admin'=>array_keys($all), 'Pharmacist'=>['dashboard','medicines','inventory','expiry','customers'],
  'Cashier'=>['dashboard','sales','customers'], 'Inventory'=>['dashboard','medicines','inventory','expiry','purchasing']];
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="assets/favicon.png?v=1" type="image/png">
<title>MediCura</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
<link href="assets/style.css?v=4" rel="stylesheet">
</head>
<body class="app" data-role="<?= $user['role'] ?>">
<nav class="side">
  <div class="brand"><img src="assets/logo.png?v=2" alt="MediCura"></div>
  <?php foreach ($allow[$user['role']] as $k): ?><a href="#<?= $k ?>"><?= $all[$k] ?></a><?php endforeach; ?>
  <a href="logout.php">Logout</a>
</nav>
<main>
  <header class="top"><input id="search" class="form-control" type="search" placeholder="Search medicines..." aria-label="Search medicines">
    <span class="who"><b><?= htmlspecialchars(substr($user['name'],0,1)) ?></b><?= htmlspecialchars($user['name']) ?> · <?= $user['role'] ?></span></header>
  <div class="banner"><div><small id="today"></small><h1 id="title"></h1><p>Smarter Pharmacy. Better Healthcare.</p></div></div>
  <p class="demo">Medicines, stock, sales, purchasing and customers are saved in MySQL. Charts and reports are still sample figures.</p>
  <div id="view"></div>
</main>
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="assets/app.js?v=7"></script>
</body>
</html>

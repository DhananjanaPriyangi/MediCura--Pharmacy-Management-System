<?php
require 'config.php';
if (isset($_SESSION['user'])) { header('Location: dashboard.php'); exit; }
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="assets/favicon.png?v=1" type="image/png">
<title>MediCura | Log in</title>
<link href="assets/login.css?v=5" rel="stylesheet">
</head>
<body>
<main>
  <section class="hero">
    <img class="logo" src="assets/logo.png?v=2" alt="MediCura. Smarter Care. Smarter Management.">
    <h2>Advanced Pharmacy<br>Management System</h2>
    <p>Manage • Track • Optimize</p>
    <ul>
      <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 20a4.200 4.200 0 01-6-6l8-8a4.200 4.200 0 016 6zM8 10l6 6"/></svg>Efficient<br>Inventory</li>
      <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-5M12 20V10M19 20V5"/></svg>Smart<br>Analytics</li>
      <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v8M8 12h8"/></svg>Better<br>Healthcare</li>
    </ul>
  </section>
  <form id="loginForm">
    <div class="badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/></svg></div>
    <h1>Welcome Back!</h1>
    <p class="tag">Sign in to access your MediCura account</p>
    <div class="field"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c1-4 4-6 8-6s7 2 8 6"/></svg><input id="email" name="email" type="email" placeholder="Email" aria-label="Email" autocomplete="username" required></div>
    <div class="field"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/></svg><input id="password" name="password" type="password" placeholder="Password" aria-label="Password" autocomplete="current-password" required>
      <button type="button" id="toggle" aria-label="Show password"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z"/></svg></button></div>
    <div class="row"><label><input type="checkbox" id="remember"> Remember me</label><button type="button" class="link" data-msg="Ask your admin to reset your password.">Forgot password?</button></div>
    <div id="error" role="alert"></div>
    <button class="go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4h9v16h-9M3 12h11M10 8l4 4-4 4"/></svg>Login</button>
    <p class="foot">Don’t have an account? <button type="button" class="link" data-msg="Please ask your admin to create an account for you.">Contact Admin</button></p>
  </form>
</main>
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script>
try { const saved = localStorage.getItem('medicuraEmail'); if (saved) { $('#email').val(saved); $('#remember').prop('checked', true); } } catch (e) {}
$('.link').on('click', function () { $('#error').text($(this).data('msg')); });
$('#loginForm').on('submit', () => { try { $('#remember').prop('checked') ? localStorage.setItem('medicuraEmail', $('#email').val()) : localStorage.removeItem('medicuraEmail'); } catch (e) {} });
$('#toggle').on('click', function () {
  const hidden = $('#password').attr('type') === 'password';
  $('#password').attr('type', hidden ? 'text' : 'password');
  $(this).attr('aria-label', hidden ? 'Hide password' : 'Show password');
});
$('#loginForm').on('submit', function (e) {
  e.preventDefault();
  $('#error').text('');
  $.post('api/login.php', $(this).serialize(), null, 'json')
    .done(r => r.ok ? location.href = 'dashboard.php' : ($('#error').text(r.message), $('#loginForm').removeClass('shake').width(), $('#loginForm').addClass('shake')))
    .fail(() => $('#error').text('Cannot reach the server. Check Apache and MySQL.'));
});
</script>
</body>
</html>

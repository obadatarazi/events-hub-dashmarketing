<?php
// Shared setup for the Dash HUB form: secure session cookie scoped to /events.
if (session_status() !== PHP_SESSION_ACTIVE) {
  session_name('dashhub_sid');
  session_set_cookie_params(['lifetime' => 0, 'path' => '/events/', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
  session_start();
}
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function dh_out($ok, $msg, $extra = [], $code = 200) { http_response_code($code); echo json_encode(['ok' => $ok, 'message' => $msg] + $extra); exit; }
function dh_new_challenge() {
  $_SESSION['csrf'] = bin2hex(random_bytes(32));
  $a = random_int(2, 9); $b = random_int(1, 9);
  if (random_int(0, 1) && $a > $b) { $_SESSION['cap'] = $a - $b; $q = "$a − $b"; } else { $_SESSION['cap'] = $a + $b; $q = "$a + $b"; }
  $_SESSION['issued'] = time();
  return ['token' => $_SESSION['csrf'], 'question' => "What is $q?"];
}

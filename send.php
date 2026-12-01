<?php
// Email sending is switched off for now; the form goes to WhatsApp.
http_response_code(403);
header("Content-Type: application/json");
echo json_encode(["ok" => false, "message" => "Disabled"]);

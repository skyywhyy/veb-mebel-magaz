<?php
require_once 'functions.php';
session_start();

$response = [
    'is_logged_in' => false,
    'user'         => null,
    'visits'       => 0,
    'server_timestamp' => time()
];

if (isset($_SESSION['user_id'])) {
    $db = getDB();
    $userId = $_SESSION['user_id'];

    foreach ($db['users'] as $user) {
        if ($user['id'] == $userId) {
            $response['is_logged_in'] = true;
            $response['user'] = $user['login'];
            $response['visits'] = $user['visits'] ?? 0;
            break;
        }
    }
}

header('Content-Type: application/json');
echo json_encode($response);
?>
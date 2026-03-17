<?php
require_once 'functions.php';
session_start();

if (!isset($_SESSION['user_id'])) {
    sendResponse('error', 'Вы не авторизованы');
}

$userId = $_SESSION['user_id'];
$db = getDB();
$currentUser = null;

foreach ($db['users'] as $user) {
    if ($user['id'] == $userId) {
        $currentUser = $user;
        break;
    }
}

if ($currentUser) {
    unset($currentUser['password']);
    sendResponse('ok', 'Данные получены', $currentUser);
} else {
    sendResponse('error', 'Пользователь не найден');
}
?>
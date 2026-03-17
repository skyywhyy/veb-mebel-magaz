<?php
require_once 'functions.php';
session_start();

if (!isset($_SESSION['user_id'])) {
    sendResponse('error', 'Вы не авторизованы');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 'Метод должен быть POST');
}

$ticketId = (int)($_POST['ticket_id'] ?? 0);
$userId   = $_SESSION['user_id'];

if (!$ticketId) {
    sendResponse('error', 'Неверный ID заявки');
}

$db = getDB();
$tickets = $db['tickets'] ?? [];

$foundIndex = -1;

foreach ($tickets as $index => $ticket) {
    if ($ticket['id'] === $ticketId && $ticket['user_id'] === $userId) {
        $foundIndex = $index;
        break;
    }
}

if ($foundIndex !== -1) {
    array_splice($db['tickets'], $foundIndex, 1);

    $db['tickets'] = array_values($db['tickets']);

    saveDB($db);
    sendResponse('ok', 'Заявка удалена');
} else {
    sendResponse('error', 'Заявка не найдена или у вас нет прав');
}
?>
<?php
require_once 'functions.php';
session_start();

if (!isset($_SESSION['user_id'])) {
    sendResponse('error', 'Вы не авторизованы');
}

$userId = $_SESSION['user_id'];
$db = getDB();

if (!isset($db['tickets']) || empty($db['tickets'])) {
    sendResponse('ok', 'Заявок нет', []);
}

$userTickets = [];

foreach ($db['tickets'] as $ticket) {
    if ($ticket['user_id'] == $userId) {
        $userTickets[] = $ticket;
    }
}

usort($userTickets, function($a, $b) {
    return $b['id'] - $a['id'];
});

sendResponse('ok', 'Заявки получены', $userTickets);
?>
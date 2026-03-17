<?php
require_once 'functions.php';
session_start();
if (!isset($_SESSION['user_id'])) {
    sendResponse('error', 'Вы не авторизованы. Пожалуйста, войдите в систему.');
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 'Разрешен только метод POST');
}

$ticketId = $_POST['ticket_id'] ?? null;
$isUpdateMode = !empty($ticketId);

$furnitureType = $_POST['furniture_type'] ?? '';
$material      = $_POST['material'] ?? '';
$quantity      = $_POST['quantity'] ?? '';
$deliveryDate  = $_POST['delivery_date'] ?? '';
$rawComments   = $_POST['comments'] ?? '';

$comments = trim($rawComments) === '' ? '–' : $rawComments;

$errors = [];

if (!is_numeric($quantity) || (int)$quantity <= 0) {
    $errors[] = 'Количество должно быть положительным числом';
}

if (empty($deliveryDate) || strtotime($deliveryDate) < strtotime(date('Y-m-d'))) {
    $errors[] = 'Некорректная дата доставки (нельзя заказать в прошлое)';
}

if (empty($furnitureType) || empty($material)) {
    $errors[] = 'Пожалуйста, выберите тип мебели и материал';
}

if (!empty($errors)) {
    sendResponse('error', implode(', ', $errors));
}

$db = getDB();
if (!isset($db['tickets'])) {
    $db['tickets'] = [];
}

foreach ($db['tickets'] as $ticket) {
    if ($isUpdateMode && $ticket['id'] == $ticketId) {
        continue;
    }

    if (
        $ticket['user_id'] == $_SESSION['user_id'] &&
        $ticket['furniture_type'] === $furnitureType &&
        $ticket['material'] === $material &&
        $ticket['delivery_date'] === $deliveryDate
    ) {
        sendResponse('error', 'У вас уже есть такая заявка на эту дату!');
    }
}

if ($isUpdateMode) {
    $found = false;

    foreach ($db['tickets'] as &$ticket) {
        if ($ticket['id'] == $ticketId) {

            if ($ticket['user_id'] != $_SESSION['user_id']) {
                sendResponse('error', 'Ошибка доступа: это не ваша заявка.');
            }

            $ticket['furniture_type'] = $furnitureType;
            $ticket['material']       = $material;
            $ticket['quantity']       = (int)$quantity;
            $ticket['delivery_date']  = $deliveryDate;
            $ticket['comments']       = htmlspecialchars($comments);


            $found = true;
            break;
        }
    }
    unset($ticket);

    if ($found) {
        saveDB($db);
        sendResponse('ok', 'Заявка успешно обновлена!', ['redirect' => 'main.html']);
    } else {
        sendResponse('error', 'Заявка с таким ID не найдена.');
    }

} else {
    $newTicket = [
        'id'             => count($db['tickets']) + 1,
        'user_id'        => $_SESSION['user_id'],
        'furniture_type' => $furnitureType,
        'material'       => $material,
        'quantity'       => (int)$quantity,
        'delivery_date'  => $deliveryDate,
        'comments'       => htmlspecialchars($comments),
        'created_at'     => date('Y-m-d H:i:s')
    ];

    $db['tickets'][] = $newTicket;
    saveDB($db);

    sendResponse('ok', 'Заказ успешно оформлен!', ['redirect' => 'main.html']);
}
?>
<?php
const DB_FILE = './data/db.json';

function getDB() {
    if (!file_exists(DB_FILE)) return ['users' => [], 'tickets' => []];
    $content = file_get_contents(DB_FILE);
    return json_decode($content, true) ?? ['users' => [], 'tickets' => []];
}

function saveDB($data) {
    file_put_contents(DB_FILE, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

function sendResponse($status, $message, $payload = []) {
    header('Content-Type: application/json');
    echo json_encode(['status' => $status, 'message' => $message, 'payload' => $payload]);
    exit;
}

function requireAuth() {
    if (!isset($_SESSION['user_id'])) {
        sendResponse('error', 'Вы не авторизованы', ['redirect' => '../index.html']);
    }
    return $_SESSION['user_id'];
}

/**
 * Универсальное получение данных
 */
function getInputData() {
    $method = $_SERVER['REQUEST_METHOD'];

    if ($method === 'POST') {
        return $_POST;
    }
    if ($method === 'PUT') {
        $rawInput = file_get_contents("php://input");
        $data = json_decode($rawInput, true);

        if (!$data) {
            parse_str($rawInput, $data);
        }
        return $data;
    }
    return [];
}
?>
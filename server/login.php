<?php
require_once 'functions.php';

session_start();

$login = $_POST['username'] ?? '';
$pass  = $_POST['password'] ?? '';

$db = getDB();
$foundUser = null;

foreach ($db['users'] as &$user) {
    if ($user['login'] === $login && $user['password'] === $pass) {

        if (!isset($user['visits'])) {
            $user['visits'] = 0;
        }
        $user['visits']++;

        $foundUser = $user;
        break;
    }
}
unset($user);

if ($foundUser) {
    saveDB($db);
    $_SESSION['user_id'] = $foundUser['id'];
    $_SESSION['user_login'] = $foundUser['login'];
    sendResponse('ok', 'Вход выполнен', ['redirect' => 'pages/main.html']);
}
elseif ($foundUser ===null){
    sendResponse('error', 'Пользователя не существует');
}
else {
    sendResponse('error', 'Неверный логин или пароль');
}
?>
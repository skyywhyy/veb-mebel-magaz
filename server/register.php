<?php
require_once 'functions.php';
session_start();

$isUpdateMode = isset($_SESSION['user_id']);
$currentUserId = $isUpdateMode ? $_SESSION['user_id'] : null;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse('error', 'Разрешен только метод POST');
}

$login  = trim($_POST['username'] ?? '');
$email  = trim($_POST['email'] ?? '');
$pass   = trim($_POST['password'] ?? '');
$gender = $_POST['gender'] ?? '';

$bdate  = !empty($_POST['birthdate']) ? $_POST['birthdate'] : ($_POST['date'] ?? '');

$errors = [];

if (mb_strlen($login) < 2) {
    $errors[] = 'Имя пользователя слишком короткое (минимум 2 символа)';
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Некорректный формат E-mail';
}

if (empty($bdate)) {
    $errors[] = 'Укажите дату рождения';
} elseif (strtotime($bdate) > time()) {
    $errors[] = 'Дата рождения не может быть в будущем';
} elseif (strtotime($bdate) < strtotime('1900-01-01')){
    $errors[] = 'Дата рождения должна быть больше 1 января 1900 года';
}
if (empty($gender)){
    $errors[] = 'Укажите ваш пол';
}

if ($isUpdateMode) {
    if (!empty($pass) && strlen($pass) < 6) {
        $errors[] = 'Новый пароль слишком короткий (минимум 6 символов)';
    }
} else {
    if (empty($pass)) {
        $errors[] = 'Пароль обязателен для регистрации';
    } elseif (strlen($pass) < 6) {
        $errors[] = 'Пароль должен быть не менее 6 символов';
    }
}

if (!empty($errors)) {
    sendResponse('error', implode(', ', $errors));
}

$db = getDB();

foreach ($db['users'] as $user) {
    if ($isUpdateMode && $user['id'] == $currentUserId) {
        continue;
    }

    if ($user['email'] === $email) {
        sendResponse('error', 'Такой E-mail уже занят');
    }
    if ($user['login'] === $login) {
        sendResponse('error', 'Такой логин уже занят');
    }
}

if ($isUpdateMode) {
    $found = false;
    foreach ($db['users'] as &$user) {
        if ($user['id'] == $currentUserId) {
            $user['login']  = $login;
            $user['email']  = $email;
            $user['gender'] = $gender;
            $user['bdate']  = $bdate;

            if (!empty($pass)) {
                $user['password'] = $pass;
            }

            $_SESSION['user_login'] = $login;

            $found = true;
            break;
        }
    }
    unset($user);

    if ($found) {
        saveDB($db);
        sendResponse('ok', 'Профиль обновлен', ['redirect' => 'main.html']);
    } else {
        sendResponse('error', 'Пользователь не найден');
    }

} else {
    $newUser = [
        'id'       => count($db['users']) + 1,
        'login'    => $login,
        'password' => $pass,
        'email'    => $email,
        'gender'   => $gender,
        'bdate'    => $bdate,
        'visits'   => 0
    ];

    $db['users'][] = $newUser;
    saveDB($db);

    $_SESSION['user_id'] = $newUser['id'];
    $_SESSION['user_login'] = $newUser['login'];

    sendResponse('ok', 'Регистрация успешна!', ['redirect' => 'main.html']);
}
?>
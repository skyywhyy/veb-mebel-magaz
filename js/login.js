import { builder } from "./utils/formbuilder.js";
import { initFormPage } from "./utils/pageUtils.js";

/**
 * Создает форму логина, используя formbuilder, и вставляет её в DOM.
 * @returns {jQuery} Созданный элемент формы (jQuery объект).
 */
function displayLoginForm() {
    const $loginForm = builder()
        .setAction("server/login.php")
        .setMethod("POST")
        .addInput("text", "username", "Имя пользователя", [], true)
        .addInput("password", "password", "Введите пароль", [], true)
        .addButton("button", "register", "Зарегистрироваться", "Еще нет аккаунта?")
        .addButton("submit", "login", "Войти")
        .errorDiv()
        .build();

    $('#form-container').append($loginForm);

    return $loginForm;
}


initFormPage({
    buildFormFn: displayLoginForm,
    onReady: ($form) => {
        const $regBtn = $form.find('.button-wrapper-register button');

        if ($regBtn.length) {
            $regBtn.on('click', (e) => {
                e.preventDefault();
                window.location.href = './pages/reg.html';
            });
        }
    }
});
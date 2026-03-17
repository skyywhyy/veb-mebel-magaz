import {initFormPage} from "./utils/pageUtils.js";
import {builder, validateForm} from "./utils/formbuilder.js";



const genders = ["male", "female"];


const fruits = [
    'яблочко',
    'банан',
    'тыква',
    'дыня',
];

/**
 * Создает форму регистрации и вставляет её в DOM.
 * @returns {jQuery} jQuery объект формы.
 */
function displayRegisterForm() {
    const $registerForm = builder()
        .setAction("../server/register.php")
        .setMethod("POST")
        .addInput("text", "username", "Имя пользователя", [], true)
        .addInput("password", "password", "Введите пароль", [], true)
        .addInput("email", "email", "Почта", [], true)
        .addInput("radio", "gender", "Пол", genders, true)
        .addInput("date", "date", "Дата рождения", [], true)
        .addInput("select", "fruit", "Выберите лучший фрукт", fruits, true)
        .addButton("button", "login", "Войти", "Уже есть аккаунт?")
        .addButton("submit", "register", "Зарегистрироваться")
        .errorDiv()
        .build();

    $('#form-container').append($registerForm);
    return $registerForm;
}

/**
 * Инициализация страницы регистрации.
 */
initFormPage({
    buildFormFn: displayRegisterForm,
    validateFn: (form, errorDiv) => validateForm(form, errorDiv),

    onReady: ($form) => {
        const $loginBtn = $form.find('.button-wrapper-login button');

        if ($loginBtn.length) {
            $loginBtn.on('click', (e) => {
                e.preventDefault();
                window.location.href = '../index.html';
            });
        }
    }
});
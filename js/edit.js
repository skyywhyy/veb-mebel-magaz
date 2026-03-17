import {builder, validateForm} from "./utils/formbuilder.js";
import {initFormPage} from "./utils/pageUtils.js";

const genders = ["male", "female"];

/**
 * Создает форму редактирования профиля и вставляет её в DOM.
 * @returns {jQuery} jQuery объект формы.
 */
function displayEditForm() {
    const $form = builder()
        .setAction("../server/register.php")
        .setMethod("POST")
        .addInput("text", "username", "Имя пользователя", [], true)
        .addInput("email", "email", "E-mail", [], true)
        .addInput("password", "password", "Новый пароль (оставьте пустым, если не меняете)", [], false)
        .addInput("radio", "gender", "Пол", genders, true)
        .addInput("date", "birthdate", "Дата рождения", [], true)
        .addButton("submit", "save", "Сохранить изменения")
        .errorDiv()
        .build();

    $('#form-container').append($form);

    return $form;
}

/**
 * Загружает данные пользователя с сервера и заполняет форму.
 * @param {jQuery} $form - Форма, которую нужно заполнить.
 */
function loadUserData($form) {
    $.ajax({
        url: '../server/get_profile.php',
        type: 'GET',
        dataType: 'json',
        success: function(response) {
            if (response.status === 'ok') {
                const user = response.payload;

                $form.find('[name="username"]').val(user.login);
                $form.find('[name="email"]').val(user.email);
                $form.find('[name="birthdate"]').val(user.bdate);

                if (user.gender) {
                    $form.find(`[name="gender"][value="${user.gender}"]`).prop('checked', true);
                }

            } else {
                alert("Ошибка загрузки данных: " + response.message);
            }
        },
        error: function() {
            console.error("Не удалось загрузить профиль");
        }
    });
}

initFormPage({
    buildFormFn: displayEditForm,
    validateFn: (form, errorDiv) => validateForm(form, errorDiv, true),
    onReady: ($form) => {
        loadUserData($form);
    }
});
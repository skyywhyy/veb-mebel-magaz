/**
 * Создает обертку с инпутом определенного типа.
 *
 * @param {string} type - Тип инпута (text, password, textarea, radio, select, date и т.д.).
 * @param {string} name - Имя поля (name attribute).
 * @param {string} placeholder - Текст лейбла и плейсхолдера.
 * @param {string[]} [options=[]] - Массив опций (для select или radio).
 * @param {boolean} [required=false] - Обязательно ли поле.
 * @returns {jQuery} jQuery объект, содержащий div с лейблом и инпутом.
 */
function createInput(type, name, placeholder, options = [], required = false) {
    const $inputWrapper = $("<div>").addClass("input-wrapper");
    const $label = $("<label>").html(placeholder + ': ');

    $inputWrapper.append($label);

    let $input;

    switch (type) {
        case "textarea":
            $input = $("<textarea>")
                .attr("name", name)
                .attr("placeholder", placeholder)
                .addClass("input-field");
            break;

        case "radio":
            $input = $("<div>").addClass("radio-group");
            $.each(options, function(index, option) {
                const $radioLabel = $("<label>");
                const $radioInput = $("<input>")
                    .attr("type", "radio")
                    .attr("name", name)
                    .val(option);

                $radioLabel.append($radioInput).append(` ${option} `);
                $input.append($radioLabel);
            });
            break;

        case "select":
            $input = $("<select>").addClass("input-field").attr("name", name);
            $.each(options, function(index, option) {
                $input.append($("<option>").val(option).text(option));
            });
            break;

        default:
            $input = $("<input>")
                .attr("type", type)
                .attr("name", name)
                .attr("placeholder", placeholder)
                .addClass("input-field");

            if (type === 'date') {
                $input.attr("max", '9999-12-31');
            }
            break;
    }

    if (required) {
        if (type === "radio") {
            $input.find('input').prop("required", true);
        } else {
            $input.prop("required", true);
        }
    }

    $inputWrapper.append($input);
    return $inputWrapper;
}

/**
 * Создает обертку с кнопкой.
 *
 * @param {string} type - Тип кнопки (submit, button, reset).
 * @param {string} name - Имя (используется для класса обертки).
 * @param {string} placeholder - Текст на кнопке.
 * @param {string} [text=''] - Дополнительный текст (лейбл) перед кнопкой.
 * @returns {jQuery} jQuery объект кнопки.
 */
function createButton(type, name, placeholder, text = '') {
    const $buttonWrapper = $("<div>").addClass("button-wrapper-" + name.toLowerCase());

    if (text) {
        $buttonWrapper.append($("<label>").html(text));
    }

    const $button = $("<button>")
        .attr("type", type)
        .text(placeholder)
        .addClass("form-button");

    $buttonWrapper.append($button);
    return $buttonWrapper;
}

/**
 * Собирает форму из массива элементов.
 *
 * @param {Object} config - Конфигурация формы.
 * @param {string} config.action - URL для отправки.
 * @param {string} config.method - Метод отправки (POST/GET).
 * @param {jQuery[]} config.elements - Массив jQuery элементов формы.
 * @returns {jQuery} Готовый jQuery объект формы.
 */
function createForm({ action, method, elements }) {
    const $form = $("<form>")
        .attr("action", action)
        .attr("method", method)
        .addClass("form");

    $.each(elements, function(index, $element) {
        $form.append($element);
    });

    return $form;
}

/**
 * Паттерн Builder для создания форм.
 * @returns {Object} Объект с методами для настройки и построения формы.
 */
function builder() {
    let formConfig = {
        action: "",
        method: "GET",
        elements: [],
    };

    return {
        setAction(action) {
            formConfig.action = action;
            return this;
        },
        setMethod(method) {
            formConfig.method = method;
            return this;
        },
        addInput(type, name, placeholder, options = [], required = false) {
            const $input = createInput(type, name, placeholder, options, required);
            formConfig.elements.push($input);
            return this;
        },
        addButton(type, name, placeholder, text = "") {
            const $button = createButton(type, name, placeholder, text);
            formConfig.elements.push($button);
            return this;
        },
        errorDiv() {
            const $errorDiv = $("<div>").addClass("error-div");
            formConfig.elements.push($errorDiv);
            return this;
        },
        build() {
            return createForm(formConfig);
        }
    };
}

/**
 * Обрабатывает отправку формы через AJAX.
 *
 * @param {HTMLFormElement|jQuery} formElement - Элемент формы.
 * @param {HTMLElement|jQuery} errorBox - Элемент для вывода ошибок.
 * @param onSuccess -(опционально) передача коллбека который сработает при успехе
 */
function handleFormSubmit(formElement, errorBox, onSuccess = null) {
    const $form = $(formElement);
    const $errorBox = $(errorBox);

    const nativeForm = $form[0];
    let formData = new FormData(nativeForm);
    const currentId = $form.data('current-ticket-id');
    if (currentId) {
        formData.append('ticket_id', currentId);
    }
    let url = $form.attr('action');

    $.ajax({
        url: url,
        type: 'POST',
        data: formData,
        dataType: 'json',
        processData: false,
        contentType: false,

        success: function(response) {
            if (response.status === 'ok') {
                if (onSuccess) onSuccess(response);
                if (response.payload && response.payload.redirect) {
                    window.location.href = response.payload.redirect;
                } else {
                    $errorBox.css('color', 'green').text(response.message).show();
                    nativeForm.reset();
                }
            } else {
                $errorBox.css('color', 'red').text(response.message).show();
            }
        },

        error: function(xhr, status, error) {
            console.error("Ошибка AJAX:", error);
            $errorBox.css('color', 'red').text("Ошибка соединения с сервером").show();
        }
    });
}

/**
 * Валидация формы (специфичная для регистрации/логина).
 *
 * @param {HTMLFormElement|jQuery} form - Элемент формы.
 * @param {HTMLElement|jQuery} errorDiv - Элемент для вывода ошибок.
 * @param {boolean} [isUpdateMode=false] - Режим обновления (пароль не обязателен).
 * @returns {boolean} Результат валидации (true - успешно).
 */
function validateForm(form, errorDiv, isUpdateMode = false) {
    const $form = $(form);
    const $errorDiv = $(errorDiv);

    const username = $form.find('input[name="username"]').val().trim();
    const password = $form.find('input[name="password"]').val().trim();

    const russianRegex = /^[а-яА-ЯёЁ\s-]+$/;

    // Проверка имени (если поле существует)
    if ($form.find('input[name="username"]').length && !russianRegex.test(username)) {
        $errorDiv.css('color', 'red').text("Имя только русскими буквами!").show();
        return false;
    }

    if (isUpdateMode && password === "") {
        $errorDiv.hide();
        return true;
    }
    if ($form.find('input[name="password"]').length) {
        if (password.length < 6) {
            $errorDiv.css('color', 'red').text("Пароль слишком короткий (минимум 6)!").show();
            return false;
        }
        const hasNumber = /\d/;
        if (!hasNumber.test(password)) {
            $errorDiv.css('color', 'red').text("Добавьте в пароль хотя бы одну цифру!").show();
            return false;
        }
    }

    $errorDiv.hide();
    return true;
}

export { builder, handleFormSubmit, validateForm };
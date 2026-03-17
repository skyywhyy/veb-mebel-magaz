import {checkSession} from "./session.js";
import {builder, handleFormSubmit} from "./formbuilder.js";

/**
 * Универсальный инициализатор страницы с формой
 * @param {Object} config
 * @param {Function} config.buildFormFn - Функция, которая создает и возвращает форму
 * @param {Function} [config.validateFn] - (Опционально) Функция валидации перед отправкой
 * @param {Function} [config.onReady] - (Опционально) Доп. логика после рендера (навешивание кнопок, загрузка данных)
 */
function initFormPage({ buildFormFn, validateFn = null, onReady = null }) {
    document.addEventListener('DOMContentLoaded', () => {
        checkSession()
        const form = buildFormFn();
        const errorDiv = $(form).find('.error-div');
        $(form).on('submit', function(e) {
            e.preventDefault();
            if (validateFn) {
                const isValid = validateFn(this, errorDiv);
                if (!isValid) return;
            }
            handleFormSubmit(this, errorDiv);
        });
        if (onReady) {
            onReady(form);
        }
    });
}

/**
 * Заполняет форму данными из объекта
 * @param {HTMLFormElement} form - Элемент формы
 * @param {Object} data - Объект с данными (ключи должны совпадать с name инпутов)
 */
function fillFormData(form, data) {
    form.reset();
    for (const [key, value] of Object.entries(data)) {
        const input = $(form).find(`[name="${key}"]`);

        if (input.length) {
            const type = input.attr('type') || input.prop('tagName').toLowerCase();

            if (type === 'radio') {
                $(form).find(`input[name="${key}"][value="${value}"]`).prop('checked', true);
            } else {
                input.val(value);
            }
        }
    }

    if (data.id) {
        $(form).find('[name="ticket_id"]').val(data.id);
    }
}

const furnitureTypes = [
    "Угловой диван",
    "Кровать King Size",
    "Офисное кресло",
    "Кухонный стол",
    "Шкаф-купе"
];

const materials = [
    "Ткань",
    "Натуральная кожа",
    "Эко-кожа",
    "Велюр"
];

/**
 * Создает форму заказа, используя formbuilder, и вставляет её в DOM.
 * * @param {idContainer} id контейнера, в который будет помещена форма
 * * @returns {HTMLFormElement} Созданный элемент формы.
 */
function displayOrderForm(idContainer = '#form-container') {
    const orderForm = builder()
        .setAction("../server/add_ticket.php")
        .setMethod("POST")
        .addInput("select", "furniture_type", "Выберите тип мебели", furnitureTypes)
        .addInput("radio", "material", "Материал обивки", materials)
        .addInput("number", "quantity", "Количество (шт.)")
        .addInput("date", "delivery_date", "Желаемая дата доставки")
        .addInput("textarea", "comments", "Комментарий (цвет, точные размеры)")
        .addButton("submit", "submit_order", (idContainer==='#form-container')?"Оформить заказ" : "Сохранить изменения")
        .errorDiv()
        .build();

    $(idContainer).append(orderForm);
    return orderForm;
}


export {initFormPage, displayOrderForm, fillFormData};
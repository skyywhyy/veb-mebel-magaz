import {displayOrderForm, initFormPage} from "./utils/pageUtils.js";
import {logout} from "./utils/session.js";

const logoutBtn = $("#butt");
const backBtn = $("#back-btn");

$(logoutBtn).on("click", logout);
$(backBtn).on("click", () => {
    if (!confirm('Вы точно хотите отменить создание заявки? Введенный текст не будет сохранен')) {
        return;
    }
    window.location.href = "main.html";
});

initFormPage({
    buildFormFn: displayOrderForm,
})
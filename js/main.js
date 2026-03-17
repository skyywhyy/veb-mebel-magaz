import {checkSession, logout} from "./utils/session.js";
import {displayOrderForm, fillFormData} from "./utils/pageUtils.js";
import {handleFormSubmit} from "./utils/formbuilder.js";

const button = $("#butt");
const accButt = $('#accButt');
const ticketButt = $('#ticket-button');
let ticketsMap = {}

/**
 * Перенаправляет пользователя на страницу профиля.
 */
function gotoAcc() {
    window.location.href = "../pages/profile.html";
}

/**
 * Перенаправляет пользователя на страницу создания заявки.
 */
function gotoTicket() {
    window.location.href = "../pages/add_ticket.html";
}

/**
 * Генерирует таблицу на основе полученных данных и вставляет её в DOM.
 *
 * @param {Array<Object>} tickets - Массив объектов заявок.
 */
function renderTable(tickets) {
    const $container = $('#tickets-container');
    $container.empty();

    if (!tickets || tickets.length === 0) {
        const $dummy = $('<span>').text('Здесь будут ваши заявки..');
        $container.append($dummy);
        return;
    }

    const $table = $('<table>').addClass('tickets-table');
    const $thead = $('<thead>');
    const $tbody = $('<tbody>');

    const headers = {
        id: 'id ',
        furniture_type: 'Тип мебели',
        material: 'Материал',
        quantity: 'Кол-во',
        delivery_date: 'Дата доставки',
        comments: 'Комментарий',
        action: ''
    };


    const $headerRow = $('<tr>');
    $.each(headers, function(key, text) {
        $headerRow.append($('<th>').text(text));
    });
    $thead.append($headerRow);

    $.each(tickets, function(index, ticket) {
        const $row = $('<tr>');
        $row.data('id', ticket.id);
        $.each(Object.keys(headers), function(i, key) {
            const $cell = $('<td>');

            if (key === 'action') {
                const $deleteBtn = $('<button>')
                    .text('Удалить')
                    .addClass('delete-btn')
                    .attr('data-id', ticket.id);
                $cell.addClass('action-cell').append($deleteBtn);
            } else {
                $cell.text(ticket[key]);
            }

            $row.append($cell);
        });

        $tbody.append($row);
    });


    $table.append($thead).append($tbody);


    $table.on( "click","tbody tr", function(e) {
        if ((e.target).closest('button')) {
            return;
        }
        const ticketId = $(this).data('id');
        const ticket = ticketsMap[ticketId];
        console.log(ticket.id);
        if(ticket) {
            const $form= $('#modal form')
            fillFormData($form[0],ticket)
            $form.data('current-ticket-id', ticketId);
        }
        $('.overlay').toggle();
    });

    $container.append($table);
}

/**
 * Загружает список заявок с сервера через AJAX запрос.
 */
function loadTickets() {
    $.ajax({
        url: '../server/get_tickets.php',
        type: 'GET',
        dataType: 'json',
        success: function(response) {
            if (response.status === 'ok') {
                ticketsMap={};
                response.payload.forEach(ticket => {
                    ticketsMap[ticket.id] = ticket;
                });
                renderTable(response.payload);
            } else {
                $('#tickets-container').text("Ошибка: " + response.message);
            }
        },
        error: function(xhr, status, error) {
            console.error("AJAX Error:", error);
            $('#tickets-container').text("Ошибка соединения с сервером.");
        }
    });
}

/**
 * Удаляет заявку по ID.
 * Перед удалением запрашивает подтверждение у пользователя.
 *
 * @param {number|string} id - Идентификатор удаляемой заявки.
 */
function deleteTicket(id) {
    if (!confirm('Вы точно хотите удалить эту заявку?')) {
        return;
    }

    $.ajax({
        url: '../server/delete_ticket.php',
        type: 'POST',
        data: { ticket_id: id },
        dataType: 'json',
        success: function(response) {
            if (response.status === 'ok') {
                loadTickets();
            } else {
                alert('Ошибка: ' + response.message);
            }
        },
        error: function() {
            alert('Ошибка соединения с сервером');
        }
    });
}

$(button).on("click", logout);
$(accButt).on("click", gotoAcc);
$(ticketButt).on("click", gotoTicket);
$('.overlay').on('click', function(e) {
    if (e.target=== this) {
        e.preventDefault();
        $('.overlay').toggle();
        $('.error-div').html('');
    }
});


$('#modal').on('submit', 'form', function(e) {
    e.preventDefault();
    const $form = $(this);
    const $errorDiv = $form.find('.error-div');
        handleFormSubmit(this, $errorDiv, () => {
        $('.overlay').hide();
        loadTickets();
    });

});
$('#tickets-container').on('click', '.delete-btn', function(e) {
    e.stopPropagation();
    const id = $(this).data('id');
    deleteTicket(id);
});
$(document).ready(function() {
    $('.overlay').hide();
    checkSession();
    loadTickets();
    displayOrderForm('#modal');
});
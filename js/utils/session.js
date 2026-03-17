let clockInterval = null;

/**
 * Проверяет текущую сессию пользователя.
 * Делает запрос на сервер, проверяет авторизацию и перенаправляет пользователя:
 * - С гостевых страниц (login, reg) на главную, если он уже вошел.
 * - С приватных страниц (main, add_ticket) на вход, если он не авторизован.
 * Также обновляет отображение имени пользователя в шапке.
 */
function checkSession() {
    const path = window.location.pathname;

    const isInPagesFolder = path.includes('/pages/');

    const isGuestPage = path.endsWith('index.html') || path.endsWith('/') || path.endsWith('reg.html');
    const isPrivatePage = path.includes('main.html') || path.includes('add_ticket.html');

    const apiUrl = isInPagesFolder ? '../server/check_auth.php' : 'server/check_auth.php';

    $.ajax({
        url: apiUrl,
        type: 'GET',
        dataType: 'json',
        success: function(response) {

            if (response.is_logged_in) {

                if (isGuestPage) {
                    window.location.href = isInPagesFolder ? 'main.html' : 'pages/main.html';
                }

                if ($('#user-name-display').length) {
                    $('#user-name-display').text(response.user || 'User');
                }


                if ($('#user-count-logins').length) {
                    $('#user-count-logins').text(response.visits);
                }


                if (response.server_timestamp) {
                    startServerClock(response.server_timestamp);
                }


            } else {
                if (isPrivatePage) {
                    window.location.href = isInPagesFolder ? '../index.html' : 'index.html';
                }
            }
        },
        error: function(xhr) {
            console.error("Session check failed:", xhr.responseText);
        }
    });
}
/**
 * Выполняет выход из системы (Logout).
 * Отправляет запрос на сервер для уничтожения сессии и редиректит на главную (login).
 */
function logout() {
    const path = window.location.pathname;
    const apiUrl = path.includes('/pages/') ? '../server/logout.php' : 'server/logout.php';
    const redirectUrl = path.includes('/pages/') ? '../index.html' : 'index.html';

    $.ajax({
        url: apiUrl,
        type: 'POST',
        success: function() {
            window.location.href = redirectUrl;
        },
        error: function(xhr) {
            console.error("Logout failed:", xhr.responseText);
        }
    });
}

/**
 * запускает отчет таймера
 * @param serverTimestamp время на сервере
 */
function startServerClock(serverTimestamp) {
    const serverTime = serverTimestamp * 1000;
    const localTime = Date.now();
    const offset = serverTime - localTime;
    if (clockInterval) clearInterval(clockInterval);
    const updateTick = () => {
        const now = new Date(Date.now() +offset);
        const timeString = now.toLocaleTimeString('ru-RU');
        const dateString = now.toLocaleDateString('ru-RU');
        $('#server-time').text(`${timeString} ${dateString}`);
    };
    updateTick();
    clockInterval = setInterval(updateTick, 1000);
}

export {checkSession, logout}
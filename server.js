// 1. Импортируем встроенный модуль 'http' для создания сервера
//    и модуль 'fs' (File System) для работы с файлами.
const http = require('http');
const fs = require('fs');
const path = require('path');

// 2. Определяем порт, на котором будет работать наш сервер.
//    3000 - популярный выбор для локальной разработки.
const PORT = 3000;

// 3. Создаем функцию для обработки входящих запросов.
//    Она будет вызываться каждый раз, когда кто-то обращается к серверу.
const requestHandler = (request, response) => {
    console.log(`Получен запрос: ${request.url}`);

    // --- Логика маршрутизации ---
    // В зависимости от URL запроса, мы будем отдавать разное содержимое.

    // Главная страница ('/')
    if (request.url === '/') {
        response.writeHead(200, { 'Content-Type': 'text/html' });
        // Читаем файл index.html и отправляем его содержимое в ответ.
        // __dirname - это абсолютный путь к папке, где лежит текущий файл (server.js).
        fs.createReadStream(path.join(__dirname, 'public', 'index.html')).pipe(response);

    // Запрос к данным ('/data')
    } else if (request.url === '/data') {
        response.writeHead(200, { 'Content-Type': 'application/json' });
        fs.createReadStream(path.join(__dirname, 'public', 'data.json')).pipe(response);

    // Запрос к изображению ('/image')
    } else if (request.url === '/image') {
        response.writeHead(200, { 'Content-Type': 'image/jpeg' });
        fs.createReadStream(path.join(__dirname, 'public', 'image.jpg')).pipe(response);

    // Обработка всех остальных запросов (например, к несуществующим страницам)
    } else {
        response.writeHead(404, { 'Content-Type': 'text/plain' });
        response.end('404: Страница не найдена');
    }
};

// 4. Создаем экземпляр сервера, передав ему нашу функцию-обработчик.
const server = http.createServer(requestHandler);

// 5. Запускаем сервер и заставляем его "слушать" указанный порт.
server.listen(PORT, (err) => {
    if (err) {
        return console.log('Ошибка при запуске сервера:', err);
    }
    console.log(`Сервер запущен и слушает порт ${PORT}`);
});
const http = require('http');
const fs = require('fs');
const path = require('path'); 

// Modyfikacja dla Render.com: pobieramy port ze zmiennych środowiskowych lub dajemy domyślny 3500
const PORT = process.env.PORT || 3500;

const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.ico': 'image/x-icon'
};

function staticFile(res, filePath, ext) {
    res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
    
    // Używamy path.join dla stuprocentowej zgodności systemów operacyjnych
    const absolutePath = path.join(__dirname, 'public', filePath);

    fs.readFile(absolutePath, (error, data) => {
        if (error) {
            console.error(`Nie znaleziono pliku: ${absolutePath}`);
            res.statusCode = 404;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end('<h1>404 - Nie znaleziono zasobu</h1>');
        } else {
            res.end(data);
        }
    });
}

http.createServer(function(req, res) {
    const url = req.url;
    console.log("Zapytanie o:", url);

    // POPRAWKA: Jeśli użytkownik wchodzi na adres główny "/", serwujemy contact.html
    if (url === '/' || url === '/contact' || url === '/contact.html') {
        staticFile(res, '/contact.html', '.html');
        return; 
    }

    // Automatyczna obsługa plików statycznych (grafiki z podfolderu, css, js)
    const extname = String(path.extname(url)).toLowerCase();
    
    if (extname in mimeTypes) {
        staticFile(res, url, extname);
    } else {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end('<h1>404 - Strona nie istnieje</h1>');
    }

// DODANIE '0.0.0.0' - kluczowe do uruchomienia na serwerach zewnętrznych (Render)
}).listen(PORT, '0.0.0.0', () => {
    console.log(`Serwer działa na porcie ${PORT}`);
});
'use strict';

const mongoose = require('mongoose');
const express = require('./config/express');
const http = require('http');
const fs = require('fs');
const cfg = require('./config/config');

const app = express();
const port = cfg.port;
const host = cfg.host;

// Optional HTTPS setup (disabled by default)
// const https = require('https');
// const options = {
//     key: fs.readFileSync('/path/to/key.pem'),
//     cert: fs.readFileSync('/path/to/cert.pem')
// };
// const server = https.createServer(options, app);

const server = http.createServer(app);

// Attach socket.io
const io = require('socket.io')(server, {
    cors: {
        origin: [
            `${cfg.baseServerUrl}`,
            "http://localhost:3000",
            "http://127.0.0.1:5500"
        ],
        credentials: true
    }
});
require('./server/routes/socket.js')(io);

// Listen on host:port
server.listen(port, host);
server.on('error', onError);
server.on('listening', onListening);

// Graceful shutdown
const shutdown = () => {
    console.log('\n🔻 Gracefully shutting down...');
    server.close(async () => {
        try {
            await mongoose.connection.close();
            console.log('✅ MongoDB connection closed');
        } catch (err) {
            console.error('❌ MongoDB disconnect error:', err);
        }
        process.exit(0);
    });

    setTimeout(() => {
        console.error('⚠️ Forcing shutdown');
        process.exit(1);
    }, 10000);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Server error handler
function onError(error) {
    if (error.syscall !== 'listen') throw error;
    const bind = `http://${host}:${port}`;
    switch (error.code) {
        case 'EACCES':
            console.error(`${bind} requires elevated privileges`);
            process.exit(1);
        case 'EADDRINUSE':
            console.error(`${bind} is already in use`);
            process.exit(1);
        default:
            throw error;
    }
}

// Server listening confirmation
function onListening() {
    console.log(`🚀 Server running at http://${host}:${port}${cfg.basePath}`);
}
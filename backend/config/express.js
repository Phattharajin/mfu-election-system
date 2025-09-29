// backend/config/express.js
const express = require('express');
const initialize = require('../helpers/initialize');
const middlewares = require('../middleware/middlewares');
const swagger = require('../swagger/swagger');
const routes = require('../server/routes/app.routes');
const cfg = require('./config');

let isReady = false;

module.exports = function () {
    const app = express();

    // Basic JSON parsing early
    app.use(express.json());

    // Swagger first (docs don't need DB)
    swagger(app);

    // CORS (manual headers; or swap for the 'cors' package if you prefer)
    app.use((req, res, next) => {
        const allowedOrigin = cfg.corsOrigin || '*';
        res.header('Access-Control-Allow-Origin', allowedOrigin);
        res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
        res.header(
            'Access-Control-Allow-Headers',
            'X-Requested-With, Content-Type, Accept, Authorization, X-Access-Token'
        );
        res.header('Access-Control-Allow-Credentials', 'true');
        if (req.method === 'OPTIONS') return res.sendStatus(200);
        next();
    });

    // Health check should always be available
    app.get(`${cfg.basePath}/healthz`, (req, res) => {
        res.status(isReady ? 200 : 503).send(isReady ? 'OK' : 'Service Unavailable');
    });

    // Redirect root to frontend
    app.get('/', (req, res) => {
        res.redirect(cfg.publicOrigin);
    });

    // Initialize (e.g., connect DB), then wire middlewares & routes
    initialize.init((status) => {
        if (status) {
            middlewares(app);
            routes(app);
            // mark ready (or delay if you need warmup)
            isReady = true;
        } else {
            // keep serving /healthz and root redirect; log for observability
            console.error('Initialization failed; service not ready yet.');
        }
    });

    return app;
};

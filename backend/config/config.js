// backend/config/config.js
require('dotenv').config();

const def = (v, fallback) => (v === undefined || v === '' ? fallback : v);
const defNum = (v, fallback) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
};

const host = def(process.env.HOST, '0.0.0.0');
const port = defNum(process.env.PORT, 8020);
const basePath = def(process.env.BASE_PATH, '/api/v1');

const publicOrigin   = def(process.env.PUBLIC_ORIGIN, 'http://localhost:8010');
const apiExternalUrl = def(process.env.API_EXTERNAL_URL, `${publicOrigin}${basePath}`);

// Note: 0.0.0.0 is for binding; use localhost or your domain for external links.
const baseServerUrl  = def(process.env.BASE_SERVER_URL, `http://localhost:${port}`);

module.exports = {
    host,
    port,
    basePath,
    publicOrigin,
    apiExternalUrl,
    baseServerUrl,

    corsOrigin: def(process.env.CORS_ORIGIN, publicOrigin),

    // Set a sane default; adjust to your environment
    mongoURI: def(process.env.MONGODB, 'mongodb://127.0.0.1:27017/appdb'),

    timeout: defNum(process.env.TIMEOUT, 15000),
    tokenLength: defNum(process.env.TOKENLENGTH, 6),
    tokenExpireMinutes: defNum(process.env.TOKENEXPIRED, 15),
    transactionExpireMinutes: defNum(process.env.TRANSACTIONEXPIRED, 10),
};

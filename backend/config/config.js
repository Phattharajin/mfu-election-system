// config/index.js
require('dotenv').config();

const toInt = (val, dflt) => {
    const n = parseInt(val, 10);
    return Number.isFinite(n) ? n : dflt;
};

// ถ้าไม่ได้กำหนด BASE_SERVER_URL ให้คำนวณจาก host/port อัตโนมัติ
const host = process.env.HOST || '127.0.0.1';
const port = toInt(process.env.PORT, 8081);
const baseServerUrl = process.env.BASE_SERVER_URL || `http://${host}:${port}`;

const config = {
    host,
    port,
    basePath: process.env.BASE_PATH || '/api/v1',
    baseServerUrl,

    // สำคัญ: ต้องมีค่าแน่ ๆ
    mongoURI: process.env.MONGODB || 'mongodb://ecandidate:u6ej3hqqsbALfhHcJWK6wZKAVWrJBm9U@192.168.10.247:27017,192.168.10.108:27017,192.168.10.111:27017/E-Candidate?authSource=E-Candidate&replicaSet=rs0',

    // ตั้งค่า default ปลอดภัย ถ้า .env ไม่มีค่า
    timeout: toInt(process.env.TIMEOUT, 5000),                 // ms
    tokenLength: toInt(process.env.TOKENLENGTH, 32),
    tokenExpireMinutes: toInt(process.env.TOKENEXPIRED, 60),   // 60 นาที
    transactionExpireMinutes: toInt(process.env.TRANSACTIONEXPIRED, 15),
};

// แนะนำให้ log ตรวจสอบ (อย่าล็อกสิ่งลับ)
if (process.env.DEBUG_CONFIG === 'true') {
    console.log('[CONFIG]', {
        host: config.host,
        port: config.port,
        basePath: config.basePath,
        baseServerUrl: config.baseServerUrl,
        mongoURI_preview: config.mongoURI.replace(/\/\/.*@/, '//***:***@'), // mask user:pass ถ้ามี
        timeout: config.timeout,
    });
}

module.exports = config;

var mongo = require('mongodb');
var moment = require('moment');
const { OAuth2Client } = require('google-auth-library');
const Utils = require("../../../../helpers/utils");
const Config = require("../../../../config/config");
const resMsg = require("../../../Project/settings/service/message");
var account = require('../controller/account');
const department = require("../../../Project/campus/controller/department");
const major = require("../../../Project/campus/controller/major");
const role = require("../../../Project/accounts/controller/role");
const Account = require('../models/account.model');
const jwt = require('jsonwebtoken');



const RESP = async (codeMain, codeSub, payload = {}) => {
    const r = await resMsg.onMessage_Response(codeMain, codeSub);
    return Object.assign(r, payload);
};

// To avoid leaking role names everywhere
const ALLOWED_ADMIN_ROLE_NAMES = ['superadmin', 'admin', 'committee'];
const DEFAULT_USER_ROLE_ID = '685e4043e9f2fe21e0c6d029'; // your existing default user role
const COMMITTEE_ROLE_ID = '685e404ce9f2fe21e0c6d02c';
const ADMIN_ROLE_ID = '68623a7428c185582cb41ff1';
const CANDIDATE_ROLE_ID = '685e405ae9f2fe21e0c6d02f';

// Map 2-digit dept code => ObjectId (unchanged)
const departmentCodeMap = {
    '10': '685d133d15ae242478f3e163',
    '11': '685d135315ae242478f3e16f',
    '12': '685d134315ae242478f3e166',
    '13': '685d12fa15ae242478f3e151',
    '14': '685d1147cd6b54564cfd2e75',
    '15': '685d12fa15ae242478f3e151',
    '16': '685d133715ae242478f3e160',
    '17': '685d130715ae242478f3e154',
    '18': '685d131f15ae242478f3e15a',
    '19': '685d134e15ae242478f3e16c',
    '20': '685d131715ae242478f3e157',
    '21': '685d134915ae242478f3e169',
    '22': '685d131715ae242478f3e157',
    '23': '685d136215ae242478f3e175',
    '24': '685d135915ae242478f3e172',
    '25': '685d132b15ae242478f3e15d',
};

exports.onQuerys = async function (request, response) {
    try {
        const querys = {};
        const doc = await account.onQuerys(querys); // pulls all + populates
        const resData = await RESP(0, 20000, { data: doc });
        return response.status(200).json(resData);
    } catch (err) {
        console.error(err);
        const resData = await RESP(0, 40400);
        return response.status(404).json(resData);
    }
};

exports.onDelete = async function (request, response) {
    try {
        const query = { _id: new mongo.ObjectId(request.body.id) };
        const doc = await account.onDelete(query);
        const resData = await RESP(0, 20000, { data: doc });
        return response.status(200).json(resData);
    } catch (err) {
        const resData = await RESP(0, 40400);
        return response.status(404).json(resData);
    }
};

// -------------------------------
// Auth middlewares & handlers
// -------------------------------

// (Legacy) Header token checker for routes that still rely on x-access-token
exports.onCheckAuthorization = async function (request, response, next) {
    try {
        const token = request.headers['x-access-token'];
        const querys = { 'control.device.xAccessToken': token };
        const isDoc = await account.onQuery(querys);
        if (isDoc) {
            request.body.accounts = new mongo.ObjectId(isDoc._id);
            return next();
        }
        const resData = await RESP(0, 40100);
        return response.status(401).json(resData);
    } catch (err) {
        const resData = await RESP(0, 40400);
        return response.status(404).json(resData);
    }
};

// Verify Google ID token (GSI) – uses new Client ID via ENV
exports.verifyIdTokenGoogle = async function (request, response, next) {
    try {
        if (!request.body.token) {
            const resData = await RESP(0, 40001);
            return response.status(400).json(resData);
        }

        const client = new OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken: request.body.token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        request.body.email = payload.email;
        request.body.name = payload.name || 'Google User';
        request.body.picture = payload.picture || '';

        return next();
    } catch (error) {
        console.error('[verifyIdTokenGoogle] Error verifying token:', error);
        const resData = await RESP(0, 40400);
        return response.status(404).json(resData);
    }
};

// Core SignIn – same rules, new env usage, route chain fixed
exports.SignIn = async function (request, response) {
    try {
        const email = request.body.email;
        const loginSource = request.body.loginSource || 'student'; // "student" or "admin"
        const allowedDomains = ['@lamduan.mfu.ac.th', '@mfu.ac.th'];

        if (!email || !allowedDomains.some((d) => email.endsWith(d))) {
            return response
                .status(403)
                .json({ message: 'Access denied: Email domain not allowed.' });
        }

        const query = { email };
        let acc = await Account.findOne(query).populate(['department', 'major', 'role']);

        // Auto-create new account when first time GSI
        if (!acc && request.body.token && request.body.email) {
            const studentId = email.split('@')[0];
            const deptCode = studentId?.substring(3, 5);
            const departmentId = departmentCodeMap[deptCode] || null;

            await Account.create({
                email,
                name: request.body.name || 'Google User',
                role: DEFAULT_USER_ROLE_ID, // default user role
                status: 0,
                studentId,
                department: departmentId,
            });

            acc = await Account.findOne({ email }).populate(['department', 'major', 'role']);
        }

        if (!acc) return response.status(404).json({ message: 'Account not found' });
        if (acc.status !== 0) return response.status(403).json({ message: 'Account inactive' });

        // Role / source guards
        const userRoleName = acc.role?.role_name;

        if (loginSource === 'admin') {
            const domainOk = email.endsWith('@mfu.ac.th') || email.endsWith('@lamduan.mfu.ac.th');
            if (!domainOk || !ALLOWED_ADMIN_ROLE_NAMES.includes(userRoleName)) {
                return response
                    .status(403)
                    .json({ message: 'Your account do not match. Please try again' });
            }
        }

        if (loginSource === 'student') {
            const domainOk = email.endsWith('@mfu.ac.th') || email.endsWith('@lamduan.mfu.ac.th');
            if (!domainOk) {
                return response
                    .status(403)
                    .json({ message: 'Student login requires Lamduan mail' });
            }
        }

        // Issue JWT
        const payload = { _id: acc._id, email: acc.email, role: acc.role._id };
        const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
        acc.accessToken = accessToken;
        acc.tokenExpiration = new Date(Date.now() + 3600 * 1000);
        await acc.save();

        const resData = await RESP(0, 20000, { data: acc, accessToken });
        return response.status(200).json(resData);
    } catch (err) {
        console.error('SignIn Error:', err);
        return response.status(500).json({ message: 'Internal server error' });
    }
};

// Authorization: Bearer <token>
exports.verifyJWT = (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No token provided' });
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        return next();
    } catch (err) {
        console.error('[verifyJWT] Invalid token:', err);
        return res.status(401).json({ message: 'Invalid token' });
    }
};

// Google OAuth "code" flow callback (if you use it alongside GSI)
exports.googleOAuthCallback = async function (req, res) {
    const code = req.query.code;
    if (!code) return res.status(400).json({ message: 'Missing authorization code' });

    try {
        const { data } = await axios.post('https://oauth2.googleapis.com/token', null, {
            params: {
                code,
                client_id: process.env.GOOGLE_CLIENT_ID,
                client_secret: process.env.GOOGLE_CLIENT_SECRET,
                redirect_uri: process.env.GOOGLE_REDIRECT_URI,
                grant_type: 'authorization_code',
            },
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });

        const accessToken = data.access_token;
        const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${accessToken}` },
        });

        const user = userInfo.data;
        return res.status(200).json({
            email: user.email,
            name: user.name,
            picture: user.picture,
        });
    } catch (err) {
        console.error('[Google OAuth Callback] Error:', err.response?.data || err.message);
        return res.status(500).json({ message: 'Failed to complete OAuth flow' });
    }
};

// -------------------------------
// Role checks
// -------------------------------
exports.onCheckRoleCommittee = async function (request, response, next) {
    try {
        const query = {
            _id: new mongo.ObjectId(request.body.accounts),
            role: new mongo.ObjectId(COMMITTEE_ROLE_ID),
        };
        const accountData = await account.onQueryrole(query);
        if (accountData) return next();

        const resData = await RESP(0, 40400);
        return response.status(404).json(resData);
    } catch (err) {
        const resData = await RESP(0, 40400);
        return response.status(404).json(resData);
    }
};

exports.onCheckRoleAdmin = async function (request, response, next) {
    try {
        const query = {
            _id: new mongo.ObjectId(request.body.accounts),
            role: new mongo.ObjectId(ADMIN_ROLE_ID),
        };
        const accountData = await account.onQueryrole(query);
        if (accountData) return next();

        const resData = await RESP(0, 40400);
        return response.status(404).json(resData);
    } catch (err) {
        const resData = await RESP(0, 40400);
        return response.status(404).json(resData);
    }
};

exports.sendCommitteeResponse = function (req, res) {
    res.status(200).json({ message: 'Permission granted: You are committee', account: req.account });
};

exports.sendAdminResponse = function (req, res) {
    res.status(200).json({ message: 'Permission granted: You are admin', account: req.account });
};


exports.onGetByStudentID = async (req, res) => {
    try {
        const studentID = req.params.studentID;
        const student = await account.onQuery({ studentId: studentID });
        if (!student) {
            const resData = await RESP(0, 40400);
            return res.status(404).json(resData);
        }
        return res.status(200).json({ data: student });
    } catch (err) {
        console.error(err);
        const resData = await RESP(0, 50000);
        return res.status(500).json(resData);
    }
};

exports.onCheckStudentID = async function (req, res) {
    try {
        const { studentID } = req.body;
        if (!studentID) return res.status(400).json({ message: 'studentID is required' });

        const user = await Account.findOne({ studentId: studentID })
            .populate('department', 'department_name')
            .populate('major', 'major_name')
            .lean();

        if (!user) return res.status(404).json({ message: 'No user found for this studentID' });

        const isCandidate = String(user.role) === String(new mongo.ObjectId(CANDIDATE_ROLE_ID));

        return res.status(200).json({
            message: 'User found',
            data: {
                _id: user._id,
                name: user.name || '',
                studentId: user.studentId || '',
                department: user.department || null,
                major: user.major || null,
                role: user.role || null,
                isCandidate,
            },
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.onUpdatemajor = async function (req, res) {
    const { id } = req.params;
    const { major } = req.body;
    try {
        const updated = await Account.findByIdAndUpdate(id, { major }, { new: true });
        return res.status(200).json({ data: updated });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to update major in account.' });
    }
};


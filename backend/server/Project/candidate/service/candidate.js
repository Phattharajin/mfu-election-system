var mongo = require('mongodb');
var candidate = require('../controller/candidate');
const resMsg = require("../../../Project/settings/service/message");
const account = require("../../accounts/controller/account");
const moment = require("moment");
const Vote = require("../../vote/controller/vote");
const Candidate = require("../../candidate/models/candidate.model");
const Account = require("../../accounts/models/account.model");
const Event = require("../../settime/controller/event");


exports.onQuery = async function (req, res, next) {
    try {
        const query = {};

        if (req.params.id) {
            query._id = req.params.id;
        } else if (req.body.email) {
        }

        const doc = await candidate.onQuery(query);

        if (!doc) {
            return res.status(404).json({ message: 'Candidate not found' });
        }

        res.status(200).json({
            message: 'Candidate fetched successfully',
            data: doc
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};


exports.onQuerys = async function (req, res, next) {
    try {
        const querys = {}; // add filters here if needed in future

        const docs = await candidate.onQuerys(querys);

        const resData = await resMsg.onMessage_Response(0, 20000);
        console.log(resData)
        resData.data = docs;

        res.status(200).json(resData);
    } catch (err) {
        console.error(err);
        const resData = await resMsg.onMessage_Response(0, 40400);
        res.status(404).json(resData);
    }
};


exports.onUpdate = async function (req, res, next) {
    try {
        const query = { _id: new mongo.ObjectId(req.body._id) };

        const updatedCandidate = await candidate.onUpdate(query, req.body);

        const resData = await resMsg.onMessage_Response(0, 20000);
        resData.data = updatedCandidate;
        res.status(200).json(resData);

    } catch (err) {
        console.error("Error updating candidate:", err);
        const resData = await resMsg.onMessage_Response(0, 40400);
        res.status(404).json(resData);
    }
};


exports.onDelete = async function (request, response, next) {
    try {
        var query = {};
        query._id = new mongo.ObjectId(request.body.id)
        const doc = await candidate.onDelete(query);

        var resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        var resData = await resMsg.onMessage_Response(0, 40400)
        response.status(404).json(resData);
    }
};


exports.onCandidate = async function (request, response, next) {
    try {
        var query = {};
        var voteAll = await Vote.onQuerys(query);
        var accountAll   = await account.onQuerys(query);

        var querys = {};
        (request.body.status != null )?querys.status = new mongo.ObjectId(request.body.status): null;

        var doc = await candidate.onQuerys(querys);

        for(var i = 0; i < doc.length; i++) {

            var query = {}
            query.candidate = new mongo.ObjectId(doc[i].accountID._id);

            const voteDocs = await Vote.onQuerys(query);
            doc[i].total = voteDocs.length;

        }
        // var query = {}
        // query.candidate = new mongo.ObjectId(doc[i].accountID._id);
        resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = doc;
        resData.total = voteAll.length + "/" + accountAll.length;
        response.status(200).json(resData);

    } catch (error) {
        var resData = await resMsg.onMessage_Response(0, 40400);
        response.status(404).json(resData);
    }
};

exports.onRegisterCandidate = async function (request, response, next) {
    try {
        const querys = { email: request.body.email };
        const isAccount = await account.onQuerys(querys);

        if (!isAccount || isAccount.length === 0) {
            const resData = await resMsg.onMessage_Response(0, 40400);
            return response.status(404).json(resData);
        }

        const accountID = isAccount[0]._id;

        // 🔒 CHECK: Prevent duplicate registration
        const isAlreadyRegistered = await candidate.onQuerys({ accountID: accountID });
        if (isAlreadyRegistered && isAlreadyRegistered.length > 0) {
            const resData = await resMsg.onMessage_Response(0, 40900);
            resData.message = [
                { key: 'en', value: 'You have already registered as a candidate.' },
                { key: 'th', value: 'คุณได้ลงทะเบียนเป็นผู้สมัครแล้ว' },
            ];
            return response.status(409).json(resData);
        }

        // ✅ Continue if no previous registration
        request.body.year = moment().year();
        request.body.accountID = accountID;
        request.body.event = new mongo.ObjectId("68624a7c09800f23242c3da5");

        const isUpdate = await candidate.onCreate(request.body);

        const resData = await resMsg.onMessage_Response(0, 20000);
        resData.data = isUpdate;
        return response.status(200).json(resData);

    } catch (error) {
        console.error('[onRegisterCandidate] error:', error);
        const resData = await resMsg.onMessage_Response(0, 40400);
        return response.status(404).json(resData);
    }
};

exports.onAddCandidateByAdmin = async function (req, res) {
    try {
        const accountID = req.body.accountID;
        if (!accountID) {
            return res.status(400).json({ message: 'Missing accountID' });
        }

        // 🔒 เช็คว่า user เป็น candidate แล้วหรือยัง
        const existingAccount = await Account.findById(accountID);
        if (!existingAccount) {
            return res.status(404).json({ message: 'Account not found' });
        }

        if (String(existingAccount.role) === "685e405ae9f2fe21e0c6d02f") {
            return res.status(400).json({ message: 'This user is already registered as a candidate.' });
        }

        // ✅ กำหนด year และ event ลงใน body
        req.body.year = moment().year();
        req.body.event = new mongo.ObjectId("68624a7c09800f23242c3da5"); // Register event

        // ✅ สร้าง candidate ใหม่
        const result = await candidate.onCreate(req.body);

        // ✅ เปลี่ยน role เป็น candidate
        const CANDIDATE_ROLE_ID = new mongo.ObjectId("685e405ae9f2fe21e0c6d02f");
        await account.onUpdate(
            { _id: accountID },
            { $set: { role: CANDIDATE_ROLE_ID } }
        );

        const resData = await resMsg.onMessage_Response(0, 20000);
        resData.data = result;
        res.status(200).json(resData);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};


exports.getMyByAccountID = async (req, res) => {
    try {
        const { accountID } = req.body
        if (!accountID) return res.status(400).json({ message: 'Missing accountID' })

        const existing = await Candidate.findOne({ accountID })
        if (!existing) return res.status(200).json({ data: null })

        return res.status(200).json({ data: existing })
    } catch (err) {
        console.error('Error in getMyByAccountID:', err)
        return res.status(500).json({ message: 'Server error' })
    }
};

exports.onCheckCandidate = async function (req, res, next) {
    try {
        const MULTI_TYPE = '686bacfd266df45e88c9ca59';
        const rawCand = req.body.candidate;
        const typeRaw = req.body.type;

        // แปลง candidate เป็น array ของ ObjectId
        const candIds = Array.isArray(rawCand)
            ? rawCand.map(id => new mongo.ObjectId(id))
            : [new mongo.ObjectId(rawCand)];

        const typeId = typeRaw ? String(typeRaw) : '';

        // ถ้าไม่ใช่ multi-select type แต่ส่งหลาย candidate => invalid
        if (typeId !== MULTI_TYPE && candIds.length > 1) {
            const resData = await resMsg.onMessage_Response(0, 40000);
            return res.status(400).json({ ...resData, message: 'Only one candidate allowed for this type.' });
        }

        // Query ตรวจสอบ candidate ทุกคนมีสถานะอนุมัติเพื่อโหวต
        const found = await candidate.onQuerys({
            _id: { $in: candIds },
            status: new mongo.ObjectId('685d14872435685988f5f22c')
        });

        if (!found || found.length !== candIds.length) {
            const resData = await resMsg.onMessage_Response(0, 40400);
            return res.status(404).json({ ...resData, message: 'Some candidates not found or not approved.' });
        }

        return next();
    } catch (err) {
        console.error('[onCheckCandidate Error]', err);
        const resData = await resMsg.onMessage_Response(0, 40400);
        return res.status(404).json({ ...resData, message: 'Candidate validation failed.' });
    }
};


exports.onChangeStatusCandidate = async function (request, response, next) {
    try {
        console.log('[Incoming Method]', request.method);
        console.log('[Incoming Headers]', request.headers);
        console.log('[Incoming Body]', request.body);
        console.log('[RAW REQUEST BODY]', request.body)


        const candidateId = typeof request.body.candidateID === 'string'
            ? new mongo.ObjectId(request.body.candidateID)
            : request.body.candidateID;

        const accountId = typeof request.body.accountID === 'string'
            ? new mongo.ObjectId(request.body.accountID)
            : request.body.accountID;

        const statusId = typeof request.body.status === 'string'
            ? new mongo.ObjectId(request.body.status)
            : request.body.status;

        console.log('[Candidate Update] Updating candidate:', {
            _id: candidateId,
            update: { status: statusId }
        });

        const isUpdate = await candidate.onUpdate({ _id: candidateId }, { status: statusId });
        console.log('[Candidate Update] DB update result:', isUpdate);


        if (request.body.status === "685d14872435685988f5f22c") {
            await account.onUpdate(
                { _id: accountId },
                { role: new mongo.ObjectId("685e405ae9f2fe21e0c6d02f") }
            );
        } else {
            await account.onUpdate(
                { _id: accountId },
                { role: new mongo.ObjectId("685e4043e9f2fe21e0c6d029") }
            );
        }

        const resData = await resMsg.onMessage_Response(0, 20000);
        resData.data = isUpdate;
        response.status(200).json(resData);

    } catch (error) {
        console.error('[StatusChange Error]', error)
        const resData = await resMsg.onMessage_Response(0, 40400);
        response.status(404).json(resData);
    }
};

exports.onUpdatepicture = async function (req, res) {
    try {
        const { id } = req.params
        const imagePath = req.file ? `/uploads/${req.file.filename}` : null
        console.log("Received file (profile):", req.file);
        if (!imagePath) {
            return res.status(400).json({ message: 'No image uploaded' })
        }

        const updated = await candidate.onUpdate(
            { _id: id },
            { picture: imagePath }
        )

        if (!updated) {
            return res.status(404).json({ message: 'Candidate not found' })
        }

        res.status(200).json({ message: 'Profile picture updated', data: updated })
    } catch (err) {
        console.error(err)
        res.status(500).json({ message: 'Server error', error: err.message })
    }
};

exports.onUpdateTranscript = async function (req, res) {
    try {
        const { id } = req.params
        const transcriptPath = req.file ? `/uploads/${req.file.filename}` : null
        console.log("Received file (transcript):", req.file);
        if (!transcriptPath) {
            return res.status(400).json({ message: 'No transcript uploaded' })
        }

        const updated = await candidate.onUpdate(
            { _id: id },
            { transcript: transcriptPath }
        )

        if (!updated) {
            return res.status(404).json({ message: 'Candidate not found' })
        }

        res.status(200).json({ message: 'Transcript updated', data: updated })
    } catch (err) {
        console.error(err)
        res.status(500).json({ message: 'Server error', error: err.message })
    }
};
exports.checkCandidateExists = async function (req, res, next) {
    try {
        const accountID = req.body.accountID;
        if (!accountID) {
            return res.status(400).json({ message: 'Missing accountID' });
        }

        const existing = await Candidate.findOne({ accountId: accountID });

        res.status(200).json({
            success: true,
            accountId: accountID,
            hasRegistered: !!existing,
        });
    } catch (err) {
        console.error('Error checking candidate existence:', err);
        res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
};

exports.checkRegistrationStatus = async function (req, res, next) {
    console.log("[checkRegistrationStatus] called");
    try {
        const accountID = req.body.accountID;
        console.log("[API] Checking registration for:", accountID);

        if (!accountID) {
            return res.status(400).json({ message: 'Account ID is required' });
        }

        // ✅ หา candidate และดึง type ที่เกี่ยวข้องด้วย
        const existing = await Candidate.findOne({ accountID }).populate('type').populate('status');

        const hasRegistered = !!existing;

        res.status(200).json({
            success: true,
            accountID,
            hasRegistered,
            data: existing || null
        });
    } catch (err) {
        console.error("[API] Error:", err);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: err.message
        });
    }
};






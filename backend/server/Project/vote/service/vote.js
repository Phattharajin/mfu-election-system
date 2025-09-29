var mongo = require('mongodb');
var Vote = require('../controller/vote');
const resMsg = require("../../../Project/settings/service/message");
const moment = require("moment/moment");
var VoteModel = require('../models/vote.model');
const account = require("../../accounts/controller/account");
const candidate = require("../../candidate/controller/candidate");
const Type = require('../../candidate/controller/type'); // หรือ path ที่ถูกต้อง
const people = require("./vote");

exports.onQuery = async function (request, response, next) {
    try {
        var querys = {};
        const doc = await Vote.onQuery(querys);

        var resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        var resData = await resMsg.onMessage_Response(0, 40400)
        response.status(404).json(resData);
    }
};

exports.onQuerys = async function (request, response, next) {
    try {
        var querys = {};

        const doc = await Vote.onQuerys(querys);

        var resData = await resMsg.onMessage_Response(0, 20000)
        console.log(resData)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        console.log(err)
        var resData = await resMsg.onMessage_Response(0, 40400)
        response.status(404).json(resData);
    }
};

exports.onCreate = async function (request, response, next) {
    try {
        const doc = await Vote.onCreate(request.body);

        var resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        var resData = await resMsg.onMessage_Response(0, 40400)
        response.status(404).json(resData);
    }
};

exports.onDelete = async function (request, response, next) {
    try {
        var query = {};
        query._id = new mongo.ObjectId(request.body.id)
        const doc = await Vote.onDelete(query);

        var resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        var resData = await resMsg.onMessage_Response(0, 40400)
        response.status(404).json(resData);
    }
}

exports.onSendVote = async function (req, res) {
    try {
        const { people, candidate, year, type } = req.body;

        if (!people || !candidate || (Array.isArray(candidate) && candidate.length === 0)) {
            return res.status(400).json({ message: 'people & candidate are required' });
        }

        const candidates = Array.isArray(candidate) ? candidate : [candidate];

        const thisYear = Number(year) || new Date().getFullYear();
        const typeObj = type ? new mongo.ObjectId(type) : null;

        const existed = await Vote.onQuerys({
            people: new mongo.ObjectId(people),
            year: thisYear,
            type: typeObj
        });

        if (existed.length > 0) {
            return res.status(409).json({ message: 'You have already voted or abstained for this type this year.' });
        }

        const voteDocs = [];
        for (const cId of candidates) {
            const voteData = {
                people: new mongo.ObjectId(people),
                candidate: new mongo.ObjectId(cId),
                year: thisYear,
                timeStamp: new Date(),
                abstain: false,
                type: typeObj
            };
            const saved = await Vote.onCreate(voteData);
            voteDocs.push(saved);
        }

        return res.status(200).json({ message: 'Vote saved successfully.', data: voteDocs });
    } catch (err) {
        console.error('[onSendVote Error]', err);
        return res.status(500).json({ message: 'Vote failed.' });
    }
};



exports.onAbstainVote = async (req, res) => {
    try {
        const { people, year, type } = req.body
        if (!people) return res.status(400).json({ message: 'people is required' })

        const thisYear = Number(year) || new Date().getFullYear()

        const query = {
            people: new mongo.ObjectId(people),
            year: thisYear
        }
        if (type) {
            try { query.type = new mongo.ObjectId(type) } catch { query.type = type }
        }

        const existed = await VoteModel.findOne(query).lean()
        if (existed) {
            return res.status(409).json({
                message: 'You have already voted or abstained for this type this year.'
            })
        }

        const doc = await Vote.onCreate({
            people: new mongo.ObjectId(people),
            candidate: null,
            abstain: true,
            type: type ? new mongo.ObjectId(type) : null,
            year: thisYear,
            timeStamp: new Date()
        })

        const resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = doc
        return res.status(200).json(resData)
    } catch (err) {
        console.error(err)
        const resData = await resMsg.onMessage_Response(0, 50000)
        return res.status(500).json(resData)
    }
};

exports.onCheckStatus = async (req, res) => {
    try {
        const src = req.method === 'GET' ? req.query : req.body
        let { people, type, year } = src

        if (!people) return res.status(400).json({ message: 'people is required' })
        if (!year) year = new Date().getFullYear()

        const query = {
            people: new mongo.ObjectId(people),
            year: Number(year)
        }
        if (type) {
            try { query.type = new mongo.ObjectId(type) } catch { query.type = type }
        }

        const doc = await VoteModel.findOne(query).sort({ timeStamp: -1 }).lean()

        let status = null
        if (doc) {
            status = (doc.abstain === true || doc.candidate === null) ? 'abstained' : 'voted'
        }

        const resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = { status, record: doc || null }
        return res.status(200).json(resData)
    } catch (err) {
        console.error(err)
        const resData = await resMsg.onMessage_Response(0, 40400)
        return res.status(404).json(resData)
    }
};

exports.getVoteCounts = async function (request, response, next) {
    try {
        const voteAll = await Vote.onQuerys({});
        const accountAll = await account.onQuerys({});
        const candidateAll = await candidate.onQuerys({});
        const typeList = await Type.onQuerys({}); // ✅ ดึง type ทั้งหมด

        const approvedStatusId = new mongo.ObjectId("685d14872435685988f5f22c"); // ✅ Status "Approved"
        const approvedCandidates = await candidate.onQuerys({ status: approvedStatusId });

        const grouped = {};

        for (const c of approvedCandidates) {
            const typeName = c.type?.type_name || "-";
            const voteCount = await Vote.onQuerys({ candidate: new mongo.ObjectId(c._id) });
            const year = voteCount[0]?.year || new Date().getFullYear();

            grouped[typeName] = grouped[typeName] || {
                type: typeName,
                year: year,
                candidates: [],
                abstention: 0
            };

            grouped[typeName].candidates.push({
                _id: c._id,
                name: c.accountID?.name || "-",
                studentId: c.accountID?.studentId || "-",
                department: c.accountID?.department?.department_name || "-",
                major: c.accountID?.major?.major_name || "-",
                candidateType: typeName,
                votes: voteCount.length
            });
        }

        const abstains = voteAll.filter(v => v.abstain && v.type);
        for (const abst of abstains) {
            const type = typeList.find(t => String(t._id) === String(abst.type));
            const typeName = type?.type_name || "-";
            const abstainYear = abst.year || new Date().getFullYear();

            grouped[typeName] = grouped[typeName] || {
                type: typeName,
                year: abstainYear,
                candidates: [],
                abstention: 0
            };
            grouped[typeName].abstention++;
        }

        const result = Object.values(grouped);
        const totalVotes = voteAll.length;
        const totalAccounts = accountAll.length;

        const resData = await resMsg.onMessage_Response(0, 20000);
        resData.data = result;
        resData.total = `${totalVotes}/${totalAccounts}`;
        return response.status(200).json(resData);
    } catch (err) {
        console.error("[getVoteCounts error]", err);
        const resData = await resMsg.onMessage_Response(0, 40400);
        return response.status(404).json(resData);
    }
};





var mongo = require('mongodb');
var Setter = require('../controller/setter');
const moment = require("moment-timezone");
const resMsg = require("../../../Project/settings/service/message");
const Event = require('../controller/event');
const Type = require('../../../Project/candidate/controller/type');

const candidate = require("../../candidate/controller/candidate");

exports.onQuery = async function (request, response, next) {
    try {
        var querys = {};
        const doc = await Setter.onQuery(querys);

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

        const doc = await Setter.onQuerys(querys);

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

exports.onCreate = async function (request, response) {
    try {
        const { event_name, type_name, startDate, endDate } = request.body;

        const eventDocs = await Event.onQuerys({ event_name });
        const typeDocs = await Type.onQuerys({ type_name });

        const eventId = eventDocs[0]._id;
        const typeId = typeDocs[0]._id;

        const existingSetters = await Setter.onQuerys({
            title: eventId,
            type: typeId
        });

        if (existingSetters && existingSetters.length > 0) {
            const resData = await resMsg.onMessage_Response(0, 40300);
            return response.status(403).json(resData);

        }

        const setterData = { title: eventId, type: typeId,startDate: moment(startDate).utc().toDate(),
            endDate: moment(endDate).utc().toDate(), };
        const created = await Setter.onCreate(setterData);

        const resData = await resMsg.onMessage_Response(0, 20000);
        resData.data = created;
        return response.status(200).json(resData);

    } catch (error) {
        const resData = await resMsg.onMessage_Response(0, 40400);
        resData.error = error.message;
        return response.status(404).json(resData);
    }
};


exports.onUpdate = async function (request, response, next) {
    try {
        var query = {}
        query._id = new mongo.ObjectId(request.body._id);

        const doc = await Setter.onUpdate(query, request.body);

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
        const doc = await Setter.onDelete(query);

        var resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        var resData = await resMsg.onMessage_Response(0, 40400)
        response.status(404).json(resData);
    }
};

exports.onCheckSetter = async function (request, response, next) {
    try {
        const now = moment().utc().toDate();
        const { event_name, type_name } = request.body;

        const eventDocs = await Event.onQuerys({ event_name });
        const typeDocs = await Type.onQuerys({ type_name });

        const eventId = eventDocs[0]._id;
        const typeId = typeDocs[0]._id;

        const activeSetters = await Setter.onQuerys({
            title: eventId,
            type: typeId,
            startDate: { $lte: now },
            endDate: { $gte: now }
        });

        if (!activeSetters.length) {
            const resData = await resMsg.onMessage_Response(0, 40301);
            return response.status(403).json(resData);
        }
        console.log("onCheckSetter passing with req.body:", request.body);
         next();

    } catch (err) {
        const resData = await resMsg.onMessage_Response(0, 50000);
        resData.error = err.message;
        return response.status(500).json(resData);
    }
};


exports.onCheckEvent = async function (request, response, next) {
    try {
        var query = {};

        query.stateDate = { $gt : new moment() }

        const doc = await Setter.onQuerys(query);

        var resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        var resData = await resMsg.onMessage_Response(0, 40400)
        response.status(404).json(resData);
    }
};
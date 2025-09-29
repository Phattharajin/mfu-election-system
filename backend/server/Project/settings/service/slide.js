var mongo = require('mongodb');
var slide = require('../controller/slide');
const resMsg = require("../service/message");

exports.onQuery = async function (request, response, next) {
    try {

        var querys = {};
        const doc = await slide.onQuery(querys);

        var resData = await resMsg.onMessage_Response(0,20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        var resData = await resMsg.onMessage_Response(0,40400)
        response.status(404).json(resData);
    }
};
exports.onQuerys = async function (request, response, next) {
    try {

        var querys = {};

        const doc = await slide.onQuerys(querys);

        var resData = await resMsg.onMessage_Response(0,20000)
        console.log(resData)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        console.log(err)
        var resData = await resMsg.onMessage_Response(0,40400)
        response.status(404).json(resData);
    }
};
exports.onCreate = async function (request, response, next) {
    try {
        const doc = await slide.onCreate(request.body);

        var resData = await resMsg.onMessage_Response(0,20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        var resData = await resMsg.onMessage_Response(0,40400)
        response.status(404).json(resData);
    }
};

exports.onUpdate = async function (request, response, next) {
    try {

        var query = {}
        query._id = new mongo.ObjectId(request.body._id);

        const doc = await slide.onUpdate(query,request.body);


        var resData = await resMsg.onMessage_Response(0,20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        v
        var resData = await resMsg.onMessage_Response(0,40400)
        response.status(404).json(resData);
    }
};

exports.onDelete = async function (request, response, next) {
    try {

        var query = {};
        query._id = new mongo.ObjectId(request.body.id)
        const doc = await slide.onDelete(query);

        var resData = await resMsg.onMessage_Response(0,20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {

        var resData = await resMsg.onMessage_Response(0,40400)
        response.status(404).json(resData);
    }

};

exports.onUpdatepicture = async function (request, response, next) {
    try {
        const { id } = request.params;
        const imagePath = request.file ? `/uploads/${request.file.filename}` : null;

        if (!imagePath) {
            const resData = await resMsg.onMessage_Response(0, 40000);
            return response.status(400).json(resData);
        }

        const isUpdate = await slide.onUpdate(
            { _id: id },
            { slide_img: imagePath }
        );

        if (!isUpdate) {
            const resData = await resMsg.onMessage_Response(0, 40400);
            return response.status(404).json(resData);
        }

        const resData = await resMsg.onMessage_Response(0, 20000);
        resData.data = isUpdate;
        response.status(200).json(resData);
    } catch (err) {
        console.error(err);
        const resData = await resMsg.onMessage_Response(0, 50000);
        response.status(500).json(resData);
    }
};

var mongo = require('mongodb');
var condition = require('../controller/condition');
const resMsg = require("../service/message");
const pdpa = require("../controller/pdpa");

exports.onQuery = async function (request, response, next) {
    try {

        var querys = {};
        const doc = await condition.onQuery(querys);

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

        const doc = await condition.onQuerys(querys);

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
exports.onCreate = async function (request, response) {
    try {
        const data = {
            condition_header: request.body.condition_header,
            type: request.body.type || request.body.type_name,
            condition_img: request.body.condition_img || null,
        };

        const doc = await condition.onCreate(data);

        const resData = await resMsg.onMessage_Response(0, 20000);
        resData.data = doc;
        response.status(200).json(resData);
    } catch (error) {
        const resData = await resMsg.onMessage_Response(0, 40400);
        resData.error = error.message;
        response.status(404).json(resData);
    }
};

exports.onUpdate = async function (request, response, next) {
    try {

        var query = {}
        query._id = new mongo.ObjectId(request.body._id);

        const doc = await condition.onUpdate(query,request.body);


        var resData = await resMsg.onMessage_Response(0,20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {
        var resData = await resMsg.onMessage_Response(0,40400)
        response.status(404).json(resData);
    }
};

exports.onDelete = async function (request, response, next) {
    try {

        var query = {};
        query._id = new mongo.ObjectId(request.body.id)
        const doc = await condition.onDelete(query);

        var resData = await resMsg.onMessage_Response(0,20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {

        var resData = await resMsg.onMessage_Response(0,40400)
        response.status(404).json(resData);
    }

};

exports.onUpdatepicture = async function (request, response) {
    try {
        const { id } = request.params;
        const imagePaths = request.files.map(f => `/uploads/${f.filename}`);

        const isUpdate = await condition.onAddPictures(
            { _id: id },
            imagePaths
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

exports.onDeletepicture = async function (request, response, next) {
    try {
        const { id } = request.params;
        const { imagePath } = request.body; // frontend ต้องส่ง path ของรูปมาด้วย

        const isUpdate = await condition.onRemoveOnePicture(
            { _id: id },
            imagePath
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


exports.onDeleteOnePicture = async function (request, response) {
    try {
        const { id } = request.params;
        const { imagePath } = request.body;

        const isUpdate = await condition.onRemovePicture(
            { _id: id },
            imagePath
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


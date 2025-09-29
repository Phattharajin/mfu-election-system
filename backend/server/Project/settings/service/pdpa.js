var mongo = require('mongodb');
var pdpa = require('../controller/pdpa');
const resMsg = require("../service/message");

exports.onQuery = async function (request, response, next) {
    try {

        var querys = {};
        const doc = await pdpa.onQuery(querys);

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

        const doc = await pdpa.onQuerys(querys);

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
        const doc = await pdpa.onCreate(request.body);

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

        const doc = await pdpa.onUpdate(query,request.body);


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
        const doc = await pdpa.onDelete(query);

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

        const isUpdate = await pdpa.onUpdate(
            { _id: id },
            { pdpa_img: imagePath }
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

exports.onUpdatePictures = async function (req, res, next) {
    try {
        const { id } = req.params
        const imagePaths = req.files.map(file => `/uploads/${file.filename}`)

        if (!imagePaths.length) {
            const resData = await resMsg.onMessage_Response(0, 40000)
            return res.status(400).json(resData)
        }

        const updated = await pdpa.onUpdate(
            { _id: new mongo.ObjectId(id) },
            { $push: { pdpa_img: { $each: imagePaths } } }
        )

        if (!updated) {
            const resData = await resMsg.onMessage_Response(0, 40400)
            return res.status(404).json(resData)
        }

        const resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = updated
        res.status(200).json(resData)
    } catch (err) {
        console.error(err)
        const resData = await resMsg.onMessage_Response(0, 50000)
        res.status(500).json(resData)
    }
};

exports.onRemovePicture = async function (req, res, next) {
    try {
        const { id } = req.params
        const { image } = req.body  // path ของรูปที่จะลบ เช่น "/uploads/abc.jpg"

        if (!image) {
            const resData = await resMsg.onMessage_Response(0, 40000)
            return res.status(400).json(resData)
        }

        const doc = await pdpa.onQuery({ _id: new mongo.ObjectId(id) })
        if (!doc) {
            const resData = await resMsg.onMessage_Response(0, 40400)
            return res.status(404).json(resData)
        }

        const updatedImages = (doc.pdpa_img || []).filter(img => img !== image)

        const updated = await pdpa.onUpdate(
            { _id: id },
            { pdpa_img: updatedImages }
        )

        const resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = updated
        res.status(200).json(resData)
    } catch (err) {
        console.error(err)
        const resData = await resMsg.onMessage_Response(0, 50000)
        res.status(500).json(resData)
    }
};
exports.onAddPictures = async function (req, res) {
    try {
        const { id } = req.params
        const imagePaths = req.files.map(file => `/uploads/${file.filename}`)

        if (!imagePaths.length) {
            const resData = await resMsg.onMessage_Response(0, 40000)
            return res.status(400).json(resData)
        }

        const updated = await pdpa.onAddPicture(
            { _id: new mongo.ObjectId(id) },
            imagePaths
        )

        if (!updated) {
            const resData = await resMsg.onMessage_Response(0, 40400)
            return res.status(404).json(resData)
        }

        const resData = await resMsg.onMessage_Response(0, 20000)
        resData.data = updated
        res.status(200).json(resData)
    } catch (err) {
        console.error(err)
        const resData = await resMsg.onMessage_Response(0, 50000)
        res.status(500).json(resData)
    }
};


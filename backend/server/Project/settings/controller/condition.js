var mongo = require('mongodb');
var objSchema = require('../models/condition.model');
var Type = require('../../../Project/candidate/models/type.model');

exports.onQuery = async function (query) {
    return new Promise((resolve, reject) => {
        objSchema
            .findOne(query)
            .populate([
            ])
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            })
    });
}

exports.onQuerys = async function (query) {
    return new Promise((resolve, reject) => {
        objSchema
            .find(query)
            .sort({_id:-1})
            .populate({
                path: 'type',
                select: 'type_name'
            })
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            })
    });
}

exports.onCreate = async function (data) {
    if (data.type && typeof data.type === 'string') {
        const foundType = await Type.findOne({ type_name: data.type });
        data.type = foundType._id;
    }

    const newCondition = new objSchema(data);
    const savedDoc = await newCondition.save();

    return objSchema.findById(savedDoc._id).populate('type').exec();
};

exports.onUpdatepicture = async function (query, data) {
    return new Promise((resolve, reject) => {
        objSchema
            .findOneAndUpdate(query, data, { new: true, upsert: false })
            .populate('type')
            .exec((err, doc) => {
                if (err) reject(err);
                else resolve(doc);
            });
    });
};

exports.onUpdate = async function (query, data) {
    return new Promise((resolve, reject) => {
        objSchema
            .findOneAndUpdate(query, data, { new: true, upsert: false })
            .populate('type')
            .exec((err, doc) => {
                if (err) reject(err);
                else resolve(doc);
            });
    });
};

exports.onUpdateimg = async function (query, data) {
    return new Promise((resolve, reject) => {
        objSchema
            .findOneAndUpdate(query, data, { new: true })
            .lean()
            .exec((err, doc) => {
                if (err) return reject(err);
                resolve(doc);
            });
    });
};

exports.onDelete = async function (query) {
    return new Promise((resolve, reject) => {
        objSchema
            .remove(query)
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            });
    });
}
exports.onDeletepicture = async function (query) {
    return new Promise((resolve, reject) => {
        objSchema
            .findOneAndUpdate(query, { condition_img: null }, { new: true })
            .lean()
            .exec((err, doc) => {
                if (err) return reject(err);
                resolve(doc);
            });
    });
}
exports.onAddPictures = async function (query, images) {
    return new Promise((resolve, reject) => {
        objSchema
            .findOneAndUpdate(query, { $push: { condition_imgs: { $each: images } } }, { new: true })
            .lean()
            .exec((err, doc) => {
                if (err) return reject(err);
                resolve(doc);
            });
    });
}
exports.onRemovePicture = async function (query, imagePath) {
    return new Promise((resolve, reject) => {
        objSchema
            .findOneAndUpdate(query, { $pull: { condition_imgs: imagePath } }, { new: true })
            .lean()
            .exec((err, doc) => {
                if (err) return reject(err);
                resolve(doc);
            });
    });
}
exports.onRemoveOnePicture = async function (query, imagePath) {
    return new Promise((resolve, reject) => {
        objSchema
            .findOneAndUpdate(query, { $pull: { condition_imgs: imagePath } }, { new: true })
            .lean()
            .exec((err, doc) => err ? reject(err) : resolve(doc));
    });
};


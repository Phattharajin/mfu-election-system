
var mongo = require('mongodb');
var objSchema = require('../models/setter.model');

exports.onQuerys = function(request, response, next) {
    return SomeTimeModel.find(filter)
        .lean()
        .exec()                   // no callback here
        .then(docs => docs)       // pass docs through
        .catch(err => Promise.reject(err));
};

exports.onQuerys = async function (query) {
    return new Promise((resolve, reject) => {
        objSchema
            .find(query)
            .sort({_id:-1})
            .populate({
                path: 'title',
                select: 'event_name'
            })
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
    return new Promise((resolve, reject) => {
        var objSchemas = new objSchema(data);
        objSchemas.save(function (err, doc) {
            err ? reject(err) : resolve(doc);
        });
    });
}

exports.onUpdate = async function (query,data) {
    return new Promise((resolve, reject) => {
        objSchema
            .findOneAndUpdate(query, data, { new: true, returnOriginal: false, upsert: true })
            .populate([
            ])
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            });
    });
}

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
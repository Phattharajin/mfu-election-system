
var mongo = require('mongodb');
var objSchema = require('../models/event.model');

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
    console.log("Querying:", query);
    return new Promise((resolve, reject) => {
        objSchema
            .find(query)
            .sort({ _id: -1 })
            .populate([])
            .lean()
            .exec(function (err, doc) {
                if (err) {
                    console.error("MongoDB query error:", err);
                    reject(err);
                } else {
                    console.log("MongoDB query result:", doc);
                    resolve(doc);
                }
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
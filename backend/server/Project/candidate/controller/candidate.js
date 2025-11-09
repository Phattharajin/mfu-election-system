var mongo = require('mongodb');
var candidateSchema = require('../models/candidate.model');

exports.onQuery = async function (query) {
    return candidateSchema.findOne(query)
        .populate([
        ])
        .lean()
        .exec();
}

exports.onQuerys = async function (query) {
    return new Promise((resolve, reject) => {
        candidateSchema
            .find(query)
            .sort({ _id: -1 })
            .populate({
                path: 'accountID',
                select: 'studentId name role',
                populate: [
                    { path: 'department', select: 'department_name' },
                    { path: 'major', select: 'major_name -_id' },
                    { path: 'role', select: 'role_name -_id' }
                ]
            })
            .populate({ path: 'type', select: '-_id type_name '})
            .populate({ path: 'gpaxtype', select: '-_id gpaxtype_name'})
            .populate({ path: 'status', select: '-_id status_name'})
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            });
    });
};

exports.hasRegistered = async function (accountId) {
    const existing = await candidateSchema.findOne({ accountId });
    return !!existing;
};



exports.onCreate = async function (data) {
    return new Promise((resolve, reject) => {
        var newCandidate = new candidateSchema(data);
        newCandidate.save(function (err, doc) {
            err ? reject(err) : resolve(doc);
        });
    });
}

exports.onUpdate = async function (query, data) {
    return new Promise((resolve, reject) => {
        candidateSchema
            .findOneAndUpdate(query, data, { new: true, returnOriginal: false, upsert: true })
            .findOneAndUpdate(query, data, { new: true, upsert: false })
            .populate([
                'type',
                'gpaxtype',
                'status'
            ])
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            });
    });
}

exports.onUpdateAlternative = async function (query, data) {
    return new Promise((resolve, reject) => {
        candidateSchema
            .findOneAndUpdate(query, data, { new: true, returnOriginal: false, upsert: true })
            .findOneAndUpdate(query, data, { new: true, upsert: false })
            .populate({
                path: 'accountID',
                select: 'studentId name',
                populate: [
                    { path: 'department', select: 'department_name -_id' },
                    { path: 'major',      select: 'major_name      -_id' }
                ]
            })
            .populate({ path: 'type',      select: '-_id type_name'    })
            .populate({ path: 'gpaxtype',  select: '-_id gpaxtype_name'})
            .populate({ path: 'status',    select: '-_id status_name'   })
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            });
    });
}


exports.onDelete = async function (query) {
    return new Promise((resolve, reject) => {
        candidateSchema
            .remove(query)
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            });
    });
}
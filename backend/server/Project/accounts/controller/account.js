'use strict';
var mongo = require('mongodb');
var  Information_Accounts = require('../models/account.model');
const Role = require('../models/role.model');
const Department = require('../../../Project/campus/models/department.model');
const Major = require('../../../Project/campus/models/major.model');


// Replace RoleSchema with your actual Account model (e.g., accountModel)
exports.onQuery = async function (query) {
    return new Promise((resolve, reject) => {
        Information_Accounts
            .findOne(query)
            .populate({ path: 'department', select: '-_id department_name department_color' })
            .populate({ path: 'major', select: '-_id major_code major_name' })
            .populate({ path: 'role', select: 'role_name' })
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            });
    });
};

exports.onQueryrole = async function (query) {
    return new Promise((resolve, reject) => {
        Information_Accounts
            .findOne(query)
            .lean()
            .exec((err, doc) => {
                if (err) reject(err);
                else resolve(doc);
            });
    });
};

exports.onQuerys = async function (query) {
    return new Promise((resolve, reject) => {
        Information_Accounts
            .find(query)
            .populate({ path: 'department', select: '-_id department_name department_color' })
            .populate({ path: 'major', select: '-_id major_code major_name' })
            .populate({ path: 'role', select: '-_id role_name' })
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            });
    });
};

exports.onCreate = async function (data) {
    return new Promise((resolve, reject) => {
        const newAccount = new Information_Accounts(data);
        newAccount.save(function (err, doc) {
            err ? reject(err) : resolve(doc);
        });
    });
};

exports.onUpdate = async function (query, data) {
    return new Promise((resolve, reject) => {
        Information_Accounts
            .findOneAndUpdate(query, data, { new: true })
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            });
    });
}

exports.onDelete = async function (query) {
    return new Promise((resolve, reject) => {
        Information_Accounts
            .remove(query)
            .lean()
            .exec(function (err, doc) {
                err ? reject(err) : resolve(doc);
            });
    });
}
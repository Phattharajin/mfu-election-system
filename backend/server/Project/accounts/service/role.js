'use strict';
var mongo = require('mongodb');
var role = require('../controller/role');
var RoleSchema = require('../models/role.model');
var Information_Accounts = require('../models/account.model');
const major = require("../../campus/controller/major");
const resMsg = require("../../settings/service/message");
const account = require("../controller/account");
const candidate = require("../../candidate/controller/candidate");

exports.onQuery = async function (request, response, next) {
    try {

        var querys = {};
        const doc = await role.onQuery(querys);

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

        const doc = await role.onQuerys(querys);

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
        const doc = await role.onCreate(request.body);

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
        const { id, role } = request.body;

        if (!id || !role) {
            return response.status(400).json({ message: 'Missing id or role' });
        }

        const query = { _id: new mongo.ObjectId(id) };
        const update = { role: new mongo.ObjectId(role) };

        const doc = await account.onUpdate(query, update);

        if (!doc) {
            const resData = await resMsg.onMessage_Response(0, 40400);
            resData.message = 'User not found or update failed';
            return response.status(404).json(resData);
        }

        const resData = await resMsg.onMessage_Response(0, 20000);
        resData.data = doc;
        return response.status(200).json(resData);

    } catch (error) {
        console.error('[Update Role Error]', error);
        const resData = await resMsg.onMessage_Response(0, 50000);
        return response.status(500).json(resData);
    }
};

exports.onDelete = async function (request, response, next) {
    try {

        var query = {};
        query._id = new mongo.ObjectId(request.body.id)
        const doc = await role.onDelete(query);

        var resData = await resMsg.onMessage_Response(0,20000)
        resData.data = doc
        response.status(200).json(resData);

    } catch (err) {

        var resData = await resMsg.onMessage_Response(0,40400)
        response.status(404).json(resData);
    }

};

exports.getAccountsByRole = async function (roleId) {
    return new Promise((resolve, reject) => {
        Information_Accounts
            .find({ role: roleId }) // role is ObjectId
            .populate([
                { path: 'department', select: 'department_name' },
                { path: 'major', select: 'major_name' },
                { path: 'role', select: 'role_name' }
            ])
            .lean()
            .exec((err, doc) => err ? reject(err) : resolve(doc));
    });
};

exports.getAccountsByRoleName = async function (roleName) {
    return new Promise(async (resolve, reject) => {
        try {
            const role = await RoleSchema.findOne({ role_name: roleName }).lean();

            if (!role) return reject(new Error('Role not found'));

            const accounts = await this.getAccountsByRole(role._id);
            resolve(accounts);
        } catch (err) {
            reject(err);
        }
    });
};

exports.roleExists = async function (roleName) {
    return new Promise((resolve, reject) => {
        RoleSchema
            .findOne({ role_name: roleName })
            .lean()
            .exec(function (err, doc) {
                if (err) {
                    reject(err);
                } else {
                    resolve(!!doc);
                }
            });
    });
}




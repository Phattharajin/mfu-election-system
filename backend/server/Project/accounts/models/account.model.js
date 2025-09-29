'use strict';
var mongoose    = require('mongoose');
var Schema      = mongoose.Schema;


var Information_AccountsSchema  = new Schema({
    email                       : {type: String, default: null},
    name                        : {type: String, default: null},
    studentId                   : {type: String, default: null},
    department                  : {type: Schema.ObjectId, ref: 'departments', default: null},
    major                       : {type: Schema.ObjectId, ref: 'majors', default: null},
    role                        : {type: Schema.ObjectId, ref: 'role', default: null},
    status                      : {type: Number, default: 0},
    accessToken                 : {type: String, default: null},
    tokenExpiration             : {type: Date, default: null}

});

var information_Accounts = mongoose.model('accounts', Information_AccountsSchema, 'accounts');
module.exports =  information_Accounts;


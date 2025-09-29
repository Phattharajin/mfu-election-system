'use strict';
var mongoose    = require('mongoose');
var Schema      = mongoose.Schema;


var RoleSchema  = new Schema({
    role_name               : {type: String, default: null},
});


var roleSchema = mongoose.model('role', RoleSchema, 'role');
module.exports = roleSchema;

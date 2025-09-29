'use strict';

var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var DepartmentSchema = new Schema({

    department_name          : {type: String, default: null},
    department_color         : {type: String, default: null},

});

var department = mongoose.model('departments', DepartmentSchema, 'departments');
module.exports = department;

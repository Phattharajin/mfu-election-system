'use strict';

var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var MajorSchema = new Schema({

        major_code          : {type: String, default: null},
        major_name          : {type: String, default: null},

});

var major = mongoose.model('majors', MajorSchema, 'majors');
module.exports = major;

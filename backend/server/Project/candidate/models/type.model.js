'use strict';

var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var TypeSchema = new Schema({
    type_name           : {type: String, default: null,}
});

var canditype = mongoose.model('type', TypeSchema, 'type');
module.exports = canditype;
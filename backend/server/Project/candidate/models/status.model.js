'use strict';

var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var StatusSchema = new Schema({
    status_name         : { type: String, default: null },
});

var status = mongoose.model('Status', StatusSchema, 'Status');
module.exports = status;
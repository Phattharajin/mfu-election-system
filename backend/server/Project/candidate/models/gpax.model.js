'use strict';

var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var GpaxTypeSchema = new Schema({
    gpaxtype_name           : {type: String, default: null}
});


var gpaxtype = mongoose.model('gpaxtype', GpaxTypeSchema, 'gpaxtype');
module.exports = gpaxtype;
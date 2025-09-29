'use strict';

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PDPASchema = new Schema({
    pdpa_header                 : {type: String, default: null, unique: true},
    redio_label                 : { type: String, default: null },
    massage                     : { type: String, default: null },
    pdpa_img                    : [{ type: String, default: null }]

});

const PDPA = mongoose.model('pdpa', PDPASchema, 'pdpa');
module.exports = PDPA;
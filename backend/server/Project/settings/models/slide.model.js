'use strict';

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const SlideSchema = new Schema({
    slide_header                 : {type: String, default: null, unique: true},
    slide_label                  : { type: String, default: null },
    link                         : { type: String, default: null },
    slide_img                    : { type: String, default: null }
});

const Slide = mongoose.model('slide', SlideSchema, 'slide');
module.exports = Slide;
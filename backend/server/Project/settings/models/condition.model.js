'use strict';

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ConditionSchema = new Schema({
    condition_header : { type: String, default: null, unique: true },
    type             : { type: Schema.ObjectId, ref: 'type', default: null },
    condition_imgs   : [{ type: String }]
});


const Condition = mongoose.model('condition', ConditionSchema, 'condition');
module.exports = Condition;
'use strict';

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const SetterSchema = new Schema({

    title               : {type: Schema.ObjectId, ref: 'event_type', default: null},
    type                : {type: Schema.ObjectId, ref: 'type', default: null},
    startDate           : {type: Date, required: true},
    endDate             : {type: Date, required: true}

});

const Setter = mongoose.model('setters', SetterSchema, 'setters');
module.exports = Setter;
'use strict';

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const EventTypeSchema = new Schema({

    event_name                    : {type: String, default: null, unique: true}
});

const Event = mongoose.model('event_type', EventTypeSchema, 'event_type');
module.exports = Event;
'use strict';

var mongoose = require('mongoose');
const {mongo} = require("mongoose");
var Schema = mongoose.Schema;

var CandidateSchema = new Schema({


    year                        : {type: Number, default: null},
    accountID                   : {type: Schema.ObjectId, ref: 'accounts', default: null},
    line                        : {type: String, default: null},
    gpax                        : {type: Number, default: null},
    type                        : {type: Schema.ObjectId, ref: 'type'},
    gpaxtype                    : {type: Schema.ObjectId, ref: 'gpaxtype'},
    picture                     : {type: String, default: null},
    transcript                  : {type: String, default: null},
    policy                      : {type: String, default: null},
    status                      : {type: Schema.ObjectId, ref: 'Status', default: new mongo.ObjectId("685d149a2435685988f5f232")},
    event                       : {type: Schema.ObjectId, ref: 'event_type'},

});

var candidate = mongoose.model('candidate', CandidateSchema, 'candidate');
module.exports = candidate;


'use strict';

var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var VoteSchema = new Schema({

    timeStamp : { type: Date, default: Date.now },
    year      : { type: Number, default: null },
    people    : { type: Schema.ObjectId, ref: 'accounts', default: null },
    candidate : { type: Schema.ObjectId, ref: 'candidate', default: null },
    abstain   : { type: Boolean, default: false },
    type      : { type: Schema.ObjectId, ref: 'candidateType', default: null }

});

var vote = mongoose.model('votes', VoteSchema, 'votes');
module.exports = vote;
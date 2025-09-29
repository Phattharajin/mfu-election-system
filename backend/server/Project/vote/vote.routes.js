const express = require('express');
const router = express.Router();

const vote = require("./service/vote");
const candidate = require("../candidate/service/candidate");
const account = require("../accounts/service/account");
const setter = require("../settime/service/setter");

// Core vote APIs
router.get("/vote", vote.onQuery);
router.get("/voteall", vote.onQuerys);
router.post("/vote", vote.onCreate);
router.delete("/vote", vote.onDelete);
// Voting endpoint (people vote for a candidate)
router.post('/vote/send',candidate.onCheckCandidate, vote.onSendVote);
router.post('/vote/abstain', vote.onAbstainVote);
router.get('/vote/check', vote.onCheckStatus);
// Optional: vote count per candidate
router.get("/vote/count",vote.getVoteCounts);

module.exports = router;

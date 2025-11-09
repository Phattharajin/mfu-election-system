const express = require('express');
const router = express.Router();

const Account = require("./service/account");
const role = require('./service/role');

router.get('/role', role.onQuery);
router.get('/roles', role.onQuerys);
router.post('/role', role.onCreate);
router.put('/role', role.onUpdate);
router.delete('/role', role.onDelete);
router.get('/role/:roleName/accounts', role.getAccountsByRoleName);

router.get('/account', Account.onQuerys);
router.delete('/accounts', Account.onDelete);
router.post('/accounts/check', Account.onCheckRoleCommittee, Account.sendCommitteeResponse);
router.post('/accounts/checkadmin', Account.onCheckRoleAdmin, Account.sendAdminResponse);
router.post('/signin', Account.verifyIdTokenGoogle, Account.SignIn);
router.get('/auth/google/callback', Account.googleOAuthCallback);

router.get('/student/:studentID', Account.onGetByStudentID);
router.post('/account/checkID', Account.onCheckStudentID);
router.put('/account/:id/major', Account.onUpdatemajor);
module.exports = router;

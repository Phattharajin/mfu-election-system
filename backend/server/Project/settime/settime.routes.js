const express = require('express');
const router = express.Router();

const event = require("./service/event");
const setter = require("./service/setter");
const Account = require("../accounts/service/account");


router.get("/event", event.onQuerys);
router.post("/event", event.onCreate);
router.put("/event", event.onUpdate);
router.delete("/event", event.onDelete);

router.get("/setter", setter.onQuerys);
//router.post("/setter",Account.onCheckRoleAdmin, setter.onCreate);
router.post("/setter", setter.onCreate);
router.put("/setter", setter.onUpdate);
router.delete("/setter", setter.onDelete);
router.get("/checkevent", setter.onCheckEvent);
router.post("/checksetter", setter.onCheckSetter, (req, res) => {
    res.status(200).json({ message: "Setter check passed" });
});

module.exports = router;
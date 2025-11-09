const express = require('express');
const router = express.Router();

const major = require("./service/major");
const department = require("./service/department");
// Remove or comment out this line
// const accountRoutes = require("./accounts/accounts.routes");

router.get("/major", major.onQuerys);
router.post("/major", major.onCreate);
router.put("/major", major.onUpdate);
router.delete("/major", major.onDelete);

router.get("/department", department.onQuerys);
router.post("/department", department.onCreate);
router.put("/department", department.onUpdate);
router.delete("/department", department.onDelete);

// Remove or comment out this line
// router.use('/accounts', accountRoutes);

module.exports = router;
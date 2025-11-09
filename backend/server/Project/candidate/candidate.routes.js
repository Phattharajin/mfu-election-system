const express = require('express');
const router = express.Router();
const candidate = require("./service/candidate");
const gpax = require("./service/gpax");
const status = require("./service/status");
const type = require("./service/type");
const Account = require("../accounts/service/account");
const multer = require("multer");
const path = require("path");
const bodyParser = require('body-parser');
const role = require("../accounts/service/role");
const setter = require("../settime/service/setter");

router.use(bodyParser.json());

const storage = multer.diskStorage({
    destination: "public/uploads/",
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

router.put("/candidate/:id/picture", upload.single("image"), candidate.onUpdatepicture);
router.put("/candidate/:id/transcript", upload.single("image"), candidate.onUpdateTranscript);
router.get("/candidate/:name", candidate.onQuery);
router.get("/candidates", candidate.onQuerys);
router.get("/candidates/all", candidate.onCheckCandidate,candidate.onCandidate);
router.post("/candidate",candidate.onRegisterCandidate);
router.post("/candidate/admin-add",candidate.onAddCandidateByAdmin);
router.put("/candidate/change", candidate.onChangeStatusCandidate, );
router.put("/candidate", candidate.onUpdate);
router.delete("/candidate", candidate.onDelete);
//router.get('/check/:accountID', candidate.checkRegistrationStatus);
router.post('/candidate/check', candidate.checkRegistrationStatus);
router.post('/getMyCandidateByAccountID', candidate.getMyByAccountID)

router.get("/gpax", gpax.onQuerys);
router.post("/gpax", Account.onQuerys,gpax.onCreate);
router.put("/gpax", gpax.onUpdate);
router.delete("/gpax", gpax.onDelete);

router.get("/status", status.onQuerys);
router.post("/status", status.onCreate);
router.put("/status", status.onUpdate);
router.delete("/status", status.onDelete);

router.get("/type", type.onQuerys);
router.post("/type", type.onCreate);
router.put("/type", type.onUpdate);
router.delete("/type", type.onDelete);


module.exports = router;

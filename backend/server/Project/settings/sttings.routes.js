const express = require('express');
const router = express.Router();
const message = require("./service/message");
const verification = require("./service/verification");
const pdpa = require("./service/pdpa");
const slide = require("./service/slide");
const condition = require("./service/condition");
const multer = require("multer");
const path = require("path");
const Account = require("../accounts/service/account");

const storage = multer.diskStorage({
    destination: "public/uploads/",
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

router.get("/message", message.onQuerys);
router.post("/message", message.onCreate);
router.put("/message", message.onUpdate);
router.delete("/message", message.onDelete);

router.get("/verification", verification.onQuerys);
router.post("/verification", verification.onCreate);
router.put("/verification", verification.onUpdate);
router.delete("/verification", verification.onDelete);

router.get("/pdpa", pdpa.onQuerys);
router.post("/pdpa", pdpa.onCreate);
router.put("/pdpa", pdpa.onUpdate);
router.delete("/pdpa", pdpa.onDelete);
router.put("/pdpa/add-pictures/:id", upload.array("images"), pdpa.onAddPictures);
router.put("/pdpa/replace-pictures/:id", upload.array("images"), pdpa.onUpdatePictures);
router.put("/pdpa/remove-picture/:id", pdpa.onRemovePicture);


router.get("/condition", condition.onQuerys);
router.post("/condition", condition.onCreate);
router.put("/condition",condition.onUpdate);
router.delete("/condition", condition.onDelete);
router.delete("/condition/picture/:id", condition.onDeletepicture);
router.put("/condition/pictures/:id", upload.array("images"), condition.onUpdatepicture);
router.delete("/condition/picture/:id", condition.onDeleteOnePicture);


router.get("/slide", slide.onQuerys);
router.post("/slide", slide.onCreate);
router.put("/slide", slide.onUpdate);
router.delete("/slide", slide.onDelete);
router.put("/slide/picture/:id", upload.single("image"), slide.onUpdatepicture);

module.exports = router;

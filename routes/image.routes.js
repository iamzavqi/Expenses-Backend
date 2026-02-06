const express = require("express");
const router = express.Router();
const imageController = require("../controller/image.controller");

router.get("/:id", imageController.getImage);

module.exports = router;
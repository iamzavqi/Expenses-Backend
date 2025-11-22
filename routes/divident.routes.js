const express = require("express");
const router = express.Router();
const authorization = require("../middleware/auth.middleware");
const auditorblock = require("../middleware/auditorblock.middleware");
const dividentController = require("../controller/divident.controller");

router.get("/getAll", authorization, dividentController.getAll);

router.post("/create", authorization, auditorblock, dividentController.create);
router.patch("/:id", authorization, auditorblock, dividentController.update);
router.delete("/:id", authorization, auditorblock, dividentController.deleteItem)

module.exports = router;

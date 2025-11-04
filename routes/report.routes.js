const express = require("express");
const router = express.Router();
const authorization = require("../middleware/auth.middleware");
const reportController = require("../controller/report.controller");

router.get("/this-month", authorization, reportController.thisMonth);
router.get("/invest-balans", authorization, reportController.investBalans);
router.get("/percent", authorization, reportController.percent);
router.get("/monthly", authorization, reportController.monthly);

module.exports = router;

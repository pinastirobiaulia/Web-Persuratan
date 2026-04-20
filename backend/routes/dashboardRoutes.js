const express = require('express');
const router = express.Router();
const dashboardController = require("../controller/DashboardController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/stats", authMiddleware, dashboardController.getStats);

module.exports = router;

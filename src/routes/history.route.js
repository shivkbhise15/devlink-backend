const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const { getHistory } = require("../controllers/history.controller");

router.get("/", auth, getHistory);

module.exports = router;

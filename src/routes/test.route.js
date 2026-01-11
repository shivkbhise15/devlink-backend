const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");


// router.get("/test", (req, res) => {
//   res.json({ message: "Backend is working!" });
// });
router.get("/protected",authMiddleware, (req, res) => {
  res.json({ message: "you have accessed a protected route! ", user: req.user});
});

module.exports = router;

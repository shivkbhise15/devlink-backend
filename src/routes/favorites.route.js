const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const { createFavorite, getFavorites, deleteFavorite, saveFromSearch } = require("../controllers/favorites.controller");

// Create a favorite
router.post("/", auth, createFavorite);

// Get all favorites of logged-in user
router.get("/", auth, getFavorites);


// Delete a favorite
router.delete("/:id", auth, deleteFavorite);

//savesearh
router.post("/from-search",auth, saveFromSearch);

module.exports = router;

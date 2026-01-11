const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    url: {
        type: String,
    },
    source: {
        type: String,
        default: "custom" // e.g. github, weather, etc.
    },
    meta: {
        type: Object,
        default: {}
    }
}, { timestamps: true });

module.exports = mongoose.model("Favorite", favoriteSchema);

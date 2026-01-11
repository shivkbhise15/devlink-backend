const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  source: { type: String, required: true }, // "github"
  query: { type: String, required: true },
  page: { type: Number, default: 1 },
  per_page: { type: Number, default: 20 },
  cacheHit: { type: Boolean, default: false },
  resultSummary: { type: Object, default: {} }, // small snapshot (e.g. top 5 results)
}, { timestamps: true });

module.exports = mongoose.model("SearchHistory", historySchema);

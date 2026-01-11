const mongoose = require("mongoose");

const cacheSchema = new mongoose.Schema({
  cacheKey: { type: String, required: true, unique: true, index: true },
  source: { type: String, required: true }, // "github"
  responseSnapshot: { type: Object, required: true }, // trimmed results
  createdAt: { type: Date, default: Date.now },
  ttlSeconds: { type: Number, default: 600 } // default 10 minutes
});

// Optional: create a TTL index to remove old cache records automatically
cacheSchema.index({ createdAt: 1 }, { expireAfterSeconds: 0, partialFilterExpression: { ttlSeconds: { $exists: true } } });

module.exports = mongoose.model("CacheEntry", cacheSchema);

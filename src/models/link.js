// backend/src/models/Link.js
const mongoose = require("mongoose");

const linkSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  url: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: v => /^https?:\/\/.+/.test(v),
      message: props => `${props.value} is not a valid URL`
    }
  },
  description: { type: String, default: "" },
  tags: { type: [String], default: [] },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model("Link", linkSchema);

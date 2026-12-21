const mongoose = require("mongoose");

const quickActivitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  description: {
    type: String,
    default: "",
  },

  type: {
    type: String,
    required: true,
  },

  valueInHours: {
    type: Number,
    required: true,
    min: 0,
  },

  startTime: {
    type: String,
    default: "",
  },

  endTime: {
    type: String,
    default: "",
  },

  maxParticipants: {
    type: Number,
    default: null,
    min: 1,
  },

  comments: {
    type: String,
    default: "",
  },

  created: {
    type: Date,
    default: Date.now,
  },

  updated: {
    type: Date,
    default: Date.now,
  },
});

const QuickActivity = mongoose.model(
  "QuickActivity",
  quickActivitySchema,
);

module.exports = QuickActivity;
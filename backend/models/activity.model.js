const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: "" },
  type: { type: String, required: true },
  valueInHours: { type: Number, required: true },
  url: { type: String, default: "" },
  startDate: {
    type: Date,
  },
  dueDate: { type: Date },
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
  created: { type: Date, default: Date.now },
  updated: { type: Date, default: Date.now },
});

const Activity = mongoose.model("Activity", activitySchema);
module.exports = Activity;

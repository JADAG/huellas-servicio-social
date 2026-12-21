const mongoose = require("mongoose");

const talkParticipantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    sex: {
      type: String,
      trim: true,
      default: "",
    },

    age: {
      type: Number,
      min: 0,
    },

    email: {
      type: String,
      trim: true,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    followUp: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    _id: false,
  },
);

const talkSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: Date,
      required: true,
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    participants: {
      type: [talkParticipantSchema],
      default: [],
    },

    entrySurvey: {
      type: Boolean,
      default: false,
    },

    exitSurvey: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const Talk = mongoose.model("Talk", talkSchema);

module.exports = Talk;
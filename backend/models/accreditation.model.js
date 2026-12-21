const mongoose = require("mongoose");

const accreditationSchema = new mongoose.Schema(
  {
    studentRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    type: {
      type: String,
      enum: [
        "EVENT",
        "INDUCTION",
        "IDENTIFICATION",
        "STERILIZATION",
        "ADOPTION",
        "ADOPTION_MODULE",
        "TALK",
        "CAMPAIGN",
        "MEDIA",
        "SOCIAL_MEDIA",
        "DONATION",
        "ADMINISTRATIVE",
      ],
      required: true,
    },
    eventType: {
        type: String,
        enum: ["GENERAL", "SHELTER_CLEANING"],
        required: false,
      },

    date: {
      type: Date,
      required: true,
    },

    trialStartDate: {
        type: Date,
        required: false,
    },
      
      trialEndDate: {
        type: Date,
        required: false,
    },

    evidenceUrl: {
      type: String,
      default: "",
    },

    hoursPerformed: {
      type: Number,
      default: 0,
      min: 0,
    },

    quantity: {
        type: Number,
        default: 0,
        min: 0,
    },

    participantsCount: {
        type: Number,
        default: 0,
        min: 0,
    },
    animalsEnrolled: {
        type: Number,
        default: 0,
        min: 0,
    },
    infrastructureAvailable: {
        type: Boolean,
        default: false,
    },
    reactionsCount: {
        type: Number,
        default: 0,
        min: 0,
    },
    donationAmount: {
        type: Number,
        default: 0,
        min: 0,
    },
    hoursAccredited: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    comments: {
      type: String,
      default: "",
    },

    activityRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Activity",
      required: false,
    },
    identificationRef: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Identification",
        required: false,
      },
  },
  {
    timestamps: true,
  },
);

const Accreditation = mongoose.model(
  "Accreditation",
  accreditationSchema,
);

module.exports = Accreditation;
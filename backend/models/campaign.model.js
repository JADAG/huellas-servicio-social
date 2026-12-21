const mongoose = require("mongoose");

const campaignSchema = new mongoose.Schema(
  {
    responsibleName: {
      type: String,
      required: true,
      trim: true,
    },

    responsibleAge: {
      type: Number,
      min: 0,
    },

    responsibleGender: {
      type: String,
      trim: true,
      default: "",
    },

    street: {
      type: String,
      trim: true,
      default: "",
    },

    neighborhood: {
      type: String,
      trim: true,
      default: "",
    },

    municipality: {
      type: String,
      trim: true,
      default: "",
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

    payment: {
      type: String,
      trim: true,
      default: "",
    },

    howDidYouHearAboutHuellas: {
      type: String,
      trim: true,
      default: "",
    },

    socialNetwork: {
      type: String,
      trim: true,
      default: "",
    },

    socialAccount: {
      type: String,
      trim: true,
      default: "",
    },

    recommendedHuellasOnSocialMedia: {
      type: Boolean,
      default: false,
    },

    petName: {
      type: String,
      required: true,
      trim: true,
    },

    species: {
      type: String,
      enum: ["DOG", "CAT"],
      required: true,
    },

    petGender: {
      type: String,
      trim: true,
      default: "",
    },

    breed: {
      type: String,
      trim: true,
      default: "",
    },

    size: {
      type: String,
      trim: true,
      default: "",
    },

    petAge: {
      type: Number,
      min: 0,
    },

    weight: {
      type: Number,
      min: 0,
    },

    sterilizationDate: {
      type: Date,
    },

    sterilizationLocation: {
      type: String,
      trim: true,
      default: "",
    },

    campaignType: {
      type: String,
      trim: true,
      default: "",
    },

    veterinarian: {
      type: String,
      trim: true,
      default: "",
    },

    comments: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const Campaign = mongoose.model(
  "Campaign",
  campaignSchema,
);

module.exports = Campaign;
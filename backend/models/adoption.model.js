const mongoose = require("mongoose");

const adoptionSchema = new mongoose.Schema(
  {
    // Información del responsable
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

    recoveryFee: {
      type: Number,
      min: 0,
      default: 0,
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

    // Información del animal
    animalPhotoUrl: {
      type: String,
      trim: true,
      default: "",
    },

    animalName: {
      type: String,
      required: true,
      trim: true,
    },

    species: {
      type: String,
      enum: ["DOG", "CAT"],
      required: true,
    },

    animalGender: {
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

    animalAge: {
      type: Number,
      min: 0,
    },

    weight: {
      type: Number,
      min: 0,
    },

    // Proceso de adopción
    trialStartDate: {
      type: Date,
    },

    trialComments: {
      type: String,
      trim: true,
      default: "",
    },

    definitiveStartDate: {
      type: Date,
    },

    definitiveComments: {
      type: String,
      trim: true,
      default: "",
    },

    formatUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const Adoption = mongoose.model(
  "Adoption",
  adoptionSchema,
);

module.exports = Adoption;
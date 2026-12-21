const mongoose = require("mongoose");

const identificationSchema = new mongoose.Schema(
  {
    linkerName: {
      type: String,
      required: true,
      trim: true,
    },

    studentRef: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: false,
      },

    responsibleName: {
      type: String,
      required: true,
      trim: true,
    },

    species: {
      type: String,
      enum: ["DOG", "CAT"],
      required: true,
    },

    animalName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    plateDesign: {
      type: String,
      trim: true,
      default: "",
    },

    material: {
      type: String,
      enum: ["STEEL", "ALUMINUM"],
      required: true,
    },

    huellasCost: {
      type: Number,
      min: 0,
      default: 0,
    },

    providerCost: {
      type: Number,
      min: 0,
      default: 0,
    },

    paymentProofUrl: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      trim: true,
      default: "PENDING",
    },
  },
  {
    timestamps: true,
  },
);

const Identification = mongoose.model(
  "Identification",
  identificationSchema,
);

module.exports = Identification;
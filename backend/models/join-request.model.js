const mongoose = require("mongoose");

const joinRequestSchema = new mongoose.Schema(
  {
    applicantType: {
      type: String,
      enum: ["GENERAL", "SERVICE_SOCIAL"],
      required: true,
    },

    nombreCompleto: {
      type: String,
      required: true,
      trim: true,
    },

    correo: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    telefono: {
      type: String,
      required: true,
      trim: true,
    },
    fechaNacimiento: {
        type: Date,
        required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

const JoinRequest = mongoose.model(
  "JoinRequest",
  joinRequestSchema,
);

module.exports = JoinRequest;
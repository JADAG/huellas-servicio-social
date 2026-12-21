const mongoose = require("mongoose");

const assignedActivitySchema = new mongoose.Schema(
  {
    activityRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Activity",
    },

    title: {
      type: String,
    },

    type: {
      type: String,
    },

    comments: {
      type: String,
      default: "Sin realizar",
    },

    dueDate: {
      type: Date,
    },

    valueInHours: {
      type: Number,
    },

    validatedHours: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: [
        "registered",
        "attended",
        "absent",
        "validated",
        "cancelled",
      ],
      default: "registered",
    },

    performance: {
      type: String,
      enum: [
        "pending",
        "very_bad",
        "bad",
        "good",
        "very_good",
        "excellent",
        "absent",
      ],
      default: "pending",
    },

    performanceComment: {
      type: String,
      default: "",
    },
  },
  {
    _id: false,
  },
);

const volunteerSchema = new mongoose.Schema(
  {
    authId: {
      type: String,
      required: false,
    },

    volunteerType: {
      type: String,
      enum: ["GENERAL", "SERVICE_SOCIAL"],
      required: true,
      default: "GENERAL",
    },

    volunteerStatus: {
        type: String,
        enum: ["pending", "active", "rejected"],
        default: "pending",
    },

    accountStatus: {
        type: String,
        enum: ["pending", "active", "rejected"],
        default: "pending",
    },

    accountActivated: {
        type: Boolean,
        default: false,
    },

    activationToken: {
        type: String,
        default: null,
    },

    activationTokenExpires: {
        type: Date,
        default: null,
    },

    nombreCompleto: {
      type: String,
      required: true,
      trim: true,
    },

    names: {
      type: String,
      default: "",
      trim: true,
    },

    apellidoPaterno: {
      type: String,
      default: "",
      trim: true,
    },

    apellidoMaterno: {
      type: String,
      default: "",
      trim: true,
    },

    correoPersonal: {
      type: String,
      required: false,
      trim: true,
      lowercase: true,
    },

    telefono: {
      type: String,
      required: true,
      trim: true,
    },

    hasWhatsapp: {
      type: Boolean,
      default: true,
    },

    whatsappNumber: {
      type: String,
      default: "",
      trim: true,
    },

    hasSecondaryContact: {
      type: Boolean,
      default: false,
    },

    secondaryPhone: {
      type: String,
      default: "",
      trim: true,
    },

    fechaNacimiento: {
      type: Date,
      required: true,
    },

    fechaInicioVoluntariado: {
      type: Date,
      default: Date.now,
      required: false,
    },

    occupation: {
      type: String,
      default: "",
      trim: true,
    },

    degrees: [
      {
        level: {
          type: String,
          enum: [
            "preparatoria",
            "tecnico",
            "licenciatura",
            "especialidad",
            "maestria",
            "doctorado",
            "posdoctorado",
          ],
          default: "licenciatura",
        },
        institution: {
          type: String,
          default: "",
          trim: true,
        },
        title: {
          type: String,
          default: "",
          trim: true,
        },
        status: {
          type: String,
          enum: ["completado", "en_curso", "trunco"],
          default: "completado",
        },
      },
    ],

    comoSupisteDeHuellas: {
      type: String,
      required: false,
      trim: true,
      default: "Portal Huellas",
    },

    facebookUsuario: {
      type: String,
      required: false,
      trim: true,
    },

    instagramUsuario: {
      type: String,
      required: false,
      trim: true,
    },

    tiktokUsuario: {
      type: String,
      required: false,
      trim: true,
    },

    xUsuario: {
      type: String,
      required: false,
      trim: true,
    },

    youtubeUsuario: {
      type: String,
      required: false,
      trim: true,
    },

    linkedinUsuario: {
      type: String,
      required: false,
      trim: true,
    },

    cloudUrls: {
      ine: { type: String, default: "" },
      cv: { type: String, default: "" },
      comprobante: { type: String, default: "" },
    },

    consents: {
      reglamento: { type: Boolean, default: false },
      privacidad: { type: Boolean, default: false },
      etica: { type: Boolean, default: false },
      incognito: { type: Boolean, default: false },
      consentimiento: { type: Boolean, default: false },
    },

    onboardingData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    assignedActivities: [assignedActivitySchema],
  },
  {
    timestamps: true,
  },
);

const Volunteer = mongoose.model(
  "Volunteer",
  volunteerSchema,
);

module.exports = Volunteer;
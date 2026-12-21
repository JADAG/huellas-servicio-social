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

const studentSchema = new mongoose.Schema({
  authId: {
    type: String,
    required: false,
  },
  nombreCompleto: {
    type: String,
    required: true,
  },
  names: {
    type: String,
    default: "",
  },
  apellidoPaterno: {
    type: String,
    default: "",
  },
  apellidoMaterno: {
    type: String,
    default: "",
  },
  curp: {
    type: String,
    default: "",
  },
  matricula: {
    type: String,
    required: true,
  },
  correoPersonal: {
    type: String,
    required: false,
  },
  correoInstitucional: {
    type: String,
    required: true,
  },
  escuela: {
    type: String,
    required: true,
  },
  carrera: {
    type: String,
    required: true,
  },
  academicLevel: {
    type: String,
    default: "licenciatura",
  },
  periodType: {
    type: String,
    default: "semestre",
  },
  periodNumber: {
    type: mongoose.Schema.Types.Mixed,
    required: false,
    default: 1,
  },
  semestre: {
    type: mongoose.Schema.Types.Mixed,
    required: false,
    default: "1er Semestre",
  },
  fechaArranque: {
    type: Date,
    default: Date.now,
    required: false,
  },
  fechaConclusion: {
    type: Date,
    required: false,
  },
  nombreAuditor: {
    type: String,
    default: "Coordinación Servicio Social",
    required: false,
  },
  telefono: {
    type: String,
    required: true,
  },
  hasWhatsapp: {
    type: Boolean,
    default: true,
  },
  whatsappNumber: {
    type: String,
    default: "",
  },
  hasSecondaryContact: {
    type: Boolean,
    default: false,
  },
  secondaryPhone: {
    type: String,
    default: "",
  },
  fechaNacimiento: {
    type: Date,
    required: true,
  },
  comoSupisteDeHuellas: {
    type: String,
    required: false,
    default: "Portal Huellas",
  },
  horasCubrir: {
    type: Number,
    default: 480,
    required: false,
  },
  horasAcreditadas: {
    type: Number,
    default: 10,
    required: false,
  },
  horasPendientes: {
    type: Number,
    default: 470,
    required: false,
  },
  cartaAceptacion: {
    type: String,
    default: "pending",
    required: false,
  },
  cartaTermino: {
    type: String,
    default: "pending",
    required: false,
  },
  constanciaPlatica: {
    type: String,
    default: "pending",
    required: false,
  },
  reporteActividades: {
    type: String,
    default: "pending",
    required: false,
  },
  reporteFinal: {
    type: String,
    default: "pending",
    required: false,
  },
  facebookUsuario: {
    type: String,
    required: false,
  },
  instagramUsuario: {
    type: String,
    required: false,
  },
  tiktokUsuario: {
    type: String,
    required: false,
  },
  xUsuario: {
    type: String,
    required: false,
  },
  youtubeUsuario: {
    type: String,
    required: false,
  },
  linkedinUsuario: {
    type: String,
    required: false,
  },
  accountStatus: {
    type: String,
    enum: ["pending", "active", "rejected"],
    default: "pending",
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
}, {
  timestamps: true,
});

const Student = mongoose.model("Student", studentSchema);
module.exports = Student;

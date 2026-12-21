const mongoose = require("mongoose");

const petSchema = new mongoose.Schema({
  orden: { type: Number },
  timestamp_registry: { type: Date, default: Date.now },
  email: { type: String },
  responsibleOwner: { type: String },
  address: { type: String },
  phoneNumbers: { type: String },
  petName: { type: String },
  petType: { type: String },
  petSex: { type: String },
  petRace: { type: String },
  petAge: { type: String },
  lastVaccineDate: { type: Date },
  lastDewormingDate: { type: Date },
  lastPeriod: { type: Date },
  lastLactancy: { type: Date },
  alergies: { type: String },
  hasIdentifier: { type: Boolean, default: false },
  medicalIndications: { type: Boolean, default: false },
  status: { type: String, default: "" },
  folio: { type: String, default: "" },
  appointmentDate: { type: Date },
  created: { type: Date, default: Date.now },
  updated: { type: Date, default: Date.now },
});

const Pet = mongoose.model("Pet", petSchema);
module.exports = Pet;

const mongoose = require("mongoose");

const surveySchema = new mongoose.Schema({
  hasPets: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  petType: { type: String },
  dogCount: { type: Number },
  catCount: { type: Number },
  petIdentified: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  spayedNeutered: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  reasonNotSpayedNeutered: { type: String },
  interestedInSpayNeuterInfo: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  vaccinationUpToDate: { type: Boolean, set: (v) => v === "on" || v === true },
  dewormingFrequency: { type: String },
  vetVisitFrequency: { type: String },
  foodWaterFrequency: { type: String },
  petLivingSpace: { type: String },
  petSpaceConditions: { type: String },
  interestedInAnimalWelfareTalk: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  livingConditionsInColony: { type: String },
  sufficientVeterinaryFacilities: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  petFamilyRelationship: { type: String },
  strayPetsInColony: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  strayPetHealth: { type: String },
  signsOfAbuseOrAbandonment: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  uncontrolledReproduction: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  awarenessOfSpayNeuterCampaigns: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  willingnessToContribute: {
    type: Boolean,
    default: false,
    set: (v) => v === "on" || v === true,
  },
  associatedStudentID: {
    type: String,
    required: false,
  },
  generalComments: { type: String },
});

const Survey = mongoose.model("Survey", surveySchema);

module.exports = Survey;

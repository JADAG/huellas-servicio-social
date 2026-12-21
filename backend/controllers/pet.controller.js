const factory = require("./handler.controller");
const Pet = require("../models/pet.model");

exports.getAllPets = factory.getAll(Pet);
exports.getPet = factory.getOne(Pet);
exports.createPet = factory.createOne(Pet);
exports.updatePet = factory.updateOne(Pet);
exports.deletePet = factory.deleteOne(Pet);

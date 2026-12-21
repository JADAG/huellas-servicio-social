const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const factory = require("./handler.controller");
const Student = require("../models/student.model");
const Contact = require("../models/contact.model");

exports.getAllContacts = factory.getAll(Contact);
exports.getContact = factory.getOne(Contact);
exports.updateContact = factory.updateOne(Contact);
exports.deleteContact = factory.deleteOne(Contact);

exports.createContact = catchAsync(async (req, res, next) => {
  const { contactMail, status, followupDate, followupDateList } = req.body;

  // Search student id by email
  const student = await Student.findOne({ correoInstitucional: contactMail });
  if (!student) {
    return next(
      new AppError("Estudiante no encontrado con el correo proporcionado", 404),
    );
  }

  // Create new contact with associatedStudentID
  const newContact = await Contact.create({
    contactMail,
    associatedStudentID: student._id,
    status,
    followupDate,
    followupDateList,
  });

  res.status(201).json({
    status: "success",
    data: {
      contact: newContact,
    },
  });
});

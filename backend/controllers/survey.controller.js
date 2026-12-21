const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const factory = require("./handler.controller");
const Survey = require("../models/survey.model");
const Student = require("../models/student.model");

// Admin ve todas las encuestas; un estudiante solo las suyas
exports.getAllSurveys = catchAsync(async (req, res) => {
  let filter = {};

  if (req.user.role !== "admin") {
    const student = await Student.findOne({ authId: String(req.user._id) });
    filter = { associatedStudentID: student ? String(student._id) : null };
  }

  const documents = await Survey.find(filter);

  res.status(200).json({
    status: "success",
    results: documents.length,
    data: { documents },
  });
});
exports.getSurvey = factory.getOne(Survey);
exports.updateSurvey = factory.updateOne(Survey);
exports.deleteSurvey = factory.deleteOne(Survey);

exports.createSurvey = catchAsync(async (req, res, next) => {
  const student = await Student.findOne({
    authId: String(req.user._id),
  });
  
  if (!student) {
    return next(new AppError("Student profile not found", 404));
  }
  
  const document = await Survey.create({
    ...req.body,
    associatedStudentID: String(student._id),
  });

  res.status(201).json({
    status: 'success',
    data: { document },
  });
});

exports.getSurveyForm = catchAsync(async (req, res, next) => {
  res.status(200).render('surveyForm', {
    status: 'success',
  });
});

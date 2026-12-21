const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

const Talk = require("../models/talk.model");

exports.createTalk = catchAsync(async (req, res, next) => {
  const {
    name,
    date,
    location,
    participants,
    entrySurvey,
    exitSurvey,
  } = req.body;

  if (!name || !date) {
    return next(
      new AppError(
        "Talk name and date are required",
        400,
      ),
    );
  }

  const talk = await Talk.create({
    name,
    date,
    location,
    participants,
    entrySurvey,
    exitSurvey,
  });

  res.status(201).json({
    status: "success",
    data: {
      document: talk,
    },
  });
});

exports.getAllTalks = catchAsync(async (req, res, next) => {
  const talks = await Talk.find().sort({ date: -1 });

  res.status(200).json({
    status: "success",
    results: talks.length,
    data: {
      documents: talks,
    },
  });
});

exports.getTalk = catchAsync(async (req, res, next) => {
  const talk = await Talk.findById(req.params.id);

  if (!talk) {
    return next(
      new AppError(
        `No talk found with ID ${req.params.id}`,
        404,
      ),
    );
  }

  res.status(200).json({
    status: "success",
    data: {
      document: talk,
    },
  });
});
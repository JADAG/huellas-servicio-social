const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

const Adoption = require("../models/adoption.model");

exports.createAdoption = catchAsync(async (req, res, next) => {
  const {
    responsibleName,
    responsibleAge,
    responsibleGender,
    street,
    neighborhood,
    municipality,
    email,
    phone,
    recoveryFee,
    howDidYouHearAboutHuellas,
    socialNetwork,
    socialAccount,
    recommendedHuellasOnSocialMedia,
    animalPhotoUrl,
    animalName,
    species,
    animalGender,
    breed,
    size,
    animalAge,
    weight,
    trialStartDate,
    trialComments,
    definitiveStartDate,
    definitiveComments,
    formatUrl,
  } = req.body;

  if (!responsibleName || !animalName || !species) {
    return next(
      new AppError(
        "Responsible name, animal name and species are required",
        400,
      ),
    );
  }

  const adoption = await Adoption.create({
    responsibleName,
    responsibleAge,
    responsibleGender,
    street,
    neighborhood,
    municipality,
    email,
    phone,
    recoveryFee,
    howDidYouHearAboutHuellas,
    socialNetwork,
    socialAccount,
    recommendedHuellasOnSocialMedia,
    animalPhotoUrl,
    animalName,
    species,
    animalGender,
    breed,
    size,
    animalAge,
    weight,
    trialStartDate,
    trialComments,
    definitiveStartDate,
    definitiveComments,
    formatUrl,
  });

  res.status(201).json({
    status: "success",
    data: {
      document: adoption,
    },
  });
});

exports.getAllAdoptions = catchAsync(async (req, res, next) => {
  const adoptions = await Adoption.find().sort({
    trialStartDate: -1,
  });

  res.status(200).json({
    status: "success",
    results: adoptions.length,
    data: {
      documents: adoptions,
    },
  });
});

exports.getAdoption = catchAsync(async (req, res, next) => {
  const adoption = await Adoption.findById(req.params.id);

  if (!adoption) {
    return next(
      new AppError(
        `No adoption found with ID ${req.params.id}`,
        404,
      ),
    );
  }

  res.status(200).json({
    status: "success",
    data: {
      document: adoption,
    },
  });
});

exports.completeAdoption = catchAsync(async (req, res, next) => {
    const { definitiveStartDate, definitiveComments } = req.body;
  
    if (!definitiveStartDate) {
      return next(
        new AppError(
          "Definitive adoption date is required",
          400,
        ),
      );
    }
  
    const adoption = await Adoption.findById(
      req.params.id,
    );
  
    if (!adoption) {
      return next(
        new AppError(
          `No adoption found with ID ${req.params.id}`,
          404,
        ),
      );
    }
  
    if (adoption.definitiveStartDate) {
      return next(
        new AppError(
          "This adoption has already been completed",
          400,
        ),
      );
    }
  
    adoption.definitiveStartDate = definitiveStartDate;
    adoption.definitiveComments =
      definitiveComments || "";
  
    await adoption.save();
  
    res.status(200).json({
      status: "success",
      data: {
        document: adoption,
      },
    });
  });
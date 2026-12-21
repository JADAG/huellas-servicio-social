const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

const Campaign = require("../models/campaign.model");

exports.createCampaign = catchAsync(async (req, res, next) => {
  const {
    responsibleName,
    responsibleAge,
    responsibleGender,
    street,
    neighborhood,
    municipality,
    email,
    phone,
    payment,
    howDidYouHearAboutHuellas,
    socialNetwork,
    socialAccount,
    recommendedHuellasOnSocialMedia,
    petName,
    species,
    petGender,
    breed,
    size,
    petAge,
    weight,
    sterilizationDate,
    sterilizationLocation,
    campaignType,
    veterinarian,
    comments,
  } = req.body;

  if (!responsibleName || !petName || !species) {
    return next(
      new AppError(
        "Responsible name, pet name and species are required",
        400,
      ),
    );
  }

  const campaign = await Campaign.create({
    responsibleName,
    responsibleAge,
    responsibleGender,
    street,
    neighborhood,
    municipality,
    email,
    phone,
    payment,
    howDidYouHearAboutHuellas,
    socialNetwork,
    socialAccount,
    recommendedHuellasOnSocialMedia,
    petName,
    species,
    petGender,
    breed,
    size,
    petAge,
    weight,
    sterilizationDate,
    sterilizationLocation,
    campaignType,
    veterinarian,
    comments,
  });

  res.status(201).json({
    status: "success",
    data: {
      document: campaign,
    },
  });
});

exports.getAllCampaigns = catchAsync(async (req, res, next) => {
  const campaigns = await Campaign.find().sort({
    sterilizationDate: -1,
  });

  res.status(200).json({
    status: "success",
    results: campaigns.length,
    data: {
      documents: campaigns,
    },
  });
});

exports.getCampaign = catchAsync(async (req, res, next) => {
  const campaign = await Campaign.findById(req.params.id);

  if (!campaign) {
    return next(
      new AppError(
        `No campaign found with ID ${req.params.id}`,
        404,
      ),
    );
  }

  res.status(200).json({
    status: "success",
    data: {
      document: campaign,
    },
  });
});
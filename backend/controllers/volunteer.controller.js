const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const mongoose = require("mongoose");

const Volunteer = require("../models/volunteer.model");
const {
  renderAcceptanceCertificateHtml,
  createCertificateHashToken,
} = require("../utils/certificates");

exports.createVolunteer = catchAsync(
  async (req, res, next) => {
    const volunteer = await Volunteer.create(req.body);

    res.status(201).json({
      status: "success",
      data: {
        document: volunteer,
      },
    });
  },
);

exports.getAllVolunteers = catchAsync(
  async (req, res, next) => {
    const volunteers = await Volunteer.find().sort({
      nombreCompleto: 1,
    });

    res.status(200).json({
      status: "success",
      results: volunteers.length,
      data: {
        documents: volunteers,
      },
    });
  },
);

// El front consulta con el id de la cuenta (authId) o con el id del expediente.
exports.getVolunteer = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const isAdmin = req.user.role === "admin";

  let volunteer = await Volunteer.findOne({ authId: id });
  if (!volunteer && mongoose.isValidObjectId(id)) {
    volunteer = await Volunteer.findById(id);
  }

  if (!isAdmin && volunteer?.authId !== req.user._id.toString()) {
    return next(
      new AppError("You do not have permission to perform this action", 403),
    );
  }

  if (!volunteer) {
    return next(new AppError(`No volunteer found with ID ${id}`, 404));
  }

  res.status(200).json({
    status: "success",
    data: { document: volunteer },
  });
});

exports.updateVolunteerStatus = catchAsync(
    async (req, res, next) => {
      const status = req.body.status || req.body.accountStatus || req.body.volunteerStatus;
  
      if (!["pending", "active", "rejected"].includes(status)) {
        return next(
          new AppError(
            "Invalid volunteer status",
            400,
          ),
        );
      }
  
      const updates = {
        volunteerStatus: status,
        accountStatus: status,
      };

      if (status === "active") {
        updates.accountActivated = true;
      }
  
      const volunteer =
        await Volunteer.findByIdAndUpdate(
          req.params.id,
          updates,
          {
            new: true,
            runValidators: true,
          },
        );
  
      if (!volunteer) {
        return next(
          new AppError(
            `No volunteer found with ID ${req.params.id}`,
            404,
          ),
        );
      }
  
      res.status(200).json({
        status: "success",
        data: {
          document: volunteer,
        },
      });
    },
  );

exports.getVolunteerAcceptanceCertificate = catchAsync(
  async (req, res, next) => {
    const token = createCertificateHashToken(req.params.id, "acceptance_volunteer");
    return res.redirect(`/certificate/v/${token}`);
  },
);

exports.updateMyProfile = catchAsync(
    async (req, res, next) => {
      const volunteer = await Volunteer.findOne({
        authId: req.user._id.toString(),
      });
  
      if (!volunteer) {
        return next(
          new AppError(
            "Volunteer profile not found for this user",
            404,
          ),
        );
      }
  
      const allowedFields = [
        "correoPersonal",
        "telefono",
        "facebookUsuario",
        "instagramUsuario",
        "tiktokUsuario",
        "xUsuario",
        "youtubeUsuario",
        "linkedinUsuario",
      ];
  
      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          volunteer[field] = req.body[field];
        }
      });
  
      await volunteer.save();
  
      res.status(200).json({
        status: "success",
        data: {
          document: volunteer,
        },
      });
    },
  );

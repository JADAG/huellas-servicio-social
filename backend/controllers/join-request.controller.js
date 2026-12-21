const crypto = require("crypto");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

const JoinRequest = require("../models/join-request.model");
const Volunteer = require("../models/volunteer.model");

exports.createJoinRequest = catchAsync(
  async (req, res, next) => {
    const {
      applicantType,
      nombreCompleto,
      correo,
      telefono,
      fechaNacimiento,
    } = req.body;

    if (
      !applicantType ||
      !nombreCompleto ||
      !correo ||
      !telefono ||
      !fechaNacimiento
    ) {
      return next(
        new AppError(
          "Applicant type, name, email and phone are required",
          400,
        ),
      );
    }

    const existingRequest =
      await JoinRequest.findOne({
        correo: correo.trim().toLowerCase(),
        status: "pending",
      });

    if (existingRequest) {
      return next(
        new AppError(
          "There is already a pending request with this email",
          400,
        ),
      );
    }

    const joinRequest =
      await JoinRequest.create({
        applicantType,
        nombreCompleto,
        correo,
        telefono,
        fechaNacimiento,
      });

    res.status(201).json({
      status: "success",
      data: {
        document: joinRequest,
      },
    });
  },
);

exports.getAllJoinRequests = catchAsync(
  async (req, res, next) => {
    const joinRequests =
      await JoinRequest.find().sort({
        createdAt: -1,
      });

    res.status(200).json({
      status: "success",
      results: joinRequests.length,
      data: {
        documents: joinRequests,
      },
    });
  },
);

exports.updateJoinRequestStatus = catchAsync(
    async (req, res, next) => {
      const { status } = req.body;
  
      if (
        !["pending", "approved", "rejected"].includes(
          status,
        )
      ) {
        return next(
          new AppError(
            "Invalid join request status",
            400,
          ),
        );
      }
  
      const joinRequest =
        await JoinRequest.findById(req.params.id);
  
      if (!joinRequest) {
        return next(
          new AppError(
            `No join request found with ID ${req.params.id}`,
            404,
          ),
        );
      }
  
      if (status === "approved") {
        if (joinRequest.applicantType === "GENERAL") {
          const existingVolunteer =
            await Volunteer.findOne({
              correoPersonal: joinRequest.correo,
            });
  
          if (!existingVolunteer) {
            const activationToken = crypto.randomBytes(32).toString("hex");

                const activationTokenExpires = new Date(
                Date.now() + 24 * 60 * 60 * 1000,
                );
            await Volunteer.create({
              volunteerType: "GENERAL",
              volunteerStatus: "active",
              accountActivated: false,
              activationToken,
                activationTokenExpires,
              nombreCompleto:
                joinRequest.nombreCompleto,
              correoPersonal: joinRequest.correo,
              telefono: joinRequest.telefono,
              fechaNacimiento: joinRequest.fechaNacimiento,
              fechaInicioVoluntariado: new Date(),
            });
          }
        }
      }
  
      joinRequest.status = status;
  
      await joinRequest.save();
  
      res.status(200).json({
        status: "success",
        data: {
          document: joinRequest,
        },
      });
    },
  );
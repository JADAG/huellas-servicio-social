const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

const Identification = require("../models/identification.model");
const Student = require("../models/student.model");
const Accreditation = require("../models/accreditation.model");

exports.createIdentification = catchAsync(async (req, res, next) => {
  const {
    linkerName,
    studentRef,
    responsibleName,
    species,
    animalName,
    phone,
    plateDesign,
    material,
    huellasCost,
    providerCost,
    paymentProofUrl,
  } = req.body;

  if (
    !linkerName ||
    !responsibleName ||
    !species ||
    !animalName ||
    !material
  ) {
    return next(
      new AppError(
        "Linker name, responsible name, species, animal name and material are required",
        400,
      ),
    );
  }

  if (studentRef) {
    const student = await Student.findById(studentRef);
  
    if (!student) {
      return next(
        new AppError(
          `No student found with ID ${studentRef}`,
          404,
        ),
      );
    }
  }

  const identification = await Identification.create({
    linkerName,
    studentRef,
    responsibleName,
    species,
    animalName,
    phone,
    plateDesign,
    material,
    huellasCost,
    providerCost,
    paymentProofUrl,
  });

  res.status(201).json({
    status: "success",
    data: {
      document: identification,
    },
  });
});

exports.getAllIdentifications = catchAsync(
  async (req, res, next) => {
    const identifications = await Identification.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      status: "success",
      results: identifications.length,
      data: {
        documents: identifications,
      },
    });
  },
);

exports.getIdentification = catchAsync(
  async (req, res, next) => {
    const identification =
        await Identification.findById(
            req.params.id,
        ).populate(
            "studentRef",
            "nombreCompleto matricula correoInstitucional carrera escuela",
        );

    if (!identification) {
      return next(
        new AppError(
          `No identification found with ID ${req.params.id}`,
          404,
        ),
      );
    }

    res.status(200).json({
      status: "success",
      data: {
        document: identification,
      },
    });
  },
);

exports.updateIdentificationStatus = catchAsync(
  async (req, res, next) => {
    const { status } = req.body;

    if (!status) {
      return next(
        new AppError(
          "Identification status is required",
          400,
        ),
      );
    }

    const identification =
      await Identification.findById(req.params.id);

    if (!identification) {
      return next(
        new AppError(
          `No identification found with ID ${req.params.id}`,
          404,
        ),
      );
    }

    const previousStatus = identification.status;

    identification.status = status;

    await identification.save();

    if (
    previousStatus !== "COMPLETED" &&
    status === "COMPLETED" &&
    identification.studentRef
    ) {
    const existingAccreditation =
        await Accreditation.findOne({
        identificationRef: identification._id,
        type: "IDENTIFICATION",
        });

    if (!existingAccreditation) {
        await Accreditation.create({
        studentRef: identification.studentRef,
        identificationRef: identification._id,
        type: "IDENTIFICATION",
        date: new Date(),
        quantity: 1,
        hoursAccredited: 5,
        status: "pending",
        comments:
            "Acreditación generada automáticamente por placa de identificación completada.",
        });
    }
    }

        res.status(200).json({
        status: "success",
        data: {
            document: identification,
        },
        });
    },
);
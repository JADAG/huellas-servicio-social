const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

const Accreditation = require("../models/accreditation.model");
const Student = require("../models/student.model");
const Identification = require("../models/identification.model");
const {
    calculateAccreditedHours,
  } = require("../utils/accreditationRules");

const canAccessStudent = (user, student) =>
  user.role === "admin" || student.authId === user._id.toString();

exports.createAccreditation = catchAsync(async (req, res, next) => {
    const {
        studentRef,
        type,
        date,
        eventType,
        evidenceUrl,
        hoursPerformed,
        quantity,
        participantsCount,
        animalsEnrolled,
        infrastructureAvailable,
        reactionsCount,
        donationAmount,
        hoursAccredited: manualHoursAccredited,
        trialStartDate,
        trialEndDate,
        comments,
        activityRef,
        identificationRef,
    } = req.body;

  const student = await Student.findById(studentRef);

  if (!student) {
    return next(
      new AppError(
        `No student found with ID ${studentRef}`,
        404,
      ),
    );
  }

  if (!canAccessStudent(req.user, student)) {
    return next(
      new AppError("You do not have permission to perform this action", 403),
    );
  }

  if (identificationRef) {
    const identification =
      await Identification.findById(
        identificationRef,
      );
  
    if (!identification) {
      return next(
        new AppError(
          `No identification found with ID ${identificationRef}`,
          404,
        ),
      );
    }
  }

  let calculatedTrialStartDate = trialStartDate;
    let calculatedTrialEndDate = trialEndDate;

if (type === "ADOPTION") {
  calculatedTrialStartDate = date;

  const trialEnd = new Date(date);
  trialEnd.setDate(trialEnd.getDate() + 15);

  calculatedTrialEndDate = trialEnd;
    }

    let hoursAccredited = calculateAccreditedHours({
        type,
        eventType,
        hoursPerformed,
        quantity,
        participantsCount,
        animalsEnrolled,
        infrastructureAvailable,
        reactionsCount,
        donationAmount,
      });
      
      if (type === "ADMINISTRATIVE") {
        // Solo la coordinación puede fijar horas a mano
        hoursAccredited =
          req.user.role === "admin" ? Number(manualHoursAccredited) || 0 : 0;
      }
      
      if (type === "ADOPTION") {
        hoursAccredited = 0;
    }

  const accreditation = await Accreditation.create({
    studentRef,
    type,
    identificationRef,
    date,
    eventType,
    evidenceUrl,
    hoursPerformed,
    quantity,
    participantsCount,
    animalsEnrolled,
    infrastructureAvailable,
    reactionsCount,
    donationAmount,
    trialStartDate: calculatedTrialStartDate,
    trialEndDate: calculatedTrialEndDate,
    hoursAccredited,
    comments,
    activityRef,
  });

  res.status(201).json({
    status: "success",
    data: {
      document: accreditation,
    },
  });
});

exports.approveAccreditation = catchAsync(async (req, res, next) => {
    const accreditation = await Accreditation.findById(
        req.params.id,
      ).populate("studentRef");
  
    if (!accreditation) {
      return next(
        new AppError(
          `No accreditation found with ID ${req.params.id}`,
          404,
        ),
      );
    }
  
    if (accreditation.status === "approved") {
      return next(
        new AppError(
          "This accreditation is already approved",
          400,
        ),
      );
    }
  
    if (accreditation.status === "rejected") {
      return next(
        new AppError(
          "This accreditation is rejected and cannot be approved",
          400,
        ),
      );
    }
  
    if (
      accreditation.type === "ADOPTION" &&
      new Date() < new Date(accreditation.trialEndDate)
    ) {
      return next(
        new AppError(
          "The adoption trial period has not finished yet",
          400,
        ),
      );
    }
  
    if (accreditation.type === "ADOPTION") {
      accreditation.hoursAccredited =
        accreditation.quantity * 100;
    }
  
    accreditation.status = "approved";
    const nuevasHorasAcreditadas =
  accreditation.studentRef.horasAcreditadas +
  accreditation.hoursAccredited;

const nuevasHorasPendientes = Math.max(
  0,
  accreditation.studentRef.horasCubrir -
    nuevasHorasAcreditadas,
);

await Student.findByIdAndUpdate(
  accreditation.studentRef._id,
  {
    horasAcreditadas: nuevasHorasAcreditadas,
    horasPendientes: nuevasHorasPendientes,
  },
);

await accreditation.save();
  
    res.status(200).json({
      status: "success",
      data: {
        document: accreditation,
      },
    });
  });

  exports.assignManualHours = catchAsync(async (req, res, next) => {
    const accreditation = await Accreditation.findById(
      req.params.id,
    ).populate("studentRef");
  
    if (!accreditation) {
      return next(
        new AppError(
          `No accreditation found with ID ${req.params.id}`,
          404,
        ),
      );
    }
  
    if (accreditation.status === "approved") {
      return next(
        new AppError(
          "This accreditation is already approved",
          400,
        ),
      );
    }
  
    if (accreditation.status === "rejected") {
      return next(
        new AppError(
          "This accreditation is rejected and cannot be approved",
          400,
        ),
      );
    }
  
    const hours = Number(req.body.hours);
  
    if (!Number.isFinite(hours) || hours < 0) {
      return next(
        new AppError(
          "Please provide a valid number of hours",
          400,
        ),
      );
    }
  
    accreditation.hoursAccredited = hours;
    accreditation.status = "approved";
  
    const nuevasHorasAcreditadas =
      accreditation.studentRef.horasAcreditadas + hours;
  
    const nuevasHorasPendientes = Math.max(
      0,
      accreditation.studentRef.horasCubrir -
        nuevasHorasAcreditadas,
    );
  
    await Student.findByIdAndUpdate(
      accreditation.studentRef._id,
      {
        horasAcreditadas: nuevasHorasAcreditadas,
        horasPendientes: nuevasHorasPendientes,
      },
    );
  
    await accreditation.save();
  
    res.status(200).json({
      status: "success",
      data: {
        document: accreditation,
      },
    });
  });

  exports.getStudentAccreditations = catchAsync(async (req, res, next) => {
    const studentId = req.params.studentId;
  
    const student = await Student.findById(studentId);
  
    if (!student) {
      return next(
        new AppError(
          `No student found with ID ${studentId}`,
          404,
        ),
      );
    }

    if (!canAccessStudent(req.user, student)) {
      return next(
        new AppError("You do not have permission to perform this action", 403),
      );
    }

    const accreditations = await Accreditation.find({
      studentRef: studentId,
    }).sort({ date: -1 });
  
    res.status(200).json({
      status: "success",
      results: accreditations.length,
      data: {
        documents: accreditations,
      },
    });
  });

  exports.getAllAccreditations = catchAsync(
    async (req, res, next) => {
      const accreditations =
        await Accreditation.find()
          .populate(
            "studentRef",
            "nombreCompleto matricula correoInstitucional carrera escuela",
          )
          .sort({ date: -1 });
  
      res.status(200).json({
        status: "success",
        results: accreditations.length,
        data: {
          documents: accreditations,
        },
      });
    },
  );

  exports.rejectAccreditation = catchAsync(async (req, res, next) => {
    const accreditation = await Accreditation.findById(
      req.params.id,
    );
  
    if (!accreditation) {
      return next(
        new AppError(
          `No accreditation found with ID ${req.params.id}`,
          404,
        ),
      );
    }
  
    if (accreditation.status === "approved") {
      return next(
        new AppError(
          "This accreditation is already approved and cannot be rejected",
          400,
        ),
      );
    }
  
    if (accreditation.status === "rejected") {
      return next(
        new AppError(
          "This accreditation is already rejected",
          400,
        ),
      );
    }
  
    accreditation.status = "rejected";
  
    await accreditation.save();
  
    res.status(200).json({
      status: "success",
      data: {
        document: accreditation,
      },
    });
  });

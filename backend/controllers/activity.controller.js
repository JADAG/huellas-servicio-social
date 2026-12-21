const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const factory = require("./handler.controller");
const Activity = require("../models/activity.model");
const Student = require("../models/student.model");
const Volunteer = require("../models/volunteer.model");

exports.getAllActivities = catchAsync(
  async (req, res, next) => {
    const activities = await Activity.aggregate([
      {
        $lookup: {
          from: "students",
          let: {
            activityId: "$_id",
          },
          pipeline: [
            {
              $unwind: "$assignedActivities",
            },
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: [
                        "$assignedActivities.activityRef",
                        "$$activityId",
                      ],
                    },
                    {
                      $ne: [
                        "$assignedActivities.status",
                        "cancelled",
                      ],
                    },
                  ],
                },
              },
            },
          ],
          as: "participants",
        },
      },
      {
        $addFields: {
          participantCount: {
            $size: "$participants",
          },
        },
      },
      {
        $project: {
          participants: 0,
        },
      },
    ]);

    res.status(200).json({
      status: "success",
      results: activities.length,
      data: {
        documents: activities,
      },
    });
  },
);
exports.getActivity = factory.getOne(Activity);
exports.createActivity = factory.createOne(Activity);
exports.updateActivity = factory.updateOne(Activity);
exports.deleteActivity = factory.deleteOne(Activity);

/* =========================================
   ASIGNAR ACTIVIDAD A ESTUDIANTE
========================================= */

exports.assignActivity = catchAsync(
  async (req, res, next) => {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return next(
        new AppError(
          `Activity not found with ID ${req.params.id}`,
          404,
        ),
      );
    }

    const authId = req.user._id.toString();

    /*
    =====================================
    BUSCAR PERFIL DEL USUARIO
    =====================================
    */

    const student = await Student.findOne({ authId });
    const volunteer = student
      ? null
      : await Volunteer.findOne({ authId });

    const profile = student ?? volunteer;

    if (!profile) {
      return next(
        new AppError(
          "Volunteer or student profile not found for this user",
          404,
        ),
      );
    }

    /*
    =====================================
    BUSCAR INSCRIPCIÓN EXISTENTE
    =====================================
    */

    const existingAssignment =
      profile.assignedActivities.find(
        (assignedActivity) =>
          assignedActivity.activityRef?.toString() ===
          activity._id.toString(),
      );

    if (existingAssignment) {
      /*
      =====================================
      VOLVER A INSCRIBIRSE DESPUÉS DE CANCELAR
      =====================================
      */

      if (existingAssignment.status === "cancelled") {
        if (activity.maxParticipants !== null) {
          const studentCount =
            await Student.countDocuments({
              assignedActivities: {
                $elemMatch: {
                  activityRef: activity._id,
                  status: {
                    $in: [
                      "registered",
                      "attended",
                      "validated",
                    ],
                  },
                },
              },
            });

          const volunteerCount =
            await Volunteer.countDocuments({
              assignedActivities: {
                $elemMatch: {
                  activityRef: activity._id,
                  status: {
                    $in: [
                      "registered",
                      "attended",
                      "validated",
                    ],
                  },
                },
              },
            });

          const registeredCount =
            studentCount + volunteerCount;

          if (
            registeredCount >=
            activity.maxParticipants
          ) {
            return next(
              new AppError(
                `This activity has reached its maximum capacity of ${activity.maxParticipants} participants`,
                400,
              ),
            );
          }
        }

        existingAssignment.status = "registered";
        existingAssignment.validatedHours = 0;
        existingAssignment.comments = "Sin realizar";

        await profile.save();

        return res.status(200).json({
          status: "success",
          data: {
            document: profile,
          },
        });
      }

      /*
      =====================================
      YA ESTÁ REGISTRADO
      =====================================
      */

      return next(
        new AppError(
          "User is already registered in this activity",
          400,
        ),
      );
    }

    /*
    =====================================
    VALIDAR CUPO
    =====================================
    */

    if (activity.maxParticipants !== null) {
      const studentCount =
        await Student.countDocuments({
          assignedActivities: {
            $elemMatch: {
              activityRef: activity._id,
              status: {
                $in: [
                  "registered",
                  "attended",
                  "validated",
                ],
              },
            },
          },
        });

      const volunteerCount =
        await Volunteer.countDocuments({
          assignedActivities: {
            $elemMatch: {
              activityRef: activity._id,
              status: {
                $in: [
                  "registered",
                  "attended",
                  "validated",
                ],
              },
            },
          },
        });

      const registeredCount =
        studentCount + volunteerCount;

      if (
        registeredCount >=
        activity.maxParticipants
      ) {
        return next(
          new AppError(
            `This activity has reached its maximum capacity of ${activity.maxParticipants} participants`,
            400,
          ),
        );
      }
    }

    /*
    =====================================
    CREAR INSCRIPCIÓN
    =====================================
    */

    const dueDate = new Date(
      Date.now() + 5 * 24 * 60 * 60 * 1000,
    );

    profile.assignedActivities.push({
      activityRef: activity._id,
      title: activity.title,
      type: activity.type,
      comments: "Sin realizar",
      dueDate,
      valueInHours: activity.valueInHours,
      validatedHours: 0,
      status: "registered",
      performance: "pending",
      performanceComment: "",
    });

    await profile.save();

    res.status(200).json({
      status: "success",
      data: {
        document: profile,
      },
    });
  },
);

/* =========================================
   CANCELAR REGISTRO DE ACTIVIDAD
========================================= */

exports.cancelActivityRegistration = catchAsync(
  async (req, res, next) => {
    const activityId = req.params.id;

    /* =====================================
       BUSCAR ACTIVIDAD
    ====================================== */

    const activity = await Activity.findById(activityId);

    if (!activity) {
      return next(
        new AppError(
          `Activity not found with ID ${activityId}`,
          404,
        ),
      );
    }

    /* =====================================
       BUSCAR PERFIL DEL USUARIO AUTENTICADO
    ====================================== */

    const isVolunteer = req.user.role === "volunteer";

    const participant = isVolunteer
      ? await Volunteer.findOne({
          authId: req.user._id.toString(),
        })
      : await Student.findOne({
          authId: req.user._id.toString(),
        });

    if (!participant) {
      return next(
        new AppError(
          isVolunteer
            ? "Volunteer profile not found for this user"
            : "Student profile not found for this user",
          404,
        ),
      );
    }

    /* =====================================
       BUSCAR LA ACTIVIDAD ASIGNADA
    ====================================== */

    const assignedActivity =
      participant.assignedActivities.find(
        (assigned) =>
          assigned.activityRef?.toString() === activityId &&
          (assigned.status ?? "registered") === "registered",
      );

    if (!assignedActivity) {
      return next(
        new AppError(
          isVolunteer
            ? "The volunteer is not registered in this activity"
            : "The student is not registered in this activity",
          404,
        ),
      );
    }

    const currentStatus =
      assignedActivity.status ?? "registered";

    /* =====================================
       SOLO PUEDE CANCELAR SI SIGUE REGISTRADO
    ====================================== */

    if (currentStatus !== "registered") {
      return next(
        new AppError(
          "Only a registered activity can be cancelled",
          400,
        ),
      );
    }

    /* =====================================
       CANCELAR
    ====================================== */

    assignedActivity.status = "cancelled";
    assignedActivity.validatedHours = 0;

    await participant.save();

    /* =====================================
       VERIFICAR ESTADO REAL EN MONGODB
    ====================================== */

    const ParticipantModel = isVolunteer
      ? Volunteer
      : Student;

    const participantFromDatabase =
      await ParticipantModel.findById(participant._id);

    const savedActivity =
      participantFromDatabase?.assignedActivities.find(
        (assigned) =>
          assigned.activityRef?.toString() === activityId,
      );

    res.status(200).json({
      status: "success",
      data: {
        document: participant,
      },
    });
  },
);

/* =========================================
   ACTUALIZAR ESTADO DE PARTICIPACIÓN
========================================= */

exports.updateParticipationStatus = catchAsync(
  async (req, res, next) => {
    const {
      studentId,
      id: activityId,
    } = req.params;

    const {
      status,
      validatedHours,
      performance,
      performanceComment,
    } = req.body;

    const allowedStatuses = [
      "registered",
      "attended",
      "absent",
      "validated",
    ];

    if (!allowedStatuses.includes(status)) {
      return next(
        new AppError(
          "Invalid participation status",
          400,
        ),
      );
    }

    /* =====================================
       BUSCAR ESTUDIANTE
    ====================================== */

    const student = await Student.findById(studentId);

    if (!student) {
      return next(
        new AppError(
          `Student not found with ID ${studentId}`,
          404,
        ),
      );
    }

    /* =====================================
       BUSCAR ACTIVIDAD ASIGNADA
    ====================================== */

    const assignedActivity =
      student.assignedActivities.find(
        (assigned) =>
          assigned.activityRef?.toString() ===
          activityId,
      );

    if (!assignedActivity) {
      return next(
        new AppError(
          "This student is not registered in this activity",
          404,
        ),
      );
    }

    const previousStatus =
      assignedActivity.status ?? "registered";

    /* =====================================
   BLOQUEAR CAMBIOS DESPUÉS DE VALIDAR
====================================== */

if (previousStatus === "validated") {
  return next(
    new AppError(
      "This activity has already been validated and cannot be modified",
      400,
    ),
  );
}

    /* =====================================
       VALIDAR HORAS
    ====================================== */

    if (status === "validated") {
      // El estudiante primero debe estar marcado como asistente.
      if (previousStatus !== "attended") {
        return next(
          new AppError(
            "Student must be marked as attended before validating hours",
            400,
          ),
        );
      }

      const allowedPerformance = [
        "very_bad",
        "bad",
        "good",
        "very_good",
        "excellent",
      ];
      
      if (!allowedPerformance.includes(performance)) {
        return next(
          new AppError(
            "A valid performance rating is required",
            400,
          ),
        );
      }
    
      /* =====================================
         VALIDAR LAS HORAS RECIBIDAS
      ====================================== */
    
      const hoursToValidate = Number(validatedHours);
    
      if (
        validatedHours === undefined ||
        validatedHours === null ||
        validatedHours === "" ||
        !Number.isFinite(hoursToValidate) ||
        hoursToValidate <= 0
      ) {
        return next(
          new AppError(
            "A valid number of hours greater than 0 is required",
            400,
          ),
        );
      }
    
      /* =====================================
         CALCULAR HORAS PENDIENTES REALES
      ====================================== */
    
      const totalRequired =
        Number(student.horasCubrir ?? 0);
    
      const alreadyAccredited =
        Number(student.horasAcreditadas ?? 0);
    
      const remainingHours = Math.max(
        totalRequired - alreadyAccredited,
        0,
      );
    
      /* =====================================
         EVITAR ACREDITAR DE MÁS
      ====================================== */
    
      if (remainingHours <= 0) {
        return next(
          new AppError(
            "The student has already completed all required hours",
            400,
          ),
        );
      }
    
      if (hoursToValidate > remainingHours) {
        return next(
          new AppError(
            `The student only has ${remainingHours} hours remaining`,
            400,
          ),
        );
      }
    
      /* =====================================
         GUARDAR VALIDACIÓN
      ====================================== */
    
      assignedActivity.validatedHours =
        hoursToValidate;

      assignedActivity.status =
        "validated";

      assignedActivity.performance =
        performance;

      assignedActivity.performanceComment =
        performanceComment?.trim() ?? "";
    
      student.horasAcreditadas =
        alreadyAccredited + hoursToValidate;
    
      student.horasPendientes =
        Math.max(
          totalRequired - student.horasAcreditadas,
          0,
        );
    }

    /* =====================================
       MARCAR AUSENCIA
    ====================================== */

    else if (status === "absent") {
      assignedActivity.status = "absent";
    
      assignedActivity.performance = "absent";
      assignedActivity.performanceComment = "";
    
      // Todavía no se han acreditado horas.
      assignedActivity.validatedHours = 0;
    }

    /* =====================================
       REGISTRADO / ASISTIÓ
    ====================================== */

    else {
      assignedActivity.status = status;
    }

    /* =====================================
   GUARDAR SOLO LOS CAMBIOS NECESARIOS
====================================== */

const updateFields = {
  "assignedActivities.$.status":
    assignedActivity.status,
};

if (status === "absent") {
  updateFields[
    "assignedActivities.$.performance"
  ] = assignedActivity.performance;

  updateFields[
    "assignedActivities.$.performanceComment"
  ] = assignedActivity.performanceComment;

  updateFields[
    "assignedActivities.$.validatedHours"
  ] = 0;
}

if (status === "validated") {
  updateFields[
    "assignedActivities.$.validatedHours"
  ] = assignedActivity.validatedHours;

  updateFields[
    "assignedActivities.$.performance"
  ] = assignedActivity.performance;

  updateFields[
    "assignedActivities.$.performanceComment"
  ] = assignedActivity.performanceComment;

  updateFields.horasAcreditadas =
    student.horasAcreditadas;

  updateFields.horasPendientes =
    student.horasPendientes;
}

const updatedStudent =
  await Student.findOneAndUpdate(
    {
      _id: studentId,
      "assignedActivities.activityRef": activityId,
    },
    {
      $set: updateFields,
    },
    {
      new: true,
      runValidators: true,
    },
  );

if (!updatedStudent) {
  return next(
    new AppError(
      "Could not update student participation",
      500,
    ),
  );
}

res.status(200).json({
  status: "success",
  data: {
    document: updatedStudent,
  },
});
  },
);

exports.getActivityParticipants = catchAsync(async (req, res, next) => {
  const activityId = req.params.id;

  const activity = await Activity.findById(activityId);

  if (!activity) {
    return next(
      new AppError(`Activity not found with ID ${activityId}`, 404)
    );
  }

  const students = await Student.find({
    assignedActivities: {
      $elemMatch: {
        activityRef: activity._id,
        status: { $ne: "cancelled" },
      },
    },
  });
  
  const volunteers = await Volunteer.find({
    assignedActivities: {
      $elemMatch: {
        activityRef: activity._id,
        status: { $ne: "cancelled" },
      },
    },
  });

  const participants = [
    ...students.map((student) => ({
      id: student._id,
      fullName: student.nombreCompleto,
      mail: student.correoInstitucional,
      school: student.escuela,
      career: student.carrera,
    })),
  
    ...volunteers.map((volunteer) => ({
      id: volunteer._id,
      fullName: volunteer.nombreCompleto,
      mail: volunteer.correoPersonal,
      school: "",
      career: "",
    })),
  ];
  
  // Quien no es admin solo ve nombres, sin correo ni escuela
  const visibleParticipants =
    req.user.role === "admin"
      ? participants
      : participants.map(({ id, fullName }) => ({ id, fullName }));

  res.status(200).json({
    status: "success",
    results: participants.length,
    data: {
      documents: visibleParticipants,
    },
  });
});
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

const factory = require("./handler.controller");
const Student = require("../models/student.model");
const Volunteer = require("../models/volunteer.model");
const {
  renderAcceptanceCertificateHtml,
  renderCompletionCertificateHtml,
  createCertificateHashToken,
  verifyCertificateHashToken,
} = require("../utils/certificates");

exports.getAllStudents = factory.getAll(Student);
exports.getStudent = factory.getOne(Student);
exports.createStudent = factory.createOne(Student);
exports.deleteStudent = factory.deleteOne(Student);

exports.updateStudent = catchAsync(async (req, res, next) => {
  const prevStudent = await Student.findById(req.params.id);
  if (!prevStudent) {
    return next(new AppError("No document found with that ID", 404));
  }

  const baseUrl = `${req.protocol}://${req.get("host")}`;
  const updates = { ...req.body };

  const becomingActive =
    updates.accountStatus === "active" && prevStudent.accountStatus !== "active";

  if (becomingActive && (!prevStudent.cartaAceptacion || prevStudent.cartaAceptacion === "pending")) {
    const token = createCertificateHashToken(prevStudent._id, "acceptance");
    updates.cartaAceptacion = `${baseUrl}/certificate/v/${token}`;
  }

  const nextHours =
    updates.horasAcreditadas !== undefined
      ? Number(updates.horasAcreditadas)
      : Number(prevStudent.horasAcreditadas || 0);
  const targetHours = Number(updates.horasCubrir || prevStudent.horasCubrir || 480);
  const becomingCompleted =
    (nextHours >= targetHours && Number(prevStudent.horasAcreditadas || 0) < targetHours) ||
    Boolean(req.body.issueCompletionCertificate);

  if (becomingCompleted) {
    const token = createCertificateHashToken(prevStudent._id, "completion");
    updates.cartaTermino = `${baseUrl}/certificate/v/${token}`;
  }

  const document = await Student.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    status: "success",
    data: { document },
  });
});

function buildStudentFolio(student) {
  if (!student || !student._id) return "SS-261025-01";
  const idStr = student._id.toString();
  const hex = idStr.slice(-2).toUpperCase();
  return `SS-261025-${hex}`;
}

const isIssued = (value) => Boolean(value) && value !== "pending";

// La constancia final exige haber cubierto las horas, o que la coordinación la haya emitido.
const canHaveCertificate = (student, certType) =>
  certType === "completion"
    ? isIssued(student.cartaTermino) ||
      Number(student.horasAcreditadas || 0) >= Number(student.horasCubrir || 480)
    : isIssued(student.cartaAceptacion) || student.accountStatus === "active";

const getCertificateLink = (certType) =>
  catchAsync(async (req, res, next) => {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return next(new AppError("No document found with that ID", 404));
    }

    const isOwner = student.authId === req.user._id.toString();
    if (req.user.role !== "admin" && !isOwner) {
      return next(
        new AppError("You do not have permission to perform this action", 403),
      );
    }

    if (!canHaveCertificate(student, certType)) {
      return next(new AppError("Esta constancia todavía no está disponible.", 403));
    }

    const token = createCertificateHashToken(student._id, certType);
    res.status(200).json({
      status: "success",
      data: { url: `${req.protocol}://${req.get("host")}/certificate/v/${token}` },
    });
  });

exports.getAcceptanceCertificate = getCertificateLink("acceptance");
exports.getCompletionCertificate = getCertificateLink("completion");

/**
 * Acceso directo mediante URL con hash criptográfico único:
 * GET /certificate/v/:hashToken
 */
exports.verifyHashedCertificate = catchAsync(async (req, res, next) => {
  const hashToken = req.params.hashToken;
  const verified = verifyCertificateHashToken(hashToken);

  if (!verified) {
    return next(
      new AppError(
        "El enlace de verificación o descarga es inválido o ha sido alterado (Firma criptográfica HMAC-SHA256 no coincide).",
        403,
      ),
    );
  }

  const { id, certType } = verified;
  let nombre = "Estudiante Huellas";
  let fecha = new Date();
  let folio = "SS-261025-01";
  let isVolunteer = certType === "acceptance_volunteer";

  if (id !== "demo") {
    let doc = await Student.findById(id);
    if (!doc) {
      doc = await Volunteer.findById(id);
      if (doc) isVolunteer = true;
    }
    if (!doc) {
      return next(new AppError("El expediente asociado a este certificado no fue encontrado", 404));
    }
    if (!isVolunteer && !canHaveCertificate(doc, certType)) {
      return next(new AppError("Esta constancia todavía no está disponible.", 403));
    }
    nombre = doc.nombreCompleto;
    fecha =
      certType === "completion"
        ? doc.fechaConclusion || doc.updatedAt || new Date()
        : doc.updatedAt || doc.fechaArranque || new Date();
    folio = isVolunteer
      ? `VG-261025-${doc._id.toString().slice(-2).toUpperCase()}`
      : buildStudentFolio(doc);
  }

  const html =
    certType === "completion"
      ? renderCompletionCertificateHtml({ nombre, fecha, folio, token: hashToken })
      : renderAcceptanceCertificateHtml({
          nombre,
          rol: isVolunteer ? "VG" : "SS",
          fecha,
          folio,
          token: hashToken,
        });

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(html);
});

exports.getStudentByAuthId = catchAsync(async (req, res, next) => {
  const isSelf = req.params.authId === req.user._id.toString();
  if (req.user.role !== "admin" && !isSelf) {
    return next(
      new AppError("You do not have permission to perform this action", 403),
    );
  }

  const document = await Student.findOne({ authId: req.params.authId });

  if (!document) {
    return next(
      new AppError(`No student found with authId ${req.params.authId}`, 404),
    );
  }

  res.status(200).json({
    status: "success",
    data: { document },
  });
});

exports.updateMyStudent = catchAsync(async (req, res, next) => {
  const student = await Student.findOne({
    authId: req.user._id.toString(),
  });

  if (!student) {
    return next(new AppError("No student profile found for this user", 404));
  }

  const {
    telefono,
    correoPersonal,
    facebookUsuario,
    instagramUsuario,
    tiktokUsuario,
    xUsuario,
    youtubeUsuario,
    linkedinUsuario,
    constanciaPlatica,
    reporteActividades,
    reporteFinal,
  } = req.body;

  const updates = {};

  if (telefono !== undefined) {
    updates.telefono = telefono;
  }

  if (correoPersonal !== undefined) {
    updates.correoPersonal = correoPersonal;
  }

  if (facebookUsuario !== undefined) {
    updates.facebookUsuario = facebookUsuario;
  }

  if (instagramUsuario !== undefined) {
    updates.instagramUsuario = instagramUsuario;
  }

  if (tiktokUsuario !== undefined) {
    updates.tiktokUsuario = tiktokUsuario;
  }

  if (xUsuario !== undefined) {
    updates.xUsuario = xUsuario;
  }

  if (youtubeUsuario !== undefined) {
    updates.youtubeUsuario = youtubeUsuario;
  }

  if (linkedinUsuario !== undefined) {
    updates.linkedinUsuario = linkedinUsuario;
  }

  if (constanciaPlatica !== undefined) {
    updates.constanciaPlatica = constanciaPlatica;
  }

  if (reporteActividades !== undefined) {
    updates.reporteActividades = reporteActividades;
  }

  if (reporteFinal !== undefined){
    updates.reporteFinal = reporteFinal;
  } 

  const updatedStudent = await Student.findByIdAndUpdate(
    student._id,
    updates,
    {
      new: true,
      runValidators: true,
    },
  );

  res.status(200).json({
    status: "success",
    data: {
      document: updatedStudent,
    },
  });
});

const TWO_MONTHS_MS = 60 * 24 * 60 * 60 * 1000;

/**
 * Revisa estudiantes activos que tengan >= 60 días (2 meses) sin actividad
 * y actualiza de oficio su accountStatus a 'rejected' en base de datos.
 */
exports.checkInactivity = catchAsync(async (req, res, next) => {
  const now = Date.now();
  const activeStudents = await Student.find({ accountStatus: "active" });
  const deactivated = [];

  for (const student of activeStudents) {
    const activities = Array.isArray(student.assignedActivities)
      ? student.assignedActivities
      : [];
    let lastActivityDate = student.fechaArranque
      ? new Date(student.fechaArranque).getTime()
      : (student.createdAt ? new Date(student.createdAt).getTime() : now);

    for (const act of activities) {
      if (act.dueDate) {
        const t = new Date(act.dueDate).getTime();
        if (!Number.isNaN(t) && t > lastActivityDate) {
          lastActivityDate = t;
        }
      }
    }

    const diffMs = now - lastActivityDate;
    if (diffMs >= TWO_MONTHS_MS) {
      const daysInactive = Math.floor(diffMs / (24 * 60 * 60 * 1000));
      student.accountStatus = "rejected";
      await student.save({ validateBeforeSave: false });
      deactivated.push({
        studentId: student._id,
        nombreCompleto: student.nombreCompleto,
        daysInactive,
        accountStatus: "rejected",
      });
    }
  }

  res.status(200).json({
    status: "success",
    results: deactivated.length,
    data: { deactivated },
  });
});


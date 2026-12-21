const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const User = require("../models/user.model");
const Student = require("../models/student.model");
const { signToken } = require("../utils/jwt");
const Volunteer = require("../models/volunteer.model");

// Campos que solo puede fijar la coordinación. Se descartan del registro público
// para evitar asignación masiva (p. ej. registrarse ya activo o con horas).
const PROTECTED_FIELDS = [
  "_id",
  "authId",
  "role",
  "accountStatus",
  "accountActivated",
  "activationToken",
  "activationTokenExpires",
  "volunteerStatus",
  "horasCubrir",
  "horasAcreditadas",
  "horasPendientes",
  "assignedActivities",
  "cartaAceptacion",
  "cartaTermino",
  "nombreAuditor",
];

const withoutProtectedFields = (data) =>
  Object.fromEntries(
    Object.entries(data).filter(([key]) => !PROTECTED_FIELDS.includes(key)),
  );

const sendAuthResponse = (user, res, statusCode = 200) => {
  const token = signToken(user._id);
  res.status(statusCode).json({
    status: "success",
    token,
    user: {
      id: user._id,
      email: user.email,
      role: user.role,
    },
  });
};

exports.register = catchAsync(async (req, res, next) => {
  const { email: rawEmail, password } = req.body;

  const email = rawEmail?.trim().toLowerCase();

  if (!email || !password) {
    return next(new AppError("Email and password are required", 400));
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return next(new AppError("Email already registered", 400));
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ email, passwordHash });

  sendAuthResponse(user, res, 201);
});

exports.login = catchAsync(async (req, res, next) => {
  const { email: rawEmail, password } = req.body;

  const email = rawEmail?.trim().toLowerCase();

  if (!email || !password) {
    return next(new AppError("Email and password are required", 400));
  }

  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user || !(await user.comparePassword(password))) {
    return next(
      new AppError(
        "Invalid email or password",
        401,
      ),
    );
  }
  
  if (user.role === "volunteer") {
  
    const volunteer =
      await Volunteer.findOne({
        authId: user._id.toString(),
      });
  
    if (!volunteer) {
      return next(
        new AppError(
          "Volunteer profile not found",
          404,
        ),
      );
    }
  
    if (volunteer.volunteerStatus === "pending") {
      return next(
        new AppError(
          "Your volunteer request is pending Huellas validation",
          403,
        ),
      );
    }
  
    if (volunteer.volunteerStatus === "rejected") {
      return next(
        new AppError(
          "Your volunteer request was rejected",
          403,
        ),
      );
    }
  }
  
  sendAuthResponse(user, res);
});

exports.me = catchAsync(async (req, res) => {
  res.status(200).json({
    status: "success",
    user: {
      id: req.user._id,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

exports.signup = catchAsync(async (req, res, next) => {
  const { email: rawEmail, password, ...rawData } = req.body;
  const studentData = withoutProtectedFields(rawData);
  const email = rawEmail?.trim().toLowerCase();

  if (!email || !password) {
    return next(new AppError("Email and password are required", 400));
  }

  if (String(password).length < 8) {
    return next(new AppError("La contraseña debe tener al menos 8 caracteres.", 400));
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return next(new AppError("Email already registered", 400));
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ email, passwordHash });

  try {
    const fullName =
      studentData.nombreCompleto ||
      `${studentData.names || ""} ${studentData.apellidoPaterno || ""} ${studentData.apellidoMaterno || ""}`.trim() ||
      studentData.names ||
      "Estudiante SS";

    const student = await Student.create({
      ...studentData,
      nombreCompleto: fullName,
      authId: user._id.toString(),
      correoInstitucional: studentData.correoInstitucional || email,
      escuela: studentData.escuela || studentData.universidad || "Universidad Ejemplo (UE)",
      carrera: studentData.carrera || "Licenciatura",
      matricula: studentData.matricula || studentData.studentId || "PENDIENTE",
      periodType: studentData.periodType || "semestre",
      periodNumber: studentData.periodNumber || 1,
      semestre: studentData.semestre || studentData.semester || "1er Semestre",
      telefono: studentData.telefono || studentData.phone || "5550000000",
      fechaNacimiento: studentData.fechaNacimiento || studentData.birthdate || new Date("2000-01-01"),
      fechaArranque: studentData.serviceStartDate || studentData.fechaArranque || new Date(),
      fechaConclusion: studentData.serviceEndDate || studentData.fechaConclusion || undefined,
    });

    const token = signToken(user._id);
    res.status(201).json({
      status: "success",
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      data: { document: student },
    });
  } catch (err) {
    await User.findByIdAndDelete(user._id);
    throw err;
  }
});

exports.signupVolunteer = catchAsync(
  async (req, res, next) => {
    const {
      email: rawEmail,
      password,
      ...rawData
    } = req.body;
    const volunteerData = withoutProtectedFields(rawData);

    const email = rawEmail?.trim().toLowerCase();

    if (!email || !password) {
      return next(
        new AppError(
          "Email and password are required",
          400,
        ),
      );
    }

    if (String(password).length < 8) {
      return next(
        new AppError(
          "La contraseña debe tener al menos 8 caracteres.",
          400,
        ),
      );
    }

    const existing = await User.findOne({ email });

    if (existing) {
      return next(
        new AppError(
          "Email already registered",
          400,
        ),
      );
    }

    const passwordHash =
      await User.hashPassword(password);

    const user = await User.create({
      email,
      passwordHash,
      role: "volunteer",
    });

    try {
      const fullName =
        volunteerData.nombreCompleto ||
        `${volunteerData.names || ""} ${volunteerData.apellidoPaterno || ""} ${volunteerData.apellidoMaterno || ""}`.trim() ||
        volunteerData.names ||
        "Voluntario General";

      const volunteer =
        await Volunteer.create({
          ...volunteerData,
          nombreCompleto: fullName,
          authId: user._id.toString(),
          correoPersonal:
            volunteerData.correoPersonal || email,
          telefono: volunteerData.telefono || volunteerData.phone || "5550000000",
          fechaNacimiento: volunteerData.fechaNacimiento || volunteerData.birthdate || new Date("2000-01-01"),
          fechaInicioVoluntariado: volunteerData.fechaInicioVoluntariado || new Date(),
          volunteerStatus: "pending",
        });

      const token = signToken(user._id);

      res.status(201).json({
        status: "success",
        token,
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
        },
        data: {
          document: volunteer,
        },
      });
    } catch (err) {
      await User.findByIdAndDelete(user._id);
      throw err;
    }
  },
);

exports.activateVolunteer = catchAsync(
  async (req, res, next) => {
    const {
      token,
      password,
      confirmPassword,
    } = req.body;

    if (!token || !password || !confirmPassword) {
      return next(
        new AppError(
          "Token, password and password confirmation are required",
          400,
        ),
      );
    }

    if (password !== confirmPassword) {
      return next(
        new AppError(
          "Passwords do not match",
          400,
        ),
      );
    }

    const volunteer =
      await Volunteer.findOne({
        activationToken: token,
        activationTokenExpires: {
          $gt: new Date(),
        },
      });

    if (!volunteer) {
      return next(
        new AppError(
          "Invalid or expired activation token",
          400,
        ),
      );
    }

    if (volunteer.volunteerStatus !== "active") {
      return next(
        new AppError(
          "Volunteer is not active",
          403,
        ),
      );
    }

    if (volunteer.accountActivated) {
      return next(
        new AppError(
          "Volunteer account is already activated",
          400,
        ),
      );
    }

    const existingUser =
      await User.findOne({
        email: volunteer.correoPersonal,
      });

    if (existingUser) {
      return next(
        new AppError(
          "An account already exists with this email",
          400,
        ),
      );
    }

    const passwordHash =
      await User.hashPassword(password);

    const user = await User.create({
      email: volunteer.correoPersonal,
      passwordHash,
      role: "volunteer",
    });

    volunteer.authId = user._id.toString();
    volunteer.accountActivated = true;
    volunteer.activationToken = null;
    volunteer.activationTokenExpires = null;

    await volunteer.save();

    const authToken = signToken(user._id);

    res.status(200).json({
      status: "success",
      token: authToken,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  },
);

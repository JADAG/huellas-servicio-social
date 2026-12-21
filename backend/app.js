const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

for (const name of ["JWT_SECRET", "CERTIFICATE_SECRET", "MONGODB_URI"]) {
  if (!process.env[name]) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
}

const AppError = require("./utils/appError.js");

const authRouter = require("./routes/auth.route.js");
const studentRouter = require("./routes/student.route.js");
const surveyRouter = require("./routes/survey.route.js");
const contactRouter = require("./routes/contact.route.js");

const activityRouter = require("./routes/activity.route.js");
const quickActivityRouter = require("./routes/quickActivity.route.js");
const petRouter = require("./routes/pet.route.js");

const uploadRouter = require("./routes/upload.route.js");
const accreditationRouter = require("./routes/accreditation.route.js");
const talkRouter = require("./routes/talk.route.js");
const campaignRouter = require("./routes/campaign.route.js");
const adoptionRouter = require("./routes/adoption.route.js");
const identificationRouter = require("./routes/identification.route.js");
const volunteerRouter = require("./routes/volunteer.route.js");
const joinRequestRouter = require("./routes/join-request.route.js");

const app = express();

app.use(
  cors({
    origin: (process.env.CORS_ORIGIN || "http://localhost:4200").split(","),
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

app.use("/auth", authRouter);
app.use("/activity", activityRouter);
app.use("/quick-activities", quickActivityRouter);
app.use("/pet", petRouter);
app.use("/upload", uploadRouter);
app.use("/student", studentRouter);
app.use("/accreditation", accreditationRouter);
app.use("/talk", talkRouter);
app.use("/campaign", campaignRouter);
app.use("/adoption", adoptionRouter);
app.use("/identification", identificationRouter);
app.use("/volunteer", volunteerRouter);
app.use("/join-request", joinRequestRouter);
app.use("/survey", surveyRouter);
app.use("/contact", contactRouter);

// Ruta pública para verificación y descarga segura de constancias mediante hash HMAC-SHA256
const { verifyHashedCertificate } = require("./controllers/student.controller.js");
app.get("/certificate/v/:hashToken", verifyHashedCertificate);

app.get("/", (req, res) => {
  res.render("hello", { message: "Hello World" });
});

app.all("*", (req, res, next) => {
  next(new AppError(`${req.originalUrl} not found`, 404));
});

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: "error",
    message: err.message,
  });
});

mongoose.connection.on("connected", () => console.log("MongoDB connected"));
mongoose.connection.on("disconnected", () => console.log("MongoDB disconnected"));

mongoose.connect(process.env.MONGODB_URI).catch((err) => {
  console.error("MongoDB connection error:", err.message);
  process.exit(1);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening at http://localhost:${PORT}`);
});

module.exports = app;

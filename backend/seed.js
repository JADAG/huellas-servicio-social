/**
 * Carga datos de demostración. Todas las personas, correos y animales son ficticios.
 * Borra el contenido previo, por lo que solo corre contra una base local.
 */
require("dotenv").config();
const mongoose = require("mongoose");

const User = require("./models/user.model");
const Student = require("./models/student.model");
const Volunteer = require("./models/volunteer.model");
const Activity = require("./models/activity.model");
const QuickActivity = require("./models/quickActivity.model");
const Accreditation = require("./models/accreditation.model");
const Adoption = require("./models/adoption.model");
const Campaign = require("./models/campaign.model");
const Identification = require("./models/identification.model");
const Talk = require("./models/talk.model");
const JoinRequest = require("./models/join-request.model");
const Survey = require("./models/survey.model");

const PASSWORD = "Demo12345";
const uri = process.env.MONGODB_URI || "";

if (!/^mongodb:\/\/(127\.0\.0\.1|localhost|mongo)(:\d+)?\//.test(uri)) {
  console.error("El seed borra datos: solo se permite contra una base local.");
  process.exit(1);
}

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

async function createUser(email, role) {
  return User.create({ email, role, passwordHash: await User.hashPassword(PASSWORD) });
}

async function main() {
  await mongoose.connect(uri);

  const models = [
    User, Student, Volunteer, Activity, QuickActivity, Accreditation,
    Adoption, Campaign, Identification, Talk, JoinRequest, Survey,
  ];
  for (const model of models) await model.deleteMany({});

  await createUser("admin@huellas.example", "admin");

  const activities = await Activity.insertMany([
    { title: "Limpieza de refugio", description: "Apoyo en limpieza y alimentación.", type: "Presencial", valueInHours: 8, startDate: daysFromNow(5), dueDate: daysFromNow(5), startTime: "09:00", endTime: "13:00", maxParticipants: 15 },
    { title: "Jornada de esterilización", description: "Registro y acompañamiento a familias.", type: "Presencial", valueInHours: 10, startDate: daysFromNow(12), dueDate: daysFromNow(12), startTime: "08:00", endTime: "14:00", maxParticipants: 20 },
    { title: "Contenido para redes", description: "Diseño de publicaciones de adopción.", type: "En línea", valueInHours: 5, startDate: daysFromNow(2), dueDate: daysFromNow(9), maxParticipants: null },
    { title: "Feria de adopción", description: "Atención en el módulo de adopción.", type: "Presencial", valueInHours: 12, startDate: daysFromNow(-10), dueDate: daysFromNow(-10), startTime: "10:00", endTime: "16:00", maxParticipants: 10 },
  ]);

  const assign = (activity, status, extra = {}) => ({
    activityRef: activity._id, title: activity.title, type: activity.type,
    dueDate: activity.dueDate, valueInHours: activity.valueInHours, status, ...extra,
  });

  const people = [
    ["Ana", "Torres", "Medicina Veterinaria", 186, "active", [assign(activities[3], "validated", { validatedHours: 12, performance: "excellent", performanceComment: "Gran trato con las familias." }), assign(activities[0], "registered")]],
    ["Luis", "Ramírez", "Ingeniería de Software", 92, "active", [assign(activities[2], "registered")]],
    ["Sofía", "Méndez", "Psicología", 340, "active", [assign(activities[0], "registered"), assign(activities[1], "registered")]],
    ["Diego", "Herrera", "Diseño Gráfico", 10, "pending", []],
  ];

  const students = [];
  for (const [i, [name, last, career, hours, status, assigned]] of people.entries()) {
    const email = i === 0 ? "estudiante@huellas.example" : `${name.normalize("NFD").replace(/\W/g, "").toLowerCase()}@alumnos.example.edu`;
    const user = await createUser(email, "student");
    students.push(await Student.create({
      authId: String(user._id), nombreCompleto: `${name} ${last}`, names: name, apellidoPaterno: last,
      matricula: `DEMO-${String(i + 1).padStart(3, "0")}`, correoInstitucional: email, correoPersonal: email,
      escuela: "Universidad Ejemplo (UE)", carrera: career, telefono: "5550000000",
      fechaNacimiento: new Date("2002-03-15"), fechaArranque: daysFromNow(-60), fechaConclusion: daysFromNow(120),
      horasCubrir: 480, horasAcreditadas: hours, horasPendientes: 480 - hours,
      accountStatus: status, assignedActivities: assigned,
    }));
  }

  const volunteerUser = await createUser("voluntario@huellas.example", "volunteer");
  await Volunteer.create([
    { authId: String(volunteerUser._id), nombreCompleto: "Marta Salas", names: "Marta", apellidoPaterno: "Salas", correoPersonal: "voluntario@huellas.example", telefono: "5550000000", fechaNacimiento: new Date("1994-07-02"), volunteerStatus: "active", accountStatus: "active", accountActivated: true, occupation: "Fotógrafa", assignedActivities: [assign(activities[1], "registered")] },
    { nombreCompleto: "Pablo Núñez", correoPersonal: "pablo@example.com", telefono: "5550000000", fechaNacimiento: new Date("1988-11-20"), volunteerStatus: "pending" },
  ]);

  await Accreditation.create([
    { studentRef: students[0]._id, type: "EVENT", eventType: "SHELTER_CLEANING", date: daysFromNow(-3), hoursPerformed: 4, hoursAccredited: 16, comments: "Limpieza de fin de semana." },
    { studentRef: students[1]._id, type: "SOCIAL_MEDIA", date: daysFromNow(-6), reactionsCount: 40, hoursAccredited: 13 },
    { studentRef: students[2]._id, type: "STERILIZATION", date: daysFromNow(-15), quantity: 2, hoursAccredited: 20, status: "approved" },
  ]);
  await QuickActivity.create({ title: "Limpieza de refugio", type: "Presencial", valueInHours: 8, startTime: "09:00", endTime: "13:00", maxParticipants: 15 });
  await Adoption.create([
    { responsibleName: "Familia Ortega", animalName: "Canela", species: "DOG", breed: "Mestiza", animalAge: 2, trialStartDate: daysFromNow(-7) },
    { responsibleName: "Familia Vega", animalName: "Michi", species: "CAT", animalAge: 1, trialStartDate: daysFromNow(-30), definitiveStartDate: daysFromNow(-14) },
  ]);
  await Campaign.create({ responsibleName: "Rosa Díaz", petName: "Toby", species: "DOG", sterilizationDate: daysFromNow(-20), sterilizationLocation: "Centro Comunitario Demo" });
  await Identification.create({ linkerName: "Ana Torres", studentRef: students[0]._id, responsibleName: "Rosa Díaz", species: "DOG", animalName: "Toby", material: "STEEL" });
  await Talk.create({ name: "Tenencia responsable", date: daysFromNow(-8), location: "Universidad Ejemplo", participants: [{ name: "Asistente Demo", age: 21 }] });
  await JoinRequest.create({ applicantType: "GENERAL", nombreCompleto: "Clara Ruiz", correo: "clara@example.com", telefono: "5550000000", fechaNacimiento: new Date("1999-05-05") });

  console.log(`Datos de demostración listos. Contraseña de las cuentas: ${PASSWORD}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

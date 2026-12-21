/**
 * Pruebas de extremo a extremo de los permisos de la API.
 * Requieren la API corriendo con los datos de `npm run seed`.
 */
const { test, before } = require("node:test");
const assert = require("node:assert/strict");

const BASE = process.env.API_URL || "http://localhost:3000";
const tokens = {};
const ids = {};

async function api(path, { as, method = "GET", body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: {
      ...(body && { "content-type": "application/json" }),
      ...(as && { authorization: `Bearer ${tokens[as]}` }),
    },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* respuesta no JSON */ }
  return { status: res.status, json, text, headers: res.headers };
}

before(async () => {
  for (const [name, email] of Object.entries({
    admin: "admin@huellas.example",
    student: "estudiante@huellas.example",
    volunteer: "voluntario@huellas.example",
  })) {
    const { json } = await api("/auth/login", { method: "POST", body: { email, password: "Demo12345" } });
    tokens[name] = json.token;
    ids[name] = json.user.id;
  }
  const { json } = await api("/student", { as: "admin" });
  ids.own = json.data.documents.find((s) => s.authId === ids.student)._id;
  ids.other = json.data.documents.find((s) => s.authId !== ids.student)._id;
});

const adminOnly = [
  "/accreditation", "/adoption", "/campaign", "/identification",
  "/join-request", "/talk", "/volunteer", "/student", "/contact", "/quick-activities",
];

for (const path of adminOnly) {
  test(`GET ${path}: solo administradores`, async () => {
    assert.equal((await api(path)).status, 401);
    assert.equal((await api(path, { as: "student" })).status, 403);
    assert.equal((await api(path, { as: "admin" })).status, 200);
  });
}

test("un estudiante no puede modificar expedientes ni sus propias horas", async () => {
  const body = { horasAcreditadas: 480 };
  for (const id of [ids.own, ids.other]) {
    assert.equal((await api(`/student/${id}`, { as: "student", method: "PATCH", body })).status, 403);
  }
  await api("/student/me", { as: "student", method: "PATCH", body: { ...body, cartaTermino: "http://x" } });
  const { json } = await api(`/student/auth/${ids.student}`, { as: "student" });
  assert.notEqual(json.data.document.horasAcreditadas, 480);
  assert.equal(json.data.document.cartaTermino, "pending");
});

test("un estudiante solo ve y registra sus propias acreditaciones", async () => {
  assert.equal((await api(`/accreditation/student/${ids.own}`, { as: "student" })).status, 200);
  assert.equal((await api(`/accreditation/student/${ids.other}`, { as: "student" })).status, 403);
  const body = { studentRef: ids.other, type: "INDUCTION", date: "2026-01-10" };
  assert.equal((await api("/accreditation", { as: "student", method: "POST", body })).status, 403);
});

test("aprobar una acreditación suma sus horas al expediente", async () => {
  const created = await api("/accreditation", {
    as: "student", method: "POST",
    body: { studentRef: ids.own, type: "EVENT", eventType: "GENERAL", hoursPerformed: 3, date: "2026-01-10" },
  });
  assert.equal(created.status, 201);
  const { _id, hoursAccredited } = created.json.data.document;
  assert.equal(hoursAccredited, 6);

  assert.equal((await api(`/accreditation/${_id}/approve`, { as: "student", method: "PATCH" })).status, 403);

  const hours = async () => (await api(`/student/${ids.own}`, { as: "admin" })).json.data.document.horasAcreditadas;
  const previous = await hours();
  assert.equal((await api(`/accreditation/${_id}/approve`, { as: "admin", method: "PATCH" })).status, 200);
  assert.equal(await hours(), previous + 6);
});

test("el registro ignora campos reservados a la coordinación", async () => {
  const email = `nuevo${Date.now()}@alumnos.example.edu`;
  const { status, json } = await api("/auth/signup", {
    method: "POST",
    body: { email, password: "Demo12345", names: "Prueba", accountStatus: "active", horasAcreditadas: 480 },
  });
  assert.equal(status, 201);
  assert.equal(json.data.document.accountStatus, "pending");
  assert.notEqual(json.data.document.horasAcreditadas, 480);
});

test("un voluntario consulta su perfil, pero no el de otros", async () => {
  assert.equal((await api(`/volunteer/${ids.volunteer}`, { as: "volunteer" })).status, 200);
  const { json } = await api("/volunteer", { as: "admin" });
  const other = json.data.documents.find((v) => v.authId !== ids.volunteer);
  assert.equal((await api(`/volunteer/${other._id}`, { as: "volunteer" })).status, 403);
});

test("la constancia final exige horas cumplidas y una firma válida", async () => {
  const path = `/student/${ids.own}/certificate/completion`;
  assert.equal((await api(path)).status, 401);
  assert.equal((await api(path, { as: "student" })).status, 403);
  assert.equal((await api(`/student/${ids.other}/certificate/acceptance`, { as: "student" })).status, 403);

  await api(`/student/${ids.own}`, { as: "admin", method: "PATCH", body: { issueCompletionCertificate: true } });
  const { status, json } = await api(path, { as: "student" });
  assert.equal(status, 200);

  const link = new URL(json.data.url).pathname;
  const ok = await api(link);
  assert.equal(ok.status, 200);
  assert.match(ok.text, /Ana Torres/);
  assert.equal((await api(link.slice(0, -1))).status, 403);
  assert.equal((await api(link.slice(0, -4) + "0000")).status, 403);
});

test("los formularios públicos permiten crear sin sesión", async () => {
  const body = { responsibleName: "Demo", animalName: "Luna", species: "CAT" };
  assert.equal((await api("/adoption", { method: "POST", body })).status, 201);
});

test("inscribirse y cancelar una actividad", async () => {
  const { json } = await api("/activity", { as: "student" });
  const activity = json.data.documents.find((a) => a.title === "Contenido para redes");
  assert.equal((await api(`/activity/${activity._id}/assign`, { as: "student", method: "POST" })).status, 200);
  assert.equal((await api(`/activity/${activity._id}/assign`, { as: "student", method: "POST" })).status, 400);
  assert.equal((await api(`/activity/${activity._id}/cancel-registration`, { as: "student", method: "PATCH" })).status, 200);
  assert.equal((await api(`/activity/${activity._id}`, { as: "student", method: "DELETE" })).status, 403);
});

test("un estudiante ve los nombres de los participantes, pero no sus datos", async () => {
  const { json } = await api("/activity", { as: "student" });
  const activity = json.data.documents.find((a) => a.title === "Limpieza de refugio");
  const res = await api(`/activity/${activity._id}/participants`, { as: "student" });
  assert.equal(res.status, 200);
  assert.ok(res.json.data.documents.length > 0);
  for (const p of res.json.data.documents) {
    assert.deepEqual(Object.keys(p).sort(), ["fullName", "id"]);
  }
});

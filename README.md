# Huellas: gestión de servicio social y voluntariado

Plataforma web para una asociación de bienestar animal: registra estudiantes y voluntarios, organiza actividades, acredita horas de servicio social y emite constancias verificables.

> **Proyecto real, versión de portafolio.** El sistema se desarrolló en equipo para una organización real, con su autorización para mostrarlo. Esta versión usa una marca ficticia ("Huellas") y datos inventados.

**English:** Full-stack platform (Angular, Express, MongoDB) built by a team for a real animal-welfare nonprofit. It manages students and volunteers, activities, service-hour accreditation and verifiable certificates. See [my contribution](#mi-contribución).

![Panel administrativo](docs/img/panel-admin.png)

## Mi contribución

Soy **Johan** ([@JADAG](https://github.com/JADAG)). Entre agosto y noviembre de 2026 desarrollé, en frontend y backend:

| Módulo | Qué hice | Código |
|---|---|---|
| **Acreditación de horas** | 12 tipos de actividad con reglas de cálculo, solicitud, aprobación y rechazo | [reglas](backend/utils/accreditationRules.js) · [API](backend/controllers/accreditation.controller.js) · [pantalla](frontend/src/app/components/accreditation-list) |
| **Actividades** | Inscripción con cupo, cancelación, asistencia, validación de horas y evaluación de desempeño | [API](backend/controllers/activity.controller.js) · [detalle](frontend/src/app/components/activity-detail) |
| **Voluntariado** | Solicitudes de ingreso, perfiles y estados | [API](backend/controllers/volunteer.controller.js) · [solicitudes](frontend/src/app/components/join-request-list) |
| **Adopciones, campañas, pláticas y placas** | Modelos, API, listados y vistas de detalle | [adopciones](frontend/src/app/components/adoption-list) · [campañas](frontend/src/app/components/campaign-list) · [pláticas](frontend/src/app/components/talk-list) · [placas](frontend/src/app/components/identification-list) |
| **Plantillas de actividades** | Actividades reutilizables que se publican con un clic | [API](backend/controllers/quickActivity.controller.js) · [pantalla](frontend/src/app/components/quick-activities) |
| **Roles** | Estudiante, voluntario y administrador | [middleware](backend/middlewares/role.middleware.js) |
| **Interfaz** | Rediseño de las pantallas principales y nuevo panel administrativo | [panel](frontend/src/app/components/admin-home) · [inicio](frontend/src/app/components/home) |
| **Seguridad** | Auditoría de 11 hallazgos: autorización por rol, CORS, separación de secretos, protección contra XSS y aislamiento de constancias | Trabajo de noviembre sobre una versión posterior, no incluida aquí |

Otros integrantes ampliaron después varios de estos archivos.

## Equipo

| Integrante | Aportación principal |
|---|---|
| [@JADAG](https://github.com/JADAG) | Módulos descritos arriba |
| [@riosisraelg](https://github.com/riosisraelg) | Registro en 4 fases, constancias, regla de inactividad y sistema de diseño |
| [@Fexg](https://github.com/Fexg) | Autenticación JWT, archivos en GridFS, migración de Firebase a la API y actualización a Angular 22 |
| [@felix-rojas](https://github.com/felix-rojas) | Base del proyecto, encuestas y despliegue inicial |
| [@MariaJoseGaytan](https://github.com/MariaJoseGaytan) | Encuestas, correo e identidad visual inicial |
| [@GabrielCU](https://github.com/GabrielCU) | Validación de datos |
| [@CarlosGalicia1](https://github.com/CarlosGalicia1) | Búsqueda de estudiantes |

## Pantallas

| Actividades | Acreditaciones |
|---|---|
| ![Actividades](docs/img/actividades.png) | ![Acreditaciones](docs/img/acreditaciones.png) |
| **Expedientes** | **Inicio del estudiante** |
| ![Expedientes](docs/img/expedientes.png) | ![Inicio](docs/img/inicio-estudiante.png) |

## Arquitectura

```mermaid
flowchart LR
  U[Estudiante, voluntario o admin] --> A[Angular 22]
  A -->|HTTP + JWT| E[API Express]
  E --> R[Permisos por rol]
  R --> C[Controladores]
  C --> M[(MongoDB)]
  C --> G[(GridFS: archivos)]
```

- **Permisos en la API:** cada ruta valida sesión y rol. Un estudiante solo accede a su información.
- **Constancias:** cada enlace lleva una firma HMAC-SHA256; si se altera, deja de funcionar.
- **Horas:** las reglas de cálculo están en un solo módulo y se aplican en el servidor.

## Cómo ejecutarlo

Requiere Node.js 22 y Docker (o MongoDB local).

```bash
docker compose up -d

cd backend
cp .env.example .env
npm install
npm run seed      # borra y carga datos ficticios
npm start         # http://localhost:3000
```

En otra terminal:

```bash
cd frontend
npm install
npm start         # http://localhost:4200
```

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@huellas.example` | `Demo12345` |
| Estudiante | `estudiante@huellas.example` | `Demo12345` |
| Voluntario | `voluntario@huellas.example` | `Demo12345` |

Pruebas de la API, con el servidor en marcha: `cd backend && npm test`

## Sobre esta versión

Se basa en el código de octubre de 2026; el sistema original siguió evolucionando. Respecto a él se reemplazaron la marca, los textos institucionales y la plantilla de constancias; se agregaron datos de demostración y pruebas de permisos, y se actualizaron dependencias. El historial de Git original permanece privado.

Código publicado con fines de portafolio. Todos los derechos pertenecen a sus autores.

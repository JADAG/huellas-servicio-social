import { Student } from '../interfaces/student.interfaces';

export interface BackendStudent {
  _id?: string;
  authId?: string;

  nombreCompleto: string;
  matricula: string;
  curp?: string;

  correoPersonal?: string;
  correoInstitucional: string;

  escuela: string;
  carrera: string;

  fechaArranque: string | Date;
  
  fechaConclusion?: string | Date;

  nombreAuditor: string;
  telefono: string;
  comoSupisteDeHuellas?: string;

  fechaNacimiento: string | Date;

  horasCubrir: number;
  horasAcreditadas: number;
  horasPendientes: number;

  semestre?: number | string;
  periodType?: string;
  periodNumber?: number | string;

  cartaAceptacion: string;
  cartaTermino: string;
  constanciaPlatica: string;
  reporteActividades: string;
  reporteFinal: string;

  facebookUsuario?: string;
  instagramUsuario?: string;
  tiktokUsuario?: string;
  xUsuario?: string;
  youtubeUsuario?: string;
  linkedinUsuario?: string;
  accountStatus?: 'pending' | 'active' | 'rejected';

  assignedActivities?: Array<{
    activityRef?: string;
    title: string;
    type: string;
    comments: string;
    dueDate: string | Date;
    valueInHours: number;
    validatedHours: number;
    status?:
  | 'registered'
  | 'attended'
  | 'absent'
  | 'validated'
  | 'cancelled';

  performance?:
  | 'pending'
  | 'very_bad'
  | 'bad'
  | 'good'
  | 'very_good'
  | 'excellent'
  | 'absent';

performanceComment?: string;
  }>;
}

interface ApiListResponse {
  status: string;
  results: number;
  data: {
    documents: BackendStudent[];
  };
}

interface ApiDocumentResponse {
  status: string;
  data: {
    document: BackendStudent;
  };
}

function toDate(
  value: string | Date | undefined,
): Date {
  if (!value) {
    return new Date();
  }

  return value instanceof Date
    ? value
    : new Date(value);
}

export function mapBackendStudentToFrontend(
  doc: BackendStudent,
): Student {
  return {
    id: doc._id ?? '',
    authId: doc.authId ?? '',

    matricula: doc.matricula ?? '',
    curp: doc.curp ?? (doc as any).CURP ?? '',

    fullName: doc.nombreCompleto,

    mail: doc.correoPersonal ?? '',

    schoolMail: doc.correoInstitucional,

    phone: doc.telefono,

    comoSupisteDeHuellas: doc.comoSupisteDeHuellas ?? '',

    career: doc.carrera,

    school: doc.escuela,

    auditorName: doc.nombreAuditor,

    birthDate: toDate(
      doc.fechaNacimiento,
    ),

    semester: doc.semestre ?? 1,
    periodType: doc.periodType,
    periodNumber: doc.periodNumber,

    horasCubrir:
      doc.horasCubrir ?? 0,

    horasAcreditadas:
      doc.horasAcreditadas ?? 0,

    horasPendientes:
      doc.horasPendientes ?? 0,

    cartaAceptacion:
      doc.cartaAceptacion ?? 'pending',

    cartaTermino:
      doc.cartaTermino ?? 'pending',

    constanciaPlatica:
      doc.constanciaPlatica ?? 'pending',

    reporteActividades:
      doc.reporteActividades ?? 'pending',

    reporteFinal: 
      doc.reporteFinal ?? 'pending',

    assignedActivities:
      (doc.assignedActivities ?? []).map(
        (activity) => ({
          activityRef:
            activity.activityRef?.toString() ?? '',

          title:
            activity.title,

          type:
            activity.type,

          comments:
            activity.comments,

          dueDate:
            toDate(activity.dueDate),

          valueInHours:
            activity.valueInHours,

          validatedHours:
            activity.validatedHours,

          status:
            activity.status ?? 'registered',
          
            performance:
            activity.performance ??
            'pending',
          
          performanceComment:
            activity.performanceComment ??
            '',
        }),
      ),

    periods: [
      {
        desiredHours:
          doc.horasCubrir ?? 0,

        validatedHours:
          doc.horasAcreditadas ?? 0,

        begin:
          toDate(doc.fechaArranque),

        end:
          toDate(
            doc.fechaConclusion ??
            doc.fechaArranque,
          ),
      },
    ],

    socialMedia: {
      facebook:
        doc.facebookUsuario ?? '',

      instagram:
        doc.instagramUsuario ?? '',

      tiktok:
        doc.tiktokUsuario ?? '',

      x:
        doc.xUsuario ?? '',

      youtube:
        doc.youtubeUsuario ?? '',

      linkedin:
        doc.linkedinUsuario ?? '',
    },

    created:
      toDate(doc.fechaArranque),

    updated:
      toDate(
        doc.fechaConclusion ??
        doc.fechaArranque,
      ),

    accountStatus:
      doc.accountStatus ?? 'pending',
  };
}

export function mapFrontendStudentToBackend(
  student: Partial<Student>,
): Partial<BackendStudent> {
  const period =
    student.periods?.[0];

  const desiredHours =
    student.horasCubrir ??
    period?.desiredHours ??
    0;
  
  const validatedHours =
    student.horasAcreditadas ??
    period?.validatedHours ??
    0;

  return {
    authId:
      student.authId,

    nombreCompleto:
      student.fullName,

    matricula:
      student.matricula ?? '',

    correoPersonal:
      student.mail,

    correoInstitucional:
      student.schoolMail,

    escuela:
      student.school,

    carrera:
      student.career,

    nombreAuditor:
      student.auditorName,

    telefono:
      student.phone,

    comoSupisteDeHuellas:
      student.comoSupisteDeHuellas,
    
    fechaNacimiento:
      student.birthDate?.toISOString?.(),

    fechaArranque:
      period?.begin?.toISOString?.(),

    fechaConclusion:
      period?.end?.toISOString?.(),

    horasCubrir:
      desiredHours,

    horasAcreditadas:
      validatedHours,

    horasPendientes:
      Math.max(
        desiredHours - validatedHours,
        0,
      ),

    semestre:
      student.semester,

    /*
     * MUY IMPORTANTE:
     * Conservamos las referencias actuales.
     * Ya no las sobrescribimos con "pending".
     */
    cartaAceptacion:
      student.cartaAceptacion,

    cartaTermino:
      student.cartaTermino,

    constanciaPlatica:
      student.constanciaPlatica,
    
    reporteActividades:
      student.reporteActividades,

    facebookUsuario:
      student.socialMedia?.facebook,

    instagramUsuario:
      student.socialMedia?.instagram,

    tiktokUsuario:
      student.socialMedia?.tiktok,

    xUsuario:
      student.socialMedia?.x,

    youtubeUsuario:
      student.socialMedia?.youtube,

    linkedinUsuario:
      student.socialMedia?.linkedin,

    accountStatus:
      student.accountStatus,
  };
}

export type {
  ApiListResponse,
  ApiDocumentResponse,
};
export type ColumnKeys<T> = (keyof T)[];

export interface AssignedActivity {
  activityRef: string;
  title: string;
  type: string;
  comments: string;
  dueDate: Date;
  valueInHours: number;
  validatedHours: number;
  status:
  | 'registered'
  | 'attended'
  | 'absent'
  | 'validated'
  | 'cancelled';

  performance:
  | 'pending'
  | 'very_bad'
  | 'bad'
  | 'good'
  | 'very_good'
  | 'excellent'
  | 'absent';

performanceComment: string;
}

export interface Period {
  desiredHours: number;
  validatedHours: number;
  begin: Date;
  end: Date;
}

export interface Socials {
  facebook: string;
  instagram: string;
  tiktok: string;
  x: string;
  youtube: string;
  linkedin: string;
}

export interface Student {
  id: string;
  authId: string;
  matricula: string;
  curp?: string;
  assignedActivities: AssignedActivity[];
  auditorName: string;
  birthDate: Date;
  career: string;
  fullName: string;
  mail: string;
  periods: Period[];
  phone: string;
  school: string;
  schoolMail: string;
  semester: number | string;
  periodType?: string;
  periodNumber?: number | string;
  socialMedia: Socials;
  created: Date;
  updated: Date;
  cartaAceptacion: string;
  cartaTermino: string;
  constanciaPlatica: string;
  reporteActividades: string;
  reporteFinal: string;
  horasCubrir: number;
  horasAcreditadas: number;
  horasPendientes: number;
  comoSupisteDeHuellas: string;
  accountStatus?: 'pending' | 'active' | 'rejected';
}

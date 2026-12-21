export type ColumnKeys<T> = (keyof T)[];

export interface Activity {
  id: string;
  idActividad: string;
  title: string;
  description: string;
  type: string;
  updated: Date;
  created: Date;
  startDate: Date;
  dueDate: Date;
  startTime: string;
  endTime: string;
  valueInHours: number;
  url: string;

  // null = sin límite
  // número = máximo de participantes
  maxParticipants: number | null;
  participantCount: number;
}
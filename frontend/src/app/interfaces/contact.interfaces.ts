export type ColumnKeys<T> = (keyof T)[];

interface followUp {
  assignedID: string;
  dateFollowUp: Date;
  status: string;
}

export interface Contact {
  name: string;
  address: string;
  age: number;
  associatedStudentID: string;
  followUp: followUp[];
  dateFollowUp: Date;
  phoneNumbers: string[];
  mail: string;
}

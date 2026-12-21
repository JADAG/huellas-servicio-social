export interface Pet {
  id?: string;
  orden: number;
  timestamp_registry: Date;
  email: string;
  responsibleOwner: string;
  address: string;
  phoneNumbers: string;
  petName: string;
  petType: string;
  petSex: string;
  petRace: string;
  petAge: string;
  lastVaccineDate: Date;
  lastDewormingDate: Date;
  lastPeriod: Date;
  lastLactancy: Date;
  alergies: string;
  hasIdentifier: boolean;
  medicalIndications: boolean;
  status: string;
  folio: string;
  appointmentDate: Date;
}

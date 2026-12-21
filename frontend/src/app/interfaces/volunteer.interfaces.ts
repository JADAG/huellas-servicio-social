import { AssignedActivity } from './student.interfaces';

export type VolunteerType =
  | 'GENERAL'
  | 'SERVICE_SOCIAL';

export interface Volunteer {
  id: string;
  authId: string;

  volunteerType: VolunteerType;

  fullName: string;
  mail: string;
  phone: string;

  birthDate: Date;
  volunteerStartDate: Date;

  howDidYouHearAboutHuellas: string;

  socialMedia: {
    facebook: string;
    instagram: string;
    tiktok: string;
    x: string;
    youtube: string;
    linkedin: string;
  };

  assignedActivities: AssignedActivity[];

  accountStatus?: 'pending' | 'active' | 'rejected';
  volunteerStatus?: 'pending' | 'active' | 'rejected';

  created: Date;
  updated: Date;
}

export interface VolunteerListItem {
    id: string;
  
    fullName: string;
  
    volunteerType:
      | 'GENERAL'
      | 'SERVICE_SOCIAL';
  
    mail: string;
  
    phone: string;
  
    school?: string;
  
    career?: string;
  
    semester?: number | string;
  
    matricula?: string;
  
    desiredHours?: number;
  
    validatedHours?: number;
  
    pendingHours?: number;
  
    volunteerStartDate: Date;
  
    periodEnd?: Date;

    accountStatus?: 'pending' | 'active' | 'rejected';
  }

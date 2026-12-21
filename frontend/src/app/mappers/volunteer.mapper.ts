import {
    Volunteer,
    VolunteerListItem,
    VolunteerType,
  } from '../interfaces/volunteer.interfaces';
  
  import { Student } from '../interfaces/student.interfaces';
  
  export interface BackendVolunteer {
    _id: string;
    authId?: string;
    volunteerType: VolunteerType;
    volunteerStatus?: 'pending' | 'active' | 'rejected';
    accountStatus?: 'pending' | 'active' | 'rejected';
    nombreCompleto: string;
    correoPersonal?: string;
    telefono: string;
    fechaNacimiento: string;
    fechaInicioVoluntariado: string;
    comoSupisteDeHuellas?: string;
    facebookUsuario?: string;
    instagramUsuario?: string;
    tiktokUsuario?: string;
    xUsuario?: string;
    youtubeUsuario?: string;
    linkedinUsuario?: string;
    assignedActivities?: any[];
    createdAt: string;
    updatedAt: string;
  }
  
  export function mapVolunteer(
    volunteer: BackendVolunteer,
  ): Volunteer {
    const status = (volunteer.accountStatus || volunteer.volunteerStatus || 'pending') as 'pending' | 'active' | 'rejected';
    return {
      id: volunteer._id,
      authId: volunteer.authId ?? '',
      volunteerType: volunteer.volunteerType,
      accountStatus: status,
      volunteerStatus: status,
      fullName: volunteer.nombreCompleto,
      mail: volunteer.correoPersonal ?? '',
      phone: volunteer.telefono,
      birthDate: new Date(volunteer.fechaNacimiento),
      volunteerStartDate: new Date(
        volunteer.fechaInicioVoluntariado,
      ),
      howDidYouHearAboutHuellas:
        volunteer.comoSupisteDeHuellas ?? '',
      socialMedia: {
        facebook: volunteer.facebookUsuario ?? '',
        instagram: volunteer.instagramUsuario ?? '',
        tiktok: volunteer.tiktokUsuario ?? '',
        x: volunteer.xUsuario ?? '',
        youtube: volunteer.youtubeUsuario ?? '',
        linkedin: volunteer.linkedinUsuario ?? '',
      },
      assignedActivities:
        volunteer.assignedActivities ?? [],
      created: new Date(volunteer.createdAt),
      updated: new Date(volunteer.updatedAt),
    };
  }
  
  export function mapVolunteerToListItem(
    volunteer: Volunteer,
  ): VolunteerListItem {
    return {
      id: volunteer.id,
      fullName: volunteer.fullName,
      volunteerType: volunteer.volunteerType,
      mail: volunteer.mail,
      phone: volunteer.phone,
      volunteerStartDate:
        volunteer.volunteerStartDate,
      accountStatus: volunteer.accountStatus ?? 'pending',
    };
  }
  
  export function mapStudentToVolunteerListItem(
    student: Student,
  ): VolunteerListItem {
    const period =
      student.periods?.length
        ? student.periods[
            student.periods.length - 1
          ]
        : null;
  
    return {
      id: student.id,
      fullName: student.fullName,
      volunteerType: 'SERVICE_SOCIAL',
      mail: student.mail,
      phone: student.phone,
      school: student.school,
      career: student.career,
      semester: student.semester,
      matricula: student.matricula,
      desiredHours:
        student.horasCubrir ??
        period?.desiredHours ??
        0,
      validatedHours:
        student.horasAcreditadas ??
        period?.validatedHours ??
        0,
      pendingHours:
        student.horasPendientes ??
        Math.max(
          (student.horasCubrir ?? 0) -
            (student.horasAcreditadas ?? 0),
          0,
        ),
      volunteerStartDate:
        period?.begin ??
        new Date(),
      periodEnd:
        period?.end,
      accountStatus:
        student.accountStatus ?? 'pending',
    };
  }
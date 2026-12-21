import { Survey } from '../interfaces/survey.interfaces';

export interface BackendSurvey {
  _id?: string;
  hasPets?: boolean;
  petType?: string;
  dogCount?: number;
  catCount?: number;
  petIdentified?: boolean;
  spayedNeutered?: boolean;
  reasonNotSpayedNeutered?: string;
  interestedInSpayNeuterInfo?: boolean;
  vaccinationUpToDate?: boolean;
  dewormingFrequency?: string;
  vetVisitFrequency?: string;
  foodWaterFrequency?: string;
  petLivingSpace?: string;
  petSpaceConditions?: string;
  interestedInAnimalWelfareTalk?: boolean;
  livingConditionsInColony?: string;
  sufficientVeterinaryFacilities?: boolean;
  petFamilyRelationship?: string;
  strayPetsInColony?: boolean;
  strayPetHealth?: string;
  signsOfAbuseOrAbandonment?: boolean;
  uncontrolledReproduction?: boolean;
  awarenessOfSpayNeuterCampaigns?: boolean;
  willingnessToContribute?: boolean;
  generalComments?: string;
}

interface ApiListResponse {
  status: string;
  results: number;
  data: { documents: BackendSurvey[] };
}

function toBool(value: unknown): boolean {
  if (typeof value === 'boolean') {
    return value;
  }

  const normalized = String(value ?? '')
    .trim()
    .toLowerCase();

  return (
    normalized === 'on' ||
    normalized === 'yes' ||
    normalized === 'sí' ||
    normalized === 'si' ||
    normalized === 'true'
  );
}

export function mapBackendSurveyToFrontend(doc: BackendSurvey): Survey {
  return {
    id: doc._id ?? '',
    timestamp_registro: new Date(),
    correo: '',
    compromiso: false,
    estudiante: '',
    municipio: '',
    delegacion: '',
    colonia: '',
    tiene_mascotas: doc.hasPets ?? false,
    tipos_mascotas: doc.petType ?? '',
    cuantos_perros: doc.dogCount ?? 0,
    cuantos_gatos: doc.catCount ?? 0,
    cuantos_otros: 0,
    mascota_identificada: String(doc.petIdentified ?? ''),
    mascota_esterilizada: String(doc.spayedNeutered ?? ''),
    vacunacion: String(doc.vaccinationUpToDate ?? ''),
    frecuencia_desparasitacion: doc.dewormingFrequency ?? '',
    frecuencia_veterinario: doc.vetVisitFrequency ?? '',
    frecuencia_alimento: doc.foodWaterFrequency ?? '',
    espacio_vivienda: doc.petLivingSpace ?? '',
    condiciones_espacio: doc.petSpaceConditions ?? '',
    interes_esterilizacion: doc.interestedInSpayNeuterInfo ?? false,
    interes_platica: String(doc.interestedInAnimalWelfareTalk ?? ''),
    condiciones_colonia: doc.livingConditionsInColony ?? '',
    instalaciones_suficientes: doc.sufficientVeterinaryFacilities ?? false,
    relacion_mascota_familia_colonia: doc.petFamilyRelationship ?? '',
    animales_callejeros: doc.strayPetsInColony ?? false,
    salud_callejeros: doc.strayPetHealth ?? '',
    maltrato_callejeros: String(doc.signsOfAbuseOrAbandonment ?? ''),
    reproduccion_descontrolada: doc.uncontrolledReproduction ?? false,
    campanas_esterilizacion_colonia: doc.awarenessOfSpayNeuterCampaigns ?? false,
    contribucion_voluntaria: String(doc.willingnessToContribute ?? ''),
    comentarios_generales: doc.generalComments ?? '',
    telefono_contacto: '',
    comentario_maltrato: '',
    comentario_esterilizacion: doc.reasonNotSpayedNeutered ?? '',
    quiere_mascota: false,
    vacunacion_informes: false,
    vacunacion_completa: toBool(doc.vaccinationUpToDate),
  };
}

export function mapFormToBackendSurvey(
  formValue: Record<string, unknown>,
): BackendSurvey {
  const pets =
    (formValue['pets'] as Array<Record<string, unknown>>) ?? [];

  const firstPetDetails =
    pets[0]?.['details'] as
      | Array<Record<string, unknown>>
      | undefined;

  const firstDetail = firstPetDetails?.[0] ?? {};

  let dogCount = 0;
  let catCount = 0;

  for (const pet of pets) {
    const count = Number(pet['count'] ?? 0);
    const type = String(pet['type'] ?? '').toLowerCase();

    if (type === 'perro' || type === 'dog') {
      dogCount += count;
    }

    if (type === 'gato' || type === 'cat') {
      catCount += count;
    }
  }

  return {
    hasPets: toBool(formValue['hasPets']),

    petType: String(formValue['petType'] ?? ''),

    dogCount,
    catCount,

    petIdentified: toBool(firstDetail['identified']),

    spayedNeutered: toBool(
      firstDetail['spayedNeutered'],
    ),

    reasonNotSpayedNeutered: String(
      firstDetail['reasonNotSpayedNeutered'] ?? '',
    ),

    interestedInSpayNeuterInfo: toBool(
      formValue['interestedInSpayNeuterInfo'],
    ),

    vaccinationUpToDate: toBool(
      firstDetail['vaccinationUpToDate'],
    ),

    dewormingFrequency: String(
      firstDetail['dewormingFrequency'] ?? '',
    ),

    vetVisitFrequency: String(
      firstDetail['vetVisitFrequency'] ?? '',
    ),

    foodWaterFrequency: String(
      firstDetail['foodWaterFrequency'] ?? '',
    ),

    petLivingSpace: String(
      firstDetail['petLivingSpace'] ?? '',
    ),

    petSpaceConditions: String(
      firstDetail['petSpaceConditions'] ?? '',
    ),

    interestedInAnimalWelfareTalk: toBool(
      formValue['interestedInAnimalWelfareTalk'],
    ),

    livingConditionsInColony: String(
      formValue['livingConditionsInColony'] ?? '',
    ),

    sufficientVeterinaryFacilities: toBool(
      formValue['sufficientVeterinaryFacilities'],
    ),

    petFamilyRelationship: String(
      formValue['petFamilyRelationship'] ?? '',
    ),

    strayPetsInColony: toBool(
      formValue['strayPetsInColony'],
    ),

    strayPetHealth: String(
      formValue['strayPetHealth'] ?? '',
    ),

    signsOfAbuseOrAbandonment: toBool(
      formValue['signsOfAbuseOrAbandonment'],
    ),

    uncontrolledReproduction: toBool(
      formValue['uncontrolledReproduction'],
    ),

    awarenessOfSpayNeuterCampaigns: toBool(
      formValue['awarenessOfSpayNeuterCampaigns'],
    ),

    willingnessToContribute: toBool(
      formValue['willingnessToContribute'],
    ),

    generalComments: String(
      formValue['generalComments'] ?? '',
    ),
  };
}

export type { ApiListResponse };

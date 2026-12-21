export interface SobreMi {
  idRef: string;
  loQueMasMeGustaHacer: string;
  misPrincipalesTalentos: string;
  talentosACompartir: string;
  experienciaConMascotas: boolean;
  sobreMiExperienciaConMascotas: string;
  numeroMascotas: number;
  tipoMascotas: string;
}


export interface Mascota {
  nombre: string;
  foto: string;
  adoptado: boolean;
  placaIdentificacion: boolean;
  vacunacion: string;
  esterilizacion: boolean;
  lugarHabitacion: string;
}



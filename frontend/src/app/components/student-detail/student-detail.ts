import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';

import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import {
  DomSanitizer,
  SafeResourceUrl,
} from '@angular/platform-browser';

import { StudentService } from '../../services/student.service';
import { FileUploadService } from '../../services/fileupload.service';
import { AccreditationService } from '../../services/accreditation.service';
import { Student } from '../../interfaces/student.interfaces';
import { CustomSelectComponent } from '../ui/custom-select/custom-select.component';
import { CustomDatepickerComponent } from '../ui/custom-datepicker/custom-datepicker.component';

type StudentDocumentField =
  | 'cartaAceptacion'
  | 'cartaTermino'
  | 'constanciaPlatica';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    CustomSelectComponent,
    CustomDatepickerComponent,
  ],
  templateUrl: './student-detail.html',
  styleUrl: './student-detail.scss',
})
export class StudentDetail implements OnInit, OnDestroy {

  private route = inject(ActivatedRoute);

  private studentService =
    inject(StudentService);

  private fileUploadService =
    inject(FileUploadService);

  private accreditationService =
    inject(AccreditationService);

  private cdr =
    inject(ChangeDetectorRef);

  private sanitizer =
    inject(DomSanitizer);

  private fb = inject(FormBuilder);

  expandedCommentId: string | null = null;

  studentId: string | null = null;

  student: Student | null = null;

  isLoading = true;
  isAccepting = false;
  isRejecting = false;
  statusFeedback = '';
  showAccreditationModal = false;
  approvingAccreditationId: string | null = null;
  rejectingAccreditationId: string | null = null;

  acceptStudent(id?: string): void {
    const targetId = id || this.studentId;
    if (!targetId) return;
    this.isAccepting = true;
    this.statusFeedback = '';
    this.studentService.acceptStudent(targetId).subscribe({
      next: (updated) => {
        this.isAccepting = false;
        this.student = updated;
        this.statusFeedback = '¡Estudiante aceptado exitosamente! Se ha emitido su Carta de Aceptación oficial y se le ha enviado por correo.';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isAccepting = false;
        this.statusFeedback = 'Error al aceptar al estudiante: ' + (err?.error?.message || 'Error en el servidor');
        this.cdr.detectChanges();
      },
    });
  }

  rejectStudent(id?: string): void {
    const targetId = id || this.studentId;
    if (!targetId) return;
    if (!confirm('¿Estás seguro de que deseas rechazar este expediente?')) return;
    this.isRejecting = true;
    this.statusFeedback = '';
    this.studentService.rejectStudent(targetId).subscribe({
      next: (updated) => {
        this.isRejecting = false;
        this.student = updated;
        this.statusFeedback = 'El expediente ha sido marcado como rechazado.';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isRejecting = false;
        this.statusFeedback = 'Error al rechazar al estudiante: ' + (err?.error?.message || 'Error en el servidor');
        this.cdr.detectChanges();
      },
    });
  }
  accreditations: any[] = [];
  expandedAccreditationId: string | null = null;
  selectedAccreditationType = '';
  protected readonly Math = Math;
  eventDate = '';
  eventType = 'GENERAL';
  hoursPerformed: number | null = null;
  identificationQuantity: number | null = null;
  sterilizationQuantity: number | null = null;
  adoptionQuantity: number | null = null;
  adoptionModuleQuantity: number | null = null;
  talkParticipantsCount: number | null = null;
  campaignAnimalsEnrolled: number | null = null;
  campaignInfrastructureAvailable = false;
  mediaDate = '';
  socialMediaReactionsCount: number | null = null;
  donationAmount: number | null = null;
  administrativeHoursAccredited: number | null = null;
  evidenceUrl = '';

  accreditationTypeOptions = [
    { value: 'EVENT', label: 'Evento Huellas' },
    { value: 'INDUCTION', label: 'Inducción' },
    { value: 'IDENTIFICATION', label: 'Placa de identificación' },
    { value: 'STERILIZATION', label: 'Esterilización' },
    { value: 'ADOPTION', label: 'Adopción' },
    { value: 'ADOPTION_MODULE', label: 'Módulo de adopción' },
    { value: 'TALK', label: 'Plática' },
    { value: 'CAMPAIGN', label: 'Campaña' },
    { value: 'MEDIA', label: 'Difusión en medios' },
    { value: 'SOCIAL_MEDIA', label: 'Redes sociales' },
    { value: 'DONATION', label: 'Recaudación de fondos' },
    { value: 'ADMINISTRATIVE', label: 'Actividad administrativa' },
  ];

  eventTypeOptions = [
    { value: 'GENERAL', label: 'Evento general' },
    { value: 'SHELTER_CLEANING', label: 'Limpieza de refugio' },
  ];

  campaignInfrastructureOptions = [
    { value: false, label: 'No' },
    { value: true, label: 'Sí' },
  ];

  openAccreditationModal(): void {
    this.showAccreditationModal = true;
    this.selectedAccreditationType = '';
  }
  
  closeAccreditationModal(): void {
    this.showAccreditationModal = false;
  }

  createAccreditation(): void {
    if (!this.studentId) {
      return;
    }
  
    if (!this.selectedAccreditationType) {
      return;
    }
  
    if (
      this.selectedAccreditationType === 'MEDIA'
        ? !this.mediaDate
        : !this.eventDate
    ) {
      return;
    }
  
    if (
      this.selectedAccreditationType === 'EVENT' &&
      (!this.eventType || this.hoursPerformed === null)
    ) {
      return;
    }

    if (
      this.selectedAccreditationType === 'CAMPAIGN' &&
      this.campaignAnimalsEnrolled === null
    ) {
      return;
    }

    if (
      this.selectedAccreditationType === 'ADMINISTRATIVE' &&
      this.administrativeHoursAccredited === null
    ) {
      return;
    }
  
    const accreditation = {
      studentRef: this.studentId,
      type: this.selectedAccreditationType,
      evidenceUrl: this.evidenceUrl,
      date:
      this.selectedAccreditationType === 'MEDIA'
    ? this.mediaDate
    : this.eventDate,
      eventType:
        this.selectedAccreditationType === 'EVENT'
          ? this.eventType
          : undefined,
      hoursPerformed:
        this.selectedAccreditationType === 'EVENT'
          ? this.hoursPerformed ?? 0
          : undefined,
        quantity:
          this.selectedAccreditationType === 'IDENTIFICATION'
            ? this.identificationQuantity ?? 0
            : this.selectedAccreditationType === 'STERILIZATION'
              ? this.sterilizationQuantity ?? 0
              : this.selectedAccreditationType === 'ADOPTION'
                ? this.adoptionQuantity ?? 0
                : this.selectedAccreditationType === 'ADOPTION_MODULE'
                  ? this.adoptionModuleQuantity ?? 0
                  : undefined,
      
        participantsCount:
                  this.selectedAccreditationType === 'TALK'
                    ? this.talkParticipantsCount ?? 0
                    : undefined,
        animalsEnrolled:
                  this.selectedAccreditationType === 'CAMPAIGN'
                    ? this.campaignAnimalsEnrolled ?? 0
                    : undefined,

        infrastructureAvailable:
                  this.selectedAccreditationType === 'CAMPAIGN'
                    ? this.campaignInfrastructureAvailable
                    : undefined,
        
        reactionsCount:
                  this.selectedAccreditationType === 'SOCIAL_MEDIA'
                    ? this.socialMediaReactionsCount ?? 0
                    : undefined,
        
        donationAmount:
                  this.selectedAccreditationType === 'DONATION'
                    ? this.donationAmount ?? 0
                    : undefined,
        
        hoursAccredited:
                  this.selectedAccreditationType === 'ADMINISTRATIVE'
                    ? this.administrativeHoursAccredited ?? 0
                    : undefined,
    };

    this.accreditationService
      .createAccreditation(accreditation)
      .subscribe({
        next: (response: any) => {
        
          const newAccreditation =
            response.data.document;
        
          this.accreditations = [
            newAccreditation,
            ...this.accreditations,
          ];
        
          this.showAccreditationModal = false;
        
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('🔴 ERROR CREANDO ACREDITACIÓN:', error);
        },
      });
  }

  approveAccreditation(id: string): void {
    this.approvingAccreditationId = id;
  
    this.accreditationService
      .approveAccreditation(id)
      .subscribe({
        next: (response: any) => {
  
          const updatedAccreditation =
            response.data.document;
  
          const index =
            this.accreditations.findIndex(
              (item) => item._id === id,
            );
  
          if (index !== -1) {
            this.accreditations[index] =
              updatedAccreditation;
          }
  
          if (this.student) {
            this.student.horasAcreditadas =
              (this.student.horasAcreditadas ?? 0) +
              (updatedAccreditation.hoursAccredited ?? 0);
  
            this.student.horasPendientes =
              Math.max(
                0,
                this.student.horasCubrir -
                  this.student.horasAcreditadas,
              );
          }
  
          this.approvingAccreditationId = null;
  
          this.cdr.detectChanges();
        },
  
        error: (error) => {
          console.error(
            '🔴 ERROR APROBANDO ACREDITACIÓN:',
            error,
          );
  
          this.approvingAccreditationId = null;
  
          this.cdr.detectChanges();
        },
      });
  }

  rejectAccreditation(id: string): void {
    this.rejectingAccreditationId = id;
  
    this.accreditationService
      .rejectAccreditation(id)
      .subscribe({
        next: () => {
  
          const accreditation = this.accreditations.find(
            (item) => item._id === id,
          );
  
          if (accreditation) {
            accreditation.status = 'rejected';
          }
  
          this.rejectingAccreditationId = null;
  
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error(
            '🔴 ERROR RECHAZANDO ACREDITACIÓN:',
            error,
          );
  
          this.rejectingAccreditationId = null;
  
          this.cdr.detectChanges();
        },
      });
  }

  toggleAccreditationDetails(id: string): void {
    this.expandedAccreditationId =
      this.expandedAccreditationId === id
        ? null
        : id;
  }

  isEditing = false;
  isSaving = false;
  profileError: string | null = null;
  profileSuccess: string | null = null;

studentForm = this.fb.group({
  fullName: ['', Validators.required],
  matricula: ['', Validators.required],
  mail: ['', Validators.email],
  schoolMail: ['', [Validators.required, Validators.email]],
  phone: ['', Validators.required],
  comoSupisteDeHuellas: [''],
  school: ['', Validators.required],
  career: ['', Validators.required],
  auditorName: [''],
  semester: [1, [Validators.required, Validators.min(1), Validators.max(12)]],
  birthDate: ['', Validators.required],
  desiredHours: [0, [Validators.required, Validators.min(1)]],
  beginDate: ['', Validators.required],
  endDate: [''],

  facebookUsuario: [''],
  instagramUsuario: [''],
  tiktokUsuario: [''],
  xUsuario: [''],
  youtubeUsuario: [''],
  linkedinUsuario: [''],
});

  documentAction: {
    field: StudentDocumentField;
    type: 'upload' | 'delete';
  } | null = null;

  documentError: string | null = null;

  /* =========================================
     VISOR DE DOCUMENTOS
  ========================================== */

  documentViewerOpen = false;

  documentViewerLoading = false;

  documentViewerTitle = '';

  documentViewerUrl:
    SafeResourceUrl | null = null;

  private documentViewerObjectUrl:
    string | null = null;

  /* =========================================
     INICIO
  ========================================== */

  ngOnInit(): void {

    this.studentId =
      this.route.snapshot.paramMap.get('id');

    if (!this.studentId) {

      this.isLoading = false;

      return;
    }

    this.studentService
      .getStudentById(this.studentId)
      .then((student) => {

        this.student = student;
        this.loadStudentForm(student);

        this.accreditationService
            .getStudentAccreditations(this.studentId!)
            .subscribe({
              next: (response: any) => {

                this.accreditations =
                  response.data.documents;

                this.cdr.detectChanges();
              },
              error: (error) => {
                console.error(
                  '🔴 ERROR CARGANDO ACREDITACIONES:',
                  error,
                );

                this.accreditations = [];

                this.cdr.detectChanges();
              },
            });

        this.isLoading = false;

        this.cdr.detectChanges();
      })
      .catch((error: unknown) => {

        console.error(
          'ERROR CARGANDO ESTUDIANTE:',
          error,
        );

        this.isLoading = false;

        this.cdr.detectChanges();
      });
  }

  ngOnDestroy(): void {

    this.releaseDocumentViewerUrl();

  }

  private formatDateForInput(date: Date | null | undefined): string {
    if (!date) {
      return '';
    }
  
    const value = new Date(date);
  
    if (Number.isNaN(value.getTime())) {
      return '';
    }
  
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
  
    return `${year}-${month}-${day}`;
  }

  private loadStudentForm(student: Student): void {
    const period = student.periods?.[0];
  
    this.studentForm.reset({
      fullName: student.fullName ?? '',
      matricula: student.matricula ?? '',
      mail: student.mail ?? '',
      schoolMail: student.schoolMail ?? '',
      phone: student.phone ?? '',
      comoSupisteDeHuellas: student.comoSupisteDeHuellas ?? '',
      school: student.school ?? '',
      career: student.career ?? '',
      auditorName: student.auditorName ?? '',
      semester: typeof student.semester === 'number' ? student.semester : (Number(String(student.semester).match(/\d+/)?.[0]) || 1),
      birthDate: this.formatDateForInput(student.birthDate),
      desiredHours: period?.desiredHours ?? 0,
      beginDate: this.formatDateForInput(period?.begin),
      endDate: this.formatDateForInput(period?.end),
      facebookUsuario: student.socialMedia?.facebook ?? '',
      instagramUsuario: student.socialMedia?.instagram ?? '',
      tiktokUsuario: student.socialMedia?.tiktok ?? '',
      xUsuario: student.socialMedia?.x ?? '',
      youtubeUsuario: student.socialMedia?.youtube ?? '',
      linkedinUsuario: student.socialMedia?.linkedin ?? '',
    });
  }

  startEdit(): void {
    if (!this.student) {
      return;
    }
  
    this.profileError = null;
    this.profileSuccess = null;
  
    this.loadStudentForm(this.student);
  
    this.isEditing = true;
  }

  cancelEdit(): void {
    if (this.student) {
      this.loadStudentForm(this.student);
    }
  
    this.isEditing = false;
    this.profileError = null;
  }

  saveStudent(): void {
    if (
      !this.student ||
      !this.studentId ||
      this.studentForm.invalid
    ) {
      this.studentForm.markAllAsTouched();
      return;
    }
  
    const values = this.studentForm.getRawValue();

this.isSaving = true;
    this.profileError = null;
    this.profileSuccess = null;
  
    const currentPeriod = this.student.periods?.[0];
  
    const updatedStudent: Student = {
      ...this.student,
  
      fullName: values.fullName ?? '',
      matricula: values.matricula ?? '',
      mail: values.mail ?? '',
      schoolMail: values.schoolMail ?? '',
      phone: values.phone ?? '',
      comoSupisteDeHuellas: values.comoSupisteDeHuellas ?? '',
      school: values.school ?? '',
      career: values.career ?? '',
      auditorName: values.auditorName ?? '',
      semester: values.semester ?? 1,
  
      socialMedia: {
        facebook: values.facebookUsuario ?? '',
        instagram: values.instagramUsuario ?? '',
        tiktok: values.tiktokUsuario ?? '',
        x: values.xUsuario ?? '',
        youtube: values.youtubeUsuario ?? '',
        linkedin: values.linkedinUsuario ?? '',
      },

      birthDate: values.birthDate
        ? new Date(`${values.birthDate}T00:00:00`)
        : this.student.birthDate,
  
      periods: [
        {
          desiredHours: values.desiredHours ?? 0,
          validatedHours: currentPeriod?.validatedHours ?? 0,
  
          begin: values.beginDate
            ? new Date(`${values.beginDate}T00:00:00`)
            : currentPeriod?.begin ?? new Date(),
  
          end: values.endDate
            ? new Date(`${values.endDate}T00:00:00`)
            : currentPeriod?.end ?? new Date(),
        },
      ],
    };
  
    this.studentService
      .updateStudent(
        this.studentId,
        updatedStudent,
      )
      .subscribe({
        next: (student) => {
          this.student = student;
  
          this.loadStudentForm(student);

          this.isSaving = false;
          this.isEditing = false;
  
          this.profileSuccess =
            'La información del estudiante se actualizó correctamente.';
  
          this.cdr.detectChanges();
        },
  
        error: (error: unknown) => {
          console.error(
            'ERROR ACTUALIZANDO ESTUDIANTE:',
            error,
          );
  
          this.isSaving = false;
  
          this.profileError =
            'No se pudo actualizar la información del estudiante.';
  
          this.cdr.detectChanges();
        },
      });
  }

  /* =========================================
     VALIDAR REFERENCIA DE GRIDFS
  ========================================== */

  private isManagedFileUrl(
    fileUrl: string | null | undefined,
  ): boolean {

    if (!fileUrl || fileUrl === 'pending') {
      return false;
    }

    /*
     * Nuestros archivos válidos tienen una ruta:
     *
     * /upload/<ObjectId>
     *
     * Ejemplo:
     * http://localhost:3000/upload/68...
     */

    const match =
      fileUrl.match(
        /\/upload\/([a-f\d]{24})(?:\/)?(?:\?.*)?$/i,
      );

    return !!match;
  }

  /*
   * Este método también lo utilizaremos
   * desde el HTML.
   */
  hasValidDocument(
    fileUrl: string | null | undefined,
  ): boolean {

    return this.isManagedFileUrl(fileUrl);

  }

  /* =========================================
     SELECCIONAR DOCUMENTO
  ========================================== */

  onDocumentSelected(
    event: Event,
    field: StudentDocumentField,
  ): void {

    const input =
      event.target as HTMLInputElement;

    const file =
      input.files?.[0];

    if (!file) {
      return;
    }

    this.uploadDocument(
      file,
      field,
    );

    input.value = '';
  }

  /* =========================================
     SUBIR / REEMPLAZAR DOCUMENTO
  ========================================== */

  private uploadDocument(
    file: File,
    field: StudentDocumentField,
  ): void {

    if (
      !this.studentId ||
      !this.student
    ) {
      return;
    }

    /*
     * Guardamos la referencia anterior.
     */
    const previousFileUrl =
      this.student[field];

    /*
     * Importante:
     *
     * Solo consideramos que existe un archivo
     * anterior si realmente es una URL
     * administrada por nuestro GridFS.
     *
     * example.com, strings viejos, etc.
     * NO cuentan.
     */
    const hasPreviousManagedFile =
      this.isManagedFileUrl(
        previousFileUrl,
      );

    this.documentAction = {
      field,
      type: 'upload',
    };

    this.documentError = null;

    /* =====================================
       PASO 1
       SUBIR ARCHIVO NUEVO
    ====================================== */

    this.fileUploadService
      .uploadFile(file)
      .subscribe({

        next: (newFileUrl) => {

          if (!newFileUrl) {

            this.documentAction = null;

            this.documentError =
              'No se pudo obtener la URL del documento.';

            this.cdr.detectChanges();

            return;
          }

          /* =================================
             PASO 2
             GUARDAR NUEVA REFERENCIA
          ================================== */

          this.studentService
            .updateStudentDocuments(
              this.studentId!,
              {
                [field]: newFileUrl,
              },
            )
            .subscribe({

              next: (updatedStudent) => {

                this.student =
                  updatedStudent;

                /*
                 * Si realmente había un archivo
                 * viejo de GridFS, lo borramos.
                 */
                if (
                  hasPreviousManagedFile &&
                  previousFileUrl
                ) {

                  this.fileUploadService
                    .deleteFile(
                      previousFileUrl,
                    )
                    .subscribe({

                      next: () => {

                        this.documentAction =
                          null;

                        this.cdr.detectChanges();
                      },

                      error: (
                        error: unknown,
                      ) => {

                        console.error(
                          'ERROR ELIMINANDO ARCHIVO ANTERIOR:',
                          error,
                        );

                        this.documentAction =
                          null;

                        this.documentError =
                          'El documento fue reemplazado correctamente, pero no se pudo eliminar el archivo anterior del almacenamiento.';

                        this.cdr.detectChanges();
                      },

                    });

                  return;
                }

                /*
                 * Aquí llegamos cuando:
                 *
                 * - era una carga nueva, o
                 * - la referencia anterior era vieja/inválida
                 *   como example.com
                 */

                this.documentAction =
                  null;

                this.cdr.detectChanges();
              },

              error: (
                error: unknown,
              ) => {

                console.error(
                  'ERROR ACTUALIZANDO DOCUMENTO:',
                  error,
                );

                /*
                 * El archivo nuevo sí llegó
                 * a GridFS pero no quedó
                 * asociado al estudiante.
                 *
                 * Lo eliminamos para no
                 * dejar basura.
                 */
                this.fileUploadService
                  .deleteFile(newFileUrl)
                  .subscribe({

                    next: () => {

                    },

                    error: (
                      cleanupError: unknown,
                    ) => {

                      console.error(
                        'ERROR LIMPIANDO ARCHIVO NUEVO:',
                        cleanupError,
                      );

                    },

                  });

                this.documentAction =
                  null;

                this.documentError =
                  'El archivo se subió, pero no se pudo asociar al estudiante.';

                this.cdr.detectChanges();
              },

            });

        },

        error: (
          error: unknown,
        ) => {

          console.error(
            'ERROR SUBIENDO DOCUMENTO:',
            error,
          );

          this.documentAction =
            null;

          this.documentError =
            'No se pudo subir el documento.';

          this.cdr.detectChanges();
        },

      });
  }

  /* =========================================
     ESTADOS DE OPERACIÓN
  ========================================== */

  isUploading(
    field: StudentDocumentField,
  ): boolean {

    return (
      this.documentAction?.field === field &&
      this.documentAction?.type === 'upload'
    );

  }

  isDeleting(
    field: StudentDocumentField,
  ): boolean {

    return (
      this.documentAction?.field === field &&
      this.documentAction?.type === 'delete'
    );

  }

  /* =========================================
     ELIMINAR DOCUMENTO
  ========================================== */

  deleteDocument(
    field: StudentDocumentField,
    fileUrl: string,
  ): void {

    if (
      !this.studentId ||
      !this.student
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        '¿Seguro que quieres eliminar este documento?',
      );

    if (!confirmed) {
      return;
    }

    this.documentError = null;

    this.documentAction = {
      field,
      type: 'delete',
    };

    /*
     * Guardamos si realmente pertenece
     * a GridFS ANTES de cambiarlo
     * a "pending".
     */
    const isManagedFile =
      this.isManagedFileUrl(fileUrl);

    /* =====================================
       PASO 1
       RETIRAR DEL EXPEDIENTE
    ====================================== */

    this.studentService
      .updateStudentDocuments(
        this.studentId,
        {
          [field]: 'pending',
        },
      )
      .subscribe({

        next: (updatedStudent) => {

          /*
           * Ya quedó eliminado del expediente.
           */
          this.student =
            updatedStudent;

          /*
           * Si NO era un archivo de nuestro
           * GridFS, no tenemos nada físico
           * que borrar.
           *
           * Esto resuelve casos como:
           *
           * https://example.com/termino.pdf
           */
          if (!isManagedFile) {

            this.documentAction =
              null;

            this.cdr.detectChanges();

            return;
          }

          /* =================================
             PASO 2
             BORRAR DE GRIDFS
          ================================== */

          this.fileUploadService
            .deleteFile(fileUrl)
            .subscribe({

              next: () => {

                this.documentAction =
                  null;

                this.cdr.detectChanges();
              },

              error: (
                error: unknown,
              ) => {

                console.error(
                  'ERROR ELIMINANDO ARCHIVO:',
                  error,
                );

                this.documentAction =
                  null;

                this.documentError =
                  'El documento fue retirado del expediente, pero no se pudo eliminar el archivo almacenado.';

                this.cdr.detectChanges();
              },

            });

        },

        error: (
          error: unknown,
        ) => {

          console.error(
            'ERROR ACTUALIZANDO DOCUMENTO:',
            error,
          );

          this.documentAction =
            null;

          this.documentError =
            'No se pudo retirar el documento del expediente.';

          this.cdr.detectChanges();
        },

      });
  }

  /* =========================================
     ABRIR DOCUMENTO
  ========================================== */

  openDocument(
    fileUrl: string,
    title: string,
  ): void {

    this.documentError = null;

    /*
     * Protección contra referencias
     * viejas o externas.
     */
    if (
      !this.isManagedFileUrl(fileUrl)
    ) {

      this.documentError =
        'Este documento contiene una referencia antigua o inválida. Puedes eliminarla y cargar el archivo correcto.';

      this.cdr.detectChanges();

      return;
    }

    this.documentViewerTitle =
      title;

    this.documentViewerOpen =
      true;

    this.documentViewerLoading =
      true;

    this.releaseDocumentViewerUrl();

    this.fileUploadService
      .getFile(fileUrl)
      .subscribe({

        next: (blob) => {

          const objectUrl =
            URL.createObjectURL(blob);

          this.documentViewerObjectUrl =
            objectUrl;

          this.documentViewerUrl =
            this.sanitizer
              .bypassSecurityTrustResourceUrl(
                objectUrl,
              );

          this.documentViewerLoading =
            false;

          this.cdr.detectChanges();
        },

        error: (
          error: unknown,
        ) => {

          console.error(
            'ERROR ABRIENDO DOCUMENTO:',
            error,
          );

          this.documentViewerLoading =
            false;

          this.documentViewerOpen =
            false;

          this.documentError =
            'No se pudo abrir el documento.';

          this.cdr.detectChanges();
        },

      });
  }

  /* =========================================
     CERRAR VISOR
  ========================================== */

  closeDocumentViewer(): void {

    this.documentViewerOpen =
      false;

    this.documentViewerLoading =
      false;

    this.documentViewerTitle =
      '';

    this.releaseDocumentViewerUrl();

    this.cdr.detectChanges();
  }

  /* =========================================
     LIBERAR BLOB URL
  ========================================== */

  private releaseDocumentViewerUrl(): void {

    if (
      this.documentViewerObjectUrl
    ) {

      URL.revokeObjectURL(
        this.documentViewerObjectUrl,
      );

      this.documentViewerObjectUrl =
        null;
    }

    this.documentViewerUrl =
      null;
  }

  toggleComment(activityRef: string): void {
  this.expandedCommentId =
    this.expandedCommentId === activityRef
      ? null
      : activityRef;
}

}
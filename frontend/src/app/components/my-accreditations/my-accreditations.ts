import {
    ChangeDetectorRef,
    Component,
    OnInit,
    inject,
  } from '@angular/core';
  import { CommonModule } from '@angular/common';
    import { FormsModule } from '@angular/forms';
  import { AuthService } from '../../services/auth.service';
  import { Student } from '../../interfaces/student.interfaces';
  import { AccreditationService } from '../../services/accreditation.service';
  import { CustomSelectComponent } from '../ui/custom-select/custom-select.component';
  import { CustomDatepickerComponent } from '../ui/custom-datepicker/custom-datepicker.component';
  
  @Component({
    selector: 'app-my-accreditations',
    standalone: true,
    imports: [
      CommonModule,
      FormsModule,
      CustomSelectComponent,
      CustomDatepickerComponent,
    ],
    templateUrl: './my-accreditations.html',
    styleUrl: './my-accreditations.scss',
  })
  export class MyAccreditationsComponent implements OnInit {
    protected readonly Math = Math;
    private authService = inject(AuthService);
    private accreditationService = inject(AccreditationService);
    private cdr = inject(ChangeDetectorRef);
  
    activities: Student['assignedActivities'] = [];
    accreditations: any[] = [];
    expandedAccreditationId: string | null = null;
    showNewAccreditationModal = false;
    successMessage = '';
    studentId = '';
    accreditationType = '';
    accreditationDate = '';
    eventType = '';
    hoursPerformed: number | null = null;
    quantity: number | null = null;
    participantsCount: number | null = null;
    reactionsCount: number | null = null;
    donationAmount: number | null = null;
    animalsEnrolled: number | null = null;
    infrastructureAvailable = false;
    evidenceUrl = '';
    comments = '';

    accreditationTypeOptions = [
      { value: 'EVENT', label: 'Evento Huellas' },
      { value: 'INDUCTION', label: 'Inducción' },
      { value: 'IDENTIFICATION', label: 'Placas de identificación' },
      { value: 'STERILIZATION', label: 'Esterilización' },
      { value: 'ADOPTION', label: 'Adopción' },
      { value: 'ADOPTION_MODULE', label: 'Módulo de adopción' },
      { value: 'TALK', label: 'Plática Huellas' },
      { value: 'CAMPAIGN', label: 'Campaña' },
      { value: 'MEDIA', label: 'Difusión en medios' },
      { value: 'SOCIAL_MEDIA', label: 'Redes sociales' },
      { value: 'DONATION', label: 'Recaudación de fondos' },
      { value: 'ADMINISTRATIVE', label: 'Actividad administrativa' },
    ];

    eventTypeOptions = [
      { value: 'GENERAL', label: 'Evento Huellas' },
      { value: 'SHELTER_CLEANING', label: 'Limpieza de refugio' },
    ];

    infrastructureOptions = [
      { value: true, label: 'Sí' },
      { value: false, label: 'No' },
    ];
  
    getAccreditationTypeLabel(type: string): string {
        const labels: Record<string, string> = {
          EVENT: 'Evento Huellas',
          INDUCTION: 'Inducción',
          IDENTIFICATION: 'Placas de identificación',
          STERILIZATION: 'Esterilización',
          ADOPTION: 'Adopción',
          ADOPTION_MODULE: 'Módulo de adopción',
          TALK: 'Plática Huellas',
          CAMPAIGN: 'Campaña',
          MEDIA: 'Difusión en medios',
          SOCIAL_MEDIA: 'Redes sociales',
          DONATION: 'Recaudación de fondos',
          ADMINISTRATIVE: 'Actividad administrativa',
        };
      
        return labels[type] ?? type;
      }
    ngOnInit(): void {
      this.authService.getUserInfo().subscribe({
        next: (student) => {
            if (!student) {
              return;
            }

            this.studentId = student.id;
          
            this.activities = student.assignedActivities ?? [];

            this.accreditationService
              .getStudentAccreditations(student.id)
              .subscribe({
                next: (response: any) => {
          
                  this.accreditations =
                    response.data.documents ?? [];
          
                  this.cdr.detectChanges();
                },
          
                error: (error) => {
                  console.error(
                    'ERROR CARGANDO ACREDITACIONES:',
                    error,
                  );
          
                  this.accreditations = [];
          
                  this.cdr.detectChanges();
                },
              });
          },
  
        error: (error) => {
          console.error(
            'ERROR CARGANDO ACTIVIDADES:',
            error,
          );
  
          this.activities = [];
  
          this.cdr.detectChanges();
        },
      });
    }

    openNewAccreditationModal(): void {
        this.showNewAccreditationModal = true;
        this.cdr.detectChanges();
      }
      
    closeNewAccreditationModal(): void {
        this.showNewAccreditationModal = false;
        this.cdr.detectChanges();
      }

      toggleAccreditationDetails(accreditation: any): void {
        if (this.expandedAccreditationId === accreditation._id) {
          this.expandedAccreditationId = null;
        } else {
          this.expandedAccreditationId = accreditation._id;
        }
      
        this.cdr.detectChanges();
      }

      selectAccreditationType(): void {
        this.eventType = '';
        this.hoursPerformed = null;
        this.quantity = null;
        this.participantsCount = null;
        this.reactionsCount = null;
        this.donationAmount = null;
        this.animalsEnrolled = null;
        this.infrastructureAvailable = false;
        this.evidenceUrl = '';
        this.comments = '';
      }

      isAccreditationFormValid(): boolean {
        if (!this.accreditationType || !this.accreditationDate) {
          return false;
        }
      
        switch (this.accreditationType) {
          case 'EVENT':
            return (
              !!this.eventType &&
              this.hoursPerformed !== null &&
              this.hoursPerformed > 0
            );
      
          case 'IDENTIFICATION':
          case 'STERILIZATION':
          case 'ADOPTION':
          case 'ADOPTION_MODULE':
            return (
              this.quantity !== null &&
              this.quantity > 0
            );
      
          case 'TALK':
            return (
              this.participantsCount !== null &&
              this.participantsCount > 0
            );
      
          case 'CAMPAIGN':
            return (
              this.animalsEnrolled !== null &&
              this.animalsEnrolled > 0
            );
      
          case 'SOCIAL_MEDIA':
            return (
              this.reactionsCount !== null &&
              this.reactionsCount >= 0
            );
      
          case 'DONATION':
            return (
              this.donationAmount !== null &&
              this.donationAmount > 0
            );
      
          case 'ADMINISTRATIVE':
            return (
              this.hoursPerformed !== null &&
              this.hoursPerformed > 0
            );
      
          default:
            return true;
        }
      }

      createAccreditation(): void {
        if (!this.isAccreditationFormValid()) {
          return;
        }
      
        const [year, month, day] = this.accreditationDate
        .split('-')
        .map(Number);

        const selectedDate = new Date(
        year,
        month - 1,
        day,
        12,
        0,
        0,
        );

        const data: any = {
        studentRef: this.studentId,
        type: this.accreditationType,
        date: selectedDate.toISOString(),
        evidenceUrl: this.evidenceUrl,
        comments: this.comments,
        };
      
        if (this.accreditationType === 'EVENT') {
          data.eventType = this.eventType;
          data.hoursPerformed = this.hoursPerformed;
        }
      
        if (
          this.accreditationType === 'IDENTIFICATION' ||
          this.accreditationType === 'STERILIZATION' ||
          this.accreditationType === 'ADOPTION' ||
          this.accreditationType === 'ADOPTION_MODULE'
        ) {
          data.quantity = this.quantity;
        }
      
        if (this.accreditationType === 'TALK') {
          data.participantsCount = this.participantsCount;
        }
      
        if (this.accreditationType === 'CAMPAIGN') {
          data.animalsEnrolled = this.animalsEnrolled;
          data.infrastructureAvailable =
            this.infrastructureAvailable;
        }
      
        if (this.accreditationType === 'SOCIAL_MEDIA') {
          data.reactionsCount = this.reactionsCount;
        }
      
        if (this.accreditationType === 'DONATION') {
          data.donationAmount = this.donationAmount;
        }
      
        if (this.accreditationType === 'ADMINISTRATIVE') {
            data.hoursPerformed = this.hoursPerformed;
            data.hoursAccredited = this.hoursPerformed;
          }

        this.accreditationService
          .createAccreditation(data)
          .subscribe({
            next: () => {
      
              this.closeNewAccreditationModal();
              this.successMessage =
  '✓ Solicitud enviada correctamente. Huellas revisará tu acreditación.';
  
              this.accreditationService
                .getStudentAccreditations(this.studentId)
                .subscribe({
                  next: (accreditationResponse: any) => {
                    this.accreditations =
                      accreditationResponse.data.documents ?? [];
      
                    this.cdr.detectChanges();
                  },
                });

                setTimeout(() => {
                    this.successMessage = '';
                    this.cdr.detectChanges();
                  }, 5000);
            },
      
            error: (error) => {
              console.error(
                'ERROR CREANDO ACREDITACIÓN:',
                error,
              );
            },
          });
      }

  }
import {
    ChangeDetectorRef,
    Component,
    DestroyRef,
    inject,
  } from '@angular/core';
  import { DatePipe } from '@angular/common';
  import { FormsModule } from '@angular/forms';
  
  import { AccreditationService } from '../../services/accreditation.service';
  
  @Component({
    selector: 'app-accreditation-list',
    standalone: true,
    imports: [DatePipe, FormsModule],
    templateUrl: './accreditation-list.html',
    styleUrl: './accreditation-list.scss',
  })
  export class AccreditationListComponent {
    private accreditationService = inject(
      AccreditationService,
    );
  
    private cdr = inject(ChangeDetectorRef);
  
    private destroyRef = inject(DestroyRef);
  
    accreditations: any[] = [];

    isLoading = true;
    successMessage = '';

    processingId: string | null = null;
    expandedAccreditationId: string | null = null;

    showManualHoursModal = false;

    selectedAccreditation: any | null = null;

    manualHours: number | null = null;
  
    ngOnInit(): void {
      this.loadAccreditations();
    }
  
    loadAccreditations(): void {
      this.isLoading = true;
  
      this.accreditationService
        .getAllAccreditations()
        .subscribe({
          next: (response: any) => {
  
            this.accreditations =
              response.data.documents;
  
            this.isLoading = false;
  
            this.cdr.detectChanges();
          },
  
          error: (error) => {
            console.error(
              '🔴 ERROR CARGANDO ACREDITACIONES:',
              error,
            );
  
            this.accreditations = [];
  
            this.isLoading = false;
  
            this.cdr.detectChanges();
          },
        });
    }

    approveAccreditation(accreditation: any): void {
        this.processingId = accreditation._id;
      
        this.accreditationService
          .approveAccreditation(accreditation._id)
          .subscribe({
            next: () => {
              this.processingId = null;
              this.loadAccreditations();
            },
            error: (error) => {
              console.error(
                '🔴 ERROR APROBANDO ACREDITACIÓN:',
                error,
              );
      
              this.processingId = null;
              this.cdr.detectChanges();
            },
          });
    }

    rejectAccreditation(accreditation: any): void {
        this.processingId = accreditation._id;
      
        this.accreditationService
          .rejectAccreditation(accreditation._id)
          .subscribe({
            next: () => {
              this.processingId = null;
              this.loadAccreditations();
            },
            error: (error) => {
              console.error(
                '🔴 ERROR RECHAZANDO ACREDITACIÓN:',
                error,
              );
      
              this.processingId = null;
              this.cdr.detectChanges();
            },
          });
    }
    openManualHoursModal(accreditation: any): void {
        this.selectedAccreditation = accreditation;
        this.manualHours = null;
        this.showManualHoursModal = true;
      }

    closeManualHoursModal(): void {
        this.showManualHoursModal = false;
        this.selectedAccreditation = null;
        this.manualHours = null;
    }

    toggleAccreditationDetails(accreditation: any): void {
        if (this.expandedAccreditationId === accreditation._id) {
          this.expandedAccreditationId = null;
          return;
        }
      
        this.expandedAccreditationId = accreditation._id;
      }

    assignManualHours(): void {
        if (
          !this.selectedAccreditation ||
          this.manualHours === null ||
          this.manualHours <= 0
        ) {
          return;
        }
      
        this.processingId = this.selectedAccreditation._id;
      
        const hoursAssigned = this.manualHours;
        this.accreditationService
          .assignManualHours(
            this.selectedAccreditation._id,
            this.manualHours,
          )
          .subscribe({
            next: () => {
                this.processingId = null;
                this.closeManualHoursModal();
              
                this.successMessage =
                  `✓ Se asignaron ${hoursAssigned} horas correctamente.`;
              
                this.loadAccreditations();
              
                this.cdr.detectChanges();
              
                setTimeout(() => {
                  this.successMessage = '';
                  this.cdr.detectChanges();
                }, 4000);
              },
            error: (error: any) => {
              console.error(
                '🔴 ERROR ASIGNANDO HORAS MANUALMENTE:',
                error,
              );
      
              this.processingId = null;
              this.cdr.detectChanges();
            },
          });
      }
  }
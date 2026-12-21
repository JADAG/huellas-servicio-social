import {
    ChangeDetectorRef,
    Component,
    OnInit,
    inject,
  } from '@angular/core';
  
  import {
    CommonModule,
  } from '@angular/common';
  
  import {
    ActivatedRoute,
    RouterLink,
  } from '@angular/router';
  
  import { VolunteerService } from '../../services/volunteer.service';
  import { Volunteer } from '../../interfaces/volunteer.interfaces';
  
  @Component({
    selector: 'app-volunteer-detail',
    standalone: true,
    imports: [
      CommonModule,
      RouterLink,
    ],
    templateUrl: './volunteer-detail.html',
    styleUrl: './volunteer-detail.scss',
  })
  export class VolunteerDetail implements OnInit {
  
    private route = inject(ActivatedRoute);
  
    private volunteerService =
      inject(VolunteerService);
  
    private cdr =
      inject(ChangeDetectorRef);
  
    volunteerId: string | null = null;
  
    volunteer: Volunteer | null = null;
  
    isLoading = true;
  
    errorMessage: string | null = null;
  
    ngOnInit(): void {
      this.volunteerId =
        this.route.snapshot.paramMap.get('id');

      if (!this.volunteerId) {
        this.errorMessage =
          'No se encontró el identificador del voluntario.';
  
        this.isLoading = false;
  
        return;
      }
  
      this.volunteerService
        .getVolunteer(this.volunteerId)
        .subscribe({
          next: (volunteer) => {
            this.volunteer = volunteer;

            this.isLoading = false;
  
            this.cdr.detectChanges();
          },
  
          error: (error) => {
            console.error(
              '❌ ERROR OBTENIENDO VOLUNTARIO:',
              error,
            );
  
            this.errorMessage =
              'No se pudo cargar la información del voluntario.';
  
            this.isLoading = false;
  
            this.cdr.detectChanges();
          },
        });
    }

    isAccepting = false;
    isRejecting = false;
    statusFeedback: string | null = null;

    acceptVolunteer(): void {
      if (!this.volunteerId || this.isAccepting) return;
      this.isAccepting = true;
      this.statusFeedback = null;

      this.volunteerService.acceptVolunteer(this.volunteerId).subscribe({
        next: (updated) => {
          this.isAccepting = false;
          this.statusFeedback =
            '¡Voluntario general aceptado exitosamente! Se emitió su constancia y se notificó a su cuenta.';
          this.volunteer = updated;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.isAccepting = false;
          console.error('Error al aceptar voluntario:', err);
          this.statusFeedback =
            'Error al aceptar el voluntario. Por favor intenta de nuevo.';
          this.cdr.detectChanges();
        },
      });
    }

    rejectVolunteer(): void {
      if (!this.volunteerId || this.isRejecting) return;
      this.isRejecting = true;
      this.statusFeedback = null;

      this.volunteerService.rejectVolunteer(this.volunteerId).subscribe({
        next: (updated) => {
          this.isRejecting = false;
          this.statusFeedback =
            'Solicitud de ingreso del voluntario general rechazada.';
          this.volunteer = updated;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.isRejecting = false;
          console.error('Error al rechazar voluntario:', err);
          this.statusFeedback =
            'Error al rechazar el voluntario. Por favor intenta de nuevo.';
          this.cdr.detectChanges();
        },
      });
    }
  }
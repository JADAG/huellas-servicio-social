import {
    ChangeDetectorRef,
    Component,
    inject,
  } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { JoinRequestService } from '../../services/join-request.service';

@Component({
  selector: 'app-volunteer-request',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './volunteer-request.html',
  styleUrl: './volunteer-request.scss',
})
export class VolunteerRequest {
  private joinRequestService = inject(JoinRequestService);
  private cdr = inject(ChangeDetectorRef);

  nombreCompleto = '';
  correo = '';
  telefono = '';
  fechaNacimiento = '';
  applicantType: 'GENERAL' | 'SERVICE_SOCIAL' = 'GENERAL';
  submitted = false;
    isSubmitting = false;
    errorMessage = '';

    submitRequest(): void {
        const request = {
          applicantType: this.applicantType,
          nombreCompleto: this.nombreCompleto,
          correo: this.correo,
          telefono: this.telefono,
          fechaNacimiento: this.fechaNacimiento,
        };
      
        this.isSubmitting = true;
        this.errorMessage = '';

        this.joinRequestService
          .createJoinRequest(request)
          .subscribe({
            next: () => {
      
              this.isSubmitting = false;
              this.submitted = true;
              this.cdr.detectChanges();
            },
            error: (error) => {
              console.error(
                'ERROR CREANDO SOLICITUD:',
                error,
              );
      
              this.isSubmitting = false;
      
              this.errorMessage =
                error?.error?.message ??
                'No fue posible enviar tu solicitud. Inténtalo nuevamente.';
            },
          });
      }
}
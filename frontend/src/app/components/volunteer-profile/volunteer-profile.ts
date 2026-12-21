import {
    ChangeDetectorRef,
    Component,
    DestroyRef,
    inject,
    OnInit,
  } from '@angular/core';
  import { CommonModule } from '@angular/common';
  import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
  import { FormsModule } from '@angular/forms';
  
  import { AuthService } from '../../services/auth.service';
  import { VolunteerService } from '../../services/volunteer.service';
  import { Router } from '@angular/router';
  import { Observable } from 'rxjs';
  import { Volunteer } from '../../interfaces/volunteer.interfaces';
  
  @Component({
    selector: 'app-volunteer-profile',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './volunteer-profile.html',
    styleUrl: './volunteer-profile.scss',
  })
  export class VolunteerProfile implements OnInit {
    private authService = inject(AuthService);
    private volunteerService = inject(VolunteerService);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);
    private destroyRef = inject(DestroyRef);
  
    volunteer: Volunteer | null = null;
    isLoading = true;
    isSaving = false;
    saveMessage = '';
    saveError = '';
  
    ngOnInit(): void {
      this.authService.user$
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((user) => {
  
          if (!user?.id || user.role !== 'volunteer') {
            this.isLoading = false;
            return;
          }
  
          this.volunteerService
            .getVolunteer(user.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: (volunteer) => {
  
                this.volunteer = volunteer;
                this.isLoading = false;
                this.cdr.detectChanges();
              },
  
              error: (error) => {
                console.error(
                  'ERROR OBTENIENDO VOLUNTARIO EN PERFIL:',
                  error,
                );
  
                this.isLoading = false;
                this.cdr.detectChanges();
              },
            });
        });
    }

    saveProfile(volunteer: Volunteer): void {
        this.isSaving = true;
        this.saveMessage = '';
        this.saveError = '';
      
        this.volunteerService
          .updateMyProfile({
            correoPersonal: volunteer.mail,
            telefono: volunteer.phone,
            facebookUsuario: volunteer.socialMedia?.facebook,
            instagramUsuario: volunteer.socialMedia?.instagram,
            tiktokUsuario: volunteer.socialMedia?.tiktok,
            xUsuario: volunteer.socialMedia?.x,
            youtubeUsuario: volunteer.socialMedia?.youtube,
            linkedinUsuario: volunteer.socialMedia?.linkedin,
          })
          .subscribe({
            next: (updatedVolunteer) => {
      
              this.isSaving = false;
              this.saveMessage =
                'Perfil actualizado correctamente.';
      
              this.volunteer = updatedVolunteer;
      
              this.cdr.detectChanges();
            },
      
            error: (error) => {
              console.error(
                'Error al actualizar perfil:',
                error,
              );
      
              this.isSaving = false;
      
              this.saveError =
                error?.error?.message ||
                'No fue posible actualizar tu perfil.';
            },
          });
      }
  }
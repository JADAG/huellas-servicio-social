import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, filter, switchMap } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { StudentService } from '../../services/student.service';
import { Student } from '../../interfaces/student.interfaces';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-profile.html',
  styleUrl: './student-profile.scss',
})
export class StudentProfile implements OnInit {
  private authService = inject(AuthService);
  private studentService = inject(StudentService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  student$: Observable<Student>;
  studentData!: Student;

  isSaving = false;
  saveMessage = '';
  saveError = '';
  uploadError = '';
  certificateError = '';

  constructor() {
    this.student$ = this.authService.user$.pipe(
      filter((user) => user !== null),
      switchMap((user) => this.studentService.getStudentByAuthId(user.id)),
    );

    this.student$.subscribe((student) => {
      this.studentData = student;
    });
  }

  ngOnInit(): void {}

  saveProfile(student: Student): void {
    this.isSaving = true;
    this.saveMessage = '';
    this.saveError = '';

    this.studentService
      .updateMyProfile({
        telefono: student.phone,
        correoPersonal: student.mail,
        facebookUsuario: student.socialMedia?.facebook,
        instagramUsuario: student.socialMedia?.instagram,
        tiktokUsuario: student.socialMedia?.tiktok,
        xUsuario: student.socialMedia?.x,
        youtubeUsuario: student.socialMedia?.youtube,
        linkedinUsuario: student.socialMedia?.linkedin,
        constanciaPlatica: student.constanciaPlatica || 'pending',
        reporteActividades: student.reporteActividades || 'pending',
        reporteFinal: student.reporteFinal || 'pending',
      } as any)
      .subscribe({
        next: (updated) => {
          this.isSaving = false;
          this.saveMessage = 'Perfil y enlaces de documentos actualizados correctamente.';
          this.studentData = updated;
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.isSaving = false;
          this.saveError =
            error?.error?.message || 'No fue posible actualizar tu perfil.';
        },
      });
  }

  hasDocument(
    student: Student,
    field:
      | 'cartaAceptacion'
      | 'cartaTermino'
      | 'constanciaPlatica'
      | 'reporteActividades'
      | 'reporteFinal',
  ): boolean {
    return !!student?.[field] && student[field] !== 'pending';
  }

  openDocument(fileUrl: string): void {
    if (!fileUrl || fileUrl === 'pending') return;
    window.open(fileUrl, '_blank', 'noopener,noreferrer');
  }

  openAcceptanceCertificate(student: Student): void {
    this.openCertificate(student, 'acceptance', student.cartaAceptacion);
  }

  openCompletionCertificate(student: Student): void {
    this.openCertificate(student, 'completion', student.cartaTermino);
  }

  private openCertificate(
    student: Student,
    type: 'acceptance' | 'completion',
    storedUrl: string,
  ): void {
    this.certificateError = '';

    if (storedUrl?.startsWith('http')) {
      this.openDocument(storedUrl);
      return;
    }

    // Se abre antes de la petición para que el navegador no la bloquee
    const tab = window.open('', '_blank');
    if (tab) tab.opener = null;

    this.studentService.getCertificateUrl(student.id, type).subscribe({
      next: (url) => {
        if (tab) tab.location.href = url;
      },
      error: (error) => {
        tab?.close();
        this.certificateError =
          error?.error?.message || 'No fue posible abrir la constancia.';
        this.cdr.detectChanges();
      },
    });
  }
}

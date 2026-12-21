import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink,
} from '@angular/router';

import { CommonModule } from '@angular/common';

import { ActivityService } from '../../services/activity.service';
import { Activity } from '../../interfaces/activity.interfaces';

import { StudentService } from '../../services/student.service';
import { Student } from '../../interfaces/student.interfaces';

type Performance =
  | 'very_bad'
  | 'bad'
  | 'good'
  | 'very_good'
  | 'excellent';

@Component({
  selector: 'app-activity-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
  ],
  templateUrl: './activity-detail.html',
  styleUrl: './activity-detail.scss',
})

export class ActivityDetail implements OnInit {

  private route = inject(ActivatedRoute);
  private activityService = inject(ActivityService);
  private studentService = inject(StudentService);
  private cdr = inject(ChangeDetectorRef);

  activity: Activity | null = null;

  isLoading = true;

  activityId = '';

  students: Student[] = [];

  registeredStudents: Student[] = [];

  /*
   * Aquí guardamos temporalmente las horas
   * que el administrador escriba para cada estudiante.
   *
   * Ejemplo:
   * {
   *   'studentId1': 4,
   *   'studentId2': 6
   * }
   */
  validatedHoursInput: Record<string, number | null> = {};
  performanceInput: Record<string, string | null> = {};
  performanceCommentInput: Record<string, string> = {};
  studentToValidate: Student | null = null;
  hoursToConfirm: number | null = null;
  showValidateConfirmation = false;
  isValidating = false;

  ngOnInit(): void {

    this.activityId =
      this.route.snapshot.paramMap.get('id') ?? '';

    if (!this.activityId) {
      this.isLoading = false;
      return;
    }

    this.activityService
      .getActivityById(this.activityId)
      .then((activity) => {

        this.activity = activity;

        this.loadRegisteredStudents();

        this.isLoading = false;

        this.cdr.detectChanges();

      })
      .catch((error: unknown) => {

        console.error(
          'ERROR CARGANDO ACTIVIDAD:',
          error,
        );

        this.isLoading = false;

        this.cdr.detectChanges();

      });
  }

  /*
   * Cambia únicamente el estado de asistencia.
   *
   * Aquí NO validamos horas.
   */
  updateStatus(
    studentId: string,
    status: 'attended' | 'absent',
  ): void {

    if (!this.activityId) {
      return;
    }

    this.activityService
      .updateParticipationStatus(
        this.activityId,
        studentId,
        status,
      )
      .subscribe({

        next: () => {

          /*
           * Si el administrador marca que el
           * estudiante no asistió, limpiamos
           * el valor temporal de horas.
           */
          if (status === 'absent') {
            this.validatedHoursInput[studentId] = null;
          }

          this.loadRegisteredStudents();
        },

        error: (error: unknown) => {

          console.error(
            'ERROR ACTUALIZANDO STATUS:',
            error,
          );

        },

      });
  }

  /*
   * Valida una cantidad específica de horas.
   *
   * Ya NO toma automáticamente
   * activity.valueInHours.
   *
   * El administrador decide cuántas horas
   * acreditar.
   */
  confirmValidateHours(): void {
    if (
      !this.studentToValidate ||
      this.hoursToConfirm === null ||
      this.hoursToConfirm === undefined ||
      this.isValidating ||
      !this.activityId
    ) {
      return;
    }
  
    const student = this.studentToValidate;
    const hours = this.hoursToConfirm;
  
    const remainingHours =
      this.getRemainingHours(student);
  
    if (
      !Number.isFinite(hours) ||
      hours <= 0 ||
      remainingHours <= 0 ||
      hours > remainingHours
    ) {
      return;
    }
  
    this.isValidating = true;
  
    this.activityService
      .updateParticipationStatus(
        this.activityId,
        student.id,
        'validated',
        hours,
        this.performanceInput[student.id] ?? undefined,
        this.performanceCommentInput[student.id] ?? '',
      )
      .subscribe({
        next: () => {
  
          this.isValidating = false;
          this.showValidateConfirmation = false;
          this.studentToValidate = null;
          this.hoursToConfirm = null;
  
          this.loadRegisteredStudents();
        },
  
        error: (error: unknown) => {
          console.error(
            'ERROR VALIDANDO HORAS:',
            error,
          );
  
          this.isValidating = false;
          this.cdr.detectChanges();
        },
      });
  }

  /*
   * Carga todos los estudiantes y después
   * conserva únicamente los registrados
   * en esta actividad.
   */
  private loadRegisteredStudents(): void {

    this.studentService
      .getAllStudents()
      .subscribe({

        next: (students) => {

          this.students = students;

          this.registeredStudents =
            students.filter((student) =>
              (student.assignedActivities ?? []).some(
                (assigned) =>
                  String(assigned.activityRef) ===
                    String(this.activityId) &&
                  assigned.status !== 'cancelled',
              ),
            );

          /*
           * Inicializamos el input de horas
           * de cada estudiante.
           *
           * Si ya tenía horas validadas,
           * mostramos ese valor.
           *
           * Si todavía no tiene,
           * comenzamos en null para que el
           * administrador tenga que decidir.
           */
          this.registeredStudents.forEach(
            (student) => {

              const assigned =
                student.assignedActivities.find(
                  (activity) =>
                    String(activity.activityRef) ===
                    String(this.activityId),
                );

              if (
                assigned &&
                this.validatedHoursInput[student.id] ===
                  undefined
              ) {

                this.validatedHoursInput[student.id] =
                  assigned.validatedHours > 0
                    ? assigned.validatedHours
                    : null;

              }

            },
          );

          this.cdr.detectChanges();

        },

        error: (error: unknown) => {

          console.error(
            'ERROR CARGANDO ESTUDIANTES:',
            error,
          );

        },

      });
  }

  /*
   * Obtiene el estado actual de participación
   * del estudiante en ESTA actividad.
   */
  getParticipationStatus(
    student: Student,
  ):
    | 'registered'
    | 'attended'
    | 'absent'
    | 'validated'
    | 'cancelled' {

    const assigned =
      student.assignedActivities.find(
        (activity) =>
          String(activity.activityRef) ===
          String(this.activityId),
      );

    return assigned?.status ?? 'registered';
  }

  /*
   * Obtiene las horas que finalmente
   * fueron acreditadas al estudiante.
   */
  getValidatedHours(
    student: Student,
  ): number {

    const assigned =
      student.assignedActivities.find(
        (activity) =>
          String(activity.activityRef) ===
          String(this.activityId),
      );

    return assigned?.validatedHours ?? 0;
  }

  getRemainingHours(student: Student): number {
    return Math.max(
      Number(student.horasCubrir ?? 0) -
        Number(student.horasAcreditadas ?? 0),
      0,
    );
  }

  /*
   * Nos permite saber si el administrador
   * puede acreditar horas.
   */
  canValidateHours(student: Student): boolean {
    const hours =
      this.validatedHoursInput[student.id];
  
    const remainingHours =
      this.getRemainingHours(student);
  
    return (
      this.getParticipationStatus(student) === 'attended' &&
      hours !== null &&
      hours !== undefined &&
      Number.isFinite(hours) &&
      hours > 0 &&
      remainingHours > 0 &&
      hours <= remainingHours
    );
  }

  openValidateConfirmation(student: Student): void {
    const hours = this.validatedHoursInput[student.id];
  
    if (
      hours === null ||
      hours === undefined ||
      !Number.isFinite(hours) ||
      hours <= 0 ||
      hours > this.getRemainingHours(student) ||
      this.getParticipationStatus(student) !== 'attended'
    ) {
      return;
    }
  
    this.studentToValidate = student;
    this.hoursToConfirm = hours;
    this.performanceInput[student.id] = null;
    this.performanceCommentInput[student.id] = '';
    this.showValidateConfirmation = true;
  }
  
  getHoursLabel(hours: number): string {
    return hours === 1 ? 'hora' : 'horas';
  }
  
  closeValidateConfirmation(): void {
    if (this.isValidating) {
      return;
    }
  
    this.showValidateConfirmation = false;
    this.studentToValidate = null;
    this.hoursToConfirm = null;
  }
}
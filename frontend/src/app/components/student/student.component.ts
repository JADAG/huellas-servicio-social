import {
  Component,
  DestroyRef,
  OnInit,
  PipeTransform,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { AsyncPipe, CommonModule, DecimalPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { startWith, tap } from 'rxjs/operators';
import { NgbHighlight } from '@ng-bootstrap/ng-bootstrap';

import { StudentService } from '../../services/student.service';
import { Student } from '../../interfaces/student.interfaces';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router,RouterLink, } from '@angular/router';
import { VolunteerService } from '../../services/volunteer.service';
import {
  mapStudentToVolunteerListItem,
  mapVolunteerToListItem,
} from '../../mappers/volunteer.mapper';
import { VolunteerListItem } from '../../interfaces/volunteer.interfaces';
import { forkJoin, Observable } from 'rxjs';

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [
    CommonModule,
    DecimalPipe,
    AsyncPipe,
    ReactiveFormsModule,
    NgbHighlight,
    RouterLink,
  ],
  templateUrl: './student.component.html',
  styleUrls: ['./student.component.scss'],
  providers: [DecimalPipe],
})
export class StudentComponent implements OnInit {
  private apiService = inject(StudentService);
  private volunteerService = inject(
    VolunteerService,
  );
  private pipe = inject(DecimalPipe);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  data: Student[] = [];
  filteredData: Student[] = [];
  volunteerList: VolunteerListItem[] = [];
  filteredVolunteerList: VolunteerListItem[] = [];
  filter = new FormControl('', { nonNullable: true });

  acceptingId: string | null = null;
  actionLoadingId: string | null = null;
  actionMessage: string | null = null;
  showPendingOnly: boolean = false;

  get pendingStudentsCount(): number {
    return this.volunteerList.filter(
      (v) => v.volunteerType === 'SERVICE_SOCIAL' && v.accountStatus === 'pending',
    ).length;
  }

  get pendingGeneralCount(): number {
    return this.volunteerList.filter(
      (v) => v.volunteerType === 'GENERAL' && v.accountStatus === 'pending',
    ).length;
  }

  get totalPendingCount(): number {
    return this.volunteerList.filter(
      (v) => v.accountStatus === 'pending',
    ).length;
  }

  private readonly _destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    forkJoin({
      students: this.apiService.getAllStudents(),
      volunteers: this.volunteerService.getAllVolunteers(),
    })
      .pipe(
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe({
        next: ({
          students,
          volunteers,
        }) => {
          const studentVolunteers =
            students.map(
              mapStudentToVolunteerListItem,
            );
    
          const generalVolunteers =
            volunteers.map(
              mapVolunteerToListItem,
            );
    
          this.volunteerList = [
            ...studentVolunteers,
            ...generalVolunteers,
          ].sort((a, b) =>
            a.fullName.localeCompare(
              b.fullName,
              'es',
              {
                sensitivity: 'base',
              },
            ),
          );

          this.applyFilters();

        },

        error: (error) => {
          console.error(
            '❌ ERROR CARGANDO VOLUNTARIOS:',
            error,
          );
        },
      });

    this.filter.valueChanges
      .pipe(
        takeUntilDestroyed(this._destroyRef),
        startWith(''),
        tap(() => {
          this.applyFilters();
        }),
      )
      .subscribe();
  }

  applyFilters(): void {
    const searchTerm = (this.filter.value ?? '').toString().toLowerCase().trim();

    let list = this.volunteerList;

    if (this.showPendingOnly) {
      list = list.filter((v) => v.accountStatus === 'pending');
    }

    if (searchTerm) {
      list = list.filter((volunteer) => {
        return [
          volunteer.fullName,
          volunteer.career,
          volunteer.mail,
          volunteer.phone,
          volunteer.school,
          volunteer.matricula,
        ]
          .filter(Boolean)
          .some((value) =>
            value!.toString().toLowerCase().includes(searchTerm),
          );
      });
    }

    this.filteredVolunteerList = list;
    this.cdr.detectChanges();
  }

  togglePendingFilter(): void {
    this.showPendingOnly = !this.showPendingOnly;
    this.applyFilters();
  }

  setPendingFilter(pendingOnly: boolean): void {
    this.showPendingOnly = pendingOnly;
    this.applyFilters();
  }

  private totalValidatedHours(student: Student): number {
    let res = 0;
    for (const hours of student.assignedActivities) {
      res += hours.validatedHours;
    }
    return res;
  }

  private search(text: string, pipe: PipeTransform): Student[] {
    const term = text.toLowerCase();
    return this.data.filter((student) => {
      return (
        student.fullName.toLowerCase().includes(term) ||
        student.career.toLowerCase().includes(term) ||
        student.mail.toLowerCase().includes(term) ||
        student.schoolMail.toLowerCase().includes(term) ||
        student.phone.includes(term) ||
        pipe.transform(this.totalValidatedHours(student)).includes(term)
      );
    });
  }

  viewStudent(studentId: string): void {
    this.router.navigate(['/student', studentId]);
  }

  acceptVolunteerItem(volunteer: VolunteerListItem, event: Event): void {
    event.stopPropagation();
    if (this.actionLoadingId) return;

    this.actionLoadingId = volunteer.id;
    this.actionMessage = null;

    const req$: Observable<unknown> =
      volunteer.volunteerType === 'SERVICE_SOCIAL'
        ? this.apiService.acceptStudent(volunteer.id)
        : this.volunteerService.acceptVolunteer(volunteer.id);

    req$.subscribe({
      next: () => {
        this.actionLoadingId = null;
        this.actionMessage =
          volunteer.volunteerType === 'SERVICE_SOCIAL'
            ? 'Estudiante aceptado exitosamente. Se ha emitido su carta oficial y enviado su notificación.'
            : 'Voluntario general aceptado exitosamente. Se ha emitido su constancia y notificado a su cuenta.';

        this.volunteerList = this.volunteerList.map((v) =>
          v.id === volunteer.id ? { ...v, accountStatus: 'active' as const } : v,
        );
        this.applyFilters();

        setTimeout(() => {
          this.actionMessage = null;
          this.cdr.detectChanges();
        }, 5000);
      },
      error: (err: unknown) => {
        this.actionLoadingId = null;
        console.error('Error al aceptar voluntario:', err);
        this.actionMessage = 'Error al aceptar. Por favor intenta de nuevo.';
        this.cdr.detectChanges();
      },
    });
  }

  rejectVolunteerItem(volunteer: VolunteerListItem, event: Event): void {
    event.stopPropagation();
    if (this.actionLoadingId) return;

    this.actionLoadingId = volunteer.id;
    this.actionMessage = null;

    const req$: Observable<unknown> =
      volunteer.volunteerType === 'SERVICE_SOCIAL'
        ? this.apiService.rejectStudent(volunteer.id)
        : this.volunteerService.rejectVolunteer(volunteer.id);

    req$.subscribe({
      next: () => {
        this.actionLoadingId = null;
        this.actionMessage = 'Solicitud de ingreso rechazada.';

        this.volunteerList = this.volunteerList.map((v) =>
          v.id === volunteer.id ? { ...v, accountStatus: 'rejected' as const } : v,
        );
        this.applyFilters();

        setTimeout(() => {
          this.actionMessage = null;
          this.cdr.detectChanges();
        }, 5000);
      },
      error: (err: unknown) => {
        this.actionLoadingId = null;
        console.error('Error al rechazar voluntario:', err);
        this.actionMessage = 'Error al rechazar. Por favor intenta de nuevo.';
        this.cdr.detectChanges();
      },
    });
  }

  acceptStudent(id: string, event: Event): void {
    const item = this.volunteerList.find((v) => v.id === id);
    if (item) {
      this.acceptVolunteerItem(item, event);
    } else {
      this.acceptVolunteerItem(
        { id, volunteerType: 'SERVICE_SOCIAL' } as any,
        event,
      );
    }
  }

  rejectStudent(id: string, event: Event): void {
    const item = this.volunteerList.find((v) => v.id === id);
    if (item) {
      this.rejectVolunteerItem(item, event);
    } else {
      this.rejectVolunteerItem(
        { id, volunteerType: 'SERVICE_SOCIAL' } as any,
        event,
      );
    }
  }
}

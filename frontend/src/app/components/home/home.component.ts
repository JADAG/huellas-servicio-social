import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import Chart from 'chart.js/auto';
import { AuthService } from '../../services/auth.service';
import { Observable } from 'rxjs';
import { Student } from '../../interfaces/student.interfaces';
// Utility type to flatten nested objects
type FlattenObject<T> = {
  [K in keyof T]: T[K] extends object ? FlattenObject<T[K]> : T[K];
};

// Create a type with all possible paths in the Student interface
type StudentPaths = {
  [K in keyof FlattenObject<Student>]: K;
}[keyof FlattenObject<Student>];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  pendingActivities: Student['assignedActivities'] = [];
  activityHistory: Student['assignedActivities'] = [];
  progressPercentage = 0;
  private progressChart: Chart | null = null;
  private activitiesChart: Chart | null = null;
  expandedComments = new Set<string>();

  userInfo$: Observable<Student>;
  currentUser: any;
  displayFields: { key: StudentPaths; label: string }[] = [];
  constructor() {
    this.userInfo$ = this.authService.getUserInfo();
  }

  ngOnInit() {
    this.userInfo$.subscribe((userInfo) => {
      if (!userInfo) {
        return;
      }

      this.progressPercentage =
      userInfo.horasCubrir > 0
      ? (userInfo.horasAcreditadas / userInfo.horasCubrir) * 100
      : 0;

      // ACTIVIDADES PENDIENTES
      this.pendingActivities = (userInfo.assignedActivities ?? []).filter(
        (activity) =>
          activity.status === 'registered' ||
          activity.status === 'attended'
      );
  
      // HISTORIAL
      this.activityHistory = (userInfo.assignedActivities ?? []).filter(
        (activity) =>
          activity.status === 'validated' ||
          activity.status === 'absent'
      );
      
      this.cdr.detectChanges();
      setTimeout(() => {
        this.createChart(userInfo);
        this.createLineChart(userInfo);
      }, 100);
    });
  
    this.currentUser = this.authService.getCurrentUser();
  
    this.generateDisplayFields();
  }

  generateDisplayFields(): void {
    this.displayFields = [
      { key: 'id', label: 'ID' },
      { key: 'authId', label: 'Auth ID' },
      { key: 'auditorName', label: 'Auditor Name' },
      { key: 'birthDate', label: 'Birth Date' },
      { key: 'career', label: 'Career' },
      { key: 'fullName', label: 'Full Name' },
      { key: 'mail', label: 'Mail' },
      { key: 'phone', label: 'Phone' },
      { key: 'school', label: 'School' },
      { key: 'schoolMail', label: 'School Mail' },
      { key: 'semester', label: 'Semester' },
    ];
  }

  getNestedValue(obj: any, path: string | undefined): any {
    if (!path) return undefined;
    return path
      .split('.')
      .reduce(
        (o, key) => (o && o[key] !== undefined ? o[key] : undefined),
        obj,
      );
  }

  createChart(student: Student): void {
    const ctx = document.getElementById('myChart') as HTMLCanvasElement | null;

    if (!ctx) {
      return;
    }
  
    if (this.progressChart) {
      this.progressChart.destroy();
    }
  
    const completedHours = student.horasAcreditadas ?? 0;
    const remainingHours = student.horasPendientes ?? 0;
  
    this.progressChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Horas acreditadas', 'Horas pendientes'],
        datasets: [
          {
            data: [completedHours, remainingHours],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
      },
    });
  }

  createLineChart(student: Student): void {
    const ctx =
      document.getElementById('lineChart') as HTMLCanvasElement | null;

    if (!ctx) {
    return;
    }
  
    if (this.activitiesChart) {
      this.activitiesChart.destroy();
    }
  
    const activities = student.assignedActivities ?? [];
  
    const activityNames = activities.map(
      (activity) => activity.title
    );
  
    const hours = activities.map(
      (activity) => activity.valueInHours ?? 0
    );
  
    this.activitiesChart = new Chart(ctx, {
      type: 'line',
  
      data: {
        labels: activityNames,
  
        datasets: [
          {
            label: 'Valor en horas',
            data: hours,
            fill: false,
          },
        ],
      },
  
      options: {
        responsive: true,
        maintainAspectRatio: true,
  
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  }

  toggleComment(activityRef: string): void {
    if (this.expandedComments.has(activityRef)) {
      this.expandedComments.delete(activityRef);
    } else {
      this.expandedComments.add(activityRef);
    }
  }
}

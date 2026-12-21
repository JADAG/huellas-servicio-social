import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { AsyncPipe, CommonModule, DecimalPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { startWith, tap } from 'rxjs/operators';
import { NgbHighlight } from '@ng-bootstrap/ng-bootstrap';
import { Survey } from '../../interfaces/survey.interfaces';
import { SurveyService } from '../../services/survey.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-survey',
  standalone: true,
  imports: [
    CommonModule,
    DecimalPipe,
    AsyncPipe,
    ReactiveFormsModule,
    NgbHighlight,
  ],
  templateUrl: './survey.component.html',
  styleUrls: ['./survey.component.scss'],
  providers: [DecimalPipe],
})
export class SurveyComponent implements OnInit {
  private apiService = inject(SurveyService);

  data: Survey[] = [];
  filteredData: Survey[] = [];
  filter = new FormControl('', { nonNullable: true });
  expandedSurveyId: string | null = null;

  private readonly _destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.apiService
      .getAllSurveys()
      .pipe(
        takeUntilDestroyed(this._destroyRef),

        tap((surveys: Survey[]) => {
          this.data = [...surveys];
          this.filteredData = [...surveys];
          this.cdr.detectChanges();
        }),

      )
      .subscribe();

    this.filter.valueChanges
      .pipe(
        startWith(''),
        tap((term) => {
          this.filteredData = this.search(term);
        }),
      )
      .subscribe();
  }

  private search(text: string): Survey[] {
    const term = text.trim().toLowerCase();
  
    if (!term) {
      return this.data;
    }
  
    return this.data.filter((survey) => {
      const searchableValues = [
        survey.estudiante,
        survey.tipos_mascotas,
        survey.cuantos_perros,
        survey.cuantos_gatos,
        survey.comentario_esterilizacion,
        survey.frecuencia_desparasitacion,
        survey.frecuencia_veterinario,
        survey.frecuencia_alimento,
        survey.espacio_vivienda,
        survey.condiciones_espacio,
        survey.condiciones_colonia,
        survey.relacion_mascota_familia_colonia,
        survey.salud_callejeros,
        survey.comentarios_generales,
  
        this.yesNo(survey.tiene_mascotas),
        this.yesNo(survey.mascota_identificada),
        this.yesNo(survey.mascota_esterilizada),
        this.yesNo(survey.interes_esterilizacion),
        this.yesNo(survey.vacunacion),
        this.yesNo(survey.interes_platica),
        this.yesNo(survey.instalaciones_suficientes),
        this.yesNo(survey.animales_callejeros),
        this.yesNo(survey.maltrato_callejeros),
        this.yesNo(survey.reproduccion_descontrolada),
        this.yesNo(survey.campanas_esterilizacion_colonia),
        this.yesNo(survey.contribucion_voluntaria),
      ];
  
      return searchableValues.some((value) =>
        String(value ?? '')
          .toLowerCase()
          .includes(term)
      );
    });
  }

  toggleSurvey(id: string): void {
    this.expandedSurveyId =
      this.expandedSurveyId === id ? null : id;
  }
  
  yesNo(value: unknown): string {
    if (value === null || value === undefined || value === '') {
      return 'Sin dato';
    }
  
    if (typeof value === 'boolean') {
      return value ? 'Sí' : 'No';
    }
  
    const normalized = String(value)
      .trim()
      .toLowerCase();
  
    if (
      normalized === 'true' ||
      normalized === 'yes' ||
      normalized === 'si' ||
      normalized === 'sí' ||
      normalized === 'on'
    ) {
      return 'Sí';
    }
  
    if (
      normalized === 'false' ||
      normalized === 'no'
    ) {
      return 'No';
    }
  
    return String(value);
  }
}

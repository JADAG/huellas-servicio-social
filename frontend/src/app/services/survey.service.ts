import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Survey } from '../interfaces/survey.interfaces';
import { environment } from '../../environments/environment';
import {
  ApiListResponse,
  BackendSurvey,
  mapBackendSurveyToFrontend,
  mapFormToBackendSurvey,
} from '../mappers/survey.mapper';

interface ApiDocumentResponse {
  status: string;
  data: { document: BackendSurvey };
}

@Injectable({
  providedIn: 'root',
})
export class SurveyService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/survey`;

  newSurvey(survey: Partial<Survey> | BackendSurvey): Promise<Survey> {
    const payload =
      'hasPets' in survey ? survey : mapFormToBackendSurvey(survey as Record<string, unknown>);

    return this.http
      .post<ApiDocumentResponse>(`${this.baseUrl}/form/submit`, payload)
      .pipe(map((res) => mapBackendSurveyToFrontend(res.data.document)))
      .toPromise()
      .then((result) => result as Survey);
  }

  submitForm(formValue: Record<string, unknown>): Promise<Survey> {
    const payload = mapFormToBackendSurvey(formValue);
    return this.http
      .post<ApiDocumentResponse>(`${this.baseUrl}/form/submit`, payload)
      .pipe(map((res) => mapBackendSurveyToFrontend(res.data.document)))
      .toPromise()
      .then((result) => result as Survey);
  }

  getAllSurveys(): Observable<Survey[]> {
    return this.http.get<ApiListResponse>(`${this.baseUrl}/`).pipe(
      map((res) => res.data.documents.map(mapBackendSurveyToFrontend)),
    );
  }

  async getSurveyById(id: string): Promise<Survey> {
    const res = await this.http
      .get<ApiDocumentResponse>(`${this.baseUrl}/${id}`)
      .toPromise();
    return mapBackendSurveyToFrontend(res!.data.document);
  }

  updateSurvey(id: string, survey: Survey): void {
    const payload = mapFormToBackendSurvey(survey as unknown as Record<string, unknown>);
    this.http.patch(`${this.baseUrl}/${id}`, payload).subscribe();
  }
}

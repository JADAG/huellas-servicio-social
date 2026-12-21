import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Student } from '../interfaces/student.interfaces';
import { environment } from '../../environments/environment';
import {
  ApiDocumentResponse,
  ApiListResponse,
  BackendStudent,
  mapBackendStudentToFrontend,
  mapFrontendStudentToBackend,
} from '../mappers/student.mapper';

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/student`;

  newStudent(student: Partial<Student> | BackendStudent): Promise<Student> {
    const payload =
      'nombreCompleto' in student
        ? student
        : mapFrontendStudentToBackend(student);

    return this.http
      .post<ApiDocumentResponse>(`${this.baseUrl}/new`, payload)
      .pipe(map((res) => mapBackendStudentToFrontend(res.data.document)))
      .toPromise()
      .then((result) => result as Student);
  }

  createStudentFromForm(payload: BackendStudent): Promise<Student> {
    return this.http
      .post<ApiDocumentResponse>(`${this.baseUrl}/new`, payload)
      .pipe(map((res) => mapBackendStudentToFrontend(res.data.document)))
      .toPromise()
      .then((result) => result as Student);
  }

  getAllStudents(): Observable<Student[]> {
    return this.http.get<ApiListResponse>(`${this.baseUrl}/`).pipe(
      map((res) => res.data.documents.map(mapBackendStudentToFrontend)),
    );
  }

  getStudentById(id: string): Promise<Student> {
    return this.http
      .get<ApiDocumentResponse>(`${this.baseUrl}/${id}`)
      .pipe(map((res) => mapBackendStudentToFrontend(res.data.document)))
      .toPromise()
      .then((result) => result as Student);
  }

  getStudentByAuthId(authId: string): Observable<Student> {
    return this.http
      .get<ApiDocumentResponse>(
        `${this.baseUrl}/auth/${authId}`,
      )
      .pipe(
        map((res) => {

          const mapped =
            mapBackendStudentToFrontend(
              res.data.document,
            );

          return mapped;
        }),
      );
  }

  updateStudent(id: string, student: Student): Observable<Student> {
    const payload = mapFrontendStudentToBackend(student);

    return this.http
      .patch<ApiDocumentResponse>(`${this.baseUrl}/${id}`, payload)
      .pipe(map((res) => mapBackendStudentToFrontend(res.data.document)));
  }

  updateStudentDocuments(
    id: string,
    documents: {
      cartaAceptacion?: string;
      cartaTermino?: string;
      constanciaPlatica?: string;
      reporteActividades?: string;
    },
  ): Observable<Student> {
    return this.http
      .patch<ApiDocumentResponse>(
        `${this.baseUrl}/${id}`,
        documents,
      )
      .pipe(
        map((res) =>
          mapBackendStudentToFrontend(
            res.data.document,
          ),
        ),
      );
  }

  updateMyProfile(data: {
    telefono?: string;
    correoPersonal?: string;
    facebookUsuario?: string;
    instagramUsuario?: string;
    tiktokUsuario?: string;
    xUsuario?: string;
    youtubeUsuario?: string;
    linkedinUsuario?: string;
    cartaAceptacion?: string;
    cartaTermino?: string;
    constanciaPlatica?: string;
    reporteActividades?: string;
  }): Observable<Student> {
    return this.http
      .patch<ApiDocumentResponse>(
        `${this.baseUrl}/me`,
        data,
      )
      .pipe(
        map((res) =>
          mapBackendStudentToFrontend(
            res.data.document,
          ),
        ),
      );
  }

  getCertificateUrl(
    id: string,
    type: 'acceptance' | 'completion',
  ): Observable<string> {
    return this.http
      .get<{ data: { url: string } }>(`${this.baseUrl}/${id}/certificate/${type}`)
      .pipe(map((res) => res.data.url));
  }

  acceptStudent(id: string): Observable<Student> {
    return this.http
      .patch<ApiDocumentResponse>(`${this.baseUrl}/${id}`, { accountStatus: 'active' })
      .pipe(map((res) => mapBackendStudentToFrontend(res.data.document)));
  }

  rejectStudent(id: string): Observable<Student> {
    return this.http
      .patch<ApiDocumentResponse>(`${this.baseUrl}/${id}`, { accountStatus: 'rejected' })
      .pipe(map((res) => mapBackendStudentToFrontend(res.data.document)));
  }
}

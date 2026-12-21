import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../environments/environment';
import { Volunteer } from '../interfaces/volunteer.interfaces';
import {
  BackendVolunteer,
  mapVolunteer,
} from '../mappers/volunteer.mapper';

interface VolunteersResponse {
  status: string;
  results: number;
  data: {
    documents: BackendVolunteer[];
  };
}

interface VolunteerResponse {
  status: string;
  data: {
    document: BackendVolunteer;
  };
}

@Injectable({
  providedIn: 'root',
})
export class VolunteerService {
  private http = inject(HttpClient);

  private baseUrl = `${environment.apiUrl}/volunteer`;

  createVolunteer(data: Partial<BackendVolunteer>) {
    return this.http.post<VolunteerResponse>(
      this.baseUrl,
      data,
    );
  }

  getAllVolunteers(): Observable<Volunteer[]> {
    return this.http
      .get<VolunteersResponse>(this.baseUrl)
      .pipe(
        map((response) =>
          response.data.documents.map(
            mapVolunteer,
          ),
        ),
      );
  }

  getVolunteer(
    id: string,
  ): Observable<Volunteer> {
    return this.http
      .get<VolunteerResponse>(
        `${this.baseUrl}/${id}`,
      )
      .pipe(
        map((response) =>
          mapVolunteer(
            response.data.document,
          ),
        ),
      );
  }

  updateMyProfile(data: {
    correoPersonal?: string;
    telefono?: string;
    facebookUsuario?: string;
    instagramUsuario?: string;
    tiktokUsuario?: string;
    xUsuario?: string;
    youtubeUsuario?: string;
    linkedinUsuario?: string;
  }): Observable<Volunteer> {
    return this.http
      .patch<VolunteerResponse>(
        `${this.baseUrl}/me`,
        data,
      )
      .pipe(
        map((response) =>
          mapVolunteer(response.data.document),
        ),
      );
  }

  updateVolunteerStatus(
    id: string,
    status: 'pending' | 'active' | 'rejected',
  ): Observable<Volunteer> {
    return this.http
      .patch<VolunteerResponse>(`${this.baseUrl}/${id}/status`, { status })
      .pipe(map((response) => mapVolunteer(response.data.document)));
  }

  acceptVolunteer(id: string): Observable<Volunteer> {
    return this.updateVolunteerStatus(id, 'active');
  }

  rejectVolunteer(id: string): Observable<Volunteer> {
    return this.updateVolunteerStatus(id, 'rejected');
  }
}
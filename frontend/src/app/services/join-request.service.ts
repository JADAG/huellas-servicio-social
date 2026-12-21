import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../environments/environment';

export interface JoinRequestData {
  applicantType: 'GENERAL' | 'SERVICE_SOCIAL';
  nombreCompleto: string;
  correo: string;
  telefono: string;
  fechaNacimiento: string;
}

@Injectable({
  providedIn: 'root',
})
export class JoinRequestService {
  private http = inject(HttpClient);

  private baseUrl =
    `${environment.apiUrl}/join-request`;

  createJoinRequest(data: JoinRequestData) {
    return this.http.post(
      this.baseUrl,
      data,
    );
  }
  getAllJoinRequests() {
    return this.http.get<{
      status: string;
      results: number;
      data: {
        documents: JoinRequest[];
      };
    }>(this.baseUrl);
  }

  updateJoinRequestStatus(
    id: string,
    status: 'pending' | 'approved' | 'rejected',
  ) {
    return this.http.patch(
      `${this.baseUrl}/${id}/status`,
      { status },
    );
  }
}

export interface JoinRequest {
    _id: string;
    applicantType: 'GENERAL' | 'SERVICE_SOCIAL';
    nombreCompleto: string;
    correo: string;
    telefono: string;
    fechaNacimiento: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: string;
  }
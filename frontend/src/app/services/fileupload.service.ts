import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { environment } from '../../environments/environment';

interface UploadResponse {
  status: string;
  files: Array<{ fileId: string; url: string; filename: string }>;
}

@Injectable({
  providedIn: 'root',
})
export class FileUploadService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/upload`;

  uploadFile(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('files', file);
    return this.http.post<UploadResponse>(`${this.baseUrl}/`, formData).pipe(
      map((res) => res.files[0]?.url ?? ''),
    );
  }

  uploadMultipleFiles(files: File[]): Observable<string[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return this.http.post<UploadResponse>(`${this.baseUrl}/`, formData).pipe(
      map((res) => res.files.map((f) => f.url)),
    );
  }

  deleteFile(fileUrl: string): Observable<void> {
    const fileId = fileUrl.split('/').pop();
  
    if (!fileId) {
      throw new Error('No se pudo obtener el ID del archivo.');
    }
  
    return this.http.delete<void>(
      `${this.baseUrl}/${fileId}`,
    );
  }

  getFile(fileUrl: string): Observable<Blob> {
    const fileId = fileUrl.split('/').pop();
  
    if (!fileId) {
      throw new Error('No se pudo obtener el ID del archivo.');
    }
  
    return this.http.get(
      `${this.baseUrl}/${fileId}`,
      {
        responseType: 'blob',
      },
    );
  }
}

import {
    ChangeDetectorRef,
    Component,
    OnInit,
    inject,
  } from '@angular/core';
import { DatePipe } from '@angular/common';

import {
  JoinRequest,
  JoinRequestService,
} from '../../services/join-request.service';

@Component({
  selector: 'app-join-request-list',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './join-request-list.html',
  styleUrl: './join-request-list.scss',
})
export class JoinRequestList implements OnInit {
  private joinRequestService = inject(JoinRequestService);
  private cdr = inject(ChangeDetectorRef);
  joinRequests: JoinRequest[] = [];
  selectedRequest: JoinRequest | null = null;

  ngOnInit(): void {
    this.loadJoinRequests();
  }

  loadJoinRequests(): void {
    this.joinRequestService
      .getAllJoinRequests()
      .subscribe({
        next: (response) => {

          this.joinRequests =
            response.data.documents;
            this.cdr.detectChanges();
        },
        error: (error) => {
          console.error(
            'ERROR OBTENIENDO SOLICITUDES:',
            error,
          );
        },
      });
  }

  openRequest(request: JoinRequest): void {
  
    this.selectedRequest = request;
  }

  rejectRequest(request: JoinRequest): void {
    this.joinRequestService
      .updateJoinRequestStatus(
        request._id,
        'rejected',
      )
      .subscribe({
        next: () => {
  
          request.status = 'rejected';
          this.selectedRequest = request;
  
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error(
            'ERROR RECHAZANDO SOLICITUD:',
            error,
          );
        },
      });
  }

  approveRequest(request: JoinRequest): void {
    this.joinRequestService
      .updateJoinRequestStatus(
        request._id,
        'approved',
      )
      .subscribe({
        next: () => {
  
          request.status = 'approved';
          this.selectedRequest = request;
  
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error(
            'ERROR APROBANDO SOLICITUD:',
            error,
          );
        },
      });
  }
}
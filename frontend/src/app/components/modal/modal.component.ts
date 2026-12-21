import { Component, Input, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [],
  template: `
    <div class="modal-header">
      <h4 class="modal-title">{{ title }}</h4>
      <button
        type="button"
        class="btn-close"
        aria-label="Close"
        (click)="activeModal.dismiss('Cross click')"
      ></button>
    </div>
    <div class="modal-body">
      <p>{{ message }}</p>
    </div>
    <div class="modal-footer">
      <button
        type="button"
        class="btn btn-secondary"
        (click)="activeModal.close('Close click')"
      >
        Close
      </button>
      @if (showSaveButton) {
        <button
          type="button"
          class="btn btn-primary"
          (click)="activeModal.close('Save click')"
        >
          Save
        </button>
      }
    </div>
  `,
})
export class ModalComponent {
  activeModal = inject(NgbActiveModal);

  @Input() title = '';
  @Input() message = '';
  @Input() showSaveButton = false;
}

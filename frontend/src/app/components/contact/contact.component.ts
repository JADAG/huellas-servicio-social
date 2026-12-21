import { Component, OnInit, inject } from '@angular/core';
import { AsyncPipe, CommonModule, DecimalPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { NgbHighlight } from '@ng-bootstrap/ng-bootstrap';
import { Contact, ContactService } from '../../services/contact.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [
    CommonModule,
    DecimalPipe,
    AsyncPipe,
    ReactiveFormsModule,
    NgbHighlight,
  ],
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss'],
  providers: [DecimalPipe],
})
export class ContactComponent implements OnInit {
  private apiService = inject(ContactService);

  contactArray: Contact[] = [];
  contacts$!: Observable<Contact[]>;
  filter = new FormControl('', { nonNullable: true });

  ngOnInit(): void {
    this.apiService.getContacts().subscribe((data) => {
      this.contactArray = data.data.documents;
      this.contacts$ = this.filter.valueChanges.pipe(
        startWith(''),
        map((text) => this.search(text)),
      );
    });
  }

  private search(text: string): Contact[] {
    const term = text.toLowerCase();
    return this.contactArray.filter((contact) => {
      return (
        contact.contactMail.toLowerCase().includes(term) ||
        contact.associatedStudentID.toLowerCase().includes(term) ||
        contact.status.toLowerCase().includes(term)
      );
    });
  }
}
